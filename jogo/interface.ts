// Arte da interface (public/arte/interface) e dos cenários de batalha, mais pequenos
// ajudantes de HTML usados pelas telas por cima do mapa.
import type { Tema } from "../compartilhado/mapa.ts";

/**
 * Endereço completo de um arquivo de public/. Um url() relativo dentro do CSS do build
 * seria lido a partir da pasta assets/ e não acharia a arte.
 */
export function endereco(caminho: string): string {
  return new URL(caminho, document.baseURI).href;
}

export function esc(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Peças da pasta interface/ que o CSS usa como `var(--ui-<nome>)`. */
const PECAS_DA_INTERFACE = [
  "painel",
  "painel-claro",
  "aba",
  "aba-ativa",
  "botao",
  "botao-hover",
  "botao-apertado",
  "botao-desativado",
  "botao-perigo",
  "slot",
  "slot-equipado",
  "slot-selecionado",
  "raridade-0",
  "raridade-1",
  "raridade-2",
  "raridade-3",
  "raridade-4",
  "lugar-cabeca",
  "lugar-tronco",
  "lugar-calca",
  "lugar-pes",
  "lugar-arma",
  "lugar-poder",
  "lugar-passiva",
  "lugar-consumivel",
  ...["mochila", "ficha", "mapa", "config", "fechar", "sair"].flatMap((b) => [`botao-${b}`, `botao-${b}-hover`]),
] as const;

/** Põe o endereço de cada peça numa variável CSS em :root (uma vez, ao abrir o jogo). */
export function aplicarArteDaInterface(): void {
  const raiz = document.documentElement.style;
  for (const peca of PECAS_DA_INTERFACE) raiz.setProperty(`--ui-${peca}`, `url("${endereco(`arte/interface/${peca}.png`)}")`);
}

export function iconeDaInterface(nome: "atk" | "def" | "res" | "pv" | "energia" | "xp" | "nivel"): string {
  return endereco(`arte/interface/icone-${nome}.png`);
}

export function iconeDoItem(chave: string): string {
  return endereco(`icones/itens/${chave}.webp`);
}

/**
 * Cenário de fundo da luta: arte/batalha/<anime>/<regiao>.png, e a versão "-forte"
 * para os chefes quando a região tiver uma.
 */
const CENARIOS_DE_CHEFE = new Set<string>(["one-piece/east-blue"]);

export function cenarioDaBatalha(tema: Tema, chefe: boolean): string | null {
  if (tema === "vila") return null;
  return endereco(`arte/batalha/${tema}${chefe && CENARIOS_DE_CHEFE.has(tema) ? "-forte" : ""}.png`);
}
