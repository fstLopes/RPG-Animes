// Torre clássica: 20 andares de cada anime com torre própria, na ordem das torres.
// Cada anime ocupa quatro regiões de 5 andares (quatro inimigos e um chefe).
// Uma região é um arco da torre daquele anime (os três últimos comuns, o subchefe
// e o chefe do arco) ou uma das quatro regiões da jornada original de 20 andares
// (East Blue, País das Ondas, Castelo Infinito e Arena do Ki), que continuam aqui
// com os mesmos inimigos, drops exclusivos e treinos.
import type { IdDaTorre } from "../../dominio/tipos.ts";

export type RegiaoDaClassica =
  /** Índice do arco na torre do anime (0 a 4). */
  | { arco: number }
  /** Índice da região da jornada original (0 a 3), em src/dados/andares.ts. */
  | { original: number };

export interface SecaoDaClassica {
  torre: Exclude<IdDaTorre, "classica">;
  regioes: readonly [RegiaoDaClassica, RegiaoDaClassica, RegiaoDaClassica, RegiaoDaClassica];
}

export const ANDARES_POR_ANIME_NA_CLASSICA = 20;

export const secoesDaClassica: readonly SecaoDaClassica[] = [
  // East Blue original, Alabasta, Marineford e Wano.
  { torre: "one-piece", regioes: [{ original: 0 }, { arco: 1 }, { arco: 3 }, { arco: 4 }] },
  // País das Ondas original, Exame Chūnin, Akatsuki e Quarta Guerra.
  { torre: "naruto", regioes: [{ original: 1 }, { arco: 1 }, { arco: 3 }, { arco: 4 }] },
  // Monte Fujikasane, Monte Natagumo, Trem Infinito e o Castelo Infinito original.
  { torre: "demon-slayer", regioes: [{ arco: 0 }, { arco: 1 }, { arco: 2 }, { original: 2 }] },
  // Arena do Ki original, Namek, Androides e Cell e Majin Buu.
  { torre: "dragon-ball", regioes: [{ original: 3 }, { arco: 2 }, { arco: 3 }, { arco: 4 }] },
  // Ventre Amaldiçoado, Inventário Oculto, Shibuya e Jogo do Abate.
  { torre: "jujutsu-kaisen", regioes: [{ arco: 0 }, { arco: 2 }, { arco: 3 }, { arco: 4 }] },
  // Soul Society, Hueco Mundo, Karakura Falsa e Guerra Sangrenta.
  { torre: "bleach", regioes: [{ arco: 1 }, { arco: 2 }, { arco: 3 }, { arco: 4 }] },
  // Exame Hunter, Arena Celestial, Yorknew e Formigas Quimera.
  { torre: "hunter-x-hunter", regioes: [{ arco: 0 }, { arco: 1 }, { arco: 2 }, { arco: 4 }] },
  // Trost, Floresta Gigante, Retomada de Shiganshina e o Estrondo.
  { torre: "attack-on-titan", regioes: [{ arco: 0 }, { arco: 1 }, { arco: 3 }, { arco: 4 }] },
];
