// Itens de One Piece das torres de anime (além dos 13 da torre clássica).
import type { DefinicaoDeItem } from "./definicao.ts";

export const arsenalOnePiece: readonly DefinicaoDeItem[] = [
  // ---- Armas ----
  { chave: "op_shigure", nome: "Shigure", slot: "arma", raridade: 1, simbolo: "刀", cor: "#9fd0ff", golpe: [18, "corte", "corte"], habilidade: ["Corte da Chuva", 7, 32, "corte", "corte"], frase: "A katana de Tashigi." },
  { chave: "op_kitetsu", nome: "Sandai Kitetsu", slot: "arma", raridade: 2, simbolo: "刃", cor: "#ff8a8a", golpe: [22, "corte", "corte"], sequencia: true, frase: "Espada amaldiçoada que pede sangue." },
  { chave: "op_shusui", nome: "Shusui", slot: "arma", raridade: 3, simbolo: "秋", cor: "#9a7bff", golpe: [26, "corte", "triplo"], habilidade: ["Santoryu: Oni Giri", 9, 44, "corte", "triplo"], frase: "Lâmina negra de Ryuma." },
  { chave: "op_enma", nome: "Enma", slot: "arma", raridade: 4, simbolo: "閻", cor: "#c05bff", golpe: [30, "corte", "onda"], habilidade: ["Kyutoryu: Asura", 12, 54, "corte", "triplo"], formas: [["Asura", 12, 14, 3, 2, 6, { aura: "#b06bff", camadas: ["vapor", "marcas"], escala: 1.06, particula: "fumaca" }]], frase: "Suga o Haki de quem a empunha." },
  { chave: "op_yoru", nome: "Yoru", slot: "arma", raridade: 4, simbolo: "†", cor: "#7cffb2", golpe: [32, "corte", "onda"], habilidade: ["Corte Supremo", 12, 56, "corte", "onda", 360], frase: "A espada negra de Mihawk." },
  { chave: "op_clima", nome: "Clima-Tact", slot: "arma", raridade: 2, simbolo: "☂", cor: "#6fd3ff", golpe: [17, "energia", "estocada"], habilidade: ["Thunder Lance Tempo", 8, 40, "energia", "raio-ceu"], frase: "Bastão meteorológico da Nami." },
  { chave: "op_kabuto", nome: "Kabuto", slot: "arma", raridade: 1, simbolo: "⟟", cor: "#ffb15c", golpe: [17, "projetil", "tiro"], habilidade: ["Estrela de Fogo", 6, 30, "fogo", "tiro"], frase: "O estilingue do Sogeking." },
  { chave: "op_jitte", nome: "Jitte de Kairoseki", slot: "arma", raridade: 1, simbolo: "⊥", cor: "#c7d5e0", golpe: [17, "impacto", "estocada"], contra: 6, frase: "A arma de Smoker anula frutas." },
  { chave: "op_bisento", nome: "Bisento do Barba Branca", slot: "arma", raridade: 3, simbolo: "⚓", cor: "#ffe9b0", golpe: [28, "corte", "investida"], contra: 10, frase: "A naginata do homem mais forte do mundo." },
  { chave: "op_kanabo", nome: "Hassaikai", slot: "arma", raridade: 4, simbolo: "棍", cor: "#8fb2ff", golpe: [33, "impacto", "investida"], habilidade: ["Raimei Hakke", 13, 58, "impacto", "investida", 380], frase: "O kanabō de Kaido." },
  { chave: "op_kiribachi", nome: "Kiribachi", slot: "arma", raridade: 2, simbolo: "⋈", cor: "#5ec9ff", golpe: [23, "corte", "estocada"], exclusivo: true, frase: "A espada-serra de Arlong." },
  { chave: "op_garras_kuro", nome: "Garras do Gato", slot: "arma", raridade: 1, simbolo: "≢", cor: "#d9d9ff", golpe: [18, "corte", "garras"], sequencia: true, exclusivo: true, frase: "Dez lâminas nas luvas de Kuro." },
  { chave: "op_espada_king", nome: "Espada de Lunaria", slot: "arma", raridade: 3, simbolo: "♆", cor: "#ff7a3d", golpe: [27, "fogo", "corte"], habilidade: ["Corte em Chamas", 9, 45, "fogo", "chamas"], exclusivo: true, frase: "A lâmina de King, o Incêndio." },

  // ---- Frutas e técnicas ----
  { chave: "op_gura", nome: "Gura Gura no Mi", slot: "poder", raridade: 4, simbolo: "震", cor: "#e8f4ff", habilidade: ["Kabutowari", 13, 58, "impacto", "tremor", 420], frase: "A fruta que racha o mundo." },
  { chave: "op_yami", nome: "Yami Yami no Mi", slot: "poder", raridade: 4, simbolo: "闇", cor: "#9b6bff", habilidade: ["Kurouzu", 11, 52, "sombra", "vortice"], especial: ["Buraku Hōru", 9, "sombra"], frase: "Escuridão que puxa tudo." },
  { chave: "op_suna", nome: "Suna Suna no Mi", slot: "poder", raridade: 3, simbolo: "砂", cor: "#f2c77a", habilidade: ["Sables", 9, 44, "energia", "vortice"], especial: ["Corpo de Areia", 8, "areia"], exclusivo: true, frase: "A fruta de Crocodile." },
  { chave: "op_magu", nome: "Magu Magu no Mi", slot: "poder", raridade: 4, simbolo: "熔", cor: "#ff5a2c", habilidade: ["Dai Funka", 12, 56, "fogo", "punhos"], exclusivo: true, frase: "Magma que queima até o fogo." },
  { chave: "op_pika", nome: "Pika Pika no Mi", slot: "poder", raridade: 4, simbolo: "光", cor: "#fff27a", habilidade: ["Yasakani no Magatama", 12, 54, "energia", "chuva"], especial: ["Velocidade da Luz", 9, "luz"], exclusivo: true, frase: "A fruta do almirante Kizaru." },
  { chave: "op_doku", nome: "Doku Doku no Mi", slot: "poder", raridade: 3, simbolo: "毒", cor: "#b65cff", habilidade: ["Hydra", 9, 45, "sombra", "veneno"], frase: "Veneno de Magellan." },
  { chave: "op_ito", nome: "Ito Ito no Mi", slot: "poder", raridade: 3, simbolo: "糸", cor: "#ff8fd8", habilidade: ["Overheat", 9, 44, "corte", "fios"], frase: "Fios de Doflamingo." },
  { chave: "op_ope", nome: "Ope Ope no Mi", slot: "poder", raridade: 3, simbolo: "▣", cor: "#7ad7ff", habilidade: ["Gamma Knife", 9, 43, "corte", "triplo"], especial: ["Shambles", 8, "teleporte"], frase: "A Room de Trafalgar Law." },
  { chave: "op_moku", nome: "Moku Moku no Mi", slot: "poder", raridade: 2, simbolo: "煙", cor: "#d8dde2", habilidade: ["White Blow", 7, 36, "impacto", "vortice"], especial: ["Corpo de Fumaça", 7, "fumaca"], frase: "A fumaça de Smoker." },
  { chave: "op_bari", nome: "Bari Bari no Mi", slot: "poder", raridade: 2, simbolo: "▢", cor: "#9ef0ff", habilidade: ["Barrier Crash", 7, 34, "impacto", "investida"], especial: ["Barreira", 6, "escudo"], frase: "Barreiras de Bartolomeo." },
  { chave: "op_hana", nome: "Hana Hana no Mi", slot: "poder", raridade: 2, simbolo: "✿", cor: "#ff9fd0", habilidade: ["Clutch", 7, 37, "impacto", "garras"], frase: "Braços florescem em qualquer lugar." },
  { chave: "op_supa", nome: "Supa Supa no Mi", slot: "poder", raridade: 2, simbolo: "⫽", cor: "#c9d6e6", habilidade: ["Atomic Spa", 8, 38, "corte", "corte"], exclusivo: true, frase: "O corpo-lâmina de Mr. 1." },
  { chave: "op_nikyu", nome: "Nikyu Nikyu no Mi", slot: "poder", raridade: 3, simbolo: "✋", cor: "#ffc2e0", habilidade: ["Ursus Shock", 9, 43, "impacto", "esfera"], especial: ["Repelir", 8, "escudo"], frase: "As patas de Kuma." },
  { chave: "op_uo", nome: "Uo Uo no Mi: Dragão Azul", slot: "poder", raridade: 4, simbolo: "龍", cor: "#5fa8ff", habilidade: ["Bolo Breath", 12, 57, "fogo", "chamas", 400], exclusivo: true, frase: "A fruta de Kaido." },
  { chave: "op_diable", nome: "Diable Jambe", slot: "poder", raridade: 3, simbolo: "脚", cor: "#ff7a45", habilidade: ["Concassé", 9, 44, "fogo", "chamas"], formas: [["Ifrit Jambe", 12, 14, 3, 2, 6, { aura: "#5fb7ff", corpo: "#1d3550", borda: "#9fd8ff", camadas: ["chamas"], particula: "brasa" }]], frase: "Os chutes flamejantes de Sanji." },
  { chave: "op_karate", nome: "Karatê dos Homens-Peixe", slot: "poder", raridade: 2, simbolo: "魚", cor: "#4fd1c5", habilidade: ["Corrente de Mil Tijolos", 7, 37, "impacto", "onda"], frase: "Golpes que passam pela água do corpo." },
  { chave: "op_rokushiki", nome: "Rokushiki", slot: "poder", raridade: 2, simbolo: "六", cor: "#f4f4f4", habilidade: ["Shigan", 7, 36, "impacto", "estocada"], especial: ["Soru", 7, "teleporte"], esquiva: 8, frase: "As seis técnicas da CP9." },
  { chave: "op_nami_zeus", nome: "Zeus", slot: "poder", raridade: 3, simbolo: "☁", cor: "#ffe066", habilidade: ["Thunderbolt Tempo", 9, 46, "energia", "raio-ceu"], frase: "A nuvem de trovão que mudou de dona." },

  // ---- Passivas ----
  { chave: "op_haki_rei", nome: "Haki do Rei", slot: "passiva", raridade: 4, simbolo: "王", cor: "#ff4f6d", atk: 6, res: 10, especial: ["Intimidação do Rei", 8, "intimidacao"], frase: "Vontade que derruba os fracos." },
  { chave: "op_kairoseki", nome: "Algema de Kairoseki", slot: "passiva", raridade: 2, simbolo: "◫", cor: "#b5c7d3", def: 3, barreira: 12, frase: "Pedra do mar presa ao pulso." },
  { chave: "op_vivre", nome: "Vivre Card", slot: "passiva", raridade: 1, simbolo: "▭", cor: "#f1ead4", res: 9, frase: "Papel que aponta para um amigo." },
  { chave: "op_log", nome: "Log Pose", slot: "passiva", raridade: 1, simbolo: "⌖", cor: "#8fe0ff", previsao: true, frase: "Bússola da Grand Line." },
  { chave: "op_denden", nome: "Den Den Mushi", slot: "passiva", raridade: 0, simbolo: "◎", cor: "#b8f28d", def: 1, res: 5, frase: "Caracol telefone." },
  { chave: "op_bandeira", nome: "Jolly Roger", slot: "passiva", raridade: 2, simbolo: "☠", cor: "#f2f2f2", atk: 5, contra: 6, frase: "A bandeira do bando." },
  { chave: "op_lunaria", nome: "Asas de Lunaria", slot: "passiva", raridade: 3, simbolo: "⋎", cor: "#ffb36b", res: 10, barreira: 14, frase: "Chamas nas costas de King." },

  // ---- Roupas ----
  { chave: "op_chapeu", nome: "Chapéu de Palha", slot: "cabeca", raridade: 3, simbolo: "◠", cor: "#ffd66b", atk: 6, res: 10, frase: "Promessa a Shanks." },
  { chave: "op_bandana", nome: "Bandana do Zoro", slot: "cabeca", raridade: 1, simbolo: "▬", cor: "#4b6b45", atk: 3, res: 5, frase: "Amarrada antes das lutas sérias." },
  { chave: "op_oculos", nome: "Óculos de Atirador", slot: "cabeca", raridade: 2, simbolo: "◎", cor: "#ffcf6b", atk: 2, res: 4, critico: 10, frase: "Mira do Sogeking." },
  { chave: "op_casaco_justica", nome: "Casaco da Justiça", slot: "tronco", raridade: 2, simbolo: "正", cor: "#eaf2ff", def: 8, res: 6, guarda: 3, frase: "Casaco dos oficiais da Marinha." },
  { chave: "op_terno", nome: "Terno do Sanji", slot: "tronco", raridade: 1, simbolo: "♠", cor: "#3f4a63", atk: 3, def: 4, frase: "Sempre alinhado." },
  { chave: "op_capa", nome: "Capa de Capitão", slot: "tronco", raridade: 3, simbolo: "♜", cor: "#d14848", atk: 6, def: 7, res: 6, frase: "Sobre os ombros, como um Yonkou." },
  { chave: "op_bermuda", nome: "Bermuda Jeans", slot: "calca", raridade: 0, simbolo: "∏", cor: "#5c8ad6", def: 1, res: 5, frase: "Feita para navegar." },
  { chave: "op_calcao", nome: "Calção do Franky", slot: "calca", raridade: 1, simbolo: "★", cor: "#5fd0ff", def: 4, res: 4, frase: "SUPER!" },
  { chave: "op_sandalia", nome: "Sandálias de Palha", slot: "pes", raridade: 0, simbolo: "⌓", cor: "#d9b77a", atk: 1, res: 5, frase: "Leves no convés." },
  { chave: "op_geppo", nome: "Botas do Geppo", slot: "pes", raridade: 2, simbolo: "⇈", cor: "#e9f0ff", def: 4, res: 9, frase: "Chutes no ar para subir." },

  // ---- Consumíveis ----
  { chave: "op_tangerina", nome: "Tangerinas da Nami", slot: "consumivel", raridade: 0, simbolo: "●", cor: "#ffa53d", cura: 22, carga: 4 },
  { chave: "op_cola", nome: "Cola do Franky", slot: "consumivel", raridade: 0, simbolo: "▯", cor: "#a35b2a", cura: 12, carga: 12 },
  { chave: "op_carne", nome: "Carne com Osso", slot: "consumivel", raridade: 1, simbolo: "♨", cor: "#e07a4f", cura: 40, carga: 6 },
  { chave: "op_rumble", nome: "Rumble Ball", slot: "consumivel", raridade: 2, simbolo: "◍", cor: "#ffe07a", cura: 30, carga: 20 },
  { chave: "op_bento", nome: "Bentô do Sanji", slot: "consumivel", raridade: 2, simbolo: "◰", cor: "#ffd39a", cura: 55, carga: 14 },
];
