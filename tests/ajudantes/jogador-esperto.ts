// Jogador automático "atento", usado para balancear as torres de 50 andares:
// equipa o melhor, pega o item mais raro, usa formas e especiais na hora certa,
// defende antes de golpes pesados e cura quando a vida está baixa.
import { catalogo } from "../../nucleo/dados/catalogo.ts";
import { rotasDaPartida } from "../../nucleo/dados/torres.ts";
import type { AcaoDeCombate, Aleatorio, Comando, EstadoDaPartida, TipoDeDano } from "../../nucleo/dominio/tipos.ts";
import { acoesDisponiveis, intencao } from "../../nucleo/motor/combate.ts";
import { atributos, itemPorId, precoNaLoja } from "../../nucleo/motor/consultas.ts";
import { podeMelhorar, podeTreinar } from "../../nucleo/motor/progressao.ts";

function raridade(chave: string): number {
  return catalogo[chave]?.raridade ?? 0;
}

function danoDaAcao(estado: EstadoDaPartida, a: AcaoDeCombate): number {
  if (a.id === "soco") return 10;
  const item = a.itemId === null ? undefined : itemPorId(estado, a.itemId);
  const e = item ? catalogo[item.chave]?.efeitos : undefined;
  if (a.categoria === "golpe") return e?.golpe?.dano ?? 0;
  if (a.categoria === "habilidade") return e?.habilidade?.dano ?? 0;
  return 0;
}

export function comandoEsperto(estado: EstadoDaPartida, sorteio: Aleatorio, chanceDeLuta = 0.5): Comando {
  const foraDeCombate = !["combate", "titulo", "derrota", "vitoria"].includes(estado.tela);
  if (foraDeCombate && estado.pontos > 0) {
    const s = atributos(estado);
    return { tipo: "atributo", atributo: s.res < 40 && estado.nivel % 3 === 0 ? "res" : estado.nivel % 2 ? "atk" : "def" };
  }
  switch (estado.tela) {
    case "titulo":
    case "derrota":
    case "vitoria":
      return { tipo: "iniciar", torre: estado.torre };
    case "combate": {
      const b = estado.batalha!;
      const validas = acoesDisponiveis(estado).filter((a) => !a.desativada && b.energia >= a.custo);
      const agora = intencao(estado, b.turno);
      const vidaMax = atributos(estado).pv;
      const cura = validas.find((a) => a.categoria === "consumivel");
      if (cura && b.pv < vidaMax * 0.35) return { tipo: "turno", acaoId: cura.id };
      const forma = validas.filter((a) => a.categoria === "forma").at(-1);
      if (forma) return { tipo: "turno", acaoId: forma.id };
      const especial = validas.find((a) => a.categoria === "especial");
      if (especial && agora.dano > 0 && (agora.tipo === "pesado" || agora.tipo === "emboscada")) return { tipo: "turno", acaoId: especial.id };
      const ataques = validas
        .filter((a) => a.categoria === "golpe" || a.categoria === "habilidade" || a.id === "soco")
        .filter((a) => !(agora.separa && agora.falham?.includes(tipoDaAcao(estado, a))));
      ataques.sort((x, y) => danoDaAcao(estado, y) - danoDaAcao(estado, x));
      if ((agora.tipo === "pesado" || agora.tipo === "emboscada") && b.pv < vidaMax * 0.6 && b.pvInimigo > danoDaAcao(estado, ataques[0]!) + atributos(estado).atk)
        return { tipo: "turno", acaoId: "defender" };
      // Se o inimigo vai escapar de todos os golpes disponíveis, defender recupera energia.
      return { tipo: "turno", acaoId: (ataques[0] ?? { id: "defender" }).id };
    }
    case "recompensa": {
      const itens = [...(estado.sala.itens ?? [])].sort((a, b) => raridade(b) - raridade(a));
      if (itens[0]) return { tipo: "pegar", chave: itens[0] };
      return { tipo: "continuar" };
    }
    case "rota": {
      const opcoes = rotasDaPartida(estado);
      // Parte das vezes luta (XP); no resto escolhe a sala especial.
      if (opcoes.includes("combate") && sorteio() < chanceDeLuta) return { tipo: "rota", destino: "combate" };
      const preferencia = ["descanso", "evento", "loja", "chefe", "combate"] as const;
      return { tipo: "rota", destino: preferencia.find((p) => opcoes.includes(p)) ?? opcoes[0]! };
    }
    case "evento": {
      const itens = [...(estado.sala.itens ?? [])].sort((a, b) => raridade(b) - raridade(a));
      return itens[0] ? { tipo: "pegar", chave: itens[0] } : { tipo: "moedasDoEvento" };
    }
    case "loja": {
      const acessiveis = (estado.sala.itens ?? []).filter((chave) => estado.moedas >= precoNaLoja(chave)).sort((a, b) => raridade(b) - raridade(a));
      return acessiveis[0] ? { tipo: "comprar", chave: acessiveis[0] } : { tipo: "sairDaLoja" };
    }
    case "descanso": {
      const arma = estado.itens.find((i) => i.id === estado.equipados.arma?.[0]);
      const poder = estado.itens.find((i) => i.id === estado.equipados.poder?.[0]);
      const treinavel = [poder, arma].find((i) => i && podeTreinar(i));
      if (treinavel && sorteio() < 0.5) return { tipo: "treinar", itemId: treinavel.id };
      const melhoravel = [arma, ...estado.itens.filter(podeMelhorar)].find((i) => i && podeMelhorar(i));
      return melhoravel ? { tipo: "melhorar", itemId: melhoravel.id } : { tipo: "moedasDoDescanso" };
    }
  }
}

function tipoDaAcao(estado: EstadoDaPartida, a: AcaoDeCombate): TipoDeDano {
  if (a.id === "soco") return "impacto";
  const item = a.itemId === null ? undefined : itemPorId(estado, a.itemId);
  const e = item ? catalogo[item.chave]?.efeitos : undefined;
  return (a.categoria === "golpe" ? e?.golpe?.tipo : e?.habilidade?.tipo) ?? "impacto";
}

