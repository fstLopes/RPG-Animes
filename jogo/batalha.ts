// Tela de batalha (HTML por cima do mapa). Quem decide tudo é o servidor: a tela só
// mostra o quadro recebido, anima os eventos do turno e manda a ação escolhida.
import { tipoDeInimigo } from "../compartilhado/inimigos.ts";
import type { Tema } from "../compartilhado/mapa.ts";
import type { AcaoVisivel, EventoVisivel, FimDaBatalha, ItemVisivel, QuadroDaBatalha } from "../compartilhado/protocolo.ts";
import { cenarioDaBatalha, endereco, esc, iconeDoItem } from "./interface.ts";
import { NOME_DO_SLOT, RARIDADES } from "./mochila.ts";

export interface ComandosDaBatalha {
  acao(id: string): void;
  recompensa(chave: string | null): void;
  /** A tela fechou: o herói volta ao mapa. */
  fechou(): void;
}

const ROTULO_DA_CATEGORIA: Record<string, string> = {
  basico: "Básico",
  golpe: "Golpe",
  habilidade: "Habilidade",
  especial: "Especial",
  forma: "Transformação",
  consumivel: "Item",
};

const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export class TelaDeBatalha {
  private quadro: QuadroDaBatalha | null = null;
  private ocupada = false;
  private readonly el: HTMLElement;
  private corDoHeroi = 0;

  constructor(
    raiz: HTMLElement,
    private readonly comandos: ComandosDaBatalha,
  ) {
    this.el = raiz;
    this.el.addEventListener("click", (e) => {
      const alvo = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-acao], button[data-item], button[data-fechar]");
      if (!alvo || alvo.disabled) return;
      if (alvo.dataset.acao) this.escolher(alvo.dataset.acao);
      else if (alvo.dataset.item !== undefined) this.pegar(alvo.dataset.item || null);
      else if (alvo.dataset.fechar !== undefined) this.fechar();
    });
    document.addEventListener("keydown", (e) => {
      if (this.el.hidden || e.repeat) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 9) {
        const botao = this.el.querySelectorAll<HTMLButtonElement>(".batalha-acoes button, .batalha-fim button")[n - 1];
        botao?.click();
      }
    });
  }

  get aberta(): boolean {
    return !this.el.hidden;
  }

  abrir(quadro: QuadroDaBatalha, grito: string, corDoHeroi: number, tema: Tema): void {
    this.quadro = quadro;
    this.corDoHeroi = corDoHeroi;
    this.ocupada = false;
    const tipo = tipoDeInimigo(quadro.inimigo.tipo);
    const cenario = cenarioDaBatalha(tema, quadro.inimigo.chefe);
    this.el.classList.remove("terminou");
    this.el.style.setProperty("--cenario", cenario ? `url("${cenario}")` : "none");
    this.el.innerHTML = `
      <div class="batalha-arena${quadro.inimigo.chefe ? " chefe" : ""}${cenario ? " com-cenario" : ""}">
        <div class="lutador heroi">
          <div class="barra"><span class="rotulo">Você</span><i class="pv"></i><b class="pv-texto"></b></div>
          <div class="barra energia"><i class="en"></i><b class="en-texto"></b></div>
          <div class="sprite heroi-sprite" style="background-image:url(${endereco(`arte/herois/heroi-${corDoHeroi}.png`)})"></div>
        </div>
        <div class="lutador inimigo">
          <div class="barra"><span class="rotulo">${esc(quadro.inimigo.nome)}</span><i class="pv"></i><b class="pv-texto"></b></div>
          <p class="intencao"></p>
          <div class="sprite inimigo-sprite${quadro.inimigo.chefe ? " grande" : ""}" style="background-image:url(${endereco(`arte/inimigos/${tipo?.sprite ?? ""}.png`)})"></div>
        </div>
      </div>
      <p class="batalha-grito">“${esc(grito)}”</p>
      <ol class="batalha-registro" aria-live="polite"></ol>
      <div class="batalha-acoes"></div>`;
    this.el.hidden = false;
    this.desenhar();
  }

  /** Resultado do turno vindo do servidor. */
  async turno(eventos: EventoVisivel[], quadro: QuadroDaBatalha | null, fim: FimDaBatalha | null): Promise<void> {
    this.ocupada = true;
    this.travarAcoes();
    for (const e of eventos) await this.animar(e);
    if (quadro) this.quadro = quadro;
    if (fim) {
      await espera(350);
      this.mostrarFim(fim);
      return;
    }
    this.ocupada = false;
    this.desenhar();
  }

  /** Ação recusada pelo servidor (energia, por exemplo). */
  aviso(texto: string): void {
    this.anotar(texto, "aviso");
    this.ocupada = false;
    this.desenhar();
  }

  private escolher(id: string): void {
    if (this.ocupada) return;
    this.ocupada = true;
    this.travarAcoes();
    this.comandos.acao(id);
  }

  private pegar(chave: string | null): void {
    this.comandos.recompensa(chave);
    this.fechar();
  }

  private fechar(): void {
    this.el.hidden = true;
    this.el.innerHTML = "";
    this.quadro = null;
    this.comandos.fechou();
  }

  private desenhar(): void {
    const q = this.quadro;
    if (!q) return;
    const heroi = this.el.querySelector(".heroi")!;
    const inimigo = this.el.querySelector(".inimigo")!;
    barra(heroi.querySelector<HTMLElement>(".pv")!, heroi.querySelector(".pv-texto")!, q.pv, q.pvMax);
    barra(heroi.querySelector<HTMLElement>(".en")!, heroi.querySelector(".en-texto")!, q.energia, q.energiaMax, " energia");
    barra(inimigo.querySelector<HTMLElement>(".pv")!, inimigo.querySelector(".pv-texto")!, q.pvInimigo, q.pvInimigoMax);
    this.el.querySelector(".intencao")!.textContent = q.intencao;
    const acoes = this.el.querySelector(".batalha-acoes")!;
    acoes.innerHTML = q.acoes.map((a, i) => botaoDeAcao(a, i + 1)).join("");
  }

  private travarAcoes(): void {
    for (const b of this.el.querySelectorAll<HTMLButtonElement>(".batalha-acoes button")) b.disabled = true;
  }

  private async animar(e: EventoVisivel): Promise<void> {
    switch (e.t) {
      case "golpe": {
        const quem = this.el.querySelector<HTMLElement>(e.quem === "heroi" ? ".heroi-sprite" : ".inimigo-sprite");
        reiniciarAnimacao(quem, "ataca");
        if (e.quem === "heroi") this.anotar(`Você usou ${e.nome}.`);
        await espera(260);
        break;
      }
      case "dano": {
        const alvo = this.el.querySelector<HTMLElement>(e.em === "heroi" ? ".heroi-sprite" : ".inimigo-sprite");
        const texto = e.esquivou ? "Esquivou!" : `${e.valor}${e.critico ? "!" : ""}`;
        if (!e.esquivou) reiniciarAnimacao(alvo, "apanha");
        numeroFlutuante(alvo, texto, e.critico ? "critico" : e.em === "heroi" ? "no-heroi" : "");
        if (this.quadro) {
          if (e.em === "inimigo") this.quadro.pvInimigo = Math.max(0, this.quadro.pvInimigo - e.valor);
          else this.quadro.pv = Math.max(0, this.quadro.pv - e.valor);
          this.desenharBarras();
        }
        await espera(380);
        break;
      }
      case "cura": {
        if (e.pv > 0) numeroFlutuante(this.el.querySelector(".heroi-sprite"), `+${e.pv}`, "cura");
        await espera(200);
        break;
      }
      case "texto":
        this.anotar(e.texto);
        break;
    }
  }

  private desenharBarras(): void {
    const q = this.quadro!;
    const heroi = this.el.querySelector(".heroi")!;
    const inimigo = this.el.querySelector(".inimigo")!;
    barra(heroi.querySelector<HTMLElement>(".pv")!, heroi.querySelector(".pv-texto")!, q.pv, q.pvMax);
    barra(inimigo.querySelector<HTMLElement>(".pv")!, inimigo.querySelector(".pv-texto")!, q.pvInimigo, q.pvInimigoMax);
  }

  private anotar(texto: string, classe = ""): void {
    const lista = this.el.querySelector(".batalha-registro");
    if (!lista) return;
    const li = document.createElement("li");
    li.textContent = texto;
    if (classe) li.className = classe;
    lista.prepend(li);
    while (lista.children.length > 6) lista.lastElementChild?.remove();
  }

  private mostrarFim(fim: FimDaBatalha): void {
    const acoes = this.el.querySelector(".batalha-acoes")!;
    acoes.remove();
    const painel = document.createElement("div");
    painel.className = `batalha-fim ${fim.resultado}`;
    this.el.classList.add("terminou");
    if (fim.resultado === "derrota") {
      reiniciarAnimacao(this.el.querySelector(".heroi-sprite"), "caiu");
      painel.innerHTML = `
        <h2>Derrota</h2>
        <p>Você desmaiou e acordou no começo do mapa. Seus itens continuam com você.</p>
        <button type="button" data-fechar>Voltar ao mapa</button>`;
    } else {
      reiniciarAnimacao(this.el.querySelector(".inimigo-sprite"), "caiu");
      const ganhos = [`+${fim.xp} XP`, `+${fim.moedas} moedas`];
      if (fim.subiuDeNivel) ganhos.push("Subiu de nível!");
      painel.innerHTML = `
        <h2>Vitória!</h2>
        <p class="ganhos">${ganhos.map(esc).join(" · ")}</p>
        ${fim.drop ? `<p class="drop">Drop: <strong>${esc(fim.drop.nome)}</strong> (vai para a mochila)</p>` : ""}
        ${
          fim.ofertas.length
            ? `<p>Escolha uma recompensa:</p>
               <div class="ofertas">${fim.ofertas.map((o, i) => cartaoDeItem(o, i + 1)).join("")}</div>
               <button type="button" class="link" data-item="">Não quero nada</button>`
            : `<button type="button" data-fechar>Voltar ao mapa</button>`
        }
        <small class="dica">Abra a mochila (tecla I) para trocar o equipamento.</small>`;
    }
    this.el.append(painel);
    painel.querySelector<HTMLButtonElement>("button")?.focus();
  }
}

function barra(el: HTMLElement, texto: Element, valor: number, maximo: number, sufixo = ""): void {
  el.style.setProperty("--fracao", String(maximo > 0 ? Math.max(0, valor) / maximo : 0));
  texto.textContent = `${Math.max(0, valor)}/${maximo}${sufixo}`;
}

function botaoDeAcao(a: AcaoVisivel, n: number): string {
  const titulo = [a.detalhe, a.motivo].filter(Boolean).join(" · ");
  return `<button type="button" data-acao="${esc(a.id)}" data-categoria="${esc(a.categoria)}" ${a.desativada ? "disabled" : ""} title="${esc(titulo)}">
    <span class="tecla">${n <= 9 ? n : ""}</span>
    <strong>${esc(a.nome)}</strong>
    <small>${esc(ROTULO_DA_CATEGORIA[a.categoria] ?? a.categoria)}${a.custo ? ` · ${a.custo} energia` : ""}</small>
  </button>`;
}

function cartaoDeItem(item: ItemVisivel, n: number): string {
  return `<button type="button" class="item r${item.raridade}" data-item="${esc(item.chave)}">
    <span class="tecla">${n}</span>
    <img class="item-icone" src="${iconeDoItem(item.chave)}" alt="" onerror="this.remove()" />
    <strong>${esc(item.nome)}</strong>
    <small>${esc(RARIDADES[item.raridade] ?? "")} · ${esc(NOME_DO_SLOT[item.slot] ?? item.slot)}</small>
    <span>${esc(item.descricao)}</span>
  </button>`;
}

function reiniciarAnimacao(el: HTMLElement | null, classe: string): void {
  if (!el) return;
  el.classList.remove("ataca", "apanha", "caiu");
  void el.offsetWidth;
  el.classList.add(classe);
}

function numeroFlutuante(alvo: Element | null, texto: string, classe: string): void {
  if (!alvo) return;
  const n = document.createElement("span");
  n.className = `numero ${classe}`;
  n.textContent = texto;
  alvo.append(n);
  setTimeout(() => n.remove(), 900);
}
