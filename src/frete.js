// src/frete.js
// Simula uma transportadora. Para trocar por uma API real, só este arquivo muda.

// 1º dígito do CEP da loja (CEPs começam por 0 a 9, indicando a região do país).
// Ajuste para o CEP da sua loja fictícia. O valor 3 corresponde à região de Minas Gerais.
const REGIAO_DA_LOJA = 3;

// Entrada: CEP (texto, com ou sem hífen).
// Saída: { cep, valor, prazo_dias_uteis } ou null se o CEP for inválido.
function calcularFrete(cepTexto) {
  const cep = String(cepTexto || '').replace(/\D/g, ''); // tira tudo que não é número
  if (cep.length !== 8) return null;

  // Quanto mais "longe" a região da loja, mais caro e mais demorado
  const distancia = Math.abs(Number(cep[0]) - REGIAO_DA_LOJA);
  return {
    cep,
    valor: 15 + distancia * 5,              // R$ 15,00 + R$ 5,00 por "região" de distância
    prazo_dias_uteis: 3 + distancia * 2,    // 3 dias + 2 por "região" de distância
  };
}

module.exports = { calcularFrete };