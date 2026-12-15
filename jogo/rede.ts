// Conexão com a sala do mapa no servidor. Reconecta sozinha; sem servidor, o jogo
// continua funcionando (offline).
import type { Direcao } from "../compartilhado/mapa.ts";
import type { MensagemDoCliente, MensagemDoServidor } from "../compartilhado/protocolo.ts";

export type EstadoDaRede = "desligado" | "conectando" | "online";

export interface Ouvintes {
  mensagem(m: MensagemDoServidor): void;
  estado(e: EstadoDaRede): void;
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
    private readonly nome: string,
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
      this.enviar({ t: "entrar", nome: this.nome });
    });
    ws.addEventListener("message", (e) => {
      let m: MensagemDoServidor;
      try {
        m = JSON.parse(String(e.data)) as MensagemDoServidor;
      } catch {
        return;
      }
      if (m.t === "boas-vindas") this.ouvintes.estado("online");
      this.ouvintes.mensagem(m);
    });
    ws.addEventListener("close", () => {
      if (this.ws !== ws) return;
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

  encerrar(): void {
    this.parada = true;
    this.ws?.close();
  }

  private enviar(m: MensagemDoCliente): void {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(m));
  }
}
