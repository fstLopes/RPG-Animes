import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { lerMapa, passavel, passo } from "../compartilhado/mapa.ts";
import { cidade } from "../compartilhado/mapas/cidade.ts";

describe("mapas", () => {
  test("a Vila do Início é retangular, fechada e tem chegada pisável", () => {
    assert.equal(cidade.largura, 40);
    assert.equal(cidade.altura, 28);
    assert.ok(passavel(cidade, cidade.inicio.x, cidade.inicio.y));
    const bordas: number[] = [0, cidade.altura - 1];
    for (let x = 0; x < cidade.largura; x++) {
      for (const y of bordas) {
        // Só a saída sul (o caminho) fica aberta na borda.
        if (passavel(cidade, x, y)) assert.equal(cidade.tiles[y]![x], "caminho");
      }
    }
  });

  test("todo chão da vila é alcançável a partir da chegada", () => {
    const visto = new Set<string>([`${cidade.inicio.x},${cidade.inicio.y}`]);
    const fila = [cidade.inicio];
    while (fila.length) {
      const { x, y } = fila.shift()!;
      for (const d of ["cima", "baixo", "esquerda", "direita"] as const) {
        const p = passo(cidade, x, y, d);
        const chave = `${p.x},${p.y}`;
        if (p.andou && !visto.has(chave)) {
          visto.add(chave);
          fila.push(p);
        }
      }
    }
    for (let y = 0; y < cidade.altura; y++) {
      for (let x = 0; x < cidade.largura; x++) {
        if (passavel(cidade, x, y)) assert.ok(visto.has(`${x},${y}`), `chão isolado em ${x},${y}`);
      }
    }
  });

  test("passo não atravessa água, árvore, casa nem a borda", () => {
    const m = lerMapa("t", "Teste", ["T~.", ".@H", "..."]);
    assert.deepEqual(passo(m, 1, 1, "cima"), { x: 1, y: 1, andou: false });
    assert.deepEqual(passo(m, 1, 1, "direita"), { x: 1, y: 1, andou: false });
    assert.deepEqual(passo(m, 1, 1, "baixo"), { x: 1, y: 2, andou: true });
    assert.deepEqual(passo(m, 0, 1, "esquerda"), { x: 0, y: 1, andou: false });
  });

  test("NPCs ocupam o tile e não podem ficar em lugar bloqueado", () => {
    const npc = { id: "n", nome: "N", sprite: "lojista", x: 1, y: 2, direcao: "cima" as const, falas: ["Oi"] };
    const m = lerMapa("t", "Teste", ["T~.", ".@H", "..."], [npc]);
    assert.deepEqual(passo(m, 1, 1, "baixo"), { x: 1, y: 1, andou: false });
    assert.throws(() => lerMapa("t", "T", ["T~.", ".@H", "..."], [{ ...npc, x: 1, y: 0 }]), /bloqueado/);
    assert.throws(() => lerMapa("t", "T", ["T~.", ".@H", "..."], [{ ...npc, x: 1, y: 1 }]), /chegada/);
    assert.deepEqual(cidade.npcs.map((n) => n.id), ["lojista", "curandeiro", "treinador"]);
  });

  test("desenho inválido é recusado", () => {
    assert.throws(() => lerMapa("t", "T", ["..", "."]), /colunas/);
    assert.throws(() => lerMapa("t", "T", ["..", ".."]), /chegada/);
    assert.throws(() => lerMapa("t", "T", ["@?"]), /desconhecido/);
  });
});
