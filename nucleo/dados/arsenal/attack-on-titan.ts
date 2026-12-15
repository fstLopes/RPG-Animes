// Itens de Attack on Titan das torres de anime (além da calça, do cachecol e da ração da torre clássica).
import type { DefinicaoDeItem, VisualDeForma } from "./definicao.ts";

const tita = (aura: string, corpo: string, borda: string, escala: number, extra: VisualDeForma["camadas"] = []): VisualDeForma => ({
  aura,
  corpo,
  borda,
  camadas: ["vapor", ...extra],
  escala,
  particula: "fumaca",
});

export const arsenalAttackOnTitan: readonly DefinicaoDeItem[] = [
  // ---- Armas ----
  { chave: "at_lamina", nome: "Lâminas de Aço Ultrarresistente", slot: "arma", raridade: 1, simbolo: "刃", cor: "#c5ced8", golpe: [17, "corte", "corte"], sequencia: true, frase: "Quebram fácil; por isso o estojo leva várias." },
  { chave: "at_rifle", nome: "Rifle da Tropa", slot: "arma", raridade: 1, simbolo: "銃", cor: "#a89a7a", golpe: [18, "projetil", "tiro"], frase: "Pouco útil contra titãs, muito contra gente." },
  { chave: "at_arco_sasha", nome: "Arco de Sasha", slot: "arma", raridade: 1, simbolo: "弓", cor: "#d8b07a", golpe: [19, "projetil", "tiro"], frase: "A caçadora de Dauper nunca erra o olho." },
  { chave: "at_canhao", nome: "Canhão da Muralha", slot: "arma", raridade: 2, simbolo: "砲", cor: "#8a8a9a", golpe: [21, "impacto", "tiro"], habilidade: ["Bala de Uva", 8, 39, "projetil", "chuva"], frase: "Montado no alto da muralha de Trost." },
  { chave: "at_escopeta_kenny", nome: "Escopetas de Kenny", slot: "arma", raridade: 2, simbolo: "鬼", cor: "#c9a07a", golpe: [20, "projetil", "tiro"], contra: 8, habilidade: ["Rajada à Queima-Roupa", 8, 39, "projetil", "explosao"], exclusivo: true, frase: "Feitas para matar soldados, não titãs." },
  { chave: "at_lamina_mikasa", nome: "Lâminas de Mikasa", slot: "arma", raridade: 2, simbolo: "双", cor: "#d6e2ef", golpe: [21, "corte", "corte"], sequencia: true, habilidade: ["Corte na Nuca", 8, 40, "corte", "triplo"], frase: "Uma em cada mão, sempre perto de Eren." },
  { chave: "at_manobra", nome: "Equipamento de Manobra 3D", slot: "arma", raridade: 2, simbolo: "機", cor: "#c5ced8", golpe: [20, "corte", "investida"], esquiva: 6, habilidade: ["Ataque Giratório", 8, 40, "corte", "vortice"], frase: "Cabos, gás e coragem para voar entre os prédios e girar até a nuca." },
  { chave: "at_lamina_levi", nome: "Lâminas do Capitão Levi", slot: "arma", raridade: 3, simbolo: "兵", cor: "#e6f2ff", golpe: [27, "corte", "triplo"], habilidade: ["Corte Giratório", 10, 46, "corte", "vortice"], frase: "Seguradas ao contrário, girando como um pião." },
  { chave: "at_lanca_trovao", nome: "Lança-Trovão", slot: "arma", raridade: 3, simbolo: "雷", cor: "#ffb36b", golpe: [26, "fogo", "arremesso"], habilidade: ["Lança-Trovão", 10, 47, "fogo", "explosao"], frase: "Feita para perfurar a armadura do Titã Blindado." },
  { chave: "at_anti_pessoal", nome: "Equipamento Anti-Pessoal", slot: "arma", raridade: 3, simbolo: "撃", cor: "#9a9aaa", golpe: [27, "projetil", "tiro"], habilidade: ["Disparo em Voo", 10, 46, "projetil", "investida"], frase: "Escopetas presas ao equipamento de manobra." },

  // ---- Poderes ----
  { chave: "at_sinalizador", nome: "Sinalizador de Fumaça", slot: "poder", raridade: 1, simbolo: "煙", cor: "#ff6b6b", habilidade: ["Disparo de Sinalizador", 5, 27, "fogo", "tiro"], especial: ["Sinal Vermelho", 6, "fumaca"], frase: "Vermelho: titã à vista. Preto: anômalo." },
  { chave: "at_titan_carroca", nome: "Titã Carroça", slot: "poder", raridade: 2, simbolo: "車", cor: "#c9a07a", habilidade: ["Canhão nas Costas", 8, 40, "projetil", "tiro"], frase: "Resistente e paciente: fica transformada por meses." },
  { chave: "at_titan_mandibula", nome: "Titã Mandíbula", slot: "poder", raridade: 2, simbolo: "顎", cor: "#ffcf6b", habilidade: ["Mordida da Mandíbula", 8, 40, "corte", "mordida"], frase: "As mandíbulas quebram até o cristal." },
  { chave: "at_soro", nome: "Soro da Família Reiss", slot: "poder", raridade: 3, simbolo: "薬", cor: "#ff8a4a", habilidade: ["Onda de Calor", 9, 44, "fogo", "chamas"], especial: ["Vapor Escaldante", 8, "fumaca"], exclusivo: true, frase: "Um frasco com o nome do titã que ele cria." },
  { chave: "at_titan_ataque", nome: "Titã de Ataque", slot: "poder", raridade: 3, simbolo: "進", cor: "#ffb36b", habilidade: ["Soco Titânico", 9, 44, "impacto", "punhos"], formas: [["Titã de Ataque", 12, 14, 3, 1, 6, tita("#ffb36b", "#4a2a1a", "#ffd0a0", 1.3, ["marcas"])]], frase: "O titã que sempre avança, desde antes das muralhas." },
  { chave: "at_titan_femea", nome: "Titã Fêmea", slot: "poder", raridade: 3, simbolo: "女", cor: "#ffe08a", habilidade: ["Chute Cristalizado", 10, 46, "impacto", "investida"], formas: [["Titã Fêmea", 12, 13, 6, 1, 6, tita("#ffe08a", "#5a4a3a", "#fff0c0", 1.25, ["cabelo-dourado"])]], exclusivo: true, frase: "Endurece a pele só onde vai bater." },
  { chave: "at_titan_blindado", nome: "Titã Blindado", slot: "poder", raridade: 3, simbolo: "鎧", cor: "#d8c89a", habilidade: ["Investida Blindada", 10, 46, "impacto", "investida"], formas: [["Titã Blindado", 13, 11, 10, 1, 8, tita("#d8c89a", "#4a4030", "#fff0c0", 1.3, ["marcas", "chifre"])]], exclusivo: true, frase: "Placas endurecidas do pescoço aos pés." },
  { chave: "at_titan_colossal", nome: "Titã Colossal", slot: "poder", raridade: 3, simbolo: "超", cor: "#ff5a3d", habilidade: ["Explosão de Vapor", 10, 47, "fogo", "explosao"], formas: [["Titã Colossal", 14, 16, 4, 2, 9, tita("#ff5a3d", "#5a2018", "#ffb3a0", 1.45, ["marcas"])]], exclusivo: true, frase: "Sessenta metros de músculo exposto." },
  { chave: "at_titan_bestial", nome: "Titã Bestial", slot: "poder", raridade: 4, simbolo: "獣", cor: "#c8a07a", habilidade: ["Arremesso de Pedras", 12, 55, "projetil", "chuva"], formas: [["Titã Bestial", 15, 18, 4, 2, 10, tita("#c8a07a", "#3a2a20", "#f0d8b8", 1.35, ["garras", "orelhas"])]], exclusivo: true, frase: "Um arremesso vale mais que cem canhões." },
  { chave: "at_titan_martelo", nome: "Titã Martelo de Guerra", slot: "poder", raridade: 4, simbolo: "槌", cor: "#c8e8ff", habilidade: ["Lança de Cristal", 12, 54, "corte", "pilar"], formas: [["Titã Martelo de Guerra", 15, 15, 9, 2, 10, tita("#c8e8ff", "#d8d2c8", "#ffffff", 1.35, ["marcas"])]], exclusivo: true, frase: "Cria lanças, martelos e muralhas do próprio endurecimento." },
  { chave: "at_titan_fundador", nome: "Titã Fundador", slot: "poder", raridade: 4, simbolo: "始", cor: "#9fe8ff", habilidade: ["O Estrondo", 13, 58, "impacto", "tremor", 460], formas: [["Titã Fundador", 18, 22, 6, 2, 12, tita("#9fe8ff", "#2a2a30", "#e6f6ff", 1.45, ["marcas", "chifre"])]], exclusivo: true, frase: "O poder de comandar todos os titãs." },

  // ---- Passivas ----
  { chave: "at_juramento", nome: "Juramento da Tropa", slot: "passiva", raridade: 1, simbolo: "誓", cor: "#7ab8ff", atk: 3, res: 5, frase: "Dediquem os seus corações!" },
  { chave: "at_endurecimento", nome: "Endurecimento", slot: "passiva", raridade: 2, simbolo: "硬", cor: "#c8e8ff", def: 3, barreira: 14, frase: "Uma camada de cristal onde o golpe vai bater." },
  { chave: "at_ackerman", nome: "Despertar Ackerman", slot: "passiva", raridade: 3, simbolo: "覚", cor: "#ff6b6b", atk: 8, critico: 10, frase: "O sangue Ackerman lembra como lutar." },
  { chave: "at_regeneracao", nome: "Regeneração de Titã", slot: "passiva", raridade: 3, simbolo: "再", cor: "#ffb36b", res: 6, regeneracao: 6, frase: "O vapor sobe enquanto a ferida fecha." },
  { chave: "at_coordenada", nome: "Coordenada", slot: "passiva", raridade: 4, simbolo: "道", cor: "#9fe8ff", res: 12, barreira: 20, previsao: true, frase: "O ponto onde todos os caminhos se encontram." },

  // ---- Roupas ----
  { chave: "at_oculos_hange", nome: "Óculos de Hange", slot: "cabeca", raridade: 1, simbolo: "眼", cor: "#ffcf6b", atk: 2, res: 4, critico: 5, frase: "Para estudar os titãs bem de perto." },
  { chave: "at_chapeu_kenny", nome: "Chapéu de Kenny", slot: "cabeca", raridade: 2, simbolo: "帽", cor: "#5a4a3a", def: 3, res: 6, critico: 5, frase: "O Estripador nunca tira o chapéu." },
  { chave: "at_jaqueta", nome: "Jaqueta da Tropa", slot: "tronco", raridade: 1, simbolo: "服", cor: "#c8a07a", def: 4, res: 5, frase: "Curta, para não prender nos cabos." },
  { chave: "at_capa", nome: "Capa das Asas da Liberdade", slot: "tronco", raridade: 3, simbolo: "翼", cor: "#3f8a5a", def: 7, res: 8, esquiva: 4, frase: "O verde da Tropa de Exploração, com as asas nas costas." },
  { chave: "at_calca_marley", nome: "Calça do Uniforme de Marley", slot: "calca", raridade: 1, simbolo: "∏", cor: "#6a6a4a", def: 3, res: 5, frase: "Do exército do outro lado do mar." },
  { chave: "at_cintos", nome: "Cintos do Equipamento", slot: "calca", raridade: 2, simbolo: "∏", cor: "#8a5a3a", def: 5, res: 6, frase: "As tiras que seguram o soldado no ar." },
  { chave: "at_botas", nome: "Botas da Tropa", slot: "pes", raridade: 0, simbolo: "⌓", cor: "#6a4a3a", def: 1, res: 5, frase: "Couro grosso para pousar nos telhados." },
  { chave: "at_botas_levi", nome: "Botas do Capitão Levi", slot: "pes", raridade: 2, simbolo: "⌓", cor: "#2a2a3a", def: 4, res: 6, esquiva: 3, frase: "Sempre limpas, mesmo depois da batalha." },

  // ---- Consumíveis ----
  { chave: "at_batata", nome: "Batata da Sasha", slot: "consumivel", raridade: 0, simbolo: "芋", cor: "#d8b07a", cura: 22, carga: 5, frase: "Cozida, roubada e comida no meio da formatura." },
  { chave: "at_cha_levi", nome: "Chá Preto do Levi", slot: "consumivel", raridade: 1, simbolo: "茶", cor: "#a86a3a", cura: 30, carga: 14, frase: "Segurado pela borda da xícara." },
  { chave: "at_carne", nome: "Carne do Banquete", slot: "consumivel", raridade: 2, simbolo: "肉", cor: "#ff8a6a", cura: 56, carga: 14, frase: "A primeira carne em anos dentro das muralhas." },
  { chave: "at_remedio_hange", nome: "Remédio Experimental de Hange", slot: "consumivel", raridade: 3, simbolo: "✚", cor: "#9fff9a", cura: 72, carga: 24, frase: "Ninguém sabe ao certo o que tem dentro." },
];
