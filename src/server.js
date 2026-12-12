// src/server.js
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json()); // permite receber JSON no corpo das requisições
app.use(express.static(path.join(__dirname, '..', 'public'))); // serve a pasta public/
app.use('/api', require('./routes/catalogo')); // todas as rotas começam com /api
app.use('/api', require('./routes/carrinho'));
app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/pedidos'));
app.use('/api', require('./routes/avaliacoes'));
app.use('/api', require('./routes/conta'));

const PORT = process.env.PORT || 3000;

// Só sobe o servidor se executado direto (facilita os testes automatizados depois)
if (require.main === module) {
  app.listen(PORT, () => console.log(`Loja rodando em http://localhost:${PORT}`));
}

module.exports = app;
app.use('/api', require('./routes/checkout'));