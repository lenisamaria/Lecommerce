// src/routes/catalogo.js
const express = require('express');
const db = require('../db');
const router = express.Router();

// GET /api/categorias
// Entrada: nada. Saída: [{ id, nome }, ...]
router.get('/categorias', (req, res) => {
  res.json(db.prepare('SELECT id, nome FROM categorias ORDER BY id').all());
});

// GET /api/filtros?categoria=1
// Entrada (opcional): categoria. Saída: { marcas: [{ marca, total }], preco: { min, max } }
// Alimenta a barra de filtros da loja.
router.get('/filtros', (req, res) => {
  let onde = 'WHERE 1 = 1';
  const params = [];
  if (req.query.categoria) {
    onde += ' AND categoria_id = ?';
    params.push(req.query.categoria);
  }
  const marcas = db
    .prepare(`SELECT marca, COUNT(*) AS total FROM produtos ${onde} AND marca IS NOT NULL GROUP BY marca ORDER BY marca`)
    .all(...params);
  const preco = db.prepare(`SELECT MIN(preco) AS min, MAX(preco) AS max FROM produtos ${onde}`).get(...params);
  res.json({ marcas, preco });
});

// GET /api/produtos?categoria=1&busca=batom&marca=NARS&marca=Truss&preco_min=50&preco_max=200&nota_min=4&disponivel=1&ordenar=preco_asc
// Todos os parâmetros são opcionais e podem ser combinados.
// Saída: lista de produtos com imagem, bolinhas de cor e disponibilidade.
router.get('/produtos', (req, res) => {
  const { categoria, busca, preco_min, preco_max, nota_min, disponivel, ordenar } = req.query;
  const marcas = [].concat(req.query.marca || []); // aceita uma ou várias marcas

  let sql = `
    SELECT p.id, p.nome, p.marca, p.preco, p.tamanho, p.imagem, c.nome AS categoria,
           COALESCE(SUM(v.quantidade_estoque), 0) AS estoque_total,
           COUNT(v.id) AS num_variacoes,
           GROUP_CONCAT(DISTINCT v.cor_hex) AS cores,
           ROUND(a.media, 1) AS nota_media,
           COALESCE(a.total, 0) AS num_avaliacoes
    FROM produtos p
    JOIN categorias c ON c.id = p.categoria_id
    LEFT JOIN variacoes v ON v.produto_id = p.id
    LEFT JOIN (
      -- média e quantidade de avaliações de cada produto, calculadas pelo banco
      SELECT produto_id, AVG(nota) AS media, COUNT(*) AS total FROM avaliacoes GROUP BY produto_id
    ) a ON a.produto_id = p.id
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
  if (marcas.length > 0) {
    // um "?" para cada marca: IN (?, ?, ?)
    sql += ` AND p.marca IN (${marcas.map(() => '?').join(', ')})`;
    params.push(...marcas);
  }
  if (preco_min !== undefined && preco_min !== '' && Number.isFinite(Number(preco_min))) {
    sql += ' AND p.preco >= ?';
    params.push(Number(preco_min));
  }
  if (preco_max !== undefined && preco_max !== '' && Number.isFinite(Number(preco_max))) {
    sql += ' AND p.preco <= ?';
    params.push(Number(preco_max));
  }

  if (nota_min !== undefined && nota_min !== '' && Number.isFinite(Number(nota_min))) {
    sql += ' AND COALESCE(a.media, 0) >= ?'; // produtos sem avaliação ficam de fora
    params.push(Number(nota_min));
  }

  sql += ' GROUP BY p.id';
  if (disponivel === '1') sql += ' HAVING estoque_total > 0';

  // ORDER BY não aceita "?". Por segurança, só usamos textos de uma lista fixa (whitelist):
  // nunca coloque no SQL um texto que veio direto do usuário.
  const ordens = {
    preco_asc: 'p.preco ASC, p.nome',
    preco_desc: 'p.preco DESC, p.nome',
    nome: 'p.nome',
    avaliacao: 'a.media DESC, a.total DESC, p.nome',
  };
  sql += ' ORDER BY ' + (ordens[ordenar] || 'p.marca, p.nome');

  const produtos = db.prepare(sql).all(...params).map((p) => ({
    ...p,
    cores: p.cores ? p.cores.split(',') : [],
    disponivel: p.estoque_total > 0,                         // RN02: sem estoque = indisponível
    poucas_unidades: p.estoque_total > 0 && p.estoque_total <= 5,
  }));
  res.json(produtos);
});

// GET /api/produtos/:id
// Entrada: id na URL. Saída: produto + variações (com estoque e cor), ou 404 se não existir.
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
    .prepare('SELECT id, cor, fragrancia, cor_hex, quantidade_estoque FROM variacoes WHERE produto_id = ? ORDER BY id')
    .all(produto.id);
  res.json(produto);
});

module.exports = router;
