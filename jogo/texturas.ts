// Arte da vila: tiles e personagens em public/arte (enviados pelo dono do jogo).
//   arte/vila/tiles.png       11 tiles de 32 × 32, na ordem de TILES
//   arte/herois/heroi-N.png   8 quadros de 32 × 32 (uma folha por cor de roupa)
//   arte/npcs/<nome>.png      mesmo formato do herói
import type Phaser from "phaser";
import type { Direcao, Npc, Tile } from "../compartilhado/mapa.ts";
import { CORES_DOS_HEROIS } from "../compartilhado/protocolo.ts";

export const TAMANHO_DO_TILE = 32;
const T = TAMANHO_DO_TILE;

/** Cor da roupa de cada herói (índice = `Jogador.cor`), usada no nome sobre a cabeça. */
export const CORES_DAS_ROUPAS = ["#e8503a", "#2f7fe0", "#f39a1e", "#36b36a", "#9d6bff", "#e04fa0", "#21b9c9", "#e6e0cf"];

const ORDEM_DAS_DIRECOES: Direcao[] = ["baixo", "esquerda", "direita", "cima"];

/** Quadro da folha de um personagem: direção + passo (0 parado, 1 andando). */
export function quadroDoPersonagem(direcao: Direcao, passo: 0 | 1): number {
  return ORDEM_DAS_DIRECOES.indexOf(direcao) * 2 + passo;
}

export const chaveDoHeroi = (cor: number) => `heroi-${cor}`;
export const chaveDoNpc = (npc: Npc) => `npc-${npc.sprite}`;

export function carregarArte(cena: Phaser.Scene, npcs: Npc[]): void {
  const quadro = { frameWidth: T, frameHeight: T };
  cena.load.image("tiles", "arte/vila/tiles.png");
  for (let cor = 0; cor < CORES_DOS_HEROIS; cor++) {
    cena.load.spritesheet(chaveDoHeroi(cor), `arte/herois/heroi-${cor}.png`, quadro);
  }
  for (const sprite of new Set(npcs.map((n) => n.sprite))) {
    cena.load.spritesheet(`npc-${sprite}`, `arte/npcs/${sprite}.png`, quadro);
  }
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
      g.lineStyle(6, 0x8a8f9c).strokeRect(px + 3, py + 3, w - 6, h - 6);
      g.lineStyle(2, 0xc4c8d0).strokeRect(px + 1, py + 1, w - 2, h - 2);
      g.lineStyle(2, 0x2b2d42).strokeRect(px + 6, py + 6, w - 12, h - 12);
      g.fillStyle(0x8a8f9c).fillCircle(px + w / 2, py + h / 2, 7);
      g.fillStyle(0xe6f6ff).fillCircle(px + w / 2, py + h / 2, 4);
    }),
  );
}
