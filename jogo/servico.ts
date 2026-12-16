// Menu dos NPCs da vila: loja (comprar e vender), treinador (maestria e melhoria) e
// curandeira (redistribuir pontos). O servidor decide tudo e manda a tela de novo
// depois de cada pedido, com o resultado.
import type { ItemNaMochila, ResumoDoHeroi, TelaDeServico } from "../compartilhado/protocolo.ts";
import { endereco, esc, iconeDoItem } from "./interface.ts";
import { NOME_DO_SLOT, RARIDADES } from "./mochila.ts";

export interface ComandosDoServico {
  comprar(chave: string): void;
  vender(id: number): void;
  treinar(id: number): void;
  melhorar(id: number): void;
  redistribuir(): void;
  mudou(aberta: boolean): void;
}

const TITULO = { loja: "Loja", treino: "Treinador", cura: "Curandeira" } as const;

export class TelaDoNpc {
  private tela: TelaDeServico | null = null;
  private heroi: ResumoDoHeroi | null = null;
  private aba: "comprar" | "vender" = "comprar";
  private resultado: { ok: boolean; texto: string } | null = null;
  private esperando = false;

  constructor(
    private readonly el: HTMLElement,
    private readonly comandos: ComandosDoServico,
  ) {
    this.el.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
      if (!b || b.disabled) return;
      const d = b.dataset;
      if (d.fechar !== undefined) return this.fechar();
      if (d.aba) {
        this.aba = d.aba as "comprar" | "vender";
        this.resultado = null;
        return this.desenhar();
      }
      if (this.esperando) return;
      if (d.comprar) this.pedir(() => this.comandos.comprar(d.comprar!));
      else if (d.vender) this.pedir(() => this.comandos.vender(Number(d.vender)));
      else if (d.treinar) this.pedir(() => this.comandos.treinar(Number(d.treinar)));
      else if (d.melhorar) this.pedir(() => this.comandos.melhorar(Number(d.melhorar)));
      else if (d.redistribuir !== undefined) this.pedir(() => this.comandos.redistribuir());
    });
    this.el.addEventListener("pointerdown", (e) => {
      if (e.target === this.el) this.fechar();
    });
  }

  get aberta(): boolean {
    return !this.el.hidden;
  }

  get atual(): TelaDeServico["npc"] | null {
    return this.aberta ? (this.tela?.npc ?? null) : null;
  }

  /** Tela nova do servidor (abre o menu se ainda estiver fechado). */
  mostrar(tela: TelaDeServico, resultado: { ok: boolean; texto: string } | null, heroi: ResumoDoHeroi | null): void {
    if (!this.aberta || this.tela?.npc !== tela.npc) this.aba = "comprar";
    this.tela = tela;
    this.heroi = heroi;
    this.resultado = resultado;
    this.esperando = false;
    const abrindo = !this.aberta;
    this.el.hidden = false;
    this.desenhar();
    if (abrindo) {
      this.el.querySelector<HTMLButtonElement>("[data-fechar]")?.focus();
      this.comandos.mudou(true);
    }
  }

  atualizarHeroi(heroi: ResumoDoHeroi): void {
    this.heroi = heroi;
  }

  /** Pedido recusado antes de chegar ao menu (ex.: longe do NPC). */
  avisar(texto: string): void {
    this.esperando = false;
    this.resultado = { ok: false, texto };
    if (this.aberta) this.desenhar();
  }

  fechar(): void {
    if (this.el.hidden) return;
    this.el.hidden = true;
    this.el.innerHTML = "";
    this.tela = null;
    this.comandos.mudou(false);
  }

  private pedir(acao: () => void): void {
    this.esperando = true;
    for (const b of this.el.querySelectorAll<HTMLButtonElement>(".servico-lista button, .servico-cura button")) b.disabled = true;
    acao();
  }

  private desenhar(): void {
    const t = this.tela;
    if (!t) return;
    const moedas = this.heroi?.moedas ?? 0;
    this.el.innerHTML = `
      <div class="mochila-painel servico-painel">
        <header class="mochila-topo">
          <h2>${TITULO[t.npc]}</h2>
          <span class="servico-moedas"><img src="${endereco("arte/objetos/moeda.png")}" alt="Moedas" /> ${moedas}</span>
          <button type="button" class="redondo" data-botao="fechar" data-fechar aria-label="Fechar (Esc)" title="Fechar (Esc)"></button>
        </header>
        ${t.npc === "loja" ? this.loja(t, moedas) : t.npc === "treino" ? this.treino(t, moedas) : this.cura(t, moedas)}
        ${this.resultado ? `<p class="servico-resultado ${this.resultado.ok ? "ok" : "erro"}" role="status">${esc(this.resultado.texto)}</p>` : ""}
      </div>`;
  }

  private loja(t: TelaDeServico, moedas: number): string {
    const abas = `<div class="mochila-abas" role="tablist">
      <button type="button" role="tab" class="aba" data-aba="comprar" aria-selected="${this.aba === "comprar"}">Comprar</button>
      <button type="button" role="tab" class="aba" data-aba="vender" aria-selected="${this.aba === "vender"}">Vender</button>
    </div>`;
    if (this.aba === "comprar") {
      const linhas = t.aVenda.map((i) =>
        linha(i.chave, i.nome, i.raridade, i.slot, i.descricao, `<button type="button" class="botao" data-comprar="${esc(i.chave)}" ${moedas < i.preco ? "disabled" : ""}>Comprar · ${i.preco}</button>`),
      );
      return `${abas}<div class="servico-lista">${linhas.join("") || "<p>O estoque acabou. Vença uma luta e volte para ver itens novos.</p>"}</div>`;
    }
    const linhas = t.vendaveis.flatMap(({ id, preco }) => {
      const i = this.item(id);
      return i ? [linha(i.chave, i.nome, i.raridade, i.slot, i.descricao, `<button type="button" class="botao perigo" data-vender="${id}">Vender · ${preco}</button>`)] : [];
    });
    return `${abas}<div class="servico-lista">${linhas.join("") || "<p>Nada para vender. Itens equipados não podem ser vendidos.</p>"}</div>`;
  }

  private treino(t: TelaDeServico, moedas: number): string {
    const linhas = t.treinos.flatMap(({ id, treino, melhoria }) => {
      const i = this.item(id);
      if (!i) return [];
      const botoes = [
        treino !== null ? `<button type="button" class="botao" data-treinar="${id}" ${moedas < treino ? "disabled" : ""}>Maestria · ${treino}</button>` : "",
        melhoria !== null ? `<button type="button" class="botao" data-melhorar="${id}" ${moedas < melhoria ? "disabled" : ""}>Melhorar · ${melhoria}</button>` : "",
      ].join("");
      const extra = `${i.maestria ? ` · maestria ${i.maestria}` : ""}${i.melhoria ? ` · +${i.melhoria}` : ""}`;
      return [linha(i.chave, i.nome, i.raridade, i.slot, i.descricao, botoes, extra)];
    });
    return `<p class="servico-texto">A maestria libera golpes e efeitos novos dos itens; a melhoria aumenta o dano ou a proteção.</p>
      <div class="servico-lista">${linhas.join("") || "<p>Nenhum item para treinar ainda.</p>"}</div>`;
  }

  private cura(t: TelaDeServico, moedas: number): string {
    return `<div class="servico-cura">
      <p class="servico-texto">Devolvo todos os pontos que você gastou em ATK, DEF e RES para distribuir de novo na mochila.</p>
      <button type="button" class="botao" data-redistribuir ${moedas < t.precoDaRedistribuicao ? "disabled" : ""}>Redistribuir pontos · ${t.precoDaRedistribuicao}</button>
    </div>`;
  }

  private item(id: number): ItemNaMochila | undefined {
    return this.heroi?.mochila.find((i) => i.id === id);
  }
}

function linha(chave: string, nome: string, raridade: number, slot: string, descricao: string, botoes: string, extra = ""): string {
  return `<div class="servico-linha">
    <span class="slot r${raridade}"><img src="${iconeDoItem(chave)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'" /></span>
    <div>
      <strong class="r${raridade}">${esc(nome)}</strong>
      <small>${RARIDADES[raridade] ?? ""} · ${NOME_DO_SLOT[slot] ?? slot}${extra}</small>
      <p>${esc(descricao)}</p>
    </div>
    <div class="servico-botoes">${botoes}</div>
  </div>`;
}
