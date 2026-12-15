// Itens de Hunter × Hunter das torres de anime (além de Ten e das Botas do uniforme de caçador).
import type { DefinicaoDeItem } from "./definicao.ts";

export const arsenalHunterXHunter: readonly DefinicaoDeItem[] = [
  // ---- Armas ----
  { chave: "hx_vara_pesca", nome: "Vara de Pesca do Gon", slot: "arma", raridade: 1, simbolo: "竿", cor: "#9fff7a", golpe: [18, "impacto", "esticar"], frase: "Pescou o Rei dos Peixes do lago da Ilha Baleia." },
  { chave: "hx_bokken", nome: "Bokken de Kurapika", slot: "arma", raridade: 1, simbolo: "木", cor: "#d8b07a", golpe: [17, "impacto", "corte"], sequencia: true, frase: "Duas espadas de madeira presas por um cordão." },
  { chave: "hx_katana_nobunaga", nome: "Katana de Nobunaga", slot: "arma", raridade: 1, simbolo: "侍", cor: "#d6dde6", golpe: [19, "corte", "corte"], contra: 6, frase: "Quem entra no círculo de En é cortado." },
  { chave: "hx_ioio", nome: "Ioiôs de Killua", slot: "arma", raridade: 2, simbolo: "円", cor: "#9fc8ff", golpe: [20, "impacto", "arremesso"], habilidade: ["Ioiôs de 50 kg", 8, 38, "impacto", "arremesso"], frase: "Cada um pesa 50 quilos." },
  { chave: "hx_cartas", nome: "Cartas de Hisoka", slot: "arma", raridade: 2, simbolo: "♠", cor: "#ff6bd1", golpe: [21, "corte", "arremesso"], habilidade: ["Corte de Cartas", 8, 39, "corte", "arremesso"], frase: "Com Shu, uma carta corta como faca." },
  { chave: "hx_agulhas", nome: "Agulhas de Illumi", slot: "arma", raridade: 2, simbolo: "針", cor: "#b98aff", golpe: [20, "projetil", "arremesso"], habilidade: ["Agulha de Controle", 8, 37, "sombra", "estocada"], exclusivo: true, frase: "Uma agulha na cabeça e você obedece." },
  { chave: "hx_correntes", nome: "Correntes de Kurapika", slot: "arma", raridade: 3, simbolo: "鎖", cor: "#c5ced8", golpe: [26, "impacto", "esticar"], habilidade: ["Corrente do Juízo", 10, 46, "sombra", "fios"], frase: "Cinco correntes, uma para cada dedo." },
  { chave: "hx_guarda_chuva", nome: "Guarda-chuva de Feitan", slot: "arma", raridade: 3, simbolo: "傘", cor: "#ff7a3d", golpe: [27, "corte", "estocada"], habilidade: ["Sol Nascente", 10, 47, "fogo", "explosao"], frase: "Uma lâmina escondida na ponta." },
  { chave: "hx_facas_benz", nome: "Facas de Benz", slot: "arma", raridade: 3, simbolo: "匕", cor: "#a8e8d0", golpe: [27, "corte", "estocada"], sequencia: true, frase: "Facas antigas com veneno de efeitos variados." },
  { chave: "hx_cauda", nome: "Cauda do Rei", slot: "arma", raridade: 4, simbolo: "尾", cor: "#7affb8", golpe: [30, "impacto", "estocada"], habilidade: ["Golpe do Rei", 11, 52, "impacto", "investida"], exclusivo: true, frase: "A cauda de Meruem atravessa até o osso." },

  // ---- Nen ----
  { chave: "hx_eletricidade", nome: "Transmutação Elétrica", slot: "poder", raridade: 1, simbolo: "電", cor: "#8fd6ff", habilidade: ["Choque", 6, 32, "energia", "raio"], frase: "Anos de tortura viraram resistência à eletricidade." },
  { chave: "hx_hatsu", nome: "Emissão de Nen", slot: "poder", raridade: 1, simbolo: "発", cor: "#ffe08a", habilidade: ["Bola de Nen", 6, 31, "energia", "esfera"], frase: "O primeiro Hatsu de quem acabou de aprender." },
  { chave: "hx_jajanken", nome: "Jajanken", slot: "poder", raridade: 2, simbolo: "拳", cor: "#9fff7a", habilidade: ["Pedra!", 8, 40, "impacto", "punhos"], frase: "Pedra, papel... PEDRA!" },
  { chave: "hx_doppel", nome: "Duplo de Kastro", slot: "poder", raridade: 2, simbolo: "虎", cor: "#ffcf6b", habilidade: ["Garra de Tigre Dupla", 8, 38, "corte", "garras"], especial: ["Duplo", 7, "clone"], exclusivo: true, frase: "Um clone de Nen que bate de verdade." },
  { chave: "hx_queimada", nome: "Queimada de Razor", slot: "poder", raridade: 2, simbolo: "球", cor: "#ffb36b", habilidade: ["Queimada de Nen", 8, 40, "energia", "arremesso"], exclusivo: true, frase: "Catorze jogadores feitos de Nen." },
  { chave: "hx_godspeed", nome: "Godspeed", slot: "poder", raridade: 3, simbolo: "神", cor: "#a8e4ff", habilidade: ["Grito Trovejante", 9, 44, "energia", "raio"], especial: ["Velocidade do Raio", 8, "teleporte"], esquiva: 6, frase: "Killua se move antes de pensar." },
  { chave: "hx_bungee", nome: "Bungee Gum", slot: "poder", raridade: 3, simbolo: "奇", cor: "#ff8fd8", habilidade: ["Bungee Gum", 9, 43, "impacto", "esticar"], especial: ["Textura Surpresa", 8, "fumaca"], exclusivo: true, frase: "Tem as propriedades da borracha e do chiclete." },
  { chave: "hx_big_bang", nome: "Big Bang Impact", slot: "poder", raridade: 3, simbolo: "猛", cor: "#ffb347", habilidade: ["Big Bang Impact", 10, 47, "impacto", "punhos"], exclusivo: true, frase: "Um soco com a força de um míssil." },
  { chave: "hx_little_flower", nome: "Little Flower", slot: "poder", raridade: 3, simbolo: "花", cor: "#ff6b4a", habilidade: ["Little Flower", 10, 46, "fogo", "explosao"], exclusivo: true, frase: "A mão explode o que segura." },
  { chave: "hx_skill_hunter", nome: "Ladrão Habilidoso", slot: "poder", raridade: 4, simbolo: "団", cor: "#9a8cff", habilidade: ["Tomo do Ladrão", 11, 50, "sombra", "vortice"], especial: ["Roubar Técnica", 9, "sombra"], exclusivo: true, frase: "O livro de Chrollo guarda as habilidades roubadas." },
  { chave: "hx_terpsichora", nome: "Terpsichora", slot: "poder", raridade: 4, simbolo: "猫", cor: "#e6e0ff", habilidade: ["Garra de Pitou", 11, 50, "corte", "garras"], formas: [["Terpsichora", 14, 17, 2, 1, 8, { aura: "#e6e0ff", corpo: "#2a2440", borda: "#ffffff", camadas: ["orelhas", "garras"], particula: "fumaca" }, { esquiva: 10 }]], exclusivo: true, frase: "Um boneco de Nen move o corpo de Pitou como marionete." },
  { chave: "hx_hyakushiki", nome: "Cem Tipos de Kannon", slot: "poder", raridade: 4, simbolo: "観", cor: "#ffd36b", habilidade: ["Palma da Quinta Mão", 12, 55, "impacto", "punhos"], especial: ["Bodhisattva", 9, "escudo"], frase: "A prece de Netero vem antes de qualquer golpe." },

  // ---- Passivas ----
  { chave: "hx_zetsu", nome: "Zetsu", slot: "passiva", raridade: 1, simbolo: "絶", cor: "#9a9aaa", res: 3, esquiva: 6, frase: "Feche os poros de aura e desapareça." },
  { chave: "hx_ken", nome: "Ken", slot: "passiva", raridade: 2, simbolo: "堅", cor: "#9fd0ff", def: 4, res: 7, frase: "Ten e Ren juntos: aura em volta do corpo todo." },
  { chave: "hx_gyo", nome: "Gyo", slot: "passiva", raridade: 2, simbolo: "凝", cor: "#ffe08a", atk: 3, previsao: true, frase: "Aura nos olhos revela o Nen escondido." },
  { chave: "hx_ko", nome: "Ko", slot: "passiva", raridade: 3, simbolo: "硬", cor: "#ff7a7a", atk: 8, critico: 8, frase: "Toda a aura num ponto só." },
  { chave: "hx_olhos_escarlates", nome: "Olhos Escarlates", slot: "passiva", raridade: 3, simbolo: "緋", cor: "#ff3a4a", res: 6, formas: [["Emperor Time", 12, 14, 3, 1, 6, { aura: "#ff3a4a", corpo: "#3a1018", borda: "#ff9aa0", camadas: ["marcas"], particula: "faisca" }, { critico: 8 }]], frase: "Os olhos do clã Kurta ficam vermelhos de raiva." },
  { chave: "hx_gon_adulto", nome: "Promessa de Gon", slot: "passiva", raridade: 4, simbolo: "誓", cor: "#9fff7a", res: 8, formas: [["Gon Adulto", 18, 24, 2, 2, 12, { aura: "#9fff7a", corpo: "#1a2a14", borda: "#d8ffb0", camadas: ["cabelo-erguido", "vapor"], escala: 1.2, particula: "faisca" }, { critico: 10 }]], frase: "Dar tudo o que tem, até o próprio futuro." },

  // ---- Roupas ----
  { chave: "hx_oculos_leorio", nome: "Óculos de Leorio", slot: "cabeca", raridade: 1, simbolo: "眼", cor: "#5a5a6a", def: 2, res: 5, frase: "Escuros, para parecer mais velho." },
  { chave: "hx_gorro_kite", nome: "Gorro de Kite", slot: "cabeca", raridade: 3, simbolo: "帽", cor: "#f2f2f2", atk: 4, def: 3, res: 8, critico: 6, frase: "O gorro do caçador que ensinou Gon." },
  { chave: "hx_terno_leorio", nome: "Terno de Leorio", slot: "tronco", raridade: 1, simbolo: "服", cor: "#3a4a7a", def: 4, res: 5, frase: "Terno e gravata até no meio do pântano." },
  { chave: "hx_manto_ryodan", nome: "Casaco da Trupe Fantasma", slot: "tronco", raridade: 3, simbolo: "団", cor: "#2a2a3a", def: 7, res: 8, guarda: 3, frase: "Com a cruz invertida nas costas." },
  { chave: "hx_shorts_gon", nome: "Shorts do Gon", slot: "calca", raridade: 0, simbolo: "∏", cor: "#3f8a3a", def: 2, res: 4, frase: "Verde, como a jaqueta." },
  { chave: "hx_calca_zoldyck", nome: "Calça de Mordomo Zoldyck", slot: "calca", raridade: 2, simbolo: "∏", cor: "#2a2a3a", def: 5, res: 6, frase: "Os mordomos da família treinam todo dia." },
  { chave: "hx_botas_gon", nome: "Botas do Gon", slot: "pes", raridade: 0, simbolo: "⌓", cor: "#9a5a3a", def: 1, res: 5, frase: "Feitas para correr pela floresta." },
  { chave: "hx_skate", nome: "Skate de Killua", slot: "pes", raridade: 2, simbolo: "⌓", cor: "#9fc8ff", def: 3, res: 5, esquiva: 5, frase: "Pesa 80 quilos. Killua leva no braço." },

  // ---- Consumíveis ----
  { chave: "hx_chocorobot", nome: "Chocorobô", slot: "consumivel", raridade: 0, simbolo: "●", cor: "#c58a5a", cura: 22, carga: 5, frase: "O doce favorito de Killua." },
  { chave: "hx_suco_tonpa", nome: "Suco do Tonpa", slot: "consumivel", raridade: 0, simbolo: "杯", cor: "#c8f08f", cura: 12, carga: 14, frase: "Tem gosto estranho. Bebe rápido." },
  { chave: "hx_ovo", nome: "Ovo da Montanha Split", slot: "consumivel", raridade: 1, simbolo: "卵", cor: "#fff5d8", cura: 30, carga: 14, frase: "Cozido no vapor do vale, só para quem pulou." },
  { chave: "hx_carta_anjo", nome: "Carta: Sopro do Arcanjo", slot: "consumivel", raridade: 3, simbolo: "札", cor: "#fff0a8", cura: 72, carga: 24, frase: "Carta mágica de Greed Island que cura qualquer ferida." },
];
