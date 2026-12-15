// Arsenal das torres de anime: junta os itens de cada obra num só conjunto.
// Esses itens só aparecem nas torres de anime (a torre clássica mantém o catálogo original).
import { arsenalAttackOnTitan } from "./attack-on-titan.ts";
import { arsenalBleach } from "./bleach.ts";
import { arsenalDemonSlayer } from "./demon-slayer.ts";
import { montarArsenal, type ArsenalMontado } from "./definicao.ts";
import { arsenalDragonBall } from "./dragon-ball.ts";
import { arsenalHunterXHunter } from "./hunter-x-hunter.ts";
import { arsenalJujutsuKaisen } from "./jujutsu-kaisen.ts";
import { arsenalNaruto } from "./naruto.ts";
import { arsenalOnePiece } from "./one-piece.ts";
import { itensDosOutrosAnimes as definicoesDosOutros } from "../outros-animes.ts";

const partes: ArsenalMontado[] = [
  montarArsenal("One Piece", arsenalOnePiece),
  montarArsenal("Naruto", arsenalNaruto),
  montarArsenal("Demon Slayer", arsenalDemonSlayer),
  montarArsenal("Dragon Ball", arsenalDragonBall),
  montarArsenal("Jujutsu Kaisen", arsenalJujutsuKaisen),
  montarArsenal("Bleach", arsenalBleach),
  montarArsenal("Hunter × Hunter", arsenalHunterXHunter),
  montarArsenal("Attack on Titan", arsenalAttackOnTitan),
];

// Os itens dos outros animes usam o mesmo formato, mas aparecem em todas as torres
// (não entram em itensSoDasTorres). Ícones, animações e formas ficam nos mesmos mapas.
const partesDosOutros: ArsenalMontado[] = Object.entries(definicoesDosOutros).map(([obra, definicoes]) => montarArsenal(obra, definicoes));
const todas = [...partes, ...partesDosOutros];

export const itensDoArsenal = partes.flatMap((p) => p.itens);
export const itensDosOutrosAnimes = partesDosOutros.flatMap((p) => p.itens);
export const iconesDoArsenal = new Map(todas.flatMap((p) => [...p.icones]));
export const exclusivosDoArsenal: ReadonlySet<string> = new Set(partes.flatMap((p) => [...p.exclusivos]));
export const acoesDoArsenal = new Map(todas.flatMap((p) => [...p.acoes]));
export const formasDoArsenal = new Map(todas.flatMap((p) => [...p.formas]));
export const itensSoDasTorres: ReadonlySet<string> = new Set(itensDoArsenal.map((i) => i.chave));
