// Regras de uma sala (um mapa compartilhado). Não depende da Cloudflare: o Durable
// Object em sala-do-mapa.ts só traduz os WebSockets e o alarme para estas chamadas,
// e os testes usam conexões e relógio falsos.
//
// O servidor decide tudo: posição dos heróis, inimigos andando (a cada `tick`), lutas
// (o motor da Torre roda aqui, em servidor/src/progresso.ts), baús, moedas e portais.
import type { PosicaoSalva } from "../../compartilhado/contas.ts";
import { tipoDeInimigo } from "../../compartilhado/inimigos.ts";
import { mapaPorId } from "../../compartilhado/mapas/index.ts";
import {
  DIRECOES,
  aFrente,
  bauEm,
  distancia,
  passavel,
  passo,
  portalEm,
  type Direcao,
  type Mapa,
  type PontoDeInimigo,
} from "../../compartilhado/mapa.ts";
import {
  CORES_DOS_HEROIS,
  FECHAMENTO_SEM_VOLTA,
  INTERVALO_MINIMO_DO_PASSO_MS,
  MAXIMO_DE_JOGADORES_POR_SALA,
  RAJADA_DE_PASSOS,
  lerMensagemDoCliente,
  type CodigoDeErro,
  type InimigoNoMapa,
  type Jogador,
  type MensagemDoServidor,
} from "../../compartilhado/protocolo.ts";
import type { Aleatorio } from "../../nucleo/dominio/tipos.ts";
import type { ServicoDoNpc } from "../../compartilhado/mapa.ts";
import type { Sessao } from "./contas.ts";
import { comprar, melhorar, redistribuir, telaDoServico, treinar, vender, type Resposta } from "./servicos.ts";
import {
  alternarItem,
  comecarLuta,
  distribuir,
  emLuta,
  encerrarLuta,
  equiparTudo,
  escolherRecompensa,
  jogarTurno,
  lerProgresso,
  novoProgresso,
  resumoDoHeroi,
  salvarProgresso,
  type Progresso,
} from "./progresso.ts";

/** Intervalo mínimo entre dois salvamentos da posição de um herói enquanto ele anda. */
export const INTERVALO_DE_SALVAMENTO_MS = 5_000;
/** Ritmo do relógio dos inimigos (o Durable Object chama `tick` com o alarme). */
export const TICK_MS = 250;
/** Inimigo vê quem chega a esta distância (em passos)… */
export const RAIO_DE_VISAO = 4;
/** …e desiste se o herói se afasta tanto assim da casa dele. */
export const RAIO_DE_PERSEGUICAO = 7;
export const PASSO_DO_INIMIGO_MS = 700;
export const PASSO_DA_PERSEGUICAO_MS = 380;
export const VOLTA_DO_INIMIGO_MS = 20_000;
export const VOLTA_DO_CHEFE_MS = 60_000;

/** O que o servidor guarda de cada conexão (sobrevive à hibernação do Durable Object). */
export interface EstadoDaConexao {
  jogador: Jogador | null;
  /** Conta do jogador, ou null para convidado. */
  contaId: number | null;
  /** Passos que ainda podem ser dados agora (balde que enche com o tempo). */
  credito: number;
  ultimaRecarga: number;
  ultimoSalvamento: number;
}

export interface Conexao {
  readonly estado: EstadoDaConexao | null;
  /** Ainda dá para enviar (a conexão pode fechar enquanto a conta é consultada). */
  readonly aberta: boolean;
  guardar(estado: EstadoDaConexao): void;
  enviar(mensagem: MensagemDoServidor): void;
  fechar(codigo: number, motivo: string): void;
}

export interface Relogio {
  agora(): number;
  novoId(): string;
  aleatorio: Aleatorio;
}

/** Acesso às contas a partir da sala (no servidor, chamadas ao Durable Object das contas). */
export interface AcessoAsContas {
  sessao(token: string): Promise<Sessao | null>;
  salvarPosicao(contaId: number, posicao: PosicaoSalva): Promise<void>;
  salvarProgresso(contaId: number, dados: string): Promise<void>;
}

interface Identidade {
  nome: string;
  contaId: number | null;
  posicao: PosicaoSalva | null;
  progresso: string | null;
}

interface InimigoVivo {
  ponto: PontoDeInimigo;
  x: number;
  y: number;
  direcao: Direcao;
  /** Id do herói que ele persegue. */
  alvo: string | null;
  /** Id do herói com quem está lutando. */
  lutandoCom: string | null;
  /** Derrotado: volta para casa nesta hora. */
  voltaEm: number | null;
  proximoPasso: number;
}

export class Sala {
  private readonly inimigos = new Map<string, InimigoVivo>();
  /** Ficha de cada herói na sala (por id do jogador). */
  private readonly fichas = new Map<string, Progresso>();
  /** NPC cujo menu cada jogador abriu por último. */
  private readonly servicoAberto = new Map<string, string>();

  constructor(
    private readonly mapa: Mapa,
    private readonly conexoes: () => Conexao[],
    private readonly relogio: Relogio,
    private readonly contas: AcessoAsContas,
  ) {
    for (const ponto of mapa.inimigos) {
      this.inimigos.set(ponto.id, { ponto, x: ponto.x, y: ponto.y, direcao: "baixo", alvo: null, lutandoCom: null, voltaEm: null, proximoPasso: 0 });
    }
  }

  jogadores(): Jogador[] {
    return this.conexoes().flatMap((c) => (c.estado?.jogador ? [c.estado.jogador] : []));
  }

  /** Inimigos visíveis agora (fora de luta e não derrotados). */
  inimigosVisiveis(): InimigoNoMapa[] {
    return [...this.inimigos.values()].filter((i) => !i.lutandoCom && i.voltaEm === null).map(visivel);
  }

  /** Para os testes: ficha de um jogador. */
  ficha(jogadorId: string): Progresso | undefined {
    return this.fichas.get(jogadorId);
  }

  async receber(origem: Conexao, texto: unknown): Promise<void> {
    const mensagem = lerMensagemDoCliente(texto);
    if (!mensagem) {
      this.erro(origem, "mensagem-invalida", "mensagem inválida");
      return;
    }
    switch (mensagem.t) {
      case "mover":
        return this.mover(origem, mensagem.direcao, mensagem.seq);
      case "acao":
        return this.acao(origem, mensagem.id);
      case "recompensa":
        return this.recompensa(origem, mensagem.chave);
      case "atributo":
        return this.atributo(origem, mensagem.atributo);
      case "equipar":
        return this.equipar(origem, mensagem.id);
      case "equipar-melhores":
        return this.equipar(origem, null);
      case "servico":
        return this.servico(origem, mensagem.npc, null);
      case "comprar":
        return this.servico(origem, null, ["loja", (f) => comprar(f, mensagem.chave)]);
      case "vender":
        return this.servico(origem, null, ["loja", (f) => vender(f, mensagem.id)]);
      case "treinar":
        return this.servico(origem, null, ["treino", (f) => treinar(f, mensagem.id)]);
      case "melhorar":
        return this.servico(origem, null, ["treino", (f) => melhorar(f, mensagem.id)]);
      case "redistribuir":
        return this.servico(origem, null, ["cura", (f) => redistribuir(f)]);
      case "entrar":
        break;
    }
    if (origem.estado?.jogador) return;
    if ("nome" in mensagem) {
      this.entrar(origem, { nome: mensagem.nome, contaId: null, posicao: null, progresso: null });
      return;
    }
    const sessao = await this.contas.sessao(mensagem.token);
    if (!origem.aberta || origem.estado?.jogador) return;
    if (!sessao) {
      this.erro(origem, "sessao-invalida", "sessão expirada, entre de novo");
      origem.fechar(FECHAMENTO_SEM_VOLTA, "sessão inválida");
      return;
    }
    const salva = sessao.posicao;
    if (salva && salva.mapa !== this.mapa.id && mapaPorId(salva.mapa)) {
      // A conta parou em outro mapa: o jogo troca de sala.
      origem.enviar({ t: "trocar-mapa", mapa: salva.mapa });
      return;
    }
    this.expulsarOutraConexaoDaConta(origem, sessao.contaId);
    this.entrar(origem, { nome: sessao.perfil.nome, contaId: sessao.contaId, posicao: sessao.posicao, progresso: sessao.progresso });
  }

  sair(origem: Conexao): void {
    const estado = origem.estado;
    const jogador = estado?.jogador;
    if (!estado || !jogador) return;
    origem.guardar({ ...estado, jogador: null });
    const ficha = this.fichas.get(jogador.id);
    if (ficha) {
      this.soltarInimigoDaLuta(jogador.id);
      encerrarLuta(ficha);
      this.salvarFicha(estado.contaId, ficha);
      this.fichas.delete(jogador.id);
      this.servicoAberto.delete(jogador.id);
    }
    this.salvar(estado.contaId, jogador);
    this.paraOsOutros(origem, { t: "saiu", id: jogador.id });
  }

  /** Relógio dos inimigos. Devolve se ainda há alguém na sala (para agendar o próximo). */
  tick(): boolean {
    const agora = this.relogio.agora();
    const jogadores = this.conexoes().filter((c) => c.estado?.jogador);
    if (jogadores.length === 0) return false;
    const mudou: InimigoNoMapa[] = [];
    const alerta: string[] = [];
    const lutas: [Conexao, InimigoVivo][] = [];

    for (const i of this.inimigos.values()) {
      if (i.lutandoCom) continue;
      if (i.voltaEm !== null) {
        if (agora < i.voltaEm || this.ocupado(i.ponto.x, i.ponto.y, i)) continue;
        Object.assign(i, { x: i.ponto.x, y: i.ponto.y, direcao: "baixo", voltaEm: null, alvo: null, proximoPasso: agora + PASSO_DO_INIMIGO_MS });
        mudou.push(visivel(i));
        continue;
      }
      const tipo = tipoDeInimigo(i.ponto.tipo);
      if (!tipo || tipo.parado || agora < i.proximoPasso) continue;

      let alvo = i.alvo ? jogadores.find((c) => c.estado!.jogador!.id === i.alvo) : undefined;
      if (alvo && (!this.livre(alvo) || distancia(alvo.estado!.jogador!, i.ponto) > RAIO_DE_PERSEGUICAO)) alvo = undefined;
      if (!alvo) {
        i.alvo = null;
        alvo = jogadores
          .filter((c) => this.livre(c) && distancia(c.estado!.jogador!, i) <= RAIO_DE_VISAO && distancia(c.estado!.jogador!, i.ponto) <= RAIO_DE_PERSEGUICAO)
          .sort((a, b) => distancia(a.estado!.jogador!, i) - distancia(b.estado!.jogador!, i))[0];
        if (alvo) {
          i.alvo = alvo.estado!.jogador!.id;
          alerta.push(i.ponto.id);
        }
      }
      if (alvo) {
        const j = alvo.estado!.jogador!;
        if (distancia(j, i) === 1) {
          i.direcao = direcaoAte(i, j);
          lutas.push([alvo, i]);
          continue;
        }
        if (this.andarAte(i, j)) mudou.push(visivel(i));
        i.proximoPasso = agora + PASSO_DA_PERSEGUICAO_MS;
        if (distancia(j, i) === 1) lutas.push([alvo, i]);
        continue;
      }
      i.proximoPasso = agora + PASSO_DO_INIMIGO_MS * (0.6 + this.relogio.aleatorio() * 0.8);
      if (this.relogio.aleatorio() < 0.45 && this.vagar(i)) mudou.push(visivel(i));
    }

    if (mudou.length || alerta.length) this.paraTodos({ t: "inimigos", mudou, sumiu: [], alerta });
    for (const [c, i] of lutas) this.iniciarLuta(c, i);
    return true;
  }

  private entrar(origem: Conexao, identidade: Identidade): void {
    const outros = this.jogadores();
    if (outros.length >= MAXIMO_DE_JOGADORES_POR_SALA) {
      this.erro(origem, "sala-cheia", "sala cheia");
      origem.fechar(1013, "sala cheia");
      return;
    }
    const salva = identidade.posicao;
    const usarSalva = salva && salva.mapa === this.mapa.id && passavel(this.mapa, salva.x, salva.y) && !portalEm(this.mapa, salva.x, salva.y);
    const jogador: Jogador = {
      id: this.relogio.novoId(),
      nome: identidade.nome,
      cor: corMenosUsada(outros),
      x: usarSalva ? salva.x : this.mapa.inicio.x,
      y: usarSalva ? salva.y : this.mapa.inicio.y,
      direcao: usarSalva ? salva.direcao : "baixo",
    };
    const ficha = identidade.contaId === null ? novoProgresso() : lerProgresso(identidade.progresso);
    this.fichas.set(jogador.id, ficha);
    const agora = this.relogio.agora();
    origem.guardar({ jogador, contaId: identidade.contaId, credito: RAJADA_DE_PASSOS, ultimaRecarga: agora, ultimoSalvamento: agora });
    origem.enviar({
      t: "boas-vindas",
      voce: jogador,
      outros,
      mapa: this.mapa.id,
      inimigos: this.inimigosVisiveis(),
      coletados: this.coletadosAqui(ficha),
      heroi: resumoDoHeroi(ficha),
    });
    this.paraOsOutros(origem, { t: "entrou", jogador });
  }

  /** Uma conta joga em um lugar só: a conexão antiga sai quando a conta entra de novo. */
  private expulsarOutraConexaoDaConta(origem: Conexao, contaId: number): void {
    for (const c of this.conexoes()) {
      if (c === origem || c.estado?.contaId !== contaId || !c.estado.jogador) continue;
      this.sair(c);
      this.erro(c, "outro-aparelho", "sua conta entrou em outro lugar");
      c.fechar(FECHAMENTO_SEM_VOLTA, "conta em outro lugar");
    }
  }

  private mover(origem: Conexao, direcao: Direcao, seq: number): void {
    const estado = origem.estado;
    const jogador = estado?.jogador;
    if (!estado || !jogador) return;
    const ficha = this.fichas.get(jogador.id);

    const agora = this.relogio.agora();
    const credito = Math.min(RAJADA_DE_PASSOS, estado.credito + (agora - estado.ultimaRecarga) / INTERVALO_MINIMO_DO_PASSO_MS);
    if (credito < 1 || (ficha && emLuta(ficha))) {
      // Rápido demais, ou no meio de uma luta: o jogo volta para a última posição aceita.
      origem.guardar({ ...estado, credito, ultimaRecarga: agora });
      origem.enviar({ t: "corrigir", x: jogador.x, y: jogador.y, direcao: jogador.direcao, seq });
      return;
    }

    // Encostar num inimigo começa a luta; encostar num baú abre.
    const frente = aFrente(jogador.x, jogador.y, direcao);
    const inimigo = this.inimigoEm(frente.x, frente.y);
    const bau = bauEm(this.mapa, frente.x, frente.y);
    const destino = inimigo ? { x: jogador.x, y: jogador.y, andou: false } : passo(this.mapa, jogador.x, jogador.y, direcao);
    const novo: Jogador = { ...jogador, x: destino.x, y: destino.y, direcao };
    const salvarAgora = estado.contaId !== null && agora - estado.ultimoSalvamento >= INTERVALO_DE_SALVAMENTO_MS;
    origem.guardar({
      ...estado,
      jogador: novo,
      credito: destino.andou ? credito - 1 : credito,
      ultimaRecarga: agora,
      ultimoSalvamento: salvarAgora ? agora : estado.ultimoSalvamento,
    });
    if (salvarAgora) this.salvar(estado.contaId, novo);
    this.paraOsOutros(origem, { t: "moveu", id: novo.id, x: novo.x, y: novo.y, direcao });

    if (inimigo) {
      // O jogo andou por conta própria; volta para onde o servidor deixou.
      origem.enviar({ t: "corrigir", x: novo.x, y: novo.y, direcao, seq });
      this.iniciarLuta(origem, inimigo);
      return;
    }
    if (ficha && bau) this.coletar(origem, ficha, bau.id, bau.moedas);
    const moeda = this.mapa.coletaveis.find((c) => c.tipo === "moeda" && c.x === novo.x && c.y === novo.y);
    if (ficha && moeda && destino.andou) this.coletar(origem, ficha, moeda.id, moeda.moedas);
    const portal = destino.andou ? portalEm(this.mapa, novo.x, novo.y) : null;
    if (portal) void this.atravessar(origem, portal.destino);
  }

  private async atravessar(origem: Conexao, destino: PosicaoSalva): Promise<void> {
    const estado = origem.estado;
    const jogador = estado?.jogador;
    if (!estado || !jogador) return;
    const ficha = this.fichas.get(jogador.id);
    if (estado.contaId !== null) {
      // Salva antes de mandar o jogo trocar de sala, para a outra sala já achar o herói lá.
      await Promise.all([
        this.contas.salvarPosicao(estado.contaId, destino).catch((e) => console.error("salvar posição", e)),
        ficha ? this.contas.salvarProgresso(estado.contaId, salvarProgresso(ficha)).catch((e) => console.error("salvar ficha", e)) : null,
      ]);
      origem.guardar({ ...estado, contaId: null });
    }
    if (origem.aberta) origem.enviar({ t: "trocar-mapa", mapa: destino.mapa });
  }

  private coletar(origem: Conexao, ficha: Progresso, id: string, moedas: number): void {
    const chave = `${this.mapa.id}:${id}`;
    if (ficha.coletados.includes(chave)) return;
    ficha.coletados.push(chave);
    ficha.estado.moedas += moedas;
    origem.enviar({ t: "coletou", id, moedas });
    origem.enviar({ t: "heroi", heroi: resumoDoHeroi(ficha) });
    this.salvarFicha(origem.estado?.contaId ?? null, ficha);
  }

  private coletadosAqui(ficha: Progresso): string[] {
    const prefixo = `${this.mapa.id}:`;
    return ficha.coletados.filter((c) => c.startsWith(prefixo)).map((c) => c.slice(prefixo.length));
  }

  // ── Lutas ──────────────────────────────────────────────────────────────

  private iniciarLuta(origem: Conexao, i: InimigoVivo): void {
    const jogador = origem.estado?.jogador;
    const ficha = jogador ? this.fichas.get(jogador.id) : undefined;
    const tipo = tipoDeInimigo(i.ponto.tipo);
    if (!jogador || !ficha || !tipo || i.lutandoCom || i.voltaEm !== null || emLuta(ficha)) return;
    const quadro = comecarLuta(ficha, i.ponto.id, i.ponto.tipo, this.relogio.aleatorio);
    if (!quadro) return;
    i.lutandoCom = jogador.id;
    i.alvo = null;
    this.paraTodos({ t: "inimigos", mudou: [], sumiu: [i.ponto.id], alerta: [] });
    origem.enviar({ t: "batalha", quadro, grito: tipo.grito });
  }

  private acao(origem: Conexao, acaoId: string): void {
    const estado = origem.estado;
    const jogador = estado?.jogador;
    const ficha = jogador ? this.fichas.get(jogador.id) : undefined;
    if (!estado || !jogador || !ficha?.luta) return;
    const inimigoId = ficha.luta.inimigoId;
    const r = jogarTurno(ficha, acaoId, this.relogio.aleatorio);
    if (!r.aceito) {
      origem.enviar({ t: "aviso", texto: r.motivo ?? "Ação recusada." });
      return;
    }
    origem.enviar({ t: "turno", eventos: r.eventos, quadro: r.quadro, fim: r.fim });
    if (!r.fim) return;
    const i = this.inimigos.get(inimigoId);
    if (r.fim.resultado === "vitoria") {
      if (i) {
        const chefe = tipoDeInimigo(i.ponto.tipo)?.chefe ?? false;
        Object.assign(i, { lutandoCom: null, alvo: null, x: i.ponto.x, y: i.ponto.y, voltaEm: this.relogio.agora() + (chefe ? VOLTA_DO_CHEFE_MS : VOLTA_DO_INIMIGO_MS) });
      }
    } else {
      this.soltarInimigoDaLuta(jogador.id);
      // Derrota: o herói acorda na chegada do mapa, com a vida cheia na próxima luta.
      const novo: Jogador = { ...jogador, x: this.mapa.inicio.x, y: this.mapa.inicio.y, direcao: "cima" };
      origem.guardar({ ...estado, jogador: novo });
      origem.enviar({ t: "corrigir", x: novo.x, y: novo.y, direcao: novo.direcao, seq: -1 });
      this.paraOsOutros(origem, { t: "moveu", id: novo.id, x: novo.x, y: novo.y, direcao: novo.direcao });
    }
    origem.enviar({ t: "heroi", heroi: resumoDoHeroi(ficha) });
    this.salvarFicha(estado.contaId, ficha);
  }

  private recompensa(origem: Conexao, chave: string | null): void {
    const jogador = origem.estado?.jogador;
    const ficha = jogador ? this.fichas.get(jogador.id) : undefined;
    if (!ficha) return;
    if (!escolherRecompensa(ficha, chave)) {
      origem.enviar({ t: "aviso", texto: "Não foi possível pegar esse item." });
      return;
    }
    origem.enviar({ t: "heroi", heroi: resumoDoHeroi(ficha) });
    this.salvarFicha(origem.estado?.contaId ?? null, ficha);
  }

  private atributo(origem: Conexao, atributo: "atk" | "def" | "res"): void {
    const jogador = origem.estado?.jogador;
    const ficha = jogador ? this.fichas.get(jogador.id) : undefined;
    if (!ficha || !distribuir(ficha, atributo)) return;
    origem.enviar({ t: "heroi", heroi: resumoDoHeroi(ficha) });
    this.salvarFicha(origem.estado?.contaId ?? null, ficha);
  }

  /** Mochila: equipa/retira um item (id) ou monta o melhor conjunto (null). */
  private equipar(origem: Conexao, id: number | null): void {
    const jogador = origem.estado?.jogador;
    const ficha = jogador ? this.fichas.get(jogador.id) : undefined;
    if (!ficha) return;
    const motivo = id === null ? (equiparTudo(ficha) ? null : "Não dá para trocar de equipamento agora.") : alternarItem(ficha, id);
    if (motivo) {
      origem.enviar({ t: "aviso", texto: motivo });
      return;
    }
    origem.enviar({ t: "heroi", heroi: resumoDoHeroi(ficha) });
    this.salvarFicha(origem.estado?.contaId ?? null, ficha);
  }

  /**
   * Serviços dos NPCs. `npcId` abre o menu; `fazer` é uma compra, venda ou treino no
   * menu aberto. Tudo exige estar ao lado do NPC (o servidor não confia no jogo).
   */
  private servico(origem: Conexao, npcId: string | null, pedido: [ServicoDoNpc, (f: Progresso) => Resposta] | null): void {
    const jogador = origem.estado?.jogador;
    const ficha = jogador ? this.fichas.get(jogador.id) : undefined;
    if (!jogador || !ficha) return;
    const id = npcId ?? this.servicoAberto.get(jogador.id);
    const npc = this.mapa.npcs.find((n) => n.id === id);
    if (!npc?.servico || distancia(jogador, npc) !== 1 || emLuta(ficha)) {
      origem.enviar({ t: "aviso", texto: "Chegue perto do NPC para usar o serviço." });
      return;
    }
    if (pedido && npc.servico !== pedido[0]) return;
    this.servicoAberto.set(jogador.id, npc.id);
    let resultado: Resposta | undefined;
    if (pedido) {
      resultado = pedido[1](ficha);
      if (resultado.ok) {
        origem.enviar({ t: "heroi", heroi: resumoDoHeroi(ficha) });
        this.salvarFicha(origem.estado?.contaId ?? null, ficha);
      }
    }
    origem.enviar({ t: "servico", tela: telaDoServico(ficha, npc.servico, this.relogio.aleatorio), ...(resultado ? { resultado } : {}) });
    // O estoque novo é sorteado ao abrir: salva para não mudar a cada visita.
    if (!pedido) this.salvarFicha(origem.estado?.contaId ?? null, ficha);
  }

  /** O inimigo volta para casa (herói saiu ou perdeu). */
  private soltarInimigoDaLuta(jogadorId: string): void {
    for (const i of this.inimigos.values()) {
      if (i.lutandoCom !== jogadorId) continue;
      Object.assign(i, { lutandoCom: null, alvo: null, x: i.ponto.x, y: i.ponto.y, direcao: "baixo" as Direcao });
      if (this.ocupado(i.x, i.y, i)) i.voltaEm = this.relogio.agora() + 2_000;
      else this.paraTodos({ t: "inimigos", mudou: [visivel(i)], sumiu: [], alerta: [] });
    }
  }

  // ── Movimento dos inimigos ─────────────────────────────────────────────

  private inimigoEm(x: number, y: number): InimigoVivo | null {
    for (const i of this.inimigos.values()) {
      if (!i.lutandoCom && i.voltaEm === null && i.x === x && i.y === y) return i;
    }
    return null;
  }

  /** Herói ou outro inimigo no tile (para um inimigo não pisar). */
  private ocupado(x: number, y: number, quem: InimigoVivo): boolean {
    if (this.jogadores().some((j) => j.x === x && j.y === y)) return true;
    const outro = this.inimigoEm(x, y);
    return outro !== null && outro !== quem;
  }

  private podePisar(i: InimigoVivo, x: number, y: number): boolean {
    return passavel(this.mapa, x, y) && !portalEm(this.mapa, x, y) && !this.ocupado(x, y, i) && !this.mapa.coletaveis.some((c) => c.x === x && c.y === y);
  }

  private vagar(i: InimigoVivo): boolean {
    const opcoes = DIRECOES.filter((d) => {
      const f = aFrente(i.x, i.y, d);
      return distancia(f, i.ponto) <= i.ponto.raio && this.podePisar(i, f.x, f.y);
    });
    if (opcoes.length === 0) return false;
    const d = opcoes[Math.floor(this.relogio.aleatorio() * opcoes.length)]!;
    const f = aFrente(i.x, i.y, d);
    Object.assign(i, { x: f.x, y: f.y, direcao: d });
    return true;
  }

  private andarAte(i: InimigoVivo, alvo: { x: number; y: number }): boolean {
    const dx = alvo.x - i.x;
    const dy = alvo.y - i.y;
    const horizontal: Direcao = dx > 0 ? "direita" : "esquerda";
    const vertical: Direcao = dy > 0 ? "baixo" : "cima";
    const ordem: Direcao[] = Math.abs(dx) >= Math.abs(dy) ? [horizontal, vertical] : [vertical, horizontal];
    for (const d of ordem) {
      if ((d === horizontal && dx === 0) || (d === vertical && dy === 0)) continue;
      const f = aFrente(i.x, i.y, d);
      if (this.podePisar(i, f.x, f.y) && distancia(f, i.ponto) <= RAIO_DE_PERSEGUICAO) {
        Object.assign(i, { x: f.x, y: f.y, direcao: d });
        return true;
      }
    }
    return false;
  }

  /** Herói que pode ser perseguido: na sala e fora de luta. */
  private livre(c: Conexao): boolean {
    const j = c.estado?.jogador;
    const ficha = j ? this.fichas.get(j.id) : undefined;
    return !!j && !!ficha && !emLuta(ficha);
  }

  // ── Salvamento e envio ─────────────────────────────────────────────────

  private salvar(contaId: number | null, jogador: Jogador): void {
    if (contaId === null) return;
    const posicao: PosicaoSalva = { mapa: this.mapa.id, x: jogador.x, y: jogador.y, direcao: jogador.direcao };
    this.contas.salvarPosicao(contaId, posicao).catch((e) => console.error("salvar posição", e));
  }

  private salvarFicha(contaId: number | null, ficha: Progresso): void {
    if (contaId === null) return;
    this.contas.salvarProgresso(contaId, salvarProgresso(ficha)).catch((e) => console.error("salvar ficha", e));
  }

  private erro(origem: Conexao, codigo: CodigoDeErro, motivo: string): void {
    origem.enviar({ t: "erro", codigo, motivo });
  }

  private paraOsOutros(origem: Conexao, mensagem: MensagemDoServidor): void {
    for (const c of this.conexoes()) {
      if (c !== origem && c.estado?.jogador) c.enviar(mensagem);
    }
  }

  private paraTodos(mensagem: MensagemDoServidor): void {
    for (const c of this.conexoes()) if (c.estado?.jogador) c.enviar(mensagem);
  }
}

function visivel(i: InimigoVivo): InimigoNoMapa {
  return { id: i.ponto.id, tipo: i.ponto.tipo, x: i.x, y: i.y, direcao: i.direcao };
}

function direcaoAte(de: { x: number; y: number }, para: { x: number; y: number }): Direcao {
  const dx = para.x - de.x;
  const dy = para.y - de.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? "direita" : "esquerda";
  return dy > 0 ? "baixo" : "cima";
}

function corMenosUsada(jogadores: Jogador[]): number {
  const uso = Array.from({ length: CORES_DOS_HEROIS }, () => 0);
  for (const j of jogadores) uso[j.cor] = (uso[j.cor] ?? 0) + 1;
  return uso.indexOf(Math.min(...uso));
}
