import type { Mapa } from "../mapa.ts";
import { cidade } from "./cidade.ts";
import { eastBlue } from "./east-blue.ts";

export const mapas: Record<string, Mapa> = { [cidade.id]: cidade, [eastBlue.id]: eastBlue };

export function mapaPorId(id: string): Mapa | null {
  return mapas[id] ?? null;
}
