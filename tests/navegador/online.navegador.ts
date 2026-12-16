// Jogadores na vila: conta, convidado, movimento, conversa, posição salva e conta
// em dois lugares. Precisa do jogo (npm run dev) e do servidor (npm run servidor).
//   ENDERECO=http://localhost:5173 CHROME_PATH=/caminho/chromium npm run test:online
//   CAPTURAS=<pasta> salva capturas das telas.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright";

const ENDERECO = process.env.ENDERECO ?? "http://localhost:5173";
const CAPTURAS = process.env.CAPTURAS;
const escala = CAPTURAS ? 2 : 1;

interface Retrato {
  voce: { x: number; y: number; direcao: string; cor: number };
  outros: { id: string; nome: string; x: number; y: number; direcao: string }[];
  dialogo: { npc: string; fala: string } | null;
  npcs: { id: string; x: number; y: number; quadro: number }[];
}

const retrato = (p: Page) => p.evaluate(() => (window as unknown as { rpgAnimes: { estado(): Retrato } }).rpgAnimes.estado());
const online = (p: Page) => p.waitForSelector('#conexao[data-estado="online"]', { timeout: 10_000 });

async function novaPagina(navegador: Browser, opcoes = {}) {
  const p = await (await navegador.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: escala, ...opcoes })).newPage();
  p.on("pageerror", (e) => erros.push(e.message));
  await p.goto(ENDERECO);
  return p;
}

async function comoConvidado(p: Page, nome: string) {
  await p.click('[data-aba="convidado"]');
  await p.fill("#convidado-nome", nome);
  await p.click("#form-convidado button[type=submit]");
  await online(p);
}

async function segurar(p: Page, tecla: string, ms: number) {
  await p.keyboard.down(tecla);
  await p.waitForTimeout(ms);
  await p.keyboard.up(tecla);
  await p.waitForTimeout(400);
}

const erros: string[] = [];
const usuario = `ana_${Date.now().toString(36)}`;
const senha = "senha-da-ana-123";
const navegador = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
try {
  if (CAPTURAS) mkdirSync(CAPTURAS, { recursive: true });

  // Ana cria a conta.
  const ana = await novaPagina(navegador);
  await ana.waitForSelector('#form-criar:not([hidden])');
  if (CAPTURAS) await ana.screenshot({ path: `${CAPTURAS}/criar-conta.png` });
  await ana.fill("#criar-usuario", usuario);
  await ana.fill("#criar-nome", "Ana");
  await ana.fill("#criar-senha", "curta");
  await ana.click("#form-criar button[type=submit]");
  assert.equal(await ana.isVisible("#criar-senha:invalid"), true, "senha curta não passa");
  assert.equal(await ana.isVisible("#entrada"), true);
  await ana.fill("#criar-senha", senha);
  await ana.click("#form-criar button[type=submit]");
  await online(ana);
  assert.equal(await ana.isVisible("#sair-da-conta"), true);

  // Bia entra sem conta.
  const bia = await novaPagina(navegador);
  await comoConvidado(bia, "Bia");
  assert.equal(await bia.isVisible("#sair-da-conta"), false);
  await bia.waitForFunction(() => (window as any).rpgAnimes.estado().outros.length === 1);
  await ana.waitForFunction(() => (window as any).rpgAnimes.estado().outros.length === 1);
  assert.equal((await retrato(bia)).outros[0]?.nome, "Ana");
  assert.match((await ana.textContent("#conexao")) ?? "", /2 jogadores/);

  // A fonte fica logo acima da chegada: subir só vira o herói.
  const inicio = (await retrato(ana)).voce;
  await segurar(ana, "ArrowUp", 300);
  assert.deepEqual((await retrato(ana)).voce, { ...inicio, direcao: "cima" });
  assert.equal((await retrato(bia)).outros[0]?.direcao, "cima");

  // O Treinador fica dois tiles abaixo da chegada: Ana desce um, encosta nele e conversa.
  await segurar(ana, "ArrowDown", 160 + 60);
  await segurar(ana, "ArrowDown", 300);
  assert.deepEqual((await retrato(ana)).voce, { ...inicio, y: inicio.y + 1, direcao: "baixo" }, "o NPC bloqueia o passo");
  await ana.keyboard.press("Space");
  const conversa = await retrato(ana);
  assert.equal(conversa.dialogo?.npc, "Treinador");
  assert.equal(conversa.npcs.find((n) => n.id === "treinador")?.quadro, 12, "o Treinador se vira para Ana");
  if (CAPTURAS) await ana.screenshot({ path: `${CAPTURAS}/conversa.png` });
  await segurar(ana, "ArrowLeft", 300);
  assert.equal((await retrato(ana)).voce.x, inicio.x, "não anda com a caixa de fala aberta");
  await ana.keyboard.press("Space");
  await ana.keyboard.press("Space");
  assert.equal((await retrato(ana)).dialogo, null);
  // Depois da conversa abre o menu do Treinador; Esc fecha.
  await ana.waitForSelector("#servico:not([hidden])");
  await ana.keyboard.press("Escape");
  await ana.waitForSelector("#servico", { state: "hidden" });

  // Ana anda 3 tiles para a esquerda; Bia vê Ana no mesmo lugar.
  await segurar(ana, "ArrowLeft", 3 * 160 + 60);
  const parou = (await retrato(ana)).voce;
  assert.ok(inicio.x - parou.x >= 2, `Ana andou de ${inicio.x} para ${parou.x}`);
  const anaVistaPelaBia = (await retrato(bia)).outros[0]!;
  assert.deepEqual({ x: anaVistaPelaBia.x, y: anaVistaPelaBia.y }, { x: parou.x, y: parou.y });

  // Bia anda com WASD; Ana vê.
  await segurar(bia, "d", 2 * 160 + 60);
  await segurar(bia, "w", 3 * 160 + 60);
  const biaAgora = (await retrato(bia)).voce;
  const biaVistaPelaAna = (await retrato(ana)).outros[0]!;
  assert.deepEqual({ x: biaVistaPelaAna.x, y: biaVistaPelaAna.y }, { x: biaAgora.x, y: biaAgora.y });
  if (CAPTURAS) await ana.screenshot({ path: `${CAPTURAS}/dois-jogadores.png` });

  // Ana recarrega a página: continua com a conta e volta onde parou.
  await ana.reload();
  await ana.waitForSelector("#continuar:not([hidden])");
  assert.equal(await ana.textContent("#continuar-nome"), "Ana");
  if (CAPTURAS) await ana.screenshot({ path: `${CAPTURAS}/continuar.png` });
  await ana.click("#botao-continuar");
  await online(ana);
  assert.deepEqual((await retrato(ana)).voce, { ...parou, cor: (await retrato(ana)).voce.cor }, "voltou para onde parou");

  // Senha errada.
  const celular = await novaPagina(navegador, { viewport: { width: 390, height: 844 }, deviceScaleFactor: escala === 2 ? 3 : 1, hasTouch: true, isMobile: true });
  await celular.click('[data-aba="entrar"]');
  await celular.fill("#entrar-usuario", usuario);
  await celular.fill("#entrar-senha", "senha-errada-123");
  await celular.click("#form-entrar button[type=submit]");
  await celular.waitForSelector("#entrada-aviso:not([hidden])");
  assert.match((await celular.textContent("#entrada-aviso")) ?? "", /incorretos/);

  // Ana entra no celular: o computador volta para a entrada com o aviso.
  await celular.fill("#entrar-senha", senha);
  await celular.click("#form-entrar button[type=submit]");
  await online(celular);
  assert.deepEqual(
    { x: (await retrato(celular)).voce.x, y: (await retrato(celular)).voce.y },
    { x: parou.x, y: parou.y },
    "no celular, Ana está onde parou",
  );
  await ana.waitForSelector("#entrada:not([hidden])");
  await ana.waitForSelector("#entrada-aviso:not([hidden])");
  assert.match((await ana.textContent("#entrada-aviso")) ?? "", /outro lugar/);
  await bia.waitForFunction(() => (window as any).rpgAnimes.estado().outros.filter((o: { nome: string }) => o.nome === "Ana").length === 1);

  // Toque e segure abaixo do herói: anda para baixo.
  const antes = (await retrato(celular)).voce;
  await celular.mouse.move(195, 700);
  await celular.mouse.down();
  await celular.waitForTimeout(600);
  await celular.mouse.up();
  await celular.waitForTimeout(400);
  assert.ok((await retrato(celular)).voce.y > antes.y, "o toque move o herói");
  if (CAPTURAS) await celular.screenshot({ path: `${CAPTURAS}/celular.png` });

  // Sair da conta no celular volta para a entrada, sem "continuar".
  await celular.click("#sair-da-conta");
  await celular.waitForSelector("#escolha:not([hidden])");
  assert.equal(await celular.isVisible("#continuar"), false);
  await bia.waitForFunction(() => !(window as any).rpgAnimes.estado().outros.some((o: { nome: string }) => o.nome === "Ana"));

  // Bia sai; ninguém mais a vê.
  const observador = await novaPagina(navegador);
  await comoConvidado(observador, "Caio");
  await bia.close();
  await observador.waitForFunction(() => !(window as any).rpgAnimes.estado().outros.some((o: { nome: string }) => o.nome === "Bia"), null, { timeout: 5_000 });

  assert.deepEqual(erros, []);
  console.log("ok: conta, convidado, conversa, posição salva e conta em outro lugar");
} finally {
  await navegador.close();
}
