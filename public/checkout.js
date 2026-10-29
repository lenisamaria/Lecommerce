// public/checkout.js
// Entrada: CEP e cupom digitados pelo cliente.
// Saída: resumo do pedido calculado PELO SERVIDOR (itens, desconto, frete e total).

// Sem login, não entra no checkout (RN04: login exigido na finalização da compra)
if (!getToken()) location.href = 'login.html?voltar=checkout.html';

const carrinhoId = localStorage.getItem('carrinhoId');
if (!carrinhoId) location.href = 'carrinho.html';

const inputCep = document.getElementById('cep');
const inputCupom = document.getElementById('cupom');
const msgCep = document.getElementById('msg-cep');
const msgCupom = document.getElementById('msg-cupom');

// Cria uma linha "rótulo ........ valor"
function linhaValor(rotulo, valor, classe) {
  const linha = el('div', undefined, 'valor ' + (classe || ''));
  linha.append(el('span', rotulo), el('span', valor));
  return linha;
}

// Pede o resumo ao servidor com o CEP e o cupom atuais e redesenha a tela.
async function atualizar() {
  const r = await fetchAuth('/api/checkout/resumo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      carrinho_id: carrinhoId,
      cep: inputCep.value,
      cupom: inputCupom.value.trim(),
    }),
  });

  if (r.status === 401) { location.href = 'login.html?voltar=checkout.html'; return; } // sessão expirou
  const d = await r.json();
  if (!r.ok) { document.getElementById('itens').textContent = d.erro; return; }

  // Itens
  const itens = document.getElementById('itens');
  itens.innerHTML = '';
  d.itens.forEach((i) => {
    const nome = i.nome + (i.variacao ? ` (${i.variacao})` : '');
    itens.appendChild(linhaValor(`${i.quantidade}x ${nome}`, reais(i.subtotal)));
  });

  // Valores
  const valores = document.getElementById('valores');
  valores.innerHTML = '';
  valores.appendChild(linhaValor('Subtotal', reais(d.subtotal)));
  if (d.desconto) valores.appendChild(linhaValor(`Cupom ${d.desconto.codigo}`, '- ' + reais(d.desconto.valor), 'desconto'));
  valores.appendChild(linhaValor('Frete', d.frete ? reais(d.frete.valor) : 'informe o CEP'));
  valores.appendChild(linhaValor('Total', reais(d.total), 'total'));

  // Mensagens
  msgCep.className = 'mensagem ' + (d.erros.cep ? 'erro' : 'ok');
  msgCep.textContent = d.erros.cep || (d.frete ? `Entrega em até ${d.frete.prazo_dias_uteis} dias úteis` : '');
  msgCupom.className = 'mensagem ' + (d.erros.cupom ? 'erro' : 'ok');
  msgCupom.textContent = d.erros.cupom || (d.desconto ? 'Cupom aplicado!' : '');
  document.getElementById('avisos').textContent = d.avisos.join(' | ');
}

document.getElementById('btn-cep').addEventListener('click', atualizar);
document.getElementById('btn-cupom').addEventListener('click', atualizar);
atualizar(); // já mostra o resumo ao abrir a página

// Confirmar pedido
// Entrada: CEP, cupom, endereço e forma de pagamento escolhidos.
// Saída: pedido criado e redirecionamento para a página de confirmação.
document.getElementById('btn-confirmar').addEventListener('click', async () => {
  const btn = document.getElementById('btn-confirmar');
  const msg = document.getElementById('msg-pedido');
  msg.textContent = '';
  btn.disabled = true; // evita criar dois pedidos com clique duplo

  try {
    const metodo = document.querySelector('input[name="pagamento"]:checked').value;
    const r = await fetchAuth('/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        carrinho_id: carrinhoId,
        cep: inputCep.value,
        cupom: inputCupom.value.trim(),
        endereco: document.getElementById('endereco').value,
        metodo_pagamento: metodo,
      }),
    });
    if (r.status === 401) { location.href = 'login.html?voltar=checkout.html'; return; }

    const d = await r.json();
    if (!r.ok) { msg.textContent = d.erro; btn.disabled = false; return; }

    localStorage.removeItem('carrinhoId'); // o carrinho foi esvaziado no servidor
    location.href = 'pedido.html?id=' + d.pedido_id;
  } catch (err) {
    console.error(err);
    msg.textContent = 'Erro inesperado. Abra o console (F12) para ver detalhes.';
    btn.disabled = false;
  }
});