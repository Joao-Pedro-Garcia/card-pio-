/*
 * ============================================================
 *  DADOS CENTRALIZADOS: a única fonte de verdade do cardápio.
 *  Para adicionar sabor, ingrediente, tamanho ou borda, edite
 *  só este arquivo. A interface e a pizza visual se adaptam.
 * ============================================================
 *
 *  Dados públicos encontrados (confirmar com o dono):
 *   - Nome, Av. Anhanguera / Setor Carajá, Araguaína-TO
 *   - Celular (63) 99279-5060 (registro do CNPJ)
 *   - Fixo (63) 3415-6884 (guia comercial)
 *   - Facebook e loja no iFood (pedido mínimo R$ 20, abre 18h)
 *   - Sabores citados: calabresa, frango com catupiry, portuguesa,
 *     banana com canela
 *
 *  Os demais sabores, preços, horários, taxas e promoções são
 *  FICTÍCIOS, só para a demonstração.
 */
window.Pizzaria = window.Pizzaria || {};

window.Pizzaria.dados = {
  demonstracao: true,

  loja: {
    nome: "Carneiros Pizzaria",
    marca: "Carneiros",
    hero: {
      topo: "A pizza",
      pincel: "do seu jeito",
      base: "montada na sua frente",
      texto: "Escolha o sabor e veja cada ingrediente chegar à massa."
    },
    // Fotos reais (opcional): coloque arquivos em img/ e informe aqui,
    // ex.: fotos: { calabresa: "img/calabresa.webp" }. Sem foto, o site
    // usa a pizza desenhada pelo sistema de camadas.
    fotos: {},
    whatsapp: "5563992795060",
    whatsappExibicao: "(63) 99279-5060",
    telefones: [
      { rotulo: "Celular / WhatsApp", numero: "(63) 99279-5060", link: "+5563992795060" },
      { rotulo: "Telefone fixo", numero: "(63) 3415-6884", link: "+556334156884" }
    ],
    endereco: "Av. Anhanguera, 235 – Setor Carajá",
    cidade: "Araguaína – TO",
    mapa: "https://www.google.com/maps/search/?api=1&query=Carneiros+Pizzaria+Avenida+Anhanguera+Setor+Caraj%C3%A1+Aragua%C3%ADna+TO",
    facebook: "https://www.facebook.com/carneirospizzaria/",
    pedidoMinimo: 20,
    tempoEntrega: "40 a 60 min",
    tempoRetirada: "20 a 30 min",
    // Taxa de entrega por bairro (null = a combinar)
    bairros: [
      { nome: "Setor Carajá", taxa: 4 },
      { nome: "Setor Central", taxa: 5 },
      { nome: "Setor Anhanguera", taxa: 5 },
      { nome: "Setor Brasil", taxa: 6 },
      { nome: "São João", taxa: 6 },
      { nome: "Setor Oeste", taxa: 7 },
      { nome: "Loteamento Dona Nelcia", taxa: 7 },
      { nome: "Loteamento Panorama", taxa: 8 },
      { nome: "Araguaína Sul", taxa: 9 },
      { nome: "Outro bairro", taxa: null }
    ],
    sobre: "Pizzaria de bairro no Setor Carajá, com massa preparada todos os dias, molho de tomate da casa e forno bem quente. Atendemos no balcão, na retirada e com entrega para toda Araguaína.",
    promocoes: [
      { dia: "Terça", texto: "Borda recheada grátis em qualquer pizza Grande ou Família." },
      { dia: "Quarta", texto: "Na compra de 2 pizzas Grandes, ganhe um Guaraná 1L." },
      { dia: "Domingo", texto: "Combo Família por R$ 74,90." }
    ],
    pagamentos: ["Pix", "Cartão de crédito", "Cartão de débito", "Dinheiro"],
    fuso: "America/Araguaina",
    // 0 = domingo ... 6 = sábado; null = fechado
    horarios: {
      0: ["18:00", "23:30"],
      1: null,
      2: ["18:00", "23:30"],
      3: ["18:00", "23:30"],
      4: ["18:00", "23:30"],
      5: ["18:00", "23:59"],
      6: ["18:00", "23:59"]
    }
  },

  /* ---------- Tamanhos (escala = tamanho visual da pizza) ---------- */
  tamanhos: [
    { id: "broto",   nome: "Broto",   fatias: 4,  cm: 25, escala: 0.74 },
    { id: "media",   nome: "Média",   fatias: 6,  cm: 30, escala: 0.84 },
    { id: "grande",  nome: "Grande",  fatias: 8,  cm: 35, escala: 0.93 },
    { id: "familia", nome: "Família", fatias: 12, cm: 40, escala: 1 }
  ],
  tamanhoPadrao: "grande",

  /* ---------- Bordas (cor = recheio que aparece na borda) ---------- */
  bordas: [
    { id: "sem",       nome: "Sem recheio",  preco: 0 },
    { id: "catupiry",  nome: "Catupiry",     preco: 9,  cor: "#fff7e6" },
    { id: "cheddar",   nome: "Cheddar",      preco: 9,  cor: "#f29a1f" },
    { id: "cream",     nome: "Cream cheese", preco: 10, cor: "#fdfbf5" },
    { id: "chocolate", nome: "Chocolate",    preco: 11, cor: "#4a2516" }
  ],

  /* ---------- Ingredientes ----------
   * camada: molho | queijo | cobertura | finalizacao
   * visual: chave do desenho em js/pizza/visual.js (padrão = id)
   */
  ingredientes: {
    "molho-tomate":     { nome: "Molho de tomate",      camada: "molho" },
    "creme-chocolate":  { nome: "Chocolate ao leite",   camada: "molho" },
    "brigadeiro":       { nome: "Brigadeiro cremoso",   camada: "molho" },
    "mussarela":        { nome: "Mussarela",            camada: "queijo" },
    "calabresa":        { nome: "Calabresa",            camada: "cobertura" },
    "cebola":           { nome: "Cebola",               camada: "cobertura" },
    "cebola-roxa":      { nome: "Cebola roxa",          camada: "cobertura" },
    "frango":           { nome: "Frango desfiado",      camada: "cobertura" },
    "frango-caipira":   { nome: "Frango caipira",       camada: "cobertura", visual: "frango" },
    "catupiry":         { nome: "Catupiry",             camada: "cobertura" },
    "presunto":         { nome: "Presunto",             camada: "cobertura" },
    "ovo":              { nome: "Ovos",                 camada: "cobertura" },
    "ervilha":          { nome: "Ervilha",              camada: "cobertura" },
    "azeitona":         { nome: "Azeitonas",            camada: "cobertura" },
    "tomate":           { nome: "Tomate",               camada: "cobertura" },
    "manjericao":       { nome: "Manjericão",           camada: "cobertura" },
    "milho":            { nome: "Milho verde",          camada: "cobertura" },
    "bacon":            { nome: "Bacon",                camada: "cobertura" },
    "carne-sol":        { nome: "Carne de sol",         camada: "cobertura" },
    "coalho":           { nome: "Queijo coalho",        camada: "cobertura" },
    "provolone":        { nome: "Provolone",            camada: "cobertura" },
    "pequi":            { nome: "Pequi",                camada: "cobertura" },
    "banana":           { nome: "Banana",               camada: "cobertura" },
    "morango":          { nome: "Morangos",             camada: "cobertura" },
    "oregano":          { nome: "Orégano",              camada: "finalizacao" },
    "cheiro-verde":     { nome: "Cheiro-verde",         camada: "finalizacao" },
    "parmesao":         { nome: "Parmesão",             camada: "finalizacao" },
    "azeite":           { nome: "Fio de azeite",        camada: "finalizacao" },
    "acucar":           { nome: "Açúcar",               camada: "finalizacao" },
    "canela":           { nome: "Canela",               camada: "finalizacao" },
    "leite-condensado": { nome: "Leite condensado",     camada: "finalizacao" },
    "granulado":        { nome: "Granulado",            camada: "finalizacao" }
  },

  /* ---------- Categorias e preços por tamanho ---------- */
  categorias: [
    { id: "tradicionais", nome: "Tradicionais", singular: "Tradicional", icone: "🍕", descricao: "Os clássicos que nunca saem de moda.",
      precos: { broto: 32, media: 44, grande: 54, familia: 68 } },
    { id: "especiais", nome: "Especiais", singular: "Especial", icone: "⭐", descricao: "Receitas da casa, com ingredientes caprichados.",
      precos: { broto: 38, media: 52, grande: 64, familia: 79 } },
    { id: "doces", nome: "Doces", singular: "Doce", icone: "🍫", descricao: "Para fechar a noite com chave de ouro.",
      precos: { broto: 30, media: 40, grande: 50, familia: 62 } }
  ],

  /* ---------- Sabores ----------
   * ingredientes: o que aparece escrito para o cliente (texto do cardápio)
   * visualExtra:  camadas só visuais (ex.: molho de base que o texto não cita)
   */
  sabores: [
    { id: "calabresa", nome: "Calabresa", categoria: "tradicionais", selos: ["Mais pedida"],
      descricao: "Molho de tomate, mussarela, calabresa fatiada, cebola e orégano.",
      ingredientes: ["molho-tomate", "mussarela", "calabresa", "cebola", "oregano"] },
    { id: "frango-catupiry", nome: "Frango com Catupiry", categoria: "tradicionais", selos: ["Favorita"],
      descricao: "Frango desfiado temperado, Catupiry original, mussarela e orégano.",
      ingredientes: ["mussarela", "frango", "catupiry", "oregano"], visualExtra: ["molho-tomate"] },
    { id: "portuguesa", nome: "Portuguesa", categoria: "tradicionais", selos: [],
      descricao: "Mussarela, presunto, ovos, cebola, ervilha, azeitonas e orégano.",
      ingredientes: ["mussarela", "presunto", "ovo", "cebola", "ervilha", "azeitona", "oregano"], visualExtra: ["molho-tomate"] },
    { id: "mussarela", nome: "Mussarela", categoria: "tradicionais", selos: ["Vegetariana"],
      descricao: "Molho de tomate artesanal, muita mussarela, rodelas de tomate e orégano.",
      ingredientes: ["molho-tomate", "mussarela", "tomate", "oregano"] },
    { id: "marguerita", nome: "Marguerita", categoria: "tradicionais", selos: ["Vegetariana"],
      descricao: "Mussarela, tomate fresco, manjericão e um fio de azeite.",
      ingredientes: ["mussarela", "tomate", "manjericao", "azeite"], visualExtra: ["molho-tomate"] },
    { id: "milho-bacon", nome: "Milho com Bacon", categoria: "tradicionais", selos: [],
      descricao: "Mussarela, milho verde, bacon crocante e orégano.",
      ingredientes: ["mussarela", "milho", "bacon", "oregano"], visualExtra: ["molho-tomate"] },

    { id: "carne-sol", nome: "Carne de Sol com Coalho", categoria: "especiais", selos: ["Sabor da região"],
      descricao: "Carne de sol desfiada na manteiga de garrafa, queijo coalho, cebola roxa e cheiro-verde.",
      ingredientes: ["carne-sol", "coalho", "cebola-roxa", "cheiro-verde"], visualExtra: ["molho-tomate", "mussarela"] },
    { id: "quatro-queijos", nome: "Quatro Queijos", categoria: "especiais", selos: ["Vegetariana"],
      descricao: "Mussarela, provolone, parmesão e Catupiry.",
      ingredientes: ["mussarela", "provolone", "catupiry", "parmesao"], visualExtra: ["molho-tomate"] },
    { id: "frango-pequi", nome: "Frango Caipira com Pequi", categoria: "especiais", selos: ["Sabor da região"],
      descricao: "Frango caipira desfiado, pequi, Catupiry e cheiro-verde. Sabor do cerrado.",
      ingredientes: ["frango-caipira", "pequi", "catupiry", "cheiro-verde"], visualExtra: ["molho-tomate", "mussarela"] },
    { id: "especial-carneiros", nome: "Especial Carneiros", categoria: "especiais", selos: ["Da casa"],
      descricao: "A da casa: calabresa, bacon, frango, milho, Catupiry e mussarela.",
      ingredientes: ["mussarela", "calabresa", "bacon", "frango", "milho", "catupiry"], visualExtra: ["molho-tomate"] },

    { id: "banana-canela", nome: "Banana com Canela", categoria: "doces", selos: ["Favorita"],
      descricao: "Banana, açúcar, canela e leite condensado sobre mussarela.",
      ingredientes: ["mussarela", "banana", "acucar", "canela", "leite-condensado"] },
    { id: "chocolate-morango", nome: "Chocolate com Morango", categoria: "doces", selos: [],
      descricao: "Chocolate ao leite cremoso e morangos frescos.",
      ingredientes: ["creme-chocolate", "morango"] },
    { id: "brigadeiro", nome: "Brigadeiro", categoria: "doces", selos: [],
      descricao: "Brigadeiro cremoso com granulado de chocolate.",
      ingredientes: ["brigadeiro", "granulado"] }
  ],

  /* ---------- Acompanhamentos (já existiam no cardápio) ---------- */
  combos: [
    { id: "combo-familia", nome: "Combo Família", desc: "1 pizza Família tradicional (12 fatias) + Coca-Cola 2L.",
      preco: 79.9, de: 89.9, tamanho: "familia", pizzas: 1, bebida: "#b3261e", destaque: "calabresa" },
    { id: "combo-casal", nome: "Combo Casal", desc: "1 pizza Média tradicional (6 fatias) + Guaraná 1L.",
      preco: 52.9, de: 58.9, tamanho: "media", pizzas: 1, bebida: "#2e7d32", destaque: "frango-catupiry" },
    { id: "combo-galera", nome: "Combo Galera", desc: "2 pizzas Grandes tradicionais (16 fatias) + Coca-Cola 2L.",
      preco: 119.9, de: 132, tamanho: "grande", pizzas: 2, bebida: "#b3261e", destaque: "portuguesa" }
  ],
  bebidas: [
    { id: "coca-2l", nome: "Coca-Cola 2L", desc: "Original ou Zero.", preco: 15, opcoes: ["Original", "Zero"], visual: { tipo: "garrafa", cor: "#b3261e" } },
    { id: "guarana-2l", nome: "Guaraná Antarctica 2L", desc: "Original ou Zero.", preco: 13, opcoes: ["Original", "Zero"], visual: { tipo: "garrafa", cor: "#2e7d32" } },
    { id: "guarana-1l", nome: "Guaraná Antarctica 1L", desc: "Garrafa de 1 litro.", preco: 9, visual: { tipo: "garrafa", cor: "#2e7d32" } },
    { id: "lata", nome: "Refrigerante lata 350ml", desc: "Coca-Cola, Coca Zero, Guaraná, Fanta Laranja ou Sprite.", preco: 6, opcoes: ["Coca-Cola", "Coca Zero", "Guaraná", "Fanta Laranja", "Sprite"], visual: { tipo: "lata", cor: "#c62828" } },
    { id: "suco", nome: "Suco natural 500ml", desc: "Feito na hora.", preco: 9, opcoes: ["Laranja", "Maracujá", "Acerola", "Cupuaçu"], visual: { tipo: "copo", cor: "#f39c12" } },
    { id: "agua", nome: "Água mineral 500ml", desc: "Com ou sem gás.", preco: 4, opcoes: ["Sem gás", "Com gás"], visual: { tipo: "garrafa", cor: "#4fa3d9" } }
  ]
};
