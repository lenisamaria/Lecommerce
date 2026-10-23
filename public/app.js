// public/app.js
// Busca os dados na API e desenha a tela. Não precisa de nenhuma biblioteca.

const lista = document.getElementById('lista');
const selCategorias = document.getElementById('categorias');
const inputBusca = document.getElementById('busca');

// Carrega as categorias no <select>
async function carregarCategorias() {
  const cats = await (await fetch('/api/categorias')).json();
  cats.forEach((c) => {
    const op = el('option', c.nome);
    op.value = c.id;
    selCategorias.appendChild(op);
  });
}

// Carrega os produtos conforme o filtro atual e desenha os cards
async function carregarProdutos() {
  const params = new URLSearchParams();
  if (selCategorias.value) params.set('categoria', selCategorias.value);
  if (inputBusca.value.trim()) params.set('busca', inputBusca.value.trim());

  const produtos = await (await fetch('/api/produtos?' + params)).json();
  lista.innerHTML = '';

  if (produtos.length === 0) {
    lista.appendChild(el('p', 'Nenhum produto encontrado.'));
    return;
  }

  produtos.forEach((p) => {
    const card = el('div', undefined, 'card');
    card.appendChild(el('div', '💄', 'foto')); // placeholder até termos fotos
    card.appendChild(el('h3', p.nome));
    card.appendChild(el('div', `${p.marca} · ${p.tamanho}`));
    card.appendChild(el('div', reais(p.preco), 'preco'));
    // RN02: sem estoque => mostra "Indisponível" no lugar do botão de compra
    if (p.disponivel) {
      const link = el('a', 'Ver produto', 'botao');
      link.href = 'produto.html?id=' + p.id;
      card.appendChild(link);
    } else {
      card.appendChild(el('div', 'Indisponível', 'indisponivel'));
    }
    lista.appendChild(card);
  });
}

document.getElementById('btn-buscar').addEventListener('click', carregarProdutos);
selCategorias.addEventListener('change', carregarProdutos);
inputBusca.addEventListener('keydown', (e) => { if (e.key === 'Enter') carregarProdutos(); });

carregarCategorias();
carregarProdutos();