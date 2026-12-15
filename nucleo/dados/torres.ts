// Torres do jogo. Cada torre descreve seus andares: inimigo, região (arco),
// história, se é chefe e qual item o evento daquele andar sempre oferece.
// A Torre clássica tem 20 andares de cada anime com torre (src/dados/torres/classica.ts).
// A jornada original de 20 andares continua disponível para o teste de equivalência,
// que liga as regras originais (regras().torreClassicaOriginal).
import type { EstadoDaPartida, IdDaTorre, Inimigo, Mecanica, TipoDeSala } from "../dominio/tipos.ts";
import { historiasDeEncontro, historiasDeSala, regioes as regioesClassicas } from "./andares.ts";
import { inimigos as inimigosClassicos } from "./inimigos.ts";
import { regras } from "../motor/regras.ts";
import { ANDARES_POR_ANIME_NA_CLASSICA, secoesDaClassica } from "./torres/classica.ts";
import { arcosDaTorre } from "./torres/conteudo.ts";

export interface Regiao {
  nome: string;
  /** Classe de cenário da arena (cores do céu e do eclipse). */
  tema: string;
  /** Título da sala de evento nesta região. */
  evento: string;
  historias: { evento: string; loja: string; descanso: string };
}

export interface AndarDaTorre {
  numero: number;
  inimigo: Inimigo;
  regiao: Regiao;
  indiceDaRegiao: number;
  historia: readonly [string, string];
  /** Andar de chefe (a cada 5): combate obrigatório, mais XP e moedas. */
  chefe: boolean;
  /** Chefe do arco (último andar da região). */
  chefeDoArco: boolean;
  /** Item que o evento deste andar sempre oferece, se ainda não foi obtido. */
  treino?: string;
}

export interface Torre {
  id: IdDaTorre;
  nome: string;
  /** Anime cujos itens aparecem com mais frequência (null = todos iguais). */
  obra: string | null;
  descricao: string;
  simbolo: string;
  cor: string;
  total: number;
  nivelMaximo: number;
  /** XP por vitória: [inimigo comum, chefe]. */
  xpPorVitoria: readonly [number, number];
  /** XP para subir do nível informado para o seguinte. */
  xpParaSubir: (nivel: number) => number;
  regioes: readonly Regiao[];
  andares: readonly AndarDaTorre[];
  /**
   * Andar equivalente na curva das torres de 50 andares (força, moedas e raridade).
   * Igual ao próprio andar, menos na Torre clássica de 160 andares, que estica a curva.
   */
  andarNaCurva: (andar: number) => number;
  /** Andar a partir do qual a loja e os eventos oferecem os itens da expansão de cada obra. */
  inicioDaObra: ReadonlyMap<string, number>;
  /**
   * Anime em destaque no andar: as ofertas favorecem os itens dele. Nas torres de anime
   * é sempre a obra da torre; na Torre clássica é o anime da seção (null na jornada original).
   */
  obraDoAndar: (andar: number) => string | null;
  /** Só oferece o catálogo da jornada original (sem os itens dos outros animes, que vieram depois). */
  soCatalogoOriginal?: boolean;
}

/** Salas oferecidas ao sair do andar anterior: o mesmo ritmo de 5 andares da torre original. */
export function salasDoAndar(andar: number): TipoDeSala[] {
  switch (andar % 5) {
    case 0:
      return ["chefe"];
    case 2:
      return ["combate", "evento"];
    case 3:
      return ["combate", "loja"];
    case 4:
      return ["combate", "descanso"];
    default:
      return ["combate"];
  }
}

// ---- Torres de anime (5 arcos de 10 andares) ----------------------------------

export type Papel = "comum" | "subchefe" | "chefe";

/**
 * Força dos inimigos das torres de 50 andares. A curva foi ajustada simulando centenas
 * de partidas com o jogador automático (tests/ajudantes/jogador-esperto.ts): quem luta
 * em quase todo andar vence ~3 em 4; quem alterna lutas e salas especiais vence cerca
 * de metade. Os chefes dos arcos (andares 10 a 40) ficam mais difíceis a cada arco,
 * para que as derrotas não se concentrem só no último andar.
 */
export const ESCALA = {
  pvInicial: 42,
  pvPorAndar: 12,
  pvQuadratico: 0.036,
  ataqueInicial: 11,
  ataquePorAndar: 1.45,
  pesadoSobreAtaque: 2.2,
  papel: {
    comum: { pv: 1, ataque: 1, pesado: 1 },
    subchefe: { pv: 1.35, ataque: 1.08, pesado: 1.1 },
    chefe: { pv: 1.62, ataque: 1.12, pesado: 1.18 },
  },
  /** O chefe do último andar já é o mais forte pela curva; não precisa do bônus inteiro de chefe. */
  final: { pv: 1.5, ataque: 1.08, pesado: 1.12 },
} as const;

export function atributosDoInimigo(andar: number, papel: Papel, ultimo = false): Pick<Inimigo, "pv" | "ataque" | "ataquePesado"> {
  const m = ultimo && papel === "chefe" ? ESCALA.final : ESCALA.papel[papel];
  const n = andar - 1;
  const pv = ESCALA.pvInicial + ESCALA.pvPorAndar * n + ESCALA.pvQuadratico * n * n;
  const ataque = ESCALA.ataqueInicial + ESCALA.ataquePorAndar * n;
  return {
    pv: Math.round(pv * m.pv),
    ataque: Math.round(ataque * m.ataque),
    ataquePesado: Math.round(ataque * ESCALA.pesadoSobreAtaque * m.pesado),
  };
}

export interface InimigoDoArco {
  nome: string;
  simbolo: string;
  drop: string;
  chance: number;
  historia: readonly [string, string];
  mecanica?: Exclude<Mecanica, { tipo: "tecnica" }> | { tipo: "tecnica"; nome: string };
}

export interface ArcoDeTorre {
  regiao: Regiao;
  /** Quatro inimigos comuns: andares 1–4 e, mais fortes, 6–9 do arco. */
  comuns: readonly [InimigoDoArco, InimigoDoArco, InimigoDoArco, InimigoDoArco];
  /** 5º andar do arco. */
  subchefe: InimigoDoArco;
  /** 10º andar do arco. */
  chefe: InimigoDoArco;
  /** Item garantido no evento do arco: [andar dentro do arco, chave]. */
  treino?: readonly [number, string];
}

export interface DefinicaoDeTorre {
  id: Exclude<IdDaTorre, "classica">;
  nome: string;
  obra: string;
  descricao: string;
  simbolo: string;
  cor: string;
  arcos: readonly ArcoDeTorre[];
  /** Ajuste fino da força dos inimigos desta torre (o arsenal de cada obra é diferente). */
  forca?: { pv: number; ataque: number };
}

function montarTorre(d: DefinicaoDeTorre): Torre {
  const andares: AndarDaTorre[] = [];
  d.arcos.forEach((arco, indiceDaRegiao) => {
    for (let k = 1; k <= 10; k++) {
      const numero = indiceDaRegiao * 10 + k;
      const papel: Papel = k === 10 ? "chefe" : k === 5 ? "subchefe" : "comum";
      const base = papel === "chefe" ? arco.chefe : papel === "subchefe" ? arco.subchefe : arco.comuns[k > 5 ? k - 6 : k - 1]!;
      const segundaVez = papel === "comum" && k > 5;
      let mecanica: Mecanica | undefined;
      if (base.mecanica?.tipo === "tecnica") {
        mecanica = { tipo: "tecnica", nome: base.mecanica.nome, animacao: `inimigo:${d.id}:${numero}` };
      } else if (base.mecanica) {
        mecanica = base.mecanica;
      }
      const atributos = atributosDoInimigo(numero, papel, numero === d.arcos.length * 10);
      const forca = d.forca ?? { pv: 1, ataque: 1 };
      atributos.pv = Math.round(atributos.pv * forca.pv);
      atributos.ataque = Math.round(atributos.ataque * forca.ataque);
      atributos.ataquePesado = Math.round(atributos.ataquePesado * forca.ataque);
      // Quem escapa de golpes um turno a cada três tem menos vida para compensar.
      if (mecanica?.tipo === "esquiva") atributos.pv = Math.round(atributos.pv * (1 - 0.12 * mecanica.tiposQueFalham.length));
      const inimigo: Inimigo = {
        nome: base.nome,
        ...atributos,
        drop: base.drop,
        chanceDeDrop: base.chance,
        simbolo: base.simbolo,
      };
      if (mecanica) inimigo.mecanica = mecanica;
      const historia: readonly [string, string] = segundaVez
        ? [base.historia[0], `${base.nome} volta mais forte para barrar a subida.`]
        : base.historia;
      const andar: AndarDaTorre = {
        numero,
        inimigo,
        regiao: arco.regiao,
        indiceDaRegiao,
        historia,
        chefe: papel !== "comum",
        chefeDoArco: papel === "chefe",
      };
      if (arco.treino && arco.treino[0] === k) andar.treino = arco.treino[1];
      andares.push(andar);
    }
  });
  return {
    id: d.id,
    nome: d.nome,
    obra: d.obra,
    descricao: d.descricao,
    simbolo: d.simbolo,
    cor: d.cor,
    total: andares.length,
    nivelMaximo: 30,
    xpPorVitoria: [2, 4],
    // A cada 5 níveis, subir pede 1 XP a mais.
    xpParaSubir: (nivel) => 3 + Math.floor((nivel - 1) / 5),
    regioes: d.arcos.map((a) => a.regiao),
    andares,
    andarNaCurva: (andar) => andar,
    inicioDaObra: new Map(),
    obraDoAndar: () => d.obra,
  };
}

// ---- Torre clássica ----------------------------------------------------------

function regioesOriginais(): Regiao[] {
  return regioesClassicas.map((r, i) => ({
    nome: r.nome,
    tema: r.tema,
    evento: r.evento,
    historias: {
      evento: historiasDeSala.evento[i] ?? historiasDeSala.evento[0],
      loja: historiasDeSala.loja[i] ?? historiasDeSala.loja[0],
      descanso: historiasDeSala.descanso[i] ?? historiasDeSala.descanso[0],
    },
  }));
}

/** Itens garantidos nos eventos da jornada original (andar → chave). */
const TREINOS_ORIGINAIS: Readonly<Record<number, string>> = { 2: "leopard", 12: "resp_agua", 17: "db_kame" };

/** A jornada original de 20 andares, com os números do jogo v1 (só com as regras originais). */
function montarClassicaOriginal(): Torre {
  const regioes = regioesOriginais();
  const andares = inimigosClassicos.map((inimigo, i): AndarDaTorre => {
    const numero = i + 1;
    const indiceDaRegiao = Math.floor(i / 5);
    const andar: AndarDaTorre = {
      numero,
      inimigo,
      regiao: regioes[indiceDaRegiao] ?? regioes[0]!,
      indiceDaRegiao,
      historia: historiasDeEncontro[i] ?? ["Torre", inimigo.nome + " bloqueia o caminho."],
      chefe: numero % 5 === 0,
      chefeDoArco: numero % 5 === 0,
    };
    const treino = TREINOS_ORIGINAIS[numero];
    if (treino) andar.treino = treino;
    return andar;
  });
  return {
    id: "classica",
    nome: "Torre clássica",
    obra: null,
    descricao: "A jornada original: East Blue, País das Ondas, Castelo Infinito e Arena do Ki.",
    simbolo: "◐",
    cor: "#ffc779",
    total: andares.length,
    nivelMaximo: 10,
    xpPorVitoria: [2, 3],
    xpParaSubir: () => 3,
    regioes,
    andares,
    andarNaCurva: (andar) => andar,
    inicioDaObra: new Map([
      ["Demon Slayer", 11],
      ["Dragon Ball", 16],
    ]),
    obraDoAndar: () => null,
    soCatalogoOriginal: true,
  };
}

/**
 * Força dos inimigos da Torre clássica sobre a curva esticada. A jornada longa dá mais
 * itens, níveis e descansos do que uma torre de 50 andares, então os inimigos precisam
 * de um reforço. Ajustado com o jogador automático (tests/ajudantes/jogador-esperto.ts),
 * 60 partidas por caso: sem reforço, 98% de vitórias lutando em quase todo andar e 83%
 * alternando salas; com este, 77% e 57%. A maior parte das derrotas fica nos 20 andares
 * finais (Attack on Titan). Com 1,13/1,10 já caía para 63% e 55%.
 */
export const FORCA_DA_CLASSICA = { pv: 1.1, ataque: 1.08 } as const;

interface BaseDaClassica {
  nome: string;
  simbolo: string;
  drop: string;
  chance: number;
  mecanica?: Mecanica;
  historia: readonly [string, string];
}

function montarClassica(): Torre {
  const total = secoesDaClassica.length * ANDARES_POR_ANIME_NA_CLASSICA;
  const andarNaCurva = (andar: number) => 1 + ((andar - 1) * 49) / (total - 1);
  const originais = regioesOriginais();
  const regioes: Regiao[] = [];
  const andares: AndarDaTorre[] = [];
  const inicioDaObra = new Map<string, number>();
  const obras: string[] = [];
  for (const secao of secoesDaClassica) {
    const def = arcosDaTorre.find((d) => d.id === secao.torre);
    if (!def) throw new Error("Torre sem conteúdo: " + secao.torre);
    inicioDaObra.set(def.obra, andares.length + 1);
    obras.push(def.obra);
    for (const r of secao.regioes) {
      let regiao: Regiao;
      let bases: BaseDaClassica[];
      let treino: string | undefined;
      if ("original" in r) {
        regiao = originais[r.original]!;
        bases = inimigosClassicos.slice(r.original * 5, r.original * 5 + 5).map((i, k) => {
          const base: BaseDaClassica = { nome: i.nome, simbolo: i.simbolo, drop: i.drop, chance: i.chanceDeDrop, historia: historiasDeEncontro[r.original * 5 + k]! };
          if (i.mecanica) base.mecanica = i.mecanica;
          return base;
        });
        treino = TREINOS_ORIGINAIS[r.original * 5 + 2];
      } else {
        const arco = def.arcos[r.arco];
        if (!arco) throw new Error(`Arco ${r.arco} não existe na ${def.nome}.`);
        regiao = arco.regiao;
        // Os três últimos comuns, o subchefe e o chefe do arco; o número é o andar na torre do anime
        // (as técnicas reaproveitam a animação registrada para aquele andar).
        const fontes = [
          [arco.comuns[1], 2],
          [arco.comuns[2], 3],
          [arco.comuns[3], 4],
          [arco.subchefe, 5],
          [arco.chefe, 10],
        ] as const;
        bases = fontes.map(([b, k]) => {
          const base: BaseDaClassica = { nome: b.nome, simbolo: b.simbolo, drop: b.drop, chance: b.chance, historia: b.historia };
          if (b.mecanica?.tipo === "tecnica") base.mecanica = { tipo: "tecnica", nome: b.mecanica.nome, animacao: `inimigo:${def.id}:${r.arco * 10 + k}` };
          else if (b.mecanica) base.mecanica = b.mecanica;
          return base;
        });
        treino = arco.treino?.[1];
      }
      const indiceDaRegiao = regioes.length;
      regioes.push(regiao);
      bases.forEach((b, k) => {
        const numero = andares.length + 1;
        const papel: Papel = numero % ANDARES_POR_ANIME_NA_CLASSICA === 0 ? "chefe" : numero % 5 === 0 ? "subchefe" : "comum";
        const atributos = atributosDoInimigo(andarNaCurva(numero), papel, numero === total);
        atributos.pv = Math.round(atributos.pv * FORCA_DA_CLASSICA.pv);
        atributos.ataque = Math.round(atributos.ataque * FORCA_DA_CLASSICA.ataque);
        atributos.ataquePesado = Math.round(atributos.ataquePesado * FORCA_DA_CLASSICA.ataque);
        if (b.mecanica?.tipo === "esquiva") atributos.pv = Math.round(atributos.pv * (1 - 0.12 * b.mecanica.tiposQueFalham.length));
        const inimigo: Inimigo = { nome: b.nome, ...atributos, drop: b.drop, chanceDeDrop: b.chance, simbolo: b.simbolo };
        if (b.mecanica) inimigo.mecanica = b.mecanica;
        const andar: AndarDaTorre = {
          numero,
          inimigo,
          regiao,
          indiceDaRegiao,
          historia: b.historia,
          chefe: numero % 5 === 0,
          chefeDoArco: numero % 5 === 0,
        };
        // O 2º andar de cada região tem sala de evento.
        if (k === 1 && treino) andar.treino = treino;
        andares.push(andar);
      });
    }
  }
  return {
    id: "classica",
    nome: "Torre clássica",
    obra: null,
    descricao: "A jornada completa: 20 andares de cada anime, do East Blue ao Estrondo.",
    simbolo: "◐",
    cor: "#ffc779",
    total,
    nivelMaximo: 30,
    xpPorVitoria: [2, 4],
    // A jornada é três vezes mais longa que uma torre de anime: cada nível custa o triplo.
    xpParaSubir: (nivel) => 3 * (3 + Math.floor((nivel - 1) / 5)),
    regioes,
    andares,
    andarNaCurva,
    inicioDaObra,
    obraDoAndar: (andar) => obras[Math.floor((Math.max(1, andar) - 1) / ANDARES_POR_ANIME_NA_CLASSICA)] ?? null,
  };
}

/** A jornada original de 20 andares (usada quando regras().torreClassicaOriginal está ligada). */
export const torreClassicaOriginal: Torre = montarClassicaOriginal();

export const torres: Readonly<Record<IdDaTorre, Torre>> = {
  classica: montarClassica(),
  ...(Object.fromEntries(arcosDaTorre.map((d) => [d.id, montarTorre(d)])) as Record<Exclude<IdDaTorre, "classica">, Torre>),
};

/** Torre clássica primeiro e, depois, as torres de anime na ordem de src/dados/torres/conteudo.ts. */
export const idsDasTorres: readonly IdDaTorre[] = ["classica", ...arcosDaTorre.map((d) => d.id)];

/** Obras que têm torre própria (destaque no índice e conquistas de mestre). */
export const obrasDasTorres: readonly string[] = arcosDaTorre.map((d) => d.obra);

export function ehIdDeTorre(valor: unknown): valor is IdDaTorre {
  return typeof valor === "string" && (idsDasTorres as readonly string[]).includes(valor);
}

export function torreDe(estado: Pick<EstadoDaPartida, "torre">): Torre {
  if (estado.torre === "classica" && regras().torreClassicaOriginal) return torreClassicaOriginal;
  return torres[estado.torre] ?? torres.classica;
}

export function andarDaTorre(estado: Pick<EstadoDaPartida, "torre" | "andar">, andar = estado.andar): AndarDaTorre {
  const torre = torreDe(estado);
  const dados = torre.andares[andar - 1];
  if (!dados) throw new Error(`Andar ${andar} não existe na ${torre.nome}.`);
  return dados;
}

/** Inimigo do andar atual na torre da partida. */
export function inimigoDaPartida(estado: Pick<EstadoDaPartida, "torre" | "andar"> & { inimigo?: Inimigo }): Inimigo {
  return estado.inimigo ?? andarDaTorre(estado).inimigo;
}

/** Salas que o jogador pode escolher ao sair do andar atual (vazio no último andar). */
export function rotasDaPartida(estado: Pick<EstadoDaPartida, "torre" | "andar">): TipoDeSala[] {
  return estado.andar >= torreDe(estado).total ? [] : salasDoAndar(estado.andar + 1);
}

/** Andar equivalente na curva de raridade da jornada original (1 a 20). */
export function andarDeRaridade(estado: Pick<EstadoDaPartida, "torre">, andar: number): number {
  const torre = torreDe(estado);
  if (torre.total <= 20) return andar;
  return 1 + Math.round(((torre.andarNaCurva(andar) - 1) * 19) / 49);
}

/** Inimigos de todas as torres que deixam cair a chave (para a ficha do item). */
export function origensDoDrop(chave: string): { torre: Torre; inimigo: Inimigo }[] {
  const vistos = new Set<string>();
  const origens: { torre: Torre; inimigo: Inimigo }[] = [];
  for (const torre of Object.values(torres)) {
    for (const andar of torre.andares) {
      const id = torre.id + andar.inimigo.nome;
      if (andar.inimigo.drop === chave && !vistos.has(id)) {
        vistos.add(id);
        origens.push({ torre, inimigo: andar.inimigo });
      }
    }
  }
  return origens;
}
