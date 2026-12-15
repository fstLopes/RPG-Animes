// Torre de Attack on Titan: da Batalha de Trost ao Estrondo.
import type { ArcoDeTorre } from "../torres.ts";
import { esquiva, inimigo, regiao, tecnica } from "./construtores.ts";

export const attackOnTitan: ArcoDeTorre[] = [
  {
    regiao: regiao("Batalha de Trost", "t-trost", "Depósito de suprimentos", "No depósito cercado, cilindros de gás e lâminas novas.", "Um comerciante que não fugiu vende o que sobrou.", "Em cima da muralha, os titãs não alcançam."),
    comuns: [
      inimigo("Titã de 3 Metros", "巨", "at_batata", 0.3, "Portão de Trost", "Pequeno, mas tão faminto quanto os outros."),
      inimigo("Titã de 7 Metros", "七", "at_botas", 0.25, "Rua principal de Trost", "Ele estica os braços para os telhados."),
      inimigo("Titã Anômalo", "奇", "at_lamina", 0.25, "Distrito comercial", "Ele ignora todo mundo e corre para onde há mais gente."),
      inimigo("Titã de 15 Metros", "十", "at_jaqueta", 0.25, "Praça de Trost", "Tão alto que a nuca fica fora de alcance."),
    ],
    subchefe: inimigo("Titã Sorridente", "笑", "at_juramento", 0.6, "Ruínas de Shiganshina", "O sorriso que Eren nunca esqueceu.", tecnica("Mordida Faminta")),
    chefe: inimigo("Titã Colossal", "超", "at_titan_colossal", 1, "Muralha de Trost", "A cabeça aparece acima da muralha e o portão explode.", tecnica("Explosão de Vapor")),
    treino: [7, "at_titan_ataque"],
  },
  {
    regiao: regiao("Floresta Gigante", "t-floresta-gigante", "Carroça abandonada", "Uma carroça da expedição tombada entre as raízes.", "O intendente da Tropa divide o equipamento extra.", "No alto de uma árvore gigante, fora do alcance."),
    comuns: [
      inimigo("Titã Corredor", "走", "at_rifle", 0.25, "Planície da expedição", "Ele corre de quatro, rápido como um cavalo."),
      inimigo("Titã Barbudo", "髭", "at_oculos_hange", 0.25, "Borda da floresta", "A barba esconde uma boca enorme."),
      inimigo("Titã Rastejante", "這", "at_cha_levi", 0.25, "Raízes gigantes", "Ele se arrasta pelo chão entre as árvores."),
      inimigo("Titã da Floresta", "樹", "at_arco_sasha", 0.25, "Trilha das árvores", "Um titã escondido entre troncos de cem metros."),
    ],
    subchefe: inimigo("Titã Saltador", "跳", "at_capa", 0.6, "Copa das árvores", "Um anômalo que pula de galho em galho.", esquiva("O Titã Saltador pula entre as árvores. Projéteis falham neste turno.", "O titã saltou para fora da mira.", "projetil")),
    chefe: inimigo("Titã Fêmea", "女", "at_titan_femea", 1, "Coração da floresta", "Ela grita e todos os titãs da floresta correm até ela.", tecnica("Grito da Titã Fêmea")),
    treino: [2, "at_manobra"],
  },
  {
    regiao: regiao("Golpe de Estado", "t-capital", "Esconderijo da Tropa", "Numa cabana nas montanhas, armas guardadas para a revolta.", "Um mercador de Stohess vende por baixo do balcão.", "Uma casa segura longe da Polícia Militar."),
    comuns: [
      inimigo("Esquadrão Anti-Pessoal", "銃", "at_anti_pessoal", 0.15, "Telhados de Trost", "Soldados de Kenny com escopetas no equipamento de manobra."),
      inimigo("Policial Militar", "憲", "at_cintos", 0.2, "Distrito de Stohess", "A Polícia Militar tem ordem de prender a Tropa de Exploração."),
      inimigo("Djel Sannes", "拷", "at_sinalizador", 0.2, "Porão da Polícia", "O interrogador jura que tudo foi pela paz das muralhas."),
      inimigo("Traute Carven", "影", "at_lamina_mikasa", 0.2, "Floresta de Orvud", "A vice de Kenny ataca de cima, sem fazer barulho."),
    ],
    subchefe: inimigo("Kenny Ackerman", "鬼", "at_escopeta_kenny", 0.7, "Bar de Trost", "O Estripador sorri e carrega as escopetas.", tecnica("Rajada de Escopeta")),
    chefe: inimigo("Titã de Rod Reiss", "熱", "at_soro", 1, "Muralha de Orvud", "Um titã enorme se arrasta, quente demais para chegar perto.", tecnica("Calor Abrasador")),
    treino: [7, "at_endurecimento"],
  },
  {
    regiao: regiao("Retomada de Shiganshina", "t-shiganshina", "Casa de Eren", "No porão da casa de Grisha, a chave e um baú.", "Um veterano da Tropa entrega o último lote de Lanças-Trovão.", "A sombra da muralha, antes do amanhecer."),
    comuns: [
      inimigo("Titã Puro de Zeke", "獣", "at_carne", 0.25, "Campo de Shiganshina", "Ele espera o grito do Titã Bestial para atacar."),
      inimigo("Titã Carroça", "車", "at_titan_carroca", 0.2, "Telhados do distrito", "Quatro patas e um canhão nas costas."),
      inimigo("Titã de Ragako", "村", "at_regeneracao", 0.15, "Aldeia de Ragako", "Era um morador da aldeia até o grito."),
      inimigo("Titã Lançado", "投", "at_lamina_levi", 0.15, "Portão interno", "Arremessado por cima da muralha pelo Bestial."),
    ],
    subchefe: inimigo("Titã Blindado", "鎧", "at_titan_blindado", 0.7, "Portão de Shiganshina", "A armadura endurecida cobre o corpo inteiro.", esquiva("O Titã Blindado endurece a pele. Cortes falham neste turno.", "A lâmina quebrou na armadura.", "corte")),
    chefe: inimigo("Titã Bestial", "猿", "at_titan_bestial", 1, "Campo aberto", "O macaco gigante pega um punhado de pedras.", tecnica("Arremesso de Pedras")),
    treino: [2, "at_ackerman"],
  },
  {
    regiao: regiao("O Estrondo", "t-estrondo", "Navio de Marley", "No porão de um navio de guerra, armas de Marley.", "A Tropa troca suprimentos no porto de Odiha.", "No convés do hidroavião, por um instante, o mundo para."),
    comuns: [
      inimigo("Soldado de Marley", "兵", "at_calca_marley", 0.25, "Liberio", "O exército de Marley avança com fuzis de ferrolho."),
      inimigo("Titã Mandíbula", "顎", "at_titan_mandibula", 0.2, "Telhados de Liberio", "Mandíbulas que quebram até cristal."),
      inimigo("Titã da Muralha", "壁", "at_lanca_trovao", 0.15, "Planície de Paradis", "Um dos milhões de colossais que saíram das muralhas."),
      inimigo("Yelena", "黄", "at_botas_levi", 0.2, "Floresta de Paradis", "A seguidora de Zeke sorri e aponta a arma."),
    ],
    subchefe: inimigo("Titã Martelo de Guerra", "槌", "at_titan_martelo", 0.7, "Praça do festival", "Armas de cristal brotam do chão.", tecnica("Lança de Cristal")),
    chefe: inimigo("Titã Fundador", "始", "at_titan_fundador", 1, "Caminhos", "Eren avança à frente de todos os titãs da muralha.", tecnica("O Estrondo")),
    treino: [2, "at_coordenada"],
  },
];
