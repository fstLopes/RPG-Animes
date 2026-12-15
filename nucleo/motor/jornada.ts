// Fluxo da jornada: salas, rotas, eventos, loja, descanso e o despachante de comandos.
import { catalogo } from "../dados/catalogo.ts";
import { andarDaTorre, inimigoDaPartida, rotasDaPartida, torreDe } from "../dados/torres.ts";
import type { Aleatorio, Comando, EstadoDaPartida, EventoDoTurno, IdDaTorre, ResultadoDoTurno, TipoDeSala } from "../dominio/tipos.ts";
import { aplicarTurno } from "./combate.ts";
import { atributos, dadosDoItem, itemPorId, precoNaLoja } from "./consultas.ts";
import { alternarEquipamento, equiparMelhores } from "./equipamentos.ts";
import { adicionarItem } from "./inventario.ts";
import { distribuirPonto, podeMelhorar, podeTreinar } from "./progressao.ts";
import { MAESTRIA_DO_TREINO, MOEDAS_DO_DESCANSO, MOEDAS_DO_EVENTO, sortearOferta } from "./recompensas.ts";
import { anotar } from "./registro.ts";

export function estadoInicial(torre: IdDaTorre = "classica"): EstadoDaPartida {
  return {
    torre,
    tela: "titulo",
    andar: 1,
    nivel: 1,
    xp: 0,
    moedas: 0,
    proximoId: 1,
    itens: [],
    historico: [],
    equipados: {},
    pontos: 0,
    bonus: { atk: 0, def: 0, res: 0 },
    registro: [],
    ultimoDerrotado: null,
    obtidos: [],
    colecao: [],
    sala: {},
    batalha: null,
  };
}

/** Entra numa sala do andar atual. Combates restauram vida e energia (modo Normal). */
export function entrarNaSala(estado: EstadoDaPartida, tipo: TipoDeSala, aleatorio: Aleatorio): void {
  estado.historico.push({ andar: estado.andar, tipo });
  estado.tela = tipo === "chefe" ? "combate" : tipo;
  estado.sala = {};
  if (estado.tela === "combate") {
    const s = atributos(estado);
    estado.batalha = {
      pv: s.pv,
      energia: s.energia,
      pvInimigo: inimigoDaPartida(estado).pv,
      turno: 1,
      pratica: {},
      primeiroGolpe: true,
      defendeuAntes: false,
      combo: 0,
      formas: [],
      formasUsadas: [],
      especiaisUsados: [],
      veu: null,
    };
    anotar(estado, "Andar " + estado.andar + " · " + inimigoDaPartida(estado).nome);
  }
  if (tipo === "loja") estado.sala.itens = sortearOferta(estado, estado.andar, aleatorio);
  if (tipo === "evento") {
    const itens = sortearOferta(estado, estado.andar, aleatorio);
    // Alguns andares têm um treino: o evento sempre oferece aquele item, se ele ainda não saiu
    // (na torre clássica, a fruta do Leopardo no 2º andar, Respiração da Água e Kamehameha).
    const treino = andarDaTorre(estado).treino;
    if (treino && !estado.obtidos.includes(treino) && !itens.includes(treino)) itens[0] = treino;
    estado.sala.itens = itens;
  }
}

export function novaPartida(aleatorio: Aleatorio, torre: IdDaTorre = "classica"): EstadoDaPartida {
  const estado = estadoInicial(torre);
  estado.tela = "combate";
  entrarNaSala(estado, "combate", aleatorio);
  return estado;
}

function concluirSala(estado: EstadoDaPartida): void {
  estado.tela = estado.andar >= torreDe(estado).total ? "vitoria" : "rota";
}

function pegar(estado: EstadoDaPartida, chave: string): boolean {
  if (!estado.sala.itens?.includes(chave) || !adicionarItem(estado, chave)) return false;
  anotar(estado, (catalogo[chave]?.nome ?? chave) + " foi para a mochila.");
  concluirSala(estado);
  return true;
}

/** Aplica um comando sobre o estado (mutável). Devolve o motivo da recusa, ou null. */
export function aplicarComando(estado: EstadoDaPartida, comando: Comando, aleatorio: Aleatorio, eventos: EventoDoTurno[]): string | null {
  switch (comando.tipo) {
    case "iniciar": {
      // O índice de itens atravessa as jornadas.
      Object.assign(estado, { ...novaPartida(aleatorio, comando.torre ?? "classica"), colecao: estado.colecao });
      return null;
    }
    case "turno":
      return aplicarTurno(estado, comando.acaoId, aleatorio, eventos);
    case "rota": {
      // A Torre clássica cresceu (v1: 10 andares; v2: 20; agora 160): a vitória antiga pode seguir subindo.
      const vitoriaAntiga = estado.tela === "vitoria" && estado.torre === "classica" && estado.andar < torreDe(estado).total;
      if ((!vitoriaAntiga && estado.tela !== "rota") || !rotasDaPartida(estado).includes(comando.destino)) return "Rota indisponível.";
      estado.andar += 1;
      entrarNaSala(estado, comando.destino, aleatorio);
      return null;
    }
    case "pegar":
      if (estado.tela !== "recompensa" && estado.tela !== "evento") return "Não há itens para pegar.";
      return pegar(estado, comando.chave) ? null : "Item indisponível.";
    case "moedasDoEvento":
      if (estado.tela !== "evento") return "Não há evento.";
      estado.moedas += MOEDAS_DO_EVENTO;
      anotar(estado, "Você recebeu " + MOEDAS_DO_EVENTO + " moedas.");
      concluirSala(estado);
      return null;
    case "comprar": {
      const chave = comando.chave;
      if (estado.tela !== "loja" || !estado.sala.itens?.includes(chave)) return "Item fora do estoque.";
      if (estado.moedas < precoNaLoja(chave)) return "Moedas insuficientes.";
      if (!adicionarItem(estado, chave)) return "Item já obtido.";
      estado.moedas -= precoNaLoja(chave);
      estado.sala.itens = estado.sala.itens.filter((outra) => outra !== chave);
      anotar(estado, "Você comprou " + (catalogo[chave]?.nome ?? chave) + ".");
      return null;
    }
    case "continuar":
      if (estado.tela !== "recompensa" || (estado.sala.itens?.length ?? 0) > 0) return "Escolha uma recompensa.";
      concluirSala(estado);
      return null;
    case "sairDaLoja":
      if (estado.tela !== "loja") return "Não há loja.";
      concluirSala(estado);
      return null;
    case "moedasDoDescanso":
      if (estado.tela !== "descanso") return "Não há descanso.";
      estado.moedas += MOEDAS_DO_DESCANSO;
      anotar(estado, "Você recebeu " + MOEDAS_DO_DESCANSO + " moedas no descanso.");
      concluirSala(estado);
      return null;
    case "treinar":
    case "melhorar": {
      if (estado.tela !== "descanso") return "Não há descanso.";
      const item = itemPorId(estado, comando.itemId);
      if (!item) return "Item não encontrado.";
      if (comando.tipo === "treinar") {
        if (!podeTreinar(item)) return "Este item não treina maestria.";
        item.xp = Math.min(15, item.xp + MAESTRIA_DO_TREINO);
        anotar(estado, dadosDoItem(item).nome + " ganhou maestria.");
      } else {
        if (!podeMelhorar(item)) return "Este item não pode ser melhorado.";
        item.melhoria += 1;
        anotar(estado, dadosDoItem(item).nome + " foi melhorado.");
      }
      concluirSala(estado);
      return null;
    }
    case "atributo":
      return distribuirPonto(estado, comando.atributo) ? null : "Sem pontos para distribuir agora.";
    case "equipar":
      return alternarEquipamento(estado, comando.itemId) ? null : "Não foi possível equipar.";
    case "equiparMelhores":
      return equiparMelhores(estado) ? null : "Equipe os itens fora do combate.";
  }
}

/** Versão pura de `aplicarComando`: não altera o estado recebido. */
export function executarComando(estado: EstadoDaPartida, comando: Comando, aleatorio: Aleatorio): ResultadoDoTurno {
  const rascunho = structuredClone(estado);
  const eventos: EventoDoTurno[] = [];
  const motivo = aplicarComando(rascunho, comando, aleatorio, eventos);
  if (motivo) {
    // A recusa de equipar uma 4ª passiva anota uma dica no registro; mantém a dica.
    if (comando.tipo === "equipar" && rascunho.registro[0] !== estado.registro[0])
      return { aceito: false, motivo, estado: rascunho, eventos: [] };
    return { aceito: false, motivo, estado, eventos: [] };
  }
  return { aceito: true, estado: rascunho, eventos };
}
