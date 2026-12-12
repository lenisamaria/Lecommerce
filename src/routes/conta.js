// src/routes/conta.js
// Área do cliente: dados, pedidos e exclusão de conta (RF11, RE01 - LGPD).
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { autenticar } = require('../auth');
const router = express.Router();

// GET /api/conta   (exige login)
// Saída: { cliente: { nome, email, ... }, pedidos: [{ id, status, total, itens: [...] }] }
router.get('/conta', autenticar, (req, res) => {
  const cliente = db
    .prepare('SELECT id, nome, email, consentimento_em, criado_em FROM clientes WHERE id = ?')
    .get(req.cliente.id);

  const pedidos = db
    .prepare('SELECT id, status, metodo_pagamento, total, criado_em FROM pedidos WHERE cliente_id = ? ORDER BY id DESC')
    .all(req.cliente.id);

  // v.produto_id permite ao front montar o link "Avaliar" de cada item
  const buscarItens = db.prepare(
    `SELECT i.nome_produto, i.descricao_variacao, i.quantidade, v.produto_id
     FROM itens_pedido i JOIN variacoes v ON v.id = i.variacao_id
     WHERE i.pedido_id = ?`
  );
  pedidos.forEach((p) => { p.itens = buscarItens.all(p.id); });

  res.json({ cliente, pedidos });
});

// POST /api/pedidos/:id/simular-pagamento   (exige login)
// SIMULAÇÃO: faz o papel do aviso que o gateway enviaria quando um boleto é pago.
// Só vale para pedidos do próprio cliente que estão "aguardando_pagamento".
router.post('/pedidos/:id/simular-pagamento', autenticar, (req, res) => {
  const pedido = db
    .prepare('SELECT id, status FROM pedidos WHERE id = ? AND cliente_id = ?')
    .get(req.params.id, req.cliente.id);
  if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado' });
  if (pedido.status !== 'aguardando_pagamento') {
    return res.status(409).json({ erro: 'Este pedido não está aguardando pagamento' });
  }
  db.prepare("UPDATE pedidos SET status = 'pago' WHERE id = ?").run(pedido.id);
  res.json({ status: 'pago' });
});

// Exclusão da conta numa TRANSAÇÃO (tudo ou nada).
// O que é ELIMINADO: nome, e-mail, senha, avaliações, carrinhos e o endereço de entrega dos pedidos.
// O que é MANTIDO, sem identificar a pessoa: pedidos (itens, valores, datas, CEP) por obrigação
// fiscal/contábil, e um registro de que a exclusão aconteceu (prestação de contas).
const excluirConta = db.transaction((clienteId) => {
  const agora = new Date().toISOString();
  db.prepare('DELETE FROM avaliacoes WHERE cliente_id = ?').run(clienteId);
  db.prepare('DELETE FROM carrinhos WHERE cliente_id = ?').run(clienteId); // os itens vão junto (CASCADE)
  db.prepare("UPDATE pedidos SET endereco_entrega = '[removido a pedido do titular]' WHERE cliente_id = ?")
    .run(clienteId);
  // Anonimização: a linha continua existindo (os pedidos apontam para ela), mas sem dados pessoais.
  // O e-mail fica livre para um novo cadastro; a senha "!" nunca corresponde a nenhum hash.
  db.prepare(
    `UPDATE clientes
     SET nome = 'Cliente removido', email = 'removido-' || id || '@anonimo.invalid',
         senha_hash = '!', excluido_em = ?
     WHERE id = ?`
  ).run(agora, clienteId);
  db.prepare('INSERT INTO exclusoes_lgpd (cliente_id, solicitado_em, concluido_em) VALUES (?, ?, ?)')
    .run(clienteId, agora, agora);
});

// POST /api/conta/exclusao   (exige login)
// Entrada (JSON): { senha }. A senha confirma que quem pede é mesmo o titular.
// Saída: { ok: true } ou 403 { erro } se a senha estiver errada.
// (Usamos 403 e não 401 para a tela não confundir "senha errada" com "sessão expirada".)
router.post('/conta/exclusao', autenticar, async (req, res) => {
  const senha = String(req.body.senha || '');
  const atual = db.prepare('SELECT senha_hash FROM clientes WHERE id = ?').get(req.cliente.id);

  if (!(await bcrypt.compare(senha, atual.senha_hash))) {
    return res.status(403).json({ erro: 'Senha incorreta' });
  }
  excluirConta(req.cliente.id);
  res.json({ ok: true });
});

module.exports = router;
