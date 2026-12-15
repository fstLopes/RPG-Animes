// Torre de Hunter × Hunter: do Exame Hunter às Formigas Quimera.
import type { ArcoDeTorre } from "../torres.ts";
import { esquiva, inimigo, regiao, tecnica } from "./construtores.ts";

export const hunterXHunter: ArcoDeTorre[] = [
  {
    regiao: regiao("Exame Hunter", "t-exame", "Pertences de um candidato", "Um candidato desistiu e deixou a mochila no caminho.", "Um examinador vende equipamento antes da próxima fase.", "O dirigível da Associação Hunter voa em silêncio."),
    comuns: [
      inimigo("Macaco Impostor", "猿", "hx_chocorobot", 0.3, "Pântano Numere", "Ele finge ser o examinador para levar os candidatos ao pântano."),
      inimigo("Tonpa", "豚", "hx_suco_tonpa", 0.3, "Túnel do exame", "O veterano oferece um suco muito, muito suspeito."),
      inimigo("Geretta", "弓", "hx_shorts_gon", 0.25, "Ilha Zevil", "O caçador de placas atira dardos com veneno."),
      inimigo("Bodoro", "拳", "hx_bokken", 0.25, "Hotel da fase final", "O velho mestre de artes marciais luta com honra."),
    ],
    subchefe: inimigo("Hanzo", "忍", "hx_terno_leorio", 0.6, "Salão da fase final", "O ninja de Jappon esconde uma lâmina no braço.", tecnica("Lâmina Oculta")),
    chefe: inimigo("Illumi Zoldyck", "針", "hx_agulhas", 1, "Fase final do exame", "O irmão de Killua tira as agulhas do rosto e mostra quem é.", tecnica("Agulhas de Nen")),
    treino: [2, "hx_vara_pesca"],
  },
  {
    regiao: regiao("Arena Celestial", "t-arena", "Vestiário do 200º andar", "Num armário do vestiário, o prêmio de uma luta antiga.", "Um vendedor do saguão troca o prêmio das lutas.", "O quarto do hotel da arena tem vista para a cidade."),
    comuns: [
      inimigo("Lutador do 200º Andar", "闘", "hx_ovo", 0.3, "Ringue do 200º andar", "Quem chega aqui sem Nen não sai inteiro."),
      inimigo("Gido", "独", "hx_botas_gon", 0.25, "Ringue do 200º andar", "Piões de Nen giram em volta do lutador de perna de pau."),
      inimigo("Riehlvelt", "鞭", "hx_oculos_leorio", 0.25, "Ringue do 200º andar", "O chicote elétrico estala ao lado da cadeira de rodas."),
      inimigo("Sadaso", "腕", "hx_zetsu", 0.2, "Corredor do 200º andar", "Um braço invisível de Nen agarra o seu pescoço."),
    ],
    subchefe: inimigo("Kastro", "虎", "hx_doppel", 0.7, "Ringue principal", "Dois Kastros sobem ao ringue. Só um é real.", esquiva("Kastro se esconde atrás do Duplo. Impactos falham neste turno.", "O golpe acertou só o Duplo de Kastro.", "impacto")),
    chefe: inimigo("Hisoka", "奇", "hx_bungee", 1, "Ringue lotado", "O mágico sorri: a sua aura é elástica e grudenta.", tecnica("Bungee Gum")),
    treino: [7, "hx_hatsu"],
  },
  {
    regiao: regiao("Leilão de Yorknew", "t-yorknew", "Cofre do leilão", "No cofre vazio do leilão, um lote que ninguém comprou.", "Um vendedor do mercado de pulgas abre a barraca.", "Um quarto de hotel em Yorknew, cortinas fechadas."),
    comuns: [
      inimigo("Nobunaga", "侍", "hx_katana_nobunaga", 0.25, "Esconderijo da Trupe", "O samurai da Trupe Fantasma corta tudo que entra no círculo."),
      inimigo("Phinks", "腕", "hx_ken", 0.2, "Prédio abandonado", "Cada volta no braço deixa o soco mais forte."),
      inimigo("Franklin", "砲", "hx_calca_zoldyck", 0.2, "Salão do leilão", "Os dedos dele são canos de metralhadora."),
      inimigo("Feitan", "傘", "hx_guarda_chuva", 0.15, "Deserto de Gordeau", "Quanto mais dor sente, mais quente fica a resposta."),
    ],
    subchefe: inimigo("Uvogin", "猛", "hx_big_bang", 0.7, "Pântano de Yorknew", "O membro mais forte da Trupe soca como um míssil.", tecnica("Big Bang Impact")),
    chefe: inimigo("Chrollo Lucilfer", "団", "hx_skill_hunter", 1, "Telhado sob a chuva", "O líder da Trupe Fantasma abre o livro de habilidades roubadas.", tecnica("Ladrão Habilidoso")),
    treino: [2, "hx_olhos_escarlates"],
  },
  {
    regiao: regiao("Greed Island", "t-greed", "Baú do jogo", "Um baú de Greed Island se abre e vira carta.", "A loja de Masadora troca cartas por joias.", "A pousada da cidade inicial do jogo."),
    comuns: [
      inimigo("Bara", "爆", "hx_jajanken", 0.15, "Cidade de Masadora", "O bombardeiro conta uma história antes de explodir alguém."),
      inimigo("Sub", "爆", "hx_ioio", 0.2, "Planície do jogo", "O parceiro de Genthru prende uma bomba no seu peito."),
      inimigo("Bopobo", "巨", "hx_cartas", 0.2, "Quadra de queimada", "O gigante de Razor arremessa a bola com raiva."),
      inimigo("Pirata de Greed Island", "賊", "hx_carta_anjo", 0.15, "Porto de Soufrabi", "Os piratas só saem da ilha se você ganhar deles."),
    ],
    subchefe: inimigo("Razor", "球", "hx_queimada", 0.7, "Ginásio de Soufrabi", "O carcereiro de Greed Island joga queimada com Nen.", tecnica("Queimada de Nen")),
    chefe: inimigo("Genthru", "花", "hx_little_flower", 1, "Planície das explosões", "A mão de Genthru encosta no seu rosto e a contagem começa.", tecnica("Contagem Regressiva")),
    treino: [7, "hx_ko"],
  },
  {
    regiao: regiao("Formigas Quimera", "t-quimera", "Ninho abandonado", "Num casulo vazio do ninho, o equipamento de um caçador.", "Um caçador da Associação divide o estoque da missão.", "Uma clareira em NGL, longe do palácio."),
    comuns: [
      inimigo("Cheetu", "豹", "hx_skate", 0.2, "Floresta de NGL", "A formiga mais rápida do esquadrão quer brincar de pega-pega.", esquiva("Cheetu corre rápido demais. Projéteis falham neste turno.", "Cheetu já não estava mais ali.", "projetil")),
      inimigo("Zazan", "蠍", "hx_gorro_kite", 0.15, "Cidade de Meteor", "A rainha escorpião injeta veneno com a cauda."),
      inimigo("Shaiapouf", "蝶", "hx_godspeed", 0.15, "Palácio de East Gorteau", "O guarda real lê as emoções no seu pó de escamas."),
      inimigo("Menthuthuyoupi", "怒", "hx_correntes", 0.15, "Salão do palácio", "A raiva de Youpi vira braços e bocas."),
    ],
    subchefe: inimigo("Neferpitou", "猫", "hx_terpsichora", 0.7, "Muralha do palácio", "A guarda real salta com a aura mais ameaçadora que você já sentiu.", tecnica("Terpsichora")),
    chefe: inimigo("Meruem", "王", "hx_cauda", 1, "Deserto de East Gorteau", "O Rei das Formigas Quimera aprende a lutar enquanto luta.", tecnica("Golpe do Rei")),
    treino: [2, "hx_gon_adulto"],
  },
];
