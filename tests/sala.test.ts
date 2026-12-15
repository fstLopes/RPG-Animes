import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { lerMapa, type Mapa } from "../compartilhado/mapa.ts";
import { INTERVALO_MINIMO_DO_PASSO_MS, MAXIMO_DE_JOGADORES_POR_SALA, lerMensagemDoCliente, type MensagemDoServidor } from "../compartilhado/protocolo.ts";
import type { PosicaoSalva } from "../compartilhado/contas.ts";
import type { Sessao } from "../servidor/src/contas.ts";
import { aleatorioComSemente } from "../nucleo/motor/aleatorio.ts";
import { INTERVALO_DE_SALVAMENTO_MS, Sala, type Conexao, type EstadoDaConexao } from "../servidor/src/sala.ts";

const mapa = lerMapa("teste", "Teste", ["TTTTT", "T...T", "T.@.T", "T..~T", "TTTTT"]);

class ConexaoFalsa implements Conexao {
  estado: EstadoDaConexao | null = null;
  recebidas: MensagemDoServidor[] = [];
  fechada: string | null = null;
  get aberta() {
    return this.fechada === null;
  }
  guardar(estado: EstadoDaConexao) {
    this.estado = estado;
  }
  enviar(m: MensagemDoServidor) {
    this.recebidas.push(m);
  }
  fechar(_codigo: number, motivo: string) {
    this.fechada = motivo;
  }
  ultima() {
    return this.recebidas.at(-1);
  }
}

const TOKEN_ANA = "a".repeat(43);
const TOKEN_ANA_2 = "b".repeat(43);

function montar(posicaoDaAna: PosicaoSalva | null = null, oMapa: Mapa = mapa, progressoDaAna: string | null = null) {
  const conexoes: ConexaoFalsa[] = [];
  let relogio = 1_000;
  let ids = 0;
  const salvas: [number, PosicaoSalva][] = [];
  const fichas: [number, string][] = [];
  const sessaoDaAna: Sessao = { contaId: 7, perfil: { usuario: "ana", nome: "Ana" }, posicao: posicaoDaAna, progresso: progressoDaAna };
  const sala = new Sala(
    oMapa,
    () => conexoes,
    { agora: () => relogio, novoId: () => `j${++ids}`, aleatorio: aleatorioComSemente(42) },
    {
      sessao: async (token) => ([TOKEN_ANA, TOKEN_ANA_2].includes(token) ? sessaoDaAna : null),
      salvarPosicao: async (conta, posicao) => {
        salvas.push([conta, posicao]);
      },
      salvarProgresso: async (conta, dados) => {
        fichas.push([conta, dados]);
      },
    },
  );
  const conectar = (nome: string) => {
    const c = new ConexaoFalsa();
    conexoes.push(c);
    void sala.receber(c, JSON.stringify({ t: "entrar", nome }));
    return c;
  };
  const conectarComConta = async (token: string) => {
    const c = new ConexaoFalsa();
    conexoes.push(c);
    await sala.receber(c, JSON.stringify({ t: "entrar", token }));
    return c;
  };
  const avancar = (ms: number) => {
    relogio += ms;
  };
  return { sala, conexoes, conectar, conectarComConta, avancar, salvas, fichas };
}

const mover = (direcao: string, seq: number) => JSON.stringify({ t: "mover", direcao, seq });

describe("sala do mapa", () => {
  test("quem entra recebe os outros, e os outros ficam sabendo", () => {
    const { conectar } = montar();
    const ana = conectar("Ana");
    const m = ana.ultima();
    assert.equal(m?.t, "boas-vindas");
    if (m?.t === "boas-vindas") {
      assert.deepEqual([m.mapa, m.outros, m.voce, m.inimigos, m.coletados], ["teste", [], { id: "j1", nome: "Ana", cor: 0, x: 2, y: 2, direcao: "baixo" }, [], []]);
      assert.equal(m.heroi.nivel, 1);
    }
    const bia = conectar("Bia");
    const boasVindas = bia.ultima();
    assert.equal(boasVindas?.t, "boas-vindas");
    if (boasVindas?.t === "boas-vindas") {
      assert.equal(boasVindas.outros.length, 1);
      assert.equal(boasVindas.voce.cor, 1, "cor diferente da de quem já está");
    }
    assert.deepEqual(ana.ultima(), { t: "entrou", jogador: { id: "j2", nome: "Bia", cor: 1, x: 2, y: 2, direcao: "baixo" } });
  });

  test("passo válido é repassado aos outros; parede só vira o herói", () => {
    const { sala, conectar, avancar } = montar();
    const ana = conectar("Ana");
    const bia = conectar("Bia");
    avancar(500);
    void sala.receber(ana, mover("cima", 1));
    assert.deepEqual(bia.ultima(), { t: "moveu", id: "j1", x: 2, y: 1, direcao: "cima" });
    avancar(500);
    void sala.receber(ana, mover("cima", 2));
    assert.deepEqual(bia.ultima(), { t: "moveu", id: "j1", x: 2, y: 1, direcao: "cima" }, "árvore na frente");
    assert.equal(ana.recebidas.filter((m) => m.t === "corrigir").length, 0);
  });

  test("passos rápidos demais são recusados e o jogo é corrigido", () => {
    const { sala, conectar, avancar } = montar();
    const ana = conectar("Ana");
    // A rajada permite alguns passos juntos (atraso da rede)...
    void sala.receber(ana, mover("esquerda", 1));
    void sala.receber(ana, mover("direita", 2));
    void sala.receber(ana, mover("direita", 3));
    // ...mas não um quarto no mesmo instante.
    void sala.receber(ana, mover("cima", 4));
    assert.deepEqual(ana.ultima(), { t: "corrigir", x: 3, y: 2, direcao: "direita", seq: 4 });
    avancar(INTERVALO_MINIMO_DO_PASSO_MS);
    void sala.receber(ana, mover("cima", 5));
    assert.equal(ana.estado?.jogador?.y, 1);
  });

  test("sair avisa os outros e mensagens inválidas são ignoradas", () => {
    const { sala, conectar } = montar();
    const ana = conectar("Ana");
    const bia = conectar("Bia");
    void sala.receber(ana, "{não é json");
    assert.deepEqual(ana.ultima(), { t: "erro", codigo: "mensagem-invalida", motivo: "mensagem inválida" });
    void sala.receber(ana, JSON.stringify({ t: "mover", direcao: "diagonal", seq: 1 }));
    assert.equal(ana.estado?.jogador?.x, 2);
    sala.sair(ana);
    assert.deepEqual(bia.ultima(), { t: "saiu", id: "j1" });
    assert.deepEqual(sala.jogadores().map((j) => j.nome), ["Bia"]);
  });

  test("sala cheia recusa e fecha a conexão", () => {
    const { conectar } = montar();
    for (let i = 0; i < MAXIMO_DE_JOGADORES_POR_SALA; i++) conectar(`J${i}`);
    const extra = conectar("Extra");
    assert.equal(extra.fechada, "sala cheia");
    assert.equal(extra.estado, null);
  });

  test("com conta: volta onde parou, salva ao andar e ao sair", async () => {
    const { sala, conectar, conectarComConta, avancar, salvas } = montar({ mapa: "teste", x: 1, y: 1, direcao: "esquerda" });
    const bia = conectar("Bia");
    const ana = await conectarComConta(TOKEN_ANA);
    const boasVindas = ana.ultima();
    assert.equal(boasVindas?.t, "boas-vindas");
    if (boasVindas?.t === "boas-vindas") assert.deepEqual([boasVindas.voce.nome, boasVindas.voce.x, boasVindas.voce.y, boasVindas.voce.direcao], ["Ana", 1, 1, "esquerda"]);
    assert.equal(bia.ultima()?.t, "entrou");

    avancar(INTERVALO_DE_SALVAMENTO_MS);
    void sala.receber(ana, mover("direita", 1));
    assert.deepEqual(salvas, [[7, { mapa: "teste", x: 2, y: 1, direcao: "direita" }]]);
    avancar(200);
    void sala.receber(ana, mover("baixo", 2));
    assert.equal(salvas.length, 1, "não salva a cada passo");
    sala.sair(ana);
    assert.deepEqual(salvas.at(-1), [7, { mapa: "teste", x: 2, y: 2, direcao: "baixo" }]);
  });

  test("posição salva de outro mapa ou bloqueada volta para a chegada", async () => {
    const { conectarComConta } = montar({ mapa: "outro", x: 1, y: 1, direcao: "cima" });
    const ana = await conectarComConta(TOKEN_ANA);
    const m = ana.ultima();
    if (m?.t === "boas-vindas") assert.deepEqual([m.voce.x, m.voce.y], [2, 2]);
    const bloqueada = montar({ mapa: "teste", x: 0, y: 0, direcao: "cima" });
    const ana2 = await bloqueada.conectarComConta(TOKEN_ANA);
    const m2 = ana2.ultima();
    if (m2?.t === "boas-vindas") assert.deepEqual([m2.voce.x, m2.voce.y], [2, 2]);
  });

  test("sessão inválida é recusada; a mesma conta em outro lugar derruba a anterior", async () => {
    const { conectar, conectarComConta, sala } = montar();
    const intruso = await conectarComConta("c".repeat(43));
    assert.deepEqual(intruso.ultima(), { t: "erro", codigo: "sessao-invalida", motivo: "sessão expirada, entre de novo" });
    assert.equal(intruso.fechada, "sessão inválida");

    const bia = conectar("Bia");
    const celular = await conectarComConta(TOKEN_ANA);
    const computador = await conectarComConta(TOKEN_ANA_2);
    assert.deepEqual(celular.ultima(), { t: "erro", codigo: "outro-aparelho", motivo: "sua conta entrou em outro lugar" });
    assert.equal(celular.fechada, "conta em outro lugar");
    assert.equal(computador.ultima()?.t, "boas-vindas");
    assert.deepEqual(sala.jogadores().map((j) => j.nome), ["Bia", "Ana"]);
    assert.ok(bia.recebidas.some((m) => m.t === "saiu"));
  });

  test("nomes são validados", () => {
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "entrar", nome: "  Luffy   D  " }))?.t, "entrar");
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "entrar", nome: "<script>" })), null);
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "entrar", nome: "x" })), null);
    assert.equal(lerMensagemDoCliente("x".repeat(600)), null);
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "entrar", token: "curto" })), null);
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "entrar", token: TOKEN_ANA, nome: "Ana" })), null);
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "entrar", token: TOKEN_ANA }))?.t, "entrar");
  });
});
