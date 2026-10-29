// public/comum.js
// Funções usadas por todas as páginas. Deve ser carregado ANTES do script da página.

// Entrada: número. Saída: texto em reais, ex.: "R$ 39,90"
const reais = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Cria um elemento com texto (textContent evita injeção de HTML)
function el(tag, texto, classe) {
  const e = document.createElement(tag);
  if (texto !== undefined) e.textContent = texto;
  if (classe) e.className = classe;
  return e;
}

// Entrada: nada. Saída: id de um carrinho válido (reaproveita o do navegador ou cria outro).
async function obterCarrinhoId() {
  const salvo = localStorage.getItem('carrinhoId');
  if (salvo) {
    const r = await fetch('/api/carrinho/' + salvo);
    if (r.ok) return salvo;
    localStorage.removeItem('carrinhoId'); // expirou ou não existe mais
  }
  const novo = await (await fetch('/api/carrinho', { method: 'POST' })).json();
  localStorage.setItem('carrinhoId', novo.id);
  return novo.id;
}

// Atualiza o número "Carrinho (N)" do cabeçalho com a soma das quantidades.
async function atualizarContador() {
  const span = document.getElementById('qtd-carrinho');
  if (!span) return;
  const id = localStorage.getItem('carrinhoId');
  if (!id) { span.textContent = '0'; return; }
  const r = await fetch('/api/carrinho/' + id);
  if (!r.ok) { span.textContent = '0'; return; }
  const c = await r.json();
  span.textContent = c.itens.reduce((soma, i) => soma + i.quantidade, 0);
}

document.addEventListener('DOMContentLoaded', atualizarContador);

// ---------- Autenticação ----------
const getToken = () => localStorage.getItem('token');

// Remove o token e volta para a página inicial
function sair() {
  localStorage.removeItem('token');
  location.href = 'index.html';
}

// Igual ao fetch, mas envia o token e guarda o token renovado que o servidor devolve.
async function fetchAuth(url, opcoes = {}) {
  const r = await fetch(url, {
    ...opcoes,
    headers: { ...(opcoes.headers || {}), Authorization: 'Bearer ' + getToken() },
  });
  const novo = r.headers.get('X-Novo-Token'); // expiração deslizante (RNF02)
  if (novo) localStorage.setItem('token', novo);
  return r;
}

// Desenha no cabeçalho "Entrar" ou "Olá, Nome | Sair".
async function atualizarConta() {
  const area = document.getElementById('area-conta');
  if (!area) return;
  area.innerHTML = '';

  if (getToken()) {
    const r = await fetchAuth('/api/auth/me');
    if (r.ok) {
      const { cliente } = await r.json();
      const sairBtn = el('button', 'Sair');
      sairBtn.addEventListener('click', sair);
      area.append(el('span', 'Olá, ' + cliente.nome + ' '), sairBtn);
      return;
    }
    localStorage.removeItem('token'); // token vencido ou inválido
  }
  const entrar = el('a', 'Entrar', 'botao');
  entrar.href = 'login.html';
  area.appendChild(entrar);
}
document.addEventListener('DOMContentLoaded', atualizarConta);