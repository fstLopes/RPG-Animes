// Caixa de fala dos NPCs (HTML sobre o mapa).
export class Dialogo {
  private falas: string[] = [];
  private indice = 0;
  private quem = "";
  private aoFechar: (() => void) | null = null;

  constructor(
    private readonly caixa: HTMLElement,
    private readonly nome: HTMLElement,
    private readonly texto: HTMLElement,
  ) {
    caixa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      this.avancar();
    });
  }

  get aberto(): boolean {
    return !this.caixa.hidden;
  }

  get atual(): { npc: string; fala: string } | null {
    return this.aberto ? { npc: this.quem, fala: this.falas[this.indice] ?? "" } : null;
  }

  /** `aoFechar` roda depois da última fala (ex.: abrir a loja do NPC). */
  abrir(nome: string, falas: string[], aoFechar: (() => void) | null = null): void {
    this.quem = nome;
    this.aoFechar = aoFechar;
    this.falas = falas;
    this.indice = 0;
    this.nome.textContent = nome;
    this.mostrar();
    this.caixa.hidden = false;
  }

  /** Próxima fala; fecha depois da última. */
  avancar(): void {
    if (!this.aberto) return;
    this.indice++;
    if (this.indice >= this.falas.length) {
      this.caixa.hidden = true;
      const depois = this.aoFechar;
      this.aoFechar = null;
      depois?.();
    } else this.mostrar();
  }

  private mostrar(): void {
    this.texto.textContent = this.falas[this.indice] ?? "";
  }
}
