// Serviços da vila: loja, treinador e curandeira, pagos com moedas.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { aleatorioComSemente } from "../nucleo/motor/aleatorio.ts";
import { adicionarItem } from "../nucleo/motor/inventario.ts";
import { distribuirPonto } from "../nucleo/motor/progressao.ts";
import { alternarItem, novoProgresso } from "../servidor/src/progresso.ts";
import {
  PRECO_DA_REDISTRIBUICAO,
  TAMANHO_DO_ESTOQUE,
  comprar,
  estoque,
  melhorar,
  precoDeVenda,
  redistribuir,
  telaDoServico,
  treinar,
  vender,
} from "../servidor/src/servicos.ts";

describe("serviços da vila", () => {
  test("a loja sorteia um estoque, guarda e vende com moedas", () => {
    const p = novoProgresso();
    const itens = estoque(p, aleatorioComSemente(1));
    assert.equal(itens.length, TAMANHO_DO_ESTOQUE);
    assert.deepEqual(estoque(p, aleatorioComSemente(2)), itens, "o estoque não muda a cada visita");
    const chave = itens[0]!;
    assert.equal(comprar(p, chave).ok, false, "sem moedas");
    p.estado.moedas = 500;
    const r = comprar(p, chave);
    assert.equal(r.ok, true, r.texto);
    assert.ok(p.estado.itens.some((i) => i.chave === chave));
    assert.ok(p.estado.moedas < 500);
    assert.equal(p.loja?.includes(chave), false);
    assert.equal(comprar(p, chave).ok, false, "não compra de novo");
  });

  test("vender só o que não está equipado", () => {
    const p = novoProgresso();
    const arma = adicionarItem(p.estado, "op_jitte")!;
    alternarItem(p, arma.id);
    assert.equal(vender(p, arma.id).ok, false);
    alternarItem(p, arma.id);
    const antes = p.estado.moedas;
    assert.equal(vender(p, arma.id).ok, true);
    assert.equal(p.estado.moedas, antes + precoDeVenda("op_jitte"));
    assert.equal(p.estado.itens.length, 0);
  });

  test("treinador: maestria e melhoria custam moedas", () => {
    const p = novoProgresso();
    const arma = adicionarItem(p.estado, "op_jitte")!;
    assert.equal(treinar(p, arma.id).ok, false);
    p.estado.moedas = 100;
    assert.equal(treinar(p, arma.id).ok, true);
    assert.ok(arma.xp > 0);
    assert.equal(melhorar(p, arma.id).ok, true);
    assert.equal(arma.melhoria, 1);
    const tela = telaDoServico(p, "treino", aleatorioComSemente(1));
    assert.equal(tela.treinos[0]?.id, arma.id);
  });

  test("curandeira devolve os pontos gastos", () => {
    const p = novoProgresso();
    p.estado.pontos = 3;
    distribuirPonto(p.estado, "atk");
    distribuirPonto(p.estado, "res");
    assert.equal(redistribuir(p).ok, false, "sem moedas");
    p.estado.moedas = PRECO_DA_REDISTRIBUICAO;
    assert.equal(redistribuir(p).ok, true);
    assert.equal(p.estado.pontos, 3);
    assert.deepEqual(p.estado.bonus, { atk: 0, def: 0, res: 0 });
    assert.equal(p.estado.moedas, 0);
  });
});
