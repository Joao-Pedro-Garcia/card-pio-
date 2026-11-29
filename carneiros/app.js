(function () {
  "use strict";

  var D = window.CARDAPIO;
  var L = D.loja;
  var DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  var CHAVE = "cardapio-carneiros-v1";

  /* ---------------- utilidades ---------------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function brl(v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
  function norm(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, "-"); }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
  function ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }

  var itens = {};
  D.categorias.forEach(function (c) { c.itens.forEach(function (i) { i.cat = c; itens[i.id] = i; }); });
  var catsPizza = D.categorias.filter(function (c) { return c.tipo === "pizza"; });
  var tamanhoPorId = {};
  D.tamanhos.forEach(function (t) { tamanhoPorId[t.id] = t; });
  var bordaPorId = {};
  D.bordas.forEach(function (b) { bordaPorId[b.id] = b; });

  /* ---------------- desenho das pizzas (SVG) ---------------- */
  var COB = {
    "calabresa":       { cor: "#a8323e", borda: "#7d1f2a", forma: "c", tam: 5,   n: 8 },
    "calabresa-moida": { cor: "#a8323e", forma: "p", tam: 1.8, n: 34 },
    "cebola":          { cor: "#f3e6f5", borda: "#c9a6cf", forma: "a", tam: 4.5, n: 6 },
    "azeitona":        { cor: "#2d2a26", forma: "a", tam: 2.2, n: 7, esp: 1.6 },
    "frango":          { cor: "#f0d9a8", borda: "#cfa864", forma: "r", tam: 3.4, n: 12 },
    "catupiry":        { cor: "#fffaf0", forma: "b", tam: 4.5, n: 6 },
    "presunto":        { cor: "#eba4a4", borda: "#c97b7b", forma: "r", tam: 4,   n: 8 },
    "ovo":             { cor: "#fffaf0", forma: "o", tam: 5,   n: 4 },
    "ervilha":         { cor: "#6aa84f", forma: "c", tam: 1.6, n: 16 },
    "tomate":          { cor: "#d63c2f", borda: "#a8261d", forma: "c", tam: 5.5, n: 6 },
    "manjericao":      { cor: "#3f8f3a", forma: "f", tam: 4,   n: 7 },
    "milho":           { cor: "#f7c531", forma: "c", tam: 1.7, n: 30 },
    "bacon":           { cor: "#b5523b", borda: "#7f3020", forma: "r", tam: 3.6, n: 10 },
    "parmesao":        { cor: "#fff3c4", forma: "p", tam: 1.3, n: 40 },
    "provolone":       { cor: "#f2c46d", forma: "b", tam: 4,   n: 5 },
    "atum":            { cor: "#c9b8a6", borda: "#9f8b77", forma: "r", tam: 3.2, n: 12 },
    "pimenta":         { cor: "#e53b1f", forma: "p", tam: 1.4, n: 26 },
    "carne-sol":       { cor: "#7a3b26", borda: "#4f2416", forma: "r", tam: 3.6, n: 12 },
    "coalho":          { cor: "#fbeec8", borda: "#d8c08a", forma: "r", tam: 3.8, n: 8 },
    "cheiro-verde":    { cor: "#4caf50", forma: "p", tam: 1.2, n: 36 },
    "lombo":           { cor: "#e9b7a1", borda: "#c78c72", forma: "c", tam: 5.5, n: 6 },
    "champignon":      { cor: "#d9c3a3", borda: "#a98d66", forma: "c", tam: 3.2, n: 9 },
    "batata-palha":    { cor: "#f2c14e", forma: "l", tam: 3,   n: 30 },
    "pepperoni":       { cor: "#b8322a", borda: "#8a1f19", forma: "c", tam: 5.5, n: 10 },
    "brocolis":        { cor: "#2f7d32", forma: "b", tam: 3.6, n: 8 },
    "banana":          { cor: "#f6dc7c", borda: "#d8b44c", forma: "c", tam: 4.5, n: 10 },
    "canela":          { cor: "#8b5a2b", forma: "p", tam: 1.1, n: 50 },
    "morango":         { cor: "#e0384b", borda: "#a82233", forma: "c", tam: 4.5, n: 9 },
    "goiabada":        { cor: "#b83245", borda: "#871f30", forma: "r", tam: 4.2, n: 8 },
    "coco":            { cor: "#ffffff", forma: "l", tam: 2,   n: 50 },
    "cheddar":         { cor: "#f39c12", forma: "b", tam: 4,   n: 6 },
    "palmito":         { cor: "#f7f1dc", borda: "#d9cfa8", forma: "a", tam: 3.6, n: 8, esp: 2.4 },
    "alho":            { cor: "#e9c46a", forma: "c", tam: 1.8, n: 22 },
    "pequi":           { cor: "#f2a516", borda: "#c97f06", forma: "c", tam: 3.6, n: 9 },
    "camarao":         { cor: "#f08a5d", borda: "#c9603a", forma: "a", tam: 3.4, n: 10, esp: 2.2 },
    "costela":         { cor: "#6d3420", borda: "#47200f", forma: "r", tam: 3.6, n: 12 },
    "picanha":         { cor: "#8e3b2a", borda: "#5e2215", forma: "r", tam: 3.8, n: 10 },
    "gorgonzola":      { cor: "#f4f1e6", borda: "#7f9a8c", forma: "b", tam: 3.8, n: 6 },
    "pimentao":        { cor: "#3a9a43", forma: "l", tam: 3.2, n: 12 },
    "granulado":       { cor: "#2a160c", forma: "l", tam: 1.4, n: 70 },
    "nutella":         { cor: "#5a2e17", forma: "b", tam: 5,   n: 5 },
    "leite-ninho":     { cor: "#fffaf0", forma: "p", tam: 1.4, n: 50 },
    "doce-leite":      { cor: "#c98a3d", forma: "b", tam: 5,   n: 5 },
    "abacaxi":         { cor: "#f9d84a", borda: "#d4ad1c", forma: "r", tam: 3,   n: 12 }
  };
  var BASES = {
    tomate:    { molho: "#c0392b", queijo: "#f6d77e" },
    branca:    { molho: "#f1e3c2", queijo: "#f8e2a0" },
    doce:      { molho: "#f4e2b8", queijo: "#f8e6b0" },
    chocolate: { molho: "#4e2a1a", queijo: "#6b3a22" }
  };

  function gerador(semente) {
    var h = 2166136261;
    for (var i = 0; i < semente.length; i++) { h ^= semente.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return function () {
      h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0;
      return h / 4294967296;
    };
  }

  function pizzaSVG(item) {
    var r = gerador(item.id);
    var b = BASES[item.base || "tomate"];
    var p = [];
    p.push('<svg viewBox="0 0 100 100" aria-hidden="true">');
    p.push('<circle cx="50" cy="50" r="48" fill="#d89b52"/><circle cx="50" cy="50" r="48" fill="none" stroke="#b97a35" stroke-width="1.5"/>');
    p.push('<circle cx="50" cy="50" r="43.5" fill="#c98a42" opacity=".5"/>');
    p.push('<circle cx="50" cy="50" r="42" fill="' + b.molho + '"/>');
    p.push('<circle cx="50" cy="50" r="40" fill="' + b.queijo + '"/>');
    for (var k = 0; k < 7; k++) {
      var qa = r() * 6.283, qd = r() * 30;
      p.push('<circle cx="' + (50 + Math.cos(qa) * qd).toFixed(1) + '" cy="' + (50 + Math.sin(qa) * qd).toFixed(1) + '" r="' + (4 + r() * 5).toFixed(1) + '" fill="#fff" opacity=".18"/>');
    }
    (item.cobertura || []).forEach(function (nome) {
      var c = COB[nome]; if (!c) return;
      for (var i = 0; i < c.n; i++) {
        var a = r() * 6.283, d = Math.sqrt(r()) * 34;
        var x = (50 + Math.cos(a) * d).toFixed(1), y = (50 + Math.sin(a) * d).toFixed(1);
        var rot = Math.round(r() * 180);
        var t = c.tam * (0.8 + r() * 0.4);
        var st = c.borda ? ' stroke="' + c.borda + '" stroke-width=".7"' : "";
        switch (c.forma) {
          case "c": p.push('<circle cx="' + x + '" cy="' + y + '" r="' + t.toFixed(1) + '" fill="' + c.cor + '"' + st + '/>'); break;
          case "p": p.push('<circle cx="' + x + '" cy="' + y + '" r="' + t.toFixed(1) + '" fill="' + c.cor + '"/>'); break;
          case "a": p.push('<circle cx="' + x + '" cy="' + y + '" r="' + t.toFixed(1) + '" fill="none" stroke="' + (c.forma === "a" && nome === "azeitona" ? c.cor : (c.borda || c.cor)) + '" stroke-width="' + (c.esp || 1.4) + '"/>'); break;
          case "r": p.push('<rect x="' + (x - t) + '" y="' + (y - t * 0.6) + '" width="' + (t * 2).toFixed(1) + '" height="' + (t * 1.2).toFixed(1) + '" rx="1.2" fill="' + c.cor + '"' + st + ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>'); break;
          case "l": p.push('<rect x="' + (x - t) + '" y="' + (y - 0.45) + '" width="' + (t * 2).toFixed(1) + '" height=".9" rx=".45" fill="' + c.cor + '" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>'); break;
          case "f": p.push('<ellipse cx="' + x + '" cy="' + y + '" rx="' + t.toFixed(1) + '" ry="' + (t / 2).toFixed(1) + '" fill="' + c.cor + '" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>'); break;
          case "b":
            p.push('<circle cx="' + x + '" cy="' + y + '" r="' + t.toFixed(1) + '" fill="' + c.cor + '" opacity=".95"/>');
            p.push('<circle cx="' + (+x + t * 0.6).toFixed(1) + '" cy="' + (+y + t * 0.3).toFixed(1) + '" r="' + (t * 0.7).toFixed(1) + '" fill="' + c.cor + '" opacity=".95"/>');
            break;
          case "o":
            p.push('<circle cx="' + x + '" cy="' + y + '" r="' + t.toFixed(1) + '" fill="#fffaf0"/>');
            p.push('<circle cx="' + x + '" cy="' + y + '" r="' + (t * 0.45).toFixed(1) + '" fill="#f6b21b"/>');
            break;
        }
      }
    });
    for (var s = 0; s < 4; s++) {
      var ang = s * Math.PI / 4 + 0.3;
      p.push('<line x1="' + (50 - Math.cos(ang) * 41).toFixed(1) + '" y1="' + (50 - Math.sin(ang) * 41).toFixed(1) + '" x2="' + (50 + Math.cos(ang) * 41).toFixed(1) + '" y2="' + (50 + Math.sin(ang) * 41).toFixed(1) + '" stroke="rgba(90,40,10,.18)" stroke-width=".8"/>');
    }
    p.push("</svg>");
    return p.join("");
  }

  function meiaSVG(a, b) {
    // duas metades: usa clipPath para mostrar meio a meio
    var id = "m" + Math.random().toString(36).slice(2, 8);
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs>' +
      '<clipPath id="' + id + 'e"><rect x="0" y="0" width="50" height="100"/></clipPath>' +
      '<clipPath id="' + id + 'd"><rect x="50" y="0" width="50" height="100"/></clipPath></defs>' +
      '<g clip-path="url(#' + id + 'e)">' + pizzaSVG(a).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</g>" +
      '<g clip-path="url(#' + id + 'd)">' + pizzaSVG(b).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</g>" +
      '<line x1="50" y1="2" x2="50" y2="98" stroke="rgba(90,40,10,.35)" stroke-width="1"/></svg>';
  }

  function bebidaSVG(v) {
    var c = v.cor;
    if (v.tipo === "lata") {
      return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="30" y="14" width="40" height="74" rx="7" fill="' + c + '"/>' +
        '<rect x="33" y="10" width="34" height="8" rx="3" fill="#cfd4d8"/><rect x="30" y="38" width="40" height="22" fill="#fff" opacity=".9"/>' +
        '<rect x="36" y="18" width="5" height="64" rx="2.5" fill="#fff" opacity=".25"/></svg>';
    }
    if (v.tipo === "copo") {
      return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M28 16 H72 L66 90 H34 Z" fill="#fff" opacity=".7" stroke="#e0cdb8" stroke-width="2"/>' +
        '<path d="M31 32 H69 L65.5 88 H34.5 Z" fill="' + c + '"/><rect x="56" y="4" width="4" height="40" rx="2" fill="#2e7d32" transform="rotate(14 58 24)"/>' +
        '<circle cx="44" cy="50" r="3" fill="#fff" opacity=".5"/><circle cx="54" cy="64" r="2" fill="#fff" opacity=".5"/></svg>';
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M43 6 H57 V18 C57 24 66 28 66 40 V88 C66 92 63 95 59 95 H41 C37 95 34 92 34 88 V40 C34 28 43 24 43 18 Z" fill="' + c + '"/>' +
      '<rect x="42" y="3" width="16" height="7" rx="2" fill="#333"/><rect x="34" y="50" width="32" height="20" fill="#fff" opacity=".9"/>' +
      '<rect x="38" y="30" width="4" height="58" rx="2" fill="#fff" opacity=".22"/></svg>';
  }

  function comboSVG(item) {
    var sabor = itens[item.visual];
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<g transform="translate(0 8) scale(.84)">' + pizzaSVG(sabor).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</g>" +
      '<g transform="translate(62 30) scale(.4)">' + bebidaSVG({ tipo: "garrafa", cor: item.bebida }).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</g></svg>";
  }

  function visual(item) {
    if (item.cat.tipo === "pizza") return pizzaSVG(item);
    if (item.cat.tipo === "combo") return comboSVG(item);
    return bebidaSVG(item.visual);
  }

  /* ---------------- preços ---------------- */
  function precoPizza(item, tam) { return item.cat.precos[tam]; }
  function aPartirDe(item) {
    if (item.cat.tipo === "pizza") return item.cat.precos[D.tamanhos[0].id];
    return item.preco;
  }
  function precoUnitario(e) {
    var item = itens[e.id];
    var borda = bordaPorId[e.borda] ? bordaPorId[e.borda].preco : 0;
    if (item.cat.tipo === "pizza") {
      var v = precoPizza(item, e.tamanho);
      if (e.sabor2) v = Math.max(v, precoPizza(itens[e.sabor2], e.tamanho));
      return v + borda;
    }
    if (item.cat.tipo === "combo") return item.preco + borda * (item.quantidadePizzas || 1);
    return item.preco;
  }

  /* ---------------- cabeçalho e informações ---------------- */
  function horaLocal() {
    var partes = new Intl.DateTimeFormat("en-US", {
      timeZone: L.fuso, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(new Date());
    var o = {};
    partes.forEach(function (x) { o[x.type] = x.value; });
    var dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday);
    var h = parseInt(o.hour, 10) % 24;
    return { dia: dia, min: h * 60 + parseInt(o.minute, 10) };
  }
  function minutos(s) { var a = s.split(":"); return a[0] * 60 + +a[1]; }
  function situacao() {
    var agora = horaLocal();
    var hoje = L.horarios[agora.dia];
    if (hoje && agora.min >= minutos(hoje[0]) && agora.min < minutos(hoje[1])) {
      return { aberto: true, texto: "Aberto agora · até " + hoje[1].replace(":", "h") };
    }
    for (var k = 0; k < 8; k++) {
      var d = (agora.dia + k) % 7, h = L.horarios[d];
      if (!h) continue;
      if (k === 0 && agora.min < minutos(h[0])) return { aberto: false, texto: "Fechado · abre hoje às " + h[0].replace(":", "h") };
      if (k > 0) return { aberto: false, texto: "Fechado · abre " + (k === 1 ? "amanhã" : DIAS[d].toLowerCase()) + " às " + h[0].replace(":", "h") };
    }
    return { aberto: false, texto: "Fechado" };
  }

  function menorTaxa() {
    return Math.min.apply(null, L.bairros.filter(function (b) { return b.taxa !== null; }).map(function (b) { return b.taxa; }));
  }
  function montarCabecalho() {
    document.title = L.nome + " · Cardápio";
    $("#nomeLoja").textContent = L.nome;
    $("#slogan").textContent = L.slogan;
    if (D.demonstracao) $("#demoFaixa").hidden = false;
    var st = situacao(), el = $("#status");
    el.textContent = st.texto;
    el.className = "status " + (st.aberto ? "aberto" : "fechado");
    $("#chips").innerHTML = [
      "🛵 Delivery e retirada",
      "⏱️ " + L.tempoEntrega,
      "Entrega a partir de " + brl(menorTaxa()),
      "Pedido mínimo " + brl(L.pedidoMinimo),
      "💸 Pix, cartão e dinheiro"
    ].map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");

    $("#endereco").innerHTML = esc(L.endereco) + "<br>" + esc(L.cidade);
    $("#linkMapa").href = L.mapa;
    var hoje = horaLocal().dia;
    var linhas = "";
    for (var i = 1; i <= 7; i++) {
      var d = i % 7, h = L.horarios[d];
      linhas += '<tr class="' + (d === hoje ? "hoje" : "") + '"><td>' + DIAS[d] + (d === hoje ? " (hoje)" : "") + "</td>" +
        (h ? "<td>" + h[0] + " – " + h[1] + "</td>" : '<td class="fechado-dia">Fechado</td>') + "</tr>";
    }
    $("#horarios").innerHTML = linhas;

    var cont = '<li><a href="https://wa.me/' + L.whatsapp + '" target="_blank" rel="noopener"><span><small>WhatsApp</small>' + esc(L.whatsappExibicao) + '</span><span class="acao">Conversar →</span></a></li>';
    L.telefones.forEach(function (t) {
      cont += '<li><a href="tel:' + t.link + '"><span><small>' + esc(t.rotulo) + "</small>" + esc(t.numero) + '</span><span class="acao">Ligar →</span></a></li>';
    });
    if (L.facebook) cont += '<li><a href="' + L.facebook + '" target="_blank" rel="noopener"><span><small>Facebook</small>/carneirospizzaria</span><span class="acao">Visitar →</span></a></li>';
    $("#contatos").innerHTML = cont;

    $("#pagamentos").innerHTML = L.pagamentos.map(function (p) { return "<li>✓ " + esc(p) + "</li>"; }).join("") +
      "<li>⏱️ Entrega em " + esc(L.tempoEntrega) + " · retirada em " + esc(L.tempoRetirada) + "</li>" +
      "<li>🧾 Pedido mínimo: " + brl(L.pedidoMinimo) + "</li>";
    $("#sobre").textContent = L.sobre;
    var hojeNome = DIAS[horaLocal().dia];
    $("#promocoes").innerHTML = L.promocoes.map(function (p) {
      return '<li class="' + (p.dia === hojeNome ? "hoje" : "") + '"><b>' + esc(p.dia) + (p.dia === hojeNome ? " (hoje)" : "") + "</b><span>" + esc(p.texto) + "</span></li>";
    }).join("");
    $("#bairros").innerHTML = L.bairros.map(function (b) {
      return "<tr><td>" + esc(b.nome) + "</td><td>" + (b.taxa === null ? "a combinar" : brl(b.taxa)) + "</td></tr>";
    }).join("");
    $("#rodapeNome").textContent = L.nome;
    $("#rodapeCidade").textContent = L.cidade;
  }

  /* ---------------- cardápio ---------------- */
  function seloHTML(s) { return '<span class="selo selo-' + slug(s) + '">' + esc(s) + "</span>"; }

  function itemHTML(item) {
    var selos = (item.selos || []).length ? '<div class="selos">' + item.selos.map(seloHTML).join("") + "</div>" : "";
    var preco;
    if (item.cat.tipo === "pizza") preco = "<small>a partir de </small><b>" + brl(aPartirDe(item)) + "</b>";
    else preco = "<b>" + brl(item.preco) + "</b>" + (item.de ? "<s>" + brl(item.de) + "</s>" : "");
    return '<button class="item" data-id="' + item.id + '" aria-label="' + esc(item.nome) + ', ver opções">' +
      "<div>" + selos + "<h3>" + esc(item.nome) + "</h3><p>" + esc(item.desc) + '</p><div class="item-preco">' + preco + "</div></div>" +
      '<div class="item-visual">' + visual(item) + '<span class="item-mais" aria-hidden="true">+</span></div></button>';
  }

  function montarCardapio() {
    var html = "", abas = "";
    D.categorias.forEach(function (c) {
      var tabela = "";
      if (c.tipo === "pizza") {
        tabela = '<div class="tabela-precos">' + D.tamanhos.map(function (t) {
          return "<span>" + t.nome + " (" + t.fatias + " fatias) <b>" + brl(c.precos[t.id]) + "</b></span>";
        }).join("") + "</div>";
      }
      html += '<section class="categoria" id="cat-' + c.id + '" aria-labelledby="t-' + c.id + '">' +
        '<div class="categoria-topo"><h2 id="t-' + c.id + '">' + c.icone + " " + esc(c.nome) + "</h2>" +
        '<p class="categoria-desc">' + esc(c.descricao) + "</p>" + tabela + "</div>" +
        '<div class="itens">' + c.itens.map(itemHTML).join("") + "</div></section>";
      abas += '<button class="aba" data-alvo="cat-' + c.id + '">' + c.icone + " " + esc(c.nome) + "</button>";
    });
    $("#cardapio").innerHTML = html;
    $("#abas").innerHTML = abas;

    $("#cardapio").addEventListener("click", function (ev) {
      var b = ev.target.closest(".item");
      if (b) abrirItem(b.dataset.id);
    });
    $("#abas").addEventListener("click", function (ev) {
      var b = ev.target.closest(".aba");
      if (!b) return;
      var alvo = document.getElementById(b.dataset.alvo);
      if (alvo) alvo.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // destaca a aba da categoria visível
    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) { if (e.isIntersecting) ativarAba(e.target.id); });
      }, { rootMargin: "-130px 0px -60% 0px" });
      document.querySelectorAll(".categoria").forEach(function (s) { obs.observe(s); });
    }
    ativarAba("cat-" + D.categorias[0].id);
  }

  function ativarAba(id) {
    document.querySelectorAll(".aba").forEach(function (a) {
      var ativa = a.dataset.alvo === id;
      a.classList.toggle("ativa", ativa);
      if (ativa) {
        var nav = $("#abas");
        nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" });
      }
    });
  }

  function filtrar(termo) {
    var t = norm(termo.trim()), algum = false;
    document.querySelectorAll(".categoria").forEach(function (sec) {
      var visiveis = 0;
      sec.querySelectorAll(".item").forEach(function (el) {
        var item = itens[el.dataset.id];
        var alvo = norm(item.nome + " " + item.desc + " " + (item.selos || []).join(" "));
        var ok = !t || alvo.indexOf(t) !== -1;
        el.hidden = !ok;
        if (ok) visiveis++;
      });
      sec.hidden = visiveis === 0;
      if (visiveis) algum = true;
    });
    $("#vazio").hidden = algum;
  }

  /* ---------------- folhas (modais) ---------------- */
  var folhaAberta = null, focoAnterior = null;
  function abrirFolha(el) {
    focoAnterior = document.activeElement;
    folhaAberta = el;
    $("#sobreposicao").hidden = false;
    el.hidden = false;
    document.body.classList.add("travado");
    var f = el.querySelector(".fechar");
    if (f) f.focus();
  }
  function fecharFolha() {
    if (!folhaAberta) return;
    folhaAberta.hidden = true;
    folhaAberta = null;
    $("#sobreposicao").hidden = true;
    document.body.classList.remove("travado");
    if (focoAnterior) focoAnterior.focus();
  }
  $("#sobreposicao").addEventListener("click", fecharFolha);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fecharFolha(); });

  /* ---------------- folha do item ---------------- */
  var sel = null;

  function opcoesSabores(excluir) {
    return catsPizza.map(function (c) {
      return '<optgroup label="' + esc(c.nome) + '">' + c.itens.filter(function (i) { return i.id !== excluir; }).map(function (i) {
        return '<option value="' + i.id + '">' + esc(i.nome) + "</option>";
      }).join("") + "</optgroup>";
    }).join("");
  }

  function abrirItem(id) {
    var item = itens[id], c = item.cat;
    sel = { id: id, tamanho: D.tamanhoPadrao, sabor2: null, borda: "sem", qtd: 1, obs: "",
            opcao: item.opcoes ? item.opcoes[0] : null, saborCombo: c.tipo === "combo" ? "calabresa" : null, saborCombo2: null };
    var f = $("#folhaItem");
    var corpo = "";

    if (c.tipo === "pizza") {
      corpo += '<fieldset class="grupo"><legend>Tamanho <small>obrigatório</small></legend><div class="opcoes">' +
        D.tamanhos.map(function (t) {
          return '<label class="opcao"><input type="radio" name="tamanho" value="' + t.id + '"' + (t.id === sel.tamanho ? " checked" : "") + '>' +
            '<span class="marcador"></span><span class="opcao-texto">' + t.nome + "<small>" + t.fatias + " fatias · " + t.cm + ' cm</small></span><span class="opcao-preco" data-preco-tam="' + t.id + '"></span></label>';
        }).join("") + "</div></fieldset>";
      corpo += '<div class="grupo"><label class="alternar"><span><b>Meio a meio</b><small>Escolha outro sabor para metade da pizza. Vale o preço do sabor mais caro.</small></span><input type="checkbox" id="meio"></label>' +
        '<div class="meio-select" id="meioBox" hidden><select id="sabor2" aria-label="Segundo sabor">' + opcoesSabores(id) + "</select></div></div>";
    }
    if (c.tipo === "combo") {
      var tradicionais = itens.calabresa.cat;
      var sel1 = tradicionais.itens.map(function (i) { return '<option value="' + i.id + '">' + esc(i.nome) + "</option>"; }).join("");
      corpo += '<div class="grupo"><div class="grupo-titulo">Sabor da pizza' + (item.quantidadePizzas > 1 ? " 1" : "") + " <small>tradicionais</small></div>" +
        '<select id="saborCombo">' + sel1 + "</select></div>";
      if (item.quantidadePizzas > 1) {
        corpo += '<div class="grupo"><div class="grupo-titulo">Sabor da pizza 2 <small>tradicionais</small></div><select id="saborCombo2">' + sel1 + "</select></div>";
        sel.saborCombo2 = "calabresa";
      }
    }
    if (c.tipo !== "simples") {
      corpo += '<fieldset class="grupo"><legend>Borda <small>opcional</small></legend><div class="opcoes">' +
        D.bordas.map(function (b) {
          return '<label class="opcao"><input type="radio" name="borda" value="' + b.id + '"' + (b.id === "sem" ? " checked" : "") + '>' +
            '<span class="marcador"></span><span class="opcao-texto">' + esc(b.nome) + '</span><span class="opcao-preco">' + (b.preco ? "+ " + brl(b.preco) : "") + "</span></label>";
        }).join("") + "</div></fieldset>";
    }
    if (item.opcoes) {
      corpo += '<fieldset class="grupo"><legend>Escolha <small>obrigatório</small></legend><div class="opcoes duas">' +
        item.opcoes.map(function (o, i) {
          return '<label class="opcao"><input type="radio" name="opcao" value="' + esc(o) + '"' + (i === 0 ? " checked" : "") + '><span class="marcador"></span><span class="opcao-texto">' + esc(o) + "</span></label>";
        }).join("") + "</div></fieldset>";
    }
    corpo += '<label class="campo">Alguma observação?<textarea id="obs" maxlength="140" placeholder="Ex.: sem cebola, bem assada…"></textarea></label>';

    f.innerHTML =
      '<div class="folha-cabeca"><h2 id="folhaItemTitulo">' + esc(item.nome) + "</h2><p>" + esc(item.desc) + '</p><button class="fechar" aria-label="Fechar">×</button></div>' +
      '<div class="folha-corpo"><div class="folha-visual" id="folhaVisual">' + visual(item) + "</div>" + corpo + "</div>" +
      '<div class="folha-pe"><div class="quantidade"><button data-q="-1" aria-label="Diminuir">−</button><span id="qtd">1</span><button data-q="1" aria-label="Aumentar">+</button></div>' +
      '<button class="botao adicionar" id="adicionar"><span>Adicionar</span><span id="precoFolha"></span></button></div>';

    f.querySelector(".fechar").addEventListener("click", fecharFolha);
    f.addEventListener("change", aoMudar);
    f.addEventListener("input", function (e) { if (e.target.id === "obs") sel.obs = e.target.value; });
    f.querySelectorAll("[data-q]").forEach(function (b) {
      b.addEventListener("click", function () { sel.qtd = Math.max(1, Math.min(20, sel.qtd + +b.dataset.q)); atualizarFolha(); });
    });
    $("#adicionar").addEventListener("click", adicionar);
    atualizarFolha();
    abrirFolha(f);
    f.querySelector(".folha-corpo").scrollTop = 0;
  }

  function aoMudar(e) {
    var t = e.target;
    if (t.name === "tamanho") sel.tamanho = t.value;
    if (t.name === "borda") sel.borda = t.value;
    if (t.name === "opcao") sel.opcao = t.value;
    if (t.id === "saborCombo") sel.saborCombo = t.value;
    if (t.id === "saborCombo2") sel.saborCombo2 = t.value;
    if (t.id === "meio") {
      $("#meioBox").hidden = !t.checked;
      sel.sabor2 = t.checked ? $("#sabor2").value : null;
    }
    if (t.id === "sabor2") sel.sabor2 = t.value;
    atualizarFolha(t.id === "meio" || t.id === "sabor2");
  }

  function atualizarFolha(redesenhar) {
    var item = itens[sel.id];
    $("#qtd").textContent = sel.qtd;
    $("#folhaItem").querySelector('[data-q="-1"]').disabled = sel.qtd <= 1;
    $("#precoFolha").textContent = brl(precoUnitario(sel) * sel.qtd);
    if (item.cat.tipo === "pizza") {
      D.tamanhos.forEach(function (t) {
        var v = precoPizza(item, t.id);
        if (sel.sabor2) v = Math.max(v, precoPizza(itens[sel.sabor2], t.id));
        $('[data-preco-tam="' + t.id + '"]').textContent = brl(v);
      });
      if (redesenhar) $("#folhaVisual").innerHTML = sel.sabor2 ? meiaSVG(item, itens[sel.sabor2]) : pizzaSVG(item);
    }
  }

  function descrever(e) {
    var item = itens[e.id], det = [], titulo = item.nome;
    if (item.cat.tipo === "pizza") {
      var t = tamanhoPorId[e.tamanho];
      titulo = "Pizza " + t.nome + (e.sabor2 ? " meio a meio" : "");
      det.push(e.sabor2 ? "½ " + item.nome + " + ½ " + itens[e.sabor2].nome : item.nome);
      det.push(t.fatias + " fatias");
    }
    if (item.cat.tipo === "combo") {
      det.push("Sabor: " + itens[e.saborCombo].nome + (e.saborCombo2 ? " e " + itens[e.saborCombo2].nome : ""));
    }
    if (e.borda && e.borda !== "sem") det.push(bordaPorId[e.borda].nome);
    if (e.opcao) det.push(e.opcao);
    if (e.obs) det.push("Obs.: " + e.obs.trim());
    return { titulo: titulo, detalhes: det };
  }

  function adicionar() {
    var e = JSON.parse(JSON.stringify(sel));
    e.uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    carrinho.push(e);
    salvarCarrinho();
    fecharFolha();
    aviso("✓ Adicionado ao pedido: " + descrever(e).titulo);
  }

  /* ---------------- carrinho ---------------- */
  var salvo = ler(CHAVE) || {};
  var carrinho = (salvo.carrinho || []).filter(function (e) { return itens[e.id]; });
  var cliente = salvo.cliente || { nome: "", modo: "entrega", endereco: "", referencia: "", pagamento: "Pix", troco: "" };

  if (cliente.bairro === undefined) cliente.bairro = "";
  function taxaAtual() {
    if (cliente.modo !== "entrega") return 0;
    var b = L.bairros.filter(function (x) { return x.nome === cliente.bairro; })[0];
    return b ? b.taxa : null;
  }
  function textoTaxa(tx) {
    if (cliente.modo !== "entrega") return "grátis (retirada)";
    if (!cliente.bairro) return "escolha o bairro";
    return tx === null ? "a combinar" : brl(tx);
  }
  function salvarCarrinho() { guardar(CHAVE, { carrinho: carrinho, cliente: cliente }); atualizarBarra(); }
  function subtotal() { return carrinho.reduce(function (s, e) { return s + precoUnitario(e) * e.qtd; }, 0); }
  function totalItens() { return carrinho.reduce(function (s, e) { return s + e.qtd; }, 0); }

  function atualizarBarra() {
    var n = totalItens();
    $("#carrinhoBarra").hidden = n === 0;
    $("#carrinhoQtd").textContent = n;
    $("#carrinhoTotal").textContent = brl(subtotal());
  }
  $("#carrinhoBarra").addEventListener("click", abrirCarrinho);

  function abrirCarrinho() {
    var f = $("#folhaCarrinho");
    f.innerHTML = '<div class="folha-cabeca"><h2 id="folhaCarrinhoTitulo">Seu pedido</h2><p>Confira e envie pelo WhatsApp.</p><button class="fechar" aria-label="Fechar">×</button></div>' +
      '<div class="folha-corpo" id="carrinhoCorpo"></div>' +
      '<div class="folha-pe"><button class="botao botao-whats" id="enviar">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.2Z"/></svg>' +
      "Enviar pedido pelo WhatsApp</button></div>";
    f.querySelector(".fechar").addEventListener("click", fecharFolha);
    $("#enviar").addEventListener("click", enviar);
    renderCarrinho();
    abrirFolha(f);
  }

  function renderCarrinho() {
    var c = $("#carrinhoCorpo");
    if (!carrinho.length) {
      c.innerHTML = '<div class="carrinho-vazio"><p style="font-size:40px;margin:0">🍕</p><p>Seu pedido está vazio.<br>Escolha uma pizza para começar!</p></div>';
      $("#enviar").disabled = true;
      return;
    }
    $("#enviar").disabled = false;
    var html = carrinho.map(function (e) {
      var d = descrever(e);
      return '<div class="linha-pedido" data-uid="' + e.uid + '"><div><h4>' + esc(d.titulo) + "</h4><ul>" +
        d.detalhes.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div><div class="preco">' + brl(precoUnitario(e) * e.qtd) + "</div>" +
        '<div class="linha-acoes"><div class="quantidade pequena"><button data-acao="menos" aria-label="Diminuir">−</button><span>' + e.qtd + '</span><button data-acao="mais" aria-label="Aumentar">+</button></div>' +
        '<button class="remover" data-acao="remover">Remover</button></div></div>';
    }).join("");

    var st = subtotal();
    var falta = L.pedidoMinimo - st;
    var tx = taxaAtual();
    html += '<div class="resumo"><div><span>Subtotal</span><span>' + brl(st) + "</span></div>" +
      "<div><span>Entrega</span><span>" + textoTaxa(tx) + "</span></div>" +
      '<div class="total"><span>Total</span><span>' + brl(st + (tx || 0)) + (cliente.modo === "entrega" && tx === null ? " + entrega" : "") + "</span></div></div>";
    if (falta > 0) html += '<div class="alerta">Faltam ' + brl(falta) + " para o pedido mínimo de " + brl(L.pedidoMinimo) + ".</div>";
    if (!situacao().aberto) html += '<div class="alerta">Estamos fechados agora. Você pode enviar o pedido e responderemos assim que abrirmos.</div>';

    html += '<h3 class="secao-titulo">Como você quer receber?</h3>' +
      '<div class="opcoes duas grupo">' +
      '<label class="opcao"><input type="radio" name="modo" value="entrega"' + (cliente.modo === "entrega" ? " checked" : "") + '><span class="marcador"></span><span class="opcao-texto">🛵 Entrega</span></label>' +
      '<label class="opcao"><input type="radio" name="modo" value="retirada"' + (cliente.modo === "retirada" ? " checked" : "") + '><span class="marcador"></span><span class="opcao-texto">🏃 Retirar</span></label></div>' +
      '<label class="campo" id="cNome">Seu nome<input id="fNome" autocomplete="name" value="' + esc(cliente.nome) + '" placeholder="Como devemos te chamar?"></label>';
    if (cliente.modo === "entrega") {
      html += '<label class="campo" id="cBairro">Bairro<select id="fBairro"><option value="">Selecione o bairro</option>' +
        L.bairros.map(function (b) {
          return '<option value="' + esc(b.nome) + '"' + (cliente.bairro === b.nome ? " selected" : "") + ">" + esc(b.nome) + " · " + (b.taxa === null ? "taxa a combinar" : brl(b.taxa)) + "</option>";
        }).join("") + "</select></label>" +
        '<label class="campo" id="cEnd">Endereço de entrega<input id="fEnd" autocomplete="street-address" value="' + esc(cliente.endereco) + '" placeholder="Rua, número e complemento"></label>' +
        '<label class="campo">Ponto de referência <small style="font-weight:400;color:var(--tinta-suave)">(opcional)</small><input id="fRef" value="' + esc(cliente.referencia) + '" placeholder="Ex.: perto da praça"></label>';
    } else {
      html += '<div class="alerta" style="background:#eef6ee;color:#245b27">Retirada em: ' + esc(L.endereco) + " · fica pronto em " + esc(L.tempoRetirada) + "</div>";
    }
    html += '<h3 class="secao-titulo">Pagamento</h3><div class="opcoes duas grupo">' +
      L.pagamentos.map(function (p) {
        return '<label class="opcao"><input type="radio" name="pagamento" value="' + esc(p) + '"' + (cliente.pagamento === p ? " checked" : "") + '><span class="marcador"></span><span class="opcao-texto">' + esc(p) + "</span></label>";
      }).join("") + "</div>";
    if (cliente.pagamento === "Dinheiro") {
      html += '<label class="campo">Troco para quanto? <small style="font-weight:400;color:var(--tinta-suave)">(opcional)</small><input id="fTroco" inputmode="decimal" value="' + esc(cliente.troco) + '" placeholder="Ex.: 100"></label>';
    }
    c.innerHTML = html;
  }

  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("#carrinhoCorpo [data-acao]");
    if (!b) return;
    var uid = b.closest(".linha-pedido").dataset.uid;
    var i = carrinho.findIndex(function (e) { return e.uid === uid; });
    if (i < 0) return;
    if (b.dataset.acao === "mais") carrinho[i].qtd = Math.min(20, carrinho[i].qtd + 1);
    if (b.dataset.acao === "menos") { if (carrinho[i].qtd > 1) carrinho[i].qtd--; else carrinho.splice(i, 1); }
    if (b.dataset.acao === "remover") carrinho.splice(i, 1);
    salvarCarrinho();
    renderCarrinho();
  });
  document.addEventListener("input", function (ev) {
    var id = ev.target.id;
    if (id === "fNome") cliente.nome = ev.target.value;
    if (id === "fEnd") cliente.endereco = ev.target.value;
    if (id === "fRef") cliente.referencia = ev.target.value;
    if (id === "fTroco") cliente.troco = ev.target.value;
    if (["fNome", "fEnd", "fRef", "fTroco"].indexOf(id) !== -1) {
      var campo = ev.target.closest(".campo"); if (campo) campo.classList.remove("campo-erro");
      salvarCarrinho();
    }
  });
  document.addEventListener("change", function (ev) {
    var t = ev.target;
    if (!t.closest || !t.closest("#carrinhoCorpo")) return;
    if (t.name === "modo") { cliente.modo = t.value; salvarCarrinho(); renderCarrinho(); }
    if (t.id === "fBairro") { cliente.bairro = t.value; salvarCarrinho(); renderCarrinho(); }
    if (t.name === "pagamento") { cliente.pagamento = t.value; salvarCarrinho(); renderCarrinho(); }
  });

  function enviar() {
    var erro = null;
    if (subtotal() < L.pedidoMinimo) erro = "O pedido mínimo é de " + brl(L.pedidoMinimo) + ".";
    else if (!cliente.nome.trim()) { erro = "Informe seu nome."; $("#cNome").classList.add("campo-erro"); $("#fNome").focus(); }
    else if (cliente.modo === "entrega" && !cliente.bairro) { erro = "Selecione o bairro."; $("#cBairro").classList.add("campo-erro"); $("#fBairro").focus(); }
    else if (cliente.modo === "entrega" && !cliente.endereco.trim()) { erro = "Informe o endereço de entrega."; $("#cEnd").classList.add("campo-erro"); $("#fEnd").focus(); }
    if (erro) { aviso(erro); return; }

    var linhas = ["*Novo pedido · " + L.nome + "* 🍕", ""];
    carrinho.forEach(function (e) {
      var d = descrever(e);
      linhas.push("*" + e.qtd + "x " + d.titulo + "* (" + brl(precoUnitario(e) * e.qtd) + ")");
      d.detalhes.forEach(function (x) { linhas.push("   • " + x); });
    });
    var tx = taxaAtual();
    linhas.push("", "*Subtotal:* " + brl(subtotal()));
    if (cliente.modo === "entrega") {
      linhas.push("*Entrega:* " + textoTaxa(tx));
      linhas.push("*Total:* " + brl(subtotal() + (tx || 0)) + (tx === null ? " + entrega" : ""));
    } else {
      linhas.push("*Total:* " + brl(subtotal()));
    }
    linhas.push("*Receber:* " + (cliente.modo === "entrega" ? "Entrega" : "Retirada no local"));
    linhas.push("", "*Nome:* " + cliente.nome.trim());
    if (cliente.modo === "entrega") {
      linhas.push("*Bairro:* " + cliente.bairro);
      linhas.push("*Endereço:* " + cliente.endereco.trim());
      if (cliente.referencia.trim()) linhas.push("*Referência:* " + cliente.referencia.trim());
    }
    linhas.push("*Pagamento:* " + cliente.pagamento + (cliente.pagamento === "Dinheiro" && cliente.troco.trim() ? " (troco para R$ " + cliente.troco.trim() + ")" : ""));
    var url = "https://wa.me/" + L.whatsapp + "?text=" + encodeURIComponent(linhas.join("\n"));
    window.open(url, "_blank", "noopener");
  }

  /* ---------------- aviso ---------------- */
  var tAviso;
  function aviso(msg) {
    var el = $("#aviso");
    el.textContent = msg;
    el.classList.add("mostrar");
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { el.classList.remove("mostrar"); }, 2400);
  }

  /* ---------------- início ---------------- */
  montarCabecalho();
  montarCardapio();
  atualizarBarra();
  $("#busca").addEventListener("input", function (e) { filtrar(e.target.value); });
  setInterval(function () {
    var st = situacao(), el = $("#status");
    el.textContent = st.texto;
    el.className = "status " + (st.aberto ? "aberto" : "fechado");
  }, 60000);
})();
