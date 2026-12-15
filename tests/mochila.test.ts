// Mochila: equipar e retirar itens pela ficha do servidor, e as mensagens do menu.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { lerMensagemDoCliente } from "../compartilhado/protocolo.ts";
import { adicionarItem } from "../nucleo/motor/inventario.ts";
import { alternarItem, equiparTudo, novoProgresso, resumoDoHeroi } from "../servidor/src/progresso.ts";

describe("mochila", () => {
  test("a ficha lista a mochila e os espaços de cada slot", () => {
    const p = novoProgresso();
    adicionarItem(p.estado, "op_tangerina");
    const h = resumoDoHeroi(p);
    assert.ok(h.mochila.some((i) => i.chave === "op_tangerina"));
    assert.equal(h.espacos.poder, 3);
    assert.equal(h.espacos.arma, 1);
  });

  test("equipar e retirar uma arma; a outra arma sai do slot", () => {
    const p = novoProgresso();
    const a = adicionarItem(p.estado, "op_jitte")!;
    const b = adicionarItem(p.estado, "op_kiribachi")!;
    assert.equal(a.slot, "arma");
    assert.equal(b.slot, "arma");
    assert.equal(alternarItem(p, a.id), null);
    assert.deepEqual(p.estado.equipados.arma, [a.id]);
    assert.equal(alternarItem(p, b.id), null);
    assert.deepEqual(p.estado.equipados.arma, [b.id]);
    assert.equal(resumoDoHeroi(p).mochila.find((i) => i.id === a.id)?.equipado, false);
    assert.equal(alternarItem(p, b.id), null);
    assert.deepEqual(p.estado.equipados.arma, []);
  });

  test("recusa item que não existe, consumível e troca no meio da luta", () => {
    const p = novoProgresso();
    assert.match(alternarItem(p, 999) ?? "", /mochila/);
    const c = adicionarItem(p.estado, "op_tangerina")!;
    assert.equal(c.slot, "consumivel");
    assert.match(alternarItem(p, c.id) ?? "", /luta/);
    const arma = adicionarItem(p.estado, "op_jitte")!;
    p.luta = { inimigoId: "x", tipo: "coral", reserva: { itens: [], equipados: {}, pontos: 0 } };
    assert.match(alternarItem(p, arma.id) ?? "", /luta/);
    assert.equal(equiparTudo(p), false);
  });

  test("equipar o melhor preenche os slots", () => {
    const p = novoProgresso();
    const arma = adicionarItem(p.estado, "op_jitte")!;
    assert.equal(equiparTudo(p), true);
    assert.deepEqual(p.estado.equipados.arma, [arma.id]);
  });

  test("mensagens do menu são validadas", () => {
    assert.deepEqual(lerMensagemDoCliente(JSON.stringify({ t: "equipar", id: 3 })), { t: "equipar", id: 3 });
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "equipar", id: "3" })), null);
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "equipar", id: -1 })), null);
    assert.deepEqual(lerMensagemDoCliente(JSON.stringify({ t: "equipar-melhores" })), { t: "equipar-melhores" });
  });
});
