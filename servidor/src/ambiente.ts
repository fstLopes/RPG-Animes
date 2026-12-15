import type { CofreDeContas } from "./cofre-de-contas.ts";
import type { SalaDoMapa } from "./sala-do-mapa.ts";

export interface Env {
  SALAS: DurableObjectNamespace<SalaDoMapa>;
  CONTAS: DurableObjectNamespace<CofreDeContas>;
  ORIGENS_PERMITIDAS: string;
}

/** Todas as contas ficam num Durable Object só. */
export function cofre(env: Env): DurableObjectStub<CofreDeContas> {
  return env.CONTAS.get(env.CONTAS.idFromName("contas"));
}
