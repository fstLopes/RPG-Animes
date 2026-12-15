// Chão do mapa montado uma vez em canvas: grama por baixo, os outros chãos com bordas
// arredondadas (folhas de transição) e a água em 4 quadros que se revezam.
//
// Folha de transição (128 × 128, 4 × 4 tiles), sempre do chão de cima sobre o de baixo:
//   colunas 1–3, linhas 1–3: bloco 3 × 3 (cantos, bordas e centro);
//   coluna 4: cantos internos (sup. esq., sup. dir., inf. esq., inf. dir.).
// Cada tile é montado em 4 quartos de 16 px; cada quarto olha só os dois vizinhos do
// seu lado e a diagonal. Assim até um caminho de 1 tile de largura sai certo.
import type Phaser from "phaser";
import type { Mapa, Tile } from "../compartilhado/mapa.ts";
import { TAMANHO_DO_TILE, QUADROS_DA_AGUA } from "./texturas.ts";

const T = TAMANHO_DO_TILE;
const M = T / 2;

/** Chãos com borda: folha usada e quais tiles vizinhos contam como "o mesmo chão". */
interface Chao {
  folha: string;
  /** Folha com 4 quadros lado a lado (512 × 128). */
  animado?: boolean;
  /** Centro animado (128 × 32) usado no lugar do centro da folha. */
  centro?: string;
  junta: ReadonlySet<Tile>;
}

const CHAOS: Partial<Record<Tile, Chao>> = {
  areia: { folha: "trans-areia-sobre-grama", junta: new Set<Tile>(["areia", "mar", "caminho"]) },
  caminho: { folha: "trans-caminho-sobre-grama", junta: new Set<Tile>(["caminho", "praca", "ponte", "areia"]) },
  praca: { folha: "trans-praca-sobre-grama", junta: new Set<Tile>(["praca", "fonte", "caminho"]) },
  agua: { folha: "trans-agua-sobre-grama", animado: true, junta: new Set<Tile>(["agua", "ponte"]) },
  mar: { folha: "trans-mar-sobre-areia", centro: "vila-mar", junta: new Set<Tile>(["mar"]) },
};

/** Tiles desenhados direto da folha tiles.png (índice = posição em TILES). */
const DA_FOLHA: Partial<Record<Tile, number>> = { flores: 3, arvore: 6, telhado: 7, parede: 8, porta: 9 };
const ANIMADOS: ReadonlySet<Tile> = new Set<Tile>(["agua", "mar", "fonte"]);

export interface Cenario {
  /** Troca o quadro da água (chamar a cada ~220 ms). */
  animar(quadro: number): void;
}

export function montarCenario(cena: Phaser.Scene, mapa: Mapa): Cenario {
  const largura = mapa.largura * T;
  const altura = mapa.altura * T;
  const imagem = (chave: string) => cena.textures.get(chave).getSourceImage() as CanvasImageSource;
  const tiles = imagem("tiles");

  const tileEm = (x: number, y: number): Tile | null => mapa.tiles[y]?.[x] ?? null;

  /** Desenha os 4 quartos de um chão com borda no tile (x, y). */
  function desenharChao(ctx: CanvasRenderingContext2D, tile: Tile, chao: Chao, x: number, y: number, quadro: number): void {
    const folha = imagem(chao.folha);
    const deslocamento = chao.animado ? quadro * 128 : 0;
    const igual = (dx: number, dy: number) => {
      const vizinho = tileEm(x + dx, y + dy);
      // Fora do mapa conta como o mesmo chão (o mar continua além da borda).
      return vizinho === null || vizinho === tile || chao.junta.has(vizinho);
    };
    for (const [qx, qy] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ] as const) {
      const sx = qx ? 1 : -1;
      const sy = qy ? 1 : -1;
      const h = igual(sx, 0);
      const v = igual(0, sy);
      const d = igual(sx, sy);
      let celula: [number, number];
      if (!h && !v) celula = [qx ? 2 : 0, qy ? 2 : 0];
      else if (!v) celula = [1, qy ? 2 : 0];
      else if (!h) celula = [qx ? 2 : 0, 1];
      else if (!d) celula = [3, qy * 2 + qx];
      else celula = [1, 1];
      const destinoX = x * T + qx * M;
      const destinoY = y * T + qy * M;
      if (celula[0] === 1 && celula[1] === 1 && chao.centro) {
        ctx.drawImage(imagem(chao.centro), quadro * T + qx * M, qy * M, M, M, destinoX, destinoY, M, M);
      } else {
        ctx.drawImage(folha, deslocamento + celula[0] * T + qx * M, celula[1] * T + qy * M, M, M, destinoX, destinoY, M, M);
      }
    }
  }

  // Camada fixa: grama, areia, caminho, praça, flores, árvores e casas.
  const fixo = cena.textures.createCanvas("cenario-fixo", largura, altura)!;
  const ctx = fixo.getContext();
  ctx.imageSmoothingEnabled = false;
  mapa.tiles.forEach((linha, y) =>
    linha.forEach((tile, x) => {
      ctx.drawImage(tiles, 0, 0, T, T, x * T, y * T, T, T);
      if (tile === "mar") ctx.drawImage(imagem("vila-areia"), x * T, y * T);
      const chao = CHAOS[tile];
      if (chao && !ANIMADOS.has(tile)) desenharChao(ctx, tile, chao, x, y, 0);
      const indice = DA_FOLHA[tile];
      if (indice !== undefined) ctx.drawImage(tiles, indice * T, 0, T, T, x * T, y * T, T, T);
    }),
  );
  fixo.refresh();
  cena.add.image(0, 0, "cenario-fixo").setOrigin(0).setDepth(0);

  // Água, mar e fonte: um canvas por quadro, só com esses tiles.
  const quadros: Phaser.GameObjects.Image[] = [];
  for (let q = 0; q < QUADROS_DA_AGUA; q++) {
    const chave = `cenario-agua-${q}`;
    const canvas = cena.textures.createCanvas(chave, largura, altura)!;
    const c = canvas.getContext();
    c.imageSmoothingEnabled = false;
    mapa.tiles.forEach((linha, y) =>
      linha.forEach((tile, x) => {
        if (!ANIMADOS.has(tile)) return;
        if (tile === "fonte") c.drawImage(imagem("vila-fonte"), q * T, 0, T, T, x * T, y * T, T, T);
        else desenharChao(c, tile, CHAOS[tile]!, x, y, q);
      }),
    );
    canvas.refresh();
    quadros.push(cena.add.image(0, 0, chave).setOrigin(0).setDepth(0.1).setVisible(q === 0));
  }

  // A ponte fica por cima da água.
  mapa.tiles.forEach((linha, y) =>
    linha.forEach((tile, x) => {
      if (tile === "ponte") cena.add.image(x * T, y * T, "tiles-quadros", 5).setOrigin(0).setDepth(0.2);
    }),
  );

  return {
    animar(quadro) {
      quadros.forEach((img, i) => img.setVisible(i === quadro % QUADROS_DA_AGUA));
    },
  };
}
