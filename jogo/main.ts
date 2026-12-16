import Phaser from "phaser";
import { limparUsuario, senhaValida, type Perfil } from "../compartilhado/contas.ts";
import { cidade } from "../compartilhado/mapas/cidade.ts";
import { mapaPorId } from "../compartilhado/mapas/index.ts";
import { limparNome, type MensagemDoServidor, type ResumoDoHeroi } from "../compartilhado/protocolo.ts";
import { TelaDeBatalha } from "./batalha.ts";
import { CenaDoMapa } from "./cena-do-mapa.ts";
import { ApiDeConta, sessaoGuardada } from "./conta.ts";
import { Dialogo } from "./dialogo.ts";
import { aplicarArteDaInterface } from "./interface.ts";
import { Mochila } from "./mochila.ts";
import { TelaDoNpc } from "./servico.ts";
import { Rede, enderecoDoServidor, type EstadoDaRede, type Identidade } from "./rede.ts";
import "./estilo.css";

const $ = <T extends HTMLElement>(seletor: string) => document.querySelector<T>(seletor)!;
const CHAVE_DO_NOME = "rpg-animes:nome";

/** O nome lembrado é só uma conveniência: sem localStorage (aba privada, página embutida) o jogo segue. */
function lembrarNome(nome?: string): string {
  try {
    if (nome !== undefined) localStorage.setItem(CHAVE_DO_NOME, nome);
    return localStorage.getItem(CHAVE_DO_NOME) ?? "";
  } catch {
    return nome ?? "";
  }
}

const servidor = enderecoDoServidor();
const api = servidor ? new ApiDeConta(servidor) : null;
let rede: Rede | null = null;
let identidade: Identidade | null = null;

aplicarArteDaInterface();
const dialogo = new Dialogo($("#dialogo"), $("#dialogo-nome"), $("#dialogo-texto"));
const cena = new CenaDoMapa(cidade, { mover: (d) => rede?.mover(d), servico: (npc) => rede?.mandar({ t: "servico", npc }) }, dialogo);
const batalha = new TelaDeBatalha($("#batalha"), {
  acao: (id) => rede?.mandar({ t: "acao", id }),
  recompensa: (chave) => rede?.mandar({ t: "recompensa", chave }),
  fechou: () => cena.fimDaBatalha(),
});
const mochila = new Mochila($("#mochila"), {
  equipar: (id) => rede?.mandar({ t: "equipar", id }),
  equiparMelhores: () => rede?.mandar({ t: "equipar-melhores" }),
  atributo: (atributo) => rede?.mandar({ t: "atributo", atributo }),
  mudou(aberta) {
    cena.menu(aberta);
    botaoMochila.setAttribute("aria-pressed", String(aberta));
  },
});
const telaDoNpc = new TelaDoNpc($("#servico"), {
  comprar: (chave) => rede?.mandar({ t: "comprar", chave }),
  vender: (id) => rede?.mandar({ t: "vender", id }),
  treinar: (id) => rede?.mandar({ t: "treinar", id }),
  melhorar: (id) => rede?.mandar({ t: "melhorar", id }),
  redistribuir: () => rede?.mandar({ t: "redistribuir" }),
  mudou: (aberta) => cena.menu(aberta),
});
const botaoMochila = $<HTMLButtonElement>("#abrir-mochila");
botaoMochila.addEventListener("click", () => abrirOuFecharMochila());
function abrirOuFecharMochila() {
  if (batalha.aberta || !entrada.hidden || !ultimaFicha) return;
  telaDoNpc.fechar();
  mochila.alternar(cena.retrato().voce.cor);
}
document.addEventListener("keydown", (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.target as HTMLElement | null)?.closest("input, textarea")) return;
  if (e.key === "i" || e.key === "I") abrirOuFecharMochila();
  else if (e.key === "Escape") {
    mochila.fechar();
    telaDoNpc.fechar();
  }
});
/** A tela de batalha só abre depois da transição; os turnos esperam por ela. */
let aberturaDaBatalha: Promise<void> = Promise.resolve();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "jogo",
  backgroundColor: "#0b0d1a",
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
  scene: cena,
});

// ── HUD ────────────────────────────────────────────────────────────────
const selo = $("#conexao");
const botaoSair = $<HTMLButtonElement>("#sair-da-conta");
$("#lugar").textContent = cidade.nome;

const TEXTO_DO_ESTADO: Record<EstadoDaRede, string> = {
  desligado: "Offline",
  conectando: "Conectando…",
  online: "Online",
};

function mostrarEstado(estado: EstadoDaRede) {
  selo.hidden = false;
  selo.dataset.estado = estado;
  const jogadores = cena.retrato().outros.length + 1;
  selo.textContent = estado === "online" ? `Online · ${jogadores} ${jogadores === 1 ? "jogador" : "jogadores"}` : TEXTO_DO_ESTADO[estado];
  if (estado === "desligado" && !servidor) selo.textContent = "Offline · sem servidor";
}

// ── Ficha do herói ─────────────────────────────────────────────────────
const ficha = $("#ficha");
const hudBotoes = $("#hud-botoes");
function mostrarFicha(h: ResumoDoHeroi) {
  ficha.hidden = false;
  hudBotoes.hidden = false;
  $("#ficha-nivel").textContent = `Nível ${h.nivel}`;
  $("#ficha-moedas").textContent = String(h.moedas);
  $("#ficha-xp").textContent = h.xpParaSubir ? `${h.xp}/${h.xpParaSubir} XP` : "Nível máximo";
  $("#ficha-xp-barra").style.setProperty("--fracao", String(h.xpParaSubir ? h.xp / h.xpParaSubir : 1));
  $("#ficha-atributos").textContent = `PV ${h.pv} · ATK ${h.atk} · DEF ${h.def} · RES ${h.res}`;
  $("#ficha-pontos").hidden = h.pontos <= 0;
  $("#ficha-pontos-n").textContent = String(h.pontos);
  ultimaFicha = h;
  mochila.atualizar(h);
  telaDoNpc.atualizarHeroi(h);
}
let ultimaFicha: ResumoDoHeroi | null = null;
for (const b of document.querySelectorAll<HTMLButtonElement>("[data-atributo]")) {
  b.addEventListener("click", () => rede?.mandar({ t: "atributo", atributo: b.dataset.atributo as "atk" | "def" | "res" }));
}

// ── Tela de entrada ────────────────────────────────────────────────────
type Aba = "criar" | "entrar" | "convidado";
const entrada = $("#entrada");
const aviso = $("#entrada-aviso");
const abas = [...document.querySelectorAll<HTMLButtonElement>(".abas [data-aba]")];
const formularios = [...document.querySelectorAll<HTMLFormElement>("#escolha form")];

function avisar(texto: string | null) {
  aviso.hidden = !texto;
  aviso.textContent = texto ?? "";
}

function mostrarAba(aba: Aba) {
  for (const b of abas) b.setAttribute("aria-selected", String(b.dataset.aba === aba));
  for (const f of formularios) f.hidden = f.dataset.aba !== aba;
  avisar(null);
  formularios.find((f) => f.dataset.aba === aba)?.querySelector("input")?.focus();
}

function mostrarEscolha(aba: Aba) {
  $("#continuar").hidden = true;
  $("#escolha").hidden = false;
  mostrarAba(aba);
}

function mostrarContinuar(perfil: Perfil) {
  $("#continuar-nome").textContent = perfil.nome;
  $("#continuar").hidden = false;
  $("#escolha").hidden = true;
  $("#botao-continuar").focus();
}

for (const b of abas) b.addEventListener("click", () => mostrarAba(b.dataset.aba as Aba));
if (!api) {
  for (const b of abas) if (b.dataset.aba !== "convidado") b.disabled = true;
}
$<HTMLInputElement>("#convidado-nome").value = lembrarNome();

function campo(form: HTMLFormElement, nome: string): string {
  return (form.elements.namedItem(nome) as HTMLInputElement).value;
}

async function enviando(form: HTMLFormElement, acao: () => Promise<void>) {
  const botao = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
  botao.disabled = true;
  try {
    await acao();
  } finally {
    botao.disabled = false;
  }
}

$<HTMLFormElement>("#form-convidado").addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = limparNome(campo(e.currentTarget as HTMLFormElement, "nome"));
  if (!nome) return avisar("O nome precisa de 2 a 16 letras, números, espaço, - ou _.");
  lembrarNome(nome);
  iniciar({ nome }, nome, false);
});

$<HTMLFormElement>("#form-criar").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget as HTMLFormElement;
  const usuario = limparUsuario(campo(form, "usuario"));
  const nome = limparNome(campo(form, "nome"));
  const senha = campo(form, "senha");
  if (!usuario) return avisar("O usuário precisa de 3 a 20 letras sem acento, números ou _.");
  if (!nome) return avisar("O nome precisa de 2 a 16 letras, números, espaço, - ou _.");
  if (!senhaValida(senha)) return avisar("A senha precisa de pelo menos 8 caracteres.");
  void enviando(form, async () => {
    const r = await api!.criar(usuario, nome, senha);
    if (!r.ok) return avisar(r.erro);
    sessaoGuardada(r.token);
    iniciar({ token: r.token }, r.perfil.nome, true);
  });
});

$<HTMLFormElement>("#form-entrar").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget as HTMLFormElement;
  void enviando(form, async () => {
    const r = await api!.entrar(campo(form, "usuario"), campo(form, "senha"));
    if (!r.ok) return avisar(r.erro);
    sessaoGuardada(r.token);
    iniciar({ token: r.token }, r.perfil.nome, true);
  });
});

$("#botao-continuar").addEventListener("click", () => {
  const token = sessaoGuardada();
  if (token) iniciar({ token }, $("#continuar-nome").textContent ?? "", true);
});

$("#trocar-conta").addEventListener("click", () => void sairDaConta());
botaoSair.addEventListener("click", () => void sairDaConta());

async function sairDaConta() {
  const token = sessaoGuardada();
  sessaoGuardada(null);
  if (token) await api?.sair(token);
  voltarParaEntrada(null, "entrar");
}

// ── Jogo ───────────────────────────────────────────────────────────────
function iniciar(quem: Identidade, nome: string, comConta: boolean) {
  rede?.encerrar();
  identidade = quem;
  entrada.hidden = true;
  (document.activeElement as HTMLElement | null)?.blur();
  botaoSair.hidden = !comConta;
  cena.liberar(nome);
  // Toda entrada começa pela vila; se a conta parou em outro mapa, o servidor manda trocar.
  if (cena.mapaAtual.id !== cidade.id) cena.trocarMapa(cidade);
  conectar(cidade.id);
}

function conectar(mapaId: string) {
  if (!identidade) return;
  const mapa = mapaPorId(mapaId) ?? cidade;
  $("#lugar").textContent = mapa.nome;
  rede = new Rede(servidor, mapa.id, identidade, {
    mensagem: receber,
    estado: mostrarEstado,
    recusado(m) {
      if (m.codigo === "sessao-invalida") sessaoGuardada(null);
      voltarParaEntrada(m.motivo, "entrar");
    },
  });
  rede.conectar();
}

function receber(m: MensagemDoServidor) {
  switch (m.t) {
    case "trocar-mapa": {
      const mapa = mapaPorId(m.mapa);
      if (!mapa) return;
      mochila.fechar();
      telaDoNpc.fechar();
      rede?.encerrar();
      rede = null;
      cena.trocarMapa(mapa);
      // A cena reinicia no próximo quadro; conecta depois que ela estiver pronta.
      setTimeout(() => conectar(mapa.id), 250);
      return;
    }
    case "batalha": {
      mochila.fechar();
      telaDoNpc.fechar();
      cena.receber(m);
      const cor = cena.retrato().voce.cor;
      aberturaDaBatalha = new Promise((pronto) =>
        cena.transicaoDeBatalha(() => {
          batalha.abrir(m.quadro, m.grito, cor, cena.mapaAtual.tema);
          pronto();
        }),
      );
      return;
    }
    case "turno":
      void aberturaDaBatalha.then(() => batalha.turno(m.eventos, m.quadro, m.fim));
      return;
    case "heroi":
      mostrarFicha(m.heroi);
      return;
    case "servico":
      if (!batalha.aberta) telaDoNpc.mostrar(m.tela, m.resultado ?? null, ultimaFicha);
      return;
    case "aviso":
      if (batalha.aberta) batalha.aviso(m.texto);
      else if (mochila.aberta) mochila.avisar(m.texto);
      else if (telaDoNpc.aberta) telaDoNpc.avisar(m.texto);
      return;
    case "boas-vindas":
      mostrarFicha(m.heroi);
      break;
  }
  cena.receber(m);
  if (selo.dataset.estado === "online") mostrarEstado("online");
}

function voltarParaEntrada(motivo: string | null, aba: Aba) {
  rede?.encerrar();
  rede = null;
  cena.travar();
  mochila.fechar();
  telaDoNpc.fechar();
  identidade = null;
  ficha.hidden = true;
  hudBotoes.hidden = true;
  selo.hidden = true;
  botaoSair.hidden = true;
  entrada.hidden = false;
  void prepararEntrada(aba).then(() => avisar(motivo));
}

async function prepararEntrada(abaPadrao: Aba) {
  const token = sessaoGuardada();
  if (api && token) {
    const perfil = await api.eu(token);
    if (perfil) return mostrarContinuar(perfil);
    if (perfil === null) sessaoGuardada(null);
  }
  mostrarEscolha(api ? abaPadrao : "convidado");
}

void prepararEntrada("criar");

// Para os testes no navegador.
(window as unknown as { rpgAnimes: unknown }).rpgAnimes = {
  estado: () => ({ ...cena.retrato(), batalhaAberta: batalha.aberta, mochilaAberta: mochila.aberta, servicoAberto: telaDoNpc.atual, ficha: ultimaFicha }),
};
