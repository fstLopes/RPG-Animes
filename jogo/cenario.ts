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
import { TAMANHO_DO_TILE, QUADROS_DA_AGUA, chaveDaRegiao } from "./texturas.ts";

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

/** Como cada tema desenha os tiles. */
interface Estilo {
  /** Chão de baixo, em todo tile. */
  base: (ctx: CanvasRenderingContext2D, x: number, y: number) => void;
  chaos: Partial<Record<Tile, Chao>>;
  /** Tiles desenhados por cima da base com uma imagem inteira. */
  inteiros: Partial<
    Record<Tile, (ctx: CanvasRenderingContext2D, x: number, y: number) => void>
  >;
  ponte: boolean;
}

const ANIMADOS: ReadonlySet<Tile> = new Set<Tile>(["agua", "mar", "fonte"]);
export interface Cenario {
  /** Troca o quadro da água (chamar a cada ~220 ms). */
  animar(quadro: number): void;
}

export function montarCenario(cena: Phaser.Scene, mapa: Mapa): Cenario {
  const largura = mapa.largura * T;
  const altura = mapa.altura * T;
  const imagem = (chave: string) =>
    cena.textures.get(chave).getSourceImage() as CanvasImageSource;
  const estilo = estiloDoTema(mapa, imagem);

  const tileEm = (x: number, y: number): Tile | null =>
    mapa.tiles[y]?.[x] ?? null;

  /** Desenha os 4 quartos de um chão com borda no tile (x, y). */
  function desenharChao(
    ctx: CanvasRenderingContext2D,
    tile: Tile,
    chao: Chao,
    x: number,
    y: number,
    quadro: number,
  ): void {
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
        ctx.drawImage(
          imagem(chao.centro),
          quadro * T + qx * M,
          qy * M,
          M,
          M,
          destinoX,
          destinoY,
          M,
          M,
        );
      } else {
        ctx.drawImage(
          folha,
          deslocamento + celula[0] * T + qx * M,
          celula[1] * T + qy * M,
          M,
          M,
          destinoX,
          destinoY,
          M,
          M,
        );
      }
    }
  }

  // Camada fixa: grama, areia, caminho, praça, flores, árvores e casas.
  for (const chave of cena.textures.getTextureKeys())
    if (chave.startsWith("cenario-")) cena.textures.remove(chave);
  const fixo = cena.textures.createCanvas("cenario-fixo", largura, altura)!;
  const ctx = fixo.getContext();
  ctx.imageSmoothingEnabled = false;
  mapa.tiles.forEach((linha, y) =>
    linha.forEach((tile, x) => {
      estilo.base(ctx, x, y);
      const chao = estilo.chaos[tile];
      if (chao && !ANIMADOS.has(tile)) desenharChao(ctx, tile, chao, x, y, 0);
      estilo.inteiros[tile]?.(ctx, x, y);
    }),
  );
  fixo.refresh();
  cena.add.image(0, 0, "cenario-fixo").setOrigin(0).setDepth(0);

  const fontes = blocosDe(mapa, "fonte");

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
        const chao = estilo.chaos[tile];
        if (tile === "fonte") aguaDaFonte(c, imagem("vila-fonte"), q, x, y);
        else if (chao) desenharChao(c, tile, chao, x, y, q);
      }),
    );
    // Um repuxo só, no meio de cada fonte, em vez de um por tile.
    for (const f of fontes) {
      const lado = Math.min(f.largura, f.altura) * T;
      const cx = (f.x + f.largura / 2) * T;
      const cy = (f.y + f.altura / 2) * T;
      c.drawImage(
        imagem("vila-fonte"),
        q * T,
        0,
        T,
        T,
        cx - lado / 2,
        cy - lado / 2,
        lado,
        lado,
      );
    }
    canvas.refresh();
    quadros.push(
      cena.add
        .image(0, 0, chave)
        .setOrigin(0)
        .setDepth(0.1)
        .setVisible(q === 0),
    );
  }

  // A ponte fica por cima da água. A arte é de uma ponte "em pé" (tábuas deitadas,
  // corrimãos dos lados); quando o caminho atravessa na horizontal ela gira 90°,
  // e os corrimãos viram uma linha só de um lado a outro.
  mapa.tiles.forEach((linha, y) =>
    linha.forEach((tile, x) => {
      if (tile !== "ponte" || !estilo.ponte) return;
      const deitada =
        ["ponte", "caminho"].includes(tileEm(x - 1, y) ?? "") ||
        ["ponte", "caminho"].includes(tileEm(x + 1, y) ?? "");
      cena.add
        .image(x * T + T / 2, y * T + T / 2, "tiles-quadros", 5)
        .setAngle(deitada ? 90 : 0)
        .setDepth(0.2);
    }),
  );

  return {
    animar(quadro) {
      quadros.forEach((img, i) =>
        img.setVisible(i === quadro % QUADROS_DA_AGUA),
      );
    },
  };
}

function estiloDoTema(
  mapa: Mapa,
  imagem: (chave: string) => CanvasImageSource,
): Estilo {
  const inteiro =
    (chave: string, sx = 0) =>
    (ctx: CanvasRenderingContext2D, x: number, y: number) =>
      ctx.drawImage(imagem(chave), sx, 0, T, T, x * T, y * T, T, T);
  if (mapa.tema === "vila") {
    const folha = (indice: number) => inteiro("tiles", indice * T);
    return {
      base: (ctx, x, y) => {
        folha(0)(ctx, x, y);
        if (mapa.tiles[y]?.[x] === "mar") inteiro("vila-areia")(ctx, x, y);
      },
      chaos: {
        // A areia entra pelo vão das árvores e o caminho termina arredondado antes dela
        // (sem junta entre os dois, senão a troca de textura vira uma linha reta).
        areia: {
          folha: "trans-areia-sobre-grama",
          junta: new Set<Tile>(["areia", "mar"]),
        },
        caminho: {
          folha: "trans-caminho-sobre-grama",
          junta: new Set<Tile>(["caminho", "praca", "ponte"]),
        },
        praca: {
          folha: "trans-praca-sobre-grama",
          junta: new Set<Tile>(["praca", "fonte", "caminho"]),
        },
        agua: {
          folha: "trans-agua-sobre-grama",
          animado: true,
          junta: new Set<Tile>(["agua", "ponte"]),
        },
        mar: {
          folha: "trans-mar-sobre-areia",
          centro: "vila-mar",
          junta: new Set<Tile>(["mar"]),
        },
      },
      inteiros: {
        flores: folha(3),
        arvore: folha(6),
        telhado: folha(7),
        parede: folha(8),
        porta: folha(9),
      },
      ponte: true,
    };
  }
  const r = (nome: string) => chaveDaRegiao(mapa.tema, nome);
  return {
    base: inteiro(r("chao")),
    chaos: {
      caminho: {
        folha: r("caminho-sobre-chao"),
        junta: new Set<Tile>(["caminho", "entrada"]),
      },
      agua: {
        folha: r("agua-sobre-chao"),
        centro: r("agua"),
        junta: new Set<Tile>(["agua"]),
      },
    },
    inteiros: {
      chao2: inteiro(r("chao-2")),
      flores: inteiro(r("decoracao")),
      arvore: inteiro(r("obstaculo")),
      parede: inteiro(r("parede")),
      entrada: inteiro(r("entrada")),
    },
    ponte: false,
  };
}

/** Água lisa da fonte (a cor e as ondinhas da borda do quadro, sem o repuxo). */
function aguaDaFonte(
  c: CanvasRenderingContext2D,
  fonte: CanvasImageSource,
  q: number,
  x: number,
  y: number,
): void {
  // A faixa de baixo do quadro (8 px) só tem água: repete 4 vezes para cobrir o tile.
  for (let k = 0; k < 4; k++)
    c.drawImage(fonte, q * T, T - 8, T, 8, x * T, y * T + k * 8, T, 8);
}

/** Retângulos formados por tiles iguais vizinhos (as fontes da vila são 3 × 2). */
function blocosDe(
  mapa: Mapa,
  alvo: Tile,
): { x: number; y: number; largura: number; altura: number }[] {
  const vistos = new Set<string>();
  const blocos: { x: number; y: number; largura: number; altura: number }[] =
    [];
  mapa.tiles.forEach((linha, y) =>
    linha.forEach((tile, x) => {
      if (tile !== alvo || vistos.has(`${x},${y}`)) return;
      let minX = x,
        maxX = x,
        minY = y,
        maxY = y;
      const fila = [[x, y]];
      vistos.add(`${x},${y}`);
      while (fila.length) {
        const [ax, ay] = fila.pop()!;
        minX = Math.min(minX, ax!);
        maxX = Math.max(maxX, ax!);
        minY = Math.min(minY, ay!);
        maxY = Math.max(maxY, ay!);
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = ax! + dx!,
            ny = ay! + dy!;
          if (mapa.tiles[ny]?.[nx] === alvo && !vistos.has(`${nx},${ny}`)) {
            vistos.add(`${nx},${ny}`);
            fila.push([nx, ny]);
          }
        }
      }
      blocos.push({
        x: minX,
        y: minY,
        largura: maxX - minX + 1,
        altura: maxY - minY + 1,
      });
    }),
  );
  return blocos;
}
