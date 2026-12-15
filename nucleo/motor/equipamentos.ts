// Equipar, retirar e montar a melhor build automaticamente.
import type { EstadoDaPartida, ItemDoInventario, SlotEquipavel } from "../dominio/tipos.ts";
import { regras } from "./regras.ts";
import {
  LIMITE_DE_PASSIVAS,
  espacosDoSlot,
  SLOTS_DE_ARMADURA,
  atributos,
  dadosDoItem,
  efeitos,
  equipadosNoSlot,
  formasDoItem,
  itemPorId,
  maestria,
  danoDaMelhoria,
  energiaDoGolpe,
} from "./consultas.ts";
import { anotar } from "./registro.ts";

/** Equipa ou retira. Passivas e poderes têm 3 espaços; os outros slots, 1. Não funciona em combate. */
export function alternarEquipamento(estado: EstadoDaPartida, itemId: number): boolean {
  const item = itemPorId(estado, itemId);
  if (!item || item.slot === "consumivel" || estado.tela === "combate") return false;
  const slot: SlotEquipavel = item.slot;
  const atuais = estado.equipados[slot] ?? [];
  const espacos = espacosDoSlot(slot);
  if (atuais.includes(itemId)) {
    estado.equipados[slot] = atuais.filter((id) => id !== itemId);
  } else if (espacos > 1) {
    if (atuais.length >= espacos) {
      anotar(estado, `Retire ${slot === "poder" ? "um poder" : "uma passiva"} para liberar um dos ${espacos} espaços.`);
      return false;
    }
    estado.equipados[slot] = [...atuais, itemId];
  } else {
    estado.equipados[slot] = [itemId];
  }
  return true;
}

function valorDaForma(estado: EstadoDaPartida, item: ItemDoInventario, energia = atributos(estado).energia): number {
  const valores = formasDoItem(item)
    .filter((f) => maestria(item) >= f.maestriaMinima && estado.nivel >= f.nivelMinimo && energia >= f.custo)
    .map((f) => f.atk + f.def * 0.9 - f.custo * 0.2);
  return Math.max(0, ...valores);
}

/** Valor das melhores transformações do conjunto (1 nas regras originais, até 2 nas atuais). */
function valorDasFormas(conjunto: ItemDoInventario[], valorDaFormaDe: (item: ItemDoInventario) => number): number {
  const valores = conjunto.map(valorDaFormaDe).sort((a, b) => b - a);
  if (regras().formasSimultaneas <= 1) return Math.max(0, ...valores);
  return valores.slice(0, regras().formasSimultaneas).reduce((a, b) => a + b, 0);
}

/** Pontuação heurística de um item para a build equilibrada (mesmos pesos do original). */
export function valorDoEquipamento(item: ItemDoInventario): number {
  const e = efeitos(item);
  const nivel = maestria(item);
  const bonus = (base: number) => 2 * nivel + danoDaMelhoria(item, base);
  const ataque = e.golpe ? e.golpe.dano + bonus(e.golpe.dano) + (energiaDoGolpe(item) - 2) * 0.65 : 0;
  const habilidade =
    e.habilidade && (item.slot === "poder" || nivel >= 2) ? e.habilidade.dano + bonus(e.habilidade.dano) - e.habilidade.custo * 0.65 : 0;
  return (
    Math.max(ataque, habilidade) +
    (e.atk ?? 0) +
    (e.def ?? 0) * 1.25 +
    (e.res ?? 0) * 0.22 +
    ((SLOTS_DE_ARMADURA as readonly string[]).includes(item.slot) ? item.melhoria * 2.5 : 0) +
    (e.barreira ? (e.barreira + nivel * 2) * 0.45 : 0) +
    (e.guarda ?? 0) * 0.4 +
    (e.contra ?? 0) * 0.4 +
    (e.sequencia ? 3 : 0) +
    (e.previsao ? 4 : 0) +
    (regras().criticoEEsquiva ? (e.critico ?? 0) * 0.45 + (e.esquiva ?? 0) * 0.5 + (e.regeneracao ?? 0) * 1.2 : 0) +
    (e.especial && nivel >= 2 ? 5 : 0)
  );
}

/** Escolhe a melhor peça de cada slot e a melhor combinação de poder com até 3 passivas. */
export function equiparMelhores(estado: EstadoDaPartida): boolean {
  if (estado.tela === "combate") return false;
  const doSlot = (slot: string) => estado.itens.filter((item) => item.slot === slot);
  const equipadoAgora = (item: ItemDoInventario) =>
    item.slot !== "consumivel" && equipadosNoSlot(estado, item.slot).some((outro) => outro.id === item.id);
  const montagem: Partial<Record<SlotEquipavel, number[]>> = {};

  for (const slot of ["cabeca", "tronco", "calca", "pes", "arma"] as const) {
    const opcoes = doSlot(slot).sort(
      (a, b) => valorDoEquipamento(b) - valorDoEquipamento(a) || Number(equipadoAgora(b)) - Number(equipadoAgora(a)),
    );
    const melhor = opcoes[0];
    if (melhor) montagem[slot] = [melhor.id];
  }

  // A energia e o valor de cada item não mudam durante a busca: calcula uma vez só
  // (a busca testa milhares de combinações quando a mochila passa de 100 itens).
  const energia = atributos(estado).energia;
  const formas = new Map<number, number>();
  const valores = new Map<number, number>();
  const formaDe = (item: ItemDoInventario) => {
    let v = formas.get(item.id);
    if (v === undefined) formas.set(item.id, (v = valorDaForma(estado, item, energia)));
    return v;
  };
  const valorDe = (item: ItemDoInventario) => {
    let v = valores.get(item.id);
    if (v === undefined) valores.set(item.id, (v = valorDoEquipamento(item)));
    return v;
  };

  let melhorPontuacao = Number.NEGATIVE_INFINITY;
  let melhorDesempate = -1;
  // Regras originais: 1 poder, testando cada um. Regras atuais: os melhores poderes
  // preenchem os 3 espaços (cada candidato a "principal" + os 2 melhores restantes).
  const poderes = doSlot("poder").sort((a, b) => valorDe(b) + formaDe(b) - valorDe(a) - formaDe(a));
  const espacos = regras().espacosDePoder;
  // Jornadas longas (a Torre clássica tem 160 andares) juntam dezenas de poderes: só os
  // 9 melhores disputam o espaço principal, como as passivas abaixo.
  const principais = poderes.slice(0, 9);
  const gruposDePoder: ItemDoInventario[][] =
    espacos <= 1 ? [[], ...doSlot("poder").map((p) => [p])] : [[], ...principais.map((p) => [p, ...poderes.filter((o) => o !== p).slice(0, espacos - 1)])];
  const limiteDePassivas = espacosDoSlot("passiva");
  for (const grupo of gruposDePoder) {
    let candidatas = doSlot("passiva").filter((p) => {
      const exige = efeitos(p).exige;
      return !exige || grupo.some((poder) => poder.chave === exige);
    });
    // Com mais de 3 espaços, testar todas as combinações fica caro: só as 9 melhores entram.
    if (limiteDePassivas > LIMITE_DE_PASSIVAS && candidatas.length > 9)
      candidatas = [...candidatas]
        .sort((a, b) => valorDe(b) + formaDe(b) - valorDe(a) - formaDe(a))
        .slice(0, 9);
    const comparar = (selecionadas: ItemDoInventario[], inicio: number): void => {
      const conjunto = [...grupo, ...selecionadas];
      const pontuacao =
        conjunto.reduce((soma, i) => soma + valorDe(i), 0) + valorDasFormas(conjunto, formaDe);
      const desempate = conjunto.filter(equipadoAgora).length + conjunto.length * 0.01;
      if (pontuacao > melhorPontuacao || (pontuacao === melhorPontuacao && desempate > melhorDesempate)) {
        melhorPontuacao = pontuacao;
        melhorDesempate = desempate;
        montagem.poder = grupo.map((p) => p.id);
        montagem.passiva = selecionadas.map((i) => i.id);
      }
      if (selecionadas.length < limiteDePassivas) {
        for (let i = inicio; i < candidatas.length; i++) {
          const candidata = candidatas[i];
          if (candidata) comparar([...selecionadas, candidata], i + 1);
        }
      }
    };
    comparar([], 0);
  }

  estado.equipados = montagem;
  anotar(estado, "Melhores equipamentos aplicados para uma build equilibrada.");
  return true;
}

export function nomeDoItem(item: ItemDoInventario): string {
  return dadosDoItem(item).nome;
}
