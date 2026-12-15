// Durable Object de um mapa: guarda os WebSockets de quem está naquele mapa.
// Usa a API de hibernação: com a sala parada, o objeto dorme e não gasta tempo de CPU.
import { DurableObject } from "cloudflare:workers";
import { mapaPorId } from "../../compartilhado/mapas/index.ts";
import type { MensagemDoServidor } from "../../compartilhado/protocolo.ts";
import { cofre, type Env } from "./ambiente.ts";
import { Sala, TICK_MS, type Conexao, type EstadoDaConexao } from "./sala.ts";

export class SalaDoMapa extends DurableObject<Env> {
  private sala: Sala | null = null;
  /** Mesma conexão para o mesmo WebSocket, para a sala saber quem é o remetente. */
  private readonly embrulhos = new WeakMap<WebSocket, Conexao>();

  override async fetch(pedido: Request): Promise<Response> {
    const mapaId = new URL(pedido.url).pathname.split("/").pop() ?? "";
    const mapa = mapaPorId(mapaId);
    if (!mapa) return new Response("mapa desconhecido", { status: 404 });
    await this.ctx.storage.put("mapa", mapaId);

    const par = new WebSocketPair();
    const [doJogo, doServidor] = [par[0], par[1]];
    this.ctx.acceptWebSocket(doServidor);
    return new Response(null, { status: 101, webSocket: doJogo });
  }

  override async webSocketMessage(ws: WebSocket, mensagem: string | ArrayBuffer): Promise<void> {
    const sala = await this.salaAtual();
    await sala?.receber(this.conexao(ws), typeof mensagem === "string" ? mensagem : null);
    await this.agendarRelogio();
  }

  /** Relógio dos inimigos: roda enquanto houver alguém na sala. */
  override async alarm(): Promise<void> {
    const sala = await this.salaAtual();
    if (sala?.tick()) await this.ctx.storage.setAlarm(Date.now() + TICK_MS);
  }

  private async agendarRelogio(): Promise<void> {
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + TICK_MS);
  }

  override async webSocketClose(ws: WebSocket): Promise<void> {
    const sala = await this.salaAtual();
    sala?.sair(this.conexao(ws));
  }

  override async webSocketError(ws: WebSocket): Promise<void> {
    const sala = await this.salaAtual();
    sala?.sair(this.conexao(ws));
  }

  private async salaAtual(): Promise<Sala | null> {
    if (this.sala) return this.sala;
    const mapa = mapaPorId((await this.ctx.storage.get<string>("mapa")) ?? "");
    if (!mapa) return null;
    this.sala = new Sala(
      mapa,
      () => this.ctx.getWebSockets().map((ws) => this.conexao(ws)),
      { agora: () => Date.now(), novoId: () => crypto.randomUUID().slice(0, 8), aleatorio: () => Math.random() },
      {
        sessao: async (token) => (await cofre(this.env).sessao(token)) ?? null,
        salvarPosicao: async (contaId, posicao) => {
          await cofre(this.env).salvarPosicao(contaId, posicao);
        },
        salvarProgresso: async (contaId, dados) => {
          await cofre(this.env).salvarProgresso(contaId, dados);
        },
      },
    );
    return this.sala;
  }

  private conexao(ws: WebSocket): Conexao {
    const existente = this.embrulhos.get(ws);
    if (existente) return existente;
    const conexao: Conexao = {
      get estado() {
        return (ws.deserializeAttachment() as EstadoDaConexao | null) ?? null;
      },
      get aberta() {
        return ws.readyState === WebSocket.OPEN;
      },
      guardar(estado) {
        ws.serializeAttachment(estado);
      },
      enviar(mensagem: MensagemDoServidor) {
        try {
          ws.send(JSON.stringify(mensagem));
        } catch {
          // Conexão já fechada: a sala recebe o webSocketClose em seguida.
        }
      },
      fechar(codigo, motivo) {
        ws.close(codigo, motivo);
      },
    };
    this.embrulhos.set(ws, conexao);
    return conexao;
  }
}
