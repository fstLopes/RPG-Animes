// Primeira luta: da vila ao East Blue pelo portal da praia, luta contra um pirata,
// escolhe a recompensa e volta. Precisa do jogo (npm run dev) e do servidor (npm run servidor).
//   ENDERECO=http://localhost:5173 CHROME_PATH=/caminho/chromium npx tsx tests/navegador/luta.navegador.ts
//   CAPTURAS=<pasta> salva capturas das telas.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright";

const ENDERECO = process.env.ENDERECO ?? "http://localhost:5173";
const CAPTURAS = process.env.CAPTURAS;

interface Retrato {
  mapa: string;
  emBatalha: boolean;
  batalhaAberta: boolean;
  voce: { x: number; y: number };
  inimigos: { id: string; x: number; y: number }[];
  ficha: { nivel: number; xp: number; moedas: number } | null;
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

/** Anda até (x, y) em linha reta: primeiro no eixo x, depois no y. */
async function irPara(p: Page, x: number, y: number) {
  for (let i = 0; i < 60; i++) {
    const e = await estado(p);
    if (e.emBatalha) return;
    if (e.voce.x === x && e.voce.y === y) return;
    if (e.voce.x !== x) await passo(p, e.voce.x < x ? "ArrowRight" : "ArrowLeft");
    else await passo(p, e.voce.y < y ? "ArrowDown" : "ArrowUp");
  }
}

const erros: string[] = [];
const navegador = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
try {
  if (CAPTURAS) mkdirSync(CAPTURAS, { recursive: true });
  const p = await (await navegador.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: CAPTURAS ? 2 : 1 })).newPage();
  p.on("pageerror", (e) => erros.push(e.message));
  await p.goto(ENDERECO);
  await p.click('[data-aba="convidado"]');
  await p.fill("#convidado-nome", "Zoro");
  await p.click("#form-convidado button[type=submit]");
  await p.waitForSelector('#conexao[data-estado="online"]');
  await p.waitForSelector("#ficha:not([hidden])");

  // Vila → praia → portal.
  await irPara(p, 19, 15);
  await irPara(p, 19, 29);
  await foto(p, "portal-na-praia");
  await passo(p, "ArrowDown");
  await p.waitForFunction(() => (window as any).rpgAnimes.estado().mapa === "east-blue", null, { timeout: 10_000 });
  await p.waitForSelector('#conexao[data-estado="online"]');
  assert.equal(await p.textContent("#lugar"), "East Blue");
  await p.waitForTimeout(600);
  await foto(p, "chegada-east-blue");
  assert.ok((await estado(p)).inimigos.length >= 10, "inimigos aparecem");

  // Anda até um pirata (ou espera ele vir).
  for (let tentativa = 0; tentativa < 30 && !(await estado(p)).emBatalha; tentativa++) {
    const e = await estado(p);
    const alvo = e.inimigos.sort((a, b) => Math.abs(a.x - e.voce.x) + Math.abs(a.y - e.voce.y) - (Math.abs(b.x - e.voce.x) + Math.abs(b.y - e.voce.y)))[0]!;
    if (e.voce.y > 20) await irPara(p, 18, 20);
    else await irPara(p, alvo.x + (alvo.x > e.voce.x ? -1 : 1), alvo.y);
    await p.waitForTimeout(300);
  }
  await p.waitForSelector("#batalha:not([hidden])", { timeout: 10_000 });
  await p.waitForTimeout(400);
  await foto(p, "batalha");

  // Luta: sempre a primeira ação disponível.
  for (let i = 0; i < 60; i++) {
    if (await p.isVisible(".batalha-fim")) break;
    const botao = p.locator(".batalha-acoes button:not([disabled])").first();
    if (await botao.count()) await botao.click();
    await p.waitForTimeout(700);
  }
  await p.waitForSelector(".batalha-fim");
  await foto(p, "fim-da-batalha");
  const venceu = await p.isVisible(".batalha-fim.vitoria");
  if (venceu && (await p.locator(".ofertas button").count())) await p.locator(".ofertas button").first().click();
  else await p.click(".batalha-fim button");
  await p.waitForSelector("#batalha", { state: "hidden" });
  const depois = await estado(p);
  assert.equal(depois.emBatalha, false);
  if (venceu) assert.ok((depois.ficha?.xp ?? 0) > 0 || (depois.ficha?.nivel ?? 1) > 1, "ganhou XP");
  await foto(p, "depois-da-luta");

  // Mochila: abre com I, mostra os itens, equipa o melhor e fecha com Esc.
  await p.keyboard.press("i");
  await p.waitForSelector("#mochila:not([hidden]) .mochila-painel");
  assert.equal((await p.evaluate(() => (window as any).rpgAnimes.estado().mochilaAberta)), true);
  const itens = await p.locator(".mochila-grade .slot").count();
  if (itens) {
    await p.locator(".mochila-grade .slot").first().click();
    await p.waitForSelector(".mochila-detalhe strong");
  }
  await foto(p, "mochila");
  // Com a mochila aberta o herói não anda.
  const antes = (await estado(p)).voce;
  await passo(p, "ArrowLeft");
  assert.deepEqual((await estado(p)).voce, antes);
  if (itens) {
    await p.click("[data-melhores]");
    await p.waitForTimeout(400);
  }
  await p.keyboard.press("Escape");
  await p.waitForSelector("#mochila", { state: "hidden" });
  await p.click("#abrir-mochila");
  await p.waitForSelector("#mochila:not([hidden])");
  await p.click("#mochila [data-fechar]");
  await p.waitForSelector("#mochila", { state: "hidden" });
  assert.deepEqual(erros, []);
  console.log(`ok: portal, East Blue, luta (${venceu ? "vitória" : "derrota"}), mochila (${itens} itens) e volta ao mapa`);
} finally {
  await navegador.close();
}
