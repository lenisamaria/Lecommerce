// src/auth.js
const jwt = require('jsonwebtoken');
const db = require('./db');

// O segredo assina os tokens. Em produção vem de variável de ambiente, nunca do código.
// (Se você publicar o repositório, não coloque um segredo real aqui.)
const SEGREDO = process.env.JWT_SECRET || 'segredo-de-desenvolvimento-trocar-em-producao';
const EXPIRA = '30m'; // RNF02

// Entrada: cliente { id }. Saída: texto do token, válido por 30 min.
function gerarToken(cliente) {
  return jwt.sign({ id: cliente.id }, SEGREDO, { expiresIn: EXPIRA });
}

// Middleware. Entrada: cabeçalho "Authorization: Bearer <token>".
// Saída: chama next() com req.cliente preenchido, ou responde 401.
function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'Faça login para continuar' });
  }
  try {
    const dados = jwt.verify(token, SEGREDO); // lança erro se assinatura inválida ou vencido
    const cliente = db.prepare('SELECT id, nome, email FROM clientes WHERE id = ?').get(dados.id);
    if (!cliente) return res.status(401).json({ erro: 'Faça login para continuar' });

    req.cliente = cliente;
    res.set('X-Novo-Token', gerarToken(cliente)); // expiração deslizante: renova a cada uso
    next(); // segue para a rota
  } catch (e) {
    res.status(401).json({ erro: 'Sessão expirada. Faça login novamente.' });
  }
}

module.exports = { gerarToken, autenticar };