// Serviços dos NPCs da vila, pagos com moedas: loja (comprar e vender), treinador
// (maestria e melhoria de itens) e curandeira (redistribuir os pontos de atributo).
// Puro, como progresso.ts: a sala confere se o herói está ao lado do NPC.
import type { ItemAVenda, ServicoDoNpc, TelaDeServico } from "../../compartilhado/protocolo.ts";
import { catalogo } from "../../nucleo/dados/catalogo.ts";
import type { Aleatorio } from "../../nucleo/dominio/tipos.ts";
import { estaEquipado, itemPorId, maestria, precoNaLoja } from "../../nucleo/motor/consultas.ts";
import { adicionarItem, removerItem } from "../../nucleo/motor/inventario.ts";
import { ganhoDoAtributo, podeMelhorar, podeTreinar } from "../../nucleo/motor/progressao.ts";
import { MAESTRIA_DO_TREINO, sortearOferta } from "../../nucleo/motor/recompensas.ts";
import { emLuta, equiparSeCouber, itemVisivel, type Progresso } from "./progresso.ts";

export const TAMANHO_DO_ESTOQUE = 6;
export const PRECO_DA_REDISTRIBUICAO = 20;

/** Venda devolve um terço do preço da loja (mínimo 3). */
export function precoDeVenda(chave: string): number {
  return Math.max(3, Math.floor(precoNaLoja(chave) / 3));
}

export function precoDoTreino(nivelDeMaestria: number): number {
  return 10 + nivelDeMaestria * 10;
}

export function precoDaMelhoria(melhoria: number): number {
  return 25 * (melhoria + 1);
}

/** Estoque atual; sorteia um novo (itens que o herói ainda não tem) quando acabou. */
export function estoque(p: Progresso, aleatorio: Aleatorio): string[] {
  if (p.loja?.length) return p.loja;
  const e = p.estado;
  const andar = Math.max(1, Math.min(50, e.nivel * 2));
  const itens = new Set<string>();
  for (let i = 0; i < 4 && itens.size < TAMANHO_DO_ESTOQUE; i++) {
    for (const chave of sortearOferta(e, andar, aleatorio)) if (itens.size < TAMANHO_DO_ESTOQUE) itens.add(chave);
  }
  p.loja = [...itens];
  return p.loja;
}

export function telaDoServico(p: Progresso, npc: ServicoDoNpc, aleatorio: Aleatorio): TelaDeServico {
  const e = p.estado;
  if (npc === "loja") {
    const aVenda: ItemAVenda[] = estoque(p, aleatorio).flatMap((chave) => {
      const v = itemVisivel(chave);
      return v ? [{ ...v, preco: precoNaLoja(chave) }] : [];
    });
    const vendaveis = e.itens.filter((i) => !estaEquipado(e, i)).map((i) => ({ id: i.id, preco: precoDeVenda(i.chave) }));
    return { npc, aVenda, vendaveis, treinos: [], precoDaRedistribuicao: PRECO_DA_REDISTRIBUICAO };
  }
  if (npc === "treino") {
    const treinos = e.itens.flatMap((i) => {
      const t = podeTreinar(i) ? precoDoTreino(maestria(i)) : null;
      const m = podeMelhorar(i) ? precoDaMelhoria(i.melhoria) : null;
      return t === null && m === null ? [] : [{ id: i.id, treino: t, melhoria: m }];
    });
    return { npc, aVenda: [], vendaveis: [], treinos, precoDaRedistribuicao: PRECO_DA_REDISTRIBUICAO };
  }
  return { npc, aVenda: [], vendaveis: [], treinos: [], precoDaRedistribuicao: PRECO_DA_REDISTRIBUICAO };
}

/** O que aconteceu (ok) ou por que não deu. */
export interface Resposta {
  ok: boolean;
  texto: string;
}

function pagar(p: Progresso, preco: number): boolean {
  if (p.estado.moedas < preco) return false;
  p.estado.moedas -= preco;
  return true;
}

export function comprar(p: Progresso, chave: string): Resposta {
  if (emLuta(p)) return { ok: false, texto: "Agora não dá." };
  if (!p.loja?.includes(chave)) return { ok: false, texto: "Esse item não está mais à venda." };
  const preco = precoNaLoja(chave);
  if (p.estado.moedas < preco) return { ok: false, texto: `Faltam ${preco - p.estado.moedas} moedas.` };
  if (!adicionarItem(p.estado, chave)) return { ok: false, texto: "Você já tem esse item." };
  pagar(p, preco);
  p.loja = p.loja.filter((c) => c !== chave);
  equiparSeCouber(p.estado, chave);
  return { ok: true, texto: `Você comprou ${catalogo[chave]?.nome ?? chave}.` };
}

export function vender(p: Progresso, id: number): Resposta {
  const e = p.estado;
  if (emLuta(p)) return { ok: false, texto: "Agora não dá." };
  const item = itemPorId(e, id);
  if (!item) return { ok: false, texto: "Esse item não está na mochila." };
  if (estaEquipado(e, item)) return { ok: false, texto: "Retire o item antes de vender." };
  const preco = precoDeVenda(item.chave);
  removerItem(e, id);
  e.moedas += preco;
  return { ok: true, texto: `Vendido por ${preco} moedas.` };
}

export function treinar(p: Progresso, id: number): Resposta {
  if (emLuta(p)) return { ok: false, texto: "Agora não dá." };
  const item = itemPorId(p.estado, id);
  if (!item || !podeTreinar(item)) return { ok: false, texto: "Esse item não treina maestria." };
  const preco = precoDoTreino(maestria(item));
  if (!pagar(p, preco)) return { ok: false, texto: `O treino custa ${preco} moedas.` };
  item.xp = Math.min(15, item.xp + MAESTRIA_DO_TREINO);
  return { ok: true, texto: `${catalogo[item.chave]?.nome ?? "Item"} treinou: maestria ${maestria(item)}.` };
}

export function melhorar(p: Progresso, id: number): Resposta {
  if (emLuta(p)) return { ok: false, texto: "Agora não dá." };
  const item = itemPorId(p.estado, id);
  if (!item || !podeMelhorar(item)) return { ok: false, texto: "Esse item não pode ser melhorado." };
  const preco = precoDaMelhoria(item.melhoria);
  if (!pagar(p, preco)) return { ok: false, texto: `A melhoria custa ${preco} moedas.` };
  item.melhoria += 1;
  return { ok: true, texto: `${catalogo[item.chave]?.nome ?? "Item"} agora é +${item.melhoria}.` };
}

/** Devolve todos os pontos gastos em atributos para distribuir de novo. */
export function redistribuir(p: Progresso): Resposta {
  const e = p.estado;
  if (emLuta(p)) return { ok: false, texto: "Agora não dá." };
  const gastos = (Object.keys(e.bonus) as (keyof typeof e.bonus)[]).reduce(
    (soma, a) => soma + Math.round(e.bonus[a] / ganhoDoAtributo(a)),
    0,
  );
  if (gastos === 0) return { ok: false, texto: "Você ainda não gastou nenhum ponto." };
  if (!pagar(p, PRECO_DA_REDISTRIBUICAO)) return { ok: false, texto: `Custa ${PRECO_DA_REDISTRIBUICAO} moedas.` };
  for (const a of Object.keys(e.bonus) as (keyof typeof e.bonus)[]) e.bonus[a] = 0;
  e.pontos += gastos;
  return { ok: true, texto: `${gastos} ${gastos === 1 ? "ponto voltou" : "pontos voltaram"} para distribuir.` };
}
