/*
 * ============================================================
 *  DADOS DO CARDÁPIO: edite só este arquivo para mudar
 *  preços, sabores, horários e contatos.
 * ============================================================
 *
 *  Dados públicos encontrados (confirmar com o dono):
 *   - Nome, Av. Anhanguera / Setor Carajá, Araguaína-TO
 *   - Celular (63) 99279-5060 (registro do CNPJ)
 *   - Fixo (63) 3415-6884 (guia comercial)
 *   - Página no Facebook e loja no iFood (pedido mínimo R$ 20, abre 18h)
 *   - Sabores citados: calabresa, frango com catupiry, portuguesa,
 *     banana com canela
 *
 *  Os demais sabores, preços, horários, taxa e tempo de entrega
 *  são FICTÍCIOS, só para a demonstração.
 */
window.CARDAPIO = {
  demonstracao: true,

  loja: {
    nome: "Carneiros Pizzaria",
    slogan: "Pizza quentinha, do forno direto para a sua casa",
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

  tamanhos: [
    { id: "broto",   nome: "Broto",   fatias: 4,  cm: 25 },
    { id: "media",   nome: "Média",   fatias: 6,  cm: 30 },
    { id: "grande",  nome: "Grande",  fatias: 8,  cm: 35 },
    { id: "familia", nome: "Família", fatias: 12, cm: 40 }
  ],
  tamanhoPadrao: "grande",

  bordas: [
    { id: "sem",        nome: "Sem borda recheada", preco: 0 },
    { id: "catupiry",   nome: "Borda de Catupiry",  preco: 9 },
    { id: "cheddar",    nome: "Borda de Cheddar",   preco: 9 },
    { id: "cream",      nome: "Borda de Cream Cheese", preco: 10 },
    { id: "chocolate",  nome: "Borda de Chocolate", preco: 11 }
  ],

  categorias: [
    {
      id: "combos",
      nome: "Combos",
      icone: "🔥",
      descricao: "Pizza + refrigerante com preço camarada.",
      tipo: "combo",
      itens: [
        {
          id: "combo-familia",
          nome: "Combo Família",
          desc: "1 pizza Família tradicional (12 fatias) + Coca-Cola 2L.",
          preco: 79.9, de: 89.9, tamanho: "familia",
          selos: ["Mais pedido"], visual: "calabresa", bebida: "#b3261e"
        },
        {
          id: "combo-casal",
          nome: "Combo Casal",
          desc: "1 pizza Média tradicional (6 fatias) + Guaraná 1L.",
          preco: 52.9, de: 58.9, tamanho: "media",
          selos: [], visual: "frango-catupiry", bebida: "#2e7d32"
        },
        {
          id: "combo-galera",
          nome: "Combo Galera",
          desc: "2 pizzas Grandes tradicionais (16 fatias) + Coca-Cola 2L.",
          preco: 119.9, de: 132.0, tamanho: "grande", quantidadePizzas: 2,
          selos: ["Para a turma"], visual: "portuguesa", bebida: "#b3261e"
        }
      ]
    },
    {
      id: "tradicionais",
      nome: "Pizzas Tradicionais",
      icone: "🍕",
      descricao: "Os clássicos que nunca saem de moda.",
      tipo: "pizza",
      precos: { broto: 32, media: 44, grande: 54, familia: 68 },
      itens: [
        { id: "calabresa", nome: "Calabresa", desc: "Molho de tomate, mussarela, calabresa fatiada, cebola e orégano.", selos: ["Mais pedida"], base: "tomate", cobertura: ["calabresa", "cebola", "azeitona"] },
        { id: "frango-catupiry", nome: "Frango com Catupiry", desc: "Frango desfiado temperado, Catupiry original, mussarela e orégano.", selos: ["Favorita"], base: "tomate", cobertura: ["frango", "catupiry"] },
        { id: "portuguesa", nome: "Portuguesa", desc: "Mussarela, presunto, ovos, cebola, ervilha, azeitonas e orégano.", selos: [], base: "tomate", cobertura: ["presunto", "ovo", "cebola", "azeitona", "ervilha"] },
        { id: "mussarela", nome: "Mussarela", desc: "Molho de tomate artesanal, muita mussarela, rodelas de tomate e orégano.", selos: ["Vegetariana"], base: "tomate", cobertura: ["tomate", "azeitona"] },
        { id: "marguerita", nome: "Marguerita", desc: "Mussarela, tomate fresco, manjericão e um fio de azeite.", selos: ["Vegetariana"], base: "tomate", cobertura: ["tomate", "manjericao"] },
        { id: "milho-bacon", nome: "Milho com Bacon", desc: "Mussarela, milho verde, bacon crocante e orégano.", selos: [], base: "tomate", cobertura: ["milho", "bacon"] },
        { id: "bacon", nome: "Bacon", desc: "Mussarela coberta de bacon em cubos crocante e orégano.", selos: [], base: "tomate", cobertura: ["bacon"] },
        { id: "frango-cheddar", nome: "Frango com Cheddar", desc: "Frango desfiado temperado, cheddar cremoso e mussarela.", selos: [], base: "tomate", cobertura: ["frango", "cheddar"] }
      ]
    },
    {
      id: "especiais",
      nome: "Pizzas Especiais",
      icone: "⭐",
      descricao: "Receitas da casa, com ingredientes caprichados.",
      tipo: "pizza",
      precos: { broto: 38, media: 52, grande: 64, familia: 79 },
      itens: [
        { id: "carne-sol", nome: "Carne de Sol com Coalho", desc: "Carne de sol desfiada na manteiga de garrafa, queijo coalho, cebola roxa e cheiro-verde.", selos: ["Sabor da região"], base: "tomate", cobertura: ["carne-sol", "coalho", "cebola", "cheiro-verde"] },
        { id: "quatro-queijos", nome: "Quatro Queijos", desc: "Mussarela, provolone, parmesão e Catupiry.", selos: ["Vegetariana"], base: "branca", cobertura: ["catupiry", "parmesao", "provolone"] },
        { id: "especial-carneiros", nome: "Especial Carneiros", desc: "A da casa: calabresa, bacon, frango, milho, Catupiry e mussarela.", selos: ["Da casa"], base: "tomate", cobertura: ["calabresa", "bacon", "frango", "milho", "catupiry"] },
        { id: "frango-pequi", nome: "Frango Caipira com Pequi", desc: "Frango caipira desfiado, pequi, Catupiry e cheiro-verde. Sabor do cerrado.", selos: ["Sabor da região"], base: "tomate", cobertura: ["frango", "pequi", "catupiry", "cheiro-verde"] },
        { id: "camarao", nome: "Camarão com Catupiry", desc: "Camarão refogado no alho, Catupiry, mussarela e salsinha.", selos: ["Premium"], base: "branca", cobertura: ["camarao", "catupiry", "cheiro-verde"] },
        { id: "picanha-cheddar", nome: "Picanha com Cheddar", desc: "Tiras de picanha, cheddar cremoso, cebola roxa e mussarela.", selos: ["Premium"], base: "tomate", cobertura: ["picanha", "cheddar", "cebola"] }
      ]
    },
    {
      id: "doces",
      nome: "Pizzas Doces",
      icone: "🍫",
      descricao: "Para fechar a noite com chave de ouro.",
      tipo: "pizza",
      precos: { broto: 30, media: 40, grande: 50, familia: 62 },
      itens: [
        { id: "banana-canela", nome: "Banana com Canela", desc: "Banana, açúcar, canela e leite condensado sobre mussarela.", selos: ["Favorita"], base: "doce", cobertura: ["banana", "canela"] },
        { id: "chocolate-morango", nome: "Chocolate com Morango", desc: "Chocolate ao leite cremoso e morangos frescos.", selos: [], base: "chocolate", cobertura: ["morango"] },
        { id: "brigadeiro", nome: "Brigadeiro", desc: "Brigadeiro cremoso com granulado de chocolate.", selos: ["Favorita"], base: "chocolate", cobertura: ["granulado"] },
        { id: "romeu-julieta", nome: "Romeu e Julieta", desc: "Goiabada cremosa com mussarela derretida.", selos: [], base: "doce", cobertura: ["goiabada"] }
      ]
    },
    {
      id: "bebidas",
      nome: "Bebidas",
      icone: "🥤",
      descricao: "Bem geladas.",
      tipo: "simples",
      itens: [
        { id: "coca-2l", nome: "Coca-Cola 2L", desc: "Original ou Zero.", preco: 15, opcoes: ["Original", "Zero"], visual: { tipo: "garrafa", cor: "#b3261e" } },
        { id: "guarana-2l", nome: "Guaraná Antarctica 2L", desc: "Original ou Zero.", preco: 13, opcoes: ["Original", "Zero"], visual: { tipo: "garrafa", cor: "#2e7d32" } },
        { id: "guarana-1l", nome: "Guaraná Antarctica 1L", desc: "Garrafa de 1 litro.", preco: 9, visual: { tipo: "garrafa", cor: "#2e7d32" } },
        { id: "lata", nome: "Refrigerante Lata 350ml", desc: "Coca-Cola, Coca Zero, Guaraná, Fanta Laranja ou Sprite.", preco: 6, opcoes: ["Coca-Cola", "Coca Zero", "Guaraná", "Fanta Laranja", "Sprite"], visual: { tipo: "lata", cor: "#c62828" } },
        { id: "suco", nome: "Suco Natural 500ml", desc: "Feito na hora.", preco: 9, opcoes: ["Laranja", "Maracujá", "Acerola", "Cupuaçu"], visual: { tipo: "copo", cor: "#f39c12" } },
        { id: "agua", nome: "Água Mineral 500ml", desc: "Com ou sem gás.", preco: 4, opcoes: ["Sem gás", "Com gás"], visual: { tipo: "garrafa", cor: "#4fa3d9" } }
      ]
    }
  ]
};
