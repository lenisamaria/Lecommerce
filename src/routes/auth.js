// src/routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { gerarToken, autenticar } = require('../auth');
const router = express.Router();

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // verificação simples de formato
const agora = () => new Date().toISOString();

// Hash "de mentira" para gastar o mesmo tempo quando o e-mail não existe
// (assim ninguém descobre quais e-mails são cadastrados medindo o tempo da resposta).
const HASH_FALSO = bcrypt.hashSync('senha-falsa', 10);

// POST /api/auth/cadastro
// Entrada (JSON): { nome, email, senha, consentimento: true }
// Saída: 201 { token, cliente } ou 400/409 com { erro }
router.post('/auth/cadastro', async (req, res) => {
  const nome = String(req.body.nome || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase(); // "Ana@x.com" = "ana@x.com"
  const senha = String(req.body.senha || '');

  // O servidor valida SEMPRE, mesmo que o front também valide.
  if (!nome) return res.status(400).json({ erro: 'Informe seu nome' });
  if (!EMAIL_OK.test(email)) return res.status(400).json({ erro: 'E-mail inválido' });
  if (senha.length < 8) return res.status(400).json({ erro: 'A senha deve ter pelo menos 8 caracteres' });
  // RE01: sem consentimento explícito não há cadastro
  if (req.body.consentimento !== true) {
    return res.status(400).json({ erro: 'É necessário aceitar o termo de consentimento (LGPD)' });
  }
  if (db.prepare('SELECT id FROM clientes WHERE email = ?').get(email)) {
    return res.status(409).json({ erro: 'E-mail já cadastrado' });
  }

  const hash = await bcrypt.hash(senha, 10); // 10 = custo (quanto maior, mais lento)
  const info = db
    .prepare(
      `INSERT INTO clientes (nome, email, senha_hash, consentimento_lgpd, consentimento_em, criado_em)
       VALUES (?, ?, ?, 1, ?, ?)`
    )
    .run(nome, email, hash, agora(), agora());

  const cliente = { id: info.lastInsertRowid, nome, email };
  res.status(201).json({ token: gerarToken(cliente), cliente });
});

// POST /api/auth/login
// Entrada (JSON): { email, senha }
// Saída: { token, cliente } ou 401 { erro: "E-mail ou senha incorretos" }
router.post('/auth/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const senha = String(req.body.senha || '');

  const c = db.prepare('SELECT * FROM clientes WHERE email = ?').get(email);
  const ok = await bcrypt.compare(senha, c ? c.senha_hash : HASH_FALSO);

  // Mesma mensagem para "e-mail não existe" e "senha errada" (RS001, exceção)
  if (!c || !ok) return res.status(401).json({ erro: 'E-mail ou senha incorretos' });

  res.json({ token: gerarToken(c), cliente: { id: c.id, nome: c.nome, email: c.email } });
});

// GET /api/auth/me   (rota protegida pelo middleware)
// Entrada: token no cabeçalho. Saída: { cliente } ou 401.
router.get('/auth/me', autenticar, (req, res) => {
  res.json({ cliente: req.cliente });
});

module.exports = router;