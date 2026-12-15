// Banco SQLite em memória (node:sqlite) com a mesma interface do Durable Object.
import { DatabaseSync } from "node:sqlite";
import type { Banco } from "../../servidor/src/contas.ts";

export function bancoEmMemoria(): Banco {
  const db = new DatabaseSync(":memory:");
  return {
    consultar<T>(sql: string, ...parametros: (string | number | null)[]): T[] {
      const comando = db.prepare(sql);
      return (/^\s*(SELECT|WITH)/i.test(sql) ? comando.all(...parametros) : (comando.run(...parametros), [])) as T[];
    },
  };
}
