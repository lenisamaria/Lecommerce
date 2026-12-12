// public/conta.js
// Página "Minha conta": dados do cliente, histórico de pedidos (com link para avaliar) e exclusão de conta (LGPD).

// Sem login, volta para o login e depois retorna para cá
if (!getToken()) location.href = 'login.html?voltar=conta.html';

const STATUS = { pago: 'Pagamento aprovado', aguardando_pagamento: 'Aguardando pagamento' };
const METODO = { pix: 'Pix', cartao: 'Cartão', boleto: 'Boleto' };

async function carregar() {
  const r = await fetchAuth('/api/conta');
  if (r.status === 401) { localStorage.removeItem('token'); location.href = 'login.html?voltar=conta.html'; return; }
  const { cliente, pedidos } = await r.json();

  // ----- Dados -----
  const dados = document.getElementById('dados');
  dados.innerHTML = '';
  dados.appendChild(el('p', `Nome: ${cliente.nome}`));
  dados.appendChild(el('p', `E-mail: ${cliente.email}`));
  dados.appendChild(el('p', `Consentimento LGPD registrado em ${new Date(cliente.consentimento_em).toLocaleDateString('pt-BR')}`, 'detalhe'));

  // ----- Pedidos -----
  const box = document.getElementById('pedidos');
  box.innerHTML = '';
  if (pedidos.length === 0) {
    box.appendChild(el('p', 'Você ainda não fez nenhum pedido.'));
    return;
  }
  pedidos.forEach((p) => {
    const card = el('div', undefined, 'pedido-card');

    const topo = el('div', undefined, 'pedido-topo');
    const titulo = el('a', `Pedido #${p.id}`);
    titulo.href = 'pedido.html?id=' + p.id;
    topo.append(
      titulo,
      el('span', new Date(p.criado_em).toLocaleDateString('pt-BR'), 'detalhe'),
      el('span', `${METODO[p.metodo_pagamento]} · ${reais(p.total)}`, 'detalhe'),
      el('span', STATUS[p.status] || p.status, p.status === 'pago' ? 'mensagem ok' : 'mensagem')
    );
    card.appendChild(topo);

    p.itens.forEach((i) => {
      const linha = el('div', undefined, 'pedido-item');
      const nome = i.nome_produto + (i.descricao_variacao ? ` (${i.descricao_variacao})` : '');
      linha.appendChild(el('span', `${i.quantidade}x ${nome}`));
      // RN01: só pedidos com pagamento confirmado liberam a avaliação
      if (p.status === 'pago') {
        const avaliar = el('a', 'Avaliar produto', 'botao');
        avaliar.href = `produto.html?id=${i.produto_id}#avaliacoes`;
        linha.appendChild(avaliar);
      }
      card.appendChild(linha);
    });

    // SIMULAÇÃO do pagamento do boleto (em um sistema real, o gateway avisaria o servidor)
    if (p.status === 'aguardando_pagamento') {
      const pagar = el('button', 'Simular pagamento do boleto', 'secundario');
      pagar.type = 'button';
      pagar.addEventListener('click', async () => {
        const resp = await fetchAuth(`/api/pedidos/${p.id}/simular-pagamento`, { method: 'POST' });
        if (resp.ok) carregar();
      });
      card.appendChild(pagar);
    }
    box.appendChild(card);
  });
}

// ----- Exclusão de conta (LGPD) -----
const btnExcluir = document.getElementById('btn-excluir');
const msgExclusao = document.getElementById('msg-exclusao');

btnExcluir.addEventListener('click', async () => {
  msgExclusao.className = 'mensagem erro';
  const senha = document.getElementById('senha-exclusao').value;
  if (!senha) { msgExclusao.textContent = 'Digite a sua senha para confirmar.'; return; }
  if (!document.getElementById('ciente').checked) {
    msgExclusao.textContent = 'Marque a confirmação para continuar.';
    return;
  }

  btnExcluir.disabled = true; // evita dois cliques seguidos
  try {
    const r = await fetchAuth('/api/conta/exclusao', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senha }),
    });
    if (r.status === 401) { location.href = 'login.html?voltar=conta.html'; return; } // sessão expirou
    const d = await r.json();
    if (!r.ok) { msgExclusao.textContent = d.erro; btnExcluir.disabled = false; return; } // ex.: "Senha incorreta"

    // Sucesso: limpa o que está guardado no navegador e despede-se
    localStorage.removeItem('token');
    localStorage.removeItem('carrinhoId');
    const main = document.querySelector('main');
    main.innerHTML = '';
    main.appendChild(el('h2', 'Conta excluída'));
    main.appendChild(el('p', 'Os seus dados pessoais foram eliminados. Você será levada para a página inicial.'));
    setTimeout(() => { location.href = 'index.html'; }, 4000);
  } catch (err) {
    console.error(err);
    msgExclusao.textContent = 'Erro inesperado. Tente novamente.';
    btnExcluir.disabled = false;
  }
});

carregar();
