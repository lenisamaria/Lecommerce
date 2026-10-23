// public/produto.js
// Entrada: o id do produto na URL (produto.html?id=1).
// Saída: tela com detalhes, escolha de variação e botão de adicionar ao carrinho.

const idProduto = new URLSearchParams(location.search).get('id');
const area = document.getElementById('produto');

// Entrada: variação. Saída: texto como "Vermelho" ou "Floral" (vazio se não houver opção)
const rotulo = (v) => [v.cor, v.fragrancia].filter(Boolean).join(' / ');

async function carregar() {
  const r = await fetch('/api/produtos/' + idProduto);
  if (!r.ok) {
    area.appendChild(el('p', 'Produto não encontrado.'));
    return;
  }
  const p = await r.json();
  document.title = p.nome;

  area.appendChild(el('h2', p.nome));
  area.appendChild(el('div', `${p.marca} · ${p.tamanho} · ${p.categoria}`));
  area.appendChild(el('p', p.descricao));
  area.appendChild(el('div', reais(p.preco), 'preco'));

  // RN02: se nenhuma variação tem estoque, mostra "indisponível" no lugar do botão
  const comEstoque = p.variacoes.filter((v) => v.quantidade_estoque > 0);
  if (comEstoque.length === 0) {
    area.appendChild(el('p', 'Produto indisponível no momento', 'indisponivel'));
    return;
  }

  const temOpcoes = p.variacoes.some((v) => rotulo(v) !== '');
  const select = document.createElement('select');
  const botao = el('button', 'Adicionar ao carrinho');
  const msg = el('p', '', 'mensagem');

  if (temOpcoes) {
    // RS002, alternativa 1: opção obrigatória antes de habilitar o botão
    const ph = el('option', 'Escolha uma opção');
    ph.value = '';
    ph.selected = true;
    select.appendChild(ph);
    p.variacoes.forEach((v) => {
      const op = el('option', rotulo(v) + (v.quantidade_estoque === 0 ? ' (indisponível)' : ''));
      op.value = v.id;
      op.disabled = v.quantidade_estoque === 0; // variação sem estoque não pode ser escolhida
      select.appendChild(op);
    });
    botao.disabled = true;
    select.addEventListener('change', () => { botao.disabled = select.value === ''; });
    area.appendChild(select);
  }

  botao.addEventListener('click', async () => {
    // Sem opções: usa a única variação existente
    const variacaoId = temOpcoes ? select.value : comEstoque[0].id;
    const carrinhoId = await obterCarrinhoId();
    const resp = await fetch(`/api/carrinho/${carrinhoId}/itens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variacao_id: Number(variacaoId), quantidade: 1 }),
    });
    const dados = await resp.json();
    if (resp.ok) {
      msg.textContent = 'Adicionado ao carrinho!';
      msg.className = 'mensagem ok';
      atualizarContador();
    } else {
      msg.textContent = dados.erro; // ex.: "Só há 3 unidade(s) em estoque"
      msg.className = 'mensagem erro';
    }
  });

  area.appendChild(botao);
  area.appendChild(msg);
}

carregar();