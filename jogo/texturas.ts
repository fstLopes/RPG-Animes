// Arte da vila em public/arte (enviada pelo dono do jogo).
//   arte/vila/tiles.png            11 tiles de 32 × 32, na ordem de TILES
//   arte/vila/{agua,fonte,mar}.png  tiles animados, 4 quadros (128 × 32)
//   arte/transicoes/*.png          bordas entre chãos (veja jogo/cenario.ts)
//   arte/herois/heroi-N.png        16 quadros: 4 por direção (baixo, esquerda, direita, cima),
//                                  cada um parado, pé esquerdo, parado alto, pé direito
//   arte/herois/heroi-N-parado.png 4 quadros de respiração, olhando para baixo
//   arte/npcs/<nome>[-parado].png  mesmo formato do herói
//   arte/objetos/*.png             sombra, balão de fala, folhinhas e respingo
import type Phaser from "phaser";
import { TIPOS_DE_INIMIGO } from "../compartilhado/inimigos.ts";
import type { Direcao, Npc, Tile } from "../compartilhado/mapa.ts";
import { mapas } from "../compartilhado/mapas/index.ts";
import { CORES_DOS_HEROIS } from "../compartilhado/protocolo.ts";

export const TAMANHO_DO_TILE = 32;
const T = TAMANHO_DO_TILE;
export const QUADROS_DA_AGUA = 4;

/** Cor da roupa de cada herói (índice = `Jogador.cor`), usada no nome sobre a cabeça. */
export const CORES_DAS_ROUPAS = ["#e8503a", "#2f7fe0", "#f39a1e", "#36b36a", "#9d6bff", "#e04fa0", "#21b9c9", "#e6e0cf"];

const ORDEM_DAS_DIRECOES: Direcao[] = ["baixo", "esquerda", "direita", "cima"];

/** Pose dentro da direção: 0 parado, 1 pé esquerdo, 2 parado alto (meio do passo), 3 pé direito. */
export type Pose = 0 | 1 | 2 | 3;

/** Quadro da folha de um personagem (16 quadros, 4 por direção). */
export function quadroDoPersonagem(direcao: Direcao, pose: Pose = 0): number {
  return ORDEM_DAS_DIRECOES.indexOf(direcao) * 4 + pose;
}

export const chaveDoHeroi = (cor: number) => `heroi-${cor}`;
export const chaveDoNpc = (npc: Npc) => `npc-${npc.sprite}`;
/** Animação de respirar parado (olhando para baixo) da folha `chave`. */
export const chaveDaRespiracao = (chave: string) => `${chave}-respira`;

const TRANSICOES = ["agua-sobre-grama", "areia-sobre-grama", "caminho-sobre-grama", "mar-sobre-areia", "praca-sobre-grama"];

/** Texturas de uma região (pasta public/arte/regioes/<tema>/). */
export const chaveDaRegiao = (tema: string, nome: string) => `regiao-${tema}-${nome}`;

export const chaveDoInimigo = (sprite: string) => `inimigo-${sprite}`;

const TILES_DA_REGIAO = ["chao", "chao-2", "caminho", "obstaculo", "parede", "decoracao", "entrada", "agua", "caminho-sobre-chao", "agua-sobre-chao"];

/** Todos os NPCs de todos os mapas (a cena troca de mapa sem recarregar). */
function todosOsNpcs(): Npc[] {
  return Object.values(mapas).flatMap((m) => m.npcs);
}

export function carregarArte(cena: Phaser.Scene): void {
  const npcs = todosOsNpcs();
  const quadro = { frameWidth: T, frameHeight: T };
  for (const tema of new Set(Object.values(mapas).map((m) => m.tema))) {
    if (tema === "vila") continue;
    for (const nome of TILES_DA_REGIAO) cena.load.image(chaveDaRegiao(tema, nome), `arte/regioes/${tema}/${nome}.png`);
  }
  for (const tipo of Object.values(TIPOS_DE_INIMIGO)) {
    const lado = tipo.chefe ? 2 * T : T;
    cena.load.spritesheet(chaveDoInimigo(tipo.sprite), `arte/inimigos/${tipo.sprite}.png`, { frameWidth: lado, frameHeight: lado });
  }
  for (const nome of ["bau-fechado", "bau-aberto", "moeda", "alerta"]) cena.load.image(nome, `arte/objetos/${nome}.png`);
  cena.load.spritesheet("portal", "arte/objetos/portal.png", quadro);
  cena.load.spritesheet("transicao-batalha", "arte/objetos/transicao-batalha.png", quadro);
  cena.load.image("tiles", "arte/vila/tiles.png");
  cena.load.spritesheet("tiles-quadros", "arte/vila/tiles.png", quadro);
  cena.load.image("vila-areia", "arte/vila/areia.png");
  for (const nome of ["agua", "fonte", "mar"]) cena.load.image(`vila-${nome}`, `arte/vila/${nome}.png`);
  for (const nome of TRANSICOES) cena.load.image(`trans-${nome}`, `arte/transicoes/${nome}.png`);
  const personagens: [string, string][] = [];
  for (let cor = 0; cor < CORES_DOS_HEROIS; cor++) personagens.push([chaveDoHeroi(cor), `arte/herois/heroi-${cor}`]);
  for (const sprite of new Set(npcs.map((n) => n.sprite))) personagens.push([`npc-${sprite}`, `arte/npcs/${sprite}`]);
  for (const [chave, caminho] of personagens) {
    cena.load.spritesheet(chave, `${caminho}.png`, quadro);
    cena.load.spritesheet(`${chave}-parado`, `${caminho}-parado.png`, quadro);
  }
  cena.load.image("sombra", "arte/objetos/sombra.png");
  cena.load.image("fala", "arte/objetos/fala.png");
  cena.load.spritesheet("passo-grama", "arte/objetos/passo-grama.png", quadro);
  cena.load.spritesheet("respingo", "arte/objetos/respingo.png", quadro);
}

/** Cria as animações depois do carregamento. */
export function criarAnimacoes(cena: Phaser.Scene): void {
  if (cena.anims.exists("portal")) return;
  const chaves = [...Array(CORES_DOS_HEROIS).keys()].map(chaveDoHeroi);
  for (const sprite of new Set(todosOsNpcs().map((n) => n.sprite))) chaves.push(`npc-${sprite}`);
  for (const chave of chaves) {
    if (!cena.textures.exists(`${chave}-parado`)) continue;
    cena.anims.create({
      key: chaveDaRespiracao(chave),
      frames: cena.anims.generateFrameNumbers(`${chave}-parado`, { start: 0, end: 3 }),
      frameRate: 4,
      repeat: -1,
      repeatDelay: 600,
    });
  }
  cena.anims.create({ key: "passo-grama", frames: cena.anims.generateFrameNumbers("passo-grama", { start: 0, end: 2 }), frameRate: 18, hideOnComplete: true });
  cena.anims.create({ key: "portal", frames: cena.anims.generateFrameNumbers("portal", { start: 0, end: 3 }), frameRate: 6, repeat: -1 });
  cena.anims.create({ key: "transicao-batalha", frames: cena.anims.generateFrameNumbers("transicao-batalha", { start: 0, end: 7 }), frameRate: 16 });
  cena.anims.create({ key: "respingo", frames: cena.anims.generateFrameNumbers("respingo", { start: 0, end: 3 }), frameRate: 18, hideOnComplete: true });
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
    }),
  );
}
