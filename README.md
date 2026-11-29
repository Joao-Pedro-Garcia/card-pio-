# Cardápios digitais

Cardápios digitais em HTML, CSS e JavaScript puros: sem framework, sem etapa de build, sem mensalidade e sem comissão de aplicativo. O cliente monta a pizza e envia o pedido direto para o WhatsApp da loja.

## Demonstração: Carneiros Pizzaria (`carneiros/`)

O diferencial é o **montador**: o cliente escolhe o sabor e vê a pizza sendo construída na tela (massa → molho → queijo → ingredientes → finalização), com o preço atualizado em tempo real.

### Identidade visual "Forno & Tijolo"
- **Cores:** vermelho queimado, tijolo, café, creme e detalhes dourados.
- **Tipografia:** três estilos de cartaz, todos com licença livre e guardados localmente em `fontes/`.
  - **Oswald:** caixa-alta fina.
  - **Kaushan Script:** pincel.
  - **Anton:** caixa-alta pesada.
  - **Manrope:** textos corridos.
- **Composições inspiradas em anúncios de pizzaria:**
  - cartaz dividido entre pedra escura e painel colorido;
  - pizza fatiada com uma fatia afastada;
  - grãos de pimenta e farinha na mesa;
  - palavra gigante cortada na base;
  - linhas finas com pontos.

### Estrutura
```
carneiros/
├── index.html
├── css/estilo.css        identidade visual, layout, animações
├── css/fontes.css        fontes locais
├── fontes/               arquivos .woff2 (subconjunto latin)
├── js/dados.js           ÚNICA fonte de dados: sabores, ingredientes, preços, tamanhos, bordas, loja
├── js/nucleo.js          índices, preços, horário, carrinho, janelas, avisos
├── js/pizza/visual.js    sistema de camadas da pizza (SVG)
├── js/montador.js        fluxo Sabor → Tamanho → Montagem → Carrinho
├── js/carrinho.js        carrinho editável, checkout e WhatsApp
├── js/app.js             página inicial (hero, vitrines, combos, informações)
└── testes/teste-fluxo.js teste automatizado de ponta a ponta (Playwright)
```

### Sistema de camadas da pizza (`js/pizza/visual.js`)
- **Componentes de camada:**
  - `PizzaBase`: massa com textura iluminada, manchas de forno e borda recheada.
  - `PizzaSauce`: molho.
  - `PizzaCheese`: queijo derretido com brilho e bolhas tostadas.
  - `PizzaTopping`: cada ingrediente espalhado naturalmente, com posição, rotação e escala variadas.
  - `PizzaFinalization`: orégano, canela, fios.
- **`montar()`** junta tudo e devolve o SVG e a ordem da animação.
- **Miniaturas:** são desenhadas uma vez, convertidas para WebP e reaproveitadas.
- **Novo ingrediente:** desenhe-o em `DESENHOS` (`visual.js`) e cadastre-o em `ingredientes` (`dados.js`).
- **Novo sabor:** basta uma entrada em `sabores` (`dados.js`).

### Fotos reais (opcional)
Coloque as fotos em `carneiros/img/` (WebP de preferência) e informe-as em `dados.js`, por exemplo `fotos: { calabresa: "img/calabresa.webp" }`. As vitrines do cardápio passam a usar a foto. O montador continua usando a pizza em camadas.

### Rodar o teste
```
node carneiros/testes/teste-fluxo.js [pasta-para-capturas]
```
O teste sobe um servidor local e verifica:
- 7 larguras de tela, sem rolagem horizontal;
- console sem erros;
- sabores e preços exatos;
- vitrines e montador (camadas, animação, tamanhos, borda, meio a meio, quantidade);
- carrinho: editar, quantidade e remover;
- checkout com taxa por bairro;
- mensagem do WhatsApp;
- persistência do carrinho.

### Ver localmente
Abra `carneiros/index.html` no navegador, ou sirva a pasta com qualquer servidor estático. Para publicar, use GitHub Pages.

## ⚠️ Antes de publicar
A demonstração usa o nome e os contatos públicos da pizzaria. Sabores além de calabresa, frango com catupiry, portuguesa e banana com canela, além de preços, horários, taxas e promoções, são **ilustrativos**. Publique com o nome da loja só depois que o dono aprovar e confirmar:
- [ ] Número do WhatsApp que recebe pedidos (está (63) 99279-5060, tirado do registro do CNPJ)
- [ ] Número exato na Av. Anhanguera (as fontes citam 233, 235 e 518)
- [ ] Cardápio, preços, bordas e combos reais
- [ ] Dias e horários de funcionamento, taxas de entrega, promoções
- [ ] Logo e fotos, se ele tiver
