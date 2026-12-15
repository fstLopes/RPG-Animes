// Formato compacto dos itens das torres de anime. Cada linha vira um Item do
// catálogo, com descrição gerada, ícone (símbolo + cor) e os parâmetros da
// animação de cada ação (src/animacoes/arsenal.ts).
import type { EfeitosDoItem, Forma, Item, Raridade, Slot, TipoDeDano } from "../../dominio/tipos.ts";

/** Trajetória/forma da animação de uma ação. */
export type Desenho =
  | "corte"
  | "arco"
  | "triplo"
  | "estocada"
  | "onda"
  | "raio"
  | "raio-ceu"
  | "feixe"
  | "esfera"
  | "disco"
  | "espiral"
  | "garras"
  | "punhos"
  | "chuva"
  | "pilar"
  | "explosao"
  | "tiro"
  | "arremesso"
  | "investida"
  | "esticar"
  | "chamas"
  | "tremor"
  | "vortice"
  | "fios"
  | "veneno"
  | "mordida";

/** Estilo da animação de um especial (ativação e esquiva). */
export type EstiloDeEspecial = "fumaca" | "areia" | "luz" | "sombra" | "clone" | "teleporte" | "escudo" | "gelo" | "intimidacao";

/** Camadas da silhueta do herói que uma forma pode ligar (src/interface/heroi.ts). */
export type Camada =
  | "cabelo-dourado"
  | "cabelo-erguido"
  | "cabelo-nuvem"
  | "vapor"
  | "chamas"
  | "espiral"
  | "kagune"
  | "caudas"
  | "asa"
  | "tambores"
  | "marcas"
  | "manchas"
  | "garras"
  | "orelhas"
  | "serra"
  | "punho-gigante"
  | "nuvens"
  | "sabio"
  | "chifre"
  | "bigodes"
  | "faiscas"
  | "sobrancelhas"
  | "vapor-ombros";

export interface VisualDeForma {
  /** Cor da aura e dos efeitos. */
  aura: string;
  /** Cor do corpo (silhueta) e do contorno. */
  corpo?: string;
  borda?: string;
  camadas: readonly Camada[];
  /** Escala da silhueta (formas gigantes). */
  escala?: number;
  particula: "faisca" | "brasa" | "fumaca" | "ponto" | "floco" | "folha" | "estilhaco" | "bolha";
}

export type DefinicaoDeForma = readonly [
  nome: string,
  custo: number,
  atk: number,
  def: number,
  maestria: number,
  nivel: number,
  visual: VisualDeForma,
  extra?: { critico?: number; esquiva?: number },
];

export interface DefinicaoDeItem {
  chave: string;
  nome: string;
  slot: Slot;
  raridade: Raridade;
  simbolo: string;
  cor: string;
  atk?: number;
  def?: number;
  res?: number;
  guarda?: number;
  barreira?: number;
  previsao?: boolean;
  sequencia?: boolean;
  contra?: number;
  /** Chance (%) de crítico. */
  critico?: number;
  /** Chance (%) de esquiva. */
  esquiva?: number;
  /** PV por turno. */
  regeneracao?: number;
  exige?: string;
  cura?: number;
  carga?: number;
  golpe?: readonly [dano: number, tipo: TipoDeDano, desenho: Desenho];
  habilidade?: readonly [nome: string, custo: number, dano: number, tipo: TipoDeDano, desenho: Desenho, preparo?: number];
  especial?: readonly [nome: string, custo: number, estilo: EstiloDeEspecial];
  formas?: readonly DefinicaoDeForma[];
  /** Só cai de inimigos (não aparece em ofertas nem lojas). */
  exclusivo?: boolean;
  /** Frase de abertura da descrição (o resto é gerado dos efeitos). */
  frase?: string;
}

export interface ParametrosDeAnimacao {
  cor: string;
  desenho: Desenho;
  preparo: number;
  tipo: TipoDeDano;
  /** 0 a 1: peso visual (raridade e dano). */
  peso: number;
}

export function lesmaDeId(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const NOMES_DOS_TIPOS: Record<TipoDeDano, string> = {
  corte: "corte",
  projetil: "projétil",
  impacto: "impacto",
  energia: "energia",
  fogo: "fogo",
  sombra: "sombra",
};

function descrever(d: DefinicaoDeItem): string {
  const partes: string[] = [];
  if (d.frase) partes.push(d.frase);
  if (d.golpe) partes.push(`Ataque de ${NOMES_DOS_TIPOS[d.golpe[1]]} · ${d.golpe[0]} de dano base.`);
  if (d.habilidade) {
    const [nome, custo, dano, tipo] = d.habilidade;
    partes.push(`${nome} · ${dano} de dano de ${NOMES_DOS_TIPOS[tipo]} por ${custo} de energia${d.slot === "arma" ? " (maestria II)" : ""}.`);
  }
  const bonus: string[] = [];
  if (d.atk) bonus.push(`+${d.atk} de ataque`);
  if (d.def) bonus.push(`+${d.def} de defesa`);
  if (d.res) bonus.push(`+${d.res} de Resistência`);
  if (bonus.length) partes.push(bonus.join(", ").replace(/, ([^,]*)$/, " e $1") + ".");
  if (d.guarda) partes.push(`Defender reduz mais ${d.guarda} de dano.`);
  if (d.barreira) partes.push(`Absorve até ${d.barreira} do primeiro golpe da luta.`);
  if (d.previsao) partes.push("Revela a intenção do turno seguinte.");
  if (d.sequencia) partes.push("Acertos seguidos somam +2 de dano, até +6.");
  if (d.contra) partes.push(`+${d.contra} de dano depois de defender.`);
  if (d.critico) partes.push(`${d.critico}% de chance de crítico (+2% por maestria).`);
  if (d.esquiva) partes.push(`${d.esquiva}% de chance de esquivar de ataques (+2% por maestria).`);
  if (d.regeneracao) partes.push(`Recupera ${d.regeneracao} PV ao fim de cada turno.`);
  if (d.cura || d.carga) partes.push(`Recupera ${d.cura ?? 0} PV e ${d.carga ?? 0} de energia.`);
  if (d.especial) partes.push(`${d.especial[0]}: evita uma ação inimiga (maestria II).`);
  if (d.formas?.length)
    partes.push(
      "Transformações: " +
        d.formas
          .map((f) => f[0] + (f[7]?.esquiva ? ` (${f[7].esquiva}% de esquiva)` : f[7]?.critico ? ` (${f[7].critico}% de crítico)` : ""))
          .join(", ") +
        ".",
    );
  return partes.join(" ");
}

export interface ArsenalMontado {
  itens: Item[];
  icones: Map<string, { simbolo: string; cor: string }>;
  exclusivos: Set<string>;
  /** Parâmetros de animação por id de ação (golpe:, habilidade:, especial:, consumivel:). */
  acoes: Map<string, ParametrosDeAnimacao & { estilo?: EstiloDeEspecial }>;
  formas: Map<string, VisualDeForma & { cor: string }>;
}

export function montarArsenal(obra: string, definicoes: readonly DefinicaoDeItem[]): ArsenalMontado {
  const m: ArsenalMontado = { itens: [], icones: new Map(), exclusivos: new Set(), acoes: new Map(), formas: new Map() };
  for (const d of definicoes) {
    const efeitos: EfeitosDoItem = {};
    for (const campo of ["atk", "def", "res", "guarda", "barreira", "contra", "critico", "esquiva", "regeneracao", "cura", "carga"] as const) {
      const v = d[campo];
      if (v) efeitos[campo] = v;
    }
    if (d.previsao) efeitos.previsao = true;
    if (d.sequencia) efeitos.sequencia = true;
    if (d.exige) efeitos.exige = d.exige;
    const peso = Math.min(1, 0.25 + d.raridade * 0.18);
    if (d.golpe) {
      const [dano, tipo, desenho] = d.golpe;
      efeitos.golpe = { id: "golpe:" + d.chave, dano, tipo };
      m.acoes.set(efeitos.golpe.id, { cor: d.cor, desenho, preparo: 120 + d.raridade * 60, tipo, peso });
    }
    if (d.habilidade) {
      const [nome, custo, dano, tipo, desenho, preparo] = d.habilidade;
      efeitos.habilidade = { id: "habilidade:" + d.chave, nome, custo, dano, tipo };
      m.acoes.set(efeitos.habilidade.id, { cor: d.cor, desenho, preparo: preparo ?? 160 + custo * 30, tipo, peso: Math.min(1, peso + 0.1) });
    }
    if (d.especial) {
      const [nome, custo, estilo] = d.especial;
      efeitos.especial = { id: "especial:" + d.chave, nome, custo };
      m.acoes.set(efeitos.especial.id, { cor: d.cor, desenho: "explosao", preparo: 200, tipo: "energia", peso, estilo });
    }
    if (d.formas?.length) {
      efeitos.formas = d.formas.map(([nome, custo, atk, def, maestriaMinima, nivelMinimo, visual, extra]): Forma => {
        const id = "forma:" + lesmaDeId(nome);
        m.formas.set(id, { ...visual, cor: d.cor });
        const forma: Forma = { id, nome, custo, atk, def, maestriaMinima, nivelMinimo };
        if (extra?.critico) forma.critico = extra.critico;
        if (extra?.esquiva) forma.esquiva = extra.esquiva;
        return forma;
      });
    }
    if (d.slot === "consumivel") m.acoes.set("consumivel:" + d.chave, { cor: d.cor, desenho: "explosao", preparo: 120, tipo: "energia", peso });
    m.itens.push({ chave: d.chave, nome: d.nome, obra, slot: d.slot, raridade: d.raridade, descricao: descrever(d), efeitos });
    m.icones.set(d.chave, { simbolo: d.simbolo, cor: d.cor });
    if (d.exclusivo) m.exclusivos.add(d.chave);
  }
  return m;
}
