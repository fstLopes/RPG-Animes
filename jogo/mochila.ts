// Menu da mochila: equipamento do herói, itens carregados e atributos.
// Como na batalha, quem decide é o servidor: o menu manda o pedido e redesenha
// quando chega a ficha nova (mensagem "heroi").
import type { Atributo, ItemNaMochila, ResumoDoHeroi } from "../compartilhado/protocolo.ts";
import { endereco, esc, iconeDaInterface, iconeDoItem } from "./interface.ts";

export interface ComandosDaMochila {
  equipar(id: number): void;
  equiparMelhores(): void;
  atributo(a: Atributo): void;
  /** Abriu ou fechou (o herói não anda com o menu aberto). */
  mudou(aberta: boolean): void;
}

type Filtro = "tudo" | "roupa" | "poder" | "passiva" | "consumivel";

const ABAS: { id: Filtro; nome: string }[] = [
  { id: "tudo", nome: "Tudo" },
  { id: "roupa", nome: "Equip." },
  { id: "poder", nome: "Poderes" },
  { id: "passiva", nome: "Passivas" },
  { id: "consumivel", nome: "Itens" },
];

const ROUPA = ["cabeca", "tronco", "calca", "pes", "arma"];

export const NOME_DO_SLOT: Record<string, string> = {
  cabeca: "Cabeça",
  tronco: "Tronco",
  calca: "Calça",
  pes: "Pés",
  arma: "Arma",
  poder: "Poder",
  passiva: "Passiva",
  consumivel: "Consumível",
};

export const RARIDADES = ["Comum", "Incomum", "Raro", "Épico", "Lendário"];

export class Mochila {
  private heroi: ResumoDoHeroi | null = null;
  private filtro: Filtro = "tudo";
  private selecionado: number | null = null;
  private aviso: string | null = null;
  private corDoHeroi = 0;

  constructor(
    private readonly el: HTMLElement,
    private readonly comandos: ComandosDaMochila,
  ) {
    this.el.addEventListener("click", (e) => {
      const alvo = (e.target as HTMLElement).closest<HTMLElement>("[data-id], [data-filtro], [data-equipar], [data-melhores], [data-fechar], [data-atributo]");
      if (!alvo || (alvo as HTMLButtonElement).disabled) return;
      if (alvo.dataset.fechar !== undefined) return this.fechar();
      if (alvo.dataset.filtro) {
        this.filtro = alvo.dataset.filtro as Filtro;
        return this.desenhar();
      }
      if (alvo.dataset.atributo) return this.comandos.atributo(alvo.dataset.atributo as Atributo);
      if (alvo.dataset.melhores !== undefined) {
        this.aviso = null;
        return this.comandos.equiparMelhores();
      }
      if (alvo.dataset.equipar) {
        this.aviso = null;
        return this.comandos.equipar(Number(alvo.dataset.equipar));
      }
      if (alvo.dataset.id) {
        const id = Number(alvo.dataset.id);
        // Duplo toque no item já escolhido equipa/retira.
        if (this.selecionado === id && e.detail >= 2) {
          this.aviso = null;
          return this.comandos.equipar(id);
        }
        this.selecionado = id;
        this.aviso = null;
        this.desenhar();
      }
    });
    // Clique fora do painel fecha.
    this.el.addEventListener("pointerdown", (e) => {
      if (e.target === this.el) this.fechar();
    });
  }

  get aberta(): boolean {
    return !this.el.hidden;
  }

  atualizar(heroi: ResumoDoHeroi): void {
    this.heroi = heroi;
    if (this.selecionado !== null && !heroi.mochila.some((i) => i.id === this.selecionado)) this.selecionado = null;
    if (this.aberta) this.desenhar();
  }

  abrir(corDoHeroi: number): void {
    if (!this.heroi) return;
    this.corDoHeroi = corDoHeroi;
    this.aviso = null;
    this.el.hidden = false;
    this.desenhar();
    this.el.querySelector<HTMLButtonElement>("[data-fechar]")?.focus();
    this.comandos.mudou(true);
  }

  fechar(): void {
    if (this.el.hidden) return;
    this.el.hidden = true;
    this.el.innerHTML = "";
    this.comandos.mudou(false);
  }

  alternar(corDoHeroi: number): void {
    if (this.aberta) this.fechar();
    else this.abrir(corDoHeroi);
  }

  /** Pedido recusado pelo servidor (ex.: os 3 espaços de poder ocupados). */
  avisar(texto: string): void {
    this.aviso = texto;
    if (this.aberta) this.desenhar();
  }

  private desenhar(): void {
    const h = this.heroi;
    if (!h) return;
    const lista = h.mochila.filter((i) => passaNoFiltro(i, this.filtro));
    const escolhido = h.mochila.find((i) => i.id === this.selecionado) ?? null;
    this.el.innerHTML = `
      <div class="mochila-painel">
        <header class="mochila-topo">
          <h2>Mochila</h2>
          <button type="button" class="redondo" data-botao="fechar" data-fechar aria-label="Fechar (Esc)" title="Fechar (Esc)"></button>
        </header>
        <div class="mochila-corpo">
          <section class="mochila-heroi" aria-label="Equipamento">
            <div class="mochila-retrato">
              <div class="retrato" style="background-image:url(${endereco(`arte/herois/heroi-${this.corDoHeroi}.png`)})"></div>
              <div class="mochila-nivel">
                <strong><img src="${iconeDaInterface("nivel")}" alt="" /> Nível ${h.nivel}</strong>
                <small><img src="${iconeDaInterface("xp")}" alt="" /> ${h.xpParaSubir ? `${h.xp}/${h.xpParaSubir} XP` : "Nível máximo"}</small>
                <small><img src="${endereco("arte/objetos/moeda.png")}" alt="" /> ${h.moedas} moedas</small>
              </div>
            </div>
            ${this.linhaDeSlots("Roupa e arma", ROUPA.map((s) => ({ slot: s, item: h.mochila.find((i) => i.equipado && i.slot === s) ?? null })))}
            ${this.linhaDeSlots("Poderes", this.espacos(h, "poder"))}
            ${this.linhaDeSlots("Passivas", this.espacos(h, "passiva"))}
            <div class="mochila-atributos">
              ${atributo("pv", "PV", h.pv)}
              ${atributo("energia", "Energia", h.energia)}
              ${atributo("atk", "ATK", h.atk, h.pontos > 0)}
              ${atributo("def", "DEF", h.def, h.pontos > 0)}
              ${atributo("res", "RES", h.res, h.pontos > 0)}
            </div>
            ${h.pontos > 0 ? `<p class="mochila-pontos">${h.pontos} ${h.pontos === 1 ? "ponto" : "pontos"} para distribuir (use o +).</p>` : ""}
          </section>
          <section class="mochila-itens" aria-label="Itens">
            <div class="mochila-abas" role="tablist">
              ${ABAS.map((a) => `<button type="button" role="tab" class="aba" data-filtro="${a.id}" aria-selected="${a.id === this.filtro}">${a.nome}</button>`).join("")}
            </div>
            <div class="mochila-grade">
              ${lista.length ? lista.map((i) => this.slot(i)).join("") : `<p class="mochila-vazia">${h.mochila.length ? "Nada aqui." : "A mochila está vazia. Vença lutas e abra baús para achar itens."}</p>`}
            </div>
            <div class="mochila-detalhe">${escolhido ? this.detalhe(escolhido, h) : "<p>Escolha um item para ver o que ele faz. Toque duas vezes para equipar.</p>"}</div>
            ${this.aviso ? `<p class="mochila-aviso" role="alert">${esc(this.aviso)}</p>` : ""}
            <button type="button" class="botao" data-melhores ${h.mochila.length ? "" : "disabled"}>Equipar o melhor</button>
          </section>
        </div>
      </div>`;
  }

  private espacos(h: ResumoDoHeroi, slot: string): { slot: string; item: ItemNaMochila | null }[] {
    const equipados = h.mochila.filter((i) => i.equipado && i.slot === slot);
    const n = Math.max(h.espacos[slot] ?? 1, equipados.length);
    return Array.from({ length: n }, (_, k) => ({ slot, item: equipados[k] ?? null }));
  }

  private linhaDeSlots(titulo: string, espacos: { slot: string; item: ItemNaMochila | null }[]): string {
    return `<div class="mochila-linha"><small>${titulo}</small><div>${espacos
      .map(({ slot, item }) =>
        item
          ? this.slot(item, true)
          : `<span class="slot vazio" title="${NOME_DO_SLOT[slot]} (vazio)" style="--lugar:var(--ui-lugar-${slot})"></span>`,
      )
      .join("")}</div></div>`;
  }

  private slot(i: ItemNaMochila, noCorpo = false): string {
    const classes = ["slot", `r${i.raridade}`, i.equipado && !noCorpo ? "equipado" : "", i.id === this.selecionado ? "selecionado" : ""];
    return `<button type="button" class="${classes.filter(Boolean).join(" ")}" data-id="${i.id}" title="${esc(i.nome)}">
      <img src="${iconeDoItem(i.chave)}" alt="${esc(i.nome)}" loading="lazy" onerror="this.style.visibility='hidden'" />
      ${i.maestria > 0 ? `<b class="maestria">${"★".repeat(i.maestria)}</b>` : ""}
    </button>`;
  }

  private detalhe(i: ItemNaMochila, h: ResumoDoHeroi): string {
    const podeEquipar = i.slot !== "consumivel";
    const cheio = !i.equipado && (h.espacos[i.slot] ?? 1) > 1 && h.mochila.filter((x) => x.equipado && x.slot === i.slot).length >= (h.espacos[i.slot] ?? 1);
    return `
      <img class="detalhe-icone" src="${iconeDoItem(i.chave)}" alt="" />
      <div>
        <strong class="r${i.raridade}">${esc(i.nome)}</strong>
        <small>${RARIDADES[i.raridade] ?? ""} · ${NOME_DO_SLOT[i.slot] ?? i.slot}${i.obra ? ` · ${esc(i.obra)}` : ""}${i.maestria ? ` · maestria ${i.maestria}` : ""}${i.melhoria ? ` · +${i.melhoria}` : ""}</small>
        <p>${esc(i.descricao)}</p>
        ${
          podeEquipar
            ? `<button type="button" class="botao${i.equipado ? " perigo" : ""}" data-equipar="${i.id}" ${cheio ? `title="Retire um ${NOME_DO_SLOT[i.slot]?.toLowerCase()} primeiro"` : ""}>${i.equipado ? "Retirar" : "Equipar"}</button>`
            : "<small>Usado durante a luta.</small>"
        }
      </div>`;
  }
}

function passaNoFiltro(i: ItemNaMochila, filtro: Filtro): boolean {
  if (filtro === "tudo") return true;
  if (filtro === "roupa") return ROUPA.includes(i.slot);
  return i.slot === filtro;
}

function atributo(icone: "pv" | "energia" | "atk" | "def" | "res", nome: string, valor: number, mais = false): string {
  return `<span class="atributo"><img src="${iconeDaInterface(icone)}" alt="" /> ${nome} <strong>${valor}</strong>${
    mais ? `<button type="button" class="mais" data-atributo="${icone}" aria-label="Mais ${nome}">+</button>` : ""
  }</span>`;
}
