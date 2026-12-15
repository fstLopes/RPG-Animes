// Durable Object único com o banco SQLite das contas. As salas e as rotas /conta
// chamam estes métodos por RPC.
import { DurableObject } from "cloudflare:workers";
import type { PosicaoSalva, RespostaDeConta } from "../../compartilhado/contas.ts";
import { Contas, type Banco, type Sessao } from "./contas.ts";
import type { Env } from "./ambiente.ts";

export class CofreDeContas extends DurableObject<Env> {
  private readonly contas: Contas;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    const banco: Banco = {
      consultar: <T,>(consulta: string, ...parametros: (string | number | null)[]) => sql.exec(consulta, ...parametros).toArray() as T[],
    };
    this.contas = new Contas(banco);
  }

  criar(usuario: unknown, nome: unknown, senha: unknown): Promise<RespostaDeConta> {
    return this.contas.criar(usuario, nome, senha, Date.now());
  }

  entrar(usuario: unknown, senha: unknown): Promise<RespostaDeConta> {
    return this.contas.entrar(usuario, senha, Date.now());
  }

  sessao(token: unknown): Promise<Sessao | null> {
    return this.contas.sessao(token, Date.now());
  }

  sair(token: unknown): Promise<void> {
    return this.contas.sair(token);
  }

  salvarPosicao(contaId: number, posicao: PosicaoSalva): void {
    this.contas.salvarPosicao(contaId, posicao, Date.now());
  }

  salvarProgresso(contaId: number, dados: string): void {
    this.contas.salvarProgresso(contaId, dados, Date.now());
  }
}
