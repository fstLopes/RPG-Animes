// Vila do Início: o primeiro mapa compartilhado. Cada caractere é um tile de 32 px.
// A legenda está em compartilhado/mapa.ts. O mesmo desenho é usado pelo jogo (para
// desenhar e prever o movimento) e pelo servidor (para validar cada passo).
import { lerMapa, type Mapa } from "../mapa.ts";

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
]);
