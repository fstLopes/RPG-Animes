// Leituras do estado sem efeitos colaterais.
import { catalogo, definicao, slotsDeEquipamento } from "../dados/catalogo.ts";
import type { Atributos, EfeitosDoItem, EstadoDaPartida, Forma, Item, ItemDoInventario, SlotEquipavel } from "../dominio/tipos.ts";
import { CRITICO_MAXIMO, ESQUIVA_MAXIMA, regras } from "./regras.ts";

export const SLOTS_DE_ARMADURA: readonly SlotEquipavel[] = ["cabeca", "tronco", "calca", "pes"];
export const SLOTS_COM_MAESTRIA: readonly string[] = ["arma", "poder", "passiva"];
export const XP_MAXIMO_DO_ITEM = 15;
/** Passivas das regras originais (as atuais vêm de regras().espacosDePassiva). */
export const LIMITE_DE_PASSIVAS = 3;

/** Espaços de cada slot: passivas 3, poderes 3 (1 nas regras originais), o resto 1. */
export function espacosDoSlot(slot: SlotEquipavel): number {
  return slot === "passiva" ? regras().espacosDePassiva : slot === "poder" ? regras().espacosDePoder : 1;
}

export function dadosDoItem(item: ItemDoInventario): Item {
  return definicao(item.chave);
}

export function efeitos(item: ItemDoInventario): EfeitosDoItem {
  return definicao(item.chave).efeitos;
}

export function itemPorId(estado: EstadoDaPartida, id: number | null | undefined): ItemDoInventario | undefined {
  if (id === null || id === undefined) return undefined;
  return estado.itens.find((item) => item.id === id);
}

export function equipadosNoSlot(estado: EstadoDaPartida, slot: SlotEquipavel): ItemDoInventario[] {
  const ids = estado.equipados[slot] ?? [];
  return estado.itens.filter((item) => item.slot === slot && ids.includes(item.id));
}

export function estaEquipado(estado: EstadoDaPartida, item: ItemDoInventario): boolean {
  if (item.slot === "consumivel") return false;
  return (estado.equipados[item.slot] ?? []).includes(item.id);
}

export function todosEquipados(estado: EstadoDaPartida): ItemDoInventario[] {
  return slotsDeEquipamento.flatMap((slot) => equipadosNoSlot(estado, slot));
}

/** Nível de maestria: 0 a 3 (marcos em 3, 7 e 15 de XP). */
export function maestria(item: ItemDoInventario): number {
  return item.xp >= 15 ? 3 : item.xp >= 7 ? 2 : item.xp >= 3 ? 1 : 0;
}

/** Um item que exige um poder só funciona com esse poder equipado. */
export function podeUsar(estado: EstadoDaPartida, item: ItemDoInventario): boolean {
  const exige = efeitos(item).exige;
  return !exige || equipadosNoSlot(estado, "poder").some((poder) => poder.chave === exige);
}

export function atributos(estado: EstadoDaPartida): Atributos {
  const nivel = estado.nivel;
  const s: Atributos = {
    pv: 100 + (nivel - 1) * 9,
    energia: 20 + (nivel - 1) * 2,
    atk: nivel - 1 + estado.bonus.atk,
    def: estado.bonus.def,
    res: estado.bonus.res,
  };
  for (const item of todosEquipados(estado).filter((i) => podeUsar(estado, i))) {
    const e = efeitos(item);
    s.atk += e.atk ?? 0;
    s.def += e.def ?? 0;
    s.res += e.res ?? 0;
    if ((SLOTS_DE_ARMADURA as readonly string[]).includes(item.slot)) s.def += item.melhoria * 2;
  }
  // Cada ponto de defesa (2 de defesa) dá vida e energia máximas. Nas regras atuais
  // conta a defesa dos itens também; antes, só os pontos de atributo.
  const pontosDeDefesa = Math.floor((regras().defesaDosItensDaVida ? s.def : estado.bonus.def) / 2);
  s.pv += pontosDeDefesa * regras().pvPorPontoDeDefesa;
  s.energia += pontosDeDefesa * regras().energiaPorPontoDeDefesa;
  return s;
}

/** Níveis de melhoria que contam (as regras atuais param em +4). */
export function melhoriaEfetiva(item: ItemDoInventario): number {
  return Math.min(item.melhoria, regras().melhoriaMaxima);
}

/** Dano extra da melhoria num golpe de `base` de dano: 25% da base por nível (antes, +2 por nível). */
export function danoDaMelhoria(item: ItemDoInventario, base: number): number {
  const nivel = melhoriaEfetiva(item);
  const fracao = regras().melhoriaPorNivel;
  return fracao > 0 ? Math.round(base * fracao * nivel) : nivel * 2;
}

/** Energia que o golpe da arma recupera: 2, +1 por nível de raridade nas regras atuais. */
export function energiaDoGolpe(item: ItemDoInventario): number {
  return 2 + definicao(item.chave).raridade * regras().energiaPorRaridade;
}

/** Turnos de ação de uma forma depois de ativada: 3 + 1 a cada 20 de Resistência, até 6. */
export function duracaoDaForma(estado: EstadoDaPartida): number {
  return Math.min(6, 3 + Math.floor(atributos(estado).res / 20));
}

export function formasDoItem(item: ItemDoInventario): Forma[] {
  return efeitos(item).formas ?? [];
}

export function precoNaLoja(chave: string): number {
  const precos = [13, 22, 31, 45, 62] as const;
  const item = catalogo[chave];
  return item ? precos[item.raridade] : Number.POSITIVE_INFINITY;
}

export function temPrevisao(estado: EstadoDaPartida): boolean {
  return todosEquipados(estado).some((item) => efeitos(item).previsao && podeUsar(estado, item));
}

/**
 * Chance (%) de crítico: soma dos itens equipados (+2 por nível de maestria do item)
 * e das formas ativas, até 50%.
 */
export function chanceDeCritico(estado: EstadoDaPartida): number {
  if (!regras().criticoEEsquiva) return 0;
  let total = 0;
  for (const item of todosEquipados(estado)) {
    const c = efeitos(item).critico;
    if (c && podeUsar(estado, item)) total += c + maestria(item) * 2;
  }
  for (const f of estado.batalha?.formas ?? []) total += f.critico ?? 0;
  return Math.min(CRITICO_MAXIMO, total);
}

/** Chance (%) de esquivar de um ataque: itens (+2 por maestria) e formas, até 40%. */
export function chanceDeEsquiva(estado: EstadoDaPartida): number {
  if (!regras().criticoEEsquiva) return 0;
  let total = 0;
  for (const item of todosEquipados(estado)) {
    const c = efeitos(item).esquiva;
    if (c && podeUsar(estado, item)) total += c + maestria(item) * 2;
  }
  for (const f of estado.batalha?.formas ?? []) total += f.esquiva ?? 0;
  return Math.min(ESQUIVA_MAXIMA, total);
}

/** PV recuperados por turno (Células de Regeneração e similares). */
export function regeneracaoPorTurno(estado: EstadoDaPartida): number {
  if (!regras().criticoEEsquiva) return 0;
  return todosEquipados(estado).reduce((soma, item) => soma + (podeUsar(estado, item) ? (efeitos(item).regeneracao ?? 0) : 0), 0);
}
