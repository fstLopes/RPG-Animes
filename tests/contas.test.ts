import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { BLOQUEIO_MS, Contas, DURACAO_DA_SESSAO_MS, FALHAS_ANTES_DO_BLOQUEIO } from "../servidor/src/contas.ts";
import { bancoEmMemoria } from "./ajudantes/banco.ts";

const T0 = 1_800_000_000_000;

describe("contas", () => {
  test("cria, entra, guarda a sessão e sai", async () => {
    const contas = new Contas(bancoEmMemoria());
    const criada = await contas.criar("Luffy_1", "Luffy", "chapeu-de-palha", T0);
    assert.ok(criada.ok);
    if (!criada.ok) return;
    assert.deepEqual(criada.perfil, { usuario: "luffy_1", nome: "Luffy" });
    assert.match(criada.token, /^[A-Za-z0-9_-]{43}$/);

    const sessao = await contas.sessao(criada.token, T0 + 1000);
    assert.equal(sessao?.perfil.nome, "Luffy");
    assert.equal(sessao?.posicao, null);

    const entrou = await contas.entrar("LUFFY_1", "chapeu-de-palha", T0 + 2000);
    assert.ok(entrou.ok);
    await contas.sair(criada.token);
    assert.equal(await contas.sessao(criada.token, T0 + 3000), null);
    if (entrou.ok) assert.ok(await contas.sessao(entrou.token, T0 + 3000), "a outra sessão continua");
  });

  test("recusa usuário repetido e dados inválidos", async () => {
    const contas = new Contas(bancoEmMemoria());
    assert.ok((await contas.criar("zoro", "Zoro", "tres-espadas", T0)).ok);
    assert.deepEqual(await contas.criar("ZORO", "Outro", "tres-espadas", T0), { ok: false, erro: "Esse usuário já existe." });
    assert.equal((await contas.criar("zo", "Zoro", "tres-espadas", T0)).ok, false);
    assert.equal((await contas.criar("sanji", "<b>", "tres-espadas", T0)).ok, false);
    assert.equal((await contas.criar("sanji", "Sanji", "curta", T0)).ok, false);
  });

  test("senha errada e usuário inexistente dão a mesma resposta", async () => {
    const contas = new Contas(bancoEmMemoria());
    await contas.criar("nami", "Nami", "mapa-do-tesouro", T0);
    const errada = await contas.entrar("nami", "outra-senha", T0);
    const inexistente = await contas.entrar("ninguem", "outra-senha", T0);
    assert.deepEqual(errada, inexistente);
    assert.equal(errada.ok, false);
  });

  test("bloqueia depois de muitas falhas e libera depois do tempo", async () => {
    const contas = new Contas(bancoEmMemoria());
    await contas.criar("usopp", "Usopp", "kabuto-estilingue", T0);
    for (let i = 0; i < FALHAS_ANTES_DO_BLOQUEIO; i++) await contas.entrar("usopp", "errada-errada", T0 + i);
    const bloqueado = await contas.entrar("usopp", "kabuto-estilingue", T0 + 10);
    assert.equal(bloqueado.ok, false);
    if (!bloqueado.ok) assert.match(bloqueado.erro, /15 minutos/);
    assert.ok((await contas.entrar("usopp", "kabuto-estilingue", T0 + BLOQUEIO_MS + 1)).ok);
  });

  test("sessão expira e posição fica salva", async () => {
    const contas = new Contas(bancoEmMemoria());
    const criada = await contas.criar("robin", "Robin", "ohara-ohara", T0);
    assert.ok(criada.ok);
    if (!criada.ok) return;
    const sessao = await contas.sessao(criada.token, T0);
    contas.salvarPosicao(sessao!.contaId, { mapa: "cidade", x: 5, y: 6, direcao: "esquerda" }, T0);
    contas.salvarPosicao(sessao!.contaId, { mapa: "cidade", x: 7, y: 6, direcao: "direita" }, T0 + 1);
    assert.deepEqual((await contas.sessao(criada.token, T0 + 2))?.posicao, { mapa: "cidade", x: 7, y: 6, direcao: "direita" });
    assert.equal(await contas.sessao(criada.token, T0 + DURACAO_DA_SESSAO_MS + 1), null);
    assert.equal(await contas.sessao("token-falso", T0), null);
  });
});
