// Regras que mudaram depois da versão original. O jogo usa REGRAS_ATUAIS; o teste
// de equivalência troca para REGRAS_ORIGINAIS e confere, passo a passo, que o motor
// ainda reproduz o jogo original com as regras de antes.
export interface Regras {
  /** Vida máxima a mais por ponto de atributo gasto em defesa. */
  pvPorPontoDeDefesa: number;
  /** Energia máxima a mais por ponto de atributo gasto em defesa. */
  energiaPorPontoDeDefesa: number;
  /** Quantos poderes podem ficar equipados ao mesmo tempo. */
  espacosDePoder: number;
  /** Quantas transformações podem ficar ativas ao mesmo tempo (de itens diferentes). */
  formasSimultaneas: number;
  /** Chance de crítico e de esquiva dos itens (Haki da Observação, Byakugan…). */
  criticoEEsquiva: boolean;
  /** Quantas passivas podem ficar equipadas ao mesmo tempo. */
  espacosDePassiva: number;
  /**
   * Melhoria de armas e poderes: fração do dano base por nível (0 = regra original,
   * +2 de dano fixo por nível, sem limite) e o nível máximo.
   */
  melhoriaPorNivel: number;
  melhoriaMaxima: number;
  /** A defesa dos itens também conta como pontos de defesa para vida e energia máximas. */
  defesaDosItensDaVida: boolean;
  /** Fração da vida máxima recuperada ao defender. */
  curaAoDefender: number;
  /** Energia a mais que um golpe de arma recupera por nível de raridade (Comum = 0). */
  energiaPorRaridade: number;
  /** Ao se transformar: fica imune ao inimigo naquele turno e recupera esta fração da vida. */
  imuneAoTransformar: boolean;
  curaAoTransformar: number;
  /**
   * Usa a jornada original de 20 andares na Torre clássica, com os inimigos do jogo v1.
   * Nas regras atuais a Torre clássica tem 20 andares de cada anime (160 no total).
   */
  torreClassicaOriginal: boolean;
}

export const REGRAS_ATUAIS: Readonly<Regras> = {
  pvPorPontoDeDefesa: 10,
  energiaPorPontoDeDefesa: 3,
  espacosDePoder: 3,
  formasSimultaneas: 2,
  criticoEEsquiva: true,
  espacosDePassiva: 5,
  melhoriaPorNivel: 0.25,
  melhoriaMaxima: 4,
  defesaDosItensDaVida: true,
  curaAoDefender: 0.1,
  energiaPorRaridade: 1,
  imuneAoTransformar: true,
  curaAoTransformar: 0.3,
  torreClassicaOriginal: false,
};

export const REGRAS_ORIGINAIS: Readonly<Regras> = {
  pvPorPontoDeDefesa: 0,
  energiaPorPontoDeDefesa: 0,
  espacosDePoder: 1,
  formasSimultaneas: 1,
  criticoEEsquiva: false,
  espacosDePassiva: 3,
  melhoriaPorNivel: 0,
  melhoriaMaxima: Number.POSITIVE_INFINITY,
  defesaDosItensDaVida: false,
  curaAoDefender: 0,
  energiaPorRaridade: 0,
  imuneAoTransformar: false,
  curaAoTransformar: 0,
  torreClassicaOriginal: true,
};

let atuais: Readonly<Regras> = REGRAS_ATUAIS;

export function regras(): Readonly<Regras> {
  return atuais;
}

/** Só para testes: troca as regras em vigor e devolve as anteriores. */
export function usarRegras(novas: Readonly<Regras>): Readonly<Regras> {
  const antes = atuais;
  atuais = novas;
  return antes;
}

/** Crítico multiplica o dano do golpe por 1,5. */
export const MULTIPLICADOR_DO_CRITICO = 1.5;
/** Limites de chance somando todos os itens e formas. */
export const CRITICO_MAXIMO = 50;
export const ESQUIVA_MAXIMA = 40;
