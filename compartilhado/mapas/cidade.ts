// Vila do Início: o primeiro mapa compartilhado. Cada caractere é um tile de 32 px.
// A legenda está em compartilhado/mapa.ts. O mesmo desenho é usado pelo jogo (para
// desenhar e prever o movimento) e pelo servidor (para validar cada passo).
import { lerMapa, type Mapa, type Npc } from "../mapa.ts";

const npcs: Npc[] = [
  {
    id: "lojista",
    nome: "Lojista",
    sprite: "lojista",
    x: 11,
    y: 13,
    direcao: "baixo",
    falas: [
      "Bem-vindo à Vila do Início! Eu cuido da loja.",
      "Meu estoque vem da Torre do Eclipse e ainda está a caminho. Volte em breve!",
    ],
  },
  {
    id: "curandeiro",
    nome: "Curandeira",
    sprite: "curandeiro",
    x: 21,
    y: 13,
    direcao: "baixo",
    falas: [
      "Ferido? Comigo você recupera vida e energia.",
      "Quando os monstros chegarem perto da vila, é só me procurar.",
    ],
  },
  {
    id: "treinador",
    nome: "Treinador",
    sprite: "treinador",
    x: 16,
    y: 17,
    direcao: "cima",
    falas: [
      "Quer ficar mais forte? Eu treino a maestria das suas armas e poderes.",
      "Os treinos começam quando os primeiros inimigos aparecerem. Prepare-se!",
    ],
  },
];

export const cidade: Mapa = lerMapa("cidade", "Vila do Início", [
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TT..F.....T.......,,.........~~~....F.TT",
  "T..RRRR...........,,.........~~~.......T",
  "T..RRRR....RRRRR..,,...RRRR..~~~.RRRR..T",
  "T..HHDH....RRRRR..,,...RRRR..~~~.RRRR..T",
  "T....,.....HHDHH..,,...HHDH..~~~.HHDH..T",
  "T....,.......,....,,.....,...~~~...,...T",
  "T....,,,,,,,,,,,,,,,,,,,,,,,,===,,,,...T",
  "T.................,,.........~~~.......T",
  "T..F....T.........,,.........~~~...T...T",
  "T.......PPPPPPPPPPPPPPPPPP...~~~.......T",
  "T.......PFFPPPPPPPPPPPPFFP....~~~......T",
  "T.......PFPPPPPPPPPPPPPPFP....~~~..F...T",
  "T.,,,,,,PPPPPPPOOOPPPPPPPP,,,,===,,,,,,T",
  "T.......PPPPPPPOOOPPPPPPPP....~~~......T",
  "T.......PFPPPPPP@PPPPPPPFP....~~~......T",
  "T.......PFFPPPPPPPPPPPPFFP.....~~~.....T",
  "T.......PPPPPPPPPPPPPPPPPP.....~~~.....T",
  "T..T..............,,............~~~....T",
  "T.................,,....T.......~~~....T",
  "T..RRRRR....RRRR..,,..RRRRR.....~~~....T",
  "T..RRRRR....RRRR..,,..RRRRR.....~~~.T..T",
  "T..HHDHH....HDHH..,,..HHHDH.....~~~....T",
  "T....,.......,....,,.....,......~~~....T",
  "T....,,,,,,,,,,,,,,,,,,,,,......~~~....T",
  "T..F..............,,.....F......~~~..F.T",
  "TT................,,............~~~...TT",
  "TTTTTTTTTTTTTTTTTT,,TTTTTTTTTTTTTTTTTTTT",
  "TaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaT",
  "TTaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaTT",
  "mmmaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaammm",
  "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
  "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
], {
  npcs,
  portais: [{ x: 19, y: 30, destino: { mapa: "east-blue", x: 18, y: 25, direcao: "cima" } }],
});
