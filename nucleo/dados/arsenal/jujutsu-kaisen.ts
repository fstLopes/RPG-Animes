// Itens de Jujutsu Kaisen das torres de anime (além da Nuvem Brincalhona da torre clássica).
import type { DefinicaoDeItem } from "./definicao.ts";

export const arsenalJujutsuKaisen: readonly DefinicaoDeItem[] = [
  // ---- Armas ----
  { chave: "jk_faca", nome: "Faca Amaldiçoada", slot: "arma", raridade: 1, simbolo: "刃", cor: "#b9a6ff", golpe: [17, "corte", "corte"], sequencia: true, frase: "Ferramenta amaldiçoada de grau 4." },
  { chave: "jk_martelo", nome: "Martelo e Pregos de Nobara", slot: "arma", raridade: 1, simbolo: "釘", cor: "#ff9ab8", golpe: [18, "projetil", "arremesso"], frase: "Pregos cheios de energia amaldiçoada." },
  { chave: "jk_revolver", nome: "Revólver de Mai", slot: "arma", raridade: 1, simbolo: "銃", cor: "#c9d2e0", golpe: [19, "projetil", "tiro"], frase: "Uma bala criada do nada no último disparo." },
  { chave: "jk_vassoura", nome: "Vassoura de Momo", slot: "arma", raridade: 2, simbolo: "箒", cor: "#9fe8d0", golpe: [19, "energia", "vortice"], habilidade: ["Rajada de Vento", 8, 38, "corte", "vortice"], frase: "Voa e corta com o vento." },
  { chave: "jk_katana_miwa", nome: "Katana de Kasumi Miwa", slot: "arma", raridade: 2, simbolo: "刀", cor: "#9fc8ff", golpe: [20, "corte", "estocada"], habilidade: ["Nova Sombra: Saque Rápido", 8, 38, "corte", "corte"], frase: "Tudo que entra no Simples Domínio é cortado." },
  { chave: "jk_cutelo_nanami", nome: "Cutelo de Nanami", slot: "arma", raridade: 2, simbolo: "七", cor: "#ffd66b", golpe: [21, "impacto", "corte"], habilidade: ["Proporção 7:3", 8, 40, "corte", "corte"], frase: "A lâmina sem fio, enrolada num pano de bolinhas." },
  { chave: "jk_espada_okkotsu", nome: "Katana de Yuta", slot: "arma", raridade: 3, simbolo: "里", cor: "#d0b8ff", golpe: [27, "corte", "corte"], habilidade: ["Energia de Rika", 10, 46, "energia", "onda"], frase: "A espada que guarda a energia sem fim de Rika." },
  { chave: "jk_corrente", nome: "Corrente dos Mil Metros", slot: "arma", raridade: 3, simbolo: "鎖", cor: "#c5ced8", golpe: [26, "impacto", "esticar"], sequencia: true, frase: "Quanto mais longa, mais pesada." },
  { chave: "jk_lanca", nome: "Lança Invertida do Céu", slot: "arma", raridade: 4, simbolo: "槍", cor: "#e6e0ff", golpe: [30, "corte", "estocada"], habilidade: ["Anular Técnica", 11, 50, "corte", "estocada"], exclusivo: true, frase: "Atravessa até o Infinito de Gojo." },
  { chave: "jk_espada_exterminio", nome: "Espada de Extermínio", slot: "arma", raridade: 4, simbolo: "輪", cor: "#f2f2f2", golpe: [30, "energia", "corte"], contra: 10, habilidade: ["Roda da Adaptação", 11, 50, "energia", "vortice"], exclusivo: true, frase: "A lâmina de Mahoraga, banhada em energia positiva." },

  // ---- Técnicas ----
  { chave: "jk_divergente", nome: "Punho Divergente", slot: "poder", raridade: 1, simbolo: "拳", cor: "#7ab8ff", habilidade: ["Punho Divergente", 6, 31, "impacto", "punhos"], frase: "O soco chega duas vezes: o corpo e, depois, a energia." },
  { chave: "jk_caes", nome: "Dez Sombras: Cães Divinos", slot: "poder", raridade: 1, simbolo: "犬", cor: "#9a8cff", habilidade: ["Cães Divinos", 6, 32, "sombra", "garras"], frase: "Megumi junta as mãos e os cães saem da sombra." },
  { chave: "jk_ressonancia", nome: "Ressonância", slot: "poder", raridade: 2, simbolo: "鳴", cor: "#ff6b9a", habilidade: ["Ressonância", 8, 39, "sombra", "estocada"], frase: "Um prego no boneco de palha fere o alvo de longe." },
  { chave: "jk_fala", nome: "Fala Amaldiçoada", slot: "poder", raridade: 2, simbolo: "言", cor: "#d8f0ff", habilidade: ["Exploda!", 8, 38, "energia", "onda"], especial: ["Não se mexa!", 7, "intimidacao"], frase: "Inumaki só fala ingredientes de onigiri por um motivo." },
  { chave: "jk_boogie", nome: "Boogie Woogie", slot: "poder", raridade: 2, simbolo: "拍", cor: "#ffb36b", habilidade: ["Palmas Trocadas", 8, 38, "impacto", "investida"], especial: ["Boogie Woogie", 7, "teleporte"], exclusivo: true, frase: "Bata palmas e troque de lugar." },
  { chave: "jk_sangue", nome: "Manipulação de Sangue", slot: "poder", raridade: 2, simbolo: "血", cor: "#ff4a5a", habilidade: ["Convergência Perfurante", 8, 40, "projetil", "raio"], frase: "Sangue comprimido e disparado como um feixe." },
  { chave: "jk_transfiguracao", nome: "Transfiguração Ociosa", slot: "poder", raridade: 3, simbolo: "魂", cor: "#8fd6c8", habilidade: ["Toque da Alma", 9, 44, "sombra", "garras"], exclusivo: true, frase: "Mahito molda a alma com as mãos." },
  { chave: "jk_flores", nome: "Botões de Hanami", slot: "poder", raridade: 3, simbolo: "花", cor: "#a8f08f", habilidade: ["Campo de Flores", 9, 43, "sombra", "chuva"], especial: ["Raízes", 8, "escudo"], exclusivo: true, frase: "Flores que sugam a energia de quem pisa nelas." },
  { chave: "jk_vulcao", nome: "Vulcão de Jogo", slot: "poder", raridade: 3, simbolo: "火", cor: "#ff7a3d", habilidade: ["Meteoro Máximo", 10, 46, "fogo", "explosao"], frase: "Um meteoro de lava em plena cidade." },
  { chave: "jk_manipulacao", nome: "Manipulação de Maldições", slot: "poder", raridade: 3, simbolo: "傑", cor: "#b98aff", habilidade: ["Uzumaki", 10, 47, "sombra", "espiral"], exclusivo: true, frase: "Engula maldições e solte todas de uma vez." },
  { chave: "jk_ilimitado", nome: "Técnica Ilimitada", slot: "poder", raridade: 4, simbolo: "無", cor: "#9f7aff", habilidade: ["Vazio Roxo", 12, 56, "energia", "esfera", 420], especial: ["Infinito", 9, "escudo"], frase: "Azul atrai, Vermelho repele. Juntos, apagam tudo." },
  { chave: "jk_santuario", nome: "Santuário Malevolente", slot: "poder", raridade: 4, simbolo: "宿", cor: "#ff3b5c", habilidade: ["Desmantelar", 12, 55, "corte", "triplo"], especial: ["Abrir", 9, "intimidacao"], exclusivo: true, frase: "A expansão de domínio do Rei das Maldições." },

  // ---- Passivas ----
  { chave: "jk_energia", nome: "Energia Amaldiçoada", slot: "passiva", raridade: 1, simbolo: "気", cor: "#8f7aff", atk: 3, res: 5, frase: "Emoções negativas viram força." },
  { chave: "jk_restricao", nome: "Restrição Celestial", slot: "passiva", raridade: 2, simbolo: "天", cor: "#c9d2e0", atk: 5, esquiva: 8, frase: "Sem energia amaldiçoada, o corpo vai ao limite." },
  { chave: "jk_reversa", nome: "Técnica Amaldiçoada Reversa", slot: "passiva", raridade: 3, simbolo: "反", cor: "#9fff9a", res: 8, regeneracao: 6, frase: "Energia negativa vezes negativa: cura." },
  { chave: "jk_kokusen", nome: "Raio Negro", slot: "passiva", raridade: 3, simbolo: "黒", cor: "#ff4a7a", atk: 4, critico: 15, frase: "A distorção de 0,000001 segundo deixa a energia preta." },
  { chave: "jk_dedo_sukuna", nome: "Dedo de Sukuna", slot: "passiva", raridade: 4, simbolo: "指", cor: "#ff3b5c", res: 10, formas: [["Receptáculo de Sukuna", 14, 17, 2, 1, 8, { aura: "#ff3b5c", corpo: "#3a1420", borda: "#ff8aa0", camadas: ["marcas"], particula: "brasa" }], ["Rei das Maldições", 18, 22, 4, 2, 12, { aura: "#ff1a3a", corpo: "#40101c", borda: "#ff9aaa", camadas: ["marcas", "garras", "chifre"], escala: 1.08, particula: "brasa" }, { critico: 10 }]], frase: "Um dos vinte dedos do Rei das Maldições." },
  { chave: "jk_reino_prisao", nome: "Reino da Prisão", slot: "passiva", raridade: 4, simbolo: "獄", cor: "#c8b6ff", def: 4, res: 12, barreira: 22, exclusivo: true, frase: "O cubo que selou o feiticeiro mais forte." },

  // ---- Roupas ----
  { chave: "jk_oculos_maki", nome: "Óculos de Maki", slot: "cabeca", raridade: 1, simbolo: "眼", cor: "#9fc8ff", atk: 2, res: 4, critico: 6, frase: "Mostram as maldições que Maki não vê." },
  { chave: "jk_venda", nome: "Venda de Gojo", slot: "cabeca", raridade: 3, simbolo: "目", cor: "#e6f2ff", def: 3, res: 8, previsao: true, critico: 8, frase: "Os Seis Olhos enxergam até através do pano." },
  { chave: "jk_uniforme", nome: "Uniforme da Escola Jujutsu", slot: "tronco", raridade: 1, simbolo: "校", cor: "#4a5a8a", def: 4, res: 5, frase: "Feito sob medida, com capuz vermelho para Yuji." },
  { chave: "jk_terno_nanami", nome: "Terno de Nanami", slot: "tronco", raridade: 2, simbolo: "七", cor: "#d8c89a", def: 6, res: 6, guarda: 3, frase: "Horário de expediente encerrado." },
  { chave: "jk_calca_uniforme", nome: "Calça do Uniforme", slot: "calca", raridade: 0, simbolo: "∏", cor: "#3a4a7a", def: 2, res: 4, frase: "Escura e reforçada contra maldições." },
  { chave: "jk_calca_toji", nome: "Calça de Toji", slot: "calca", raridade: 2, simbolo: "∏", cor: "#5a5a6a", def: 5, res: 6, esquiva: 4, frase: "Folgada para correr mais que qualquer feiticeiro." },
  { chave: "jk_tenis", nome: "Tênis de Yuji", slot: "pes", raridade: 0, simbolo: "⌓", cor: "#ff6b6b", def: 1, res: 5, frase: "Corre 50 metros em 3 segundos." },
  { chave: "jk_botas_kyoto", nome: "Botas da Escola de Kyoto", slot: "pes", raridade: 2, simbolo: "⌓", cor: "#7a6a9a", def: 4, res: 6, frase: "Usadas no evento de intercâmbio." },

  // ---- Consumíveis ----
  { chave: "jk_onigiri", nome: "Onigiri de Salmão", slot: "consumivel", raridade: 0, simbolo: "●", cor: "#f2e6d0", cura: 22, carga: 5, frase: "Shake! (Inumaki aprovaria.)" },
  { chave: "jk_cafe", nome: "Café de Nanami", slot: "consumivel", raridade: 0, simbolo: "珈", cor: "#c58a5a", cura: 14, carga: 12, frase: "Para aguentar até o fim do expediente." },
  { chave: "jk_kikufuku", nome: "Kikufuku de Gojo", slot: "consumivel", raridade: 1, simbolo: "◍", cor: "#c8f0b8", cura: 30, carga: 14, frase: "O doce favorito do mais forte." },
  { chave: "jk_shoko", nome: "Cura de Shoko", slot: "consumivel", raridade: 2, simbolo: "✚", cor: "#9fff9a", cura: 58, carga: 16, frase: "Energia reversa aplicada em outra pessoa." },
];
