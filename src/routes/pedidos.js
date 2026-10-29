// src/routes/pedidos.js
const express = require('express');
const db = require('../db');
const { autenticar } = require('../auth');
const { calcularResumo } = require('./checkout');
const { processarPagamento } = require('../pagamento');
const router = express.Router();

const METODOS = ['pix', 'cartao', 'boleto'];

// Cria o pedido numa TRANSAÇÃO: se qualquer passo falhar, nada fica gravado.
// Entrada: dados já validados. Saída: id do pedido. Lança erro se faltar estoque ou cupom repetido.
const criarPedido = db.transaction(({ cliente, carrinhoId, resumo, cupomId, metodo, endereco }) => {
  const info = db
    .prepare(
      `INSERT INTO pedidos (cliente_id, status, cep, endereco_entrega, metodo_pagamento,
                            subtotal, desconto, valor_frete, total, cupom_codigo, criado_em)
       VALUES (?, 'aguardando_pagamento', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      cliente.id, resumo.frete.cep, endereco, metodo,
      resumo.subtotal, resumo.desconto ? resumo.desconto.valor : 0, resumo.frete.valor, resumo.total,
      resumo.desconto ? resumo.desconto.codigo : null, new Date().toISOString()
    );
  const pedidoId = info.lastInsertRowid;

  for (const i of resumo.itens) {
    // Baixa atômica: só altera se ainda houver estoque suficiente (evita a condição de corrida)
    const baixa = db
      .prepare(
        `UPDATE variacoes SET quantidade_estoque = quantidade_estoque - ?
         WHERE id = ? AND quantidade_estoque >= ?`
      )
      .run(i.quantidade, i.variacao_id, i.quantidade);
    if (baixa.changes === 0) throw new Error('ESTOQUE:' + i.nome); // desfaz a transação inteira

    // "Foto" do item no momento da compra
    db.prepare(
      `INSERT INTO itens_pedido (pedido_id, variacao_id, nome_produto, descricao_variacao, preco_unitario, quantidade)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(pedidoId, i.variacao_id, i.nome, i.variacao, i.preco, i.quantidade);
  }

  // RN03: o UNIQUE (cupom_id, cliente_id) do banco impede o uso repetido, mesmo se o código falhar
  if (cupomId) {
    db.prepare('INSERT INTO cupons_usados (cupom_id, cliente_id, usado_em) VALUES (?, ?, ?)')
      .run(cupomId, cliente.id, new Date().toISOString());
  }

  db.prepare('DELETE FROM carrinhos WHERE id = ?').run(carrinhoId); // esvazia o carrinho (itens vão junto)
  return pedidoId;
});

// POST /api/pedidos   (exige login)
// Entrada (JSON): { carrinho_id, cep, cupom, endereco, metodo_pagamento }
// Saída: 201 { pedido_id, status, total, codigo_transacao } ou erro com { erro }
router.post('/pedidos', autenticar, (req, res) => {
  const { carrinho_id, cep, cupom, metodo_pagamento } = req.body;
  const endereco = String(req.body.endereco || '').trim();

  if (!METODOS.includes(metodo_pagamento)) {
    return res.status(400).json({ erro: 'Escolha uma forma de pagamento' });
  }
  if (endereco.length < 5) return res.status(400).json({ erro: 'Informe o endereço de entrega' });

  // O servidor recalcula tudo: preços, desconto, frete e total
  const r = calcularResumo(carrinho_id, req.cliente, cep, cupom);
  if (r.erro) return res.status(r.status).json({ erro: r.erro });
  const { resumo, cupomId } = r;

  if (!resumo.frete) return res.status(400).json({ erro: resumo.erros.cep || 'Informe o CEP para calcular o frete' });
  if (resumo.erros.cupom) return res.status(400).json({ erro: resumo.erros.cupom });
  if (resumo.avisos.length > 0) return res.status(409).json({ erro: resumo.avisos.join(' | ') });

  let pedidoId;
  try {
    pedidoId = criarPedido({ cliente: req.cliente, carrinhoId: carrinho_id, resumo, cupomId, metodo: metodo_pagamento, endereco });
  } catch (err) {
    if (String(err.message).startsWith('ESTOQUE:')) {
      return res.status(409).json({ erro: 'Estoque insuficiente: ' + err.message.slice(8) });
    }
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'Você já utilizou este cupom' });
    }
    console.error(err);
    return res.status(500).json({ erro: 'Não foi possível criar o pedido' });
  }

  // Pagamento (simulado) e atualização do status
  const pag = processarPagamento({ metodo: metodo_pagamento, valor: resumo.total });
  db.prepare('UPDATE pedidos SET status = ?, codigo_transacao = ? WHERE id = ?')
    .run(pag.status, pag.codigo_transacao, pedidoId);

  res.status(201).json({ pedido_id: pedidoId, status: pag.status, total: resumo.total, codigo_transacao: pag.codigo_transacao });
});

// GET /api/pedidos/:id   (exige login)
// Saída: o pedido com seus itens, ou 404 se não existir OU for de outro cliente.
// Usamos 404 (e não 403) para nem revelar que aquele número de pedido existe.
router.get('/pedidos/:id', autenticar, (req, res) => {
  const p = db
    .prepare('SELECT * FROM pedidos WHERE id = ? AND cliente_id = ?')
    .get(req.params.id, req.cliente.id);
  if (!p) return res.status(404).json({ erro: 'Pedido não encontrado' });

  p.itens = db
    .prepare('SELECT nome_produto, descricao_variacao, preco_unitario, quantidade FROM itens_pedido WHERE pedido_id = ?')
    .all(p.id);
  res.json(p);
});

module.exports = router;