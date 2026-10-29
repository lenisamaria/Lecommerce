// public/login.js
const erro = document.getElementById('erro');
const voltar = new URLSearchParams(location.search).get('voltar');

// Mantém o "voltar" ao ir para o cadastro (ex.: veio do carrinho)
if (voltar) document.getElementById('link-cadastro').href = 'cadastro.html?voltar=' + encodeURIComponent(voltar);

document.getElementById('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  erro.textContent = '';

  const r = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: document.getElementById('email').value,
      senha: document.getElementById('senha').value,
    }),
  });
  const dados = await r.json();
  if (!r.ok) { erro.textContent = dados.erro; return; }

  localStorage.setItem('token', dados.token);
  location.href = /^[\w-]+\.html$/.test(voltar || '') ? voltar : 'index.html';
});