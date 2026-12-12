// src/routes/avaliacoes.js
// Avaliações de produtos (RF05, RN01, RNF05, RNF06, RNF07).
const express = require('express');
const db = require('../db');
const { autenticar } = require('../auth');
const router = express.Router();

const agora = () => new Date().toISOString();

// Entrada: id do produto. Saída: { media, total, distribuicao: { 1: n, 2: n, ..., 5: n } }
// A média é calculada na hora, a partir do banco: assim a nota nova já aparece (RNF05).
function resumoDoProduto(produtoId) {
  const linhas = db
    .prepare('SELECT nota, COUNT(*) AS n FROM avaliacoes WHERE produto_id = ? GROUP BY nota')
    .all(produtoId);
  const distribuicao = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  let soma = 0;
  linhas.forEach((l) => {
    distribuicao[l.nota] = l.n;
    total += l.n;
    soma += l.nota * l.n;
  });
  return { media: total ? Math.round((soma / total) * 10) / 10 : null, total, distribuicao };
}

// RN01: o cliente tem algum pedido PAGO que contenha este produto?
// O caminho no banco é: pedidos -> itens_pedido -> variacoes -> produto.
function comprou(clienteId, produtoId) {
  const achou = db
    .prepare(
      `SELECT 1
       FROM pedidos pe
       JOIN itens_pedido i ON i.pedido_id = pe.id
       JOIN variacoes v    ON v.id = i.variacao_id
       WHERE pe.cliente_id = ? AND pe.status = 'pago' AND v.produto_id = ?
       LIMIT 1`
    )
    .get(clienteId, produtoId);
  return Boolean(achou);
}

// Mostra só "Maria S." (primeiro nome e inicial do último): minimiza a exposição de dados pessoais.
function nomePublico(nome) {
  const partes = String(nome).trim().split(/\s+/);
  return partes.length > 1 ? `${partes[0]} ${partes[partes.length - 1][0]}.` : partes[0];
}

const produtoExiste = (id) => Boolean(db.prepare('SELECT 1 FROM produtos WHERE id = ?').get(id));

// GET /api/produtos/:id/avaliacoes?nota=5     (público: não exige login)
// Entrada (opcional): nota de 1 a 5 para filtrar (RNF07).
// Saída: { resumo, avaliacoes: [{ id, autor, nota, comentario, data }] }
router.get('/produtos/:id/avaliacoes', (req, res) => {
  const id = Number(req.params.id);
  if (!produtoExiste(id)) return res.status(404).json({ erro: 'Produto não encontrado' });

  let sql = `SELECT a.id, a.nota, a.comentario, a.atualizado_em, c.nome
             FROM avaliacoes a JOIN clientes c ON c.id = a.cliente_id
             WHERE a.produto_id = ?`;
  const params = [id];
  const filtro = Number(req.query.nota);
  if (Number.isInteger(filtro) && filtro >= 1 && filtro <= 5) {
    sql += ' AND a.nota = ?';
    params.push(filtro);
  }
  sql += ' ORDER BY a.atualizado_em DESC';

  const avaliacoes = db.prepare(sql).all(...params).map((a) => ({
    id: a.id,
    autor: nomePublico(a.nome),
    nota: a.nota,
    comentario: a.comentario,
    data: a.atualizado_em,
  }));
  res.json({ resumo: resumoDoProduto(id), avaliacoes });
});

// GET /api/produtos/:id/minha-avaliacao   (exige login)
// Saída: { pode_avaliar, avaliacao }. O front usa isto para mostrar ou esconder o formulário (RS003).
router.get('/produtos/:id/minha-avaliacao', autenticar, (req, res) => {
  const id = Number(req.params.id);
  if (!produtoExiste(id)) return res.status(404).json({ erro: 'Produto não encontrado' });

  const avaliacao = db
    .prepare('SELECT nota, comentario FROM avaliacoes WHERE produto_id = ? AND cliente_id = ?')
    .get(id, req.cliente.id);
  res.json({ pode_avaliar: comprou(req.cliente.id, id), avaliacao: avaliacao || null });
});

// PUT /api/produtos/:id/avaliacao   (exige login)
// Entrada (JSON): { nota: 1 a 5, comentario: texto opcional }
// Cria a avaliação ou, se o cliente já avaliou este produto, SUBSTITUI a anterior (RS003, alt. 2).
// Saída: { resumo } já com a média atualizada, ou erro 400/403/404.
router.put('/produtos/:id/avaliacao', autenticar, (req, res) => {
  const id = Number(req.params.id);
  if (!produtoExiste(id)) return res.status(404).json({ erro: 'Produto não encontrado' });

  // RN01: o servidor bloqueia quem não comprou, mesmo que alguém tente burlar a tela
  if (!comprou(req.cliente.id, id)) {
    return res.status(403).json({
      erro: 'Somente clientes que compraram este produto (com pagamento confirmado) podem avaliá-lo',
    });
  }

  const nota = Number(req.body.nota);
  if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
    return res.status(400).json({ erro: 'Selecione uma nota de 1 a 5 estrelas' });
  }
  const comentario = String(req.body.comentario || '').trim();
  if (comentario.length > 1000) {
    return res.status(400).json({ erro: 'O comentário pode ter no máximo 1000 caracteres' });
  }

  // UPSERT: insere, e se já existir (produto_id, cliente_id) atualiza a linha existente
  db.prepare(
    `INSERT INTO avaliacoes (produto_id, cliente_id, nota, comentario, criado_em, atualizado_em)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (produto_id, cliente_id)
     DO UPDATE SET nota = excluded.nota, comentario = excluded.comentario, atualizado_em = excluded.atualizado_em`
  ).run(id, req.cliente.id, nota, comentario || null, agora(), agora());

  res.json({ resumo: resumoDoProduto(id) });
});

// DELETE /api/produtos/:id/avaliacao   (exige login)
// Remove a avaliação do próprio cliente. Saída: { resumo }.
router.delete('/produtos/:id/avaliacao', autenticar, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM avaliacoes WHERE produto_id = ? AND cliente_id = ?').run(id, req.cliente.id);
  res.json({ resumo: resumoDoProduto(id) });
});

module.exports = router;
