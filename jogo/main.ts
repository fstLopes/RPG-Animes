import Phaser from "phaser";
import { cidade } from "../compartilhado/mapas/cidade.ts";
import { limparNome } from "../compartilhado/protocolo.ts";
import { CenaDaVila } from "./cena-da-vila.ts";
import { Dialogo } from "./dialogo.ts";
import { Rede, enderecoDoServidor, type EstadoDaRede } from "./rede.ts";
import "./estilo.css";

const CHAVE_DO_NOME = "rpg-animes:nome";

/** O nome lembrado é só uma conveniência: sem localStorage (aba privada, página embutida) o jogo segue. */
function lembrarNome(nome?: string): string {
  try {
    if (nome !== undefined) localStorage.setItem(CHAVE_DO_NOME, nome);
    return localStorage.getItem(CHAVE_DO_NOME) ?? "";
  } catch {
    return nome ?? "";
  }
}

let rede: Rede | null = null;
const dialogo = new Dialogo(
  document.querySelector<HTMLElement>("#dialogo")!,
  document.querySelector<HTMLElement>("#dialogo-nome")!,
  document.querySelector<HTMLElement>("#dialogo-texto")!,
);
const cena = new CenaDaVila(cidade, { mover: (d) => rede?.mover(d) }, dialogo);

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "jogo",
  backgroundColor: "#0b0d1a",
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
  scene: cena,
});

const formulario = document.querySelector<HTMLFormElement>("#entrada")!;
const campo = document.querySelector<HTMLInputElement>("#nome")!;
const selo = document.querySelector<HTMLElement>("#conexao")!;
document.querySelector("#lugar")!.textContent = cidade.nome;
campo.value = lembrarNome();
campo.focus();

const TEXTO_DO_ESTADO: Record<EstadoDaRede, string> = {
  desligado: "Offline",
  conectando: "Conectando…",
  online: "Online",
};

function mostrarEstado(estado: EstadoDaRede, jogadores?: number) {
  selo.hidden = false;
  selo.dataset.estado = estado;
  selo.textContent = estado === "online" && jogadores ? `Online · ${jogadores} na vila` : TEXTO_DO_ESTADO[estado];
}

formulario.addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = limparNome(campo.value);
  if (!nome) {
    campo.setCustomValidity("Use de 2 a 16 letras, números, espaço, hífen ou sublinhado.");
    campo.reportValidity();
    return;
  }
  lembrarNome(nome);
  formulario.hidden = true;
  campo.blur();
  cena.liberar(nome);

  const servidor = enderecoDoServidor();
  rede = new Rede(servidor, cidade.id, nome, {
    mensagem(m) {
      cena.receber(m);
      if (selo.dataset.estado === "online" || m.t === "boas-vindas") mostrarEstado("online", cena.retrato().outros.length + 1);
    },
    estado(e) {
      mostrarEstado(e, e === "online" ? cena.retrato().outros.length + 1 : undefined);
      if (e === "desligado" && !servidor) selo.textContent = "Offline · sem servidor";
    },
  });
  rede.conectar();
});
campo.addEventListener("input", () => campo.setCustomValidity(""));

// Para os testes no navegador.
(window as unknown as { rpgAnimes: unknown }).rpgAnimes = { estado: () => cena.retrato() };
