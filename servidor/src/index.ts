// Porta de entrada do servidor (Cloudflare Worker).
//   GET  /saude           → "ok"
//   POST /conta/criar     { usuario, nome, senha } → { ok, token, perfil } | { ok: false, erro }
//   POST /conta/entrar    { usuario, senha }       → idem
//   GET  /conta/eu        Authorization: Bearer <token> → { ok, perfil } | 401
//   POST /conta/sair      Authorization: Bearer <token>
//   GET  /sala/<mapa>     → WebSocket da sala daquele mapa (um Durable Object por mapa)
// O jogo fica em outro domínio (GitHub Pages), então a sessão vai no cabeçalho, sem cookie.
import { mapaPorId } from "../../compartilhado/mapas/index.ts";
import { cofre, type Env } from "./ambiente.ts";

export { CofreDeContas } from "./cofre-de-contas.ts";
export { SalaDoMapa } from "./sala-do-mapa.ts";

const TAMANHO_MAXIMO_DO_PEDIDO = 2_048;

export default {
  async fetch(pedido: Request, env: Env): Promise<Response> {
    const url = new URL(pedido.url);
    if (url.pathname === "/saude") return new Response("ok");

    const origem = pedido.headers.get("Origin");
    const permitida = origemPermitida(origem, env.ORIGENS_PERMITIDAS);

    if (url.pathname.startsWith("/conta/")) {
      const cors = permitida && origem ? cabecalhosCors(origem) : {};
      if (pedido.method === "OPTIONS") return new Response(null, { status: permitida ? 204 : 403, headers: cors });
      if (!permitida) return json({ ok: false, erro: "origem não permitida" }, 403, cors);
      return json(...(await rotaDeConta(url.pathname, pedido, env)), cors);
    }

    const rota = /^\/sala\/([a-z0-9-]{1,32})$/.exec(url.pathname);
    if (!rota) return new Response("não encontrado", { status: 404 });
    const mapaId = rota[1]!;
    if (!mapaPorId(mapaId)) return new Response("mapa desconhecido", { status: 404 });
    if (pedido.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("use WebSocket", { status: 426 });
    }
    if (!permitida) return new Response("origem não permitida", { status: 403 });
    const sala = env.SALAS.get(env.SALAS.idFromName(mapaId));
    return sala.fetch(pedido);
  },
} satisfies ExportedHandler<Env>;

async function rotaDeConta(caminho: string, pedido: Request, env: Env): Promise<[unknown, number]> {
  const contas = cofre(env);
  const token = pedido.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (caminho === "/conta/eu" && pedido.method === "GET") {
    const sessao = await contas.sessao(token);
    return sessao ? [{ ok: true, perfil: sessao.perfil }, 200] : [{ ok: false, erro: "sessão expirada" }, 401];
  }
  if (pedido.method !== "POST") return [{ ok: false, erro: "método não permitido" }, 405];
  if (caminho === "/conta/sair") {
    await contas.sair(token);
    return [{ ok: true }, 200];
  }
  const corpo = await lerCorpo(pedido);
  if (!corpo) return [{ ok: false, erro: "pedido inválido" }, 400];
  if (caminho === "/conta/criar") {
    const r = await contas.criar(corpo.usuario, corpo.nome, corpo.senha);
    return [r, r.ok ? 201 : 400];
  }
  if (caminho === "/conta/entrar") {
    const r = await contas.entrar(corpo.usuario, corpo.senha);
    return [r, r.ok ? 200 : 401];
  }
  return [{ ok: false, erro: "não encontrado" }, 404];
}

async function lerCorpo(pedido: Request): Promise<Record<string, unknown> | null> {
  const texto = await pedido.text();
  if (texto.length > TAMANHO_MAXIMO_DO_PEDIDO) return null;
  try {
    const dados: unknown = JSON.parse(texto);
    return typeof dados === "object" && dados !== null ? (dados as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function json(dados: unknown, status: number, cabecalhos: Record<string, string>): Response {
  return new Response(JSON.stringify(dados), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...cabecalhos },
  });
}

function cabecalhosCors(origem: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origem,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

/** Só o site do jogo (e o ambiente local) usa o servidor. */
export function origemPermitida(origem: string | null, lista: string): boolean {
  if (!origem) return false;
  return lista
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean)
    .includes(origem);
}
