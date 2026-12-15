// Construtores usados pelos arquivos de conteúdo das torres (regiões, inimigos e mecânicas).
import type { InimigoDoArco, Regiao } from "../torres.ts";

export function regiao(nome: string, tema: string, evento: string, evento2: string, loja: string, descanso: string): Regiao {
  return { nome, tema, evento, historias: { evento: evento2, loja, descanso } };
}

export function inimigo(
  nome: string,
  simbolo: string,
  drop: string,
  chance: number,
  lugar: string,
  texto: string,
  mecanica?: InimigoDoArco["mecanica"],
): InimigoDoArco {
  const i: InimigoDoArco = { nome, simbolo, drop, chance, historia: [lugar, texto] };
  if (mecanica) i.mecanica = mecanica;
  return i;
}

export const tecnica = (nome: string) => ({ tipo: "tecnica", nome }) as const;
export const esquiva = (aviso: string, mensagem: string, ...tiposQueFalham: ("corte" | "projetil" | "impacto" | "energia" | "fogo" | "sombra")[]) =>
  ({ tipo: "esquiva", tiposQueFalham, aviso, mensagem }) as const;
