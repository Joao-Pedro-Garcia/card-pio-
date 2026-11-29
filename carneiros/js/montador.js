/*
 * MONTADOR DE PIZZA
 * Fluxo: Sabor → Tamanho → Montagem (confere) → Carrinho
 * A pizza no palco é redesenhada pelo sistema de camadas
 * (js/pizza/visual.js) a cada escolha, com animação.
 */
(function (P) {
  "use strict";
  var D = P.dados, u = P.util, $ = u.$;

  var el = {};
  var m = null;              // estado da montagem
  var timers = [];
  var ultimaConfig = null;   // última pizza desenhada (para decidir o que animar)

  function estadoNovo() {
    return { etapa: 1, sabor: null, sabor2: null, meio: false, metade: 1, tamanho: D.tamanhoPadrao,
             borda: "sem", qtd: 1, obs: "", editando: null, aba: D.categorias[0].id, montou: false };
  }

  /* ---------------- abrir / fechar ---------------- */
  function abrir(opcoes) {
    opcoes = opcoes || {};
    m = estadoNovo();
    var origem = opcoes.item;
    if (origem) {
      m.sabor = origem.sabor; m.sabor2 = origem.sabor2 || null; m.meio = !!origem.sabor2;
      m.tamanho = origem.tamanho; m.borda = origem.borda || "sem"; m.qtd = origem.qtd; m.obs = origem.obs || "";
      m.editando = origem.uid; m.etapa = 3;
    } else if (opcoes.sabor) {
      m.sabor = opcoes.sabor; m.etapa = 2;
    }
    if (m.sabor) m.aba = P.saborPorId[m.sabor].categoria;
    ultimaConfig = null;
    el.raiz.classList.remove("concluido");
    P.janelas.abrir(el.raiz, aoFechar);
    renderTudo();
    // desenha a pizza: com sabor = montagem completa; sem sabor = só a massa
    if (m.etapa === 3) montagemCompleta();
    else desenhar(m.sabor ? ["massa", "molho", "queijo", "cobertura", "finalizacao"] : ["massa"], 1);
    setTimeout(function () { el.voltar.focus({ preventScroll: true }); }, 60);
  }
  function aoFechar() { limparTimers(); }
  function limparTimers() { timers.forEach(clearTimeout); timers = []; }

  /* ---------------- helpers de estado ---------------- */
  function sabores() { return [m.sabor, m.meio ? m.sabor2 : null].filter(Boolean); }
  function prontoParaTamanho() { return !!m.sabor && (!m.meio || !!m.sabor2); }
  function itemAtual() {
    return { tipo: "pizza", sabor: m.sabor, sabor2: m.meio ? m.sabor2 : null, tamanho: m.tamanho, borda: m.borda, qtd: m.qtd, obs: m.obs.trim() };
  }
  function precoTamanho(tam) {
    var item = itemAtual(); item.tamanho = tam; item.borda = "sem";
    return P.precos.pizza(item);
  }

  /* ---------------- desenho da pizza no palco ---------------- */
  function desenhar(camadas, ritmo) {
    limparTimers();
    var cfg = { sabores: sabores(), borda: m.borda };
    var nomes = cfg.sabores.map(function (id) { return P.saborPorId[id].nome; }).join(" e ");
    var r = P.visual.montar(cfg, { animar: u.movimentoReduzido() ? [] : camadas, ritmo: ritmo, classe: "pz-palco", rotulo: nomes ? "Pizza " + nomes : "Massa de pizza aberta" });
    var antigo = el.pizza.querySelector("svg");
    var trocarBase = camadas.indexOf("molho") !== -1 || camadas.indexOf("massa") !== -1;
    el.palco.classList.remove("pronta");
    el.palco.classList.toggle("montando", camadas.length > 0);
    function aplicar() { el.pizza.innerHTML = r.svg; }
    if (antigo && camadas.length && !u.movimentoReduzido()) {
      antigo.classList.add(trocarBase ? "pz-saindo-tudo" : "pz-saindo");
      timers.push(setTimeout(aplicar, 170));
    } else aplicar();
    narrar(camadas.length ? r.etapas : [], camadas.length > 0);
    timers.push(setTimeout(function () {
      el.palco.classList.remove("montando");
      if (cfg.sabores.length) el.palco.classList.add("pronta");
      if (m && m.etapa === 3) concluirMontagem();
    }, (antigo && camadas.length ? 170 : 0) + (camadas.length ? r.duracao : 0)));
    ultimaConfig = { sabores: cfg.sabores.slice(), borda: m.borda };
  }

  // decide quais camadas animar quando o sabor muda
  function camadasParaTroca(novos) {
    if (!ultimaConfig || !ultimaConfig.sabores.length) return ["molho", "queijo", "cobertura", "finalizacao"];
    var base = function (ids) {
      return ids.map(function (id) { var c = P.visual.camadasDoSabor(P.saborPorId[id]); return c.molho.join() + "/" + c.queijo.join(); }).join("|");
    };
    return base(ultimaConfig.sabores) === base(novos) && ultimaConfig.sabores.length === novos.length
      ? ["cobertura", "finalizacao"] : ["molho", "queijo", "cobertura", "finalizacao"];
  }

  function montagemCompleta() {
    m.montou = false;
    renderPainel();
    desenhar(["massa", "molho", "queijo", "cobertura", "finalizacao"], 1.12);
  }
  function concluirMontagem() {
    m.montou = true;
    var t = $("#mTituloMontagem");
    if (t) { t.textContent = "Pronta! Confira sua pizza"; t.classList.add("ok"); }
    var p = $("#mSubMontagem");
    if (p) p.textContent = "Confira, escolha a quantidade e adicione ao carrinho.";
  }

  function narrar(etapas, animar) {
    if (!etapas.length) {
      // sem animação: lista estática dos ingredientes do sabor
      var ids = [];
      sabores().forEach(function (id) { P.saborPorId[id].ingredientes.forEach(function (x) { if (ids.indexOf(x) === -1) ids.push(x); }); });
      etapas = ids.map(function (id) { return { id: id, nome: D.ingredientes[id].nome, atraso: 0 }; });
    }
    el.narracao.classList.toggle("animar", !!animar);
    el.narracao.innerHTML = etapas.map(function (e) {
      var icone = e.id === "pronta" ? '<span class="nar-fogo" aria-hidden="true"></span>' : P.visual.peca(e.id);
      return '<li class="' + (e.id === "pronta" ? "nar-pronta" : "") + '" style="--d:' + e.atraso + 'ms"><span class="nar-icone">' + icone + "</span>" + u.esc(e.nome) +
        '<svg class="nar-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></li>';
    }).join("");
    el.narracao.scrollLeft = 0;
  }

  /* ---------------- render geral ---------------- */
  function renderTudo() {
    renderProgresso();
    renderPainel();
    renderLegenda();
    renderAcao();
    aplicarEscala();
  }

  function renderProgresso() {
    u.$$("li", el.progresso).forEach(function (li) {
      var n = +li.dataset.etapa;
      li.classList.toggle("feito", n < m.etapa);
      li.classList.toggle("atual", n === m.etapa);
      if (n === m.etapa) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    el.voltar.setAttribute("aria-label", m.etapa > 1 && !m.editando ? "Voltar para a etapa anterior" : "Fechar montador");
  }

  function aplicarEscala() {
    var t = P.tamanhoPorId[m.tamanho];
    el.escala.style.setProperty("--escala", m.etapa >= 2 ? t.escala : 0.93);
    el.seloTam.hidden = m.etapa < 2;
    el.seloTam.textContent = t.cm + " cm";
  }

  function renderLegenda() {
    var s = sabores();
    if (!s.length) {
      el.nome.textContent = "Escolha um sabor";
      el.detalhe.textContent = "A massa já está aberta esperando";
      return;
    }
    el.nome.textContent = s.map(function (id) { return P.saborPorId[id].nome; }).join(" + ");
    var t = P.tamanhoPorId[m.tamanho], b = P.bordaPorId[m.borda];
    if (m.meio && !m.sabor2) el.detalhe.textContent = "Agora escolha o sabor da outra metade";
    else if (m.etapa === 1) el.detalhe.textContent = P.categoriaPorId[P.saborPorId[m.sabor].categoria].nome + (m.meio ? " · meio a meio" : "");
    else el.detalhe.textContent = t.nome + " · " + t.fatias + " fatias" + (b && b.id !== "sem" ? " · borda de " + b.nome.toLowerCase() : "");
  }

  function renderAcao() {
    var btn = el.avancar, preco = null, rotulo = "Total";
    var nomes = sabores().map(function (id) { return P.saborPorId[id].nome; });
    el.acaoSabor.textContent = nomes.length ? nomes.join(" + ") + (m.etapa >= 2 ? " · " + P.tamanhoPorId[m.tamanho].nome : "") : "Nenhum sabor escolhido";
    el.stepper.hidden = m.etapa !== 3;
    el.qtd.textContent = m.qtd;
    u.$$("[data-qtd]", el.stepper).forEach(function (b) { b.disabled = (+b.dataset.qtd < 0 && m.qtd <= 1) || (+b.dataset.qtd > 0 && m.qtd >= 20); });
    for (var k = 1; k <= 4; k++) el.raiz.classList.toggle("na-etapa-" + k, m.etapa === k);
    if (m.etapa === 1) {
      btn.disabled = !prontoParaTamanho();
      btn.innerHTML = !m.sabor ? "Escolha um sabor" : (m.meio && !m.sabor2 ? "Escolha a outra metade" : "Escolher tamanho" + seta());
      if (m.sabor) { preco = precoTamanho(D.tamanhos[0].id); rotulo = "A partir de"; }
    } else if (m.etapa === 2) {
      btn.disabled = false;
      btn.innerHTML = "Montar minha pizza" + seta();
      preco = P.precos.pizza(itemAtual());
    } else {
      btn.disabled = false;
      preco = P.precos.pizza(itemAtual()) * m.qtd;
      btn.innerHTML = (m.editando ? "Salvar alterações" : "Adicionar ao carrinho");
      rotulo = m.qtd > 1 ? m.qtd + " pizzas" : "Total";
    }
    el.precoRotulo.textContent = rotulo;
    if (preco == null) { el.preco.textContent = "—"; el.preco.dataset.valor = "0"; }
    else u.animarValor(el.preco, preco);
  }
  function seta() { return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M13.2 5.3 19.9 12l-6.7 6.7-1.4-1.4 4.3-4.3H4v-2h12.1l-4.3-4.3z"/></svg>'; }

  /* ---------------- painel por etapa ---------------- */
  function renderPainel() {
    var h = "";
    if (m.etapa === 1) h = painelSabor();
    else if (m.etapa === 2) h = painelTamanho();
    else h = painelMontagem();
    el.painel.innerHTML = '<div class="etapa etapa-' + m.etapa + '">' + h + "</div>";
    el.painel.scrollTop = 0;
  }

  function painelSabor() {
    var h = '<div class="etapa-cabeca"><p class="etapa-num">Passo 1 de 3</p><h3>Escolha o sabor</h3><p>Toque em um sabor e veja a pizza ganhar forma.</p></div>';
    h += '<div class="segmentos" role="tablist" aria-label="Categorias">' + D.categorias.map(function (c) {
      return '<button type="button" role="tab" class="segmento" data-aba="' + c.id + '" aria-selected="' + (m.aba === c.id) + '">' + u.esc(c.nome) + "</button>";
    }).join("") + "</div>";
    h += '<label class="alternar"><span><b>Meio a meio</b><small>Dois sabores, vale o preço do mais caro</small></span><input type="checkbox" id="mMeio"' + (m.meio ? " checked" : "") + "></label>";
    if (m.meio) {
      h += '<div class="metades" role="group" aria-label="Metades">' + [1, 2].map(function (k) {
        var id = k === 1 ? m.sabor : m.sabor2;
        return '<button type="button" class="metade' + (m.metade === k ? " ativa" : "") + '" data-metade="' + k + '" aria-pressed="' + (m.metade === k) + '"><small>' + k + "ª metade</small><b>" + (id ? u.esc(P.saborPorId[id].nome) : "Escolher") + "</b></button>";
      }).join("") + "</div>";
    }
    h += '<ul class="sabores-lista" id="mListaSabores">' + listaSabores() + "</ul>";
    return h;
  }
  function listaSabores() {
    return D.sabores.filter(function (s) { return s.categoria === m.aba; }).map(function (s) {
      var sel = selecionado(s.id);
      return '<li><button type="button" class="sabor-op' + (sel ? " selecionado" : "") + '" data-sabor="' + s.id + '" aria-pressed="' + sel + '">' +
        '<span class="sabor-mini">' + P.visual.estatica([s.id]) + "</span>" +
        '<span class="sabor-texto"><b>' + u.esc(s.nome) + "</b><small>" + u.esc(s.descricao) + "</small></span>" +
        '<span class="sabor-preco"><small>a partir de</small>' + u.brl(P.precos.aPartirDe(s)) + "</span>" +
        '<span class="sabor-check" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
        "</button></li>";
    }).join("");
  }
  function selecionado(id) {
    if (!m.meio) return m.sabor === id;
    return (m.metade === 1 ? m.sabor : m.sabor2) === id;
  }

  function painelTamanho() {
    var b = D.bordas;
    var h = '<div class="etapa-cabeca"><p class="etapa-num">Passo 2 de 3</p><h3>Escolha o tamanho</h3><p>A pizza cresce na tela conforme o tamanho.</p></div>';
    h += '<div class="tamanhos" role="radiogroup" aria-label="Tamanho">' + D.tamanhos.map(function (t) {
      var sel = m.tamanho === t.id;
      return '<button type="button" role="radio" aria-checked="' + sel + '" class="tamanho-op' + (sel ? " selecionado" : "") + '" data-tamanho="' + t.id + '">' +
        '<span class="tam-icone" aria-hidden="true"><i style="--s:' + t.escala + '"></i></span>' +
        '<span class="tam-nome">' + t.nome + '</span><span class="tam-info">' + t.fatias + " fatias · " + t.cm + ' cm</span>' +
        '<span class="tam-preco">' + u.brl(precoTamanho(t.id)) + "</span></button>";
    }).join("") + "</div>";
    h += '<div class="sub-cabeca"><h4>Borda recheada</h4><small>opcional</small></div>';
    h += '<div class="bordas" role="radiogroup" aria-label="Borda">' + b.map(function (x) {
      var sel = m.borda === x.id;
      return '<button type="button" role="radio" aria-checked="' + sel + '" class="borda-op' + (sel ? " selecionado" : "") + '" data-borda="' + x.id + '">' +
        '<span class="borda-amostra" style="--cor:' + (x.cor || "transparent") + '"></span>' +
        '<span class="borda-nome">' + u.esc(x.nome) + "</span>" +
        '<span class="borda-preco">' + (x.preco ? "+ " + u.brl(x.preco) : "grátis") + "</span></button>";
    }).join("") + "</div>";
    return h;
  }

  function painelMontagem() {
    var t = P.tamanhoPorId[m.tamanho], b = P.bordaPorId[m.borda];
    var nomes = sabores().map(function (id) { return P.saborPorId[id].nome; });
    var ings = [];
    sabores().forEach(function (id) { P.saborPorId[id].ingredientes.forEach(function (x) { if (ings.indexOf(x) === -1) ings.push(x); }); });
    var h = '<div class="etapa-cabeca"><p class="etapa-num">Passo 3 de 3</p><h3 id="mTituloMontagem"' + (m.montou ? ' class="ok"' : "") + ">" +
      (m.montou ? "Pronta! Confira sua pizza" : "Montando sua pizza…") + '</h3><p id="mSubMontagem">' +
      (m.montou ? "Confira, escolha a quantidade e adicione ao carrinho." : "Acompanhe cada ingrediente chegando à massa.") + "</p></div>";
    h += '<dl class="conferencia">' +
      linhaConf("Sabor", m.meio ? "½ " + nomes[0] + " + ½ " + nomes[1] : nomes[0], 1) +
      linhaConf("Tamanho", t.nome + " · " + t.fatias + " fatias · " + t.cm + " cm", 2) +
      linhaConf("Borda", b && b.id !== "sem" ? b.nome + " (+ " + u.brl(b.preco) + ")" : "Sem recheio", 2) + "</dl>";
    h += '<div class="sub-cabeca"><h4>Ingredientes</h4></div><ul class="chips-ingredientes">' + ings.map(function (id) {
      return '<li><span class="chip-icone">' + P.visual.peca(id) + "</span>" + u.esc(D.ingredientes[id].nome) + "</li>";
    }).join("") + "</ul>";
    h += '<label class="campo"><span>Observação <small>opcional</small></span><textarea id="mObs" maxlength="140" rows="2" placeholder="Ex.: bem assada, cortar em 8">' + u.esc(m.obs) + "</textarea></label>";
    return h;
  }
  function linhaConf(rotulo, valor, etapa) {
    return '<div class="conf-linha"><dt>' + rotulo + "</dt><dd>" + u.esc(valor) + '</dd><button type="button" class="link-btn" data-ir="' + etapa + '" aria-label="Alterar ' + rotulo.toLowerCase() + '">Alterar</button></div>';
  }

  /* ---------------- ações ---------------- */
  function irPara(etapa) {
    m.etapa = etapa;
    renderTudo();
    if (etapa === 3) montagemCompleta();
  }

  function escolherSabor(id) {
    if (m.meio && m.metade === 2) {
      if (id === m.sabor) { P.aviso("Escolha um sabor diferente para a outra metade", null, true); return; }
      m.sabor2 = id;
    } else {
      if (m.meio && id === m.sabor2) m.sabor2 = null;
      m.sabor = id;
      if (m.meio && !m.sabor2) m.metade = 2;
    }
    var novos = sabores();
    desenhar(camadasParaTroca(novos), 1);
    // atualiza só o necessário (sem perder a rolagem da lista)
    if (m.meio) {
      var atual = el.painel.scrollTop;
      renderPainel();
      el.painel.scrollTop = atual;
    } else {
      u.$$(".sabor-op", el.painel).forEach(function (b) {
        var s = b.dataset.sabor === id;
        b.classList.toggle("selecionado", s);
        b.setAttribute("aria-pressed", s);
      });
    }
    renderLegenda();
    renderAcao();
  }

  function avancar() {
    if (m.etapa === 1 && prontoParaTamanho()) return irPara(2);
    if (m.etapa === 2) return irPara(3);
    if (m.etapa === 3) adicionar();
  }

  function adicionar() {
    var item = itemAtual();
    var editando = m.editando;
    if (editando) P.carrinho.substituir(editando, item);
    else P.carrinho.adicionar(item);
    m.etapa = 4;
    renderProgresso();
    el.raiz.classList.add("concluido");
    el.avancar.disabled = true;
    el.avancar.innerHTML = '<svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' + (editando ? "Alterações salvas" : "Adicionada!");
    voarParaCarrinho();
    var desc = P.descrever(item);
    setTimeout(function () {
      if (editando) { P.carrinhoUI.abrir(); return; }
      P.janelas.fechar();
      P.aviso((item.qtd > 1 ? item.qtd + "× " : "") + desc.titulo + " · " + P.tamanhoPorId[item.tamanho].nome + " no carrinho", { rotulo: "Ver carrinho", executar: function () { P.carrinhoUI.abrir(); } });
    }, u.movimentoReduzido() ? 300 : 820);
  }

  function voarParaCarrinho() {
    var svg = el.pizza.querySelector("svg");
    var alvo = document.getElementById("btnCarrinhoTopo");
    if (!svg || !alvo || u.movimentoReduzido() || !svg.animate) return;
    var a = svg.getBoundingClientRect(), b = alvo.getBoundingClientRect();
    var clone = svg.cloneNode(true);
    clone.classList.add("pz-voando");
    clone.style.cssText = "position:fixed;left:" + a.left + "px;top:" + a.top + "px;width:" + a.width + "px;height:" + a.height + "px;z-index:200;pointer-events:none";
    document.body.appendChild(clone);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    var anim = clone.animate([
      { transform: "translate(0,0) scale(1) rotate(0)", opacity: 1 },
      { transform: "translate(" + dx * 0.35 + "px," + (dy * 0.35 - 60) + "px) scale(.55) rotate(40deg)", opacity: 1, offset: 0.45 },
      { transform: "translate(" + dx + "px," + dy + "px) scale(.08) rotate(120deg)", opacity: 0.4 }
    ], { duration: 780, easing: "cubic-bezier(.5,0,.75,0)" });
    anim.onfinish = function () { clone.remove(); };
  }

  /* ---------------- eventos ---------------- */
  function ligarEventos() {
    el.voltar.addEventListener("click", function () {
      if (m.etapa > 1 && m.etapa < 4 && !(m.editando && m.etapa === 3)) irPara(m.etapa - 1);
      else if (m.editando) P.carrinhoUI.abrir();
      else P.janelas.fechar();
    });
    el.fechar.addEventListener("click", function () { if (m && m.editando) P.carrinhoUI.abrir(); else P.janelas.fechar(); });
    el.avancar.addEventListener("click", avancar);

    el.painel.addEventListener("click", function (e) {
      var t;
      if ((t = e.target.closest("[data-aba]"))) {
        m.aba = t.dataset.aba;
        u.$$("[data-aba]", el.painel).forEach(function (b) { b.setAttribute("aria-selected", b === t); });
        $("#mListaSabores").innerHTML = listaSabores();
        return;
      }
      if ((t = e.target.closest("[data-sabor]"))) return escolherSabor(t.dataset.sabor);
      if ((t = e.target.closest("[data-metade]"))) {
        m.metade = +t.dataset.metade;
        var atual = el.painel.scrollTop; renderPainel(); el.painel.scrollTop = atual;
        return;
      }
      if ((t = e.target.closest("[data-tamanho]"))) {
        m.tamanho = t.dataset.tamanho;
        u.$$("[data-tamanho]", el.painel).forEach(function (b) { var s = b === t; b.classList.toggle("selecionado", s); b.setAttribute("aria-checked", s); });
        aplicarEscala(); renderLegenda(); renderAcao();
        return;
      }
      if ((t = e.target.closest("[data-borda]"))) {
        m.borda = t.dataset.borda;
        u.$$("[data-borda]", el.painel).forEach(function (b) { var s = b === t; b.classList.toggle("selecionado", s); b.setAttribute("aria-checked", s); });
        desenhar([], 1);
        el.palco.classList.add("pulso-borda");
        setTimeout(function () { el.palco.classList.remove("pulso-borda"); }, 500);
        renderLegenda(); renderAcao();
        return;
      }
      if ((t = e.target.closest("[data-ir]"))) return irPara(+t.dataset.ir);
    });
    el.painel.addEventListener("change", function (e) {
      if (e.target.id === "mMeio") {
        m.meio = e.target.checked;
        m.metade = m.meio && m.sabor ? 2 : 1;
        if (!m.meio) m.sabor2 = null;
        renderPainel();
        if (!m.meio && ultimaConfig && ultimaConfig.sabores.length > 1) desenhar(["cobertura", "finalizacao"], 1);
        renderLegenda(); renderAcao();
      }
    });
    el.painel.addEventListener("input", function (e) { if (e.target.id === "mObs") m.obs = e.target.value; });
    el.stepper.addEventListener("click", function (e) {
      var t = e.target.closest("[data-qtd]");
      if (!t || m.etapa !== 3) return;
      m.qtd = Math.max(1, Math.min(20, m.qtd + +t.dataset.qtd));
      el.qtd.classList.remove("pulsar"); void el.qtd.offsetWidth; el.qtd.classList.add("pulsar");
      renderAcao();
    });
  }

  function iniciar() {
    el = {
      raiz: $("#montador"), voltar: $("#mVoltar"), fechar: $("#mFechar"), progresso: $("#mProgresso"),
      palco: $("#montador .palco"), escala: $("#mEscala"), pizza: $("#mPizza"), seloTam: $("#mSeloTamanho"),
      nome: $("#mNome"), detalhe: $("#mDetalhe"), narracao: $("#mNarracao"), painel: $("#mPainel"),
      preco: $("#mPreco"), precoRotulo: $("#mPrecoRotulo"), avancar: $("#mAvancar"),
      acaoSabor: $("#mAcaoSabor"), stepper: $("#mStepper"), qtd: $("#mQtd")
    };
    $("#mFarinha").innerHTML = P.visual.farinha("montador", 260);
    ligarEventos();
  }

  P.montador = { iniciar: iniciar, abrir: abrir };
})(window.Pizzaria);
