// Mapas em grade: leitura do desenho em texto e regras de passagem.

/**
 * Tipos de tile. Os 11 primeiros seguem a ordem da folha arte/vila/tiles.png;
 * areia e mar vêm em arquivos próprios.
 */
export const TILES = ["grama", "caminho", "praca", "flores", "agua", "ponte", "arvore", "telhado", "parede", "porta", "fonte", "areia", "mar"] as const;
export type Tile = (typeof TILES)[number];

/** Legenda dos desenhos em texto. `@` é o ponto de chegada (desenhado como praça). */
const LEGENDA: Record<string, Tile> = {
  ".": "grama",
  ",": "caminho",
  P: "praca",
  "@": "praca",
  F: "flores",
  "~": "agua",
  "=": "ponte",
  T: "arvore",
  R: "telhado",
  H: "parede",
  D: "porta",
  O: "fonte",
  a: "areia",
  m: "mar",
};

/** Tiles onde não se pode pisar. */
const BLOQUEIAM: ReadonlySet<Tile> = new Set<Tile>(["agua", "arvore", "telhado", "parede", "porta", "fonte", "mar"]);

/** Personagem parado no mapa. Ocupa o tile onde está. */
export interface Npc {
  id: string;
  nome: string;
  /** Folha em public/arte/npcs/<sprite>.png (mesmo formato do herói). */
  sprite: string;
  x: number;
  y: number;
  direcao: Direcao;
  /** O que diz quando o jogador conversa (uma fala por caixa). */
  falas: string[];
}

export interface Mapa {
  id: string;
  nome: string;
  largura: number;
  altura: number;
  /** `tiles[y][x]` */
  tiles: Tile[][];
  inicio: { x: number; y: number };
  npcs: Npc[];
}

export function lerMapa(id: string, nome: string, linhas: string[], npcs: Npc[] = []): Mapa {
  const largura = linhas[0]?.length ?? 0;
  let inicio: { x: number; y: number } | null = null;
  const tiles = linhas.map((linha, y) => {
    if (linha.length !== largura) throw new Error(`Mapa ${id}: a linha ${y} tem ${linha.length} colunas, esperado ${largura}.`);
    return [...linha].map((c, x) => {
      const tile = LEGENDA[c];
      if (!tile) throw new Error(`Mapa ${id}: caractere desconhecido "${c}" em ${x},${y}.`);
      if (c === "@") inicio = { x, y };
      return tile;
    });
  });
  if (!inicio) throw new Error(`Mapa ${id}: falta o ponto de chegada "@".`);
  const chegada: { x: number; y: number } = inicio;
  const mapa: Mapa = { id, nome, largura, altura: linhas.length, tiles, inicio: chegada, npcs: [] };
  for (const npc of npcs) {
    if (!passavel(mapa, npc.x, npc.y)) throw new Error(`Mapa ${id}: ${npc.id} está num tile bloqueado ou ocupado.`);
    if (npc.x === chegada.x && npc.y === chegada.y) throw new Error(`Mapa ${id}: ${npc.id} está na chegada.`);
    mapa.npcs.push(npc);
  }
  return mapa;
}

export type Direcao = "cima" | "baixo" | "esquerda" | "direita";
export const DIRECOES: readonly Direcao[] = ["cima", "baixo", "esquerda", "direita"];

const DESLOCAMENTO: Record<Direcao, { dx: number; dy: number }> = {
  cima: { dx: 0, dy: -1 },
  baixo: { dx: 0, dy: 1 },
  esquerda: { dx: -1, dy: 0 },
  direita: { dx: 1, dy: 0 },
};

export function tileEm(mapa: Mapa, x: number, y: number): Tile | null {
  return mapa.tiles[y]?.[x] ?? null;
}

export function npcEm(mapa: Mapa, x: number, y: number): Npc | null {
  return mapa.npcs.find((n) => n.x === x && n.y === y) ?? null;
}

export function passavel(mapa: Mapa, x: number, y: number): boolean {
  const tile = tileEm(mapa, x, y);
  return tile !== null && !BLOQUEIAM.has(tile) && !npcEm(mapa, x, y);
}

/** Tile à frente de quem está em (x, y) olhando para a direção. */
export function aFrente(x: number, y: number, direcao: Direcao): { x: number; y: number } {
  const { dx, dy } = DESLOCAMENTO[direcao];
  return { x: x + dx, y: y + dy };
}

/** Direção de (x, y) para um vizinho em (x2, y2), ou null se não for vizinho. */
export function direcaoPara(x: number, y: number, x2: number, y2: number): Direcao | null {
  for (const d of DIRECOES) {
    const f = aFrente(x, y, d);
    if (f.x === x2 && f.y === y2) return d;
  }
  return null;
}

/** Um passo na direção dada. Se o destino bloqueia, o herói só vira. */
export function passo(mapa: Mapa, x: number, y: number, direcao: Direcao): { x: number; y: number; andou: boolean } {
  const { dx, dy } = DESLOCAMENTO[direcao];
  if (passavel(mapa, x + dx, y + dy)) return { x: x + dx, y: y + dy, andou: true };
  return { x, y, andou: false };
}
