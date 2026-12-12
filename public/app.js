// public/app.js
// Página inicial: busca os dados na API, desenha os filtros e a vitrine de produtos.
// Usa as funções reais(), el() e atualizarContador() do comum.js.

const lista = document.getElementById('lista');
const selCategorias = document.getElementById('categorias');
const inputBusca = document.getElementById('busca');
const selOrdenar = document.getElementById('ordenar');
const chkDisponiveis = document.getElementById('so-disponiveis');
const boxMarcas = document.getElementById('filtro-marcas');
const boxPreco = document.getElementById('filtro-preco');
const boxNota = document.getElementById('filtro-nota');
const contador = document.getElementById('contador');

// Faixas de preço oferecidas no filtro (min e max vazios = sem limite)
const FAIXAS = [
  { rotulo: 'Todos os preços', min: '', max: '' },
  { rotulo: 'Até R$ 100', min: '', max: 100 },
  { rotulo: 'R$ 100 a R$ 200', min: 100, max: 200 },
  { rotulo: 'Acima de R$ 200', min: 200, max: '' },
];
let faixaAtual = 0; // posição da faixa escolhida em FAIXAS

// Opções do filtro de avaliação (valor = nota mínima; vazio = todas)
const NOTAS = [
  { rotulo: 'Todas', valor: '' },
  { rotulo: '4 estrelas ou mais', valor: 4 },
  { rotulo: '3 estrelas ou mais', valor: 3 },
];
let notaAtual = 0; // posição da opção escolhida em NOTAS

// ---------- Filtros ----------

// Entrada: nada (lê a categoria escolhida). Saída: desenha a lista de marcas com a contagem de produtos.
async function carregarFiltros() {
  const marcasMarcadas = marcasSelecionadas(); // guarda o que já estava marcado
  const params = new URLSearchParams();
  if (selCategorias.value) params.set('categoria', selCategorias.value);

  const dados = await (await fetch('/api/filtros?' + params)).json();
  boxMarcas.innerHTML = '';
  dados.marcas.forEach((m) => {
    const rotulo = el('label', undefined, 'opcao');
    const caixa = document.createElement('input');
    caixa.type = 'checkbox';
    caixa.value = m.marca;
    caixa.checked = marcasMarcadas.includes(m.marca);
    caixa.addEventListener('change', carregarProdutos);
    rotulo.append(caixa, document.createTextNode(` ${m.marca} (${m.total})`));
    boxMarcas.appendChild(rotulo);
  });
}

function desenharFaixas() {
  boxPreco.innerHTML = '';
  FAIXAS.forEach((f, i) => {
    const rotulo = el('label', undefined, 'opcao');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'faixa';
    radio.checked = i === faixaAtual;
    radio.addEventListener('change', () => { faixaAtual = i; carregarProdutos(); });
    rotulo.append(radio, document.createTextNode(' ' + f.rotulo));
    boxPreco.appendChild(rotulo);
  });
}

function desenharNotas() {
  boxNota.innerHTML = '';
  NOTAS.forEach((n, i) => {
    const rotulo = el('label', undefined, 'opcao');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'nota';
    radio.checked = i === notaAtual;
    radio.addEventListener('change', () => { notaAtual = i; carregarProdutos(); });
    rotulo.append(radio, document.createTextNode(' ' + (n.valor ? '★ ' : '') + n.rotulo));
    boxNota.appendChild(rotulo);
  });
}

// Saída: lista com os nomes das marcas marcadas
function marcasSelecionadas() {
  return [...boxMarcas.querySelectorAll('input:checked')].map((c) => c.value);
}

// ---------- Vitrine ----------

// Lê todos os filtros da tela, pede os produtos à API e desenha os cards.
async function carregarProdutos() {
  const params = new URLSearchParams();
  if (selCategorias.value) params.set('categoria', selCategorias.value);
  if (inputBusca.value.trim()) params.set('busca', inputBusca.value.trim());
  marcasSelecionadas().forEach((m) => params.append('marca', m)); // marca=NARS&marca=Truss
  const faixa = FAIXAS[faixaAtual];
  if (faixa.min !== '') params.set('preco_min', faixa.min);
  if (faixa.max !== '') params.set('preco_max', faixa.max);
  if (NOTAS[notaAtual].valor !== '') params.set('nota_min', NOTAS[notaAtual].valor);
  if (chkDisponiveis.checked) params.set('disponivel', '1');
  if (selOrdenar.value) params.set('ordenar', selOrdenar.value);

  const produtos = await (await fetch('/api/produtos?' + params)).json();
  lista.innerHTML = '';
  contador.textContent = produtos.length === 1 ? '1 produto' : `${produtos.length} produtos`;

  if (produtos.length === 0) {
    lista.appendChild(el('p', 'Nenhum produto encontrado com esses filtros.'));
    return;
  }
  produtos.forEach((p) => lista.appendChild(criarCard(p)));
}

// Entrada: produto vindo da API. Saída: o elemento (card) pronto para entrar na página.
function criarCard(p) {
  const card = el('div', undefined, 'card');

  // Imagem (clicável) com selo de estoque
  const link = document.createElement('a');
  link.href = 'produto.html?id=' + p.id;
  link.className = 'foto-link';
  const img = document.createElement('img');
  img.src = p.imagem || '';
  img.alt = `${p.marca} ${p.nome}`;
  img.loading = 'lazy';
  img.className = 'foto-img';
  link.appendChild(img);
  if (!p.disponivel) link.appendChild(el('span', 'Esgotado', 'selo selo-esgotado'));
  else if (p.poucas_unidades) link.appendChild(el('span', 'Últimas unidades', 'selo'));
  card.appendChild(link);

  card.appendChild(el('div', p.marca, 'marca'));
  card.appendChild(el('h3', p.nome));
  card.appendChild(el('div', p.tamanho, 'detalhe'));

  // Nota média e quantidade de avaliações (RF05: "nota média na listagem")
  const aval = el('div', undefined, 'avaliacao-card');
  if (p.num_avaliacoes > 0) {
    aval.append(el('span', estrelasTexto(p.nota_media), 'estrelas'), el('span', ` ${notaTexto(p.nota_media)} (${p.num_avaliacoes})`));
  } else {
    aval.appendChild(el('span', 'Sem avaliações', 'sem-avaliacao'));
  }
  card.appendChild(aval);

  // Bolinhas com as cores/tons disponíveis (até 5)
  if (p.cores.length > 0) {
    const bolinhas = el('div', undefined, 'bolinhas');
    p.cores.slice(0, 5).forEach((hex) => {
      const b = el('span', undefined, 'bolinha');
      b.style.background = hex;
      bolinhas.appendChild(b);
    });
    if (p.num_variacoes > 1) bolinhas.appendChild(el('span', p.num_variacoes + ' opções', 'mais'));
    card.appendChild(bolinhas);
  } else if (p.num_variacoes > 1) {
    card.appendChild(el('div', p.num_variacoes + ' opções', 'detalhe'));
  }

  card.appendChild(el('div', reais(p.preco), 'preco'));

  // RN02: sem estoque => mostra "Indisponível" no lugar do botão de compra
  if (p.disponivel) {
    const ver = el('a', 'Ver produto', 'botao');
    ver.href = 'produto.html?id=' + p.id;
    card.appendChild(ver);
  } else {
    card.appendChild(el('div', 'Indisponível', 'indisponivel'));
  }
  return card;
}

// ---------- Eventos ----------
document.getElementById('btn-buscar').addEventListener('click', carregarProdutos);
inputBusca.addEventListener('keydown', (e) => { if (e.key === 'Enter') carregarProdutos(); });
selOrdenar.addEventListener('change', carregarProdutos);
chkDisponiveis.addEventListener('change', carregarProdutos);
selCategorias.addEventListener('change', async () => { await carregarFiltros(); carregarProdutos(); });

document.getElementById('limpar').addEventListener('click', async () => {
  selCategorias.value = '';
  inputBusca.value = '';
  selOrdenar.value = '';
  chkDisponiveis.checked = false;
  faixaAtual = 0;
  notaAtual = 0;
  desenharFaixas();
  desenharNotas();
  await carregarFiltros(); // sem categoria, e as marcas voltam a ficar desmarcadas
  boxMarcas.querySelectorAll('input').forEach((c) => { c.checked = false; });
  carregarProdutos();
});

// Carrega as categorias no <select> do cabeçalho
async function carregarCategorias() {
  const cats = await (await fetch('/api/categorias')).json();
  cats.forEach((c) => {
    const op = el('option', c.nome);
    op.value = c.id;
    selCategorias.appendChild(op);
  });
}

(async function iniciar() {
  await carregarCategorias();
  desenharFaixas();
  desenharNotas();
  await carregarFiltros();
  carregarProdutos();
})();
