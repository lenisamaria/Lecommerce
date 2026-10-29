// src/routes/carrinho.js
const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const router = express.Router();

const VALIDADE_MS = 24 * 60 * 60 * 1000; // RNF03: carrinho vale 24 horas

const agora = () => new Date().toISOString();
const arredonda = (n) => Math.round(n * 100) / 100; // evita 0.30000000000000004

// Entrada: id do carrinho. Saída: o carrinho, ou null se não existe ou expirou
// (estado "Expirado após 24h (Descartado)" do diagrama de estados).
function buscarCarrinho(id) {
  const c = db.prepare('SELECT id, atualizado_em FROM carrinhos WHERE id = ?').get(id);
  if (!c) return null;
  if (Date.now() - new Date(c.atualizado_em).getTime() > VALIDADE_MS) {
    db.prepare('DELETE FROM carrinhos WHERE id = ?').run(id); // apaga também os itens (CASCADE)
    return null;
  }
  return c;
}

// Marca que o carrinho foi usado agora (reinicia a contagem das 24 h)
function tocar(id) {
  db.prepare('UPDATE carrinhos SET atualizado_em = ? WHERE id = ?').run(agora(), id);
}

// Entrada: id do carrinho. Saída: { id, itens: [...], total }
function montarCarrinho(id) {
  const itens = db
    .prepare(
      `SELECT i.id AS item_id, i.quantidade, v.id AS variacao_id, v.cor, v.fragrancia,
              v.quantidade_estoque, p.id AS produto_id, p.nome, p.preco
       FROM itens_carrinho i
       JOIN variacoes v ON v.id = i.variacao_id
       JOIN produtos p ON p.id = v.produto_id
       WHERE i.carrinho_id = ?
       ORDER BY i.id`
    )
    .all(id)
    .map((i) => ({
      item_id: i.item_id,
      variacao_id: i.variacao_id,
      produto_id: i.produto_id,
      nome: i.nome,
      variacao: [i.cor, i.fragrancia].filter(Boolean).join(' / '),
      preco: i.preco,
      quantidade: i.quantidade,
      estoque: i.quantidade_estoque,
      subtotal: arredonda(i.preco * i.quantidade),
    }));
  const total = arredonda(itens.reduce((soma, i) => soma + i.subtotal, 0));
  return { id, itens, total };
}

// POST /api/carrinho
// Entrada: nada. Saída: { id } de um carrinho novo (status 201).
router.post('/carrinho', (req, res) => {
  const id = crypto.randomUUID();
  db.prepare('INSERT INTO carrinhos (id, atualizado_em) VALUES (?, ?)').run(id, agora());
  res.status(201).json({ id });
});

// GET /api/carrinho/:id
// Saída: carrinho com itens e total, ou 404 se não existe/expirou.
router.get('/carrinho/:id', (req, res) => {
  if (!buscarCarrinho(req.params.id)) {
    return res.status(404).json({ erro: 'Carrinho não encontrado ou expirado' });
  }
  res.json(montarCarrinho(req.params.id));
});

// POST /api/carrinho/:id/itens
// Entrada (JSON): { variacao_id, quantidade }  (quantidade é opcional, padrão 1)
// Saída: carrinho atualizado, ou erro 400/404/409.
router.post('/carrinho/:id/itens', (req, res) => {
  const { id } = req.params;
  if (!buscarCarrinho(id)) return res.status(404).json({ erro: 'Carrinho não encontrado ou expirado' });

  const quantidade = Number(req.body.quantidade ?? 1);
  if (!Number.isInteger(quantidade) || quantidade < 1) {
    return res.status(400).json({ erro: 'Quantidade inválida' });
  }

  const v = db
    .prepare('SELECT id, quantidade_estoque FROM variacoes WHERE id = ?')
    .get(req.body.variacao_id);
  if (!v) return res.status(404).json({ erro: 'Variação não encontrada' });

  // RN02: sem estoque não entra no carrinho
  if (v.quantidade_estoque === 0) {
    return res.status(409).json({ erro: 'Produto indisponível no momento' });
  }

  const existente = db
    .prepare('SELECT id, quantidade FROM itens_carrinho WHERE carrinho_id = ? AND variacao_id = ?')
    .get(id, v.id);
  const novaQtd = (existente ? existente.quantidade : 0) + quantidade;

  if (novaQtd > v.quantidade_estoque) {
    return res.status(409).json({ erro: `Só há ${v.quantidade_estoque} unidade(s) em estoque` });
  }

  if (existente) {
    // RS002, alternativa 2: item repetido só incrementa a quantidade
    db.prepare('UPDATE itens_carrinho SET quantidade = ? WHERE id = ?').run(novaQtd, existente.id);
  } else {
    db.prepare('INSERT INTO itens_carrinho (carrinho_id, variacao_id, quantidade) VALUES (?, ?, ?)')
      .run(id, v.id, quantidade);
  }
  tocar(id);
  res.status(201).json(montarCarrinho(id));
});

// PATCH /api/carrinho/:id/itens/:itemId
// Entrada (JSON): { quantidade }. Saída: carrinho atualizado ou erro.
router.patch('/carrinho/:id/itens/:itemId', (req, res) => {
  const { id, itemId } = req.params;
  if (!buscarCarrinho(id)) return res.status(404).json({ erro: 'Carrinho não encontrado ou expirado' });

  const quantidade = Number(req.body.quantidade);
  if (!Number.isInteger(quantidade) || quantidade < 1) {
    return res.status(400).json({ erro: 'Quantidade inválida' });
  }

  const item = db
    .prepare(
      `SELECT i.id, v.quantidade_estoque
       FROM itens_carrinho i JOIN variacoes v ON v.id = i.variacao_id
       WHERE i.id = ? AND i.carrinho_id = ?`
    )
    .get(itemId, id);
  if (!item) return res.status(404).json({ erro: 'Item não encontrado' });

  if (quantidade > item.quantidade_estoque) {
    return res.status(409).json({ erro: `Só há ${item.quantidade_estoque} unidade(s) em estoque` });
  }

  db.prepare('UPDATE itens_carrinho SET quantidade = ? WHERE id = ?').run(quantidade, item.id);
  tocar(id);
  res.json(montarCarrinho(id));
});

// DELETE /api/carrinho/:id/itens/:itemId
// Saída: carrinho atualizado (pode ficar vazio).
router.delete('/carrinho/:id/itens/:itemId', (req, res) => {
  const { id, itemId } = req.params;
  if (!buscarCarrinho(id)) return res.status(404).json({ erro: 'Carrinho não encontrado ou expirado' });

  db.prepare('DELETE FROM itens_carrinho WHERE id = ? AND carrinho_id = ?').run(itemId, id);
  tocar(id);
  res.json(montarCarrinho(id));
});

module.exports = router;
module.exports.buscarCarrinho = buscarCarrinho; // reaproveitadas pelo checkout
module.exports.montarCarrinho = montarCarrinho;