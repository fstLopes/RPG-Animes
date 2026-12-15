// Monta estados de teste sem precisar jogar até lá.
import type { EstadoDaPartida, SlotEquipavel } from "../../nucleo/dominio/tipos.ts";
import { aleatorioFixo } from "../../nucleo/motor/aleatorio.ts";
import { adicionarItem } from "../../nucleo/motor/inventario.ts";
import { entrarNaSala, estadoInicial } from "../../nucleo/motor/jornada.ts";

export interface ItemDoCenario {
  chave: string;
  xp?: number;
  melhoria?: number;
  equipar?: boolean;
}

export interface Cenario {
  /**
   * Andar da jornada original (1 a 20). A Torre clássica de 160 andares mantém as quatro
   * regiões originais (East Blue 1–5, País das Ondas 21–25, Castelo Infinito 56–60 e
   * Arena do Ki 61–65), então o cenário cai no mesmo inimigo (Buggy, Zabuza, Kokushibo…).
   */
  andar?: number;
  nivel?: number;
  itens?: ItemDoCenario[];
  bonus?: Partial<EstadoDaPartida["bonus"]>;
  /** Sem combate: deixa o estado na tela de rota. */
  foraDeCombate?: boolean;
}

export function cenario(c: Cenario = {}): EstadoDaPartida {
  const estado = estadoInicial();
  estado.andar = andarNaClassica(c.andar ?? 1);
  estado.nivel = c.nivel ?? 1;
  Object.assign(estado.bonus, c.bonus ?? {});
  for (const definido of c.itens ?? []) {
    const item = adicionarItem(estado, definido.chave);
    if (!item) throw new Error("item repetido no cenário: " + definido.chave);
    item.xp = definido.xp ?? 0;
    item.melhoria = definido.melhoria ?? 0;
    if (definido.equipar !== false && item.slot !== "consumivel") {
      const slot: SlotEquipavel = item.slot;
      estado.equipados[slot] = slot === "passiva" || slot === "poder" ? [...(estado.equipados[slot] ?? []), item.id] : [item.id];
    }
  }
  if (c.foraDeCombate) {
    estado.tela = "rota";
  } else {
    entrarNaSala(estado, "combate", aleatorioFixo([0.5]));
  }
  return estado;
}

/** Andar da jornada original → andar com o mesmo inimigo na Torre clássica atual. */
export function andarNaClassica(andarOriginal: number): number {
  const deslocamento = [0, 15, 45, 45][Math.floor((andarOriginal - 1) / 5)] ?? 0;
  return andarOriginal + deslocamento;
}

export function idDoItem(estado: EstadoDaPartida, chave: string): number {
  const item = estado.itens.find((i) => i.chave === chave);
  if (!item) throw new Error("item ausente: " + chave);
  return item.id;
}
