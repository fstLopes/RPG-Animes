// A vila compartilhada: mapa em tiles, o herói do jogador e os outros jogadores online.
import Phaser from "phaser";
import { aFrente, direcaoPara, npcEm, passo, type Direcao, type Mapa, type Npc } from "../compartilhado/mapa.ts";
import { DURACAO_DO_PASSO_MS, type Jogador, type MensagemDoServidor } from "../compartilhado/protocolo.ts";
import type { Dialogo } from "./dialogo.ts";
import { montarCenario } from "./cenario.ts";
import {
  CORES_DAS_ROUPAS,
  QUADROS_DA_AGUA,
  TAMANHO_DO_TILE,
  carregarArte,
  chaveDaRespiracao,
  chaveDoHeroi,
  chaveDoNpc,
  criarAnimacoes,
  desenharBordasDasFontes,
  quadroDoPersonagem,
  type Pose,
} from "./texturas.ts";

const T = TAMANHO_DO_TILE;
/** Tempo parado olhando para baixo até começar a respirar. */
const ESPERA_PARA_RESPIRAR_MS = 900;

/** Personagem desenhado: herói, outro jogador ou NPC. */
interface Figura {
  sprite: Phaser.GameObjects.Sprite;
  sombra: Phaser.GameObjects.Image;
  /** Folha de caminhada (a de respiração é `${chave}-parado`). */
  chave: string;
  direcao: Direcao;
  /** Passos dados: alterna pé esquerdo e direito. */
  passos: number;
  parouEm: number;
}

interface Boneco extends Figura {
  nome: Phaser.GameObjects.Text;
  x: number;
  y: number;
  cor: number;
  tween: Phaser.Tweens.Tween | null;
}

interface FiguraDeNpc extends Figura {
  npc: Npc;
  fala: Phaser.GameObjects.Image;
}

export interface Comandos {
  /** Chamado a cada passo ou virada do próprio herói. */
  mover(direcao: Direcao): void;
}

export class CenaDaVila extends Phaser.Scene {
  private heroi!: Boneco;
  private readonly outros = new Map<string, Boneco>();
  private readonly npcs = new Map<string, FiguraDeNpc>();
  private teclas!: Record<"cima" | "baixo" | "esquerda" | "direita", Phaser.Input.Keyboard.Key[]>;
  private teclasDeConversa: Phaser.Input.Keyboard.Key[] = [];
  private toque: Phaser.Input.Pointer | null = null;
  private andando = false;
  private controlavel = false;

  constructor(
    private readonly mapa: Mapa,
    private readonly comandos: Comandos,
    private readonly dialogo: Dialogo,
  ) {
    super("vila");
  }

  preload(): void {
    carregarArte(this, this.mapa.npcs);
  }

  create(): void {
    criarAnimacoes(this, this.mapa.npcs);
    const cenario = montarCenario(this, this.mapa);
    let quadroDaAgua = 0;
    this.time.addEvent({ delay: 220, loop: true, callback: () => cenario.animar(++quadroDaAgua % QUADROS_DA_AGUA) });
    desenharBordasDasFontes(this, this.mapa.tiles);
    for (const npc of this.mapa.npcs) this.criarNpc(npc);

    this.heroi = this.criarBoneco("Você", 0, this.mapa.inicio.x, this.mapa.inicio.y, "baixo");

    const camera = this.cameras.main;
    camera.setBounds(0, 0, this.mapa.largura * T, this.mapa.altura * T);
    camera.setBackgroundColor("#0b0d1a");
    camera.startFollow(this.heroi.sprite, true, 0.2, 0.2);
    this.ajustarZoom();
    this.scale.on("resize", () => this.ajustarZoom());

    const teclado = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.teclas = {
      cima: [teclado.addKey(K.UP), teclado.addKey(K.W)],
      baixo: [teclado.addKey(K.DOWN), teclado.addKey(K.S)],
      esquerda: [teclado.addKey(K.LEFT), teclado.addKey(K.A)],
      direita: [teclado.addKey(K.RIGHT), teclado.addKey(K.D)],
    };
    this.teclasDeConversa = [teclado.addKey(K.SPACE), teclado.addKey(K.ENTER), teclado.addKey(K.E)];
    // Deixa o teclado livre para o campo de nome enquanto o formulário está aberto.
    teclado.disableGlobalCapture();
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => (this.toque = p));
    this.input.on("pointerup", () => (this.toque = null));
    this.input.on("gameout", () => (this.toque = null));
  }

  /** Libera o movimento (depois que o jogador escolhe o nome). */
  liberar(nome: string): void {
    this.controlavel = true;
    this.heroi.nome.setText(nome);
    this.input.keyboard?.enableGlobalCapture();
    this.cameras.main.fadeIn(450, 11, 13, 26);
  }

  /** Volta para a tela de entrada: o herói para e os outros jogadores somem. */
  travar(): void {
    this.controlavel = false;
    this.toque = null;
    this.input.keyboard?.disableGlobalCapture();
    for (const b of this.outros.values()) this.removerBoneco(b);
    this.outros.clear();
  }

  override update(tempo: number): void {
    this.posicionarNomes();
    this.animarParados(tempo);
    if (!this.controlavel) return;
    const conversar = this.teclasDeConversa.some((k) => Phaser.Input.Keyboard.JustDown(k));
    if (this.dialogo.aberto) {
      if (conversar) this.dialogo.avancar();
      return;
    }
    if (this.andando) return;
    if (conversar) {
      const frente = aFrente(this.heroi.x, this.heroi.y, this.heroi.direcao);
      const npc = npcEm(this.mapa, frente.x, frente.y);
      if (npc) {
        this.conversar(npc);
        return;
      }
    }
    const direcao = this.direcaoPedida();
    if (!direcao) return;
    this.darPasso(direcao);
  }

  /** Mensagens do servidor. */
  receber(m: MensagemDoServidor): void {
    switch (m.t) {
      case "boas-vindas": {
        this.trocarCor(this.heroi, m.voce.cor);
        this.teleportar(this.heroi, m.voce.x, m.voce.y, m.voce.direcao);
        this.cameras.main.fadeIn(350, 11, 13, 26);
        for (const b of this.outros.values()) this.removerBoneco(b);
        this.outros.clear();
        for (const j of m.outros) this.adicionarOutro(j);
        break;
      }
      case "entrou":
        this.adicionarOutro(m.jogador);
        break;
      case "moveu": {
        const b = this.outros.get(m.id);
        if (b) this.deslizar(b, m.x, m.y, m.direcao);
        break;
      }
      case "corrigir":
        this.teleportar(this.heroi, m.x, m.y, m.direcao);
        break;
      case "saiu": {
        const b = this.outros.get(m.id);
        if (b) this.removerBoneco(b);
        this.outros.delete(m.id);
        break;
      }
      case "erro":
        console.warn("[servidor]", m.motivo);
        break;
    }
  }

  /** Estado visível, usado pelos testes no navegador. */
  retrato() {
    return {
      voce: { x: this.heroi.x, y: this.heroi.y, direcao: this.heroi.direcao, cor: this.heroi.cor },
      dialogo: this.dialogo.atual,
      npcs: [...this.npcs.values()].map((f) => ({ id: f.npc.id, x: f.npc.x, y: f.npc.y, quadro: quadroDoPersonagem(f.direcao) })),
      outros: [...this.outros.entries()].map(([id, b]) => ({ id, nome: b.nome.text, x: b.x, y: b.y, direcao: b.direcao })),
    };
  }

  private direcaoPedida(): Direcao | null {
    for (const d of ["cima", "baixo", "esquerda", "direita"] as const) {
      if (this.teclas[d].some((k) => k.isDown)) return d;
    }
    const p = this.toque;
    if (p?.isDown) {
      const dx = p.worldX - this.heroi.sprite.x;
      const dy = p.worldY - this.heroi.sprite.y;
      if (Math.hypot(dx, dy) < T * 0.6) return null;
      if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "direita" : "esquerda";
      return dy > 0 ? "baixo" : "cima";
    }
    return null;
  }

  private criarNpc(npc: Npc): void {
    const chave = chaveDoNpc(npc);
    const x = npc.x * T + T / 2;
    const y = npc.y * T + T / 2;
    const sprite = this.add.sprite(x, y, chave, quadroDoPersonagem(npc.direcao));
    sprite.setDepth(5 + y / 10_000);
    const sombra = this.add.image(x, y, "sombra").setDepth(4);
    this.add
      .text(x, y - T * 0.45, npc.nome, {
        fontFamily: "Inter, system-ui, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffd27a",
        stroke: "#0b0d1a",
        strokeThickness: 3,
        resolution: 3,
      })
      .setOrigin(0.5, 1)
      .setDepth(20);
    // Balão "…" quando o herói chega perto: dá para conversar.
    const fala = this.add.image(x + T * 0.45, y - T * 0.75, "fala").setDepth(21).setScale(0.75).setVisible(false);
    this.tweens.add({ targets: fala, y: fala.y - 3, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    sprite.setInteractive();
    sprite.on("pointerdown", (_p: Phaser.Input.Pointer, _x: number, _y: number, evento: Phaser.Types.Input.EventData) => {
      if (!this.controlavel || this.dialogo.aberto || this.andando) return;
      if (direcaoPara(this.heroi.x, this.heroi.y, npc.x, npc.y)) {
        evento.stopPropagation();
        this.toque = null;
        this.conversar(npc);
      }
    });
    this.npcs.set(npc.id, { sprite, sombra, chave, direcao: npc.direcao, passos: 0, parouEm: 0, npc, fala });
  }

  /** Herói e NPC se viram um para o outro e a caixa de fala abre. */
  private conversar(npc: Npc): void {
    const paraONpc = direcaoPara(this.heroi.x, this.heroi.y, npc.x, npc.y);
    const paraOHeroi = direcaoPara(npc.x, npc.y, this.heroi.x, this.heroi.y);
    if (!paraONpc || !paraOHeroi) return;
    if (this.heroi.direcao !== paraONpc) {
      this.posar(this.heroi, paraONpc, 0);
      this.comandos.mover(paraONpc);
    }
    const figura = this.npcs.get(npc.id);
    if (figura) this.posar(figura, paraOHeroi, 0);
    this.toque = null;
    this.dialogo.abrir(npc.nome, npc.falas);
  }

  private darPasso(direcao: Direcao): void {
    const h = this.heroi;
    const destino = passo(this.mapa, h.x, h.y, direcao);
    if (!destino.andou) {
      if (h.direcao !== direcao) {
        this.posar(h, direcao, 0);
        this.comandos.mover(direcao);
      }
      return;
    }
    this.andando = true;
    this.comandos.mover(direcao);
    this.deslizar(h, destino.x, destino.y, direcao, () => (this.andando = false));
  }

  private criarBoneco(nome: string, cor: number, x: number, y: number, direcao: Direcao): Boneco {
    const sprite = this.add.sprite(x * T + T / 2, y * T + T / 2, chaveDoHeroi(cor), quadroDoPersonagem(direcao, 0));
    sprite.setDepth(5);
    const sombra = this.add.image(sprite.x, sprite.y, "sombra").setDepth(4);
    const texto = this.add
      .text(sprite.x, sprite.y - T * 0.7, nome, {
        fontFamily: "Inter, system-ui, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#0b0d1a",
        strokeThickness: 3,
        resolution: 3,
      })
      .setOrigin(0.5, 1)
      .setDepth(20);
    return { sprite, sombra, chave: chaveDoHeroi(cor), passos: 0, parouEm: 0, nome: texto, x, y, direcao, cor, tween: null };
  }

  private adicionarOutro(j: Jogador): void {
    const existente = this.outros.get(j.id);
    if (existente) this.removerBoneco(existente);
    const b = this.criarBoneco(j.nome, j.cor, j.x, j.y, j.direcao);
    b.nome.setColor(CORES_DAS_ROUPAS[j.cor] ?? "#ffffff");
    this.outros.set(j.id, b);
  }

  private removerBoneco(b: Boneco): void {
    b.tween?.stop();
    b.sprite.destroy();
    b.sombra.destroy();
    b.nome.destroy();
  }

  private trocarCor(b: Boneco, cor: number): void {
    b.cor = cor;
    b.chave = chaveDoHeroi(cor);
    this.posar(b, b.direcao, 0);
  }

  private teleportar(b: Boneco, x: number, y: number, direcao: Direcao): void {
    b.tween?.stop();
    b.tween = null;
    b.x = x;
    b.y = y;
    b.sprite.setPosition(x * T + T / 2, y * T + T / 2);
    this.posar(b, direcao, 0);
    if (b === this.heroi) this.andando = false;
  }

  private deslizar(b: Boneco, x: number, y: number, direcao: Direcao, fim?: () => void): void {
    b.direcao = direcao;
    const longe = Math.abs(x - b.x) + Math.abs(y - b.y) > 1;
    b.x = x;
    b.y = y;
    b.tween?.stop();
    if (longe) {
      this.teleportar(b, x, y, direcao);
      fim?.();
      return;
    }
    // Cada passo mostra o pé (alternando esquerdo e direito) e depois o "parado alto".
    const pe: Pose = b.passos++ % 2 === 0 ? 1 : 3;
    this.posar(b, direcao, pe);
    this.efeitoDoPasso(b.sprite.x, b.sprite.y, x, y);
    let meio = false;
    b.tween = this.tweens.add({
      targets: b.sprite,
      x: x * T + T / 2,
      y: y * T + T / 2,
      duration: DURACAO_DO_PASSO_MS,
      ease: "Linear",
      onUpdate: (tw) => {
        if (!meio && tw.progress >= 0.5) {
          meio = true;
          this.posar(b, direcao, 2);
        }
      },
      onComplete: () => {
        b.tween = null;
        this.posar(b, direcao, 0);
        fim?.();
      },
    });
  }

  private posicionarNomes(): void {
    for (const b of [this.heroi, ...this.outros.values()]) {
      b.nome.setPosition(b.sprite.x, b.sprite.y - T * 0.45);
      b.sprite.setDepth(b === this.heroi ? 10 + b.sprite.y / 10_000 : 5 + b.sprite.y / 10_000);
      b.sombra.setPosition(b.sprite.x, b.sprite.y);
    }
    for (const f of this.npcs.values()) {
      const perto = Math.abs(f.npc.x - this.heroi.x) + Math.abs(f.npc.y - this.heroi.y) <= 2;
      f.fala.setVisible(this.controlavel && perto && !this.dialogo.aberto);
    }
  }

  /** Põe a figura numa pose de caminhada (para a respiração, se estiver tocando). */
  private posar(f: Figura, direcao: Direcao, pose: Pose): void {
    f.direcao = direcao;
    if (f.sprite.anims.isPlaying) f.sprite.stop();
    f.sprite.setTexture(f.chave, quadroDoPersonagem(direcao, pose));
    if (pose === 0) f.parouEm = this.time.now;
  }

  /** Quem fica parado olhando para baixo começa a respirar. */
  private animarParados(agora: number): void {
    const figuras: Figura[] = [this.heroi, ...this.outros.values(), ...this.npcs.values()];
    for (const f of figuras) {
      if (f.direcao !== "baixo" || f.sprite.anims.isPlaying) continue;
      if ("tween" in f && f.tween) continue;
      if (Number(f.sprite.frame.name) !== 0 || f.sprite.texture.key !== f.chave) continue;
      if (agora - f.parouEm < ESPERA_PARA_RESPIRAR_MS) continue;
      const animacao = chaveDaRespiracao(f.chave);
      if (this.anims.exists(animacao)) f.sprite.play(animacao);
    }
  }

  /** Folhinhas ao sair da grama, respingo ao pisar na ponte. */
  private efeitoDoPasso(px: number, py: number, x: number, y: number): void {
    const origem = this.mapa.tiles[Math.floor(py / T)]?.[Math.floor(px / T)];
    const destino = this.mapa.tiles[y]?.[x];
    let efeito: string | null = null;
    let ex = px;
    let ey = py;
    if (destino === "ponte") [efeito, ex, ey] = ["respingo", x * T + T / 2, y * T + T / 2];
    else if (origem === "grama" || origem === "flores") efeito = "passo-grama";
    if (!efeito || !this.anims.exists(efeito)) return;
    const s = this.add.sprite(ex, ey, efeito).setDepth(4.5);
    s.play(efeito);
    s.once("animationcomplete", () => s.destroy());
  }

  private ajustarZoom(): void {
    const { width, height } = this.scale.gameSize;
    const zoom = Phaser.Math.Clamp(Math.floor(Math.min(width, height) / (T * 9)), 1, 3);
    this.cameras.main.setZoom(zoom);
  }
}
