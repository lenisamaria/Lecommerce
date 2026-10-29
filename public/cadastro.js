// public/cadastro.js
// Entrada: formulário preenchido. Saída: conta criada, token guardado e redirecionamento.
const erro = document.getElementById('erro');

document.getElementById('form').addEventListener('submit', async (e) => {
  e.preventDefault(); // impede o navegador de recarregar a página
  erro.textContent = '';

  try {
    const r = await fetch('/api/auth/cadastro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: document.getElementById('nome').value,
        email: document.getElementById('email').value,
        senha: document.getElementById('senha').value,
        consentimento: document.getElementById('consentimento').checked,
      }),
    });
    const dados = await r.json();
    if (!r.ok) { erro.textContent = dados.erro; return; } // ex.: "E-mail já cadastrado"

    localStorage.setItem('token', dados.token);
    // Só aceita voltar para páginas do próprio site (ex.: carrinho.html)
    const voltar = new URLSearchParams(location.search).get('voltar');
    location.href = /^[\w-]+\.html$/.test(voltar || '') ? voltar : 'index.html';
  } catch (err) {
    // Servidor fora do ar, resposta que não é JSON, etc.
    console.error('Falha no cadastro:', err);
    erro.textContent = 'Erro inesperado. Abra o console (F12) para ver detalhes.';
  }
});