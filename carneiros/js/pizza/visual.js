/*
 * ============================================================
 *  SISTEMA VISUAL DA PIZZA (SVG em camadas)
 *
 *  PizzaBuilder  → montar(config, opcoes): junta as camadas
 *    PizzaBase         → massa + borda (recheada ou não)
 *    PizzaSauce        → molho (tomate, chocolate, brigadeiro)
 *    PizzaCheese       → queijo derretido
 *    PizzaTopping      → cada ingrediente, espalhado naturalmente
 *    PizzaFinalization → orégano, canela, fios, etc.
 *
 *  Para criar um ingrediente novo: adicione uma entrada em
 *  DESENHOS (abaixo) e cadastre-o em js/dados.js.
 * ============================================================
 */
(function (P) {
  "use strict";

  var TAU = Math.PI * 2;

  /* ---------------- utilidades ---------------- */
  function gerador(semente) {
    var h = 2166136261;
    semente = String(semente);
    for (var i = 0; i < semente.length; i++) { h ^= semente.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    if (!h) h = 1;
    return function () {
      h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0;
      return h / 4294967296;
    };
  }
  function n(v) { return Math.round(v * 10) / 10; }
  function entre(rng, a, b) { return a + rng() * (b - a); }
  function escolher(rng, lista) { return lista[Math.floor(rng() * lista.length)]; }

  // Forma orgânica fechada (curva suave passando por pontos com ruído)
  function blob(r, variacao, pontos, rng, cx, cy) {
    cx = cx || 0; cy = cy || 0;
    var pts = [];
    for (var i = 0; i < pontos; i++) {
      var a = (i / pontos) * TAU;
      var rr = r * (1 + (rng() * 2 - 1) * variacao);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    var d = "M" + n(pts[0][0]) + " " + n(pts[0][1]);
    for (var j = 0; j < pontos; j++) {
      var p0 = pts[(j - 1 + pontos) % pontos], p1 = pts[j], p2 = pts[(j + 1) % pontos], p3 = pts[(j + 2) % pontos];
      d += "C" + n(p1[0] + (p2[0] - p0[0]) / 6) + " " + n(p1[1] + (p2[1] - p0[1]) / 6) + " " +
        n(p2[0] - (p3[0] - p1[0]) / 6) + " " + n(p2[1] - (p3[1] - p1[1]) / 6) + " " + n(p2[0]) + " " + n(p2[1]);
    }
    return d + "Z";
  }

  // Tira irregular (frango, carne desfiada)
  function tira(rng, comp) {
    var x = -comp / 2, y = entre(rng, -1.5, 1.5), d = "M" + n(x) + " " + n(y);
    var seg = 4, passo = comp / seg;
    for (var i = 0; i < seg; i++) {
      x += passo; y += entre(rng, -2.2, 2.2);
      d += "Q" + n(x - passo / 2) + " " + n(y + entre(rng, -2, 2)) + " " + n(x) + " " + n(y);
    }
    return d;
  }

  /* ---------------- definições compartilhadas (gradientes, textura) ---------------- */
  var defsProntos = false;
  function texturaRuido() {
    try {
      var c = document.createElement("canvas");
      c.width = c.height = 96;
      var ctx = c.getContext("2d");
      var img = ctx.createImageData(96, 96);
      for (var i = 0; i < img.data.length; i += 4) {
        var claro = Math.random() > 0.5;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = claro ? 255 : 60;
        img.data[i + 3] = Math.random() * (claro ? 38 : 30);
      }
      ctx.putImageData(img, 0, 0);
      return c.toDataURL("image/png");
    } catch (e) { return ""; }
  }
  function radial(id, paradas, cx, cy) {
    return '<radialGradient id="' + id + '" cx="' + (cx || "50%") + '" cy="' + (cy || "50%") + '" r="60%">' +
      paradas.map(function (p) { return '<stop offset="' + p[0] + '" stop-color="' + p[1] + '"' + (p[2] != null ? ' stop-opacity="' + p[2] + '"' : "") + "/>"; }).join("") +
      "</radialGradient>";
  }
  var defsCache = null;
  function defsConteudo() {
    if (defsCache) return defsCache;
    var ruido = texturaRuido();
    defsCache =
      radial("pz-massa", [["0", "#f8d491"], [".72", "#f0b866"], [".84", "#e2953f"], [".93", "#b9662a"], ["1", "#7a3a12"]]) +
      radial("pz-massa-crua", [["0", "#f4dfb8"], [".85", "#e9c995"], ["1", "#d8ad6c"]]) +
      radial("pz-molho-tomate", [["0", "#d64a2e"], [".75", "#bd331f"], ["1", "#962313"]]) +
      radial("pz-molho-chocolate", [["0", "#6d3b22"], [".7", "#54291a"], ["1", "#3a1b10"]], "42%", "40%") +
      radial("pz-molho-brigadeiro", [["0", "#82492b"], [".7", "#64341e"], ["1", "#45230f"]], "42%", "40%") +
      radial("pz-queijo", [["0", "#ffd98a"], [".45", "#f8bb57"], [".8", "#ef9838"], ["1", "#de7826"]]) +
      radial("pz-calabresa", [["0", "#d4573c"], [".55", "#b53524"], [".85", "#8f2115"], ["1", "#5c130a"]], "45%", "42%") +
      radial("pz-tomate", [["0", "#f26a50"], [".55", "#d93522"], ["1", "#a32314"]]) +
      radial("pz-gema", [["0", "#fbdc66"], ["1", "#e9a51e"]], "40%", "38%") +
      radial("pz-ervilha", [["0", "#b2dc78"], [".6", "#6aa83b"], ["1", "#3f7a22"]], "35%", "32%") +
      radial("pz-pequi", [["0", "#fbd05a"], [".7", "#f2a21c"], ["1", "#d8800d"]], "38%", "35%") +
      radial("pz-banana", [["0", "#fdf4d2"], [".7", "#f6e3a4"], ["1", "#e9cb76"]]) +
      radial("pz-morango", [["0", "#f7687a"], [".65", "#df3248"], ["1", "#ac1a31"]], "45%", "40%") +
      radial("pz-catupiry", [["0", "#ffffff"], [".7", "#fbf6ea"], ["1", "#ece0c6"]], "40%", "35%") +
      radial("pz-presunto", [["0", "#f6b9b4"], [".7", "#eb9f9a"], ["1", "#d98480"]]) +
      radial("pz-coalho", [["0", "#fbebc0"], [".8", "#f1d796"], ["1", "#d9ae5e"]]) +
      radial("pz-brilho", [["0", "#ffffff", ".55"], ["1", "#ffffff", "0"]]) +
      radial("pz-tostado", [["0", "#8a3a0c", ".9"], [".5", "#c0621a", ".55"], ["1", "#e0902e", "0"]]) +
      radial("pz-vinheta", [["0", "#000", "0"], [".7", "#000", "0"], ["1", "#2a0f02", ".5"]], "42%", "40%") +
      radial("pz-bolha", [["0", "#4e1f06", ".95"], [".4", "#8f3d0e", ".8"], [".75", "#cf7425", ".35"], ["1", "#e8922e", "0"]]) +
      radial("pz-gordura", [["0", "#e2581a", ".5"], ["1", "#e2581a", "0"]]) +
      radial("pz-creme", [["0", "#fff4d6", ".9"], [".6", "#ffe9b0", ".5"], ["1", "#ffe9b0", "0"]]) +
      '<linearGradient id="pz-luz-borda" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6e0" stop-opacity=".55"/><stop offset=".45" stop-color="#fff6e0" stop-opacity="0"/><stop offset=".6" stop-color="#3a1404" stop-opacity="0"/><stop offset="1" stop-color="#3a1404" stop-opacity=".55"/></linearGradient>' +
      // massa: relevo de farinha/fermentação iluminado pela esquerda-superior
      '<filter id="pz-f-massa" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.075" numOctaves="3" seed="4" result="n"/>' +
      '<feDiffuseLighting in="n" surfaceScale="1.6" lighting-color="#ffe7c2" result="luz"><feDistantLight azimuth="225" elevation="60"/></feDiffuseLighting>' +
      '<feBlend in="SourceGraphic" in2="luz" mode="multiply" result="m"/>' +
      '<feComposite in="m" in2="SourceGraphic" operator="arithmetic" k2=".62" k3=".5" result="mix"/>' +
      '<feComposite in="mix" in2="SourceAlpha" operator="in"/></filter>' +
      // queijo: derretido, com brilho (specular) e relevo suave
      '<filter id="pz-f-queijo" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="11" result="n"/>' +
      '<feGaussianBlur in="n" stdDeviation="0.9" result="nb"/>' +
      '<feDiffuseLighting in="nb" surfaceScale="3" lighting-color="#fff1d6" result="dif"><feDistantLight azimuth="225" elevation="60"/></feDiffuseLighting>' +
      '<feBlend in="SourceGraphic" in2="dif" mode="multiply" result="b0"/>' +
      '<feComposite in="b0" in2="SourceGraphic" operator="arithmetic" k2=".7" k3=".42" result="base"/>' +
      '<feSpecularLighting in="nb" surfaceScale="4" specularConstant=".5" specularExponent="34" lighting-color="#fff2cc" result="esp"><feDistantLight azimuth="225" elevation="44"/></feSpecularLighting>' +
      '<feComposite in="esp" in2="SourceAlpha" operator="in" result="espIn"/>' +
      '<feComposite in="base" in2="espIn" operator="arithmetic" k2="1" k3=".38" result="fim"/>' +
      '<feComposite in="fim" in2="SourceAlpha" operator="in"/></filter>' +
      // molho: brilho úmido
      '<filter id="pz-f-molho" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="7" result="n"/>' +
      '<feSpecularLighting in="n" surfaceScale="2" specularConstant=".55" specularExponent="16" lighting-color="#ffe2cf" result="esp"><feDistantLight azimuth="225" elevation="50"/></feSpecularLighting>' +
      '<feComposite in="esp" in2="SourceAlpha" operator="in" result="espIn"/>' +
      '<feComposite in="SourceGraphic" in2="espIn" operator="arithmetic" k2="1" k3=".45"/></filter>' +
      '<linearGradient id="pz-folha" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f9440"/><stop offset=".55" stop-color="#22652a"/><stop offset="1" stop-color="#123f17"/></linearGradient>' +
      '<linearGradient id="pz-bacon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f3220"/><stop offset=".5" stop-color="#b8503a"/><stop offset="1" stop-color="#8f3220"/></linearGradient>' +
      (ruido ? '<pattern id="pz-ruido" patternUnits="userSpaceOnUse" width="48" height="48"><image href="' + ruido + '" width="48" height="48"/></pattern>' : "");
    return defsCache;
  }
  function garantirDefs() {
    if (defsProntos || typeof document === "undefined") return;
    defsProntos = true;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>' + defsConteudo() + "</defs></svg>";
    var div = document.createElement("div");
    div.innerHTML = svg;
    document.body.insertBefore(div.firstChild, document.body.firstChild);
  }

  /* ============================================================
   *  DESENHOS DOS INGREDIENTES
   *  modo "pecas":     cada peça cai individualmente (animada)
   *  modo "espalhado": muitas partículas aparecem juntas
   *  qtd, raio, dist:  quantidade, raio máximo de espalhamento,
   *                    distância mínima entre peças
   * ============================================================ */
  var DESENHOS = {
    "calabresa": { modo: "pecas", qtd: 11, raio: 62, dist: 19, grande: true, desenhar: function (r) {
      var raio = entre(r, 8.4, 9.8), s = "";
      s += '<ellipse cx="1.2" cy="1.8" rx="' + n(raio) + '" ry="' + n(raio * 0.94) + '" fill="#3a0e04" opacity=".32"/>';
      s += '<ellipse rx="' + n(raio) + '" ry="' + n(raio * 0.94) + '" fill="url(#pz-calabresa)" stroke="#4a0f07" stroke-width="1.2"/>';
      s += '<ellipse cx="' + n(raio * 0.12) + '" cy="' + n(raio * 0.14) + '" rx="' + n(raio * 0.72) + '" ry="' + n(raio * 0.66) + '" fill="#5c130a" opacity=".22"/>';
      s += '<circle r="' + n(raio * 0.38) + '" fill="url(#pz-gordura)" opacity=".9"/>';
      for (var c = 0; c < 4; c++) { var ca = r() * TAU; s += '<circle cx="' + n(Math.cos(ca) * raio * 0.9) + '" cy="' + n(Math.sin(ca) * raio * 0.88) + '" r="' + n(entre(r, 0.5, 1.1)) + '" fill="#2a0904" opacity=".7"/>'; }
      for (var i = 0; i < 6; i++) {
        var a = r() * TAU, d = Math.sqrt(r()) * raio * 0.62;
        s += '<ellipse cx="' + n(Math.cos(a) * d) + '" cy="' + n(Math.sin(a) * d) + '" rx="' + n(entre(r, 0.7, 1.5)) + '" ry="' + n(entre(r, 0.5, 1)) + '" fill="#f4bfae" opacity=".8"/>';
      }
      s += '<ellipse cx="' + n(-raio * 0.3) + '" cy="' + n(-raio * 0.35) + '" rx="' + n(raio * 0.35) + '" ry="' + n(raio * 0.18) + '" fill="#fff" opacity=".18"/>';
      return s;
    } },
    "cebola": { modo: "pecas", qtd: 9, raio: 64, dist: 14, desenhar: function (r) { return anelCebola(r, "#f6eaf3", "#d9b9da"); } },
    "cebola-roxa": { modo: "pecas", qtd: 9, raio: 64, dist: 14, desenhar: function (r) { return anelCebola(r, "#c97cbf", "#8a3a82"); } },
    "frango": { modo: "pecas", qtd: 16, raio: 64, dist: 12, desenhar: function (r) { return desfiado(r, "#efcd96", "#c4914f", "#fbe4bd"); } },
    "carne-sol": { modo: "pecas", qtd: 16, raio: 64, dist: 12, desenhar: function (r) { return desfiado(r, "#80402a", "#4a1f12", "#a85a3a"); } },
    "catupiry": { modo: "pecas", qtd: 8, raio: 58, dist: 22, grande: true, desenhar: function (r) {
      var raio = entre(r, 6.5, 9.5), s = "";
      s += '<path d="' + blob(raio, 0.22, 7, r, 1, 1.5) + '" fill="#8a5a24" opacity=".14"/>';
      s += '<path d="' + blob(raio, 0.22, 7, r) + '" fill="url(#pz-catupiry)"/>';
      s += '<path d="' + blob(raio * 0.6, 0.3, 6, r, raio * 0.15, raio * 0.18) + '" fill="#efe3c8" opacity=".55"/>';
      s += '<ellipse cx="' + n(-raio * 0.3) + '" cy="' + n(-raio * 0.35) + '" rx="' + n(raio * 0.3) + '" ry="' + n(raio * 0.17) + '" fill="#fff" opacity=".9"/>';
      return s;
    } },
    "presunto": { modo: "pecas", qtd: 9, raio: 60, dist: 20, grande: true, desenhar: function (r) {
      var raio = entre(r, 7.5, 9.5), s = "";
      s += '<path d="' + blob(raio, 0.28, 5, r, 1, 1.5) + '" fill="#6e2a20" opacity=".16"/>';
      var p = blob(raio, 0.28, 5, r);
      s += '<path d="' + p + '" fill="url(#pz-presunto)" stroke="#f8d6d1" stroke-width="1.3"/>';
      s += '<path d="M' + n(-raio * 0.5) + ' ' + n(-raio * 0.1) + ' Q 0 ' + n(raio * 0.25) + ' ' + n(raio * 0.5) + ' ' + n(-raio * 0.15) + '" fill="none" stroke="#f9cfca" stroke-width="1.1" opacity=".8"/>';
      return s;
    } },
    "ovo": { modo: "pecas", qtd: 6, raio: 56, dist: 22, grande: true, desenhar: function (r) {
      var rx = entre(r, 7, 8.2), ry = rx * entre(r, 0.72, 0.85), s = "";
      s += '<ellipse cx="1" cy="1.4" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="#6b4a1a" opacity=".16"/>';
      s += '<ellipse rx="' + n(rx) + '" ry="' + n(ry) + '" fill="#fffdf6" stroke="#ece2c8" stroke-width=".6"/>';
      s += '<circle cx="' + n(entre(r, -1, 1)) + '" cy="' + n(entre(r, -0.8, 0.8)) + '" r="' + n(ry * 0.55) + '" fill="url(#pz-gema)"/>';
      return s;
    } },
    "ervilha": { modo: "espalhado", qtd: 30, raio: 66, dist: 5, desenhar: function (r) {
      return '<circle r="' + n(entre(r, 1.7, 2.2)) + '" fill="url(#pz-ervilha)"/>';
    } },
    "milho": { modo: "espalhado", qtd: 48, raio: 68, dist: 4.5, desenhar: function (r) {
      var w = entre(r, 2.6, 3.2), h = w * 0.82;
      return '<rect x="' + n(-w / 2) + '" y="' + n(-h / 2) + '" width="' + n(w) + '" height="' + n(h) + '" rx="1.1" fill="#f5c22f" stroke="#d99f14" stroke-width=".35"/>' +
        '<rect x="' + n(-w / 2 + 0.5) + '" y="' + n(-h / 2 + 0.4) + '" width="' + n(w * 0.45) + '" height="' + n(h * 0.35) + '" rx=".5" fill="#fde68e"/>';
    } },
    "azeitona": { modo: "pecas", qtd: 9, raio: 64, dist: 13, desenhar: function (r) {
      var raio = entre(r, 3.4, 4.1);
      return '<circle r="' + n(raio) + '" fill="none" stroke="#2a211c" stroke-width="' + n(raio * 0.75) + '"/>' +
        '<path d="M' + n(-raio * 0.9) + ' ' + n(-raio * 0.6) + ' A ' + n(raio * 1.1) + ' ' + n(raio * 1.1) + ' 0 0 1 ' + n(raio * 0.3) + ' ' + n(-raio * 1.2) + '" fill="none" stroke="#7b6c63" stroke-width=".7" stroke-linecap="round"/>';
    } },
    "tomate": { modo: "pecas", qtd: 7, raio: 56, dist: 26, grande: true, desenhar: function (r) {
      var raio = entre(r, 9, 10.8), s = "";
      s += '<circle cx="1" cy="1.6" r="' + n(raio) + '" fill="#5a160b" opacity=".2"/>';
      s += '<circle r="' + n(raio) + '" fill="url(#pz-tomate)" stroke="#a32616" stroke-width=".7"/>';
      var lojas = 4 + Math.floor(r() * 2), giro = r() * TAU;
      for (var i = 0; i < lojas; i++) {
        var a = giro + (i / lojas) * TAU, cx = Math.cos(a) * raio * 0.48, cy = Math.sin(a) * raio * 0.48;
        s += '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(raio * 0.3) + '" ry="' + n(raio * 0.2) + '" transform="rotate(' + n(a * 57.3) + ' ' + n(cx) + ' ' + n(cy) + ')" fill="#f79b82" opacity=".85"/>';
        s += '<ellipse cx="' + n(cx * 1.05) + '" cy="' + n(cy * 1.05) + '" rx=".9" ry=".55" fill="#f8e3a0"/>';
      }
      s += '<circle r="' + n(raio * 0.16) + '" fill="#f2836c"/>';
      return s;
    } },
    "manjericao": { modo: "pecas", qtd: 8, raio: 62, dist: 16, desenhar: function (r) {
      var L = entre(r, 9.5, 12.5), W = L * entre(r, 0.5, 0.6);
      var folha = 'M' + n(-L) + ' 0 C ' + n(-L * 0.4) + ' ' + n(-W) + ' ' + n(L * 0.45) + ' ' + n(-W) + ' ' + n(L) + ' 0 C ' + n(L * 0.45) + ' ' + n(W) + ' ' + n(-L * 0.4) + ' ' + n(W) + ' ' + n(-L) + ' 0Z';
      return '<path d="' + folha + '" transform="translate(1.2 1.8)" fill="#1a0a02" opacity=".35"/>' +
        '<path d="' + folha + '" fill="url(#pz-folha)"/>' +
        '<path d="M' + n(-L * 0.6) + ' ' + n(-W * 0.35) + ' Q ' + n(-L * 0.05) + ' ' + n(-W * 0.62) + ' ' + n(L * 0.55) + ' ' + n(-W * 0.3) + '" fill="none" stroke="#bde6a8" stroke-width="' + n(W * 0.16) + '" stroke-linecap="round" opacity=".38"/>' +
        '<path d="M' + n(-L * 0.9) + ' 0 Q 0 ' + n(-W * 0.12) + ' ' + n(L * 0.85) + ' 0" fill="none" stroke="#23561f" stroke-width=".55"/>' +
        '<ellipse cx="' + n(-L * 0.15) + '" cy="' + n(-W * 0.4) + '" rx="' + n(L * 0.35) + '" ry="' + n(W * 0.18) + '" fill="#fff" opacity=".15"/>';
    } },
    "bacon": { modo: "pecas", qtd: 18, raio: 64, dist: 11, desenhar: function (r) {
      var w = entre(r, 6, 8.5), h = entre(r, 3.6, 4.8);
      return '<path d="' + blob(w * 0.6, 0.3, 5, r, 0.6, 0.9) + '" fill="#4a1609" opacity=".18"/>' +
        '<rect x="' + n(-w / 2) + '" y="' + n(-h / 2) + '" width="' + n(w) + '" height="' + n(h) + '" rx="1.2" fill="url(#pz-bacon)"/>' +
        '<path d="M' + n(-w / 2 + 0.6) + ' ' + n(entre(r, -0.6, 0.6)) + ' Q 0 ' + n(entre(r, -1.2, 1.2)) + ' ' + n(w / 2 - 0.6) + ' ' + n(entre(r, -0.6, 0.6)) + '" stroke="#f2c6aa" stroke-width="1" fill="none" stroke-linecap="round"/>';
    } },
    "coalho": { modo: "pecas", qtd: 10, raio: 60, dist: 16, grande: true, desenhar: function (r) {
      var w = entre(r, 6.5, 8), h = w * 0.8;
      return '<rect x="' + n(-w / 2 + 1) + '" y="' + n(-h / 2 + 1.5) + '" width="' + n(w) + '" height="' + n(h) + '" rx="1.6" fill="#6b4a1a" opacity=".16"/>' +
        '<rect x="' + n(-w / 2) + '" y="' + n(-h / 2) + '" width="' + n(w) + '" height="' + n(h) + '" rx="1.6" fill="url(#pz-coalho)" stroke="#cf9f50" stroke-width=".6"/>' +
        '<path d="M' + n(-w / 2 + 1.5) + ' ' + n(h / 2 - 0.8) + ' L ' + n(-w / 2 + 3.6) + ' ' + n(-h / 2 + 0.8) + ' M ' + n(-w / 2 + 4.2) + ' ' + n(h / 2 - 0.8) + ' L ' + n(-w / 2 + 6.3) + ' ' + n(-h / 2 + 0.8) + '" stroke="#9c5f26" stroke-width="1" stroke-linecap="round" opacity=".8"/>';
    } },
    "provolone": { modo: "pecas", qtd: 7, raio: 58, dist: 22, grande: true, desenhar: function (r) {
      var raio = entre(r, 7, 10), s = '<path d="' + blob(raio, 0.25, 8, r) + '" fill="#f0b64a" opacity=".9"/>';
      for (var i = 0; i < 3; i++) s += '<ellipse cx="' + n(entre(r, -raio / 2, raio / 2)) + '" cy="' + n(entre(r, -raio / 2, raio / 2)) + '" rx="' + n(entre(r, 1, 2.4)) + '" ry="' + n(entre(r, 0.8, 1.6)) + '" fill="#c6812a" opacity=".45"/>';
      return s;
    } },
    "pequi": { modo: "pecas", qtd: 9, raio: 60, dist: 18, grande: true, desenhar: function (r) {
      var rx = entre(r, 5, 6.2), ry = rx * 0.76;
      return '<ellipse cx="1" cy="1.4" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="#6b3a05" opacity=".2"/>' +
        '<ellipse rx="' + n(rx) + '" ry="' + n(ry) + '" fill="url(#pz-pequi)" stroke="#c67608" stroke-width=".5"/>' +
        '<ellipse cx="' + n(-rx * 0.3) + '" cy="' + n(-ry * 0.35) + '" rx="' + n(rx * 0.35) + '" ry="' + n(ry * 0.22) + '" fill="#ffe7a1" opacity=".8"/>';
    } },
    "banana": { modo: "pecas", qtd: 13, raio: 62, dist: 15, grande: true, desenhar: function (r) {
      var raio = entre(r, 6.4, 7.6), s = "";
      s += '<circle cx="1" cy="1.4" r="' + n(raio) + '" fill="#7a5a14" opacity=".15"/>';
      s += '<circle r="' + n(raio) + '" fill="url(#pz-banana)" stroke="#dcbb62" stroke-width=".8"/>';
      s += '<circle r="' + n(raio * 0.5) + '" fill="none" stroke="#f9ebbd" stroke-width=".7"/>';
      for (var i = 0; i < 3; i++) { var a = r() * TAU; s += '<circle cx="' + n(Math.cos(a) * 1.2) + '" cy="' + n(Math.sin(a) * 1.2) + '" r=".45" fill="#8f6d2c"/>'; }
      return s;
    } },
    "morango": { modo: "pecas", qtd: 10, raio: 60, dist: 18, grande: true, desenhar: function (r) {
      var k = entre(r, 0.85, 1.05), s = "";
      var forma = "M0 -9C7 -9 9 -2 6 4C4 8 1 10 0 10C-1 10 -4 8 -6 4C-9 -2 -7 -9 0 -9Z";
      s += '<path d="' + forma + '" transform="translate(1 1.5) scale(' + n(k) + ')" fill="#3a0710" opacity=".2"/>';
      s += '<path d="' + forma + '" transform="scale(' + n(k) + ')" fill="url(#pz-morango)"/>';
      s += '<path d="M0 -5C3.5 -5 4.5 -1 3 3C2 5 0.6 6 0 6C-0.6 6 -2 5 -3 3C-4.5 -1 -3.5 -5 0 -5Z" transform="scale(' + n(k) + ')" fill="#fbc2ca" opacity=".75"/>';
      for (var i = 0; i < 7; i++) { var a = r() * TAU, d = entre(r, 5, 7); s += '<ellipse cx="' + n(Math.cos(a) * d * k) + '" cy="' + n(Math.sin(a) * d * k) + '" rx=".55" ry=".35" fill="#f6d55c"/>'; }
      return s;
    } },

    /* ---- finalizações ---- */
    "oregano": { modo: "espalhado", qtd: 110, raio: 74, dist: 2, desenhar: function (r) {
      return '<ellipse rx="' + n(entre(r, 0.8, 1.5)) + '" ry="' + n(entre(r, 0.45, 0.8)) + '" fill="' + escolher(r, ["#4e6b26", "#647c33", "#3a5520", "#7a8a3c"]) + '"/>';
    } },
    "cheiro-verde": { modo: "espalhado", qtd: 80, raio: 72, dist: 2.5, desenhar: function (r) {
      return '<rect x="-1" y="-.5" width="' + n(entre(r, 1.5, 2.4)) + '" height="1" rx=".5" fill="' + escolher(r, ["#3d9b45", "#55b35a", "#2f7f36"]) + '"/>';
    } },
    "parmesao": { modo: "espalhado", qtd: 70, raio: 70, dist: 3, desenhar: function (r) {
      return '<ellipse rx="' + n(entre(r, 1.6, 2.6)) + '" ry="' + n(entre(r, 0.45, 0.75)) + '" fill="#fff8dd" stroke="#e8d9a8" stroke-width=".25"/>';
    } },
    "acucar": { modo: "espalhado", qtd: 70, raio: 70, dist: 2.5, desenhar: function (r) {
      var t = entre(r, 0.6, 1.1);
      return '<rect x="' + n(-t / 2) + '" y="' + n(-t / 2) + '" width="' + n(t) + '" height="' + n(t) + '" fill="#ffffff" opacity=".85"/>';
    } },
    "canela": { modo: "espalhado", qtd: 150, raio: 72, dist: 1.5, desenhar: function (r) {
      return '<circle r="' + n(entre(r, 0.45, 1)) + '" fill="#8a5426" opacity="' + n(entre(r, 0.45, 0.85)) + '"/>';
    } },
    "granulado": { modo: "espalhado", qtd: 260, raio: 74, dist: 2.4, desenhar: function (r) {
      return '<rect x="-1.5" y="-.6" width="3" height="1.2" rx=".6" fill="' + escolher(r, ["#2e170e", "#3f2215", "#24120a"]) + '"/>';
    } },
    "azeite": { modo: "fio", desenhar: function (r) { return fios(r, 3, "rgba(232,182,52,.38)", 2.2); } },
    "leite-condensado": { modo: "fio", desenhar: function (r) { return fios(r, 5, "#fff3d6", 2.4, true); } }
  };

  function anelCebola(r, cor, corInterna) {
    var raio = entre(r, 6, 8.5), arco = entre(r, 200, 340), a0 = r() * 360;
    function arcoD(rad) {
      var a1 = a0 * Math.PI / 180, a2 = (a0 + arco) * Math.PI / 180;
      return "M" + n(Math.cos(a1) * rad) + " " + n(Math.sin(a1) * rad) + " A " + n(rad) + " " + n(rad * 0.85) + " 0 " + (arco > 180 ? 1 : 0) + " 1 " + n(Math.cos(a2) * rad) + " " + n(Math.sin(a2) * rad * 0.85);
    }
    return '<path d="' + arcoD(raio) + '" fill="none" stroke="' + cor + '" stroke-width="1.8" stroke-linecap="round" opacity=".95"/>' +
      '<path d="' + arcoD(raio - 1.4) + '" fill="none" stroke="' + corInterna + '" stroke-width=".7" stroke-linecap="round" opacity=".8"/>';
  }
  function desfiado(r, cor, contorno, luz) {
    var s = "", fiapos = 2 + Math.floor(r() * 2);
    for (var i = 0; i < fiapos; i++) {
      var d = tira(r, entre(r, 8, 13)), larg = entre(r, 2.4, 3.4), dy = (i - fiapos / 2) * 2.2;
      s += '<path d="' + d + '" transform="translate(0 ' + n(dy) + ')" stroke="' + contorno + '" stroke-width="' + n(larg + 1.1) + '" fill="none" stroke-linecap="round" opacity=".9"/>';
      s += '<path d="' + d + '" transform="translate(0 ' + n(dy) + ')" stroke="' + cor + '" stroke-width="' + n(larg) + '" fill="none" stroke-linecap="round"/>';
      s += '<path d="' + d + '" transform="translate(0 ' + n(dy - 0.6) + ')" stroke="' + luz + '" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".7"/>';
    }
    return s;
  }
  function fios(r, qtd, cor, larg, sombra) {
    var s = "";
    for (var i = 0; i < qtd; i++) {
      var y = -60 + (120 / (qtd - 1 || 1)) * i + entre(r, -6, 6);
      var meia = Math.sqrt(Math.max(0, 72 * 72 - y * y)) * 0.9;
      var d = "M" + n(-meia) + " " + n(y);
      var passos = 5;
      for (var k = 1; k <= passos; k++) {
        var x = -meia + (2 * meia / passos) * k;
        d += " Q " + n(x - meia / passos) + " " + n(y + entre(r, -9, 9)) + " " + n(x) + " " + n(y + entre(r, -3, 3));
      }
      if (sombra) s += '<path d="' + d + '" transform="translate(.8 1.2)" stroke="#7a4f1a" stroke-opacity=".18" stroke-width="' + larg + '" fill="none" stroke-linecap="round"/>';
      s += '<path d="' + d + '" stroke="' + cor + '" stroke-width="' + larg + '" fill="none" stroke-linecap="round"/>';
    }
    return s;
  }

  /* ---------------- distribuição natural (melhor candidato) ---------------- */
  function distribuir(qtd, raioMax, distMin, rng, ocupados, lado) {
    var pts = [];
    for (var i = 0; i < qtd; i++) {
      var melhor = null, melhorD = -1;
      for (var t = 0; t < 16; t++) {
        var a = rng() * TAU, d = Math.sqrt(rng()) * raioMax;
        var x = Math.cos(a) * d, y = Math.sin(a) * d;
        if (lado === "esq") x = -Math.abs(x) - 2;
        if (lado === "dir") x = Math.abs(x) + 2;
        var dmin = Infinity, k;
        for (k = 0; k < pts.length; k++) dmin = Math.min(dmin, Math.hypot(pts[k][0] - x, pts[k][1] - y));
        for (k = 0; k < ocupados.length; k++) dmin = Math.min(dmin, Math.hypot(ocupados[k][0] - x, ocupados[k][1] - y) * 1.35);
        if (dmin >= distMin) { melhor = [x, y]; break; }
        if (dmin > melhorD) { melhorD = dmin; melhor = [x, y]; }
      }
      pts.push(melhor);
    }
    return pts;
  }

  /* ============================================================
   *  COMPONENTES DE CAMADA
   * ============================================================ */
  function PizzaBase(borda) {
    var r = gerador("massa"), s = "";
    s += '<path d="' + blob(96, 0.012, 26, r) + '" fill="url(#pz-massa)" filter="url(#pz-f-massa)"/>';
    s += '<circle r="96" fill="url(#pz-ruido)" opacity=".7"/>';
    // manchas de forno na borda
    for (var t = 0; t < 14; t++) {
      var ta = r() * TAU, td = entre(r, 86, 93), tr = entre(r, 2, 4.5);
      s += '<circle cx="' + n(Math.cos(ta) * td) + '" cy="' + n(Math.sin(ta) * td) + '" r="' + n(tr) + '" fill="url(#pz-tostado)"/>';
    }
    for (var i = 0; i < 26; i++) {
      var a = r() * TAU, d = entre(r, 84, 93.5);
      s += '<ellipse cx="' + n(Math.cos(a) * d) + '" cy="' + n(Math.sin(a) * d) + '" rx="' + n(entre(r, 1, 3.8)) + '" ry="' + n(entre(r, 0.7, 1.8)) + '" transform="rotate(' + n(a * 57.3 + 90) + ' ' + n(Math.cos(a) * d) + ' ' + n(Math.sin(a) * d) + ')" fill="#5b2f12" opacity="' + n(entre(r, 0.2, 0.55)) + '"/>';
    }
    // farinha
    for (var j = 0; j < 26; j++) {
      var b = r() * TAU, e = entre(r, 86, 94);
      s += '<circle cx="' + n(Math.cos(b) * e) + '" cy="' + n(Math.sin(b) * e) + '" r="' + n(entre(r, 0.4, 0.9)) + '" fill="#fff8ea" opacity=".45"/>';
    }
    for (var x = 0; x < 30; x++) {
      var xa = r() * TAU, xd = entre(r, 85, 94.5);
      s += '<circle cx="' + n(Math.cos(xa) * xd) + '" cy="' + n(Math.sin(xa) * xd) + '" r="' + n(entre(r, 1.2, 3.6)) + '" fill="url(#pz-bolha)" opacity="' + n(entre(r, 0.5, 0.95)) + '"/>';
    }
    s += '<circle r="89.5" fill="none" stroke="url(#pz-luz-borda)" stroke-width="11"/>';
    s += '<path d="M-74 -42 A 86 86 0 0 1 -20 -84" fill="none" stroke="#fff4dc" stroke-width="2.6" stroke-linecap="round" opacity=".35"/>';
    s += '<path d="' + blob(84, 0.01, 22, r) + '" fill="url(#pz-massa-crua)"/>';
    s += '<circle r="83.4" fill="none" stroke="#6a300c" stroke-width="2.6" opacity=".38"/>';
    if (borda && borda.cor) {
      var rb = gerador("borda" + borda.id), traco = [];
      for (var k = 0; k < 18; k++) traco.push(n(entre(rb, 7, 16)), n(entre(rb, 2, 5)));
      s += '<g class="pz-borda-recheio"><circle r="85.5" fill="none" stroke="' + borda.cor + '" stroke-width="5.5" stroke-dasharray="' + traco.join(" ") + '" stroke-linecap="round"/>' +
        '<circle r="86.5" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="' + traco.join(" ") + '" opacity=".35"/></g>';
    }
    return s;
  }

  function PizzaSauce(tipo) {
    var r = gerador("molho" + tipo), s = "", fill = { "molho-tomate": "pz-molho-tomate", "creme-chocolate": "pz-molho-chocolate", "brigadeiro": "pz-molho-brigadeiro" }[tipo];
    if (!fill) return "";
    s += '<path d="' + blob(80.5, 0.025, 20, r) + '" fill="url(#' + fill + ')" filter="url(#pz-f-molho)"/>';
    if (tipo === "molho-tomate") {
      for (var i = 0; i < 22; i++) {
        var a = r() * TAU, d = Math.sqrt(r()) * 76;
        s += '<circle cx="' + n(Math.cos(a) * d) + '" cy="' + n(Math.sin(a) * d) + '" r="' + n(entre(r, 0.4, 0.9)) + '" fill="#6e1a0d" opacity=".45"/>';
      }
    } else {
      s += '<ellipse cx="-22" cy="-26" rx="34" ry="16" transform="rotate(-25 -22 -26)" fill="url(#pz-brilho)" opacity=".5"/>';
      for (var j = 0; j < 9; j++) {
        var b = r() * TAU, e = Math.sqrt(r()) * 70;
        s += '<path d="M' + n(Math.cos(b) * e - 6) + ' ' + n(Math.sin(b) * e) + ' q 6 -3 12 0" stroke="#fff" stroke-opacity=".1" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
      }
    }
    return s;
  }

  function PizzaCheese(tipo, comMolho) {
    if (tipo !== "mussarela") return "";
    var r = gerador("queijo" + (comMolho ? "m" : "s")), s = "";
    s += '<path d="' + blob(79.5, 0.06, 19, r) + '" fill="url(#pz-queijo)" filter="url(#pz-f-queijo)"/>';
    for (var i = 0; i < 11; i++) {
      var a = r() * TAU, ad = Math.sqrt(r()) * 62;
      s += '<circle cx="' + n(Math.cos(a) * ad) + '" cy="' + n(Math.sin(a) * ad) + '" r="' + n(entre(r, 5, 11)) + '" fill="url(#pz-creme)"/>';
    }
    for (var o = 0; o < 16; o++) {
      var oa = r() * TAU, od = Math.sqrt(r()) * 72;
      s += '<circle cx="' + n(Math.cos(oa) * od) + '" cy="' + n(Math.sin(oa) * od) + '" r="' + n(entre(r, 3, 8)) + '" fill="url(#pz-gordura)"/>';
    }
    s += '<circle r="74" fill="url(#pz-ruido)" opacity=".35"/>';
    for (var j = 0; j < 18; j++) {
      var b = r() * TAU, d = Math.sqrt(r()) * 66;
      s += '<ellipse cx="' + n(Math.cos(b) * d) + '" cy="' + n(Math.sin(b) * d) + '" rx="' + n(entre(r, 2, 6.5)) + '" ry="' + n(entre(r, 1.5, 4)) + '" transform="rotate(' + n(r() * 180) + ' ' + n(Math.cos(b) * d) + ' ' + n(Math.sin(b) * d) + ')" fill="#d98f38" opacity="' + n(entre(r, 0.18, 0.42)) + '"/>';
    }
    if (comMolho) {
      for (var k = 0; k < 9; k++) {
        var c = r() * TAU, e = entre(r, 30, 68);
        s += '<path d="' + blob(entre(r, 1.4, 3), 0.35, 5, r, Math.cos(c) * e, Math.sin(c) * e) + '" fill="#c23a20" opacity=".6"/>';
      }
    }
    for (var m = 0; m < 12; m++) {
      var f = r() * TAU, g = Math.sqrt(r()) * 64;
      s += '<circle cx="' + n(Math.cos(f) * g) + '" cy="' + n(Math.sin(f) * g) + '" r="' + n(entre(r, 1.2, 3.2)) + '" fill="#fff5d6" opacity=".55"/>';
    }
    for (var q = 0; q < 80; q++) {
      var qa = r() * TAU, qd = Math.pow(r(), 0.6) * 76, qr = Math.pow(r(), 2) * 3.4 + 0.7;
      s += '<circle cx="' + n(Math.cos(qa) * qd) + '" cy="' + n(Math.sin(qa) * qd) + '" r="' + n(qr) + '" fill="url(#pz-bolha)" opacity="' + n(entre(r, 0.55, 1)) + '"/>';
    }
    for (var g = 0; g < 26; g++) {
      var ga = r() * TAU, gd = Math.sqrt(r()) * 70;
      s += '<circle cx="' + n(Math.cos(ga) * gd) + '" cy="' + n(Math.sin(ga) * gd) + '" r="' + n(entre(r, 0.35, 0.9)) + '" fill="#fffbea" opacity=".8"/>';
    }
    s += '<ellipse cx="-20" cy="-24" rx="30" ry="15" transform="rotate(-25 -20 -24)" fill="url(#pz-brilho)" opacity=".3"/>';
    return s;
  }

  // Ingrediente (peças distribuídas). Retorna { svg, duracao }.
  function PizzaTopping(id, sementeBase, ocupados, lado, atraso, animar) {
    var ing = P.dados.ingredientes[id] || {};
    var chave = ing.visual || id;
    var def = DESENHOS[chave];
    if (!def) return { svg: "", duracao: 0 };
    var rng = gerador(sementeBase + ":" + id + ":" + (lado || ""));
    var classe = "pz-camada pz-camada-" + (ing.camada || "cobertura") + (animar ? " pz-animar" : "");
    var estilo = ' style="--d:' + Math.round(atraso) + 'ms"';

    if (def.modo === "fio") {
      return { svg: '<g class="' + classe + ' pz-modo-fio" data-ingrediente="' + id + '"' + estilo + ">" + def.desenhar(rng) + "</g>", duracao: 420 };
    }
    var qtd = lado ? Math.ceil(def.qtd / 2) + 1 : def.qtd;
    var pts = distribuir(qtd, def.raio, def.dist * (def.modo === "pecas" ? 1.18 : 1), rng, def.grande ? ocupados : [], lado);
    var s = "", passo = def.modo === "pecas" ? Math.min(42, 360 / qtd) : 0;
    pts.forEach(function (p, i) {
      if (def.grande) ocupados.push(p);
      var rot = Math.round(rng() * 360), esc = n(entre(rng, 0.9, 1.1) * (def.modo === "pecas" ? 1.22 : 1.12));
      var corpo = '<g transform="rotate(' + rot + ") scale(" + esc + ')">' + def.desenhar(rng) + "</g>";
      if (def.modo === "pecas") {
        s += '<g transform="translate(' + n(p[0]) + " " + n(p[1]) + ')"><g class="pz-peca" style="--d:' + Math.round(atraso + i * passo) + 'ms">' + corpo + "</g></g>";
      } else {
        s += '<g transform="translate(' + n(p[0]) + " " + n(p[1]) + ')">' + corpo + "</g>";
      }
    });
    var modo = def.modo === "pecas" ? " pz-modo-pecas" : " pz-modo-espalhado";
    return {
      svg: '<g class="' + classe + modo + '" data-ingrediente="' + id + '"' + estilo + ">" + s + "</g>",
      duracao: def.modo === "pecas" ? qtd * passo + 380 : 520
    };
  }

  function PizzaFinalization(id, semente, lado, atraso, animar) {
    return PizzaTopping(id, semente, [], lado, atraso, animar);
  }

  /* ---------------- camadas de um sabor ---------------- */
  function camadasDoSabor(sabor) {
    var ids = [], vistos = {};
    (sabor.visualExtra || []).concat(sabor.ingredientes).forEach(function (id) { if (!vistos[id]) { vistos[id] = 1; ids.push(id); } });
    var c = { molho: [], queijo: [], cobertura: [], finalizacao: [] };
    ids.forEach(function (id) {
      var ing = P.dados.ingredientes[id];
      if (ing) c[ing.camada].push(id);
    });
    return c;
  }

  /* ============================================================
   *  PizzaBuilder
   *  config: { sabores: [id] (1 ou 2 = meio a meio), borda: id }
   *  opcoes: { animar: ["massa","molho","queijo","cobertura","finalizacao"],
   *            ritmo: 1, classe: "" }
   *  Retorna { svg, etapas: [{ id, nome, atraso }], duracao }
   * ============================================================ */
  var contador = 0;
  function montar(config, opcoes) {
    garantirDefs();
    opcoes = opcoes || {};
    var animar = {};
    (opcoes.animar || []).forEach(function (k) { animar[k] = true; });
    var ritmo = opcoes.ritmo || 1;
    var sabores = (config.sabores || []).map(function (id) { return P.saborPorId[id]; }).filter(Boolean);
    var borda = P.bordaPorId[config.borda] || null;
    var uid = "pz" + (++contador);
    var etapas = [], partes = [];
    var t = 0;
    function marca(tempo) { return Math.round(tempo * ritmo); }

    // massa
    partes.push('<g class="pz-camada pz-camada-massa' + (animar.massa ? " pz-animar" : "") + '" style="--d:0ms">' + PizzaBase(borda) + "</g>");
    if (animar.massa) { etapas.push({ id: "massa", nome: "Massa aberta na hora", atraso: 0 }); t += 320; }

    if (!sabores.length) {
      return { svg: embrulhar(partes.join(""), opcoes), etapas: etapas, duracao: marca(t + 200) };
    }

    var metades = sabores.length > 1 ? [{ s: sabores[0], lado: "esq" }, { s: sabores[1], lado: "dir" }] : [{ s: sabores[0], lado: null }];
    metades.forEach(function (m) { m.c = camadasDoSabor(m.s); });
    var listados = {};
    sabores.forEach(function (s) { s.ingredientes.forEach(function (id) { listados[id] = true; }); });
    var jaNarrado = {};
    function narrar(id, atraso) {
      if (listados[id] && !jaNarrado[id]) { jaNarrado[id] = 1; etapas.push({ id: id, nome: P.dados.ingredientes[id].nome, atraso: atraso }); }
    }
    var grupos = metades.map(function () { return []; });

    // molho
    var temMolho = metades.some(function (m) { return m.c.molho.length; });
    if (temMolho) {
      metades.forEach(function (m, i) {
        m.c.molho.forEach(function (id) {
          grupos[i].push('<g class="pz-camada pz-camada-molho' + (animar.molho ? " pz-animar" : "") + '" data-ingrediente="' + id + '" style="--d:' + marca(t) + 'ms">' + PizzaSauce(id) + "</g>");
          if (animar.molho) narrar(id, marca(t));
        });
      });
      if (animar.molho) t += 340;
    }
    // queijo
    var temQueijo = metades.some(function (m) { return m.c.queijo.length; });
    if (temQueijo) {
      metades.forEach(function (m, i) {
        m.c.queijo.forEach(function (id) {
          grupos[i].push('<g class="pz-camada pz-camada-queijo' + (animar.queijo ? " pz-animar" : "") + '" data-ingrediente="' + id + '" style="--d:' + marca(t) + 'ms">' + PizzaCheese(id, m.c.molho.indexOf("molho-tomate") !== -1) + "</g>");
          if (animar.queijo) narrar(id, marca(t));
        });
      });
      if (animar.queijo) t += 360;
    }
    // coberturas: cada ingrediente em sequência (as duas metades juntas)
    var ocupados = metades.map(function () { return []; });
    var maxCob = Math.max.apply(null, metades.map(function (m) { return m.c.cobertura.length; }));
    for (var k = 0; k < maxCob; k++) {
      var dur = 0;
      metades.forEach(function (m, i) {
        var id = m.c.cobertura[k];
        if (!id) return;
        var r = PizzaTopping(id, m.s.id, ocupados[i], m.lado, marca(t), animar.cobertura);
        grupos[i].push(r.svg);
        dur = Math.max(dur, r.duracao);
        if (animar.cobertura) narrar(id, marca(t));
      });
      if (animar.cobertura) t += Math.min(dur, 520) * 0.62 + 90;
    }
    // finalização
    var maxFin = Math.max.apply(null, metades.map(function (m) { return m.c.finalizacao.length; }));
    for (var f = 0; f < maxFin; f++) {
      metades.forEach(function (m, i) {
        var id = m.c.finalizacao[f];
        if (!id) return;
        grupos[i].push(PizzaFinalization(id, m.s.id, m.lado, marca(t), animar.finalizacao).svg);
        if (animar.finalizacao) narrar(id, marca(t));
      });
      if (animar.finalizacao) t += 300;
    }

    if (metades.length > 1) {
      partes.push('<clipPath id="' + uid + 'e"><rect x="-100" y="-100" width="100" height="200"/></clipPath><clipPath id="' + uid + 'd"><rect x="0" y="-100" width="100" height="200"/></clipPath>');
      partes.push('<g clip-path="url(#' + uid + 'e)">' + grupos[0].join("") + "</g>");
      partes.push('<g clip-path="url(#' + uid + 'd)">' + grupos[1].join("") + "</g>");
      partes.push('<line x1="0" y1="-82" x2="0" y2="82" stroke="#5b2f12" stroke-opacity=".28" stroke-width="1.2"/>');
    } else {
      partes.push(grupos[0].join(""));
    }
    // fatias (cortes sutis)
    var cortes = "";
    for (var c = 0; c < 4; c++) {
      var ang = c * Math.PI / 4 + 0.39;
      cortes += '<line x1="' + n(-Math.cos(ang) * 82) + '" y1="' + n(-Math.sin(ang) * 82) + '" x2="' + n(Math.cos(ang) * 82) + '" y2="' + n(Math.sin(ang) * 82) + '"/>';
    }
    partes.push('<circle class="pz-luz" r="96" fill="url(#pz-vinheta)" pointer-events="none"/>');
    partes.push('<g class="pz-cortes" stroke="#4a1f08" stroke-opacity=".26" stroke-width="1.1">' + cortes + "</g>");

    var total = marca(t + 260);
    if (opcoes.narrarPronta !== false && (animar.cobertura || animar.massa)) etapas.push({ id: "pronta", nome: "Pronta!", atraso: total });
    return { svg: embrulhar(partes.join(""), opcoes), etapas: etapas, duracao: total };
  }

  function embrulhar(conteudo, opcoes) {
    return '<svg class="pz ' + (opcoes.classe || "") + '" viewBox="-100 -100 200 200" role="img" aria-label="' + (opcoes.rotulo || "Pizza") + '">' + conteudo + "</svg>";
  }

  /* ============================================================
   *  MINIATURAS (cards, lista de sabores, carrinho)
   *  A pizza é desenhada uma vez, convertida em imagem WebP
   *  (PNG se o navegador não suportar) e reaproveitada.
   *  Assim a página tem poucos elementos e fica leve no celular.
   * ============================================================ */
  var imagens = {}, fila = [], gerando = false;
  var VAZIO = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  function svgIsolado(sabores, borda, px) {
    var svg = montar({ sabores: sabores, borda: borda }, { animar: [] }).svg;
    return svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" ').replace(/(<svg[^>]*>)/, "$1<defs>" + defsConteudo() + "</defs>");
  }
  function processarFila() {
    if (gerando || !fila.length) return;
    gerando = true;
    var item = fila.shift();
    var img = new Image();
    img.onload = function () {
      var url;
      try {
        var c = document.createElement("canvas");
        c.width = c.height = item.px;
        c.getContext("2d").drawImage(img, 0, 0, item.px, item.px);
        url = c.toDataURL("image/webp", 0.86);
      } catch (e) { url = img.src; }
      concluir(item.chave, url);
    };
    img.onerror = function () { concluir(item.chave, VAZIO); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgIsolado(item.sabores, item.borda, item.px));
  }
  function concluir(chave, url) {
    imagens[chave] = url;
    Array.prototype.forEach.call(document.querySelectorAll("img[data-pz]"), function (i) {
      if (i.getAttribute("data-pz") === chave) { i.src = url; i.classList.add("carregada"); }
    });
    gerando = false;
    (window.requestIdleCallback || setTimeout)(processarFila);
  }
  function estatica(sabores, borda, px) {
    sabores = sabores || [];
    px = px || 320;
    var chave = sabores.join("+") + "|" + (borda || "") + "|" + px;
    var nomes = sabores.map(function (id) { return P.saborPorId[id] ? P.saborPorId[id].nome : ""; }).join(" e ");
    var alt = nomes ? "Pizza " + nomes : "Massa de pizza";
    if (!imagens[chave] && !fila.some(function (f) { return f.chave === chave; })) {
      fila.push({ chave: chave, sabores: sabores, borda: borda, px: px });
      setTimeout(processarFila, 0);
    }
    var pronta = imagens[chave];
    return '<img class="pz-img' + (pronta ? " carregada" : "") + '" src="' + (pronta || VAZIO) + '" data-pz="' + chave.replace(/"/g, "") + '" alt="' + alt + '" width="' + px + '" height="' + px + '" decoding="async">';
  }

  // Peça isolada de um ingrediente (ícone da narração / decoração)
  function pecaIsolada(id, semente) {
    garantirDefs();
    var ing = P.dados.ingredientes[id] || {};
    var chave = ing.visual || id, def = DESENHOS[chave], r = gerador("icone" + id + (semente || ""));
    var corpo;
    if (ing.camada === "molho") corpo = '<circle r="9" fill="url(#' + ({ "molho-tomate": "pz-molho-tomate", "creme-chocolate": "pz-molho-chocolate", "brigadeiro": "pz-molho-brigadeiro" }[id]) + ')"/>';
    else if (ing.camada === "queijo") corpo = '<path d="' + blob(9, 0.12, 8, r) + '" fill="url(#pz-queijo)"/><circle cx="-3" cy="-2" r="1.6" fill="#fff5d6" opacity=".7"/><circle cx="3" cy="2" r="1.2" fill="#d98f38" opacity=".5"/>';
    else if (id === "massa") corpo = '<circle r="9.5" fill="url(#pz-massa)"/><circle r="7" fill="url(#pz-massa-crua)"/>';
    else if (!def) corpo = '<circle r="6" fill="#ddd"/>';
    else if (def.modo === "espalhado") {
      corpo = "";
      for (var i = 0; i < 9; i++) { var a = r() * TAU, d = Math.sqrt(r()) * 6.5; corpo += '<g transform="translate(' + n(Math.cos(a) * d) + " " + n(Math.sin(a) * d) + ') scale(1.5)">' + def.desenhar(r) + "</g>"; }
    } else if (def.modo === "fio") corpo = '<path d="M-8 2 Q -4 -6 0 0 T 8 -2" stroke="' + (id === "azeite" ? "#e2b23a" : "#f5e6c4") + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    else corpo = '<g transform="scale(.95)">' + def.desenhar(r) + "</g>";
    return '<svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">' + corpo + "</svg>";
  }

  /* ---------------- bebidas (ilustração) ---------------- */
  function bebida(v) {
    var c = v.cor;
    if (v.tipo === "lata") {
      return '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="92" rx="22" ry="4" fill="#000" opacity=".12"/><rect x="31" y="14" width="38" height="76" rx="8" fill="' + c + '"/>' +
        '<rect x="34" y="9" width="32" height="8" rx="3" fill="#cfd4d8"/><rect x="31" y="40" width="38" height="20" fill="#fff" opacity=".92"/>' +
        '<rect x="37" y="18" width="5" height="66" rx="2.5" fill="#fff" opacity=".22"/></svg>';
    }
    if (v.tipo === "copo") {
      return '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="92" rx="20" ry="4" fill="#000" opacity=".12"/><path d="M28 16 H72 L66 90 H34 Z" fill="#fff" opacity=".75" stroke="#e7d8c6" stroke-width="2"/>' +
        '<path d="M31 32 H69 L65.5 88 H34.5 Z" fill="' + c + '"/><rect x="56" y="4" width="4" height="40" rx="2" fill="#3c7a3b" transform="rotate(14 58 24)"/>' +
        '<circle cx="44" cy="50" r="3" fill="#fff" opacity=".5"/><circle cx="54" cy="64" r="2" fill="#fff" opacity=".5"/></svg>';
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="96" rx="18" ry="3.5" fill="#000" opacity=".12"/><path d="M43 6 H57 V18 C57 24 66 28 66 40 V88 C66 92 63 95 59 95 H41 C37 95 34 92 34 88 V40 C34 28 43 24 43 18 Z" fill="' + c + '"/>' +
      '<rect x="42" y="3" width="16" height="7" rx="2" fill="#2a2a2a"/><rect x="34" y="50" width="32" height="20" fill="#fff" opacity=".92"/>' +
      '<rect x="38" y="30" width="4" height="58" rx="2" fill="#fff" opacity=".22"/></svg>';
  }

  // Farinha espalhada na mesa (decoração)
  function farinha(semente, qtd) {
    var r = gerador("farinha" + semente), s = "";
    for (var i = 0; i < (qtd || 220); i++) {
      var x = entre(r, 0, 400), y = entre(r, 0, 400), rr = Math.pow(r(), 3) * 2.6 + 0.3;
      s += '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(rr) + '" fill="#fff8ee" opacity="' + n(entre(r, 0.08, 0.5)) + '"/>';
    }
    for (var k = 0; k < 5; k++) {
      s += '<ellipse cx="' + n(entre(r, 20, 380)) + '" cy="' + n(entre(r, 20, 380)) + '" rx="' + n(entre(r, 30, 70)) + '" ry="' + n(entre(r, 12, 30)) + '" transform="rotate(' + n(r() * 180) + ' 200 200)" fill="#fff8ee" opacity=".05"/>';
    }
    return '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + s + "</svg>";
  }

  P.visual = {
    farinha: farinha,
    montar: montar,
    estatica: estatica,
    peca: pecaIsolada,
    bebida: bebida,
    camadasDoSabor: camadasDoSabor,
    desenhos: DESENHOS,
    garantirDefs: garantirDefs
  };
})(window.Pizzaria);
