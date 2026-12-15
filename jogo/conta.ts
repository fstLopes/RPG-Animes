// Contas pelo HTTP do servidor. A sessão fica no navegador (localStorage) e vai no
// cabeçalho Authorization: o jogo e o servidor estão em domínios diferentes.
import type { Perfil, RespostaDeConta } from "../compartilhado/contas.ts";

const CHAVE_DA_SESSAO = "rpg-animes:sessao";
const FORA_DO_AR: RespostaDeConta = { ok: false, erro: "O servidor não respondeu. Tente de novo ou jogue sem conta." };

export class ApiDeConta {
  private readonly base: string;

  /** `servidor` é o endereço WebSocket (ws:// ou wss://); o HTTP usa o mesmo host. */
  constructor(servidor: string) {
    this.base = servidor.replace(/^ws/, "http");
  }

  criar(usuario: string, nome: string, senha: string): Promise<RespostaDeConta> {
    return this.postar("/conta/criar", { usuario, nome, senha });
  }

  entrar(usuario: string, senha: string): Promise<RespostaDeConta> {
    return this.postar("/conta/entrar", { usuario, senha });
  }

  /** Perfil da sessão guardada; null se expirou. `undefined` se o servidor não respondeu. */
  async eu(token: string): Promise<Perfil | null | undefined> {
    try {
      const r = await fetch(`${this.base}/conta/eu`, { headers: { Authorization: `Bearer ${token}` } });
      if (r.status === 401) return null;
      const dados = (await r.json()) as { ok: boolean; perfil?: Perfil };
      return dados.ok && dados.perfil ? dados.perfil : null;
    } catch {
      return undefined;
    }
  }

  async sair(token: string): Promise<void> {
    try {
      await fetch(`${this.base}/conta/sair`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    } catch {
      // Sem servidor, a sessão expira sozinha.
    }
  }

  private async postar(caminho: string, corpo: unknown): Promise<RespostaDeConta> {
    try {
      const r = await fetch(`${this.base}${caminho}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });
      return (await r.json()) as RespostaDeConta;
    } catch {
      return FORA_DO_AR;
    }
  }
}

/** Guarda, lê ou apaga (null) a sessão. Sem localStorage, a sessão dura só esta aba. */
let sessaoNaMemoria: string | null = null;
export function sessaoGuardada(novo?: string | null): string | null {
  if (novo !== undefined) sessaoNaMemoria = novo;
  try {
    if (novo === null) localStorage.removeItem(CHAVE_DA_SESSAO);
    else if (novo !== undefined) localStorage.setItem(CHAVE_DA_SESSAO, novo);
    return localStorage.getItem(CHAVE_DA_SESSAO);
  } catch {
    return sessaoNaMemoria;
  }
}
