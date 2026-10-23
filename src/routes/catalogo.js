// src/routes/catalogo.js
const express = require('express');
const db = require('../db');
const router = express.Router();

// GET /api/categorias
// Entrada: nada. Saída: [{ id, nome }, ...]
router.get('/categorias', (req, res) => {
  res.json(db.prepare('SELECT id, nome FROM categorias ORDER BY nome').all());
});

// GET /api/produtos?categoria=1&busca=batom
// Entrada (opcional): categoria (id) e busca (texto). Saída: lista de produtos com `disponivel`.
router.get('/produtos', (req, res) => {
  const { categoria, busca } = req.query;

  let sql = `
    SELECT p.id, p.nome, p.marca, p.preco, p.tamanho, c.nome AS categoria,
           COALESCE(SUM(v.quantidade_estoque), 0) AS estoque_total
    FROM produtos p
    JOIN categorias c ON c.id = p.categoria_id
    LEFT JOIN variacoes v ON v.produto_id = p.id
    WHERE 1 = 1`;
  const params = [];

  if (categoria) {
    sql += ' AND c.id = ?';
    params.push(categoria);
  }
  if (busca) {
    sql += ' AND (p.nome LIKE ? OR p.marca LIKE ? OR p.descricao LIKE ?)';
    const termo = `%${busca}%`;
    params.push(termo, termo, termo);
  }
  sql += ' GROUP BY p.id ORDER BY p.nome';

  const produtos = db.prepare(sql).all(...params).map((p) => ({
    ...p,
    disponivel: p.estoque_total > 0, // RN02: sem estoque = indisponível
  }));
  res.json(produtos);
});

// GET /api/produtos/:id
// Entrada: id na URL. Saída: produto + variações, ou 404 se não existir.
router.get('/produtos/:id', (req, res) => {
  const produto = db
    .prepare(
      `SELECT p.*, c.nome AS categoria
       FROM produtos p JOIN categorias c ON c.id = p.categoria_id
       WHERE p.id = ?`
    )
    .get(req.params.id);
  if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });

  produto.variacoes = db
    .prepare('SELECT id, cor, fragrancia, quantidade_estoque FROM variacoes WHERE produto_id = ?')
    .all(produto.id);
  res.json(produto);
});

module.exports = router;