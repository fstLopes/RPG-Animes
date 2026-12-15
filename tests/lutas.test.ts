// Lutas no mapa: inimigos andando e perseguindo, luta por turnos no servidor,
// vitória e derrota, baús, moedas e portais.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { PosicaoSalva } from "../compartilhado/contas.ts";
import { lerMapa, type Mapa } from "../compartilhado/mapa.ts";
import { eastBlue } from "../compartilhado/mapas/east-blue.ts";
import type { MensagemDoServidor } from "../compartilhado/protocolo.ts";
import { aleatorioComSemente } from "../nucleo/motor/aleatorio.ts";
import type { Sessao } from "../servidor/src/contas.ts";
import { comecarLuta, jogarTurno, lerProgresso, novoProgresso, salvarProgresso } from "../servidor/src/progresso.ts";
import { Sala, TICK_MS, VOLTA_DO_INIMIGO_MS, type Conexao, type EstadoDaConexao } from "../servidor/src/sala.ts";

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
  de<T extends MensagemDoServidor["t"]>(t: T): Extract<MensagemDoServidor, { t: T }>[] {
    return this.recebidas.filter((m): m is Extract<MensagemDoServidor, { t: T }> => m.t === t);
  }
}

const TOKEN = "a".repeat(43);

function montar(mapa: Mapa, sessao: Partial<Sessao> = {}) {
  const conexoes: ConexaoFalsa[] = [];
  let agora = 1_000;
  let ids = 0;
  const posicoes: PosicaoSalva[] = [];
  const fichas: string[] = [];
  const daAna: Sessao = { contaId: 7, perfil: { usuario: "ana", nome: "Ana" }, posicao: null, progresso: null, ...sessao };
  const sala = new Sala(
    mapa,
    () => conexoes,
    { agora: () => agora, novoId: () => `j${++ids}`, aleatorio: aleatorioComSemente(7) },
    {
      sessao: async (t) => (t === TOKEN ? daAna : null),
      salvarPosicao: async (_c, p) => {
        posicoes.push(p);
      },
      salvarProgresso: async (_c, d) => {
        fichas.push(d);
      },
    },
  );
  const entrar = async (nome: string | null) => {
    const c = new ConexaoFalsa();
    conexoes.push(c);
    await sala.receber(c, JSON.stringify(nome ? { t: "entrar", nome } : { t: "entrar", token: TOKEN }));
    return c;
  };
  const passar = (ms: number) => {
    agora += ms;
  };
  const mover = async (c: ConexaoFalsa, direcao: string) => {
    passar(200);
    await sala.receber(c, JSON.stringify({ t: "mover", direcao, seq: 1 }));
  };
  /** Luta só com soco/defesa até acabar. */
  const lutarAteOFim = async (c: ConexaoFalsa) => {
    for (let i = 0; i < 200; i++) {
      const ultimo = [...c.de("batalha").map((b) => b.quadro), ...c.de("turno").map((t) => t.quadro)].filter(Boolean).at(-1);
      if (c.de("turno").some((t) => t.fim)) break;
      const acao = ultimo!.acoes.find((a) => !a.desativada && a.id !== "defender") ?? ultimo!.acoes.find((a) => !a.desativada)!;
      await sala.receber(c, JSON.stringify({ t: "acao", id: acao.id }));
    }
    return c.de("turno").find((t) => t.fim)!.fim!;
  };
  return { sala, entrar, passar, mover, lutarAteOFim, posicoes, fichas };
}

// Pirata ao lado da chegada (fraco), Rei Caranguejo longe (forte).
const arena = lerMapa(
  "arena",
  "Arena",
  ["TTTTTTTTT", "T.......T", "T.@.....T", "T.......T", "T.......T", "TTTTTTTTT"],
  {
    tema: "one-piece/east-blue",
    chegada: "caminho",
    inimigos: [
      { id: "p1", tipo: "pirata-do-recife", x: 3, y: 2, raio: 0 },
      { id: "rei", tipo: "rei-caranguejo", x: 7, y: 4, raio: 0 },
    ],
    coletaveis: [
      { id: "m1", tipo: "moeda", x: 2, y: 3, moedas: 5 },
      { id: "b1", tipo: "bau", x: 1, y: 2, moedas: 30 },
    ],
    portais: [{ x: 2, y: 1, destino: { mapa: "east-blue", x: 18, y: 25, direcao: "cima" } }],
  },
);

describe("lutas no mapa", () => {
  test("encostar no inimigo abre a luta; vencer dá XP e moedas e o inimigo volta depois", async () => {
    const { sala, entrar, passar, mover, lutarAteOFim } = montar(arena);
    const ana = await entrar("Ana");
    const bia = await entrar("Bia");
    const antes = ana.estado!.jogador!;
    await mover(ana, "direita");
    assert.deepEqual([ana.estado!.jogador!.x, ana.estado!.jogador!.y], [antes.x, antes.y], "não anda para cima do inimigo");
    const [inicio] = ana.de("batalha");
    assert.ok(inicio, "a luta começou");
    assert.equal(inicio.quadro.inimigo.nome, "Pirata do Recife");
    assert.ok(inicio.quadro.acoes.some((a) => a.id === "soco"));
    assert.ok(bia.de("inimigos").some((m) => m.sumiu.includes("p1")), "os outros veem o inimigo sumir");

    await mover(ana, "baixo");
    assert.equal(ana.estado!.jogador!.y, antes.y, "não anda durante a luta");

    const fim = await lutarAteOFim(ana);
    assert.equal(fim.resultado, "vitoria");
    assert.ok(fim.xp > 0 && fim.moedas > 0);
    assert.ok(fim.ofertas.length > 0);
    const ficha = sala.ficha(antes.id)!;
    assert.equal(ficha.estado.tela, "recompensa");
    await sala.receber(ana, JSON.stringify({ t: "recompensa", chave: fim.ofertas[0]!.chave }));
    assert.equal(ficha.estado.tela, "rota");
    assert.equal(ficha.estado.itens.length, 1);
    assert.equal(ana.de("heroi").at(-1)!.heroi.moedas, fim.moedas);

    assert.ok(!sala.inimigosVisiveis().some((i) => i.id === "p1"), "derrotado some");
    passar(VOLTA_DO_INIMIGO_MS + 1);
    await mover(ana, "baixo");
    sala.tick();
    assert.ok(sala.inimigosVisiveis().some((i) => i.id === "p1"), "e volta depois");
  });

  test("perder leva para a chegada sem perder itens", async () => {
    const { sala, entrar, mover, lutarAteOFim } = montar(arena);
    const ana = await entrar("Ana");
    const id = ana.estado!.jogador!.id;
    sala.ficha(id)!.estado.itens = [{ id: 99, chave: "op_tangerina", slot: "consumivel", xp: 0, melhoria: 0 }];
    // Até o lado do Rei Caranguejo (7,4): direita até x=6 pela linha 3, depois baixo.
    for (const d of ["baixo", "direita", "direita", "direita", "direita", "baixo", "direita"]) await mover(ana, d);
    assert.equal(ana.de("batalha")[0]?.quadro.inimigo.nome, "Rei Caranguejo");
    const fim = await lutarAteOFim(ana);
    assert.equal(fim.resultado, "derrota");
    assert.deepEqual([ana.estado!.jogador!.x, ana.estado!.jogador!.y], [2, 2]);
    assert.deepEqual(ana.de("corrigir").at(-1), { t: "corrigir", x: 2, y: 2, direcao: "cima", seq: -1 });
    assert.equal(sala.ficha(id)!.estado.itens.length, 1, "a mochila continua");
    assert.ok(sala.inimigosVisiveis().some((i) => i.id === "rei"), "o chefe volta para casa");
  });

  test("inimigo vê o herói, avisa com ! e vem atrás", async () => {
    const mapa = lerMapa("campo", "Campo", ["TTTTTTTTTT", "T@.......T", "T........T", "TTTTTTTTTT"], {
      tema: "one-piece/east-blue",
      inimigos: [{ id: "m", tipo: "marujo-saqueador", x: 5, y: 1, raio: 2 }],
    });
    const { sala, entrar, passar } = montar(mapa);
    const ana = await entrar("Ana");
    for (let i = 0; i < 40 && ana.de("batalha").length === 0; i++) {
      passar(TICK_MS);
      sala.tick();
    }
    assert.ok(ana.de("inimigos").some((m) => m.alerta.includes("m")), "mostrou o !");
    assert.equal(ana.de("batalha").length, 1, "alcançou e começou a luta");
  });

  test("moeda e baú: pega uma vez só", async () => {
    const { sala, entrar, mover } = montar(arena);
    const ana = await entrar("Ana");
    const id = ana.estado!.jogador!.id;
    await mover(ana, "esquerda"); // baú em (1,2)
    await mover(ana, "esquerda");
    assert.deepEqual(ana.de("coletou").map((c) => c.id), ["b1"]);
    await mover(ana, "baixo"); // moeda em (2,3)
    await mover(ana, "cima");
    await mover(ana, "baixo");
    assert.deepEqual(ana.de("coletou").map((c) => c.id), ["b1", "m1"]);
    assert.equal(sala.ficha(id)!.estado.moedas, 35);
  });

  test("portal salva o destino e manda trocar de mapa; a conta volta para o mapa salvo", async () => {
    const { entrar, mover, posicoes } = montar(arena);
    const ana = await entrar(null);
    await mover(ana, "cima");
    await new Promise((r) => setTimeout(r, 0));
    assert.deepEqual(ana.de("trocar-mapa"), [{ t: "trocar-mapa", mapa: "east-blue" }]);
    assert.deepEqual(posicoes.at(-1), { mapa: "east-blue", x: 18, y: 25, direcao: "cima" });

    const outra = montar(arena, { posicao: { mapa: "east-blue", x: 18, y: 25, direcao: "cima" } });
    const ana2 = await outra.entrar(null);
    assert.deepEqual(ana2.recebidas, [{ t: "trocar-mapa", mapa: "east-blue" }]);
  });

  test("a ficha da conta é salva e lida de volta", async () => {
    const p = novoProgresso();
    p.estado.nivel = 3;
    p.estado.moedas = 77;
    p.coletados.push("east-blue:moeda-1");
    const { entrar } = montar(eastBlue, { progresso: salvarProgresso(p) });
    const ana = await entrar(null);
    const bv = ana.de("boas-vindas")[0]!;
    assert.equal(bv.heroi.nivel, 3);
    assert.equal(bv.heroi.moedas, 77);
    assert.deepEqual(bv.coletados, ["moeda-1"]);
    assert.ok(bv.inimigos.length >= 10, "inimigos do East Blue aparecem");
    assert.equal(lerProgresso("{lixo").estado.nivel, 1);
  });

  test("luta interrompida (servidor reiniciou) volta para antes dela", () => {
    const p = novoProgresso();
    comecarLuta(p, "x", "coral", aleatorioComSemente(1));
    const r = jogarTurno(p, "soco", aleatorioComSemente(2));
    assert.ok(r.aceito);
    const lida = lerProgresso(salvarProgresso(p));
    assert.equal(lida.estado.tela, "rota");
    assert.equal(lida.luta, null);
    assert.equal(lida.estado.batalha, null);
  });
});
