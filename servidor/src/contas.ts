// Contas: cadastro, login, sessões e a última posição de cada herói.
// Não depende da Cloudflare: recebe um banco SQLite (o do Durable Object, ou o do Node nos testes).
import { limparUsuario, senhaValida, tokenValido, type Perfil, type PosicaoSalva, type RespostaDeConta } from "../../compartilhado/contas.ts";
import { DIRECOES, type Direcao } from "../../compartilhado/mapa.ts";
import { limparNome } from "../../compartilhado/protocolo.ts";

export interface Banco {
  consultar<T = Record<string, unknown>>(sql: string, ...parametros: (string | number | null)[]): T[];
}

/** Iterações do PBKDF2 (o máximo que os Workers aceitam). */
export const ITERACOES = 100_000;
export const DURACAO_DA_SESSAO_MS = 30 * 24 * 60 * 60 * 1000;
export const FALHAS_ANTES_DO_BLOQUEIO = 5;
export const BLOQUEIO_MS = 15 * 60 * 1000;

export interface Sessao {
  contaId: number;
  perfil: Perfil;
  posicao: PosicaoSalva | null;
  /** Ficha do herói em JSON (veja servidor/src/progresso.ts), ou null se ainda não lutou. */
  progresso: string | null;
}

/** Tamanho máximo da ficha salva. */
export const TAMANHO_MAXIMO_DO_PROGRESSO = 64_000;

const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS contas (
     id INTEGER PRIMARY KEY,
     usuario TEXT UNIQUE NOT NULL,
     nome TEXT NOT NULL,
     sal TEXT NOT NULL,
     hash TEXT NOT NULL,
     criada INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessoes (
     token_hash TEXT PRIMARY KEY,
     conta INTEGER NOT NULL,
     expira INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS sessoes_por_conta ON sessoes (conta)`,
  `CREATE TABLE IF NOT EXISTS tentativas (
     usuario TEXT PRIMARY KEY,
     falhas INTEGER NOT NULL,
     desde INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS posicoes (
     conta INTEGER PRIMARY KEY,
     mapa TEXT NOT NULL,
     x INTEGER NOT NULL,
     y INTEGER NOT NULL,
     direcao TEXT NOT NULL,
     atualizada INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS progressos (
     conta INTEGER PRIMARY KEY,
     dados TEXT NOT NULL,
     atualizado INTEGER NOT NULL)`,
];

export class Contas {
  constructor(private readonly banco: Banco) {
    for (const sql of ESQUEMA) banco.consultar(sql);
  }

  async criar(usuarioBruto: unknown, nomeBruto: unknown, senha: unknown, agora: number): Promise<RespostaDeConta> {
    const usuario = limparUsuario(usuarioBruto);
    if (!usuario) return { ok: false, erro: "Usuário precisa de 3 a 20 letras minúsculas, números ou _." };
    const nome = limparNome(nomeBruto);
    if (!nome) return { ok: false, erro: "Nome precisa de 2 a 16 letras, números, espaço, - ou _." };
    if (!senhaValida(senha)) return { ok: false, erro: "Senha precisa de 8 a 128 caracteres." };
    if (this.banco.consultar("SELECT 1 FROM contas WHERE usuario = ?", usuario).length) {
      return { ok: false, erro: "Esse usuário já existe." };
    }
    const sal = base64url(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await derivar(senha, sal);
    this.banco.consultar("INSERT INTO contas (usuario, nome, sal, hash, criada) VALUES (?, ?, ?, ?, ?)", usuario, nome, sal, hash, agora);
    const [conta] = this.banco.consultar<{ id: number }>("SELECT id FROM contas WHERE usuario = ?", usuario);
    return { ok: true, token: await this.abrirSessao(conta!.id, agora), perfil: { usuario, nome } };
  }

  async entrar(usuarioBruto: unknown, senha: unknown, agora: number): Promise<RespostaDeConta> {
    const usuario = limparUsuario(usuarioBruto);
    const recusa: RespostaDeConta = { ok: false, erro: "Usuário ou senha incorretos." };
    if (!usuario || typeof senha !== "string" || senha.length > SENHA_MAXIMA_ACEITA) return recusa;

    const [tentativa] = this.banco.consultar<{ falhas: number; desde: number }>("SELECT falhas, desde FROM tentativas WHERE usuario = ?", usuario);
    const recente = tentativa && agora - tentativa.desde < BLOQUEIO_MS;
    if (recente && tentativa.falhas >= FALHAS_ANTES_DO_BLOQUEIO) {
      return { ok: false, erro: "Muitas tentativas. Espere 15 minutos e tente de novo." };
    }

    const [conta] = this.banco.consultar<{ id: number; nome: string; sal: string; hash: string }>(
      "SELECT id, nome, sal, hash FROM contas WHERE usuario = ?",
      usuario,
    );
    // Sem conta, deriva mesmo assim: a resposta leva o mesmo tempo e não revela quem existe.
    const calculado = await derivar(senha, conta?.sal ?? "sem-conta-sem-conta");
    if (!conta || !iguais(calculado, conta.hash)) {
      const falhas = recente ? tentativa.falhas + 1 : 1;
      const desde = recente ? tentativa.desde : agora;
      this.banco.consultar(
        "INSERT INTO tentativas (usuario, falhas, desde) VALUES (?, ?, ?) ON CONFLICT(usuario) DO UPDATE SET falhas = excluded.falhas, desde = excluded.desde",
        usuario,
        falhas,
        desde,
      );
      return recusa;
    }
    this.banco.consultar("DELETE FROM tentativas WHERE usuario = ?", usuario);
    return { ok: true, token: await this.abrirSessao(conta.id, agora), perfil: { usuario, nome: conta.nome } };
  }

  async sessao(token: unknown, agora: number): Promise<Sessao | null> {
    if (!tokenValido(token)) return null;
    const [linha] = this.banco.consultar<{ conta: number; expira: number; usuario: string; nome: string }>(
      "SELECT s.conta, s.expira, c.usuario, c.nome FROM sessoes s JOIN contas c ON c.id = s.conta WHERE s.token_hash = ?",
      await resumo(token),
    );
    if (!linha || linha.expira < agora) return null;
    const [p] = this.banco.consultar<{ mapa: string; x: number; y: number; direcao: string }>(
      "SELECT mapa, x, y, direcao FROM posicoes WHERE conta = ?",
      linha.conta,
    );
    const posicao = p && DIRECOES.includes(p.direcao as Direcao) ? { mapa: p.mapa, x: p.x, y: p.y, direcao: p.direcao as Direcao } : null;
    const [g] = this.banco.consultar<{ dados: string }>("SELECT dados FROM progressos WHERE conta = ?", linha.conta);
    return { contaId: linha.conta, perfil: { usuario: linha.usuario, nome: linha.nome }, posicao, progresso: g?.dados ?? null };
  }

  async sair(token: unknown): Promise<void> {
    if (!tokenValido(token)) return;
    this.banco.consultar("DELETE FROM sessoes WHERE token_hash = ?", await resumo(token));
  }

  salvarPosicao(contaId: number, posicao: PosicaoSalva, agora: number): void {
    this.banco.consultar(
      "INSERT INTO posicoes (conta, mapa, x, y, direcao, atualizada) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(conta) DO UPDATE SET mapa = excluded.mapa, x = excluded.x, y = excluded.y, direcao = excluded.direcao, atualizada = excluded.atualizada",
      contaId,
      posicao.mapa,
      posicao.x,
      posicao.y,
      posicao.direcao,
      agora,
    );
  }

  salvarProgresso(contaId: number, dados: string, agora: number): void {
    if (dados.length > TAMANHO_MAXIMO_DO_PROGRESSO) throw new Error("progresso grande demais");
    this.banco.consultar(
      "INSERT INTO progressos (conta, dados, atualizado) VALUES (?, ?, ?) ON CONFLICT(conta) DO UPDATE SET dados = excluded.dados, atualizado = excluded.atualizado",
      contaId,
      dados,
      agora,
    );
  }

  private async abrirSessao(contaId: number, agora: number): Promise<string> {
    this.banco.consultar("DELETE FROM sessoes WHERE conta = ? AND expira < ?", contaId, agora);
    const token = base64url(crypto.getRandomValues(new Uint8Array(32)));
    this.banco.consultar("INSERT INTO sessoes (token_hash, conta, expira) VALUES (?, ?, ?)", await resumo(token), contaId, agora + DURACAO_DA_SESSAO_MS);
    return token;
  }
}

/** Senhas maiores que isso nem são derivadas (evita gastar CPU com lixo). */
const SENHA_MAXIMA_ACEITA = 1024;

async function derivar(senha: string, sal: string): Promise<string> {
  const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(sal), iterations: ITERACOES },
    chave,
    256,
  );
  return base64url(new Uint8Array(bits));
}

async function resumo(texto: string): Promise<string> {
  return base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto))));
}

function iguais(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diferenca = 0;
  for (let i = 0; i < a.length; i++) diferenca |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diferenca === 0;
}

function base64url(bytes: Uint8Array): string {
  let binario = "";
  for (const b of bytes) binario += String.fromCharCode(b);
  return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
