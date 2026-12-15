// Sorteio de recompensas, ofertas de loja e drops.
import { catalogo, exclusivos, raridades } from "../dados/catalogo.ts";
import { itensDosOutrosAnimes, itensSoDasTorres } from "../dados/arsenal/index.ts";
import { andarInicialDoItem } from "../dados/expansao.ts";
import { andarDeRaridade, torreDe } from "../dados/torres.ts";
import type { Aleatorio, EstadoDaPartida, Inimigo } from "../dominio/tipos.ts";

/** Chance de cada item de uma oferta vir do anime em destaque (o da torre ou da seção da clássica). */
export const CHANCE_DO_ANIME = 0.6;

/** Peso de cada raridade (Comum → Mítica) no andar (1 a 20). Soma sempre 100. */
export function chancesPorRaridade(andar: number): number[] {
  const n = Math.min(19, andar - 1);
  return [60 - 3 * n, 27 + n, 10 + n, 2.5 + 0.8 * n, 0.5 + 0.2 * n];
}

const chavesDosOutrosAnimes: ReadonlySet<string> = new Set(itensDosOutrosAnimes.map((i) => i.chave));

/** Os itens da expansão (respirações, técnicas de ki…) só aparecem a partir da região da obra. */
function inicioDoItem(torre: ReturnType<typeof torreDe>, chave: string): number {
  if (!andarInicialDoItem.has(chave)) return 1;
  return torre.inicioDaObra.get(catalogo[chave]?.obra ?? "") ?? andarInicialDoItem.get(chave) ?? 1;
}

/**
 * Sorteia até 3 itens diferentes que ainda não foram obtidos e não são exclusivos de inimigos.
 * Primeiro sorteia a raridade pelo peso do andar e depois o item dentro da raridade.
 * Cada item tem 60% de chance de vir do anime em destaque: o da torre de anime ou, na
 * Torre clássica, o da seção atual (a clássica só oferece o arsenal desse anime).
 */
export function sortearOferta(estado: EstadoDaPartida, andar: number, aleatorio: Aleatorio): string[] {
  const torre = torreDe(estado);
  const classica = torre.id === "classica";
  const obra = torre.obraDoAndar(andar);
  const andarDaCurva = andarDeRaridade(estado, andar);
  const livres = Object.keys(catalogo).filter(
    (chave) =>
      !exclusivos.has(chave) &&
      !estado.obtidos.includes(chave) &&
      !(torre.soCatalogoOriginal && chavesDosOutrosAnimes.has(chave)) &&
      (classica ? inicioDoItem(torre, chave) <= andar && (!itensSoDasTorres.has(chave) || catalogo[chave]?.obra === obra) : true),
  );
  const porRaridade = (lista: string[]) => raridades.map((_, r) => lista.filter((chave) => catalogo[chave]?.raridade === r));
  const todos = porRaridade(livres);
  const doAnime = obra === null ? null : porRaridade(livres.filter((chave) => catalogo[chave]?.obra === obra));
  const escolhidos: string[] = [];
  for (let i = 0; i < 3; i++) {
    const usarAnime = doAnime !== null && doAnime.some((g) => g.length > 0) && aleatorio() < CHANCE_DO_ANIME;
    const grupos = usarAnime ? doAnime : todos;
    const pesos = chancesPorRaridade(andarDaCurva).map((peso, r) => ((grupos[r]?.length ?? 0) > 0 ? peso : 0));
    const total = pesos.reduce((a, b) => a + b, 0);
    if (!total) break;
    let sorteio = aleatorio() * total;
    const indice = pesos.findIndex((peso) => (sorteio -= peso) < 0);
    const grupo = grupos[indice];
    if (!grupo) break;
    const [escolhido] = grupo.splice(Math.floor(aleatorio() * grupo.length), 1);
    if (!escolhido) break;
    escolhidos.push(escolhido);
    // O mesmo item não pode aparecer duas vezes na oferta.
    for (const lista of [todos, doAnime ?? []]) {
      const g = lista[indice];
      const k = g?.indexOf(escolhido) ?? -1;
      if (g && k >= 0) g.splice(k, 1);
    }
  }
  return escolhidos;
}

/** Drop exclusivo do inimigo. Só sorteia se o item ainda não foi obtido. */
export function sortearDrop(estado: EstadoDaPartida, inimigo: Inimigo, aleatorio: Aleatorio): string | null {
  if (estado.obtidos.includes(inimigo.drop)) return null;
  return aleatorio() < inimigo.chanceDeDrop ? inimigo.drop : null;
}

/** Moedas por vitória. Chefes da torre clássica dão 22; nas torres longas o valor cresce com o andar. */
export function moedasDaVitoria(andar: number, chefe = andar % 5 === 0): number {
  if (andar <= 20) return chefe ? 22 : 9 + andar;
  return chefe ? 22 + Math.round((andar - 20) * 0.9) : 9 + andar;
}

export function xpDaVitoria(chefe: boolean, xpPorVitoria: readonly [number, number] = [2, 3]): number {
  return chefe ? xpPorVitoria[1] : xpPorVitoria[0];
}

export const MOEDAS_DO_EVENTO = 18;
export const MOEDAS_DO_DESCANSO = 8;
export const MAESTRIA_DO_TREINO = 4;
