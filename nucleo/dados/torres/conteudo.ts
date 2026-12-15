// Conteúdo das torres de anime: 5 arcos de 10 andares cada.
// Andares 1–4 e 6–9 de cada arco usam os quatro inimigos comuns (a segunda volta é
// mais forte), o 5º andar é o subchefe e o 10º é o chefe do arco.
// Os atributos vêm da curva em src/dados/torres.ts; aqui ficam nome, símbolo,
// drop, história e mecânica especial.
import type { ArcoDeTorre, DefinicaoDeTorre } from "../torres.ts";
import { esquiva, inimigo, regiao, tecnica } from "./construtores.ts";
import { attackOnTitan } from "./attack-on-titan.ts";
import { bleach } from "./bleach.ts";
import { hunterXHunter } from "./hunter-x-hunter.ts";
import { jujutsuKaisen } from "./jujutsu-kaisen.ts";

// ---- One Piece -----------------------------------------------------------------

const onePiece: ArcoDeTorre[] = [
  {
    regiao: regiao("East Blue", "t-mar", "Baú no porto", "Um barril boiando no cais guarda um item esquecido por piratas.", "Um mercador do porto abre a lona da carroça.", "O navio balança devagar. Hora de remendar as velas."),
    comuns: [
      inimigo("Alvida", "♛", "op_tangerina", 0.3, "Navio de Alvida", "A pirata da clava de ferro quer saber quem é a mais bela dos mares."),
      inimigo("Capitão Morgan", "⚒", "op_jitte", 0.18, "Base da Marinha", "O braço-machado de Morgan governa a cidade pelo medo."),
      inimigo("Buggy", "☠", "buggy", 0.4, "Cidade de Orange", "O palhaço ri e separa o corpo em pedaços.", esquiva("Buggy vai separar o corpo. Cortes falham neste turno.", "Buggy separou o corpo e escapou do corte.", "corte")),
      inimigo("Don Krieg", "⛨", "op_bermuda", 0.25, "Baratie", "A armadura dourada de Krieg esconde uma metralhadora."),
    ],
    subchefe: inimigo("Kuro", "≢", "op_garras_kuro", 0.6, "Vila Syrup", "O mordomo some no Passo Silencioso.", esquiva("Kuro some no Passo Silencioso. Projéteis falham neste turno.", "Kuro desviou no Passo Silencioso.", "projetil")),
    chefe: inimigo("Arlong", "⋈", "op_kiribachi", 1, "Arlong Park", "O homem-peixe que prendeu Nami enfim cruza o seu caminho.", tecnica("Shark on Darts")),
    treino: [2, "wado"],
  },
  {
    regiao: regiao("Alabasta", "t-deserto", "Oásis escondido", "Debaixo da areia, um baú da Baroque Works.", "Uma caravana do deserto vende o que sobrou da viagem.", "Sombra de uma palmeira e água fresca do oásis."),
    comuns: [
      inimigo("Wapol", "♚", "op_denden", 0.25, "Reino de Drum", "O rei que come tudo, inclusive armas."),
      inimigo("Mr. 5", "✸", "op_cola", 0.25, "Whisky Peak", "Meleca explosiva? Não, o nariz é que explode."),
      inimigo("Miss Valentine", "☂", "op_vivre", 0.2, "Little Garden", "Dez mil quilos caindo do céu."),
      inimigo("Mr. 3", "♈", "op_moku", 0.15, "Little Garden", "Cera dura como aço prende seus pés."),
    ],
    subchefe: inimigo("Mr. 1", "⫽", "op_supa", 0.7, "Alubarna", "Cada parte do corpo de Daz Bones é uma lâmina.", tecnica("Atomic Spa")),
    chefe: inimigo("Crocodile", "砂", "op_suna", 1, "Palácio de Alubarna", "O corpo de areia de Crocodile não sente golpes físicos.", esquiva("Crocodile vira areia. Cortes e projéteis falham neste turno.", "O golpe atravessou a areia sem efeito.", "corte", "projetil")),
    treino: [7, "op_diable"],
  },
  {
    regiao: regiao("Enies Lobby", "t-tribunal", "Arquivo do tribunal", "Atrás do tribunal, um cofre com itens confiscados.", "Um funcionário corrupto vende o estoque da ilha.", "O sol nunca se põe aqui. Descanse mesmo assim."),
    comuns: [
      inimigo("Blueno", "▯", "op_rokushiki", 0.2, "Trem Marinho", "Portas no ar: Blueno aparece de onde não devia."),
      inimigo("Jabra", "狼", "op_carne", 0.25, "Torre da Justiça", "O lobo da CP9 rosna e mostra as garras."),
      inimigo("Kumadori", "獅", "op_kairoseki", 0.2, "Torre da Justiça", "O cabelo de Kumadori agarra como mãos."),
      inimigo("Kalifa", "泡", "op_casaco_justica", 0.18, "Torre da Justiça", "Bolhas que tiram toda a força."),
    ],
    subchefe: inimigo("Kaku", "麒", "op_geppo", 0.6, "Telhado da Torre", "A girafa da CP9 corta com as pernas.", tecnica("Rankyaku: Amane Dachi")),
    chefe: inimigo("Rob Lucci", "豹", "leopard", 1, "Ponte da Hesitação", "O mais forte da CP9 assume a forma de leopardo.", tecnica("Rokuogan")),
    treino: [2, "op_kabuto"],
  },
  {
    regiao: regiao("Marineford", "t-guerra", "Navio afundado", "Entre os destroços da baía, uma arma ainda brilha.", "Um pirata vende armas no meio da guerra.", "Uma pausa atrás das muralhas de gelo."),
    comuns: [
      inimigo("Pacifista", "⊕", "op_nikyu", 0.18, "Baía de Marineford", "O ciborgue abre a boca e mira um laser."),
      inimigo("Smoker", "煙", "op_jitte", 0.3, "Praça de Marineford", "O caçador branco ergue a fumaça."),
      inimigo("Magellan", "毒", "op_doku", 0.25, "Impel Down", "O diretor da prisão traz uma hidra de veneno."),
      inimigo("Aokiji", "氷", "hie", 0.25, "Baía congelada", "O almirante congela o mar inteiro.", esquiva("Aokiji vira gelo. Cortes falham neste turno.", "A lâmina passou pelo gelo.", "corte")),
    ],
    subchefe: inimigo("Kizaru", "光", "op_pika", 0.7, "Cadafalso", "O almirante da luz chuta na velocidade da luz.", esquiva("Kizaru vira luz. Cortes e projéteis falham neste turno.", "Kizaru se desfez em luz.", "corte", "projetil")),
    chefe: inimigo("Akainu", "熔", "op_magu", 1, "Praça de execução", "Justiça absoluta em punhos de magma.", tecnica("Dai Funka")),
    treino: [7, "haki"],
  },
  {
    regiao: regiao("Wano", "t-wano", "Santuário de Oden", "Uma oferenda deixada para o senhor Oden.", "Um ferreiro de Wano mostra lâminas recém-forjadas.", "Chá quente numa casa de chá de Ebisu."),
    comuns: [
      inimigo("Gifter", "角", "op_sandalia", 0.25, "Onigashima", "Um soldado com fruta artificial ataca sem jeito."),
      inimigo("Basil Hawkins", "藁", "op_bandana", 0.2, "Onigashima", "Bonecos de palha recebem o dano por ele."),
      inimigo("Jack", "象", "op_bisento", 0.15, "Porto de Onigashima", "O mamute avança como um terremoto."),
      inimigo("Queen", "♕", "op_lunaria", 0.15, "Salão do banquete", "A praga dança e solta vírus."),
    ],
    subchefe: inimigo("King", "♆", "op_espada_king", 0.6, "Telhado de Onigashima", "O lunariano em chamas protege Kaido.", tecnica("Asas de Lunaria")),
    chefe: inimigo("Kaido", "龍", "op_uo", 1, "Topo de Onigashima", "A criatura mais forte do mundo bebe e ri.", tecnica("Bolo Breath")),
    treino: [2, "gum"],
  },
];

// ---- Naruto --------------------------------------------------------------------

const naruto: ArcoDeTorre[] = [
  {
    regiao: regiao("País das Ondas", "mist", "Achado na ponte", "Na ponte inacabada, ferramentas e pergaminhos esquecidos.", "Tazuna conhece um comerciante que vende barato.", "A casa de Tazuna recebe a equipe 7."),
    comuns: [
      inimigo("Gōzu", "鎖", "nt_kunai_exp", 0.25, "Estrada da floresta", "Uma garra com corrente envenenada."),
      inimigo("Meizu", "鎖", "nt_dango", 0.3, "Estrada da floresta", "O irmão demônio cerca você pelo outro lado."),
      inimigo("Mercenário de Gatō", "匪", "nt_pilula_soldado", 0.3, "Porto de Gatō", "Uma espada comprada e muita arrogância."),
      inimigo("Ninja da Névoa", "霧", "nt_sandalias", 0.25, "Lago enevoado", "Passos sobre a água, quase invisíveis."),
    ],
    subchefe: inimigo("Haku", "氷", "senbon", 0.7, "Espelhos de gelo", "Espelhos cercam você; Haku está em todos.", tecnica("Espelhos de Gelo")),
    chefe: inimigo("Zabuza", "◈", "zabuza", 1, "Ponte de Tazuna", "O demônio da Névoa ergue a espada gigante.", { tipo: "nevoa" }),
    treino: [2, "nt_clones"],
  },
  {
    regiao: regiao("Exame Chūnin", "t-folha", "Pergaminho na floresta", "Na Floresta da Morte, um pergaminho do Céu.", "Um vendedor de Konoha monta banca no estádio.", "Uma noite na torre central antes das finais."),
    comuns: [
      inimigo("Zaku", "響", "nt_fuuma", 0.2, "Floresta da Morte", "Tubos nas mãos soltam ar comprimido."),
      inimigo("Dosu", "音", "nt_calca", 0.25, "Floresta da Morte", "O braço de Dosu faz o som virar arma."),
      inimigo("Kankuro", "傀", "nt_marionete", 0.25, "Arena preliminar", "A marionete Karasu salta com lâminas."),
      inimigo("Neji Hyūga", "柔", "nt_byakugan", 0.25, "Arena das finais", "O gênio dos Hyūga fala de destino.", tecnica("Oito Trigramas")),
    ],
    subchefe: inimigo("Kabuto", "薬", "nt_pergaminho_cura", 0.6, "Arquibancada", "O espião de Orochimaru corta músculos com chakra.", tecnica("Bisturi de Chakra")),
    chefe: inimigo("Gaara", "砂", "nt_areia", 1, "Floresta de Konoha", "A areia protege Gaara antes de qualquer golpe.", esquiva("A areia de Gaara cobre o corpo. Cortes e projéteis falham neste turno.", "A areia bloqueou o golpe sozinha.", "corte", "projetil")),
    treino: [7, "nt_rasengan"],
  },
  {
    regiao: regiao("Resgate do Sasuke", "t-vale", "Trilha do Som", "Na trilha dos Quatro do Som, um pergaminho caiu.", "Um mascate de passagem vende o que sobrou.", "Shikamaru manda a equipe respirar um pouco."),
    comuns: [
      inimigo("Jirōbō", "土", "nt_pesos", 0.2, "Prisão de terra", "O mais forte dos Quatro do Som suga chakra."),
      inimigo("Kidōmaru", "蜘", "nt_tanto", 0.2, "Floresta alta", "Seis braços e flechas de teia dourada."),
      inimigo("Tayuya", "笛", "nt_sombra", 0.2, "Clareira", "A flauta chama três demônios."),
      inimigo("Sakon", "双", "nt_bandana_riscada", 0.2, "Ribanceira", "Dois irmãos num só corpo."),
    ],
    subchefe: inimigo("Kimimaro", "骨", "nt_shikotsu", 0.6, "Campo de ossos", "O último do clã Kaguya puxa uma espada da coluna.", tecnica("Dança do Lariço")),
    chefe: inimigo("Sasuke", "千", "nt_selo", 1, "Vale do Fim", "Entre as estátuas dos fundadores, Sasuke ativa o selo.", tecnica("Chidori")),
    treino: [2, "nt_juken"],
  },
  {
    regiao: regiao("Akatsuki", "t-chuva", "Esconderijo abandonado", "Num esconderijo da Akatsuki, um anel e um pergaminho.", "Na Vila da Chuva, uma loja sem placa abre a porta.", "Monte Myoboku recebe você para treinar."),
    comuns: [
      inimigo("Hidan", "鎌", "nt_foice", 0.3, "Floresta de Konoha", "O imortal desenha um círculo com o próprio sangue."),
      inimigo("Kakuzu", "心", "nt_colete_jonin", 0.2, "Floresta de Konoha", "Cinco corações, cinco elementos."),
      inimigo("Deidara", "爆", "nt_kunai_exp", 0.25, "Céu de Suna", "A arte é uma explosão!"),
      inimigo("Sasori", "蠍", "nt_marionete", 0.2, "Esconderijo de Sasori", "Cem marionetes em uma só batalha."),
    ],
    subchefe: inimigo("Kisame", "鮫", "nt_samehada", 0.7, "Prisão de água", "O tubarão sem cauda devora o seu chakra.", tecnica("Tubarão de Mil Dentes")),
    chefe: inimigo("Itachi", "◉", "nt_mangekyo", 1, "Esconderijo Uchiha", "O olhar de Itachi já está dentro da sua mente.", tecnica("Amaterasu")),
    treino: [7, "sage"],
  },
  {
    regiao: regiao("Quarta Guerra", "t-guerra-ninja", "Campo de batalha", "Entre as divisões aliadas, um suprimento intacto.", "A logística da Aliança divide o estoque.", "A Aliança Shinobi monta acampamento."),
    comuns: [
      inimigo("Zetsu Branco", "白", "nt_pilula_cores", 0.15, "Frente de batalha", "Milhares deles, todos sorrindo."),
      inimigo("Kinkaku", "金", "nt_pergaminho", 0.2, "Deserto de batalha", "O irmão de ouro carrega o chakra da Kurama."),
      inimigo("Nagato", "輪", "nt_manto_akatsuki", 0.2, "Caverna reanimada", "O dono do Rinnegan volta pela reanimação.", tecnica("Shinra Tensei")),
      inimigo("Hashirama Reanimado", "木", "nt_mokuton", 0.25, "Floresta erguida", "O Deus Shinobi levanta uma floresta.", tecnica("Floresta Nativa")),
    ],
    subchefe: inimigo("Obito", "渦", "nt_kamui", 0.7, "Dimensão Kamui", "Obito fica intangível quando quer.", esquiva("Obito usa o Kamui. Cortes e impactos atravessam neste turno.", "O golpe atravessou o corpo de Obito.", "corte", "impacto")),
    chefe: inimigo("Madara", "輪", "nt_rinnegan", 1, "Céu da guerra", "Dois meteoros caem do céu. Madara sorri.", tecnica("Tengai Shinsei")),
    treino: [2, "kurama"],
  },
];

// ---- Demon Slayer --------------------------------------------------------------

const demonSlayer: ArcoDeTorre[] = [
  {
    regiao: regiao("Monte Fujikasane", "t-glicinia", "Glicínias em flor", "Entre as glicínias, um caçador deixou equipamento.", "Um ferreiro viajante abre o embrulho.", "Uma casa da glicínia oferece abrigo."),
    comuns: [
      inimigo("Demônio Novato", "鬼", "ds_onigiri", 0.3, "Seleção final", "Faminto, ele farejou o seu sangue."),
      inimigo("Demônio do Pântano", "沼", "ds_waraji", 0.25, "Vila do pântano", "Três corpos saem do chão."),
      inimigo("Susamaru", "鞠", "ds_kunai_glicinia", 0.2, "Casa de Tamayo", "Bolas de temari voam com força de canhão."),
      inimigo("Yahaba", "矢", "ds_mascara_hyottoko", 0.2, "Casa de Tamayo", "Setas invisíveis desviam tudo."),
    ],
    subchefe: inimigo("Demônio da Mão", "手", "ds_espada_treino", 0.6, "Fim da seleção", "Mãos enroladas no corpo. Ele lembra do seu mestre.", tecnica("Abraço de Mãos")),
    chefe: inimigo("Kyogai", "鼓", "ds_arte_tambor", 1, "Mansão do tambor", "Cada batida gira o quarto inteiro.", tecnica("Tambores Giratórios")),
    treino: [2, "nichirin"],
  },
  {
    regiao: regiao("Monte Natagumo", "t-floresta", "Teia abandonada", "Presos na teia, os pertences de caçadores.", "O corvo traz uma encomenda da Corporação.", "Uma clareira longe das teias."),
    comuns: [
      inimigo("Aranha Filha", "糸", "ds_incenso", 0.25, "Encosta", "Os fios dela controlam caçadores como bonecos."),
      inimigo("Aranha Irmão", "蛛", "ds_cabaca", 0.25, "Riacho", "Veneno que transforma em aranha."),
      inimigo("Aranha Mãe", "傀", "ds_haori_giyu", 0.2, "Clareira", "Ela só obedece por medo de Rui."),
      inimigo("Aranha Irmã", "繭", "ds_cha", 0.25, "Casulos", "Casulos que derretem quem está dentro."),
    ],
    subchefe: inimigo("Pai Aranha", "父", "ds_mascara_javali", 0.6, "Cabana", "O pai gigante quebra árvores com um soco.", tecnica("Esmagar")),
    chefe: inimigo("Rui", "蜘", "ds_arte_fios", 1, "Topo do Natagumo", "Lua Inferior 5. A família dele é feita de medo.", tecnica("Fios de Sangue Vermelho")),
    treino: [7, "resp_agua"],
  },
  {
    regiao: regiao("Trem Infinito", "t-trem", "Vagão de bagagem", "Malas esquecidas no vagão de carga.", "Um vendedor de bentô percorre os vagões.", "O vagão-restaurante está vazio. Respire."),
    comuns: [
      inimigo("Tentáculos do Trem", "肉", "ds_tempura", 0.3, "Vagão 3", "A carne de Enmu cobre as paredes."),
      inimigo("Sonâmbulo Controlado", "眠", "ds_corvo", 0.2, "Vagão 5", "Ele te ataca dormindo, por um sonho."),
      inimigo("Kamanue", "下", "ds_calca_treino", 0.25, "Plataforma", "Uma Lua Inferior tremendo de medo."),
      inimigo("Mukago", "下", "ds_resp_flor", 0.15, "Locomotiva", "Outra Lua Inferior a serviço de Enmu."),
    ],
    subchefe: inimigo("Enmu", "夢", "ds_arte_sono", 0.7, "Teto do trem", "Lua Inferior 1. O trem inteiro é o corpo dele.", tecnica("Sono Forçado")),
    chefe: inimigo("Akaza", "破", "ds_arte_destrutiva", 1, "Trilhos ao amanhecer", "Lua Superior 3. Ele te convida a virar demônio.", tecnica("Estrela Destrutiva")),
    treino: [2, "resp_chamas"],
  },
  {
    regiao: regiao("Distrito e Vila", "t-distrito", "Casa de chá", "Atrás de um biombo, presentes de um cliente rico.", "A Vila dos Ferreiros oferece armas novas.", "As fontes termais da Vila dos Ferreiros."),
    comuns: [
      inimigo("Faixa Obi", "帯", "ds_bandana_uzui", 0.2, "Telhados de Yoshiwara", "Uma faixa viva guarda as presas de Daki."),
      inimigo("Gyokko", "壺", "ds_arte_jarros", 0.25, "Vila dos Ferreiros", "Lua Superior 5. Jarros e peixes por toda parte."),
      inimigo("Sekido", "怒", "ds_tabi", 0.2, "Vila dos Ferreiros", "A raiva de Hantengu solta raios."),
      inimigo("Zohakuten", "憎", "ds_hakama", 0.2, "Vila dos Ferreiros", "O ódio de Hantengu, com tambores de madeira."),
    ],
    subchefe: inimigo("Daki", "帯", "ds_arte_obi", 0.7, "Casa Kyogoku", "Lua Superior 6. As faixas dela cortam como aço.", tecnica("Faixas Obi")),
    chefe: inimigo("Gyutaro", "鎌", "ds_foices_gyutaro", 1, "Distrito em chamas", "O irmão sai das costas de Daki com foices de sangue.", tecnica("Foices Voadoras")),
    treino: [7, "ds_resp_som"],
  },
  {
    regiao: regiao("Castelo Infinito", "demon-slayer", "Treino da Respiração", "Entre corredores que mudam, um caçador caído deixou a espada.", "Um ferreiro que veio com os Pilares divide as armas.", "Um quarto que, por um instante, não se move."),
    comuns: [
      inimigo("Demônio do Castelo", "鬼", "ds_remedio", 0.25, "Corredor invertido", "Centenas de demônios novos guardam o castelo."),
      inimigo("Kaigaku", "雷", "ds_concentracao", 0.2, "Salão dourado", "O antigo discípulo do trovão virou Lua Superior."),
      inimigo("Nakime", "琵", "ds_biwa", 0.25, "Centro do castelo", "A biwa toca e o castelo inteiro muda.", esquiva("Nakime muda o castelo. Projéteis falham neste turno.", "A sala girou e o projétil se perdeu.", "projetil")),
      inimigo("Doma", "氷", "ds_arte_gelo", 0.25, "Templo do lótus", "Lua Superior 2. Ele sorri e congela o ar.", tecnica("Lótus Congelado")),
    ],
    subchefe: inimigo("Kokushibo", "月", "ds_lamina_carne", 0.8, "Salão das seis luas", "Lua Superior 1. Seis olhos e uma espada de carne.", tecnica("Lua: Palácio Noturno")),
    chefe: inimigo("Muzan Kibutsuji", "無", "ds_yoriichi", 1, "Superfície ao amanhecer", "O primeiro demônio. Aguente até o sol nascer.", tecnica("Chicotes de Carne")),
    treino: [2, "resp_sol"],
  },
];

// ---- Dragon Ball ---------------------------------------------------------------

const dragonBall: ArcoDeTorre[] = [
  {
    regiao: regiao("Dragon Ball Clássico", "t-torneio", "Esfera escondida", "Uma cápsula esquecida na estrada do deserto.", "A Corporação Cápsula vende modelos antigos.", "A Casa do Kame tem cama e lanche."),
    comuns: [
      inimigo("Soldado Red Ribbon", "R", "db_rifle", 0.25, "Base Red Ribbon", "O exército procura as Esferas do Dragão."),
      inimigo("General Blue", "青", "db_botas_gi", 0.25, "Caverna dos piratas", "O general paralisa com os olhos."),
      inimigo("Yamcha do Deserto", "狼", "db_faixa", 0.25, "Deserto", "O bandido do deserto ataca com o Rōga Fūfū Ken."),
      inimigo("Tenshinhan", "三", "db_kikoho", 0.15, "Torneio de Artes Marciais", "Três olhos e quatro braços no ringue."),
    ],
    subchefe: inimigo("Tao Pai Pai", "指", "db_dodonpa", 0.7, "Torre Karin", "O assassino chega voando num pilar.", tecnica("Dodonpa")),
    chefe: inimigo("Piccolo Daimaoh", "魔", "db_mafuba", 1, "Palácio do Rei", "O Rei Demônio voltou a ser jovem.", tecnica("Bakurikimaha")),
    treino: [2, "db_nyoibo"],
  },
  {
    regiao: regiao("Saga Saiyajin", "dragon-ball", "Treino com Mestre Kame", "Senhor Kaioh deixa um presente antes do treino.", "Bulma traz cápsulas da Corporação.", "O Templo de Kami fica acima das nuvens."),
    comuns: [
      inimigo("Saibaman", "芽", "db_bolinhos", 0.3, "Campo rochoso", "Brotou do chão e quer explodir."),
      inimigo("Raditz", "髪", "db_calca_saiyajin", 0.2, "Terra de Gohan", "O irmão de Goku chega com um scouter."),
      inimigo("Patrulheiro de Freeza", "◍", "db_scouter", 0.15, "Nave de reconhecimento", "Um soldado do império com rifle de ki."),
      inimigo("Saibaman Gigante", "芽", "db_agua_karin", 0.25, "Campo rochoso", "Maior, mais verde e mais explosivo."),
    ],
    subchefe: inimigo("Nappa", "爆", "db_bakuhatsuha", 0.7, "Cidade do Leste", "Dois dedos para cima e a cidade some.", tecnica("Bakuhatsuha")),
    chefe: inimigo("Vegeta", "ϟ", "db_armadura", 1, "Planície devastada", "O príncipe dos Saiyajins carrega o Canhão Galick.", tecnica("Canhão Galick")),
    treino: [7, "db_kaioken"],
  },
  {
    regiao: regiao("Namek", "t-namek", "Vila Namekuseijin", "Um ancião namekuseijin deixa um presente.", "Uma cápsula de Bulma com o que sobrou.", "Uma caverna verde e silenciosa."),
    comuns: [
      inimigo("Dodoria", "棘", "db_turbante", 0.2, "Vila destruída", "Espinhos rosados e uma boca que dispara."),
      inimigo("Zarbon", "美", "db_gi_kaioh", 0.15, "Lago de Namek", "Bonito, até se transformar."),
      inimigo("Recoome", "力", "db_gravidade", 0.2, "Campo Ginyu", "A Força Ginyu chega fazendo pose."),
      inimigo("Jeice", "炎", "db_raio_morte", 0.15, "Campo Ginyu", "Bola Esmagadora Vermelha Jeice!"),
    ],
    subchefe: inimigo("Capitão Ginyu", "換", "db_troca", 0.7, "Nave de Freeza", "Ele quer trocar de corpo com você.", tecnica("Troca de Corpos")),
    chefe: inimigo("Freeza", "✹", "db_supernova", 1, "Namek em colapso", "O imperador do universo cansou de brincar.", tecnica("Supernova")),
    treino: [2, "ki"],
  },
  {
    regiao: regiao("Androides e Cell", "t-cell", "Laboratório do Dr. Gero", "Uma cápsula esquecida no laboratório.", "Bulma vende protótipos da máquina do tempo.", "A Sala do Espírito e do Tempo abre a porta."),
    comuns: [
      inimigo("Androide 19", "19", "db_barreira", 0.2, "Cidade do Sul", "Absorve energia pelas mãos."),
      inimigo("Androide 20", "20", "db_calca_gi", 0.25, "Montanhas", "O Dr. Gero transformou a si mesmo."),
      inimigo("Androide 17", "17", "db_sala_tempo", 0.15, "Estrada da ilha", "Energia infinita e um sorriso sem pressa."),
      inimigo("Androide 18", "18", "db_esferas", 0.08, "Estrada da ilha", "Ela luta como quem passeia."),
    ],
    subchefe: inimigo("Cell Jr.", "細", "db_agua_ultra", 0.5, "Ringue do Cell", "Sete pequenos Cells cercam o ringue.", tecnica("Kamehameha em Miniatura")),
    chefe: inimigo("Cell Perfeito", "完", "db_regeneracao", 1, "Jogos do Cell", "O ser perfeito regenera qualquer ferida.", tecnica("Kamehameha Solar")),
    treino: [7, "super"],
  },
  {
    regiao: regiao("Majin Buu", "t-buu", "Templo de Babidi", "Na nave de Babidi, um tesouro galáctico.", "O Senhor Kaioshin oferece ajuda.", "O Planeta Sagrado está em silêncio."),
    comuns: [
      inimigo("Pui Pui", "球", "db_roupa_kaioshin", 0.12, "Nave de Babidi · 1", "O guerreiro do planeta Zoon."),
      inimigo("Yakon", "闇", "db_radar", 0.2, "Nave de Babidi · 2", "Ele come a luz."),
      inimigo("Spopovich", "膨", "db_cauda", 0.15, "Torneio", "Inchado de magia, sem sentir dor."),
      inimigo("Babidi", "術", "db_espada_trunks", 0.15, "Nave de Babidi", "O mago que acordou Majin Buu.", esquiva("Babidi se teleporta. Projéteis falham neste turno.", "Babidi sumiu antes do golpe.", "projetil")),
    ],
    subchefe: inimigo("Dabura", "魔", "db_espada_dabura", 0.7, "Reino dos Demônios", "O Rei Demônio cospe pedra.", tecnica("Lança do Inferno")),
    chefe: inimigo("Majin Buu", "飴", "db_doce", 1, "Planeta Sagrado", "Buu ri. O corpo dele se refaz de qualquer golpe.", tecnica("Raio de Doce")),
    treino: [2, "db_genki"],
  },
];

export const arcosDaTorre: readonly DefinicaoDeTorre[] = [
  { id: "one-piece", nome: "Torre de One Piece", obra: "One Piece", descricao: "Do East Blue a Wano: Arlong, Crocodile, Lucci, Akainu e Kaido.", simbolo: "☠", cor: "#ffcf6b", arcos: onePiece, forca: { pv: 0.97, ataque: 0.99 } },
  { id: "naruto", nome: "Torre de Naruto", obra: "Naruto", descricao: "Da ponte de Tazuna à Quarta Guerra: Zabuza, Gaara, Sasuke, Itachi e Madara.", simbolo: "渦", cor: "#ff9a4d", arcos: naruto, forca: { pv: 0.94, ataque: 0.99 } },
  { id: "demon-slayer", nome: "Torre de Demon Slayer", obra: "Demon Slayer", descricao: "Da seleção final ao Castelo Infinito: Kyogai, Rui, Akaza, Gyutaro e Muzan.", simbolo: "滅", cor: "#f3a8ce", arcos: demonSlayer },
  { id: "dragon-ball", nome: "Torre de Dragon Ball", obra: "Dragon Ball", descricao: "Do Exército Red Ribbon a Majin Buu: Piccolo, Vegeta, Freeza, Cell e Buu.", simbolo: "★", cor: "#ffc779", arcos: dragonBall, forca: { pv: 1.1, ataque: 1.08 } },
  { id: "jujutsu-kaisen", nome: "Torre de Jujutsu Kaisen", obra: "Jujutsu Kaisen", descricao: "Do Ventre Amaldiçoado ao Jogo do Abate: Mahito, Hanami, Toji, Kenjaku e Sukuna.", simbolo: "呪", cor: "#b18cff", arcos: jujutsuKaisen, forca: { pv: 1.14, ataque: 1.1 } },
  { id: "bleach", nome: "Torre de Bleach", obra: "Bleach", descricao: "De Karakura à Guerra Sangrenta: Menos Grande, Byakuya, Ulquiorra, Aizen e Yhwach.", simbolo: "卍", cor: "#dfe6f0", arcos: bleach, forca: { pv: 1.14, ataque: 1.1 } },
  { id: "hunter-x-hunter", nome: "Torre de Hunter × Hunter", obra: "Hunter × Hunter", descricao: "Do Exame Hunter às Formigas Quimera: Illumi, Hisoka, Chrollo, Genthru e Meruem.", simbolo: "念", cor: "#ff5fae", arcos: hunterXHunter, forca: { pv: 1.14, ataque: 1.1 } },
  { id: "attack-on-titan", nome: "Torre de Attack on Titan", obra: "Attack on Titan", descricao: "De Trost ao Estrondo: Colossal, Titã Fêmea, Rod Reiss, Bestial e o Titã Fundador.", simbolo: "巨", cor: "#2ec4d6", arcos: attackOnTitan, forca: { pv: 1.1, ataque: 1.05 } },
];
