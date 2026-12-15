// Mapas em grade: leitura do desenho em texto e regras de passagem.

/** Tipos de tile. A ordem define o índice do tile na folha gerada pelo jogo. */
export const TILES = ["grama", "caminho", "praca", "flores", "agua", "ponte", "arvore", "telhado", "parede", "porta", "fonte"] as const;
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
};

/** Tiles onde não se pode pisar. */
const BLOQUEIAM: ReadonlySet<Tile> = new Set<Tile>(["agua", "arvore", "telhado", "parede", "porta", "fonte"]);

export interface Mapa {
  id: string;
  nome: string;
  largura: number;
  altura: number;
  /** `tiles[y][x]` */
  tiles: Tile[][];
  inicio: { x: number; y: number };
}

export function lerMapa(id: string, nome: string, linhas: string[]): Mapa {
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
  return { id, nome, largura, altura: linhas.length, tiles, inicio };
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

export function passavel(mapa: Mapa, x: number, y: number): boolean {
  const tile = tileEm(mapa, x, y);
  return tile !== null && !BLOQUEIAM.has(tile);
}

/** Um passo na direção dada. Se o destino bloqueia, o herói só vira. */
export function passo(mapa: Mapa, x: number, y: number, direcao: Direcao): { x: number; y: number; andou: boolean } {
  const { dx, dy } = DESLOCAMENTO[direcao];
  if (passavel(mapa, x + dx, y + dy)) return { x: x + dx, y: y + dy, andou: true };
  return { x, y, andou: false };
}
