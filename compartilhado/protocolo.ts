// Mensagens trocadas entre o jogo e o servidor por WebSocket (JSON).
// O servidor é quem decide a posição: o jogo prevê o passo e corrige se for recusado.
import { tokenValido } from "./contas.ts";
import { DIRECOES, type Direcao } from "./mapa.ts";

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

export type MensagemDoCliente =
  /** Sem conta (convidado): só o nome, nada é salvo. */
  | { t: "entrar"; nome: string }
  /** Com conta: o servidor busca o nome e a última posição. */
  | { t: "entrar"; token: string }
  | { t: "mover"; direcao: Direcao; seq: number };

export type MensagemDoServidor =
  | { t: "boas-vindas"; voce: Jogador; outros: Jogador[]; mapa: string }
  | { t: "entrou"; jogador: Jogador }
  | { t: "moveu"; id: string; x: number; y: number; direcao: Direcao }
  | { t: "corrigir"; x: number; y: number; direcao: Direcao; seq: number }
  | { t: "saiu"; id: string }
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
  if (m.t === "mover") {
    const direcao = m.direcao as Direcao;
    const seq = m.seq;
    if (!DIRECOES.includes(direcao)) return null;
    if (typeof seq !== "number" || !Number.isSafeInteger(seq) || seq < 0) return null;
    return { t: "mover", direcao, seq };
  }
  return null;
}
