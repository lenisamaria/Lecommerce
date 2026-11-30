# LeBeauty — E-commerce de cosméticos

**Autora:** Lenisa Maria Costa de Sousa (2024003950)
**Disciplina:** ECOT11A - Laboratório de Engenharia de Software I (UNIFEI) - Prof. Edvard

## Sobre o projeto
Protótipo (MVP) de uma loja virtual de cosméticos e produtos de beleza, com catálogo por categoria,
busca, carrinho, cadastro e login de clientes, checkout com frete e cupom de desconto, e pedido com pagamento simulado.

## Funcionalidades implementadas
- Catálogo de produtos com filtro por categoria e busca, com variações (cor/fragrância) e indicação de "indisponível" sem estoque
- Carrinho de compras que persiste por 24 horas
- Cadastro (com termo de consentimento LGPD) e login, com senha protegida por hash e sessão que expira por inatividade
- Checkout com cálculo de frete por CEP (simulado) e cupons de desconto
- Criação de pedido com baixa de estoque e pagamento simulado (Pix, cartão, boleto)

## Em desenvolvimento
Avaliações de produtos, exclusão de conta (LGPD), painel do proprietário e testes automatizados.

## Como executar localmente
Pré-requisito: [Node.js](https://nodejs.org) (versão LTS).

```bash
git clone https://github.com/lenisamaria/ecommerce-cosmeticos.git
cd ecommerce-cosmeticos
npm install
npm run dev
```

Depois abra **http://localhost:3000** no navegador.

O banco de dados (SQLite) é criado automaticamente na primeira execução, já com produtos e cupons de exemplo.

## Dados para teste
- Cupons: `BEMVINDA10` (10%), `VERAO20` (R$ 20 em compras a partir de R$ 150) e `EXPIRADO5` (expirado, para testar a rejeição)
- CEPs de exemplo: `37500-000` e `01001-000`
- Crie uma conta na tela de cadastro (qualquer e-mail, senha com 8 ou mais caracteres)

## Tecnologias
Node.js, Express, SQLite (better-sqlite3), bcryptjs, JWT, HTML, CSS e JavaScript.