# Cardápios digitais

Cardápios digitais em HTML/CSS/JS puro: sem servidor, sem mensalidade e sem comissão de aplicativo. O cliente monta o pedido e envia direto para o WhatsApp da loja.

## Demonstrações

| Pasta | Loja | Situação |
|---|---|---|
| [`carneiros/`](carneiros/) | Carneiros Pizzaria · Araguaína-TO | Demonstração para prospecção |

### Funcionalidades
- Status **Aberto/Fechado** automático pelo horário de Araguaína
- Busca por sabor ou ingrediente; abas de categoria que acompanham a rolagem
- Pizzas com 4 tamanhos, **meio a meio** (vale o sabor mais caro), bordas recheadas e observações
- Combos, bebidas com opções (Original/Zero, sabores)
- Carrinho salvo no aparelho; entrega ou retirada; Pix/cartão/dinheiro com troco
- Pedido mínimo validado; mensagem pronta enviada pelo WhatsApp
- Ilustrações das pizzas geradas por código (não precisa de fotos)
- Funciona no celular e no computador

### Como editar
Tudo que muda no dia a dia fica em **`carneiros/dados.js`**: preços, sabores, horários, telefones e taxa.
Para tirar a faixa "Demonstração", troque `demonstracao: true` por `false`.

### Ver localmente
Abra `carneiros/index.html` no navegador.

## ⚠️ Antes de publicar
A demonstração usa o nome e os contatos públicos da pizzaria, mas **os sabores (além de calabresa, frango com catupiry, portuguesa e banana com canela), os preços e os dias de funcionamento são ilustrativos**.
Publique um site com o nome da loja só depois que o dono aprovar e confirmar:
- [ ] Número do WhatsApp que recebe pedidos (está (63) 99279-5060, tirado do registro do CNPJ)
- [ ] Número exato na Av. Anhanguera (as fontes citam 233, 235 e 518)
- [ ] Cardápio, preços, bordas e combos reais
- [ ] Dias e horários de funcionamento, taxa de entrega
- [ ] Logo e fotos, se ele tiver
