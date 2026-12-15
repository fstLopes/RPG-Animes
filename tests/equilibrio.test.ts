// Ajustes de equilíbrio: curva esticada da torre clássica e curva das torres de anime.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { inimigos } from "../nucleo/dados/inimigos.ts";
import { ESCALA, FORCA_DA_CLASSICA, atributosDoInimigo, inimigoDaPartida, torreClassicaOriginal, torreDe, torres } from "../nucleo/dados/torres.ts";
import { REGRAS_ORIGINAIS, usarRegras } from "../nucleo/motor/regras.ts";

describe("torre clássica", () => {
  test("a jornada de 160 andares estica a curva das torres de 50 andares", () => {
    const classica = torres.classica;
    assert.equal(classica.andarNaCurva(1), 1);
    assert.equal(classica.andarNaCurva(classica.total), 50);
    const primeiro = classica.andares[0]!.inimigo;
    const base = atributosDoInimigo(1, "comum");
    assert.equal(primeiro.pv, Math.round(base.pv * FORCA_DA_CLASSICA.pv));
    assert.equal(primeiro.ataque, Math.round(base.ataque * FORCA_DA_CLASSICA.ataque));
    const ultimo = classica.andares[classica.total - 1]!.inimigo;
    const final = atributosDoInimigo(50, "chefe", true);
    assert.equal(ultimo.ataque, Math.round(final.ataque * FORCA_DA_CLASSICA.ataque));
  });

  test("o chefe de cada região supera os comuns e o de cada anime é o mais forte da seção", () => {
    const andares = torres.classica.andares;
    for (let regiao = 0; regiao < torres.classica.regioes.length; regiao++) {
      const chefe = andares[regiao * 5 + 4]!.inimigo;
      for (let k = 0; k < 4; k++) assert.ok(chefe.ataque > andares[regiao * 5 + k]!.inimigo.ataque, `região ${regiao + 1}`);
    }
    for (let secao = 0; secao < 8; secao++) {
      const daSecao = andares.slice(secao * 20, secao * 20 + 20).map((a) => a.inimigo.ataque);
      assert.equal(Math.max(...daSecao), daSecao[19], `seção ${secao + 1}`);
    }
  });

  test("com as regras originais a clássica volta a ser a jornada de 20 andares do v1", () => {
    const anteriores = usarRegras(REGRAS_ORIGINAIS);
    try {
      assert.equal(torreDe({ torre: "classica" }), torreClassicaOriginal);
      assert.equal(torreClassicaOriginal.total, 20);
      for (const andar of torreClassicaOriginal.andares) {
        assert.equal(inimigoDaPartida({ torre: "classica", andar: andar.numero }), inimigos[andar.numero - 1]);
      }
    } finally {
      usarRegras(anteriores);
    }
    assert.equal(torreDe({ torre: "classica" }), torres.classica);
  });

  test("as torres de anime não usam o reforço da clássica", () => {
    for (const andar of torres.naruto.andares) assert.equal(inimigoDaPartida({ torre: "naruto", andar: andar.numero }), andar.inimigo);
  });

  test("lutando em todo andar da clássica, dá para chegar perto do nível 30", () => {
    const torre = torres.classica;
    const xpTotal = 128 * torre.xpPorVitoria[0] + 32 * torre.xpPorVitoria[1];
    let nivel = 1;
    let xp = xpTotal;
    while (nivel < torre.nivelMaximo && xp >= torre.xpParaSubir(nivel)) xp -= torre.xpParaSubir(nivel++);
    assert.ok(nivel >= 24, `nível ${nivel}`);
  });
});

describe("torres de anime", () => {
  test("chefes dos arcos têm bônus maior que o chefe do último andar", () => {
    assert.ok(ESCALA.papel.chefe.pv > ESCALA.final.pv);
    assert.ok(ESCALA.papel.chefe.ataque > ESCALA.final.ataque);
    const final = atributosDoInimigo(50, "chefe", true);
    const arco = atributosDoInimigo(40, "chefe");
    assert.ok(final.pv > arco.pv && final.ataque > arco.ataque, "o último chefe continua o mais forte");
  });

  test("lutando em todo andar, dá para chegar perto do nível 30", () => {
    const torre = torres["one-piece"];
    const xpTotal = 40 * torre.xpPorVitoria[0] + 10 * torre.xpPorVitoria[1];
    let nivel = 1;
    let xp = xpTotal;
    while (nivel < torre.nivelMaximo && xp >= torre.xpParaSubir(nivel)) xp -= torre.xpParaSubir(nivel++);
    assert.ok(nivel >= 24, `nível ${nivel}`);
  });
});
