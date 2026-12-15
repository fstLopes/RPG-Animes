// Inimigos que andam pelos mapas. O jogo usa nome e sprite; o servidor usa o resto
// (andar da torre que dá força, XP, moedas e recompensas; mecânica da luta).
// As artes do East Blue são personagens originais enviados pelo dono do jogo
// (docs/arte-east-blue.md): cada um usa a força de um andar da Torre de One Piece.
import type { IdDaTorre, Mecanica } from "../nucleo/dominio/tipos.ts";

export interface TipoDeInimigo {
  nome: string;
  /** Folha em public/arte/inimigos/<sprite>.png (16 quadros; chefes com quadros de 64 px). */
  sprite: string;
  chefe: boolean;
  torre: IdDaTorre;
  /** Andar da torre que define vida, ataque, XP, moedas e recompensas. */
  andar: number;
  /** Item exclusivo que pode cair (vazio = nenhum). */
  drop: string;
  chanceDeDrop: number;
  /** Fica parado em casa (chefes) ou anda pela área. */
  parado: boolean;
  mecanica?: Mecanica;
  /** Frase ao começar a luta. */
  grito: string;
}

export const TIPOS_DE_INIMIGO: Record<string, TipoDeInimigo> = {
  "pirata-do-recife": {
    nome: "Pirata do Recife",
    sprite: "one-piece/east-blue/lacaio-1",
    chefe: false,
    torre: "one-piece",
    andar: 1,
    drop: "",
    chanceDeDrop: 0,
    parado: false,
    grito: "Esse tesouro é meu!",
  },
  "marujo-saqueador": {
    nome: "Marujo Saqueador",
    sprite: "one-piece/east-blue/lacaio-2",
    chefe: false,
    torre: "one-piece",
    andar: 2,
    drop: "",
    chanceDeDrop: 0,
    parado: false,
    grito: "Mãos ao alto, marinheiro de primeira viagem!",
  },
  coral: {
    nome: "Coral",
    sprite: "one-piece/coral",
    chefe: false,
    torre: "one-piece",
    andar: 1,
    drop: "op_tangerina",
    chanceDeDrop: 0.35,
    parado: false,
    grito: "Ninguém passa pela minha praia!",
  },
  bruma: {
    nome: "Bruma",
    sprite: "one-piece/bruma",
    chefe: false,
    torre: "one-piece",
    andar: 2,
    drop: "op_jitte",
    chanceDeDrop: 0.35,
    parado: false,
    grito: "A neblina esconde quem eu quiser.",
  },
  agulha: {
    nome: "Agulha",
    sprite: "one-piece/agulha",
    chefe: false,
    torre: "one-piece",
    andar: 3,
    drop: "buggy",
    chanceDeDrop: 0.35,
    parado: false,
    mecanica: {
      tipo: "esquiva",
      tiposQueFalham: ["corte"],
      aviso: "Agulha vai se encolher no casco. Cortes falham neste turno.",
      mensagem: "Agulha se encolheu e o corte passou por cima.",
    },
    grito: "Vou te costurar no mastro!",
  },
  lastro: {
    nome: "Lastro",
    sprite: "one-piece/lastro",
    chefe: false,
    torre: "one-piece",
    andar: 4,
    drop: "op_bermuda",
    chanceDeDrop: 0.35,
    parado: false,
    grito: "Sou pesado demais para você.",
  },
  "oraculo-das-mares": {
    nome: "Oráculo das Marés",
    sprite: "one-piece/oraculo-das-mares",
    chefe: true,
    torre: "one-piece",
    andar: 5,
    drop: "op_garras_kuro",
    chanceDeDrop: 0.5,
    parado: true,
    mecanica: {
      tipo: "esquiva",
      tiposQueFalham: ["projetil"],
      aviso: "O Oráculo lê a maré. Projéteis falham neste turno.",
      mensagem: "O Oráculo previu o tiro e saiu da frente.",
    },
    grito: "A maré já me contou como esta luta termina.",
  },
  "rei-caranguejo": {
    nome: "Rei Caranguejo",
    sprite: "one-piece/rei-caranguejo",
    chefe: true,
    torre: "one-piece",
    andar: 10,
    drop: "op_kiribachi",
    chanceDeDrop: 1,
    parado: true,
    mecanica: { tipo: "tecnica", nome: "Pinça Esmagadora", animacao: "inimigo:one-piece:10" },
    grito: "Quem ousa entrar no meu forte?",
  },
};

export function tipoDeInimigo(tipo: string): TipoDeInimigo | null {
  return TIPOS_DE_INIMIGO[tipo] ?? null;
}
