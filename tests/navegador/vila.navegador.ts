// Serviços da vila: conversa com o lojista, o treinador e a curandeira e abre o menu
// de cada um. Precisa do jogo (npm run dev) e do servidor (npm run servidor).
//   ENDERECO=http://localhost:5173 CHROME_PATH=/caminho/chromium npx tsx tests/navegador/vila.navegador.ts
//   CAPTURAS=<pasta> salva capturas das telas.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright";

const ENDERECO = process.env.ENDERECO ?? "http://localhost:5173";
const CAPTURAS = process.env.CAPTURAS;

interface Retrato {
  voce: { x: number; y: number };
  servicoAberto: string | null;
  dialogo: { npc: string } | null;
}
const estado = (p: Page) => p.evaluate(() => (window as unknown as { rpgAnimes: { estado(): Retrato } }).rpgAnimes.estado());
const foto = async (p: Page, nome: string) => {
  if (CAPTURAS) await p.screenshot({ path: `${CAPTURAS}/${nome}.png` });
};

async function passo(p: Page, tecla: string) {
  await p.keyboard.down(tecla);
  await p.waitForTimeout(140);
  await p.keyboard.up(tecla);
  await p.waitForTimeout(80);
}

async function irPara(p: Page, x: number, y: number, primeiro: "x" | "y" = "x") {
  for (let i = 0; i < 60; i++) {
    const e = await estado(p);
    if (e.voce.x === x && e.voce.y === y) return;
    const andaX = e.voce.x !== x && (primeiro === "x" || e.voce.y === y);
    if (andaX) await passo(p, e.voce.x < x ? "ArrowRight" : "ArrowLeft");
    else await passo(p, e.voce.y < y ? "ArrowDown" : "ArrowUp");
  }
  throw new Error(`não chegou em ${x},${y}`);
}

/** Vira para cima (o NPC está lá), conversa até o fim e espera o menu. */
async function falarCom(p: Page, servico: string) {
  await passo(p, "ArrowUp");
  for (let i = 0; i < 6 && (await estado(p)).servicoAberto !== servico; i++) {
    await p.keyboard.press("Space");
    await p.waitForTimeout(300);
  }
  assert.equal((await estado(p)).servicoAberto, servico);
}

const erros: string[] = [];
const navegador = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
try {
  if (CAPTURAS) mkdirSync(CAPTURAS, { recursive: true });
  const p = await (await navegador.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: CAPTURAS ? 2 : 1 })).newPage();
  p.on("pageerror", (e) => erros.push(e.message));
  await p.goto(ENDERECO);
  await p.click('[data-aba="convidado"]');
  await p.fill("#convidado-nome", "Nami");
  await p.click("#form-convidado button[type=submit]");
  await p.waitForSelector('#conexao[data-estado="online"]');
  await p.waitForSelector("#ficha:not([hidden])");

  // Lojista (11,13): estoque à venda, sem moedas os botões ficam desligados.
  await irPara(p, 11, 14);
  await falarCom(p, "loja");
  assert.ok((await p.locator("#servico .servico-linha").count()) >= 3, "itens à venda");
  assert.equal(await p.locator("#servico [data-comprar]:not([disabled])").count(), 0);
  await foto(p, "loja");
  await p.click('#servico [data-aba="vender"]');
  await p.waitForSelector("#servico .servico-lista p");
  // Com o menu aberto o herói não anda.
  const antes = (await estado(p)).voce;
  await passo(p, "ArrowDown");
  assert.deepEqual((await estado(p)).voce, antes);
  await p.keyboard.press("Escape");
  await p.waitForSelector("#servico", { state: "hidden" });

  // Treinador (16,17).
  await irPara(p, 16, 18, "y");
  await falarCom(p, "treino");
  await foto(p, "treinador");
  await p.click("#servico [data-fechar]");
  await p.waitForSelector("#servico", { state: "hidden" });

  // Curandeira (21,13).
  await irPara(p, 21, 14);
  await falarCom(p, "cura");
  await p.waitForSelector("#servico [data-redistribuir][disabled]");
  await foto(p, "curandeira");
  await p.keyboard.press("Escape");
  assert.deepEqual(erros, []);
  console.log("ok: loja, treinador e curandeira abrem os menus");
} finally {
  await navegador.close();
}
