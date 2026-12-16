// Mapas em grade: leitura do desenho em texto e regras de passagem.

/**
 * Tipos de tile. Os 11 primeiros seguem a ordem da folha arte/vila/tiles.png; os outros
 * vêm em arquivos próprios. Nas regiões, cada tipo usa o desenho da região
 * (grama = chão, arvore = obstáculo, flores = decoração; veja jogo/cenario.ts).
 */
export const TILES = [
  "grama",
  "caminho",
  "praca",
  "flores",
  "agua",
  "ponte",
  "arvore",
  "telhado",
  "parede",
  "porta",
  "fonte",
  "areia",
  "mar",
  "chao2",
  "entrada",
] as const;
export type Tile = (typeof TILES)[number];

/** Legenda dos desenhos em texto. `@` é o ponto de chegada (desenhado como `chegada`). */
const LEGENDA: Record<string, Tile> = {
  ".": "grama",
  ",": "caminho",
  P: "praca",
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
  ":": "chao2",
  E: "entrada",
};

/** Tiles onde não se pode pisar. */
const BLOQUEIAM: ReadonlySet<Tile> = new Set<Tile>(["agua", "arvore", "telhado", "parede", "porta", "fonte", "mar"]);

/** Visual do mapa: a vila ou uma região (pasta em public/arte/regioes/<tema>/). */
export type Tema = "vila" | "one-piece/east-blue";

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
  /** Depois da conversa abre o menu do serviço (pago com moedas). */
  servico?: ServicoDoNpc;
}

export type ServicoDoNpc = "loja" | "treino" | "cura";

/** Pisar no portal leva a outro mapa. */
export interface Portal {
  x: number;
  y: number;
  destino: { mapa: string; x: number; y: number; direcao: Direcao };
}

/** Baú (bloqueia, abre ao encostar) ou moeda no chão (pega ao pisar). Cada jogador pega uma vez. */
export interface Coletavel {
  id: string;
  tipo: "bau" | "moeda";
  x: number;
  y: number;
  moedas: number;
}

/** Onde um inimigo nasce. Ele anda até `raio` tiles de casa (chefes ficam parados). */
export interface PontoDeInimigo {
  id: string;
  /** Chave em compartilhado/inimigos.ts. */
  tipo: string;
  x: number;
  y: number;
  raio: number;
}

export interface Mapa {
  id: string;
  nome: string;
  tema: Tema;
  largura: number;
  altura: number;
  /** `tiles[y][x]` */
  tiles: Tile[][];
  inicio: { x: number; y: number };
  npcs: Npc[];
  portais: Portal[];
  coletaveis: Coletavel[];
  inimigos: PontoDeInimigo[];
}

export interface OpcoesDoMapa {
  tema?: Tema;
  /** Tile desenhado no ponto de chegada `@` (padrão: praça). */
  chegada?: Tile;
  npcs?: Npc[];
  portais?: Portal[];
  coletaveis?: Coletavel[];
  inimigos?: PontoDeInimigo[];
}

export function lerMapa(id: string, nome: string, linhas: string[], opcoes: OpcoesDoMapa | Npc[] = {}): Mapa {
  const o: OpcoesDoMapa = Array.isArray(opcoes) ? { npcs: opcoes } : opcoes;
  const largura = linhas[0]?.length ?? 0;
  let inicio: { x: number; y: number } | null = null;
  const tiles = linhas.map((linha, y) => {
    if (linha.length !== largura) throw new Error(`Mapa ${id}: a linha ${y} tem ${linha.length} colunas, esperado ${largura}.`);
    return [...linha].map((c, x) => {
      if (c === "@") {
        inicio = { x, y };
        return o.chegada ?? "praca";
      }
      const tile = LEGENDA[c];
      if (!tile) throw new Error(`Mapa ${id}: caractere desconhecido "${c}" em ${x},${y}.`);
      return tile;
    });
  });
  if (!inicio) throw new Error(`Mapa ${id}: falta o ponto de chegada "@".`);
  const chegada: { x: number; y: number } = inicio;
  const mapa: Mapa = {
    id,
    nome,
    tema: o.tema ?? "vila",
    largura,
    altura: linhas.length,
    tiles,
    inicio: chegada,
    npcs: [],
    portais: [],
    coletaveis: [],
    inimigos: [],
  };
  const ocupados = new Set<string>([`${chegada.x},${chegada.y}`]);
  const ocupar = (x: number, y: number, quem: string) => {
    const chave = `${x},${y}`;
    if (x === chegada.x && y === chegada.y) throw new Error(`Mapa ${id}: ${quem} está na chegada.`);
    if (!passavel(mapa, x, y) || ocupados.has(chave)) throw new Error(`Mapa ${id}: ${quem} está num tile bloqueado ou ocupado.`);
    ocupados.add(chave);
  };
  for (const npc of o.npcs ?? []) {
    ocupar(npc.x, npc.y, npc.id);
    mapa.npcs.push(npc);
  }
  for (const p of o.portais ?? []) {
    ocupar(p.x, p.y, `portal ${p.x},${p.y}`);
    mapa.portais.push(p);
  }
  for (const c of o.coletaveis ?? []) {
    ocupar(c.x, c.y, c.id);
    mapa.coletaveis.push(c);
  }
  for (const i of o.inimigos ?? []) {
    ocupar(i.x, i.y, i.id);
    mapa.inimigos.push(i);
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

export function bauEm(mapa: Mapa, x: number, y: number): Coletavel | null {
  return mapa.coletaveis.find((c) => c.tipo === "bau" && c.x === x && c.y === y) ?? null;
}

export function portalEm(mapa: Mapa, x: number, y: number): Portal | null {
  return mapa.portais.find((p) => p.x === x && p.y === y) ?? null;
}

/** Chão onde se pode pisar: sem NPC nem baú. Inimigos andam por cima disso e são checados à parte. */
export function passavel(mapa: Mapa, x: number, y: number): boolean {
  const tile = tileEm(mapa, x, y);
  return tile !== null && !BLOQUEIAM.has(tile) && !npcEm(mapa, x, y) && !bauEm(mapa, x, y);
}

/** Distância em passos (sem diagonal). */
export function distancia(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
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
