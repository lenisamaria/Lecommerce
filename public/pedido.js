// public/pedido.js
// Entrada: id do pedido na URL (pedido.html?id=1).
// Saída: confirmação com status, itens, valores, endereço e forma de pagamento.
const area = document.getElementById('pedido');
const idPedido = new URLSearchParams(location.search).get('id');

if (!getToken()) location.href = 'login.html';

const STATUS = {
  pago: 'Pagamento aprovado',
  aguardando_pagamento: 'Aguardando pagamento',
};
const METODO = { pix: 'Pix', cartao: 'Cartão', boleto: 'Boleto' };

function linhaValor(rotulo, valor, classe) {
  const linha = el('div', undefined, 'valor ' + (classe || ''));
  linha.append(el('span', rotulo), el('span', valor));
  return linha;
}

async function carregar() {
  const r = await fetchAuth('/api/pedidos/' + idPedido);
  if (r.status === 401) { location.href = 'login.html'; return; }
  if (!r.ok) { area.appendChild(el('p', 'Pedido não encontrado.')); return; }
  const p = await r.json();

  area.appendChild(el('h2', `Pedido #${p.id}`));
  area.appendChild(el('p', STATUS[p.status] || p.status, p.status === 'pago' ? 'mensagem ok' : 'mensagem'));
  if (p.status === 'aguardando_pagamento') {
    area.appendChild(el('p', 'Boleto gerado (simulado). O pedido será liberado após a confirmação do pagamento.'));
  }

  p.itens.forEach((i) => {
    const nome = i.nome_produto + (i.descricao_variacao ? ` (${i.descricao_variacao})` : '');
    area.appendChild(linhaValor(`${i.quantidade}x ${nome}`, reais(i.preco_unitario * i.quantidade)));
  });

  area.appendChild(linhaValor('Subtotal', reais(p.subtotal)));
  if (p.desconto > 0) area.appendChild(linhaValor(`Cupom ${p.cupom_codigo}`, '- ' + reais(p.desconto), 'desconto'));
  area.appendChild(linhaValor('Frete', reais(p.valor_frete)));
  area.appendChild(linhaValor('Total', reais(p.total), 'total'));

  area.appendChild(el('p', `Entrega: ${p.endereco_entrega} (CEP ${p.cep})`));
  area.appendChild(el('p', `Pagamento: ${METODO[p.metodo_pagamento]} · transação ${p.codigo_transacao}`));
}

carregar();