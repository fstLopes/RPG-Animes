// Itens de Dragon Ball das torres de anime (além dos 21 da torre clássica).
import type { DefinicaoDeItem } from "./definicao.ts";

export const arsenalDragonBall: readonly DefinicaoDeItem[] = [
  // ---- Armas ----
  { chave: "db_rifle", nome: "Rifle da Red Ribbon", slot: "arma", raridade: 1, simbolo: "R", cor: "#ff5a5a", golpe: [18, "projetil", "tiro"], frase: "Armamento do exército Red Ribbon." },
  { chave: "db_katana", nome: "Katana do Yajirobe", slot: "arma", raridade: 1, simbolo: "刀", cor: "#d6dde6", golpe: [18, "corte", "corte"], frase: "Cortou a cauda do Vegeta." },
  { chave: "db_nyoibo", nome: "Nyoibo", slot: "arma", raridade: 2, simbolo: "棒", cor: "#ff7a45", golpe: [20, "impacto", "esticar"], habilidade: ["Estique, Nyoibo!", 7, 36, "impacto", "esticar"], frase: "O bastão mágico que cresce." },
  { chave: "db_espada_trunks", nome: "Espada do Trunks", slot: "arma", raridade: 3, simbolo: "剣", cor: "#9fc8ff", golpe: [27, "corte", "triplo"], habilidade: ["Corte do Futuro", 10, 46, "corte", "triplo"], frase: "Cortou Freeza em pedaços." },
  { chave: "db_espada_z", nome: "Espada Z", slot: "arma", raridade: 3, simbolo: "Z", cor: "#c8d6ff", golpe: [28, "corte", "corte"], sequencia: true, frase: "Tão pesada que só Gohan levantou." },
  { chave: "db_espada_dabura", nome: "Espada de Dabura", slot: "arma", raridade: 3, simbolo: "魔", cor: "#ff6b6b", golpe: [27, "corte", "estocada"], contra: 8, exclusivo: true, frase: "A lâmina do Rei Demônio." },

  // ---- Técnicas ----
  { chave: "db_taiyoken", nome: "Taiyoken", slot: "poder", raridade: 1, simbolo: "☀", cor: "#fff5a8", habilidade: ["Flash Solar", 5, 26, "energia", "explosao"], especial: ["Taiyoken", 6, "luz"], frase: "Um clarão que cega." },
  { chave: "db_dodonpa", nome: "Dodonpa", slot: "poder", raridade: 2, simbolo: "指", cor: "#ffde7a", habilidade: ["Dodonpa", 7, 38, "energia", "raio"], exclusivo: true, frase: "O raio do dedo de Tao Pai Pai." },
  { chave: "db_masenko", nome: "Masenko", slot: "poder", raridade: 2, simbolo: "魔", cor: "#ffd36b", habilidade: ["Masenko-ha", 8, 39, "energia", "feixe"], frase: "A técnica que Piccolo ensinou a Gohan." },
  { chave: "db_bakuhatsuha", nome: "Bakuhatsuha", slot: "poder", raridade: 2, simbolo: "爆", cor: "#ffb36b", habilidade: ["Bakuhatsuha", 8, 38, "energia", "explosao"], exclusivo: true, frase: "Nappa explode a cidade com dois dedos." },
  { chave: "db_kaioken", nome: "Kaioken", slot: "poder", raridade: 3, simbolo: "界", cor: "#ff4040", habilidade: ["Punho do Kaioh", 8, 40, "impacto", "punhos"], formas: [["Kaioken x2", 6, 7, 0, 0, 2, { aura: "#ff4040", corpo: "#5a1c1c", camadas: [], particula: "faisca" }], ["Kaioken x10", 10, 12, 0, 1, 5, { aura: "#ff2a2a", corpo: "#621818", borda: "#ff8a8a", camadas: ["vapor"], particula: "faisca" }], ["Kaioken x20", 14, 17, 0, 2, 9, { aura: "#ff1a3a", corpo: "#6a1022", borda: "#ff9a9a", camadas: ["vapor", "chamas"], escala: 1.05, particula: "brasa" }, { critico: 10 }]], frase: "Multiplica o ki do corpo." },
  { chave: "db_kikoho", nome: "Kikōhō", slot: "poder", raridade: 3, simbolo: "△", cor: "#fff0a8", habilidade: ["Kikōhō", 10, 46, "energia", "explosao"], frase: "A técnica triangular de Tenshinhan." },
  { chave: "db_raio_morte", nome: "Raio da Morte", slot: "poder", raridade: 3, simbolo: "⋅", cor: "#ff6bd1", habilidade: ["Death Beam", 9, 45, "energia", "tiro"], frase: "Um disparo fino como agulha." },
  { chave: "db_mafuba", nome: "Mafūba", slot: "poder", raridade: 3, simbolo: "封", cor: "#9fffb8", habilidade: ["Onda Seladora", 9, 40, "sombra", "vortice"], especial: ["Mafūba", 10, "sombra"], frase: "Sela o demônio num jarro." },
  { chave: "db_teleporte", nome: "Teletransporte", slot: "poder", raridade: 3, simbolo: "瞬", cor: "#9ff2ff", habilidade: ["Kamehameha Instantâneo", 8, 40, "impacto", "investida"], especial: ["Teletransporte", 8, "teleporte"], esquiva: 8, frase: "Dois dedos na testa." },
  { chave: "db_troca", nome: "Troca de Corpos", slot: "poder", raridade: 3, simbolo: "換", cor: "#c69bff", habilidade: ["Raio do Capitão", 8, 35, "energia", "raio"], especial: ["Troca de Corpos", 9, "teleporte"], exclusivo: true, frase: "A técnica do Capitão Ginyu." },
  { chave: "db_doce", nome: "Raio de Doce", slot: "poder", raridade: 4, simbolo: "飴", cor: "#ff8fd8", habilidade: ["Raio de Doce", 11, 52, "energia", "raio"], especial: ["Corpo Elástico", 9, "fumaca"], exclusivo: true, frase: "Transforma qualquer um em chocolate." },
  { chave: "db_supernova", nome: "Supernova", slot: "poder", raridade: 4, simbolo: "✹", cor: "#ffb347", habilidade: ["Supernova", 12, 56, "energia", "esfera", 420], exclusivo: true, frase: "A esfera mortal de Freeza." },
  { chave: "db_fusao", nome: "Dança da Fusão", slot: "poder", raridade: 4, simbolo: "合", cor: "#ffd36b", habilidade: ["Super Ataque Kamikaze", 11, 50, "energia", "esfera"], formas: [["Gotenks", 15, 18, 3, 2, 10, { aura: "#ffd36b", camadas: ["cabelo-dourado", "cabelo-erguido"], particula: "bolha" }]], frase: "Fu... são... HA!" },

  // ---- Passivas ----
  { chave: "db_radar", nome: "Radar do Dragão", slot: "passiva", raridade: 1, simbolo: "⌖", cor: "#9fffb8", previsao: true, frase: "Mostra onde estão as esferas." },
  { chave: "db_gravidade", nome: "Câmara de Gravidade", slot: "passiva", raridade: 2, simbolo: "G", cor: "#9fb9ff", atk: 5, res: 7, frase: "Treino em 300 vezes a gravidade." },
  { chave: "db_barreira", nome: "Barreira de Ki", slot: "passiva", raridade: 2, simbolo: "◯", cor: "#a8e8ff", def: 3, barreira: 14, frase: "Uma cúpula de energia." },
  { chave: "db_sala_tempo", nome: "Sala do Espírito e do Tempo", slot: "passiva", raridade: 3, simbolo: "時", cor: "#f2f2f2", atk: 8, res: 8, frase: "Um ano de treino em um dia." },
  { chave: "db_cauda", nome: "Cauda Saiyajin", slot: "passiva", raridade: 3, simbolo: "∿", cor: "#c58a5a", res: 6, formas: [["Oozaru", 12, 15, 4, 1, 6, { aura: "#ffcf8a", corpo: "#5a3a22", borda: "#ffcf8a", camadas: ["orelhas", "garras"], escala: 1.25, particula: "estilhaco" }]], frase: "Olhe para a lua cheia." },
  { chave: "db_regeneracao", nome: "Células de Regeneração", slot: "passiva", raridade: 4, simbolo: "細", cor: "#9fff7a", res: 10, regeneracao: 8, exclusivo: true, frase: "As células de Piccolo dentro de Cell." },
  { chave: "db_esferas", nome: "Esferas do Dragão", slot: "passiva", raridade: 4, simbolo: "★", cor: "#ffb347", atk: 4, res: 14, barreira: 18, frase: "Reúna as sete e faça um pedido." },
  { chave: "db_ssj2", nome: "Despertar Super Saiyajin 2", slot: "passiva", raridade: 4, simbolo: "Ⅱ", cor: "#ffe55c", res: 6, exige: "ki", formas: [["Super Saiyajin 2", 14, 17, 2, 1, 8, { aura: "#ffe55c", corpo: "#3a3320", borda: "#fff2a8", camadas: ["cabelo-dourado", "vapor"], particula: "faisca" }], ["Super Saiyajin 3", 18, 22, 1, 2, 12, { aura: "#ffd02a", corpo: "#3a3018", borda: "#ffe680", camadas: ["cabelo-erguido", "cabelo-dourado", "vapor"], particula: "faisca" }]], frase: "Exige Ki equipado." },
  { chave: "db_ki_divino", nome: "Ki Divino", slot: "passiva", raridade: 4, simbolo: "神", cor: "#4fc8ff", res: 10, formas: [["Super Saiyajin Blue", 16, 20, 5, 2, 12, { aura: "#4fc8ff", corpo: "#1c3550", borda: "#9fe0ff", camadas: ["cabelo-dourado"], particula: "ponto" }], ["Ultra Instinto", 20, 24, 8, 3, 16, { aura: "#e6f2ff", corpo: "#2a2f40", borda: "#ffffff", camadas: ["cabelo-erguido"], particula: "ponto" }, { esquiva: 30 }]], frase: "O ki dos deuses." },

  // ---- Roupas ----
  { chave: "db_faixa", nome: "Faixa de Cabeça", slot: "cabeca", raridade: 0, simbolo: "▬", cor: "#ff6b6b", atk: 2, res: 3, frase: "Para treinar sem suor nos olhos." },
  { chave: "db_turbante", nome: "Turbante do Piccolo", slot: "cabeca", raridade: 1, simbolo: "◓", cor: "#f2f2f2", def: 4, res: 5, frase: "Pesa mais do que parece." },
  { chave: "db_potara", nome: "Brincos Potara", slot: "cabeca", raridade: 4, simbolo: "◐", cor: "#ffd36b", atk: 6, res: 10, formas: [["Vegetto", 18, 22, 6, 2, 14, { aura: "#8fd2ff", corpo: "#1c2a50", borda: "#c8e8ff", camadas: ["cabelo-dourado"], particula: "faisca" }]], frase: "Fusão permanente dos Kaioshins." },
  { chave: "db_gi_kaioh", nome: "Gi do Senhor Kaioh", slot: "tronco", raridade: 3, simbolo: "界", cor: "#ff9a3d", atk: 6, def: 6, res: 8, frase: "Com o símbolo do Outro Mundo." },
  { chave: "db_roupa_kaioshin", nome: "Roupa do Kaioshin", slot: "tronco", raridade: 4, simbolo: "神", cor: "#b98aff", def: 10, res: 12, barreira: 10, frase: "Vestes do deus da criação." },
  { chave: "db_calca_gi", nome: "Calça do Gi", slot: "calca", raridade: 1, simbolo: "∏", cor: "#ff8a3d", def: 3, res: 6, frase: "Larga para chutar alto." },
  { chave: "db_calca_saiyajin", nome: "Calça de Batalha Saiyajin", slot: "calca", raridade: 2, simbolo: "∏", cor: "#3f5fa8", def: 6, res: 7, frase: "Estica com o Oozaru." },
  { chave: "db_botas_gi", nome: "Botas do Gi", slot: "pes", raridade: 0, simbolo: "⌓", cor: "#4f6fd6", def: 1, res: 5, frase: "Botas azuis de treino." },

  // ---- Consumíveis ----
  { chave: "db_bolinhos", nome: "Bolinhos da Chi-Chi", slot: "consumivel", raridade: 0, simbolo: "●", cor: "#f2e6d0", cura: 22, carga: 5 },
  { chave: "db_agua_karin", nome: "Água Sagrada do Karin", slot: "consumivel", raridade: 1, simbolo: "雫", cor: "#9fe8ff", cura: 30, carga: 14 },
  { chave: "db_agua_ultra", nome: "Água Ultra Divina", slot: "consumivel", raridade: 3, simbolo: "✧", cor: "#c9a8ff", cura: 70, carga: 25 },
];
