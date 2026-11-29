/*
 * Teste de ponta a ponta do cardápio (Playwright).
 * Uso:  node carneiros/testes/teste-fluxo.js  [pasta-para-capturas]
 * Verifica: erros no console, layout sem rolagem horizontal em
 * 7 larguras, fluxo completo do montador, preços, meio a meio,
 * borda, carrinho (editar, quantidade, remover), checkout e a
 * mensagem enviada ao WhatsApp.
 */
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

const http = require("http");
const RAIZ = path.resolve(__dirname, "..");
const TIPOS = { ".html": "text/html", ".css": "text/css", ".js": "application/javascript", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" };
// servidor estático local: testa o site como ele roda publicado (http)
const servidor = http.createServer((req, res) => {
  const arq = path.join(RAIZ, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!arq.startsWith(RAIZ) || !fs.existsSync(arq)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": TIPOS[path.extname(arq)] || "application/octet-stream" });
  fs.createReadStream(arq).pipe(res);
});
let PAGINA = "";
const CAPTURAS = process.argv[2] || null;
let falhas = 0, ok = 0;
function confere(cond, msg) { if (cond) { ok++; console.log("  ✓ " + msg); } else { falhas++; console.log("  ✗ " + msg); } }
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

(async () => {
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  PAGINA = "http://127.0.0.1:" + servidor.address().port + "/index.html";
  const navegador = await chromium.launch();
  if (CAPTURAS) fs.mkdirSync(CAPTURAS, { recursive: true });

  async function novaPagina(largura, altura) {
    const ctx = await navegador.newContext({ viewport: { width: largura, height: altura || 860 }, deviceScaleFactor: CAPTURAS ? 2 : 1 });
    const p = await ctx.newPage();
    const erros = [];
    p.on("pageerror", (e) => erros.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/fonts\.g/.test(m.text()) && !/ERR_FAILED|ERR_NAME/.test(m.text())) erros.push(m.text()); });
    await p.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await p.goto(PAGINA);
    await p.evaluate(() => { window.open = (u) => { window.__url = u; }; });
    return { p, erros, ctx };
  }

  /* ---------- 1. Responsividade ---------- */
  console.log("\n1. Responsividade (sem rolagem horizontal)");
  for (const w of [360, 390, 430, 768, 1024, 1280, 1440]) {
    const { p, erros, ctx } = await novaPagina(w);
    await p.waitForTimeout(400);
    const larg = await p.evaluate(() => document.documentElement.scrollWidth);
    confere(larg <= w, w + "px: largura do conteúdo " + larg + "px");
    // abre o montador e confere também
    await p.evaluate(() => Pizzaria.montador.abrir({ sabor: "calabresa" }));
    await p.waitForTimeout(500);
    const largM = await p.evaluate(() => { const j = document.querySelector(".montador-janela"); return j.scrollWidth <= j.clientWidth + 1; });
    const botaoVisivel = await p.evaluate(() => { const r = document.getElementById("mAvancar").getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; });
    const pizzaVisivel = await p.evaluate(() => { const r = document.querySelector("#mPizza svg").getBoundingClientRect(); return r.width > 120 && r.top >= 0 && r.bottom <= innerHeight; });
    confere(largM && botaoVisivel && pizzaVisivel, w + "px: montador cabe na tela, pizza e botão visíveis");
    if (CAPTURAS && [390, 1280].includes(w)) await p.screenshot({ path: path.join(CAPTURAS, "montador-" + w + ".png") });
    confere(erros.length === 0, w + "px: sem erros no console" + (erros.length ? " → " + erros.join(" | ") : ""));
    await ctx.close();
  }

  /* ---------- 2. Fluxo completo no celular ---------- */
  console.log("\n2. Fluxo do montador (390px)");
  const { p, erros, ctx } = await novaPagina(390, 844);
  if (CAPTURAS) { await p.waitForTimeout(2600); await p.screenshot({ path: path.join(CAPTURAS, "home-390.png") }); }

  console.log("\n2a. Cardápio editorial");
  const nomesTrad = await p.$$eval("#cat-tradicionais .sabor-nome", (e) => e.map((x) => x.textContent));
  const nomesEsp = await p.$$eval("#cat-especiais .sabor-nome", (e) => e.map((x) => x.textContent));
  const nomesDoc = await p.$$eval("#cat-doces .sabor-nome", (e) => e.map((x) => x.textContent));
  confere(JSON.stringify(nomesTrad) === JSON.stringify(["Calabresa", "Frango com Catupiry", "Portuguesa", "Mussarela", "Marguerita", "Milho com Bacon"]), "tradicionais exatas: " + nomesTrad.join(", "));
  confere(JSON.stringify(nomesEsp) === JSON.stringify(["Carne de Sol com Coalho", "Quatro Queijos", "Frango Caipira com Pequi", "Especial Carneiros"]), "especiais exatas: " + nomesEsp.join(", "));
  confere(JSON.stringify(nomesDoc) === JSON.stringify(["Banana com Canela", "Chocolate com Morango", "Brigadeiro"]), "doces exatos: " + nomesDoc.join(", "));
  const pv = async (cat) => (await p.$$eval("#cat-" + cat + " .vitrine-precos b", (e) => e.map((x) => x.textContent.replace(/\s/g, " ")))).join(" ");
  confere((await pv("tradicionais")) === "R$ 32 R$ 44 R$ 54 R$ 68", "preços tradicionais preservados: " + (await pv("tradicionais")));
  confere((await pv("especiais")) === "R$ 38 R$ 52 R$ 64 R$ 79", "preços especiais: " + (await pv("especiais")));
  confere((await pv("doces")) === "R$ 30 R$ 40 R$ 50 R$ 62", "preços doces: " + (await pv("doces")));
  await p.evaluate(() => document.getElementById("cat-especiais").scrollIntoView());
  await p.waitForTimeout(600);
  await p.click('[data-sabor-vitrine="frango-pequi"]');
  await p.waitForTimeout(900);
  confere((await p.textContent("#vt-especiais")).trim() === "Frango Caipira com Pequi", "vitrine troca o sabor em destaque");
  confere((await p.$$eval('#cat-especiais .vitrine-camada', (e) => e.length)) >= 1 && await p.$('#cat-especiais .vitrine-camada.ativa img.carregada') !== null, "pizza da vitrine aparece (imagem gerada)");
  if (CAPTURAS) await p.screenshot({ path: path.join(CAPTURAS, "vitrine-390.png") });
  await p.click("#cat-especiais .vitrine-cta");
  await p.waitForTimeout(400);
  confere(await p.isVisible("#montador") && (await p.textContent("#mNome")).includes("Pequi"), "'Montar esta pizza' abre o montador com o sabor da vitrine");
  await p.click("#mFechar");
  await p.waitForTimeout(500);
  await p.evaluate(() => scrollTo(0, 0));

  console.log("\n2b. Montador");
  await p.click("#heroMontar");
  await p.waitForTimeout(300);
  confere(await p.isVisible("#montador"), "botão do hero abre o montador");
  confere(await p.isDisabled("#mAvancar"), "não avança sem escolher sabor");
  confere((await p.textContent("#mProgresso li.atual")).trim() === "Sabor", "progresso marca a etapa Sabor");

  await p.click('[data-sabor="calabresa"]');
  await p.waitForTimeout(200);
  const camadas = await p.$$eval("#mPizza [data-ingrediente]", (els) => els.map((e) => e.dataset.ingrediente));
  confere(["molho-tomate", "mussarela", "calabresa", "cebola", "oregano"].every((c) => camadas.includes(c)), "Calabresa desenha molho, queijo, calabresa, cebola e orégano");
  const animadas = await p.$$eval("#mPizza .pz-animar", (els) => els.length);
  confere(animadas >= 4, "camadas entram animadas (" + animadas + ")");
  const narr = await p.$$eval("#mNarracao li", (els) => els.map((e) => e.textContent.trim()));
  confere(narr.includes("Calabresa") && narr.includes("Orégano"), "narração mostra os ingredientes chegando");
  if (CAPTURAS) { await p.waitForTimeout(900); await p.screenshot({ path: path.join(CAPTURAS, "montando-390.png") }); }

  await p.click('[data-aba="especiais"]');
  await p.click('[data-sabor="frango-pequi"]');
  await p.waitForTimeout(300);
  const camadas2 = await p.$$eval("#mPizza [data-ingrediente]", (els) => els.map((e) => e.dataset.ingrediente));
  confere(camadas2.includes("pequi") && !camadas2.includes("calabresa"), "trocar o sabor recompõe a pizza (pequi entra, calabresa sai)");
  confere((await p.textContent("#mPreco")).includes("38"), "preço 'a partir de' das especiais: R$ 38");

  await p.click("#mAvancar");
  await p.waitForTimeout(400);
  confere((await p.textContent("#mProgresso li.atual")).trim() === "Tamanho", "avança para Tamanho");
  const precos = await p.$$eval(".tamanho-op .tam-preco", (els) => els.map((e) => e.textContent.trim()));
  confere(JSON.stringify(precos) === JSON.stringify([brl(38), brl(52), brl(64), brl(79)]), "especiais: 38 / 52 / 64 / 79 → " + precos.join(" / "));
  const escalaAntes = await p.$eval("#mEscala", (e) => e.getBoundingClientRect().width);
  await p.click('[data-tamanho="broto"]');
  await p.waitForTimeout(700);
  const escalaDepois = await p.$eval("#mEscala", (e) => e.getBoundingClientRect().width);
  confere(escalaDepois < escalaAntes, "pizza encolhe ao escolher Broto");
  await p.click('[data-tamanho="familia"]');
  await p.click('[data-borda="catupiry"]');
  await p.waitForTimeout(400);
  confere(await p.$("#mPizza .pz-borda-recheio") !== null, "borda recheada aparece na pizza");
  confere((await p.textContent("#mPreco")).includes("88"), "Família + borda Catupiry = R$ 88,00");
  if (CAPTURAS) await p.screenshot({ path: path.join(CAPTURAS, "tamanho-390.png") });

  await p.click("#mAvancar");
  await p.waitForTimeout(200);
  confere((await p.textContent("#mProgresso li.atual")).trim() === "Montagem", "avança para Montagem");
  confere((await p.textContent("#mTituloMontagem")).includes("Montando"), "mostra 'Montando sua pizza…'");
  await p.waitForTimeout(3600);
  confere((await p.textContent("#mTituloMontagem")).includes("Pronta"), "ao terminar mostra 'Pronta! Confira sua pizza'");
  await p.click('[data-qtd="1"]');
  await p.fill("#mObs", "bem assada");
  await p.waitForTimeout(400);
  confere((await p.textContent("#mPreco")).includes("176"), "2 pizzas = R$ 176,00 (preço atualiza com a quantidade)");
  if (CAPTURAS) await p.screenshot({ path: path.join(CAPTURAS, "pronta-390.png") });
  await p.click("#mAvancar");
  await p.waitForTimeout(1300);
  confere(!(await p.isVisible("#montador")), "adicionar fecha o montador");
  confere((await p.textContent("#contadorTopo")).trim() === "2", "contador do carrinho = 2");
  confere(await p.isVisible("#barraCarrinho"), "barra fixa do carrinho aparece");

  /* meio a meio de tradicional + especial */
  await p.evaluate(() => Pizzaria.montador.abrir({ sabor: "mussarela" }));
  await p.waitForTimeout(300);
  await p.click("#mVoltar");
  await p.waitForTimeout(200);
  await p.check("#mMeio", { force: true });
  await p.click('[data-aba="especiais"]');
  await p.click('[data-sabor="carne-sol"]');
  await p.waitForTimeout(300);
  const metades = await p.$$eval("#mPizza [clip-path]", (els) => els.length);
  confere(metades === 2, "meio a meio desenha duas metades");
  await p.click("#mAvancar");
  await p.waitForTimeout(200);
  confere((await p.textContent('[data-tamanho="grande"] .tam-preco')).includes("64"), "meio a meio vale o sabor mais caro (Grande R$ 64)");
  await p.click("#mAvancar");
  await p.click("#mAvancar");
  await p.waitForTimeout(1300);

  /* bebida */
  await p.click('[data-extra="bebida:coca-2l"]');
  await p.waitForTimeout(300);
  await p.click('[data-opcao="Zero"]');
  await p.click("#exAdicionar");
  await p.waitForTimeout(300);
  confere((await p.textContent("#contadorTopo")).trim() === "4", "bebida adicionada (contador 4)");

  /* ---------- 3. Carrinho ---------- */
  console.log("\n3. Carrinho e checkout");
  await p.click("#barraCarrinho");
  await p.waitForTimeout(500);
  const itens = await p.$$eval(".item-carrinho", (els) => els.length);
  confere(itens === 3, "carrinho lista 3 itens");
  const sub1 = 176 + 64 + 15;
  confere((await p.textContent("#cPe")).includes(brl(sub1)), "subtotal " + brl(sub1));
  if (CAPTURAS) await p.screenshot({ path: path.join(CAPTURAS, "carrinho-390.png") });
  await p.click('.item-carrinho:nth-child(1) [data-acao="menos"]');
  await p.waitForTimeout(200);
  confere((await p.textContent("#cPe")).includes(brl(sub1 - 88)), "diminuir quantidade atualiza subtotal");
  await p.click('.item-carrinho:nth-child(1) [data-acao="editar"]');
  await p.waitForTimeout(400);
  confere(await p.isVisible("#montador") && (await p.textContent("#mAvancar")).includes("Salvar"), "editar abre o montador com a pizza");
  await p.click('[data-ir="2"]');
  await p.click('[data-tamanho="grande"]');
  await p.click("#mAvancar");
  await p.click("#mAvancar");
  await p.waitForTimeout(1300);
  confere(await p.isVisible("#gavetaCarrinho"), "salvar volta ao carrinho");
  const sub2 = 73 + 64 + 15;
  confere((await p.textContent("#cPe")).includes(brl(sub2)), "item editado (Grande + borda = R$ 73) → " + brl(sub2));
  await p.click('.item-carrinho:nth-child(3) [data-acao="remover"]');
  await p.waitForTimeout(400);
  confere((await p.$$eval(".item-carrinho", (e) => e.length)) === 2, "remover item");

  await p.click('[data-acao="checkout"]');
  await p.waitForTimeout(300);
  confere((await p.textContent("#cCorpo")).includes("Seu pedido"), "checkout mostra o resumo 'Seu pedido'");
  await p.click('[data-acao="finalizar"]');
  confere(await p.$("#cNome.campo-erro") !== null, "valida nome obrigatório");
  await p.fill("#fNome", "Maria");
  await p.click('[data-acao="finalizar"]');
  confere(await p.$("#cBairro.campo-erro") !== null, "valida bairro obrigatório");
  await p.selectOption("#fBairro", "Setor Central");
  await p.waitForTimeout(200);
  await p.fill("#fEnd", "Rua 1, 100");
  confere((await p.textContent("#cPe")).includes(brl(73 + 64 + 5)), "total soma a taxa do bairro (R$ 5)");
  if (CAPTURAS) await p.screenshot({ path: path.join(CAPTURAS, "checkout-390.png") });
  await p.click('[data-acao="finalizar"]');
  const url = await p.evaluate(() => window.__url || "");
  const msg = decodeURIComponent(url.split("text=")[1] || "");
  confere(url.startsWith("https://wa.me/5563992795060"), "abre o WhatsApp da pizzaria");
  confere(msg.includes("Frango Caipira com Pequi") && msg.includes("Borda de catupiry") && msg.includes("Obs.: bem assada") && msg.includes("*Total:* " + brl(142)), "mensagem completa (sabor, borda, obs, total)");

  /* ---------- 4. Persistência ---------- */
  console.log("\n4. Persistência");
  await p.reload();
  await p.waitForTimeout(300);
  confere((await p.textContent("#contadorTopo")).trim() === "2", "carrinho continua salvo após recarregar");
  confere(erros.length === 0, "fluxo completo sem erros no console" + (erros.length ? " → " + erros.join(" | ") : ""));
  await ctx.close();

  /* ---------- 5. Desktop ---------- */
  if (CAPTURAS) {
    const d = await novaPagina(1440, 900);
    await d.p.waitForTimeout(2800);
    await d.p.screenshot({ path: path.join(CAPTURAS, "home-1440.png") });
    await d.p.evaluate(() => document.getElementById("cardapio").scrollIntoView());
    await d.p.waitForTimeout(800);
    await d.p.screenshot({ path: path.join(CAPTURAS, "cardapio-1440.png") });
    await d.p.evaluate(() => Pizzaria.montador.abrir({ sabor: "portuguesa" }));
    await d.p.waitForTimeout(3200);
    await d.p.screenshot({ path: path.join(CAPTURAS, "montador-1440.png") });
    await d.ctx.close();
  }

  await navegador.close();
  servidor.close();
  console.log("\nResultado: " + ok + " ok, " + falhas + " falha(s)");
  process.exit(falhas ? 1 : 0);
})();
