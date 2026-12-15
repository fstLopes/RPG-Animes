// Conexão com a sala do mapa no servidor. Reconecta sozinha; sem servidor, o jogo
// continua funcionando (offline).
import type { Direcao } from "../compartilhado/mapa.ts";
import { FECHAMENTO_SEM_VOLTA, type MensagemDoCliente, type MensagemDoServidor } from "../compartilhado/protocolo.ts";

/** Quem entra na sala: convidado (nome) ou conta (token da sessão). */
export type Identidade = { nome: string } | { token: string };

export type EstadoDaRede = "desligado" | "conectando" | "online";

export interface Ouvintes {
  mensagem(m: MensagemDoServidor): void;
  estado(e: EstadoDaRede): void;
  /** O servidor recusou a sessão ou a conta entrou em outro lugar: não reconecta. */
  recusado(motivo: Extract<MensagemDoServidor, { t: "erro" }>): void;
}

/** Endereço do servidor: definido no build (VITE_SERVIDOR_URL) ou o servidor local. */
export function enderecoDoServidor(): string | null {
  const configurado = import.meta.env.VITE_SERVIDOR_URL as string | undefined;
  if (configurado) return configurado.replace(/\/$/, "");
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  return local ? "ws://localhost:8787" : null;
}

export class Rede {
  private ws: WebSocket | null = null;
  private tentativas = 0;
  private seq = 0;
  private parada = false;

  constructor(
    private readonly servidor: string | null,
    private readonly mapa: string,
    private readonly identidade: Identidade,
    private readonly ouvintes: Ouvintes,
  ) {}

  conectar(): void {
    if (!this.servidor || this.parada) {
      this.ouvintes.estado("desligado");
      return;
    }
    this.ouvintes.estado("conectando");
    const ws = new WebSocket(`${this.servidor}/sala/${this.mapa}`);
    this.ws = ws;
    ws.addEventListener("open", () => {
      this.tentativas = 0;
      this.enviar({ t: "entrar", ...this.identidade });
    });
    ws.addEventListener("message", (e) => {
      let m: MensagemDoServidor;
      try {
        m = JSON.parse(String(e.data)) as MensagemDoServidor;
      } catch {
        return;
      }
      if (m.t === "boas-vindas") this.ouvintes.estado("online");
      if (m.t === "erro" && (m.codigo === "sessao-invalida" || m.codigo === "outro-aparelho")) {
        this.parada = true;
        this.ouvintes.recusado(m);
        return;
      }
      this.ouvintes.mensagem(m);
    });
    ws.addEventListener("close", (e) => {
      if (this.ws !== ws) return;
      if (e.code === FECHAMENTO_SEM_VOLTA) this.parada = true;
      this.ws = null;
      this.ouvintes.estado(this.parada ? "desligado" : "conectando");
      if (this.parada) return;
      const espera = Math.min(15_000, 1_000 * 2 ** this.tentativas++);
      setTimeout(() => this.conectar(), espera);
    });
  }

  mover(direcao: Direcao): void {
    this.enviar({ t: "mover", direcao, seq: ++this.seq });
  }

  /** Ação de combate, recompensa ou atributo (o servidor valida). */
  mandar(m: Exclude<MensagemDoCliente, { t: "entrar" } | { t: "mover" }>): void {
    this.enviar(m);
  }

  encerrar(): void {
    this.parada = true;
    const ws = this.ws;
    this.ws = null;
    ws?.close();
  }

  private enviar(m: MensagemDoCliente): void {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(m));
  }
}
