/*
 * PÁGINA INICIAL: hero publicitário, letreiro, vitrines editoriais
 * do cardápio, combos/bebidas, informações e barra do carrinho.
 */
(function (P) {
  "use strict";
  var D = P.dados, L = D.loja, u = P.util, $ = u.$;

  /* ---------------- topo e status ---------------- */
  function status() {
    var s = P.horario.situacao(), el = $("#status");
    var curto = s.aberto ? "Aberto" : "Fechado";
    el.innerHTML = '<span class="st-curto">' + curto + '</span><span class="st-longo"> · ' + u.esc(s.texto.replace(/^Aberto · /, "")) + "</span>";
    el.className = "status " + (s.aberto ? "aberto" : "fechado");
  }

  /* ---------------- hero ---------------- */
  function hero() {
    var H = L.hero;
    $("#heroTitulo").innerHTML = '<span class="fino">' + u.esc(H.topo) + '</span><span class="pincel">' + u.esc(H.pincel) + '</span><span class="fino">' + u.esc(H.base) + "</span>";
    $("#heroSub").textContent = H.texto;
    $("#heroFone").textContent = L.whatsappExibicao;
    $("#heroFone").href = "https://wa.me/" + L.whatsapp;
    $("#heroEndereco").textContent = L.endereco + " · " + L.cidade.replace(" – ", "-");

    $("#heroFarinha").innerHTML = P.visual.farinha("hero", 320);
    // ingredientes e grãos de pimenta espalhados na pedra
    var deco = [
      ["manjericao", 9, 14, -30, 1.25], ["manjericao", 93, 50, 40, 1], ["tomate", 88, 8, 10, 0.95],
      ["manjericao", 20, 93, 70, 0.9], ["tomate", 74, 94, -20, 0.8]
    ];
    var pimentas = [[4, 30], [7, 36], [3, 58], [96, 22], [92, 27], [95, 80], [56, 4], [61, 6], [30, 97], [86, 70], [12, 66], [48, 96]];
    $("#heroDeco").innerHTML = deco.map(function (d, i) {
      return '<span class="deco" style="left:' + d[1] + "%;top:" + d[2] + "%;--r:" + d[3] + "deg;--s:" + d[4] + ";--i:" + i + '">' + P.visual.peca(d[0], i) + "</span>";
    }).join("") + pimentas.map(function (p, i) {
      return '<span class="pimenta' + (i % 3 === 0 ? " vermelha" : "") + '" style="left:' + p[0] + "%;top:" + p[1] + '%"></span>';
    }).join("");

    var alvo = $("#heroPizza"), giro = $(".hero .pz-giro"), mesa = $(".hero-mesa");
    function desenharHero() {
      var r = P.visual.montar({ sabores: ["especial-carneiros"], borda: "sem" }, {
        animar: u.movimentoReduzido() ? [] : ["massa", "molho", "queijo", "cobertura", "finalizacao"], ritmo: 0.85, classe: "pz-hero", rotulo: "Pizza Especial Carneiros"
      });
      alvo.innerHTML = fatiar(r.svg);
      setTimeout(function () { mesa.classList.add("pronta"); giro.classList.add("girando"); }, r.duracao);
    }
    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (ent) { if (ent[0].isIntersecting) { desenharHero(); obs.disconnect(); } });
      obs.observe(mesa);
      new IntersectionObserver(function (ent) { giro.classList.toggle("pausado", !ent[0].isIntersecting); }).observe(mesa);
    } else desenharHero();
    $("#heroMontar").addEventListener("click", function () { P.montador.abrir(); });

    // letreiro
    var palavras = ["Tradicionais", "Especiais", "Doces", "Monte a sua", "Peça pelo WhatsApp", "Araguaína – TO"];
    var faixa = palavras.map(function (p) { return "<span>" + u.esc(p) + '</span><i aria-hidden="true">✶</i>'; }).join("");
    $("#letreiro").innerHTML = '<div class="letreiro-grupo">' + faixa + '</div><div class="letreiro-grupo">' + faixa + "</div>";
  }

  // Duplica a pizza: uma cópia sem a fatia e a fatia deslocada para fora
  function fatiar(svg) {
    var abre = svg.indexOf(">") + 1, fecha = svg.lastIndexOf("</svg>");
    var cabeca = svg.slice(0, abre), miolo = svg.slice(abre, fecha);
    var R = 120, fatias = [[-104, -64, 12], [-26, 14, 10]];
    var p = function (a) { return (Math.cos(a) * R).toFixed(1) + " " + (Math.sin(a) * R).toFixed(1); };
    var caminhos = fatias.map(function (f) {
      var a1 = f[0] * Math.PI / 180, a2 = f[1] * Math.PI / 180;
      return "M0 0 L" + p(a1) + " A" + R + " " + R + " 0 0 1 " + p(a2) + "Z";
    });
    var h = cabeca + '<defs><clipPath id="hzResto"><path clip-rule="evenodd" d="M-130 -130H130V130H-130Z ' + caminhos.join(" ") + '"/></clipPath>' +
      caminhos.map(function (c, i) { return '<clipPath id="hzFatia' + i + '"><path d="' + c + '"/></clipPath>'; }).join("") + "</defs>" +
      '<g clip-path="url(#hzResto)">' + miolo + "</g>";
    fatias.forEach(function (f, i) {
      var meio = (f[0] + f[1]) / 2 * Math.PI / 180;
      h += '<g class="hz-fatia" transform="translate(' + (Math.cos(meio) * f[2]).toFixed(1) + " " + (Math.sin(meio) * f[2]).toFixed(1) + ')"><g clip-path="url(#hzFatia' + i + ')">' + miolo + "</g></g>";
    });
    return h + "</svg>";
  }

  /* ---------------- vitrines do cardápio ---------------- */
  var estado = {};
  function imagemSabor(id, grande) {
    var foto = D.loja.fotos && D.loja.fotos[id];
    if (foto) return '<img class="pz-img foto carregada" src="' + u.esc(foto) + '" alt="Pizza ' + u.esc(P.saborPorId[id].nome) + '" loading="lazy" decoding="async">';
    return P.visual.estatica([id], "sem", grande ? 720 : 320);
  }
  function precoCurto(v) { return u.brl(v).replace(",00", ""); }

  function vitrines() {
    var nav = "", html = "";
    D.categorias.forEach(function (c, ci) {
      var lista = D.sabores.filter(function (s) { return s.categoria === c.id; });
      estado[c.id] = lista[0].id;
      nav += '<a class="categoria-chip" href="#cat-' + c.id + '"><span class="chip-num">0' + (ci + 1) + "</span>" + u.esc(c.nome) + "</a>";
      html += '<section class="vitrine vitrine-' + c.id + (ci % 2 ? " invertida" : "") + '" id="cat-' + c.id + '" aria-labelledby="vt-' + c.id + '">' +
        '<div class="vitrine-grade">' +
        '<div class="vitrine-palco">' +
        '<div class="mesa-farinha" aria-hidden="true">' + P.visual.farinha("v" + ci, 160) + "</div>" +
        '<span class="vitrine-indice" aria-hidden="true">0' + (ci + 1) + "</span>" +
        '<div class="vitrine-pizza" data-vitrine-img="' + c.id + '"><div class="vitrine-camada ativa"></div></div>' +
        "</div>" +
        '<div class="vitrine-texto">' +
        '<div class="linha-pontos" aria-hidden="true"><i></i><i></i></div>' +
        '<p class="vitrine-cat"><span class="fino">' + u.esc(c.nome) + "</span><span>" + lista.length + " sabores · " + u.esc(c.descricao) + "</span></p>" +
        '<h3 class="vitrine-nome" id="vt-' + c.id + '" aria-live="polite"></h3>' +
        '<div class="vitrine-selos" data-vitrine-selos="' + c.id + '"></div>' +
        '<p class="vitrine-desc" data-vitrine-desc="' + c.id + '"></p>' +
        '<ul class="vitrine-precos" aria-label="Preços por tamanho">' + D.tamanhos.map(function (t) {
          return "<li><span>" + t.nome + "</span><b>" + precoCurto(c.precos[t.id]) + "</b><small>" + t.fatias + " fatias</small></li>";
        }).join("") + "</ul>" +
        '<button type="button" class="btn btn-primario btn-grande vitrine-cta" data-montar="">Montar esta pizza<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M13.2 5.3 19.9 12l-6.7 6.7-1.4-1.4 4.3-4.3H4v-2h12.1l-4.3-4.3z"/></svg></button>' +
        '<ol class="vitrine-sabores" aria-label="Sabores ' + u.esc(c.nome) + '">' + lista.map(function (s, i) {
          return '<li><button type="button" class="sabor-linha" data-vitrine="' + c.id + '" data-sabor-vitrine="' + s.id + '" aria-pressed="false">' +
            '<span class="sabor-num">' + (i < 9 ? "0" : "") + (i + 1) + '</span><span class="sabor-nome">' + u.esc(s.nome) + "</span>" +
            '<span class="sabor-seta" aria-hidden="true">→</span></button></li>';
        }).join("") + "</ol>" +
        "</div></div></section>";
    });
    $("#categorias").innerHTML = nav;
    if (window.matchMedia("(min-width: 900px)").matches) $("#aberturaPizza").innerHTML = P.visual.estatica(["marguerita"], "sem", 720);
    $("#vitrines").innerHTML = html;

    // texto inicial; imagem só quando a vitrine se aproxima da tela
    D.categorias.forEach(function (c) { mostrarSabor(c.id, estado[c.id], false); });
    var palcos = u.$$("[data-vitrine-img]");
    function carregar(el) { el.querySelector(".vitrine-camada").innerHTML = imagemSabor(estado[el.dataset.vitrineImg], true); el.dataset.carregado = "1"; }
    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (ent) {
        ent.forEach(function (e) { if (e.isIntersecting) { carregar(e.target); obs.unobserve(e.target); } });
      }, { rootMargin: "300px 0px" });
      palcos.forEach(function (p) { obs.observe(p); });
    } else palcos.forEach(carregar);

    $("#vitrines").addEventListener("click", function (e) {
      var t = e.target.closest("[data-sabor-vitrine]");
      if (t) { mostrarSabor(t.dataset.vitrine, t.dataset.saborVitrine, true); return; }
      t = e.target.closest("[data-montar]");
      if (t && t.dataset.montar) P.montador.abrir({ sabor: t.dataset.montar });
      t = e.target.closest(".vitrine-pizza");
      if (t) P.montador.abrir({ sabor: estado[t.dataset.vitrineImg] });
    });
    $("#categorias").addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a) return;
      e.preventDefault();
      var alvo = document.querySelector(a.getAttribute("href"));
      if (alvo) alvo.scrollIntoView({ behavior: u.movimentoReduzido() ? "auto" : "smooth", block: "start" });
    });
  }

  function mostrarSabor(cat, id, animar) {
    var s = P.saborPorId[id];
    estado[cat] = id;
    var sec = document.getElementById("cat-" + cat);
    var nome = sec.querySelector(".vitrine-nome");
    nome.textContent = s.nome;
    nome.classList.remove("trocou"); void nome.offsetWidth; if (animar) nome.classList.add("trocou");
    sec.querySelector("[data-vitrine-desc]").textContent = s.descricao;
    sec.querySelector("[data-vitrine-selos]").innerHTML = (s.selos || []).map(function (x) { return '<span class="selo">' + u.esc(x) + "</span>"; }).join("");
    var cta = sec.querySelector(".vitrine-cta");
    cta.dataset.montar = id;
    cta.setAttribute("aria-label", "Montar esta pizza: " + s.nome);
    u.$$("[data-sabor-vitrine]", sec).forEach(function (b) {
      var a = b.dataset.saborVitrine === id;
      b.classList.toggle("ativo", a);
      b.setAttribute("aria-pressed", a);
    });
    var palco = sec.querySelector("[data-vitrine-img]");
    if (!animar || !palco.dataset.carregado) return;
    var antiga = palco.querySelector(".vitrine-camada.ativa");
    var nova = document.createElement("div");
    nova.className = "vitrine-camada entrando";
    nova.innerHTML = imagemSabor(id, true);
    palco.appendChild(nova);
    requestAnimationFrame(function () { requestAnimationFrame(function () { nova.className = "vitrine-camada ativa"; }); });
    if (antiga) { antiga.className = "vitrine-camada saindo"; setTimeout(function () { antiga.remove(); }, 600); }
  }

  /* ---------------- combos e bebidas ---------------- */
  function extras() {
    var h = D.combos.map(function (c) {
      return '<button type="button" class="card-extra extra-destaque" data-extra="combo:' + c.id + '">' +
        '<span class="extra-visual extra-combo"><span class="extra-pz">' + P.visual.estatica([c.destaque]) + '</span><span class="extra-bebida">' + P.visual.bebida({ tipo: "garrafa", cor: c.bebida }) + "</span></span>" +
        '<span class="extra-texto"><b>' + u.esc(c.nome) + "</b><small>" + u.esc(c.desc) + '</small><span class="extra-preco">' + u.brl(c.preco) + (c.de ? " <s>" + u.brl(c.de) + "</s>" : "") + "</span></span>" +
        '<span class="extra-mais" aria-hidden="true">+</span></button>';
    }).join("") + D.bebidas.map(function (b) {
      return '<button type="button" class="card-extra" data-extra="bebida:' + b.id + '">' +
        '<span class="extra-visual">' + P.visual.bebida(b.visual) + "</span>" +
        '<span class="extra-texto"><b>' + u.esc(b.nome) + "</b><small>" + u.esc(b.desc) + '</small><span class="extra-preco">' + u.brl(b.preco) + "</span></span>" +
        '<span class="extra-mais" aria-hidden="true">+</span></button>';
    }).join("");
    $("#listaExtras").innerHTML = h;
    $("#listaExtras").addEventListener("click", function (e) {
      var b = e.target.closest("[data-extra]");
      if (b) abrirExtra(b.dataset.extra.split(":")[0], b.dataset.extra.split(":")[1]);
    });
  }

  var ex = null;
  function abrirExtra(tipo, id) {
    var item = tipo === "combo" ? P.comboPorId[id] : P.bebidaPorId[id];
    ex = { tipo: tipo, id: id, qtd: 1, opcao: item.opcoes ? item.opcoes[0] : null, sabores: [], borda: "sem", obs: "" };
    var trad = D.sabores.filter(function (s) { return s.categoria === "tradicionais"; });
    if (tipo === "combo") for (var i = 0; i < item.pizzas; i++) ex.sabores.push(trad[i % trad.length].id);
    var h = '<header class="folha-topo"><div class="folha-visual">' + (tipo === "combo" ? P.visual.estatica([item.destaque]) : P.visual.bebida(item.visual)) + "</div>" +
      '<div><h2 id="folhaTitulo">' + u.esc(item.nome) + "</h2><p>" + u.esc(item.desc) + '</p></div><button class="icone-btn" type="button" data-fechar aria-label="Fechar"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="m6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z"/></svg></button></header><div class="folha-corpo">';
    if (tipo === "combo") {
      ex.sabores.forEach(function (sid, k) {
        h += '<label class="campo"><span>Sabor' + (item.pizzas > 1 ? " da pizza " + (k + 1) : "") + " <small>tradicionais</small></span><select data-sabor-combo=\"" + k + '">' +
          trad.map(function (s) { return '<option value="' + s.id + '"' + (s.id === sid ? " selected" : "") + ">" + u.esc(s.nome) + "</option>"; }).join("") + "</select></label>";
      });
      h += '<div class="sub-cabeca"><h4>Borda recheada</h4><small>' + (item.pizzas > 1 ? "por pizza" : "opcional") + '</small></div><div class="pagamentos" role="radiogroup" aria-label="Borda">' +
        D.bordas.map(function (b) { return '<button type="button" role="radio" class="opcao-chip' + (b.id === "sem" ? " selecionado" : "") + '" aria-checked="' + (b.id === "sem") + '" data-borda-extra="' + b.id + '">' + u.esc(b.nome) + (b.preco ? " +" + u.brl(b.preco).replace(",00", "") : "") + "</button>"; }).join("") + "</div>";
      h += '<label class="campo"><span>Observação <small>opcional</small></span><textarea data-obs-extra maxlength="140" rows="2" placeholder="Ex.: bem assada"></textarea></label>';
    }
    if (item.opcoes) {
      h += '<div class="sub-cabeca"><h4>Escolha</h4></div><div class="pagamentos" role="radiogroup" aria-label="Opção">' + item.opcoes.map(function (o, k) {
        return '<button type="button" role="radio" class="opcao-chip' + (k === 0 ? " selecionado" : "") + '" aria-checked="' + (k === 0) + '" data-opcao="' + u.esc(o) + '">' + u.esc(o) + "</button>";
      }).join("") + "</div>";
    }
    h += '</div><footer class="folha-pe"><div class="stepper" role="group" aria-label="Quantidade"><button type="button" data-qtd-extra="-1" aria-label="Diminuir" disabled>−</button><output id="exQtd">1</output><button type="button" data-qtd-extra="1" aria-label="Aumentar">+</button></div>' +
      '<button type="button" class="btn btn-primario btn-grande" id="exAdicionar">Adicionar <span id="exPreco"></span></button></footer>';
    var folha = $("#folhaExtra");
    $("#folhaConteudo").innerHTML = h;
    precoExtra();
    P.janelas.abrir(folha);
    setTimeout(function () { var f = folha.querySelector(".icone-btn"); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function precoExtra() { $("#exPreco").textContent = "· " + u.brl(P.precos.unitario(ex) * ex.qtd); }
  function ligarExtra() {
    var folha = $("#folhaExtra");
    folha.addEventListener("click", function (e) {
      var t;
      if (e.target.closest("[data-fechar]")) { P.janelas.fechar(); return; }
      if ((t = e.target.closest("[data-opcao]"))) { ex.opcao = t.dataset.opcao; marcar(t, "[data-opcao]"); return; }
      if ((t = e.target.closest("[data-borda-extra]"))) { ex.borda = t.dataset.bordaExtra; marcar(t, "[data-borda-extra]"); precoExtra(); return; }
      if ((t = e.target.closest("[data-qtd-extra]"))) {
        ex.qtd = Math.max(1, Math.min(20, ex.qtd + +t.dataset.qtdExtra));
        $("#exQtd").textContent = ex.qtd;
        u.$$("[data-qtd-extra]", folha).forEach(function (b) { b.disabled = (+b.dataset.qtdExtra < 0 && ex.qtd <= 1) || (+b.dataset.qtdExtra > 0 && ex.qtd >= 20); });
        precoExtra(); return;
      }
      if (e.target.closest("#exAdicionar")) {
        var item = { tipo: ex.tipo, id: ex.id, qtd: ex.qtd };
        if (ex.tipo === "combo") { item.sabores = ex.sabores.slice(); item.borda = ex.borda; item.obs = ex.obs.trim(); }
        if (ex.opcao) item.opcao = ex.opcao;
        P.carrinho.adicionar(item);
        P.janelas.fechar();
        P.aviso(P.descrever(item).titulo + " no pedido", { rotulo: "Ver pedido", executar: function () { P.carrinhoUI.abrir(); } });
      }
    });
    folha.addEventListener("change", function (e) { if (e.target.dataset.saborCombo != null) ex.sabores[+e.target.dataset.saborCombo] = e.target.value; });
    folha.addEventListener("input", function (e) { if (e.target.hasAttribute("data-obs-extra")) ex.obs = e.target.value; });
  }
  function marcar(t, sel) {
    u.$$(sel, t.parentNode).forEach(function (b) { var s = b === t; b.classList.toggle("selecionado", s); b.setAttribute("aria-checked", s); });
  }

  /* ---------------- informações ---------------- */
  function info() {
    var hoje = P.horario.agora().dia;
    $("#sobre").textContent = L.sobre;
    $("#endereco").innerHTML = u.esc(L.endereco) + "<br>" + u.esc(L.cidade);
    $("#linkMapa").href = L.mapa;
    $("#promocoes").innerHTML = L.promocoes.map(function (p) {
      var eHoje = p.dia === P.DIAS[hoje];
      return '<li class="' + (eHoje ? "hoje" : "") + '"><b>' + u.esc(p.dia) + "</b>" + (eHoje ? '<span class="hoje-tag">hoje</span>' : "") + "<p>" + u.esc(p.texto) + "</p></li>";
    }).join("");
    var linhas = "";
    for (var i = 1; i <= 7; i++) {
      var d = i % 7, h = L.horarios[d];
      linhas += '<tr class="' + (d === hoje ? "hoje" : "") + '"><td>' + P.DIAS[d] + "</td><td>" + (h ? h[0] + " – " + h[1] : '<span class="apagado">Fechado</span>') + "</td></tr>";
    }
    $("#horarios").innerHTML = linhas;
    $("#bairros").innerHTML = L.bairros.map(function (b) { return "<tr><td>" + u.esc(b.nome) + "</td><td>" + (b.taxa === null ? "a combinar" : u.brl(b.taxa)) + "</td></tr>"; }).join("");
    var cont = '<li><a href="https://wa.me/' + L.whatsapp + '" target="_blank" rel="noopener"><span><small>WhatsApp</small>' + u.esc(L.whatsappExibicao) + '</span><span class="acao">Conversar</span></a></li>';
    L.telefones.forEach(function (t) { cont += '<li><a href="tel:' + t.link + '"><span><small>' + u.esc(t.rotulo) + "</small>" + u.esc(t.numero) + '</span><span class="acao">Ligar</span></a></li>'; });
    if (L.facebook) cont += '<li><a href="' + L.facebook + '" target="_blank" rel="noopener"><span><small>Facebook</small>/carneirospizzaria</span><span class="acao">Visitar</span></a></li>';
    $("#contatos").innerHTML = cont;
    $("#pagamentos").innerHTML = L.pagamentos.map(function (p) { return "<li>" + u.esc(p) + "</li>"; }).join("") +
      "<li>Pedido mínimo de " + u.brl(L.pedidoMinimo) + "</li>";
    $("#rodapeNome").textContent = L.nome;
    $("#rodapeCidade").textContent = L.cidade;
    $("#rodapeEndereco").textContent = L.endereco;
    $("#rodapeFone").innerHTML = '<a href="https://wa.me/' + L.whatsapp + '" target="_blank" rel="noopener">' + u.esc(L.whatsappExibicao) + "</a>";
    var hh = L.horarios[hoje];
    $("#rodapeHoje").textContent = hh ? hh[0] + " às " + hh[1] : "Fechado";
  }

  /* ---------------- contadores do carrinho ---------------- */
  var ultimaQtd = null;
  function contadores() {
    var q = P.carrinho.quantidade(), total = P.carrinho.subtotal();
    ["#contadorTopo", "#contadorBarra"].forEach(function (s) {
      var c = $(s);
      c.textContent = q;
      if (ultimaQtd !== null && q > ultimaQtd) { c.classList.remove("pulsar"); void c.offsetWidth; c.classList.add("pulsar"); }
    });
    $("#contadorTopo").classList.toggle("vazio", q === 0);
    $("#btnCarrinhoTopo").setAttribute("aria-label", "Abrir pedido, " + q + (q === 1 ? " item" : " itens"));
    $("#barraCarrinho").hidden = q === 0;
    u.animarValor($("#totalBarra"), total);
    ultimaQtd = q;
    if (P.janelas.atual() === $("#gavetaCarrinho")) P.carrinhoUI.render();
  }

  /* ---------------- início ---------------- */
  function iniciar() {
    P.visual.garantirDefs();
    if (D.demonstracao) $("#faixaDemo").hidden = false;
    $("#marcaNome").textContent = L.marca;
    status();
    setInterval(status, 60000);
    hero();
    vitrines();
    extras();
    ligarExtra();
    info();
    P.montador.iniciar();
    P.carrinhoUI.iniciar();
    P.carrinho.aoMudar(contadores);
    contadores();
    $("#btnCarrinhoTopo").addEventListener("click", function () { P.carrinhoUI.abrir(); });
    $("#barraCarrinho").addEventListener("click", function () { P.carrinhoUI.abrir(); });
    var topo = $("#topo");
    window.addEventListener("scroll", function () { topo.classList.toggle("rolado", window.scrollY > 8); }, { passive: true });
  }
  iniciar();
})(window.Pizzaria);
