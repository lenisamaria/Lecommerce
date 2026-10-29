// src/pagamento.js
// Simula um gateway de pagamento. Para usar um real, só este arquivo muda.
const crypto = require('crypto');

// Entrada: { metodo: 'pix' | 'cartao' | 'boleto', valor }
// Saída: { status, codigo_transacao }
//   status 'pago'                 -> aprovado na hora (Pix e cartão)
//   status 'aguardando_pagamento' -> boleto: o cliente paga depois
function processarPagamento({ metodo, valor }) {
  const codigo_transacao = 'SIM-' + crypto.randomUUID().slice(0, 8).toUpperCase();
  if (metodo === 'boleto') {
    return { status: 'aguardando_pagamento', codigo_transacao };
  }
  return { status: 'pago', codigo_transacao };
}

module.exports = { processarPagamento };