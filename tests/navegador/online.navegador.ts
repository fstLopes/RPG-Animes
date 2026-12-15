// Dois jogadores na vila: um anda e o outro vê. Precisa do jogo (npm run dev) e do
// servidor (npm run servidor) rodando.
//   ENDERECO=http://localhost:5173 CHROME_PATH=/caminho/chromium npm run test:online
//   CAPTURAS=<pasta> salva capturas das telas.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright";

const ENDERECO = process.env.ENDERECO ?? "http://localhost:5173";
const CAPTURAS = process.env.CAPTURAS;

interface Retrato {
  voce: { x: number; y: number; direcao: string; cor: number };
  dialogo: { npc: string; fala: string } | null;
  npcs: { id: string; x: number; y: number; quadro: number }[];
  outros: { id: string; nome: string; x: number; y: number; direcao: string }[];
}

const retrato = (p: Page) => p.evaluate(() => (window as unknown as { rpgAnimes: { estado(): Retrato } }).rpgAnimes.estado());

async function entrar(p: Page, nome: string) {
  await p.goto(ENDERECO);
  await p.fill("#nome", nome);
  await p.click("button[type=submit]");
  await p.waitForSelector('#conexao[data-estado="online"]', { timeout: 10_000 });
}

async function segurar(p: Page, tecla: string, ms: number) {
  await p.keyboard.down(tecla);
  await p.waitForTimeout(ms);
  await p.keyboard.up(tecla);
  await p.waitForTimeout(400);
}

const navegador = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
try {
  const escala = CAPTURAS ? 2 : 1;
  const ana = await (await navegador.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: escala })).newPage();
  const bia = await (await navegador.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: escala })).newPage();
  const erros: string[] = [];
  for (const p of [ana, bia]) p.on("pageerror", (e) => erros.push(e.message));

  if (CAPTURAS) {
    mkdirSync(CAPTURAS, { recursive: true });
    await ana.goto(ENDERECO);
    await ana.waitForTimeout(800);
    await ana.screenshot({ path: `${CAPTURAS}/entrada.png` });
  }

  await entrar(ana, "Ana");
  await entrar(bia, "Bia");
  await bia.waitForFunction(() => (window as any).rpgAnimes.estado().outros.length === 1);
  await ana.waitForFunction(() => (window as any).rpgAnimes.estado().outros.length === 1);
  assert.equal((await retrato(bia)).outros[0]?.nome, "Ana");
  assert.match((await ana.textContent("#conexao")) ?? "", /2 na vila/);

  // A fonte fica logo acima da chegada: subir só vira o herói.
  const inicio = (await retrato(ana)).voce;
  await segurar(ana, "ArrowUp", 300);
  assert.deepEqual((await retrato(ana)).voce, { ...inicio, direcao: "cima" });
  assert.equal((await retrato(ana)).dialogo, null);
  assert.equal((await retrato(bia)).outros[0]?.direcao, "cima");

  // O Treinador fica dois tiles abaixo da chegada: Ana desce um, encosta nele e conversa.
  await segurar(ana, "ArrowDown", 160 + 60);
  await segurar(ana, "ArrowDown", 300);
  assert.deepEqual((await retrato(ana)).voce, { ...inicio, y: inicio.y + 1, direcao: "baixo" }, "o NPC bloqueia o passo");
  await ana.keyboard.press("Space");
  const conversa = await retrato(ana);
  assert.equal(conversa.dialogo?.npc, "Treinador");
  assert.equal(conversa.npcs.find((n) => n.id === "treinador")?.quadro, 6, "o Treinador se vira para Ana");
  if (CAPTURAS) await ana.screenshot({ path: `${CAPTURAS}/conversa.png` });
  await segurar(ana, "ArrowLeft", 300);
  assert.equal((await retrato(ana)).voce.x, inicio.x, "não anda com a caixa de fala aberta");
  await ana.keyboard.press("Space");
  await ana.keyboard.press("Space");
  assert.equal((await retrato(ana)).dialogo, null);

  // Ana anda 3 tiles para a esquerda; Bia vê Ana no mesmo lugar.
  await segurar(ana, "ArrowLeft", 3 * 160 + 60);
  const depois = (await retrato(ana)).voce;
  assert.ok(inicio.x - depois.x >= 2, `Ana andou de ${inicio.x} para ${depois.x}`);
  const anaVistaPelaBia = (await retrato(bia)).outros[0]!;
  assert.deepEqual({ x: anaVistaPelaBia.x, y: anaVistaPelaBia.y }, { x: depois.x, y: depois.y });

  // Bia anda para a direita e depois sobe, com WASD.
  await segurar(bia, "d", 2 * 160 + 60);
  await segurar(bia, "w", 3 * 160 + 60);
  const biaAgora = (await retrato(bia)).voce;
  const biaVistaPelaAna = (await retrato(ana)).outros[0]!;
  assert.deepEqual({ x: biaVistaPelaAna.x, y: biaVistaPelaAna.y }, { x: biaAgora.x, y: biaAgora.y });

  if (CAPTURAS) {
    await ana.screenshot({ path: `${CAPTURAS}/dois-jogadores.png` });
    const celular = await (await navegador.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })).newPage();
    await entrar(celular, "Caio");
    // Toque e segure abaixo do herói: anda para baixo.
    await celular.mouse.move(195, 640);
    await celular.mouse.down();
    await celular.waitForTimeout(600);
    await celular.mouse.up();
    await celular.waitForTimeout(400);
    await celular.screenshot({ path: `${CAPTURAS}/celular.png` });
  }

  // Bia sai; Ana deixa de vê-la.
  await bia.close();
  await ana.waitForFunction(() => !(window as any).rpgAnimes.estado().outros.some((o: { nome: string }) => o.nome === "Bia"), null, { timeout: 5_000 });

  assert.deepEqual(erros, []);
  console.log("ok: dois jogadores se veem, andam e saem da vila");
} finally {
  await navegador.close();
}
