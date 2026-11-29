/*
 * CARRINHO E CHECKOUT
 * Itens editáveis (quantidade, editar no montador, remover),
 * resumo do pedido e envio pelo WhatsApp da pizzaria.
 */
(function (P) {
  "use strict";
  var D = P.dados, L = D.loja, u = P.util, $ = u.$, C = P.carrinho;
  var el = {}, vista = "itens";

  function abrir(qual) {
    vista = qual || "itens";
    P.janelas.abrir(el.raiz);
    render();
    setTimeout(function () { var f = el.raiz.querySelector("[data-fechar].icone-btn"); if (f) f.focus({ preventScroll: true }); }, 60);
  }

  function render() {
    var rolagem = el.corpo.scrollTop;
    el.voltar.hidden = vista !== "checkout";
    el.titulo.textContent = vista === "checkout" ? "Finalizar" : "Seu pedido";
    if (vista === "checkout" && C.itens.length) renderCheckout(); else { vista = "itens"; renderItens(); }
    el.corpo.scrollTop = rolagem;
  }

  /* ---------------- miniatura ---------------- */
  function mini(item) {
    if (item.tipo === "pizza") return P.visual.estatica([item.sabor].concat(item.sabor2 ? [item.sabor2] : []), item.borda);
    if (item.tipo === "combo") return P.visual.estatica([(item.sabores || [])[0] || P.comboPorId[item.id].destaque]);
    return P.visual.bebida(P.bebidaPorId[item.id].visual);
  }

  /* ---------------- lista de itens ---------------- */
  function renderItens() {
    if (!C.itens.length) {
      el.corpo.innerHTML = '<div class="estado-vazio">' +
        '<div class="vazio-arte">' + P.visual.estatica([], "sem") + "</div>" +
        "<h3>Seu carrinho está vazio</h3><p>A massa está pronta. Falta só você escolher o sabor.</p>" +
        '<button type="button" class="btn btn-primario btn-grande" data-acao="montar">Montar minha pizza</button></div>';
      el.pe.innerHTML = "";
      el.pe.hidden = true;
      return;
    }
    el.pe.hidden = false;
    el.corpo.innerHTML = '<ul class="itens-carrinho">' + C.itens.map(function (item) {
      var d = P.descrever(item), preco = P.precos.unitario(item) * item.qtd;
      var tipo = item.tipo === "pizza" ? "Pizza" : item.tipo === "combo" ? "Combo" : "Bebida";
      return '<li class="item-carrinho" data-uid="' + item.uid + '">' +
        '<div class="item-mini">' + mini(item) + "</div>" +
        '<div class="item-info"><p class="item-tipo">' + tipo + "</p><h4>" + u.esc(d.titulo) + "</h4>" +
        '<p class="item-meta">' + u.esc([d.tamanho, d.borda].filter(Boolean).join(" · ")) + "</p>" +
        (d.composicao.length ? '<p class="item-comp">' + u.esc(d.composicao.join(" · ")) + "</p>" : "") +
        (d.obs ? '<p class="item-obs">“' + u.esc(d.obs) + "”</p>" : "") +
        '<div class="item-acoes"><div class="stepper stepper-p" role="group" aria-label="Quantidade de ' + u.esc(d.titulo) + '">' +
        '<button type="button" data-acao="menos" aria-label="Diminuir">−</button><output>' + item.qtd + '</output><button type="button" data-acao="mais" aria-label="Aumentar"' + (item.qtd >= 20 ? " disabled" : "") + ">+</button></div>" +
        (item.tipo === "pizza" ? '<button type="button" class="link-btn" data-acao="editar">Editar</button>' : "") +
        '<button type="button" class="link-btn link-perigo" data-acao="remover">Remover</button></div></div>' +
        '<div class="item-preco">' + u.brl(preco) + "</div></li>";
    }).join("") + "</ul>" +
      '<button type="button" class="btn btn-contorno btn-bloco" data-acao="montar">+ Montar outra pizza</button>';

    var st = C.subtotal(), falta = L.pedidoMinimo - st;
    el.pe.innerHTML =
      (falta > 0 ? '<p class="alerta">Faltam ' + u.brl(falta) + " para o pedido mínimo de " + u.brl(L.pedidoMinimo) + ".</p>" : "") +
      '<div class="pe-linha"><span>Subtotal</span><strong>' + u.brl(st) + "</strong></div>" +
      '<button type="button" class="btn btn-primario btn-grande btn-bloco" data-acao="checkout"' + (falta > 0 ? " disabled" : "") + ">Continuar</button>";
  }

  /* ---------------- checkout ---------------- */
  function renderCheckout() {
    var c = C.cliente, st = C.subtotal(), tx = C.taxa();
    var h = '<section class="resumo-pedido" aria-labelledby="resumoTitulo"><h3 id="resumoTitulo" class="titulo-bloco">Seu pedido</h3><ul>' +
      C.itens.map(function (item) {
        var d = P.descrever(item);
        return '<li><div class="resumo-mini">' + mini(item) + '</div><dl>' +
          "<div><dt>" + (item.tipo === "bebida" ? "Bebida" : item.tipo === "combo" ? "Combo" : "Pizza") + "</dt><dd>" + u.esc(d.titulo) + "</dd></div>" +
          (d.tamanho ? "<div><dt>" + (item.tipo === "bebida" ? "Opção" : "Tamanho") + "</dt><dd>" + u.esc(d.tamanho) + "</dd></div>" : "") +
          (d.borda ? "<div><dt>Borda</dt><dd>" + u.esc(d.borda.replace("Borda de ", "")) + "</dd></div>" : "") +
          "<div><dt>Quantidade</dt><dd>" + item.qtd + "</dd></div></dl>" +
          '<strong class="resumo-preco">' + u.brl(P.precos.unitario(item) * item.qtd) + "</strong></li>";
      }).join("") + "</ul></section>";

    h += '<section class="bloco-form"><h3 class="titulo-bloco">Como você quer receber?</h3>' +
      '<div class="segmentos segmentos-grandes" role="radiogroup" aria-label="Forma de recebimento">' +
      opcaoModo("entrega", "Entrega", L.tempoEntrega) + opcaoModo("retirada", "Retirar no local", L.tempoRetirada) + "</div>" +
      '<label class="campo" id="cNome"><span>Seu nome</span><input id="fNome" autocomplete="name" value="' + u.esc(c.nome) + '" placeholder="Como devemos te chamar?"></label>';
    if (c.modo === "entrega") {
      h += '<label class="campo" id="cBairro"><span>Bairro</span><select id="fBairro"><option value="">Selecione o bairro</option>' +
        L.bairros.map(function (b) {
          return '<option value="' + u.esc(b.nome) + '"' + (c.bairro === b.nome ? " selected" : "") + ">" + u.esc(b.nome) + " · " + (b.taxa === null ? "taxa a combinar" : u.brl(b.taxa)) + "</option>";
        }).join("") + "</select></label>" +
        '<label class="campo" id="cEnd"><span>Endereço</span><input id="fEnd" autocomplete="street-address" value="' + u.esc(c.endereco) + '" placeholder="Rua, número e complemento"></label>' +
        '<label class="campo"><span>Ponto de referência <small>opcional</small></span><input id="fRef" value="' + u.esc(c.referencia) + '" placeholder="Ex.: perto da praça"></label>';
    } else {
      h += '<p class="nota nota-ok">Retirada em ' + u.esc(L.endereco) + ". Fica pronta em " + u.esc(L.tempoRetirada) + ".</p>";
    }
    h += "</section>";

    h += '<section class="bloco-form"><h3 class="titulo-bloco">Pagamento</h3><div class="pagamentos" role="radiogroup" aria-label="Forma de pagamento">' +
      L.pagamentos.map(function (p) {
        var sel = c.pagamento === p;
        return '<button type="button" role="radio" aria-checked="' + sel + '" class="opcao-chip' + (sel ? " selecionado" : "") + '" data-pagamento="' + u.esc(p) + '">' + u.esc(p) + "</button>";
      }).join("") + "</div>" +
      (c.pagamento === "Dinheiro" ? '<label class="campo"><span>Troco para quanto? <small>opcional</small></span><input id="fTroco" inputmode="decimal" value="' + u.esc(c.troco) + '" placeholder="Ex.: 100"></label>' : "") +
      "</section>";

    if (!P.horario.situacao().aberto) h += '<p class="nota">Estamos fechados agora. Você pode enviar o pedido e responderemos assim que abrirmos.</p>';
    el.corpo.innerHTML = h;

    var total = st + (tx || 0);
    el.pe.hidden = false;
    el.pe.innerHTML =
      '<div class="pe-linha"><span>Subtotal</span><span>' + u.brl(st) + "</span></div>" +
      '<div class="pe-linha"><span>Entrega</span><span>' + textoTaxa(tx) + "</span></div>" +
      '<div class="pe-linha pe-total"><span>Total</span><strong>' + u.brl(total) + (c.modo === "entrega" && tx === null && c.bairro ? " + entrega" : "") + "</strong></div>" +
      '<button type="button" class="btn btn-primario btn-grande btn-bloco" data-acao="finalizar">Finalizar pedido</button>' +
      '<p class="pe-nota">Abriremos o WhatsApp da pizzaria com o seu pedido pronto para enviar.</p>';
  }
  function opcaoModo(valor, rotulo, tempo) {
    var sel = C.cliente.modo === valor;
    return '<button type="button" role="radio" aria-checked="' + sel + '" class="segmento' + (sel ? " selecionado" : "") + '" data-modo="' + valor + '" aria-selected="' + sel + '"><b>' + rotulo + "</b><small>" + tempo + "</small></button>";
  }
  function textoTaxa(tx) {
    if (C.cliente.modo !== "entrega") return "Grátis (retirada)";
    if (!C.cliente.bairro) return "Escolha o bairro";
    return tx === null ? "A combinar" : u.brl(tx);
  }

  /* ---------------- finalizar ---------------- */
  function marcarErro(id, campo) {
    var c = $("#" + campo);
    if (c) c.classList.add("campo-erro");
    var i = $("#" + id);
    if (i) i.focus();
  }
  function finalizar() {
    var c = C.cliente, st = C.subtotal(), tx = C.taxa();
    if (st < L.pedidoMinimo) { P.aviso("O pedido mínimo é de " + u.brl(L.pedidoMinimo), null, true); return; }
    if (!c.nome.trim()) { marcarErro("fNome", "cNome"); P.aviso("Informe seu nome", null, true); return; }
    if (c.modo === "entrega" && !c.bairro) { marcarErro("fBairro", "cBairro"); P.aviso("Selecione o bairro", null, true); return; }
    if (c.modo === "entrega" && !c.endereco.trim()) { marcarErro("fEnd", "cEnd"); P.aviso("Informe o endereço de entrega", null, true); return; }

    var linhas = ["*Novo pedido · " + L.nome + "* 🍕", ""];
    C.itens.forEach(function (item) {
      var d = P.descrever(item);
      linhas.push("*" + item.qtd + "x " + (item.tipo === "pizza" ? "Pizza " : "") + d.titulo + "* (" + u.brl(P.precos.unitario(item) * item.qtd) + ")");
      if (d.tamanho) linhas.push("   • " + d.tamanho);
      if (d.borda) linhas.push("   • " + d.borda);
      if (item.tipo === "combo" && d.composicao.length) linhas.push("   • Sabor: " + d.composicao.join(" e "));
      if (d.obs) linhas.push("   • Obs.: " + d.obs);
    });
    linhas.push("", "*Subtotal:* " + u.brl(st));
    if (c.modo === "entrega") {
      linhas.push("*Entrega:* " + textoTaxa(tx));
      linhas.push("*Total:* " + u.brl(st + (tx || 0)) + (tx === null ? " + entrega" : ""));
      linhas.push("*Receber:* Entrega");
    } else {
      linhas.push("*Total:* " + u.brl(st), "*Receber:* Retirada no local");
    }
    linhas.push("", "*Nome:* " + c.nome.trim());
    if (c.modo === "entrega") {
      linhas.push("*Bairro:* " + c.bairro, "*Endereço:* " + c.endereco.trim());
      if (c.referencia.trim()) linhas.push("*Referência:* " + c.referencia.trim());
    }
    linhas.push("*Pagamento:* " + c.pagamento + (c.pagamento === "Dinheiro" && c.troco.trim() ? " (troco para R$ " + c.troco.trim() + ")" : ""));
    window.open("https://wa.me/" + L.whatsapp + "?text=" + encodeURIComponent(linhas.join("\n")), "_blank", "noopener");
  }

  /* ---------------- eventos ---------------- */
  function ligar() {
    el.raiz.addEventListener("click", function (e) {
      var t = e.target.closest("[data-fechar]");
      if (t) { P.janelas.fechar(); return; }
      t = e.target.closest("[data-acao]");
      if (t) {
        var acao = t.dataset.acao, li = t.closest("[data-uid]"), item = li && C.buscar(li.dataset.uid);
        if (acao === "montar") { P.montador.abrir(); return; }
        if (acao === "checkout") { vista = "checkout"; render(); el.corpo.scrollTop = 0; return; }
        if (acao === "finalizar") { finalizar(); return; }
        if (!item) return;
        if (acao === "mais") { item.qtd = Math.min(20, item.qtd + 1); C.salvar(); }
        if (acao === "menos") { if (item.qtd > 1) { item.qtd--; C.salvar(); } else { removerComAnimacao(li, item.uid); return; } }
        if (acao === "remover") { removerComAnimacao(li, item.uid); return; }
        if (acao === "editar") { P.montador.abrir({ item: item }); return; }
        render();
        return;
      }
      if ((t = e.target.closest("[data-modo]"))) { C.cliente.modo = t.dataset.modo; C.salvar(); render(); return; }
      if ((t = e.target.closest("[data-pagamento]"))) { C.cliente.pagamento = t.dataset.pagamento; C.salvar(); render(); return; }
    });
    el.voltar.addEventListener("click", function () { vista = "itens"; render(); });
    el.raiz.addEventListener("input", function (e) {
      var mapa = { fNome: "nome", fEnd: "endereco", fRef: "referencia", fTroco: "troco" }, k = mapa[e.target.id];
      if (!k) return;
      C.cliente[k] = e.target.value;
      var campo = e.target.closest(".campo"); if (campo) campo.classList.remove("campo-erro");
      C.salvar();
    });
    el.raiz.addEventListener("change", function (e) {
      if (e.target.id === "fBairro") { C.cliente.bairro = e.target.value; C.salvar(); render(); }
    });
  }
  function removerComAnimacao(li, uid) {
    if (u.movimentoReduzido()) { C.remover(uid); render(); return; }
    li.classList.add("removendo");
    setTimeout(function () { C.remover(uid); render(); }, 240);
  }

  function iniciar() {
    el = { raiz: $("#gavetaCarrinho"), corpo: $("#cCorpo"), pe: $("#cPe"), voltar: $("#cVoltar"), titulo: $("#carrinhoTitulo") };
    ligar();
    C.aoMudar(function () { if (P.janelas.atual() === el.raiz && vista === "itens") { /* atualizado no render */ } });
  }

  P.carrinhoUI = { iniciar: iniciar, abrir: abrir, render: render };
})(window.Pizzaria);
