// Mensagens trocadas entre o jogo e o servidor por WebSocket (JSON).
// O servidor é quem decide a posição: o jogo prevê o passo e corrige se for recusado.
import { tokenValido } from "./contas.ts";
import { DIRECOES, type Direcao, type ServicoDoNpc } from "./mapa.ts";
export type { ServicoDoNpc };

/** Tempo de um passo no jogo. */
export const DURACAO_DO_PASSO_MS = 160;
/** Ritmo máximo aceito pelo servidor (um pouco mais rápido que o passo, por causa da rede). */
export const INTERVALO_MINIMO_DO_PASSO_MS = 130;
/** Passos que podem chegar juntos depois de um atraso da rede. */
export const RAJADA_DE_PASSOS = 3;
export const MAXIMO_DE_JOGADORES_POR_SALA = 50;
export const TAMANHO_MAXIMO_DA_MENSAGEM = 512;

export interface Jogador {
  id: string;
  nome: string;
  /** Índice da cor do herói (0 a CORES_DOS_HEROIS - 1). */
  cor: number;
  x: number;
  y: number;
  direcao: Direcao;
}

export const CORES_DOS_HEROIS = 8;

/** Inimigo visível no mapa. */
export interface InimigoNoMapa {
  id: string;
  /** Chave em compartilhado/inimigos.ts. */
  tipo: string;
  x: number;
  y: number;
  direcao: Direcao;
}

/** Ficha do herói (vem do motor da Torre). */
export interface ResumoDoHeroi {
  nivel: number;
  xp: number;
  /** XP que falta no nível atual (0 no nível máximo). */
  xpParaSubir: number;
  moedas: number;
  /** Pontos de atributo para distribuir. */
  pontos: number;
  pv: number;
  energia: number;
  atk: number;
  def: number;
  res: number;
  /** Itens equipados, para mostrar na ficha. */
  equipados: ItemVisivel[];
  /** Tudo o que o herói carrega (equipado ou não), para o menu da mochila. */
  mochila: ItemNaMochila[];
  /** Espaços de cada slot equipável (poderes e passivas têm mais de um). */
  espacos: Record<string, number>;
}

/** Item da mochila: o id é o da instância (o mesmo item não se repete). */
export interface ItemNaMochila extends ItemVisivel {
  id: number;
  obra: string;
  equipado: boolean;
  /** Maestria 0 a 3 (sobe usando o item nas lutas). */
  maestria: number;
  melhoria: number;
}

export interface ItemVisivel {
  chave: string;
  nome: string;
  /** 0 comum a 4 lendário. */
  raridade: number;
  slot: string;
  descricao: string;
}

export interface ItemAVenda extends ItemVisivel {
  preco: number;
}

/** Menu de um NPC da vila. Os itens da mochila vêm da ficha (`ResumoDoHeroi.mochila`). */
export interface TelaDeServico {
  npc: ServicoDoNpc;
  aVenda: ItemAVenda[];
  /** Itens que podem ser vendidos (não equipados) e por quanto. */
  vendaveis: { id: number; preco: number }[];
  /** Preço do treino de maestria e da melhoria de cada item (null = não pode). */
  treinos: { id: number; treino: number | null; melhoria: number | null }[];
  precoDaRedistribuicao: number;
}

export interface AcaoVisivel {
  id: string;
  nome: string;
  detalhe: string;
  custo: number;
  categoria: string;
  desativada: boolean;
  motivo?: string;
}

/** O que a tela de batalha mostra a cada turno. */
export interface QuadroDaBatalha {
  inimigo: { id: string; tipo: string; nome: string; chefe: boolean };
  pv: number;
  pvMax: number;
  energia: number;
  energiaMax: number;
  pvInimigo: number;
  pvInimigoMax: number;
  turno: number;
  /** O que o inimigo vai fazer neste turno. */
  intencao: string;
  acoes: AcaoVisivel[];
}

export interface FimDaBatalha {
  resultado: "vitoria" | "derrota";
  xp: number;
  moedas: number;
  drop: ItemVisivel | null;
  /** Escolha 1 (vitória). */
  ofertas: ItemVisivel[];
  subiuDeNivel: boolean;
}

/** Evento do turno para a tela animar (resumo dos eventos do motor). */
export type EventoVisivel =
  | { t: "golpe"; quem: "heroi" | "inimigo"; nome: string }
  | { t: "dano"; em: "heroi" | "inimigo"; valor: number; critico?: boolean; bloqueado?: boolean; esquivou?: boolean }
  | { t: "cura"; pv: number; energia: number }
  | { t: "texto"; texto: string };

export type Atributo = "atk" | "def" | "res";
export const ATRIBUTOS: readonly Atributo[] = ["atk", "def", "res"];

export type MensagemDoCliente =
  /** Sem conta (convidado): só o nome, nada é salvo. */
  | { t: "entrar"; nome: string }
  /** Com conta: o servidor busca o nome e a última posição. */
  | { t: "entrar"; token: string }
  | { t: "mover"; direcao: Direcao; seq: number }
  /** Ação de combate (id vindo de `QuadroDaBatalha.acoes`). */
  | { t: "acao"; id: string }
  /** Item escolhido depois da vitória (null = nenhum). */
  | { t: "recompensa"; chave: string | null }
  | { t: "atributo"; atributo: Atributo }
  /** Equipa ou retira um item da mochila (id da instância). */
  | { t: "equipar"; id: number }
  /** Monta o melhor conjunto automaticamente. */
  | { t: "equipar-melhores" }
  /** Abre o menu do NPC (id do NPC ao lado). */
  | { t: "servico"; npc: string }
  | { t: "comprar"; chave: string }
  | { t: "vender"; id: number }
  | { t: "treinar"; id: number }
  | { t: "melhorar"; id: number }
  | { t: "redistribuir" };

export type MensagemDoServidor =
  | {
      t: "boas-vindas";
      voce: Jogador;
      outros: Jogador[];
      mapa: string;
      inimigos: InimigoNoMapa[];
      /** Baús abertos e moedas já pegas por este jogador. */
      coletados: string[];
      heroi: ResumoDoHeroi;
    }
  | { t: "entrou"; jogador: Jogador }
  | { t: "moveu"; id: string; x: number; y: number; direcao: Direcao }
  | { t: "corrigir"; x: number; y: number; direcao: Direcao; seq: number }
  | { t: "saiu"; id: string }
  /** Inimigos que andaram, sumiram (em luta ou derrotados) ou viram alguém. */
  | { t: "inimigos"; mudou: InimigoNoMapa[]; sumiu: string[]; alerta: string[] }
  | { t: "batalha"; quadro: QuadroDaBatalha; grito: string }
  | { t: "turno"; eventos: EventoVisivel[]; quadro: QuadroDaBatalha | null; fim: FimDaBatalha | null }
  | { t: "heroi"; heroi: ResumoDoHeroi }
  | { t: "coletou"; id: string; moedas: number }
  /** Pisou num portal: conectar na sala do outro mapa. */
  | { t: "trocar-mapa"; mapa: string }
  | { t: "aviso"; texto: string }
  /** Menu do NPC (de novo depois de cada compra, venda ou treino, com o resultado). */
  | { t: "servico"; tela: TelaDeServico; resultado?: { ok: boolean; texto: string } }
  | { t: "erro"; codigo: CodigoDeErro; motivo: string };

export type CodigoDeErro = "mensagem-invalida" | "sala-cheia" | "sessao-invalida" | "outro-aparelho";

/** Código de fechamento do WebSocket quando o jogo não deve reconectar sozinho. */
export const FECHAMENTO_SEM_VOLTA = 4001;

/** Nome visível: 2 a 16 letras, números, espaço, hífen ou sublinhado. */
export function limparNome(bruto: unknown): string | null {
  if (typeof bruto !== "string") return null;
  const nome = bruto.normalize("NFC").replace(/\s+/g, " ").trim();
  if (nome.length < 2 || nome.length > 16) return null;
  if (!/^[\p{L}\p{N} _-]+$/u.test(nome)) return null;
  return nome;
}

/** Lê e valida uma mensagem do jogo. Qualquer coisa fora do formato vira `null`. */
export function lerMensagemDoCliente(texto: unknown): MensagemDoCliente | null {
  if (typeof texto !== "string" || texto.length > TAMANHO_MAXIMO_DA_MENSAGEM) return null;
  let dados: unknown;
  try {
    dados = JSON.parse(texto);
  } catch {
    return null;
  }
  if (typeof dados !== "object" || dados === null) return null;
  const m = dados as Record<string, unknown>;
  if (m.t === "entrar") {
    if (m.token !== undefined) return tokenValido(m.token) && m.nome === undefined ? { t: "entrar", token: m.token } : null;
    const nome = limparNome(m.nome);
    return nome ? { t: "entrar", nome } : null;
  }
  if (m.t === "acao") {
    return typeof m.id === "string" && m.id.length > 0 && m.id.length <= 64 ? { t: "acao", id: m.id } : null;
  }
  if (m.t === "recompensa") {
    if (m.chave === null) return { t: "recompensa", chave: null };
    return typeof m.chave === "string" && m.chave.length <= 64 ? { t: "recompensa", chave: m.chave } : null;
  }
  if (m.t === "atributo") {
    return ATRIBUTOS.includes(m.atributo as Atributo) ? { t: "atributo", atributo: m.atributo as Atributo } : null;
  }
  if (m.t === "equipar") {
    return typeof m.id === "number" && Number.isSafeInteger(m.id) && m.id >= 0 ? { t: "equipar", id: m.id } : null;
  }
  if (m.t === "equipar-melhores") return { t: "equipar-melhores" };
  if (m.t === "redistribuir") return { t: "redistribuir" };
  if (m.t === "servico") {
    return typeof m.npc === "string" && /^[a-z0-9-]{1,32}$/.test(m.npc) ? { t: "servico", npc: m.npc } : null;
  }
  if (m.t === "comprar") {
    return typeof m.chave === "string" && m.chave.length > 0 && m.chave.length <= 64 ? { t: "comprar", chave: m.chave } : null;
  }
  if (m.t === "vender" || m.t === "treinar" || m.t === "melhorar") {
    return typeof m.id === "number" && Number.isSafeInteger(m.id) && m.id >= 0 ? { t: m.t, id: m.id } : null;
  }
  if (m.t === "mover") {
    const direcao = m.direcao as Direcao;
    const seq = m.seq;
    if (!DIRECOES.includes(direcao)) return null;
    if (typeof seq !== "number" || !Number.isSafeInteger(seq) || seq < 0) return null;
    return { t: "mover", direcao, seq };
  }
  return null;
}
