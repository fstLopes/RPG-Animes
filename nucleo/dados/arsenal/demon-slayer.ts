// Itens de Demon Slayer das torres de anime (além dos 16 da torre clássica).
import type { DefinicaoDeItem } from "./definicao.ts";

export const arsenalDemonSlayer: readonly DefinicaoDeItem[] = [
  // ---- Armas ----
  { chave: "ds_espada_treino", nome: "Nichirin de Treino", slot: "arma", raridade: 0, simbolo: "刀", cor: "#c7d0db", golpe: [15, "corte", "corte"], frase: "A primeira lâmina de um caçador." },
  { chave: "ds_kunai_glicinia", nome: "Kunais de Glicínia", slot: "arma", raridade: 1, simbolo: "藤", cor: "#c69bff", golpe: [17, "projetil", "arremesso"], frase: "Veneno que demônios temem." },
  { chave: "ds_espada_shinobu", nome: "Espada-Ferrão de Shinobu", slot: "arma", raridade: 2, simbolo: "蝶", cor: "#d79cff", golpe: [18, "sombra", "estocada"], habilidade: ["Dança do Ferrão", 7, 38, "sombra", "estocada"], frase: "Fina demais para cortar, perfeita para envenenar." },
  { chave: "ds_laminas_inosuke", nome: "Lâminas Serrilhadas", slot: "arma", raridade: 2, simbolo: "猪", cor: "#9fc3e6", golpe: [21, "corte", "garras"], sequencia: true, frase: "As duas espadas lascadas de Inosuke." },
  { chave: "ds_espingarda", nome: "Espingarda de Genya", slot: "arma", raridade: 2, simbolo: "銃", cor: "#b8a07a", golpe: [23, "projetil", "tiro"], frase: "Balas de nichirin." },
  { chave: "ds_nichirin_negra", nome: "Nichirin Negra", slot: "arma", raridade: 3, simbolo: "黒", cor: "#ff5a4a", golpe: [25, "corte", "corte"], sequencia: true, formas: [["Lâmina Vermelha", 10, 12, 2, 2, 5, { aura: "#ff3b3b", camadas: ["chamas"], particula: "brasa" }]], frase: "A lâmina de Tanjiro." },
  { chave: "ds_cutelos", nome: "Cutelos de Uzui", slot: "arma", raridade: 3, simbolo: "音", cor: "#ffd36b", golpe: [26, "fogo", "triplo"], habilidade: ["Som: Estrondo", 9, 44, "fogo", "explosao"], frase: "Dois cutelos presos por corrente." },
  { chave: "ds_chicote", nome: "Espada-Chicote de Mitsuri", slot: "arma", raridade: 3, simbolo: "恋", cor: "#ff9fcf", golpe: [24, "corte", "fios"], habilidade: ["Chicote Flexível", 8, 40, "corte", "espiral"], frase: "Fina e flexível como fita." },
  { chave: "ds_espada_rengoku", nome: "Espada de Rengoku", slot: "arma", raridade: 3, simbolo: "炎", cor: "#ff8a3d", golpe: [26, "fogo", "corte"], habilidade: ["Purgatório", 10, 48, "fogo", "chamas"], frase: "Coração em chamas." },
  { chave: "ds_mangual", nome: "Mangual de Himejima", slot: "arma", raridade: 4, simbolo: "岩", cor: "#e2b98a", golpe: [31, "impacto", "investida"], habilidade: ["Pedra: Volume Final", 12, 55, "impacto", "tremor"], frase: "Machado e bola de ferro numa corrente." },
  { chave: "ds_foices_gyutaro", nome: "Foices de Sangue", slot: "arma", raridade: 3, simbolo: "鎌", cor: "#ff4f6d", golpe: [27, "sombra", "disco"], habilidade: ["Foices Voadoras", 10, 46, "sombra", "disco"], exclusivo: true, frase: "As foices de Gyutaro." },
  { chave: "ds_lamina_carne", nome: "Lâmina de Carne", slot: "arma", raridade: 4, simbolo: "月", cor: "#c79bff", golpe: [32, "corte", "garras"], habilidade: ["Lua: Décima Sexta Forma", 12, 55, "corte", "garras", 360], exclusivo: true, frase: "A espada cheia de olhos de Kokushibo." },
  { chave: "ds_yoriichi", nome: "Nichirin de Yoriichi", slot: "arma", raridade: 4, simbolo: "日", cor: "#ffb347", golpe: [33, "fogo", "triplo"], habilidade: ["Treze Formas", 13, 58, "fogo", "arco"], exclusivo: true, frase: "A lâmina que Muzan teme." },

  // ---- Respirações e artes de sangue ----
  { chave: "ds_resp_flor", nome: "Respiração da Flor", slot: "poder", raridade: 2, simbolo: "花", cor: "#ffb3d9", habilidade: ["Pêssego Pendente", 7, 37, "corte", "triplo"], frase: "A respiração de Kanao." },
  { chave: "ds_resp_serpente", nome: "Respiração da Serpente", slot: "poder", raridade: 2, simbolo: "蛇", cor: "#b6a2ff", habilidade: ["Serpente Sinuosa", 7, 38, "corte", "onda"], frase: "A respiração de Obanai." },
  { chave: "ds_resp_amor", nome: "Respiração do Amor", slot: "poder", raridade: 2, simbolo: "♡", cor: "#ff8fc8", habilidade: ["Gato Apaixonado", 8, 39, "corte", "espiral"], frase: "A respiração de Mitsuri." },
  { chave: "ds_resp_som", nome: "Respiração do Som", slot: "poder", raridade: 3, simbolo: "♪", cor: "#ffd36b", habilidade: ["Partitura Explosiva", 9, 44, "fogo", "explosao"], frase: "A respiração de Uzui." },
  { chave: "ds_arte_sono", nome: "Arte de Sangue: Sono", slot: "poder", raridade: 2, simbolo: "夢", cor: "#c69bff", habilidade: ["Pesadelo Forçado", 7, 34, "sombra", "vortice"], especial: ["Sonho Hipnótico", 8, "sombra"], exclusivo: true, frase: "A arte de Enmu." },
  { chave: "ds_arte_tambor", nome: "Arte de Sangue: Tambores", slot: "poder", raridade: 3, simbolo: "鼓", cor: "#ffb36b", habilidade: ["Garras do Tambor", 9, 42, "corte", "garras"], especial: ["Girar o Quarto", 8, "teleporte"], exclusivo: true, frase: "A arte de Kyogai." },
  { chave: "ds_arte_fios", nome: "Arte de Sangue: Fios", slot: "poder", raridade: 3, simbolo: "蜘", cor: "#ff6b8a", habilidade: ["Gaiola de Fios", 9, 44, "corte", "fios"], exclusivo: true, frase: "A arte de Rui." },
  { chave: "ds_arte_obi", nome: "Arte de Sangue: Faixas Obi", slot: "poder", raridade: 3, simbolo: "帯", cor: "#ff7aa8", habilidade: ["Dança das Faixas", 9, 43, "corte", "fios"], frase: "As faixas de Daki." },
  { chave: "ds_arte_jarros", nome: "Arte de Sangue: Jarros", slot: "poder", raridade: 3, simbolo: "壺", cor: "#7ad7c9", habilidade: ["Mil Agulhas", 9, 42, "projetil", "chuva"], frase: "A arte de Gyokko." },
  { chave: "ds_nezuko", nome: "Chamas Sangrentas", slot: "poder", raridade: 3, simbolo: "爆", cor: "#ff6aa8", habilidade: ["Chama Explosiva", 9, 45, "fogo", "chamas"], formas: [["Forma Desperta", 11, 13, 3, 2, 5, { aura: "#ff6aa8", camadas: ["marcas", "chifre"], particula: "brasa" }]], frase: "O sangue de Nezuko queima demônios." },
  { chave: "ds_arte_gelo", nome: "Arte de Sangue: Gelo", slot: "poder", raridade: 4, simbolo: "氷", cor: "#9fe8ff", habilidade: ["Lótus Congelado", 11, 53, "energia", "chuva"], especial: ["Névoa Gelada", 9, "gelo"], frase: "A arte de Doma." },
  { chave: "ds_arte_destrutiva", nome: "Arte de Sangue: Destruição", slot: "poder", raridade: 4, simbolo: "破", cor: "#7ab8ff", habilidade: ["Estrela Destrutiva", 11, 54, "impacto", "punhos"], exclusivo: true, frase: "Os punhos de Akaza." },
  { chave: "ds_biwa", nome: "Biwa de Nakime", slot: "poder", raridade: 3, simbolo: "琵", cor: "#e6c3ff", habilidade: ["Castelo Dobrado", 9, 40, "sombra", "pilar"], especial: ["Portas do Castelo", 8, "teleporte"], frase: "Cada nota muda o castelo." },

  // ---- Passivas ----
  { chave: "ds_corvo", nome: "Corvo Kasugai", slot: "passiva", raridade: 1, simbolo: "烏", cor: "#8aa0c8", previsao: true, frase: "Grita a próxima missão." },
  { chave: "ds_incenso", nome: "Incenso de Glicínia", slot: "passiva", raridade: 1, simbolo: "香", cor: "#c69bff", def: 2, res: 8, frase: "Demônios evitam o cheiro." },
  { chave: "ds_cabaca", nome: "Cabaça de Treino", slot: "passiva", raridade: 1, simbolo: "◖", cor: "#e8c27a", res: 9, frase: "Sopre até ela estourar." },
  { chave: "ds_concentracao", nome: "Respiração Total Concentrada", slot: "passiva", raridade: 2, simbolo: "息", cor: "#9fe0ff", atk: 2, res: 10, frase: "Respirar assim até dormindo." },
  { chave: "ds_caixa", nome: "Caixa da Nezuko", slot: "passiva", raridade: 3, simbolo: "箱", cor: "#c58a5a", res: 6, barreira: 16, frase: "Leve sempre nas costas." },
  { chave: "ds_marca", nome: "Marca do Caçador", slot: "passiva", raridade: 4, simbolo: "痣", cor: "#ff5a3c", res: 8, formas: [["Marca do Caçador", 12, 15, 3, 2, 7, { aura: "#ff5a3c", camadas: ["marcas", "chamas"], particula: "brasa" }, { critico: 15 }]], frase: "Desperta perto do limite." },
  { chave: "ds_mundo", nome: "Mundo Transparente", slot: "passiva", raridade: 4, simbolo: "透", cor: "#e8f6ff", atk: 6, critico: 20, esquiva: 8, frase: "Ver através do corpo do inimigo." },

  // ---- Roupas ----
  { chave: "ds_mascara_hyottoko", nome: "Máscara Hyottoko", slot: "cabeca", raridade: 0, simbolo: "◔", cor: "#f2e6d0", def: 2, res: 3, frase: "A máscara dos ferreiros." },
  { chave: "ds_mascara_javali", nome: "Máscara de Javali", slot: "cabeca", raridade: 1, simbolo: "猪", cor: "#9fb3c8", atk: 4, res: 4, frase: "Inosuke nunca tira." },
  { chave: "ds_bandana_uzui", nome: "Bandana de Joias", slot: "cabeca", raridade: 2, simbolo: "✦", cor: "#ffd36b", atk: 5, res: 7, frase: "Extravagante!" },
  { chave: "ds_haori_giyu", nome: "Haori Meio a Meio", slot: "tronco", raridade: 2, simbolo: "▚", cor: "#7aa8d6", def: 8, res: 6, frase: "Metade era da irmã de Giyu." },
  { chave: "ds_haori_borboleta", nome: "Haori de Borboleta", slot: "tronco", raridade: 2, simbolo: "蝶", cor: "#d79cff", def: 6, res: 8, frase: "Herança da família Kocho." },
  { chave: "ds_haori_rengoku", nome: "Haori de Chamas", slot: "tronco", raridade: 3, simbolo: "炎", cor: "#ff8a3d", atk: 6, def: 7, res: 6, frase: "O manto do Pilar das Chamas." },
  { chave: "ds_calca_treino", nome: "Calça de Treino", slot: "calca", raridade: 0, simbolo: "∏", cor: "#5a6070", def: 2, res: 3, frase: "Gasta de tanto correr na montanha." },
  { chave: "ds_hakama", nome: "Hakama do Pilar", slot: "calca", raridade: 2, simbolo: "袴", cor: "#3c4660", def: 6, res: 7, frase: "Uniforme dos nove Pilares." },
  { chave: "ds_waraji", nome: "Waraji de Viagem", slot: "pes", raridade: 0, simbolo: "⌓", cor: "#cfb07a", atk: 1, res: 5, frase: "Sandálias de palha." },
  { chave: "ds_tabi", nome: "Tabi do Pilar", slot: "pes", raridade: 2, simbolo: "足", cor: "#eceff4", def: 5, res: 8, frase: "Passos sem som." },

  // ---- Consumíveis ----
  { chave: "ds_onigiri", nome: "Onigiri", slot: "consumivel", raridade: 0, simbolo: "△", cor: "#f2f2f2", cura: 20, carga: 5 },
  { chave: "ds_cha", nome: "Chá de Glicínia", slot: "consumivel", raridade: 1, simbolo: "茶", cor: "#b98aff", cura: 28, carga: 12 },
  { chave: "ds_tempura", nome: "Tempurá de Batata-Doce", slot: "consumivel", raridade: 1, simbolo: "芋", cor: "#e8a64f", cura: 35, carga: 8 },
  { chave: "ds_remedio", nome: "Remédio de Shinobu", slot: "consumivel", raridade: 2, simbolo: "薬", cor: "#8efdc7", cura: 50, carga: 12 },
];
