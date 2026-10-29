// src/routes/checkout.js
const express = require('express');
const db = require('../db');
const { autenticar } = require('../auth');
const { calcularFrete } = require('../frete');
const { buscarCarrinho, montarCarrinho } = require('./carrinho');
const router = express.Router();

const arredonda = (n) => Math.round(n * 100) / 100;
const emReais = (n) => 'R$ ' + n.toFixed(2).replace('.', ',');

// Valida um cupom segundo a RN03.
// Entrada: código digitado, id do cliente, subtotal do carrinho.
// Saída: { ok: true, cupom, desconto } ou { ok: false, erro: "motivo" }
function validarCupom(codigoDigitado, clienteId, subtotal) {
  const codigo = String(codigoDigitado || '').trim().toUpperCase();
  const cupom = db.prepare('SELECT * FROM cupons WHERE codigo = ? AND ativo = 1').get(codigo);
  if (!cupom) return { ok: false, erro: 'Cupom inválido' };

  const hoje = new Date().toISOString().slice(0, 10);
  if (cupom.validade < hoje) return { ok: false, erro: 'Cupom expirado' };

  const jaUsou = db
    .prepare('SELECT id FROM cupons_usados WHERE cupom_id = ? AND cliente_id = ?')
    .get(cupom.id, clienteId);
  if (jaUsou) return { ok: false, erro: 'Você já utilizou este cupom' };

  if (subtotal < cupom.valor_minimo) {
    return { ok: false, erro: `Este cupom vale para compras a partir de ${emReais(cupom.valor_minimo)}` };
  }

  const bruto = cupom.tipo === 'percentual' ? (subtotal * cupom.valor) / 100 : cupom.valor;
  const desconto = arredonda(Math.min(bruto, subtotal));
  return { ok: true, cupom, desconto };
}

// Calcula o resumo do pedido a partir do que está NO BANCO (nunca do que o front diz).
// Entrada: id do carrinho, cliente logado, cep e código do cupom (os dois últimos opcionais).
// Saída: { status, erro } se algo impede o cálculo, ou { resumo, cupomId } se deu certo.
function calcularResumo(carrinho_id, cliente, cep, cupom) {
  if (!buscarCarrinho(carrinho_id)) {
    return { status: 404, erro: 'Carrinho não encontrado ou expirado' };
  }

  // Liga o carrinho ao cliente logado (ou recusa se for de outra pessoa)
  const dono = db.prepare('SELECT cliente_id FROM carrinhos WHERE id = ?').get(carrinho_id).cliente_id;
  if (dono && dono !== cliente.id) {
    return { status: 403, erro: 'Este carrinho pertence a outro cliente' };
  }
  if (!dono) {
    db.prepare('UPDATE carrinhos SET cliente_id = ? WHERE id = ?').run(cliente.id, carrinho_id);
  }

  const carrinho = montarCarrinho(carrinho_id);
  if (carrinho.itens.length === 0) return { status: 400, erro: 'Carrinho vazio' };

  // RN02: o estoque pode ter mudado desde que o item foi adicionado
  const avisos = carrinho.itens
    .filter((i) => i.quantidade > i.estoque)
    .map((i) => `${i.nome}: restam apenas ${i.estoque} unidade(s) em estoque`);

  const subtotal = carrinho.total;
  const erros = {};

  let frete = null;
  if (cep) {
    frete = calcularFrete(cep);
    if (!frete) erros.cep = 'CEP inválido. Digite os 8 números.';
  }

  let desconto = null;
  let cupomId = null;
  if (cupom) {
    const v = validarCupom(cupom, cliente.id, subtotal);
    if (v.ok) {
      desconto = { codigo: v.cupom.codigo, valor: v.desconto };
      cupomId = v.cupom.id;
    } else {
      erros.cupom = v.erro;
    }
  }

  const total = arredonda(subtotal - (desconto ? desconto.valor : 0) + (frete ? frete.valor : 0));
  return { resumo: { itens: carrinho.itens, subtotal, desconto, frete, total, erros, avisos }, cupomId };
}

// POST /api/checkout/resumo   (exige login)
// Entrada (JSON): { carrinho_id, cep, cupom }  (cep e cupom são opcionais)
// Saída: { itens, subtotal, desconto, frete, total, erros, avisos }
router.post('/checkout/resumo', autenticar, (req, res) => {
  const r = calcularResumo(req.body.carrinho_id, req.cliente, req.body.cep, req.body.cupom);
  if (r.erro) return res.status(r.status).json({ erro: r.erro });
  res.json(r.resumo);
});

module.exports = router;
module.exports.calcularResumo = calcularResumo; // reaproveitada pela criação do pedido