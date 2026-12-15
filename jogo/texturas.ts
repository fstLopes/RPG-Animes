// Arte provisória desenhada em código: tiles da vila e heróis em 4 direções.
// Quando houver arte definitiva, basta carregar imagens com as mesmas chaves e quadros.
import type Phaser from "phaser";
import { TILES, type Direcao, type Tile } from "../compartilhado/mapa.ts";
import { CORES_DOS_HEROIS } from "../compartilhado/protocolo.ts";

export const TAMANHO_DO_TILE = 32;
const T = TAMANHO_DO_TILE;

/** Cor da roupa de cada herói (índice = `Jogador.cor`). */
export const CORES_DAS_ROUPAS = ["#e8503a", "#2f7fe0", "#f39a1e", "#36b36a", "#9d6bff", "#e04fa0", "#21b9c9", "#e6e0cf"];

type Pincel = CanvasRenderingContext2D;

function retangulo(c: Pincel, cor: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = cor;
  c.fillRect(x, y, w, h);
}

function pontilhar(c: Pincel, cor: string, semente: number, quantos: number) {
  let s = semente;
  for (let i = 0; i < quantos; i++) {
    s = (s * 9301 + 49297) % 233280;
    const x = Math.floor((s / 233280) * (T - 2));
    s = (s * 9301 + 49297) % 233280;
    const y = Math.floor((s / 233280) * (T - 2));
    retangulo(c, cor, x, y, 2, 2);
  }
}

const DESENHOS: Record<Tile, (c: Pincel) => void> = {
  grama(c) {
    retangulo(c, "#4f9a3c", 0, 0, T, T);
    pontilhar(c, "#5fae47", 7, 10);
    pontilhar(c, "#3f8430", 13, 5);
  },
  caminho(c) {
    retangulo(c, "#c9a46a", 0, 0, T, T);
    pontilhar(c, "#b48f57", 3, 9);
    pontilhar(c, "#dcbb84", 21, 5);
  },
  praca(c) {
    retangulo(c, "#b9b3a6", 0, 0, T, T);
    c.strokeStyle = "#9c968a";
    c.lineWidth = 1;
    c.strokeRect(0.5, 0.5, 15, 15);
    c.strokeRect(16.5, 0.5, 15, 15);
    c.strokeRect(8.5, 16.5, 15, 15);
    c.strokeRect(-7.5, 16.5, 15, 15);
    c.strokeRect(24.5, 16.5, 15, 15);
  },
  flores(c) {
    DESENHOS.grama(c);
    const flores: [number, number, string][] = [
      [6, 7, "#ffd84a"],
      [20, 5, "#ff7aa8"],
      [13, 17, "#ffffff"],
      [25, 22, "#ffd84a"],
      [5, 25, "#ff7aa8"],
    ];
    for (const [x, y, cor] of flores) {
      retangulo(c, cor, x, y, 4, 4);
      retangulo(c, "#8a5a1c", x + 1, y + 1, 2, 2);
    }
  },
  agua(c) {
    retangulo(c, "#2c6fd1", 0, 0, T, T);
    c.strokeStyle = "#5c9bf0";
    c.lineWidth = 2;
    for (const y of [8, 20]) {
      c.beginPath();
      c.moveTo(3, y);
      c.quadraticCurveTo(9, y - 4, 15, y);
      c.quadraticCurveTo(21, y + 4, 28, y);
      c.stroke();
    }
  },
  ponte(c) {
    retangulo(c, "#2c6fd1", 0, 0, T, T);
    retangulo(c, "#9a6a35", 0, 3, T, 26);
    for (let x = 0; x < T; x += 8) retangulo(c, "#7c5228", x, 3, 1, 26);
    retangulo(c, "#5b3a1b", 0, 3, T, 2);
    retangulo(c, "#5b3a1b", 0, 27, T, 2);
  },
  arvore(c) {
    DESENHOS.grama(c);
    retangulo(c, "#6b4423", 13, 20, 6, 10);
    c.fillStyle = "#2f6e2a";
    c.beginPath();
    c.arc(16, 14, 12, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#3f8a36";
    c.beginPath();
    c.arc(13, 11, 7, 0, Math.PI * 2);
    c.fill();
  },
  telhado(c) {
    retangulo(c, "#b3412f", 0, 0, T, T);
    for (let y = 4; y < T; y += 8) retangulo(c, "#8f2f22", 0, y, T, 2);
  },
  parede(c) {
    retangulo(c, "#e3d2ad", 0, 0, T, T);
    retangulo(c, "#c7b48b", 0, 0, T, 3);
    retangulo(c, "#5e86b8", 9, 9, 14, 12);
    retangulo(c, "#e3d2ad", 15, 9, 2, 12);
    retangulo(c, "#e3d2ad", 9, 14, 14, 2);
  },
  porta(c) {
    retangulo(c, "#e3d2ad", 0, 0, T, T);
    retangulo(c, "#c7b48b", 0, 0, T, 3);
    retangulo(c, "#6b4423", 8, 6, 16, 26);
    retangulo(c, "#ffd84a", 19, 19, 3, 3);
  },
  fonte(c) {
    // Só a água: a borda de pedra é desenhada em volta da fonte inteira (desenharBordasDasFontes).
    retangulo(c, "#3f86e0", 0, 0, T, T);
    pontilhar(c, "#6aa6f2", 5, 6);
  },
};

/** Folha com um tile de cada tipo, na ordem de `TILES`. */
export function criarFolhaDeTiles(cena: Phaser.Scene): void {
  const textura = cena.textures.createCanvas("tiles", T * TILES.length, T);
  if (!textura) return;
  const c = textura.getContext();
  TILES.forEach((tile, i) => {
    c.save();
    c.translate(i * T, 0);
    c.beginPath();
    c.rect(0, 0, T, T);
    c.clip();
    DESENHOS[tile](c);
    c.restore();
  });
  textura.refresh();
}

const ORDEM_DAS_DIRECOES: Direcao[] = ["baixo", "esquerda", "direita", "cima"];

/** Nome do quadro de um herói: direção + passo (0 parado, 1 andando). */
export function quadroDoHeroi(direcao: Direcao, passo: 0 | 1): string {
  return `${direcao}-${passo}`;
}

/** Uma folha por cor: 4 direções × 2 quadros de 32 × 32. */
export function criarFolhasDosHerois(cena: Phaser.Scene): void {
  for (let cor = 0; cor < CORES_DOS_HEROIS; cor++) {
    const chave = `heroi-${cor}`;
    const textura = cena.textures.createCanvas(chave, T * 8, T);
    if (!textura) continue;
    const c = textura.getContext();
    ORDEM_DAS_DIRECOES.forEach((direcao, d) => {
      for (const passo of [0, 1] as const) {
        const coluna = d * 2 + passo;
        c.save();
        c.translate(coluna * T, 0);
        desenharHeroi(c, direcao, passo, CORES_DAS_ROUPAS[cor]!);
        c.restore();
        textura.add(quadroDoHeroi(direcao, passo), 0, coluna * T, 0, T, T);
      }
    });
    textura.refresh();
  }
}

function desenharHeroi(c: Pincel, direcao: Direcao, passo: 0 | 1, roupa: string) {
  const pele = "#f2c9a0";
  const cabelo = "#2a1d14";
  // sombra
  c.fillStyle = "rgba(0,0,0,0.25)";
  c.beginPath();
  c.ellipse(16, 29, 9, 3, 0, 0, Math.PI * 2);
  c.fill();
  // pernas (alternam no passo)
  const perna = passo === 1 ? 2 : 0;
  retangulo(c, "#2b2f4a", 11, 21 - perna, 4, 7 + perna);
  retangulo(c, "#2b2f4a", 17, 21 + perna - (passo ? 2 : 0), 4, 7 - perna + (passo ? 2 : 0));
  // corpo
  retangulo(c, roupa, 9, 13, 14, 10);
  retangulo(c, "rgba(0,0,0,0.18)", 9, 20, 14, 3);
  // braços
  const braco = passo === 1 ? 1 : 0;
  retangulo(c, roupa, 6, 14 + braco, 3, 7);
  retangulo(c, roupa, 23, 14 - braco, 3, 7);
  retangulo(c, pele, 6, 21 + braco, 3, 2);
  retangulo(c, pele, 23, 21 - braco, 3, 2);
  // cabeça
  retangulo(c, pele, 9, 2, 14, 12);
  retangulo(c, cabelo, 8, 1, 16, 4);
  if (direcao === "cima") {
    retangulo(c, cabelo, 8, 1, 16, 11);
    return;
  }
  if (direcao === "baixo") {
    retangulo(c, cabelo, 8, 1, 3, 8);
    retangulo(c, cabelo, 21, 1, 3, 8);
    retangulo(c, "#1b1b2b", 12, 8, 2, 3);
    retangulo(c, "#1b1b2b", 18, 8, 2, 3);
    return;
  }
  const olho = direcao === "esquerda" ? 10 : 20;
  const nuca = direcao === "esquerda" ? 19 : 8;
  retangulo(c, cabelo, nuca, 1, 5, 10);
  retangulo(c, "#1b1b2b", olho, 8, 2, 3);
}

/** Borda de pedra e repuxo em volta de cada bloco de tiles de fonte. */
export function desenharBordasDasFontes(cena: Phaser.Scene, tiles: Tile[][]): void {
  const visto = new Set<string>();
  tiles.forEach((linha, y) =>
    linha.forEach((tile, x) => {
      if (tile !== "fonte" || visto.has(`${x},${y}`)) return;
      let x2 = x;
      while (linha[x2 + 1] === "fonte") x2++;
      let y2 = y;
      while (tiles[y2 + 1]?.[x] === "fonte") y2++;
      for (let yy = y; yy <= y2; yy++) for (let xx = x; xx <= x2; xx++) visto.add(`${xx},${yy}`);
      const g = cena.add.graphics().setDepth(1);
      const [px, py, w, h] = [x * T, y * T, (x2 - x + 1) * T, (y2 - y + 1) * T];
      g.lineStyle(6, 0x7f8a94).strokeRect(px + 3, py + 3, w - 6, h - 6);
      g.lineStyle(2, 0xa9b3bc).strokeRect(px + 1, py + 1, w - 2, h - 2);
      g.fillStyle(0x7f8a94).fillCircle(px + w / 2, py + h / 2, 7);
      g.fillStyle(0xcfe6ff).fillCircle(px + w / 2, py + h / 2, 4);
    }),
  );
}
