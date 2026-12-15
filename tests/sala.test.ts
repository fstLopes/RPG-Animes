import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { lerMapa } from "../compartilhado/mapa.ts";
import { INTERVALO_MINIMO_DO_PASSO_MS, MAXIMO_DE_JOGADORES_POR_SALA, lerMensagemDoCliente, type MensagemDoServidor } from "../compartilhado/protocolo.ts";
import { Sala, type Conexao, type EstadoDaConexao } from "../servidor/src/sala.ts";

const mapa = lerMapa("teste", "Teste", ["TTTTT", "T...T", "T.@.T", "T..~T", "TTTTT"]);

class ConexaoFalsa implements Conexao {
  estado: EstadoDaConexao | null = null;
  recebidas: MensagemDoServidor[] = [];
  fechada: string | null = null;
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

function montar() {
  const conexoes: ConexaoFalsa[] = [];
  let relogio = 1_000;
  let ids = 0;
  const sala = new Sala(mapa, () => conexoes, { agora: () => relogio, novoId: () => `j${++ids}` });
  const conectar = (nome: string) => {
    const c = new ConexaoFalsa();
    conexoes.push(c);
    sala.receber(c, JSON.stringify({ t: "entrar", nome }));
    return c;
  };
  const avancar = (ms: number) => {
    relogio += ms;
  };
  return { sala, conexoes, conectar, avancar };
}

const mover = (direcao: string, seq: number) => JSON.stringify({ t: "mover", direcao, seq });

describe("sala do mapa", () => {
  test("quem entra recebe os outros, e os outros ficam sabendo", () => {
    const { conectar } = montar();
    const ana = conectar("Ana");
    assert.deepEqual(ana.ultima(), {
      t: "boas-vindas",
      mapa: "teste",
      outros: [],
      voce: { id: "j1", nome: "Ana", cor: 0, x: 2, y: 2, direcao: "baixo" },
    });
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
    sala.receber(ana, mover("cima", 1));
    assert.deepEqual(bia.ultima(), { t: "moveu", id: "j1", x: 2, y: 1, direcao: "cima" });
    avancar(500);
    sala.receber(ana, mover("cima", 2));
    assert.deepEqual(bia.ultima(), { t: "moveu", id: "j1", x: 2, y: 1, direcao: "cima" }, "árvore na frente");
    assert.equal(ana.recebidas.filter((m) => m.t === "corrigir").length, 0);
  });

  test("passos rápidos demais são recusados e o jogo é corrigido", () => {
    const { sala, conectar, avancar } = montar();
    const ana = conectar("Ana");
    // A rajada permite alguns passos juntos (atraso da rede)...
    sala.receber(ana, mover("esquerda", 1));
    sala.receber(ana, mover("direita", 2));
    sala.receber(ana, mover("direita", 3));
    // ...mas não um quarto no mesmo instante.
    sala.receber(ana, mover("cima", 4));
    assert.deepEqual(ana.ultima(), { t: "corrigir", x: 3, y: 2, direcao: "direita", seq: 4 });
    avancar(INTERVALO_MINIMO_DO_PASSO_MS);
    sala.receber(ana, mover("cima", 5));
    assert.equal(ana.estado?.jogador?.y, 1);
  });

  test("sair avisa os outros e mensagens inválidas são ignoradas", () => {
    const { sala, conectar } = montar();
    const ana = conectar("Ana");
    const bia = conectar("Bia");
    sala.receber(ana, "{não é json");
    assert.deepEqual(ana.ultima(), { t: "erro", motivo: "mensagem inválida" });
    sala.receber(ana, JSON.stringify({ t: "mover", direcao: "diagonal", seq: 1 }));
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

  test("nomes são validados", () => {
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "entrar", nome: "  Luffy   D  " }))?.t, "entrar");
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "entrar", nome: "<script>" })), null);
    assert.equal(lerMensagemDoCliente(JSON.stringify({ t: "entrar", nome: "x" })), null);
    assert.equal(lerMensagemDoCliente("x".repeat(600)), null);
  });
});
