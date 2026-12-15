// Regras de uma sala (um mapa compartilhado). Não depende da Cloudflare: o Durable
// Object em sala-do-mapa.ts só traduz os WebSockets para estas chamadas, e os testes
// usam conexões falsas.
import type { PosicaoSalva } from "../../compartilhado/contas.ts";
import { passavel, passo, type Direcao, type Mapa } from "../../compartilhado/mapa.ts";
import {
  CORES_DOS_HEROIS,
  FECHAMENTO_SEM_VOLTA,
  INTERVALO_MINIMO_DO_PASSO_MS,
  MAXIMO_DE_JOGADORES_POR_SALA,
  RAJADA_DE_PASSOS,
  lerMensagemDoCliente,
  type CodigoDeErro,
  type Jogador,
  type MensagemDoServidor,
} from "../../compartilhado/protocolo.ts";
import type { Sessao } from "./contas.ts";

/** Intervalo mínimo entre dois salvamentos da posição de um herói enquanto ele anda. */
export const INTERVALO_DE_SALVAMENTO_MS = 5_000;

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
}

/** Acesso às contas a partir da sala (no servidor, chamadas ao Durable Object das contas). */
export interface AcessoAsContas {
  sessao(token: string): Promise<Sessao | null>;
  salvarPosicao(contaId: number, posicao: PosicaoSalva): Promise<void>;
}

interface Identidade {
  nome: string;
  contaId: number | null;
  posicao: PosicaoSalva | null;
}

export class Sala {
  constructor(
    private readonly mapa: Mapa,
    private readonly conexoes: () => Conexao[],
    private readonly relogio: Relogio,
    private readonly contas: AcessoAsContas,
  ) {}

  jogadores(): Jogador[] {
    return this.conexoes().flatMap((c) => (c.estado?.jogador ? [c.estado.jogador] : []));
  }

  async receber(origem: Conexao, texto: unknown): Promise<void> {
    const mensagem = lerMensagemDoCliente(texto);
    if (!mensagem) {
      this.erro(origem, "mensagem-invalida", "mensagem inválida");
      return;
    }
    if (mensagem.t === "mover") {
      this.mover(origem, mensagem.direcao, mensagem.seq);
      return;
    }
    if (origem.estado?.jogador) return;
    if ("nome" in mensagem) {
      this.entrar(origem, { nome: mensagem.nome, contaId: null, posicao: null });
      return;
    }
    const sessao = await this.contas.sessao(mensagem.token);
    if (!origem.aberta || origem.estado?.jogador) return;
    if (!sessao) {
      this.erro(origem, "sessao-invalida", "sessão expirada, entre de novo");
      origem.fechar(FECHAMENTO_SEM_VOLTA, "sessão inválida");
      return;
    }
    this.expulsarOutraConexaoDaConta(origem, sessao.contaId);
    this.entrar(origem, { nome: sessao.perfil.nome, contaId: sessao.contaId, posicao: sessao.posicao });
  }

  sair(origem: Conexao): void {
    const estado = origem.estado;
    const jogador = estado?.jogador;
    if (!estado || !jogador) return;
    origem.guardar({ ...estado, jogador: null });
    this.salvar(estado.contaId, jogador);
    this.paraOsOutros(origem, { t: "saiu", id: jogador.id });
  }

  private entrar(origem: Conexao, identidade: Identidade): void {
    const outros = this.jogadores();
    if (outros.length >= MAXIMO_DE_JOGADORES_POR_SALA) {
      this.erro(origem, "sala-cheia", "sala cheia");
      origem.fechar(1013, "sala cheia");
      return;
    }
    const salva = identidade.posicao;
    const usarSalva = salva && salva.mapa === this.mapa.id && passavel(this.mapa, salva.x, salva.y);
    const jogador: Jogador = {
      id: this.relogio.novoId(),
      nome: identidade.nome,
      cor: corMenosUsada(outros),
      x: usarSalva ? salva.x : this.mapa.inicio.x,
      y: usarSalva ? salva.y : this.mapa.inicio.y,
      direcao: usarSalva ? salva.direcao : "baixo",
    };
    const agora = this.relogio.agora();
    origem.guardar({ jogador, contaId: identidade.contaId, credito: RAJADA_DE_PASSOS, ultimaRecarga: agora, ultimoSalvamento: agora });
    origem.enviar({ t: "boas-vindas", voce: jogador, outros, mapa: this.mapa.id });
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

    const agora = this.relogio.agora();
    const credito = Math.min(RAJADA_DE_PASSOS, estado.credito + (agora - estado.ultimaRecarga) / INTERVALO_MINIMO_DO_PASSO_MS);
    if (credito < 1) {
      // Rápido demais: o jogo volta para a última posição aceita.
      origem.guardar({ ...estado, credito, ultimaRecarga: agora });
      origem.enviar({ t: "corrigir", x: jogador.x, y: jogador.y, direcao: jogador.direcao, seq });
      return;
    }

    const destino = passo(this.mapa, jogador.x, jogador.y, direcao);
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
  }

  private salvar(contaId: number | null, jogador: Jogador): void {
    if (contaId === null) return;
    const posicao: PosicaoSalva = { mapa: this.mapa.id, x: jogador.x, y: jogador.y, direcao: jogador.direcao };
    this.contas.salvarPosicao(contaId, posicao).catch((e) => console.error("salvar posição", e));
  }

  private erro(origem: Conexao, codigo: CodigoDeErro, motivo: string): void {
    origem.enviar({ t: "erro", codigo, motivo });
  }

  private paraOsOutros(origem: Conexao, mensagem: MensagemDoServidor): void {
    for (const c of this.conexoes()) {
      if (c !== origem && c.estado?.jogador) c.enviar(mensagem);
    }
  }
}

function corMenosUsada(jogadores: Jogador[]): number {
  const uso = Array.from({ length: CORES_DOS_HEROIS }, () => 0);
  for (const j of jogadores) uso[j.cor] = (uso[j.cor] ?? 0) + 1;
  return uso.indexOf(Math.min(...uso));
}
