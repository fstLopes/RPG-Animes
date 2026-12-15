// Porta de entrada do servidor (Cloudflare Worker).
//   GET /saude            → "ok"
//   GET /sala/<mapa>      → WebSocket da sala daquele mapa (um Durable Object por mapa)
import { mapaPorId } from "../../compartilhado/mapas/index.ts";
import type { Env } from "./sala-do-mapa.ts";

export { SalaDoMapa } from "./sala-do-mapa.ts";

export default {
  async fetch(pedido: Request, env: Env): Promise<Response> {
    const url = new URL(pedido.url);
    if (url.pathname === "/saude") return new Response("ok");

    const rota = /^\/sala\/([a-z0-9-]{1,32})$/.exec(url.pathname);
    if (!rota) return new Response("não encontrado", { status: 404 });
    const mapaId = rota[1]!;
    if (!mapaPorId(mapaId)) return new Response("mapa desconhecido", { status: 404 });
    if (pedido.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("use WebSocket", { status: 426 });
    }
    if (!origemPermitida(pedido.headers.get("Origin"), env.ORIGENS_PERMITIDAS)) {
      return new Response("origem não permitida", { status: 403 });
    }
    const sala = env.SALAS.get(env.SALAS.idFromName(mapaId));
    return sala.fetch(pedido);
  },
} satisfies ExportedHandler<Env>;

/** Só o site do jogo (e o ambiente local) abre conexões. */
export function origemPermitida(origem: string | null, lista: string): boolean {
  if (!origem) return false;
  return lista
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean)
    .includes(origem);
}
