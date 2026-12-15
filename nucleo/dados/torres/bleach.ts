// Torre de Bleach: de Karakura à Guerra Sangrenta de Mil Anos.
import type { ArcoDeTorre } from "../torres.ts";
import { esquiva, inimigo, regiao, tecnica } from "./construtores.ts";

export const bleach: ArcoDeTorre[] = [
  {
    regiao: regiao("Cidade de Karakura", "t-karakura", "Loja do Urahara", "No porão da Loja Urahara, um item esquecido entre as caixas.", "Urahara abre o leque e mostra o estoque da loja.", "A clínica Kurosaki tem uma cama livre."),
    comuns: [
      inimigo("Fishbone D", "骨", "bl_lanche", 0.3, "Rua de Karakura", "Um Hollow com máscara de peixe fareja almas perdidas."),
      inimigo("Acidwire", "酸", "bl_hakama", 0.25, "Parque", "O Hollow cospe ácido em quem chega perto."),
      inimigo("Shrieker", "叫", "bl_asauchi", 0.25, "Cemitério", "As sanguessugas de Shrieker explodem no ar."),
      inimigo("Hollow do Parque", "虚", "bl_waraji", 0.25, "Margem do rio", "Um buraco no peito e muita fome."),
    ],
    subchefe: inimigo("Grand Fisher", "釣", "bl_shihakusho", 0.6, "Cemitério na chuva", "A isca na cabeça dele tem o rosto de quem você mais ama.", tecnica("Isca da Ilusão")),
    chefe: inimigo("Menos Grande", "大", "bl_cero", 1, "Céu rachado", "Uma fenda se abre no céu e um gigante de capa preta sai dela.", tecnica("Cero")),
    treino: [2, "bl_kido_sho"],
  },
  {
    regiao: regiao("Soul Society", "t-seireitei", "Arsenal da divisão", "Num quartel vazio do Seireitei, uma zanpakutō sem dono.", "Um shinigami da 4ª Divisão divide os suprimentos.", "Um telhado tranquilo do Rukongai."),
    comuns: [
      inimigo("Jidanbō", "門", "bl_gikongan", 0.3, "Portão Branco", "O guardião do portão ergue dois machados enormes."),
      inimigo("Ikkaku Madarame", "槍", "bl_hozukimaru", 0.2, "Seireitei", "O terceiro posto da 11ª Divisão só quer uma boa luta."),
      inimigo("Renji Abarai", "蛇", "bl_zabimaru", 0.2, "Escadaria da torre", "A lâmina de Renji se estica como uma serpente."),
      inimigo("Mayuri Kurotsuchi", "涅", "bl_remedio", 0.25, "Laboratório da 12ª", "O cientista quer você na mesa de dissecação."),
    ],
    subchefe: inimigo("Kenpachi Zaraki", "剣", "bl_nozarashi", 0.7, "Rua do Seireitei", "O capitão da 11ª Divisão sorri e tira o tapa-olho.", tecnica("Golpe Sem Técnica")),
    chefe: inimigo("Byakuya Kuchiki", "桜", "bl_senbonzakura", 1, "Colina Sōkyoku", "Mil pétalas de aço se espalham com o vento.", tecnica("Senbonzakura Kageyoshi")),
    treino: [7, "bl_shunpo"],
  },
  {
    regiao: regiao("Hueco Mundo", "t-hueco", "Dunas brancas", "Meio enterrado na areia, um item de quem não voltou de Las Noches.", "Um Arrancar desertor troca o que carrega.", "Uma sombra no deserto sem sol."),
    comuns: [
      inimigo("Di Roy Rinker", "鮫", "bl_hierro", 0.2, "Deserto de Hueco Mundo", "O Arrancar mais fraco da Fracción de Grimmjow ainda ri alto."),
      inimigo("Yammy Llargo", "巨", "bl_calca_arrancar", 0.2, "Corredor de Las Noches", "Quanto mais apanha, maior fica."),
      inimigo("Nnoitra Gilga", "鎌", "bl_sede", 0.15, "Torre de Las Noches", "A Quinta Espada gira a foice dupla."),
      inimigo("Szayelaporro Granz", "科", "bl_shun_shun", 0.15, "Laboratório da Oitava", "O cientista copia o seu corpo num boneco."),
    ],
    subchefe: inimigo("Grimmjow Jaegerjaquez", "豹", "bl_pantera", 0.7, "Cúpula de Las Noches", "A Sexta Espada mostra os dentes e prepara um Cero.", tecnica("Gran Rey Cero")),
    chefe: inimigo("Ulquiorra Cifer", "蝙", "bl_murcielago", 1, "Topo da cúpula", "A Quarta Espada abre as asas sob a lua de Hueco Mundo.", tecnica("Lanza del Relámpago")),
    treino: [2, "bl_hollow"],
  },
  {
    regiao: regiao("Karakura Falsa", "t-falsa", "Pilar de proteção", "Ao pé de um pilar da cidade falsa, um equipamento de capitão.", "Um tenente da Gotei 13 abre o depósito de guerra.", "Um telhado longe da batalha dos capitães."),
    comuns: [
      inimigo("Coyote Starrk", "狼", "bl_reiatsu", 0.25, "Céu da cidade falsa", "A Primeira Espada boceja e dispara lobos de Cero."),
      inimigo("Tier Harribel", "潮", "bl_haori_capitao", 0.15, "Torre da cidade", "A Terceira Espada corta com água fervente."),
      inimigo("Barragan Luisenbarn", "朽", "bl_kenseikan", 0.15, "Trono de ossos", "O Rei de Hueco Mundo envelhece tudo que toca.", esquiva("Barragan envelhece o golpe. Projéteis falham neste turno.", "O projétil virou pó antes de chegar.", "projetil")),
      inimigo("Wonderweiss Margela", "白", "bl_ruri_iro", 0.2, "Praça central", "O Arrancar sem palavras foi feito para apagar fogo."),
    ],
    subchefe: inimigo("Gin Ichimaru", "狐", "bl_kamishini", 0.7, "Ponte de Karakura", "O sorriso de Gin nunca chega aos olhos.", tecnica("Kamishini no Yari")),
    chefe: inimigo("Sōsuke Aizen", "鏡", "bl_kyoka", 1, "Céu de Karakura", "Desde quando você achou que não estava sob a minha ilusão?", esquiva("Kyōka Suigetsu: você mirou uma ilusão. Cortes e impactos falham neste turno.", "O golpe acertou só a ilusão de Aizen.", "corte", "impacto")),
    treino: [7, "bl_kurohitsugi"],
  },
  {
    regiao: regiao("Guerra Sangrenta", "t-wandenreich", "Seireitei invadido", "Entre as ruínas do Seireitei, a medalha de um Sternritter caído.", "Um shinigami ferido divide o que restou do arsenal.", "O Palácio do Rei Espiritual está em silêncio por um instante."),
    comuns: [
      inimigo("Bambietta Basterbine", "爆", "bl_botas_quincy", 0.2, "Seireitei em chamas", "Tudo que ela acerta vira bomba."),
      inimigo("As Nödt", "恐", "bl_vollstandig", 0.15, "Quartel da 6ª Divisão", "O medo dele entra pelos olhos."),
      inimigo("Bazz-B", "炎", "bl_seele", 0.2, "Rua do Seireitei", "O Sternritter do fogo ergue os dedos em chamas."),
      inimigo("Askin Nakk Le Vaar", "毒", "bl_arco_quincy", 0.25, "Palácio do Rei", "A dose letal dele muda a cada golpe."),
    ],
    subchefe: inimigo("Jugram Haschwalth", "均", "bl_blut_vene", 0.6, "Salão de Silbern", "O braço direito de Yhwach equilibra a sorte do mundo.", tecnica("Balanço do Mundo")),
    chefe: inimigo("Yhwach", "王", "bl_almighty", 1, "Palácio do Rei Espiritual", "O pai dos Quincy abre os olhos e vê todos os futuros.", tecnica("O Todo-Poderoso")),
    treino: [2, "bl_mugetsu"],
  },
];
