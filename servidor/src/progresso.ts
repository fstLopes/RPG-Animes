// Ficha do herói no RPG e as lutas contra os inimigos do mapa, usando o motor da
// Torre do Eclipse (nucleo/). Puro: não depende da Cloudflare nem da sala.
//
// A ficha é um EstadoDaPartida da Torre sem jornada: `tela` fica em "rota" fora das
// lutas, "combate" durante e "recompensa" depois de vencer (até escolher o item).
import { tipoDeInimigo, type TipoDeInimigo } from "../../compartilhado/inimigos.ts";
import type {
  AcaoVisivel,
  Atributo,
  EventoVisivel,
  FimDaBatalha,
  ItemNaMochila,
  ItemVisivel,
  QuadroDaBatalha,
  ResumoDoHeroi,
} from "../../compartilhado/protocolo.ts";
import { catalogo } from "../../nucleo/dados/catalogo.ts";
import { andarDaTorre, torreDe } from "../../nucleo/dados/torres.ts";
import type { Aleatorio, EstadoDaPartida, EventoDoTurno, Inimigo, ItemDoInventario } from "../../nucleo/dominio/tipos.ts";
import { acoesDisponiveis, aplicarTurno, intencao } from "../../nucleo/motor/combate.ts";
import { slotsDeEquipamento } from "../../nucleo/dados/catalogo.ts";
import { atributos, dadosDoItem, espacosDoSlot, estaEquipado, itemPorId, maestria, todosEquipados } from "../../nucleo/motor/consultas.ts";
import { alternarEquipamento, equiparMelhores } from "../../nucleo/motor/equipamentos.ts";
import { aplicarComando, entrarNaSala, estadoInicial } from "../../nucleo/motor/jornada.ts";
import { distribuirPonto } from "../../nucleo/motor/progressao.ts";

export const VERSAO_DO_PROGRESSO = 1;

export interface Progresso {
  versao: number;
  estado: EstadoDaPartida;
  /** Baús abertos e moedas pegas (ids de `Mapa.coletaveis`, prefixados pelo mapa). */
  coletados: string[];
  /** Luta em andamento: com quem, e a mochila de antes (a derrota no RPG não apaga itens). */
  luta: { inimigoId: string; tipo: string; reserva: Pick<EstadoDaPartida, "itens" | "equipados" | "pontos"> } | null;
  /** Estoque do lojista da vila (renova depois de cada vitória). */
  loja?: string[];
}

export function novoProgresso(): Progresso {
  const estado = estadoInicial("one-piece");
  estado.tela = "rota";
  return { versao: VERSAO_DO_PROGRESSO, estado, coletados: [], luta: null };
}

/** Lê a ficha salva. Qualquer coisa estranha vira uma ficha nova (nunca derruba a sala). */
export function lerProgresso(json: string | null): Progresso {
  if (!json) return novoProgresso();
  try {
    const p = JSON.parse(json) as Progresso;
    if (p?.versao !== VERSAO_DO_PROGRESSO || typeof p.estado?.nivel !== "number" || !Array.isArray(p.coletados)) return novoProgresso();
    // Luta que ficou aberta (servidor reiniciou): volta para antes dela.
    if (p.luta || p.estado.tela !== "rota") encerrarLuta(p);
    return p;
  } catch {
    return novoProgresso();
  }
}

export function salvarProgresso(p: Progresso): string {
  return JSON.stringify({ ...p, estado: { ...p.estado, registro: [], historico: [] } });
}

export function emLuta(p: Progresso): boolean {
  return p.luta !== null || p.estado.tela !== "rota";
}

export function itemVisivel(chave: string): ItemVisivel | null {
  const item = catalogo[chave];
  if (!item) return null;
  return { chave, nome: item.nome, raridade: item.raridade, slot: item.slot, descricao: item.descricao };
}

export function resumoDoHeroi(p: Progresso): ResumoDoHeroi {
  const e = p.estado;
  const torre = torreDe(e);
  const a = atributos(e);
  return {
    nivel: e.nivel,
    xp: e.xp,
    xpParaSubir: e.nivel >= torre.nivelMaximo ? 0 : torre.xpParaSubir(e.nivel),
    moedas: e.moedas,
    pontos: e.pontos,
    pv: a.pv,
    energia: a.energia,
    atk: a.atk,
    def: a.def,
    res: a.res,
    equipados: todosEquipados(e).flatMap((i: ItemDoInventario) => itemVisivel(dadosDoItem(i).chave) ?? []),
    mochila: e.itens.flatMap((i) => itemNaMochila(e, i) ?? []),
    espacos: Object.fromEntries(slotsDeEquipamento.map((s) => [s, espacosDoSlot(s)])),
  };
}

function itemNaMochila(e: EstadoDaPartida, item: ItemDoInventario): ItemNaMochila | null {
  const visivel = itemVisivel(item.chave);
  if (!visivel) return null;
  return {
    ...visivel,
    id: item.id,
    obra: catalogo[item.chave]?.obra ?? "",
    equipado: estaEquipado(e, item),
    maestria: maestria(item),
    melhoria: item.melhoria,
  };
}

/** Equipa ou retira um item. Devolve o motivo quando não dá (null = feito). */
export function alternarItem(p: Progresso, id: number): string | null {
  const e = p.estado;
  if (emLuta(p)) return "Não dá para trocar de equipamento no meio da luta.";
  const item = itemPorId(e, id);
  if (!item) return "Esse item não está na mochila.";
  if (item.slot === "consumivel") return "Consumíveis são usados durante a luta.";
  e.registro = [];
  const feito = alternarEquipamento(e, id);
  const motivo = e.registro[0] ?? "Não foi possível equipar.";
  e.registro = [];
  return feito ? null : motivo;
}

/** Monta o melhor conjunto (o mesmo cálculo da Torre). */
export function equiparTudo(p: Progresso): boolean {
  if (emLuta(p)) return false;
  return equiparMelhores(p.estado);
}

/** Item novo entra equipado só se houver espaço livre no slot (não desfaz a escolha do jogador). */
export function equiparSeCouber(e: EstadoDaPartida, chave: string): void {
  const item = [...e.itens].reverse().find((i) => i.chave === chave);
  if (!item || item.slot === "consumivel" || estaEquipado(e, item)) return;
  const atuais = e.equipados[item.slot] ?? [];
  if (atuais.length < espacosDoSlot(item.slot)) e.equipados[item.slot] = [...atuais, item.id];
}

/** O inimigo do mapa com a força do andar da torre dele. */
function inimigoDaLuta(tipo: TipoDeInimigo): Inimigo {
  const doAndar = andarDaTorre({ torre: tipo.torre, andar: tipo.andar }).inimigo;
  return {
    nome: tipo.nome,
    pv: doAndar.pv,
    ataque: doAndar.ataque,
    ataquePesado: doAndar.ataquePesado,
    drop: tipo.drop,
    chanceDeDrop: tipo.chanceDeDrop,
    simbolo: "",
    ...(tipo.mecanica ? { mecanica: tipo.mecanica } : {}),
  };
}

/** Começa a luta. Devolve null se o herói já está lutando ou o tipo não existe. */
export function comecarLuta(p: Progresso, inimigoId: string, tipoId: string, aleatorio: Aleatorio): QuadroDaBatalha | null {
  const tipo = tipoDeInimigo(tipoId);
  if (!tipo || emLuta(p)) return null;
  const e = p.estado;
  p.luta = { inimigoId, tipo: tipoId, reserva: structuredClone({ itens: e.itens, equipados: e.equipados, pontos: e.pontos }) };
  e.torre = tipo.torre;
  e.andar = tipo.andar;
  e.inimigo = inimigoDaLuta(tipo);
  e.registro = [];
  entrarNaSala(e, tipo.chefe ? "chefe" : "combate", aleatorio);
  e.historico = [];
  e.registro = [];
  return quadro(p);
}

export function quadro(p: Progresso): QuadroDaBatalha | null {
  const e = p.estado;
  const b = e.batalha;
  const tipo = p.luta ? tipoDeInimigo(p.luta.tipo) : null;
  if (!b || !p.luta || !tipo || !e.inimigo) return null;
  const a = atributos(e);
  const acoes: AcaoVisivel[] = acoesDisponiveis(e).map((x) => ({
    id: x.id,
    nome: x.nome,
    detalhe: x.detalhe,
    custo: x.custo,
    categoria: x.categoria,
    desativada: x.desativada || b.energia < x.custo,
    ...(x.motivo ? { motivo: x.motivo } : {}),
  }));
  return {
    inimigo: { id: p.luta.inimigoId, tipo: p.luta.tipo, nome: tipo.nome, chefe: tipo.chefe },
    pv: b.pv,
    pvMax: a.pv,
    energia: b.energia,
    energiaMax: a.energia,
    pvInimigo: b.pvInimigo,
    pvInimigoMax: e.inimigo.pv,
    turno: b.turno,
    intencao: intencao(e, b.turno).rotulo,
    acoes,
  };
}

export interface ResultadoDoTurnoNoMapa {
  aceito: boolean;
  motivo?: string;
  eventos: EventoVisivel[];
  quadro: QuadroDaBatalha | null;
  fim: FimDaBatalha | null;
}

export function jogarTurno(p: Progresso, acaoId: string, aleatorio: Aleatorio): ResultadoDoTurnoNoMapa {
  const e = p.estado;
  if (e.tela !== "combate" || !p.luta) return { aceito: false, motivo: "Não há luta.", eventos: [], quadro: null, fim: null };
  const nivelAntes = e.nivel;
  e.registro = [];
  const brutos: EventoDoTurno[] = [];
  const motivo = aplicarTurno(e, acaoId, aleatorio, brutos);
  if (motivo) return { aceito: false, motivo, eventos: [], quadro: quadro(p), fim: null };
  const eventos = traduzir(brutos);
  for (const linha of [...e.registro].reverse()) eventos.push({ t: "texto", texto: linha });
  e.registro = [];

  const vitoria = brutos.find((x) => x.tipo === "vitoria");
  if (vitoria && vitoria.tipo === "vitoria") {
    const fim: FimDaBatalha = {
      resultado: "vitoria",
      xp: vitoria.xp,
      moedas: vitoria.moedas,
      drop: vitoria.drop ? itemVisivel(vitoria.drop) : null,
      ofertas: (e.sala.itens ?? []).flatMap((c) => itemVisivel(c) ?? []),
      subiuDeNivel: e.nivel > nivelAntes,
    };
    if (vitoria.drop) equiparSeCouber(e, vitoria.drop);
    p.luta = null;
    delete p.loja;
    delete e.inimigo;
    if (fim.ofertas.length === 0) e.tela = "rota";
    return { aceito: true, eventos, quadro: null, fim };
  }
  if (brutos.some((x) => x.tipo === "derrota")) {
    encerrarLuta(p);
    return { aceito: true, eventos, quadro: null, fim: { resultado: "derrota", xp: 0, moedas: 0, drop: null, ofertas: [], subiuDeNivel: false } };
  }
  return { aceito: true, eventos, quadro: quadro(p), fim: null };
}

/** Escolhe o item depois da vitória (ou nenhum); ele entra equipado se o slot estiver livre. */
export function escolherRecompensa(p: Progresso, chave: string | null): boolean {
  const e = p.estado;
  if (e.tela !== "recompensa") return false;
  if (chave !== null) {
    if (aplicarComando(e, { tipo: "pegar", chave }, () => 0, []) !== null) return false;
  }
  e.tela = "rota";
  e.sala = {};
  e.registro = [];
  if (chave !== null) equiparSeCouber(e, chave);
  return true;
}

export function distribuir(p: Progresso, atributo: Atributo): boolean {
  if (emLuta(p)) return false;
  return distribuirPonto(p.estado, atributo);
}

/** Desfaz a luta (derrota ou luta interrompida): mochila de antes, fora de combate. */
export function encerrarLuta(p: Progresso): void {
  const e = p.estado;
  if (p.luta) Object.assign(e, structuredClone(p.luta.reserva));
  p.luta = null;
  e.batalha = null;
  e.tela = "rota";
  e.sala = {};
  e.registro = [];
  delete e.inimigo;
}

function traduzir(brutos: EventoDoTurno[]): EventoVisivel[] {
  const saida: EventoVisivel[] = [];
  for (const x of brutos) {
    switch (x.tipo) {
      case "acaoDoJogador":
        saida.push({ t: "golpe", quem: "heroi", nome: x.nome });
        break;
      case "danoNoInimigo":
        saida.push({ t: "dano", em: "inimigo", valor: x.valor, ...(x.critico ? { critico: true } : {}) });
        break;
      case "acaoInimiga":
        saida.push({ t: "golpe", quem: "inimigo", nome: x.intencao });
        break;
      case "danoNoJogador":
        saida.push({
          t: "dano",
          em: "heroi",
          valor: x.valor,
          ...(x.bloqueado ? { bloqueado: true } : {}),
          ...(x.esquivou ? { esquivou: true } : {}),
        });
        break;
      case "cura":
        saida.push({ t: "cura", pv: x.pv, energia: x.energia });
        break;
      default:
        break;
    }
  }
  return saida;
}
