// public/produto.js
// Entrada: o id do produto na URL (produto.html?id=1).
// Saída: página do produto com imagem, opções (cores/fragrâncias), quantidade e botão de adicionar ao carrinho.

const idProduto = new URLSearchParams(location.search).get('id');
const area = document.getElementById('produto');

// Entrada: variação. Saída: texto como "Vermelho Amalfi" ou "Limão Siciliano" (vazio se não houver opção)
const rotulo = (v) => [v.cor, v.fragrancia].filter(Boolean).join(' / ');

async function carregar() {
  const r = await fetch('/api/produtos/' + idProduto);
  if (!r.ok) {
    area.appendChild(el('p', 'Produto não encontrado.'));
    return;
  }
  const p = await r.json();
  document.title = `${p.marca} ${p.nome} | LeBeauty`;

  const pagina = el('div', undefined, 'produto-pagina');

  // Coluna da imagem
  const colImg = el('div', undefined, 'produto-imagem');
  const img = document.createElement('img');
  img.src = p.imagem || '';
  img.alt = `${p.marca} ${p.nome}`;
  colImg.appendChild(img);

  // Coluna das informações
  const info = el('div', undefined, 'produto-info');
  info.appendChild(el('div', p.marca, 'marca'));
  info.appendChild(el('h2', p.nome));
  info.appendChild(el('div', `${p.tamanho} · ${p.categoria}`, 'detalhe'));
  const linhaNota = el('a', '', 'resumo-nota'); // preenchida quando as avaliações carregam
  linhaNota.href = '#avaliacoes';
  info.appendChild(linhaNota);
  info.appendChild(el('div', reais(p.preco), 'preco preco-grande'));
  info.appendChild(el('p', p.descricao));

  pagina.append(colImg, info);
  area.appendChild(pagina);
  montarAvaliacoes(p, linhaNota); // seção de avaliações, logo abaixo do produto

  // RN02: se nenhuma variação tem estoque, mostra "indisponível" no lugar do botão
  const comEstoque = p.variacoes.filter((v) => v.quantidade_estoque > 0);
  if (comEstoque.length === 0) {
    info.appendChild(el('p', 'Produto indisponível no momento', 'indisponivel'));
    return;
  }

  const temOpcoes = p.variacoes.some((v) => rotulo(v) !== '');
  let escolhida = temOpcoes ? null : comEstoque[0]; // variação escolhida pelo cliente

  const aviso = el('div', '', 'estoque-aviso');
  const msg = el('p', '', 'mensagem');
  const botao = el('button', 'Adicionar ao carrinho');
  const qtd = document.createElement('input');
  qtd.type = 'number';
  qtd.min = 1;
  qtd.value = 1;

  // Atualiza botão, limite de quantidade e aviso de estoque conforme a opção escolhida
  function atualizarSelecao() {
    botao.disabled = !escolhida;
    qtd.disabled = !escolhida;
    if (!escolhida) { aviso.textContent = ''; return; }
    const estoque = escolhida.quantidade_estoque;
    qtd.max = estoque;
    if (Number(qtd.value) > estoque) qtd.value = estoque;
    aviso.textContent = estoque <= 5 ? `Restam apenas ${estoque} unidade(s)` : '';
  }

  if (temOpcoes) {
    // RS002, alternativa 1: opção obrigatória antes de habilitar o botão
    info.appendChild(el('div', 'Escolha uma opção:', 'rotulo-opcao'));
    const grupo = el('div', undefined, 'chips');
    p.variacoes.forEach((v) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      if (v.cor_hex) {
        const bolinha = el('span', undefined, 'bolinha');
        bolinha.style.background = v.cor_hex;
        chip.appendChild(bolinha);
      }
      chip.appendChild(document.createTextNode(rotulo(v)));
      if (v.quantidade_estoque === 0) {
        chip.disabled = true; // variação sem estoque não pode ser escolhida
        chip.classList.add('esgotado');
        chip.title = 'Indisponível';
      }
      chip.addEventListener('click', () => {
        escolhida = v;
        grupo.querySelectorAll('.chip').forEach((c) => c.classList.remove('ativo'));
        chip.classList.add('ativo');
        atualizarSelecao();
      });
      grupo.appendChild(chip);
    });
    info.appendChild(grupo);
  }

  const linhaCompra = el('div', undefined, 'linha-compra');
  const rotQtd = el('label', 'Quantidade ', 'quantidade');
  rotQtd.appendChild(qtd);
  linhaCompra.append(rotQtd, botao);
  info.append(aviso, linhaCompra, msg);
  atualizarSelecao();

  botao.addEventListener('click', async () => {
    const quantidade = Number(qtd.value);
    if (!Number.isInteger(quantidade) || quantidade < 1) {
      msg.textContent = 'Informe uma quantidade válida';
      msg.className = 'mensagem erro';
      return;
    }
    const carrinhoId = await obterCarrinhoId();
    const resp = await fetch(`/api/carrinho/${carrinhoId}/itens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variacao_id: escolhida.id, quantidade }),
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
}

// =====================================================================
// AVALIAÇÕES (RF05): nota média, lista com filtro por estrelas e formulário
// =====================================================================

// Entrada: o produto e o elemento da nota resumida (no topo da página).
// Saída: monta a seção "Avaliações" no fim da página.
function montarAvaliacoes(p, linhaNota) {
  const secao = document.createElement('section');
  secao.id = 'avaliacoes';
  secao.className = 'avaliacoes';
  secao.appendChild(el('h2', 'Avaliações'));

  const resumoBox = el('div', undefined, 'resumo-avaliacoes');
  const filtroBox = el('div', undefined, 'chips filtro-notas');
  const formBox = el('div', undefined, 'form-avaliacao');
  const listaBox = el('div', undefined, 'lista-avaliacoes');
  secao.append(resumoBox, formBox, filtroBox, listaBox);
  area.appendChild(secao);

  let filtroNota = ''; // '' = todas; ou 1 a 5 (RNF07: filtro por quantidade de estrelas)

  // Busca resumo e lista na API e redesenha tudo
  async function carregarLista() {
    const url = `/api/produtos/${p.id}/avaliacoes` + (filtroNota ? `?nota=${filtroNota}` : '');
    const { resumo, avaliacoes } = await (await fetch(url)).json();
    desenharResumo(resumo);
    desenharFiltros(resumo);
    desenharLista(avaliacoes);
  }

  function desenharResumo(resumo) {
    resumoBox.innerHTML = '';
    if (resumo.total === 0) {
      resumoBox.appendChild(el('p', 'Este produto ainda não tem avaliações.'));
      linhaNota.textContent = 'Sem avaliações ainda';
      return;
    }
    resumoBox.append(
      el('div', notaTexto(resumo.media), 'nota-grande'),
      el('div', estrelasTexto(resumo.media), 'estrelas estrelas-grandes'),
      el('div', `${resumo.total} ${resumo.total > 1 ? 'avaliações' : 'avaliação'}`, 'detalhe')
    );
    linhaNota.textContent = `${estrelasTexto(resumo.media)}  ${notaTexto(resumo.media)} · ${resumo.total} ${resumo.total > 1 ? 'avaliações' : 'avaliação'}`;
  }

  // Botões "Todas · 5★ · 4★ ..." com a quantidade de cada nota
  function desenharFiltros(resumo) {
    filtroBox.innerHTML = '';
    if (resumo.total === 0) return;
    const opcoes = [['', `Todas (${resumo.total})`]];
    for (let n = 5; n >= 1; n--) opcoes.push([n, `${n} ★ (${resumo.distribuicao[n]})`]);
    opcoes.forEach(([valor, texto]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (filtroNota === valor ? ' ativo' : '');
      b.textContent = texto;
      b.addEventListener('click', () => { filtroNota = valor; carregarLista(); });
      filtroBox.appendChild(b);
    });
  }

  function desenharLista(avaliacoes) {
    listaBox.innerHTML = '';
    if (avaliacoes.length === 0) {
      if (filtroNota) listaBox.appendChild(el('p', 'Nenhuma avaliação com essa nota.'));
      return;
    }
    avaliacoes.forEach((a) => {
      const item = el('div', undefined, 'avaliacao');
      const topo = el('div', undefined, 'avaliacao-topo');
      topo.append(
        el('span', estrelasTexto(a.nota), 'estrelas'),
        el('strong', a.autor),
        el('span', new Date(a.data).toLocaleDateString('pt-BR'), 'detalhe')
      );
      item.appendChild(topo);
      if (a.comentario) item.appendChild(el('p', a.comentario)); // textContent: sem risco de XSS
      listaBox.appendChild(item);
    });
  }

  // Formulário: só aparece para quem comprou o produto (RN01 / RS003)
  async function montarFormulario() {
    formBox.innerHTML = '';

    const pedirLogin = () => {
      const entrar = el('a', 'Entre na sua conta', 'botao');
      entrar.href = 'login.html';
      formBox.append(el('p', 'Quem já comprou este produto pode avaliá-lo.'), entrar);
    };
    if (!getToken()) { pedirLogin(); return; }

    const r = await fetchAuth(`/api/produtos/${p.id}/minha-avaliacao`);
    if (r.status === 401) { localStorage.removeItem('token'); pedirLogin(); return; }
    const { pode_avaliar, avaliacao } = await r.json();

    if (!pode_avaliar) {
      formBox.appendChild(el('p', 'Somente clientes que compraram este produto (com pagamento confirmado) podem avaliá-lo.', 'nota-regra'));
      return;
    }

    let nota = avaliacao ? avaliacao.nota : 0;
    let jaAvaliou = Boolean(avaliacao);

    formBox.appendChild(el('h3', 'Sua avaliação'));

    // Cinco estrelas clicáveis
    const entradaEstrelas = el('div', undefined, 'entrada-estrelas');
    entradaEstrelas.setAttribute('role', 'group');
    entradaEstrelas.setAttribute('aria-label', 'Sua nota');
    const botoes = [1, 2, 3, 4, 5].map((n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'estrela';
      b.textContent = '★';
      b.setAttribute('aria-label', `${n} estrela${n > 1 ? 's' : ''}`);
      b.addEventListener('click', () => { nota = n; entradaEstrelas.classList.remove('com-erro'); pintar(); });
      entradaEstrelas.appendChild(b);
      return b;
    });
    const pintar = () => botoes.forEach((b, i) => b.classList.toggle('ligada', i < nota));
    pintar();

    const comentario = document.createElement('textarea');
    comentario.rows = 4;
    comentario.maxLength = 1000;
    comentario.placeholder = 'Conte como foi a sua experiência (opcional)';
    comentario.value = avaliacao && avaliacao.comentario ? avaliacao.comentario : '';

    const enviar = el('button', jaAvaliou ? 'Atualizar avaliação' : 'Enviar avaliação');
    const excluir = el('button', 'Excluir minha avaliação', 'secundario');
    excluir.type = 'button';
    excluir.hidden = !jaAvaliou;
    const msg = el('p', '', 'mensagem');
    const botoesForm = el('div', undefined, 'linha-compra');
    botoesForm.append(enviar, excluir);

    enviar.addEventListener('click', async () => {
      msg.textContent = '';
      // RNF07: erro claro se tentar enviar sem escolher a nota
      if (nota < 1) {
        entradaEstrelas.classList.add('com-erro');
        msg.textContent = 'Selecione uma nota de 1 a 5 estrelas';
        msg.className = 'mensagem erro';
        return;
      }
      enviar.disabled = true;
      try {
        const resp = await fetchAuth(`/api/produtos/${p.id}/avaliacao`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nota, comentario: comentario.value }),
        });
        if (resp.status === 401) { msg.textContent = 'Sua sessão expirou. Entre novamente.'; msg.className = 'mensagem erro'; return; }
        const dados = await resp.json();
        if (!resp.ok) { msg.textContent = dados.erro; msg.className = 'mensagem erro'; return; }
        msg.textContent = 'Avaliação salva! Obrigada.';
        msg.className = 'mensagem ok';
        jaAvaliou = true;
        enviar.textContent = 'Atualizar avaliação';
        excluir.hidden = false;
        await carregarLista(); // a nova média aparece na hora (RNF05)
      } finally {
        enviar.disabled = false;
      }
    });

    excluir.addEventListener('click', async () => {
      const resp = await fetchAuth(`/api/produtos/${p.id}/avaliacao`, { method: 'DELETE' });
      if (!resp.ok) return;
      nota = 0; comentario.value = ''; jaAvaliou = false;
      pintar();
      enviar.textContent = 'Enviar avaliação';
      excluir.hidden = true;
      msg.textContent = 'Avaliação excluída.';
      msg.className = 'mensagem';
      await carregarLista();
    });

    formBox.append(entradaEstrelas, comentario, botoesForm, msg);
  }

  carregarLista();
  montarFormulario();
}

carregar();
