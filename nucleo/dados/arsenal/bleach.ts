// Itens de Bleach das torres de anime (além de Zangetsu e Sode no Shirayuki da torre clássica).
import type { DefinicaoDeItem } from "./definicao.ts";

export const arsenalBleach: readonly DefinicaoDeItem[] = [
  // ---- Armas ----
  { chave: "bl_asauchi", nome: "Asauchi", slot: "arma", raridade: 1, simbolo: "刀", cor: "#c9d2e0", golpe: [17, "corte", "corte"], sequencia: true, frase: "Zanpakutō sem nome de um shinigami recém-formado." },
  { chave: "bl_arco_quincy", nome: "Arco Quincy", slot: "arma", raridade: 1, simbolo: "弓", cor: "#9fe0ff", golpe: [18, "projetil", "tiro"], frase: "Um arco feito de partículas espirituais." },
  { chave: "bl_ruri_iro", nome: "Ruri'iro Kujaku", slot: "arma", raridade: 1, simbolo: "孔", cor: "#7fd8ff", golpe: [18, "corte", "fios"], frase: "As penas de pavão de Yumichika sugam reiatsu." },
  { chave: "bl_hozukimaru", nome: "Hōzukimaru", slot: "arma", raridade: 2, simbolo: "槍", cor: "#ffb36b", golpe: [20, "corte", "estocada"], habilidade: ["Sansetsukon", 8, 38, "impacto", "esticar"], frase: "Lança que se parte em três seções." },
  { chave: "bl_zabimaru", nome: "Zabimaru", slot: "arma", raridade: 2, simbolo: "蛇", cor: "#ff6b6b", golpe: [21, "corte", "esticar"], habilidade: ["Higa Zekkō", 8, 40, "energia", "mordida"], frase: "O babuíno e a serpente de Renji." },
  { chave: "bl_seele", nome: "Seele Schneider", slot: "arma", raridade: 2, simbolo: "刃", cor: "#a8e8ff", golpe: [21, "energia", "corte"], sequencia: true, frase: "Lâmina de energia que vibra como serra." },
  { chave: "bl_nozarashi", nome: "Nozarashi", slot: "arma", raridade: 3, simbolo: "剣", cor: "#ffcf6b", golpe: [28, "corte", "corte"], contra: 10, exclusivo: true, frase: "A espada de Kenpachi, toda lascada de tanto lutar." },
  { chave: "bl_senbonzakura", nome: "Senbonzakura", slot: "arma", raridade: 3, simbolo: "桜", cor: "#ffb3d1", golpe: [26, "corte", "chuva"], habilidade: ["Senbonzakura Kageyoshi", 10, 46, "corte", "chuva"], exclusivo: true, frase: "Mil lâminas pequenas como pétalas de cerejeira." },
  { chave: "bl_tensa", nome: "Tensa Zangetsu", slot: "arma", raridade: 4, simbolo: "天", cor: "#ff5a5a", golpe: [30, "corte", "corte"], habilidade: ["Getsuga Tenshō Negro", 11, 52, "sombra", "onda"], frase: "O Bankai de Ichigo: compacto, preto e rápido." },
  { chave: "bl_kyoka", nome: "Kyōka Suigetsu", slot: "arma", raridade: 4, simbolo: "鏡", cor: "#c8b6ff", golpe: [29, "corte", "estocada"], especial: ["Hipnose Completa", 9, "sombra"], esquiva: 8, exclusivo: true, frase: "Quem vê a liberação fica preso na ilusão." },

  // ---- Técnicas ----
  { chave: "bl_kido_sho", nome: "Hadō #1: Shō", slot: "poder", raridade: 1, simbolo: "衝", cor: "#ffe08a", habilidade: ["Shō", 6, 30, "impacto", "explosao"], frase: "O primeiro feitiço de destruição: um empurrão." },
  { chave: "bl_byakurai", nome: "Hadō #4: Byakurai", slot: "poder", raridade: 1, simbolo: "白", cor: "#e6f2ff", habilidade: ["Byakurai", 6, 33, "energia", "raio"], frase: "Um relâmpago branco da ponta do dedo." },
  { chave: "bl_cero", nome: "Cero", slot: "poder", raridade: 2, simbolo: "零", cor: "#ff5a7a", habilidade: ["Cero", 8, 40, "energia", "feixe"], exclusivo: true, frase: "O raio vermelho que sai da boca dos Menos." },
  { chave: "bl_shunpo", nome: "Shunpo", slot: "poder", raridade: 2, simbolo: "瞬", cor: "#c8f0ff", habilidade: ["Passo Relâmpago", 7, 36, "corte", "investida"], especial: ["Shunpo", 7, "teleporte"], esquiva: 6, frase: "O passo instantâneo dos shinigami." },
  { chave: "bl_bakudo", nome: "Bakudō #61: Rikujōkōrō", slot: "poder", raridade: 2, simbolo: "縛", cor: "#fff5a8", habilidade: ["Seis Raios de Luz", 7, 35, "energia", "pilar"], especial: ["Rikujōkōrō", 7, "luz"], frase: "Seis faixas de luz prendem o alvo." },
  { chave: "bl_kurohitsugi", nome: "Hadō #90: Kurohitsugi", slot: "poder", raridade: 3, simbolo: "棺", cor: "#9a7aff", habilidade: ["Kurohitsugi", 10, 46, "sombra", "pilar"], frase: "Um caixão negro que distorce a gravidade." },
  { chave: "bl_hollow", nome: "Máscara Hollow", slot: "poder", raridade: 3, simbolo: "仮", cor: "#ff4a4a", habilidade: ["Cero Hollow", 9, 44, "sombra", "feixe"], formas: [["Hollowficação", 10, 12, 2, 1, 4, { aura: "#ff4a4a", corpo: "#2a1010", borda: "#ffd0d0", camadas: ["marcas", "chifre"], particula: "brasa" }]], frase: "O poder dos Visored, com a máscara no rosto." },
  { chave: "bl_pantera", nome: "Pantera", slot: "poder", raridade: 3, simbolo: "豹", cor: "#4fc8ff", habilidade: ["Desgarrón", 10, 46, "corte", "garras"], formas: [["Resurrección: Pantera", 11, 13, 2, 1, 5, { aura: "#4fc8ff", corpo: "#10283a", borda: "#a8e8ff", camadas: ["garras", "orelhas"], particula: "faisca" }]], exclusivo: true, frase: "Arranhe, Pantera!" },
  { chave: "bl_kamishini", nome: "Kamishini no Yari", slot: "poder", raridade: 3, simbolo: "狐", cor: "#d8d0ff", habilidade: ["Kamishini no Yari", 10, 47, "corte", "estocada"], exclusivo: true, frase: "A lança que se estende por treze quilômetros." },
  { chave: "bl_murcielago", nome: "Murciélago", slot: "poder", raridade: 4, simbolo: "蝙", cor: "#5fffb0", habilidade: ["Lanza del Relámpago", 12, 55, "energia", "estocada"], formas: [["Segunda Etapa", 16, 19, 4, 2, 12, { aura: "#5fffb0", corpo: "#101820", borda: "#9fffd0", camadas: ["asa", "chifre"], particula: "fumaca" }]], exclusivo: true, frase: "Feche-se, Murciélago." },
  { chave: "bl_mugetsu", nome: "Mugetsu", slot: "poder", raridade: 4, simbolo: "月", cor: "#c84aff", habilidade: ["Mugetsu", 13, 58, "sombra", "onda", 460], formas: [["Getsuga Final", 18, 22, 2, 2, 12, { aura: "#c84aff", corpo: "#0a0a12", borda: "#ff5a7a", camadas: ["cabelo-erguido", "vapor"], particula: "fumaca" }]], frase: "Tornar-se o próprio Getsuga Tenshō." },
  { chave: "bl_almighty", nome: "O Todo-Poderoso", slot: "poder", raridade: 4, simbolo: "王", cor: "#ffd36b", habilidade: ["Auswählen", 12, 55, "energia", "raio-ceu"], especial: ["Almighty", 9, "luz"], exclusivo: true, frase: "Ver o futuro e reescrevê-lo." },

  // ---- Passivas ----
  { chave: "bl_reiatsu", nome: "Reiatsu", slot: "passiva", raridade: 1, simbolo: "霊", cor: "#9fd0ff", atk: 3, res: 5, frase: "A pressão espiritual que derruba os mais fracos." },
  { chave: "bl_hierro", nome: "Hierro", slot: "passiva", raridade: 2, simbolo: "鋼", cor: "#c9d2e0", def: 3, barreira: 14, frase: "A pele de aço dos Arrancar." },
  { chave: "bl_sede", nome: "Sede de Batalha", slot: "passiva", raridade: 2, simbolo: "闘", cor: "#ffcf6b", atk: 6, critico: 6, frase: "Kenpachi luta pelo prazer de lutar." },
  { chave: "bl_blut_vene", nome: "Blut Vene", slot: "passiva", raridade: 3, simbolo: "血", cor: "#7ab8ff", def: 6, res: 8, guarda: 3, frase: "Reishi correndo nas veias como armadura." },
  { chave: "bl_vollstandig", nome: "Quincy: Vollständig", slot: "passiva", raridade: 3, simbolo: "翼", cor: "#e6f2ff", res: 6, formas: [["Vollständig", 12, 14, 3, 1, 6, { aura: "#e6f2ff", corpo: "#2a3040", borda: "#ffffff", camadas: ["asa"], particula: "floco" }]], frase: "Asas de luz e uma auréola." },
  { chave: "bl_hogyoku", nome: "Hōgyoku", slot: "passiva", raridade: 4, simbolo: "崩", cor: "#b98aff", res: 12, regeneracao: 8, formas: [["Fusão com o Hōgyoku", 16, 20, 5, 2, 12, { aura: "#b98aff", corpo: "#2a2040", borda: "#ffffff", camadas: ["asa", "marcas"], particula: "ponto" }]], frase: "A esfera que realiza o desejo de quem a carrega." },

  // ---- Roupas ----
  { chave: "bl_tapa_olho", nome: "Tapa-olho de Kenpachi", slot: "cabeca", raridade: 1, simbolo: "眼", cor: "#5a5a6a", atk: 3, res: 4, frase: "Feito para comer reiatsu e deixar a luta mais justa." },
  { chave: "bl_kenseikan", nome: "Kenseikan", slot: "cabeca", raridade: 3, simbolo: "冠", cor: "#f2f2f2", atk: 4, def: 3, res: 8, frase: "O ornamento de cabelo dos nobres Kuchiki." },
  { chave: "bl_shihakusho", nome: "Shihakushō", slot: "tronco", raridade: 1, simbolo: "死", cor: "#3a3a4a", def: 4, res: 5, frase: "O uniforme preto dos shinigami." },
  { chave: "bl_haori_capitao", nome: "Haori de Capitão", slot: "tronco", raridade: 3, simbolo: "隊", cor: "#f2f2f2", def: 7, res: 8, guarda: 3, frase: "Branco, com o número da divisão nas costas." },
  { chave: "bl_hakama", nome: "Hakama Shinigami", slot: "calca", raridade: 0, simbolo: "∏", cor: "#2a2a3a", def: 2, res: 4, frase: "Larga para o Shunpo." },
  { chave: "bl_calca_arrancar", nome: "Calça de Arrancar", slot: "calca", raridade: 2, simbolo: "∏", cor: "#e6e6f0", def: 5, res: 6, frase: "Branca como as paredes de Las Noches." },
  { chave: "bl_waraji", nome: "Waraji Shinigami", slot: "pes", raridade: 0, simbolo: "⌓", cor: "#d8c89a", def: 1, res: 5, frase: "Sandálias de palha com meias brancas." },
  { chave: "bl_botas_quincy", nome: "Botas do Wandenreich", slot: "pes", raridade: 2, simbolo: "⌓", cor: "#e6f2ff", def: 4, res: 6, frase: "Parte do uniforme branco dos Sternritter." },

  // ---- Consumíveis ----
  { chave: "bl_lanche", nome: "Lanche da Orihime", slot: "consumivel", raridade: 0, simbolo: "●", cor: "#ffcf9a", cura: 22, carga: 5, frase: "Pão com feijão doce e manteiga. Confie." },
  { chave: "bl_gikongan", nome: "Gikongan", slot: "consumivel", raridade: 0, simbolo: "丸", cor: "#9fff9a", cura: 16, carga: 12, frase: "Bala de alma para sair do corpo rápido." },
  { chave: "bl_remedio", nome: "Kit da 4ª Divisão", slot: "consumivel", raridade: 1, simbolo: "✚", cor: "#ffffff", cura: 30, carga: 14, frase: "A divisão de cura sempre tem bandagens." },
  { chave: "bl_shun_shun", nome: "Shun Shun Rikka", slot: "consumivel", raridade: 2, simbolo: "花", cor: "#ffcf6b", cura: 58, carga: 16, frase: "Eu rejeito: o escudo de Orihime desfaz a ferida." },
];
