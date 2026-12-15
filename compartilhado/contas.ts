// Regras de conta usadas pelo jogo (para avisar antes de enviar) e pelo servidor (para validar).

/** Nome de usuário para entrar: 3 a 20 letras minúsculas sem acento, números ou sublinhado. */
export function limparUsuario(bruto: unknown): string | null {
  if (typeof bruto !== "string") return null;
  const usuario = bruto.trim().toLowerCase();
  return /^[a-z0-9_]{3,20}$/.test(usuario) ? usuario : null;
}

export const SENHA_MINIMA = 8;
export const SENHA_MAXIMA = 128;

export function senhaValida(senha: unknown): senha is string {
  return typeof senha === "string" && senha.length >= SENHA_MINIMA && senha.length <= SENHA_MAXIMA;
}

/** Token de sessão: 32 bytes em base64url. */
export function tokenValido(token: unknown): token is string {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
}

export interface PosicaoSalva {
  mapa: string;
  x: number;
  y: number;
  direcao: "cima" | "baixo" | "esquerda" | "direita";
}

/** O que o jogo sabe da conta conectada. */
export interface Perfil {
  usuario: string;
  nome: string;
}

export type RespostaDeConta = { ok: true; token: string; perfil: Perfil } | { ok: false; erro: string };
