// Regras de uma sala (um mapa compartilhado). Não depende da Cloudflare: o Durable
// Object em sala-do-mapa.ts só traduz os WebSockets para estas chamadas, e os testes
// usam conexões falsas.
import { passo, type Mapa } from "../../compartilhado/mapa.ts";
import {
  CORES_DOS_HEROIS,
  INTERVALO_MINIMO_DO_PASSO_MS,
  MAXIMO_DE_JOGADORES_POR_SALA,
  RAJADA_DE_PASSOS,
  lerMensagemDoCliente,
  type Jogador,
  type MensagemDoServidor,
} from "../../compartilhado/protocolo.ts";

/** O que o servidor guarda de cada conexão (sobrevive à hibernação do Durable Object). */
export interface EstadoDaConexao {
  jogador: Jogador | null;
  /** Passos que ainda podem ser dados agora (balde que enche com o tempo). */
  credito: number;
  ultimaRecarga: number;
}

export interface Conexao {
  readonly estado: EstadoDaConexao | null;
  guardar(estado: EstadoDaConexao): void;
  enviar(mensagem: MensagemDoServidor): void;
  fechar(codigo: number, motivo: string): void;
}

export interface Relogio {
  agora(): number;
  novoId(): string;
}

export class Sala {
  constructor(
    private readonly mapa: Mapa,
    private readonly conexoes: () => Conexao[],
    private readonly relogio: Relogio,
  ) {}

  jogadores(): Jogador[] {
    return this.conexoes().flatMap((c) => (c.estado?.jogador ? [c.estado.jogador] : []));
  }

  receber(origem: Conexao, texto: unknown): void {
    const mensagem = lerMensagemDoCliente(texto);
    if (!mensagem) {
      origem.enviar({ t: "erro", motivo: "mensagem inválida" });
      return;
    }
    if (mensagem.t === "entrar") this.entrar(origem, mensagem.nome);
    else this.mover(origem, mensagem.direcao, mensagem.seq);
  }

  sair(origem: Conexao): void {
    const jogador = origem.estado?.jogador;
    if (!jogador) return;
    origem.guardar({ ...origem.estado!, jogador: null });
    this.paraOsOutros(origem, { t: "saiu", id: jogador.id });
  }

  private entrar(origem: Conexao, nome: string): void {
    if (origem.estado?.jogador) return;
    const outros = this.jogadores();
    if (outros.length >= MAXIMO_DE_JOGADORES_POR_SALA) {
      origem.enviar({ t: "erro", motivo: "sala cheia" });
      origem.fechar(1013, "sala cheia");
      return;
    }
    const jogador: Jogador = {
      id: this.relogio.novoId(),
      nome,
      cor: corMenosUsada(outros),
      x: this.mapa.inicio.x,
      y: this.mapa.inicio.y,
      direcao: "baixo",
    };
    origem.guardar({ jogador, credito: RAJADA_DE_PASSOS, ultimaRecarga: this.relogio.agora() });
    origem.enviar({ t: "boas-vindas", voce: jogador, outros, mapa: this.mapa.id });
    this.paraOsOutros(origem, { t: "entrou", jogador });
  }

  private mover(origem: Conexao, direcao: Jogador["direcao"], seq: number): void {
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
    origem.guardar({ jogador: novo, credito: destino.andou ? credito - 1 : credito, ultimaRecarga: agora });
    this.paraOsOutros(origem, { t: "moveu", id: novo.id, x: novo.x, y: novo.y, direcao });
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
