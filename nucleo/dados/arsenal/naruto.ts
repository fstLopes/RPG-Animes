// Itens de Naruto das torres de anime (além dos 9 da torre clássica).
import type { DefinicaoDeItem } from "./definicao.ts";

export const arsenalNaruto: readonly DefinicaoDeItem[] = [
  // ---- Armas ----
  { chave: "nt_tanto", nome: "Tantō da ANBU", slot: "arma", raridade: 1, simbolo: "匕", cor: "#d6e2ef", golpe: [17, "corte", "corte"], sequencia: true, frase: "Lâmina curta dos esquadrões secretos." },
  { chave: "nt_kunai_exp", nome: "Kunai com Selo Explosivo", slot: "arma", raridade: 1, simbolo: "爆", cor: "#ff9a4d", golpe: [18, "fogo", "arremesso"], frase: "Arremesse e afaste-se." },
  { chave: "nt_fuuma", nome: "Fuuma Shuriken", slot: "arma", raridade: 1, simbolo: "卍", cor: "#c5ced8", golpe: [19, "projetil", "arremesso"], frase: "Shuriken gigante de quatro lâminas." },
  { chave: "nt_leque", nome: "Leque de Temari", slot: "arma", raridade: 2, simbolo: "扇", cor: "#a7f0b5", golpe: [19, "energia", "vortice"], habilidade: ["Grande Foice de Vento", 8, 40, "corte", "vortice"], frase: "Três luas abertas de vento." },
  { chave: "nt_marionete", nome: "Marionete Karasu", slot: "arma", raridade: 2, simbolo: "傀", cor: "#c08cff", golpe: [21, "projetil", "fios"], habilidade: ["Chuva de Agulhas", 8, 38, "projetil", "chuva"], frase: "A marionete de Kankuro." },
  { chave: "nt_hiramekarei", nome: "Hiramekarei", slot: "arma", raridade: 2, simbolo: "鮃", cor: "#7fdcff", golpe: [22, "corte", "corte"], habilidade: ["Lâmina de Chakra", 8, 38, "corte", "onda"], frase: "Espada gêmea da Névoa." },
  { chave: "nt_kiba", nome: "Espadas Kiba", slot: "arma", raridade: 3, simbolo: "牙", cor: "#8fd6ff", golpe: [26, "energia", "raio"], habilidade: ["Corte Relâmpago", 9, 44, "energia", "raio"], frase: "Lâminas de raio da Névoa." },
  { chave: "nt_kusanagi", nome: "Kusanagi", slot: "arma", raridade: 3, simbolo: "草", cor: "#b9a6ff", golpe: [27, "corte", "estocada"], sequencia: true, frase: "Espada que estende e corta tudo." },
  { chave: "nt_foice", nome: "Foice de Hidan", slot: "arma", raridade: 3, simbolo: "鎌", cor: "#ff6b6b", golpe: [26, "corte", "arremesso"], contra: 10, frase: "Três lâminas presas a um cabo." },
  { chave: "nt_bastao", nome: "Bastão de Enma", slot: "arma", raridade: 3, simbolo: "猿", cor: "#ffcf7a", golpe: [27, "impacto", "esticar"], habilidade: ["Rei Macaco", 9, 44, "impacto", "investida"], frase: "O Rei Macaco do Terceiro Hokage." },
  { chave: "nt_gunbai", nome: "Gunbai de Madara", slot: "arma", raridade: 4, simbolo: "団", cor: "#ff6d5e", golpe: [30, "impacto", "investida"], contra: 12, habilidade: ["Uchiha Kaenjin", 11, 50, "fogo", "chamas"], frase: "O leque de guerra dos Uchiha." },
  { chave: "nt_samehada", nome: "Samehada", slot: "arma", raridade: 4, simbolo: "鮫", cor: "#5f9dff", golpe: [29, "corte", "mordida"], habilidade: ["Devorar Chakra", 11, 50, "corte", "mordida"], exclusivo: true, frase: "A espada viva de Kisame." },

  // ---- Jutsus ----
  { chave: "nt_clones", nome: "Kage Bunshin", slot: "poder", raridade: 1, simbolo: "影", cor: "#ffb35c", habilidade: ["Rajada de Clones", 6, 30, "impacto", "punhos"], especial: ["Substituição", 6, "clone"], frase: "Multi-clones das sombras." },
  { chave: "nt_katon", nome: "Katon: Bola de Fogo", slot: "poder", raridade: 1, simbolo: "火", cor: "#ff7a3d", habilidade: ["Gōkakyū", 6, 33, "fogo", "chamas"], frase: "O jutsu de iniciação dos Uchiha." },
  { chave: "nt_futon", nome: "Fūton: Lâmina de Vento", slot: "poder", raridade: 1, simbolo: "風", cor: "#a1f58b", habilidade: ["Lâmina de Vácuo", 6, 33, "corte", "corte"], frase: "Vento afiado como espada." },
  { chave: "nt_rasengan", nome: "Rasengan", slot: "poder", raridade: 2, simbolo: "螺", cor: "#6fc8ff", habilidade: ["Rasengan", 8, 40, "energia", "esfera"], frase: "Chakra girando na palma da mão." },
  { chave: "nt_chidori", nome: "Chidori", slot: "poder", raridade: 2, simbolo: "千", cor: "#a8e4ff", habilidade: ["Chidori", 8, 41, "energia", "raio"], frase: "Mil pássaros cantando." },
  { chave: "nt_suiton", nome: "Suiton: Dragão de Água", slot: "poder", raridade: 2, simbolo: "水", cor: "#4fb6ff", habilidade: ["Suiryūdan", 8, 39, "energia", "onda"], frase: "Dragão erguido da água." },
  { chave: "nt_sombra", nome: "Sombra Imitadora", slot: "poder", raridade: 2, simbolo: "陰", cor: "#9a8cff", habilidade: ["Estrangulamento da Sombra", 7, 34, "sombra", "fios"], especial: ["Possessão da Sombra", 7, "sombra"], frase: "A técnica do clã Nara." },
  { chave: "nt_juken", nome: "Jūken", slot: "poder", raridade: 2, simbolo: "柔", cor: "#e2dcff", habilidade: ["64 Palmas", 7, 37, "impacto", "estocada"], frase: "O punho gentil dos Hyūga." },
  { chave: "nt_raiton", nome: "Armadura de Raiton", slot: "poder", raridade: 3, simbolo: "雷", cor: "#8fd6ff", habilidade: ["Laço de Relâmpago", 9, 43, "energia", "investida"], formas: [["Armadura de Raiton", 10, 11, 4, 1, 4, { aura: "#8fd6ff", camadas: ["vapor"], particula: "faisca" }]], frase: "A defesa elétrica do Raikage." },
  { chave: "nt_selo", nome: "Selo Amaldiçoado", slot: "poder", raridade: 3, simbolo: "呪", cor: "#8a5cff", habilidade: ["Chidori Nagashi", 9, 42, "sombra", "garras"], formas: [["Selo Nível 2", 11, 13, 2, 1, 4, { aura: "#7a3cff", corpo: "#3a2550", borda: "#b394ff", camadas: ["asa", "marcas"], particula: "fumaca" }]], exclusivo: true, frase: "A marca de Orochimaru." },
  { chave: "nt_areia", nome: "Areia de Gaara", slot: "poder", raridade: 3, simbolo: "砂", cor: "#e8c27a", habilidade: ["Caixão de Areia", 9, 44, "impacto", "vortice"], especial: ["Escudo de Areia", 8, "areia"], exclusivo: true, frase: "A areia que protege sozinha." },
  { chave: "nt_shikotsu", nome: "Shikotsumyaku", slot: "poder", raridade: 3, simbolo: "骨", cor: "#f2eee0", habilidade: ["Dança da Camélia", 9, 45, "corte", "estocada"], exclusivo: true, frase: "Ossos como armas, do clã Kaguya." },
  { chave: "nt_portoes", nome: "Oito Portões", slot: "poder", raridade: 4, simbolo: "門", cor: "#7cff9a", habilidade: ["Lótus Frontal", 10, 46, "impacto", "punhos"], formas: [["Sexto Portão", 10, 12, 0, 1, 5, { aura: "#7cff9a", camadas: ["vapor"], particula: "fumaca" }], ["Oitavo Portão", 16, 20, 0, 3, 10, { aura: "#ff4b4b", corpo: "#5a1f1f", borda: "#ff8f8f", camadas: ["vapor", "chamas"], particula: "brasa" }]], frase: "Abrir os portões custa caro." },
  { chave: "nt_kirin", nome: "Kirin", slot: "poder", raridade: 4, simbolo: "麒", cor: "#bfe6ff", habilidade: ["Kirin", 12, 57, "energia", "raio-ceu", 420], frase: "O trovão do céu, guiado por Sasuke." },
  { chave: "nt_rasenshuriken", nome: "Rasen-Shuriken", slot: "poder", raridade: 4, simbolo: "旋", cor: "#9fe8ff", habilidade: ["Fūton: Rasen-Shuriken", 12, 56, "energia", "disco", 380], frase: "Rasengan com natureza vento." },
  { chave: "nt_amaterasu", nome: "Amaterasu", slot: "poder", raridade: 4, simbolo: "天", cor: "#d0405e", habilidade: ["Chamas Negras", 11, 54, "fogo", "chamas"], frase: "O fogo que não se apaga." },
  { chave: "nt_mokuton", nome: "Mokuton", slot: "poder", raridade: 4, simbolo: "木", cor: "#8fd17a", habilidade: ["Floresta Nativa", 12, 53, "impacto", "pilar"], frase: "O estilo madeira do Primeiro." },
  { chave: "nt_mangekyo", nome: "Mangekyō Sharingan", slot: "poder", raridade: 4, simbolo: "◉", cor: "#ff4a5a", habilidade: ["Tsukuyomi", 11, 50, "sombra", "vortice"], formas: [["Susanoo", 13, 12, 8, 2, 7, { aura: "#8b5cff", camadas: ["asa", "espiral"], escala: 1.12, particula: "estilhaco" }]], exclusivo: true, frase: "Os olhos de Itachi." },
  { chave: "nt_kamui", nome: "Kamui", slot: "poder", raridade: 4, simbolo: "渦", cor: "#ff8a5c", habilidade: ["Dimensão Kamui", 10, 48, "sombra", "vortice"], especial: ["Intangibilidade", 9, "teleporte"], exclusivo: true, frase: "A dimensão de Obito." },
  { chave: "nt_rinnegan", nome: "Rinnegan", slot: "poder", raridade: 4, simbolo: "輪", cor: "#c9a8ff", habilidade: ["Chibaku Tensei", 12, 55, "energia", "explosao"], especial: ["Shinra Tensei", 10, "escudo"], exclusivo: true, frase: "O olho dos Seis Caminhos." },

  // ---- Passivas ----
  { chave: "nt_sharingan", nome: "Sharingan", slot: "passiva", raridade: 2, simbolo: "⦿", cor: "#ff3d4f", atk: 3, previsao: true, esquiva: 10, frase: "Copia e prevê movimentos." },
  { chave: "nt_byakugan", nome: "Byakugan", slot: "passiva", raridade: 2, simbolo: "◌", cor: "#e9e4ff", res: 6, critico: 15, frase: "Vê os pontos de chakra: golpes certeiros." },
  { chave: "nt_pergaminho", nome: "Pergaminho Proibido", slot: "passiva", raridade: 2, simbolo: "巻", cor: "#ffd98a", atk: 4, res: 8, frase: "Técnicas seladas do Hokage." },
  { chave: "nt_sapo", nome: "Contrato dos Sapos", slot: "passiva", raridade: 2, simbolo: "蛙", cor: "#ffb15c", def: 3, res: 10, frase: "Invoque o Monte Myoboku." },
  { chave: "nt_colar", nome: "Colar do Primeiro Hokage", slot: "passiva", raridade: 3, simbolo: "◇", cor: "#7cf0c8", res: 12, barreira: 12, frase: "Cristal que Tsunade deu a Naruto." },

  // ---- Roupas ----
  { chave: "nt_bandana", nome: "Bandana da Folha", slot: "cabeca", raridade: 0, simbolo: "木", cor: "#9fb8d0", atk: 1, res: 5, frase: "O símbolo da Vila da Folha." },
  { chave: "nt_mascara_anbu", nome: "Máscara da ANBU", slot: "cabeca", raridade: 1, simbolo: "◭", cor: "#f2f2f2", def: 4, barreira: 8, frase: "Rosto escondido em missão." },
  { chave: "nt_bandana_riscada", nome: "Bandana Riscada", slot: "cabeca", raridade: 2, simbolo: "⊘", cor: "#8aa0b5", atk: 5, res: 6, frase: "Ninja renegado." },
  { chave: "nt_colete_jonin", nome: "Colete de Jōnin", slot: "tronco", raridade: 2, simbolo: "▥", cor: "#6f9a5f", def: 7, guarda: 3, frase: "Bolsos para pergaminhos." },
  { chave: "nt_manto_akatsuki", nome: "Manto da Akatsuki", slot: "tronco", raridade: 3, simbolo: "☁", cor: "#e04a4a", def: 9, res: 9, frase: "Nuvens vermelhas em fundo negro." },
  { chave: "nt_manto_hokage", nome: "Manto do Hokage", slot: "tronco", raridade: 4, simbolo: "火", cor: "#ff8a3d", atk: 6, def: 10, res: 10, frase: "Quem o veste protege a vila." },
  { chave: "nt_calca", nome: "Calça Ninja", slot: "calca", raridade: 0, simbolo: "∏", cor: "#4e5f7a", def: 2, res: 3, frase: "Com faixa na canela." },
  { chave: "nt_pesos", nome: "Pesos de Treino", slot: "calca", raridade: 2, simbolo: "▼", cor: "#7cff9a", atk: 4, res: 9, frase: "Rock Lee nunca tira." },
  { chave: "nt_sandalias", nome: "Sandálias Ninja", slot: "pes", raridade: 0, simbolo: "⌓", cor: "#6f8aa8", atk: 1, res: 5, frase: "Para correr sobre a água." },
  { chave: "nt_caneleiras", nome: "Caneleiras do Gai", slot: "pes", raridade: 1, simbolo: "⇡", cor: "#ffb15c", def: 3, res: 7, frase: "A fera verde de Konoha." },

  // ---- Consumíveis ----
  { chave: "nt_dango", nome: "Dango", slot: "consumivel", raridade: 0, simbolo: "⁝", cor: "#ffb3d1", cura: 20, carga: 4 },
  { chave: "nt_pilula_soldado", nome: "Pílula do Soldado", slot: "consumivel", raridade: 0, simbolo: "•", cor: "#c9a36b", cura: 10, carga: 14 },
  { chave: "nt_ramen", nome: "Ramen do Ichiraku", slot: "consumivel", raridade: 1, simbolo: "麺", cor: "#ffcf6b", cura: 38, carga: 8 },
  { chave: "nt_pergaminho_cura", nome: "Pergaminho de Cura", slot: "consumivel", raridade: 2, simbolo: "癒", cor: "#8efdc7", cura: 55, carga: 10 },
  { chave: "nt_pilula_cores", nome: "Pílulas das Três Cores", slot: "consumivel", raridade: 3, simbolo: "⁂", cor: "#ff7ad1", cura: 60, carga: 25 },
];
