/*
 * Núcleo: índices dos dados, preços, horário, estado do carrinho,
 * janelas (com botão "voltar" do celular), avisos e utilidades.
 */
(function (P) {
  "use strict";
  var D = P.dados;

  /* ---------------- índices ---------------- */
  P.saborPorId = {};
  D.sabores.forEach(function (s) { P.saborPorId[s.id] = s; });
  P.categoriaPorId = {};
  D.categorias.forEach(function (c) { P.categoriaPorId[c.id] = c; });
  P.tamanhoPorId = {};
  D.tamanhos.forEach(function (t) { P.tamanhoPorId[t.id] = t; });
  P.bordaPorId = {};
  D.bordas.forEach(function (b) { P.bordaPorId[b.id] = b; });
  P.comboPorId = {};
  D.combos.forEach(function (c) { P.comboPorId[c.id] = c; });
  P.bebidaPorId = {};
  D.bebidas.forEach(function (b) { P.bebidaPorId[b.id] = b; });

  /* ---------------- utilidades ---------------- */
  var u = P.util = {
    $: function (s, el) { return (el || document).querySelector(s); },
    $$: function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); },
    brl: function (v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); },
    esc: function (s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    },
    norm: function (s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); },
    slug: function (s) { return u.norm(s).replace(/[^a-z0-9]+/g, "-"); },
    movimentoReduzido: function () { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; },
    // Anima o número exibido em um elemento (preço subindo/descendo suavemente)
    animarValor: function (el, valor) {
      var de = parseFloat(el.dataset.valor || "0");
      el.dataset.valor = valor;
      if (u.movimentoReduzido() || de === valor || !de) { el.textContent = u.brl(valor); return; }
      var ini = performance.now(), dur = 320;
      cancelAnimationFrame(el._raf);
      (function passo(agora) {
        var k = Math.min(1, (agora - ini) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = u.brl(de + (valor - de) * e);
        if (k < 1) el._raf = requestAnimationFrame(passo);
      })(ini);
    }
  };

  /* ---------------- preços ---------------- */
  P.precos = {
    pizza: function (item) {
      var s1 = P.saborPorId[item.sabor];
      if (!s1) return 0;
      var v = P.categoriaPorId[s1.categoria].precos[item.tamanho];
      if (item.sabor2 && P.saborPorId[item.sabor2]) v = Math.max(v, P.categoriaPorId[P.saborPorId[item.sabor2].categoria].precos[item.tamanho]);
      var b = P.bordaPorId[item.borda];
      return v + (b ? b.preco : 0);
    },
    unitario: function (item) {
      if (item.tipo === "pizza") return P.precos.pizza(item);
      if (item.tipo === "combo") {
        var c = P.comboPorId[item.id], b = P.bordaPorId[item.borda];
        return c ? c.preco + (b ? b.preco : 0) * c.pizzas : 0;
      }
      var be = P.bebidaPorId[item.id];
      return be ? be.preco : 0;
    },
    aPartirDe: function (sabor) { return P.categoriaPorId[sabor.categoria].precos[D.tamanhos[0].id]; }
  };

  /* ---------------- horário ---------------- */
  var DIAS = P.DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  function horaLocal() {
    var partes = new Intl.DateTimeFormat("en-US", { timeZone: D.loja.fuso, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    var o = {};
    partes.forEach(function (x) { o[x.type] = x.value; });
    return { dia: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  function minutos(s) { var a = s.split(":"); return a[0] * 60 + +a[1]; }
  P.horario = {
    agora: horaLocal,
    situacao: function () {
      var h = horaLocal(), L = D.loja, hoje = L.horarios[h.dia];
      if (hoje && h.min >= minutos(hoje[0]) && h.min < minutos(hoje[1])) return { aberto: true, texto: "Aberto · até " + hoje[1].replace(":", "h") };
      for (var k = 0; k < 8; k++) {
        var d = (h.dia + k) % 7, x = L.horarios[d];
        if (!x) continue;
        if (k === 0 && h.min < minutos(x[0])) return { aberto: false, texto: "Abre hoje às " + x[0].replace(":", "h") };
        if (k > 0) return { aberto: false, texto: "Abre " + (k === 1 ? "amanhã" : DIAS[d].toLowerCase()) + " às " + x[0].replace(":", "h") };
      }
      return { aberto: false, texto: "Fechado" };
    }
  };

  /* ---------------- armazenamento seguro ---------------- */
  var CHAVE = "carneiros-pedido-v2";
  function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } }
  function gravar(v) { try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }

  /* ---------------- carrinho (estado) ---------------- */
  var salvo = ler();
  var ouvintes = [];
  function valido(i) {
    if (i.tipo === "pizza") return !!P.saborPorId[i.sabor] && !!P.tamanhoPorId[i.tamanho];
    if (i.tipo === "combo") return !!P.comboPorId[i.id];
    if (i.tipo === "bebida") return !!P.bebidaPorId[i.id];
    return false;
  }
  var carrinho = P.carrinho = {
    itens: (salvo.itens || []).filter(valido),
    cliente: Object.assign({ nome: "", modo: "entrega", bairro: "", endereco: "", referencia: "", pagamento: "Pix", troco: "" }, salvo.cliente || {}),
    salvar: function () { gravar({ itens: carrinho.itens, cliente: carrinho.cliente }); ouvintes.forEach(function (f) { f(); }); },
    aoMudar: function (f) { ouvintes.push(f); },
    adicionar: function (item) {
      item.uid = item.uid || Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      carrinho.itens.push(item);
      carrinho.salvar();
      return item;
    },
    substituir: function (uid, item) {
      var i = carrinho.itens.findIndex(function (x) { return x.uid === uid; });
      item.uid = uid;
      if (i >= 0) carrinho.itens[i] = item; else carrinho.itens.push(item);
      carrinho.salvar();
    },
    remover: function (uid) { carrinho.itens = carrinho.itens.filter(function (x) { return x.uid !== uid; }); carrinho.salvar(); },
    buscar: function (uid) { return carrinho.itens.filter(function (x) { return x.uid === uid; })[0]; },
    quantidade: function () { return carrinho.itens.reduce(function (s, i) { return s + i.qtd; }, 0); },
    subtotal: function () { return carrinho.itens.reduce(function (s, i) { return s + P.precos.unitario(i) * i.qtd; }, 0); },
    taxa: function () {
      var c = carrinho.cliente;
      if (c.modo !== "entrega") return 0;
      var b = D.loja.bairros.filter(function (x) { return x.nome === c.bairro; })[0];
      return b ? b.taxa : null;
    }
  };

  /* ---------------- descrição de itens ---------------- */
  P.descrever = function (item) {
    if (item.tipo === "pizza") {
      var s1 = P.saborPorId[item.sabor], s2 = item.sabor2 && P.saborPorId[item.sabor2], t = P.tamanhoPorId[item.tamanho], b = P.bordaPorId[item.borda];
      var ings = [];
      [s1, s2].filter(Boolean).forEach(function (s) { s.ingredientes.forEach(function (id) { var n = D.ingredientes[id].nome; if (ings.indexOf(n) === -1) ings.push(n); }); });
      return {
        titulo: s2 ? "½ " + s1.nome + " + ½ " + s2.nome : s1.nome,
        tamanho: t.nome + " · " + t.fatias + " fatias",
        borda: b && b.id !== "sem" ? "Borda de " + b.nome.toLowerCase().replace("cream cheese", "cream cheese") : "",
        composicao: ings,
        obs: item.obs || ""
      };
    }
    if (item.tipo === "combo") {
      var c = P.comboPorId[item.id], bb = P.bordaPorId[item.borda];
      return {
        titulo: c.nome,
        tamanho: (c.pizzas > 1 ? c.pizzas + " pizzas " : "Pizza ") + P.tamanhoPorId[c.tamanho].nome,
        borda: bb && bb.id !== "sem" ? "Borda de " + bb.nome.toLowerCase() : "",
        composicao: (item.sabores || []).map(function (id) { return P.saborPorId[id].nome; }),
        obs: item.obs || ""
      };
    }
    var be = P.bebidaPorId[item.id];
    return { titulo: be.nome, tamanho: item.opcao || "", borda: "", composicao: [], obs: "" };
  };

  /* ---------------- janelas (montador, carrinho, folha) ---------------- */
  var aberta = null, focoAnterior = null;
  P.janelas = {
    abrir: function (el, aoFechar) {
      if (aberta && aberta.el === el) return;
      var trocando = !!aberta;
      if (aberta) esconder(false);
      focoAnterior = trocando ? focoAnterior : document.activeElement;
      aberta = { el: el, aoFechar: aoFechar };
      var av = document.getElementById("aviso");
      if (av) av.classList.remove("mostrar");
      el.hidden = false;
      el.classList.remove("saindo");
      document.body.classList.add("com-janela");
      try {
        if (trocando) history.replaceState({ janela: el.id }, "");
        else history.pushState({ janela: el.id }, "");
      } catch (e) { /* file:// sem history */ }
      requestAnimationFrame(function () { el.classList.add("visivel"); });
    },
    fechar: function () {
      if (!aberta) return;
      if (history.state && history.state.janela) { try { history.back(); return; } catch (e) { /* segue */ } }
      esconder(true);
    },
    atual: function () { return aberta && aberta.el; }
  };
  function esconder(restaurarFoco) {
    if (!aberta) return;
    var a = aberta;
    aberta = null;
    a.el.classList.remove("visivel");
    a.el.classList.add("saindo");
    var fim = function () { if (!a.el.classList.contains("visivel")) { a.el.hidden = true; a.el.classList.remove("saindo"); } };
    if (u.movimentoReduzido()) fim(); else setTimeout(fim, 280);
    if (!P.janelas.atual()) document.body.classList.remove("com-janela");
    if (a.aoFechar) a.aoFechar();
    if (restaurarFoco && focoAnterior && focoAnterior.focus) focoAnterior.focus({ preventScroll: true });
  }
  window.addEventListener("popstate", function () { esconder(true); });
  document.addEventListener("keydown", function (e) {
    if (!aberta) return;
    if (e.key === "Escape") { e.preventDefault(); P.janelas.fechar(); return; }
    if (e.key === "Tab") {
      // mantém o foco dentro da janela aberta
      var foco = u.$$('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', aberta.el)
        .filter(function (x) { return x.offsetParent !== null; });
      if (!foco.length) return;
      var pri = foco[0], ult = foco[foco.length - 1];
      if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
      else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
    }
  });

  /* ---------------- aviso (toast) ---------------- */
  var tAviso;
  P.aviso = function (msg, acao, erro) {
    var el = u.$("#aviso");
    el.classList.toggle("aviso-erro", !!erro);
    el.innerHTML = '<span class="aviso-icone" aria-hidden="true">' + (erro ? "!" : "✓") + '</span><span>' + u.esc(msg) + "</span>" +
      (acao ? '<button type="button" class="aviso-acao">' + u.esc(acao.rotulo) + "</button>" : "");
    if (acao) el.querySelector(".aviso-acao").onclick = function () { el.classList.remove("mostrar"); acao.executar(); };
    el.classList.add("mostrar");
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { el.classList.remove("mostrar"); }, acao ? 4200 : 2600);
  };
})(window.Pizzaria);
