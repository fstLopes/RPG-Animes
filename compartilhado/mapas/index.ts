import type { Mapa } from "../mapa.ts";
import { cidade } from "./cidade.ts";

export const mapas: Record<string, Mapa> = { [cidade.id]: cidade };

export function mapaPorId(id: string): Mapa | null {
  return mapas[id] ?? null;
}
