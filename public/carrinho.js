// public/carrinho.js
// Entrada: o id do carrinho guardado no navegador.
// Saída: lista de itens com quantidade editável, botão remover e total.

const area = document.getElementById('carrinho');

// Envia uma alteração e redesenha a tela. Se o servidor recusar, mostra o motivo.
async function enviar(url, metodo, corpo) {
  const r = await fetch(url, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  if (!r.ok) alert((await r.json()).erro); // ex.: "Só há 3 unidade(s) em estoque"
  carregar();
}

async function carregar() {
  area.innerHTML = '';
  const id = localStorage.getItem('carrinhoId');
  let c = null;
  if (id) {
    const r = await fetch('/api/carrinho/' + id);
    if (r.ok) c = await r.json();
  }

  if (!c || c.itens.length === 0) {
    area.appendChild(el('p', 'Seu carrinho está vazio.'));
    atualizarContador();
    return;
  }

  c.itens.forEach((item) => {
    const linha = el('div', undefined, 'linha');

    const info = el('div');
    info.appendChild(el('strong', item.nome));
    if (item.variacao) info.appendChild(el('div', item.variacao));
    info.appendChild(el('div', reais(item.preco) + ' cada'));

    const qtd = document.createElement('input');
    qtd.type = 'number';
    qtd.min = 1;
    qtd.max = item.estoque;
    qtd.value = item.quantidade;
    qtd.addEventListener('change', () =>
      enviar(`/api/carrinho/${c.id}/itens/${item.item_id}`, 'PATCH', { quantidade: Number(qtd.value) })
    );

    const remover = el('button', 'Remover');
    remover.addEventListener('click', () =>
      enviar(`/api/carrinho/${c.id}/itens/${item.item_id}`, 'DELETE')
    );

    linha.append(info, qtd, el('div', reais(item.subtotal), 'preco'), remover);
    area.appendChild(linha);
  });

  area.appendChild(el('h3', 'Total: ' + reais(c.total)));

  const finalizar = el('button', 'Finalizar compra');   // <- esta linha CRIA o botão
  finalizar.addEventListener('click', () => {
    if (!getToken()) {
      // RS001: cliente não autenticado vai para o login; o carrinho continua guardado
      location.href = 'login.html?voltar=carrinho.html';
      return;
    }
    finalizar.addEventListener('click', () => {
      if (!getToken()) {
        location.href = 'login.html?voltar=carrinho.html';
        return;
      }
      location.href = 'checkout.html'; // <- trocou o alert por esta linha
    });
  });
  area.appendChild(finalizar);                           // <- e esta coloca na tela

  atualizarContador();
}

carregar();