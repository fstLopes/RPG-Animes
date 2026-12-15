// Torre de Jujutsu Kaisen: do Ventre Amaldiçoado ao Jogo do Abate.
import type { ArcoDeTorre } from "../torres.ts";
import { esquiva, inimigo, regiao, tecnica } from "./construtores.ts";

export const jujutsuKaisen: ArcoDeTorre[] = [
  {
    regiao: regiao("Ventre Amaldiçoado", "t-escola", "Sala de aula vazia", "Numa sala da Escola Técnica, uma ferramenta amaldiçoada ficou para trás.", "Um auxiliar da escola abre o porta-malas do carro.", "O dormitório da Escola Técnica de Tóquio está em silêncio."),
    comuns: [
      inimigo("Maldição de Grau 4", "呪", "jk_onigiri", 0.3, "Colégio Sugisawa", "Uma maldição pequena, mas faminta, rasteja pelo corredor."),
      inimigo("Maldição de Sugisawa", "蠅", "jk_calca_uniforme", 0.25, "Telhado do colégio", "O enxame de moscas amaldiçoadas cerca o prédio."),
      inimigo("Maldição do Dedo", "指", "jk_faca", 0.25, "Sala do clube", "Ela engoliu um dedo de Sukuna e ficou mais forte."),
      inimigo("Junpei Yoshino", "澱", "jk_tenis", 0.25, "Ginásio da escola", "As águas-vivas de Junpei flutuam com veneno."),
    ],
    subchefe: inimigo("Útero Amaldiçoado", "胎", "jk_uniforme", 0.6, "Centro de detenção", "Uma maldição de grau especial nasceu dentro do presídio.", tecnica("Grito do Útero")),
    chefe: inimigo("Mahito", "魂", "jk_transfiguracao", 1, "Esgoto da cidade", "A maldição que nasceu do ódio humano toca a alma de quem encosta.", tecnica("Transfiguração Ociosa")),
    treino: [2, "jk_divergente"],
  },
  {
    regiao: regiao("Intercâmbio de Kyoto", "t-kyoto", "Arsenal da escola", "No depósito da escola de Kyoto, uma arma esquecida no evento.", "Um vendedor monta a banca na entrada do evento de intercâmbio.", "Um intervalo entre as provas do intercâmbio."),
    comuns: [
      inimigo("Mai Zen'in", "銃", "jk_revolver", 0.25, "Floresta do evento", "A gêmea Zen'in mira de longe com o revólver."),
      inimigo("Momo Nishimiya", "箒", "jk_vassoura", 0.2, "Céu da floresta", "Ela voa na vassoura e corta com o vento."),
      inimigo("Noritoshi Kamo", "血", "jk_botas_kyoto", 0.2, "Mata fechada", "O herdeiro dos Kamo transforma o próprio sangue em flechas."),
      inimigo("Mechamaru", "機", "jk_energia", 0.2, "Clareira", "O boneco de batalha dispara canhões de energia."),
    ],
    subchefe: inimigo("Aoi Todo", "拍", "jk_boogie", 0.7, "Margem do rio", "Todo pergunta qual é o seu tipo de garota e bate palmas.", esquiva("Todo bate palmas e troca de lugar. Projéteis falham neste turno.", "Todo trocou de lugar e o projétil se perdeu.", "projetil")),
    chefe: inimigo("Hanami", "花", "jk_flores", 1, "Floresta em flor", "A maldição de grau especial faz brotar flores que sugam energia.", tecnica("Campo de Flores")),
    treino: [7, "jk_ressonancia"],
  },
  {
    regiao: regiao("Inventário Oculto", "t-inventario", "Esconderijo da seita", "Num esconderijo da seita, uma caixa de ferramentas amaldiçoadas.", "Um corretor de recompensas vende o que sobrou do serviço.", "Okinawa: uma tarde de praia antes da volta."),
    comuns: [
      inimigo("Bayer do Grupo Q", "Q", "jk_cafe", 0.3, "Colégio Feminino", "O grupo Q quer a recipiente do Mestre Tengen."),
      inimigo("Kokun", "牙", "jk_calca_toji", 0.2, "Corredor do colégio", "O braço direito do grupo Q morde com força bruta."),
      inimigo("Dragão Arco-Íris", "虹", "jk_katana_miwa", 0.2, "Céu de Tóquio", "A maldição de grau 1 de Geto tem escamas mais duras que aço."),
      inimigo("Assassino da Recompensa", "刺", "jk_kikufuku", 0.25, "Aeroporto de Okinawa", "Alguém pôs um preço na cabeça da recipiente."),
    ],
    subchefe: inimigo("Suguru Geto", "傑", "jk_manipulacao", 0.7, "Rua de Shinjuku", "O feiticeiro que engole maldições solta todas de uma vez.", tecnica("Manipulação de Maldições")),
    chefe: inimigo("Toji Fushiguro", "天", "jk_lanca", 1, "Templo de Tengen", "O homem sem energia amaldiçoada caça feiticeiros por dinheiro.", tecnica("Corrente dos Mil Metros")),
    treino: [2, "jk_restricao"],
  },
  {
    regiao: regiao("Incidente de Shibuya", "t-shibuya", "Estação abandonada", "Nos trilhos da estação, a mala de um feiticeiro caído.", "Um auxiliar distribui ferramentas fora da cortina.", "Um canto da plataforma longe da cortina."),
    comuns: [
      inimigo("Haruta Shigemo", "運", "jk_terno_nanami", 0.2, "Estação de Shibuya", "O usuário de maldição confia na sorte acumulada."),
      inimigo("Dagon", "蛸", "jk_cutelo_nanami", 0.2, "Plataforma B5F", "A maldição do mar inunda a plataforma de peixes."),
      inimigo("Choso", "脹", "jk_sangue", 0.2, "Banheiro da estação", "O irmão mais velho das Pinturas da Morte comprime o sangue."),
      inimigo("Jogo", "火", "jk_vulcao", 0.2, "Cruzamento de Shibuya", "A maldição do vulcão ri e esquenta o ar."),
    ],
    subchefe: inimigo("Mahoraga", "輪", "jk_espada_exterminio", 0.7, "Centro de Shibuya", "O General Divino gira a roda e se adapta a tudo.", esquiva("A roda de Mahoraga gira. Golpes de energia falham neste turno.", "Mahoraga já se adaptou a esse golpe.", "energia")),
    chefe: inimigo("Kenjaku", "脳", "jk_reino_prisao", 1, "Plataforma de Fukutoshin", "Com o corpo de Geto, o feiticeiro de mil anos abre o Reino da Prisão.", tecnica("Uzumaki")),
    treino: [7, "jk_reversa"],
  },
  {
    regiao: regiao("Jogo do Abate", "t-abate", "Colônia abandonada", "Numa colônia vazia, os pontos de um jogador que desistiu.", "Um jogador troca itens por pontos.", "Uma barreira segura entre as colônias."),
    comuns: [
      inimigo("Reggie Star", "札", "jk_oculos_maki", 0.2, "Colônia de Tóquio nº 1", "Ele materializa qualquer coisa que esteja num recibo."),
      inimigo("Hajime Kashimo", "雷", "jk_shoko", 0.15, "Colônia de Sendai", "O feiticeiro de 400 anos quer lutar contra o mais forte."),
      inimigo("Hiromi Higuruma", "審", "jk_kokusen", 0.15, "Tribunal do domínio", "O advogado abre o domínio e lê a sua sentença.", tecnica("Sentença: Confisco")),
      inimigo("Takako Uro", "空", "jk_botas_kyoto", 0.2, "Céu de Sendai", "Ela dobra o céu como se fosse um lençol.", esquiva("Uro dobra o céu. Projéteis falham neste turno.", "O céu se dobrou e o projétil voltou.", "projetil")),
    ],
    subchefe: inimigo("Yorozu", "萬", "jk_ilimitado", 0.6, "Ruínas de Sendai", "Ela constrói uma esfera perfeita para esmagar quem ama.", tecnica("Esfera Verdadeira")),
    chefe: inimigo("Ryomen Sukuna", "宿", "jk_santuario", 1, "Shinjuku em ruínas", "O Rei das Maldições, na forma de mil anos atrás, abre o Santuário Malevolente.", tecnica("Santuário Malevolente")),
    treino: [2, "jk_dedo_sukuna"],
  },
];
