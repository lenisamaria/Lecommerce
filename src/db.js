// src/db.js
// Entrada: nenhuma. Saída: o objeto `db` para as rotas consultarem o banco.
// Cria todas as tabelas (se não existirem) e popula catálogo e cupons de exemplo na primeira execução.
const Database = require('better-sqlite3');
const path = require('path');
const { categorias, produtos } = require('./seed-catalogo');

const db = new Database(path.join(__dirname, '..', 'loja.db')); // cria o arquivo loja.db
db.pragma('foreign_keys = ON'); // faz o SQLite respeitar as chaves estrangeiras

db.exec(`
  CREATE TABLE IF NOT EXISTS categorias (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS produtos (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    nome         TEXT NOT NULL,
    marca        TEXT,
    descricao    TEXT,
    preco        REAL NOT NULL,
    tamanho      TEXT,
    imagem       TEXT,
    categoria_id INTEGER NOT NULL REFERENCES categorias(id)
  );

  CREATE TABLE IF NOT EXISTS variacoes (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    produto_id         INTEGER NOT NULL REFERENCES produtos(id),
    cor                TEXT,
    fragrancia         TEXT,
    cor_hex            TEXT,
    quantidade_estoque INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS carrinhos (
    id            TEXT PRIMARY KEY,
    atualizado_em TEXT NOT NULL,
    cliente_id    INTEGER REFERENCES clientes(id)
  );

  CREATE TABLE IF NOT EXISTS itens_carrinho (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    carrinho_id TEXT NOT NULL REFERENCES carrinhos(id) ON DELETE CASCADE,
    variacao_id INTEGER NOT NULL REFERENCES variacoes(id),
    quantidade  INTEGER NOT NULL CHECK (quantidade > 0),
    UNIQUE (carrinho_id, variacao_id)
  );

  CREATE TABLE IF NOT EXISTS clientes (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    nome               TEXT NOT NULL,
    email              TEXT NOT NULL UNIQUE,
    senha_hash         TEXT NOT NULL,
    consentimento_lgpd INTEGER NOT NULL,
    consentimento_em   TEXT NOT NULL,
    criado_em          TEXT NOT NULL,
    excluido_em        TEXT
  );

  CREATE TABLE IF NOT EXISTS cupons (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo       TEXT NOT NULL UNIQUE,
    tipo         TEXT NOT NULL CHECK (tipo IN ('percentual', 'fixo')),
    valor        REAL NOT NULL,
    validade     TEXT NOT NULL,
    valor_minimo REAL NOT NULL DEFAULT 0,
    ativo        INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS cupons_usados (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    cupom_id   INTEGER NOT NULL REFERENCES cupons(id),
    cliente_id INTEGER NOT NULL REFERENCES clientes(id),
    usado_em   TEXT NOT NULL,
    UNIQUE (cupom_id, cliente_id)
  );

  CREATE TABLE IF NOT EXISTS pedidos (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id        INTEGER NOT NULL REFERENCES clientes(id),
    status            TEXT NOT NULL,
    cep               TEXT NOT NULL,
    endereco_entrega  TEXT NOT NULL,
    metodo_pagamento  TEXT NOT NULL CHECK (metodo_pagamento IN ('pix', 'cartao', 'boleto')),
    subtotal          REAL NOT NULL,
    desconto          REAL NOT NULL DEFAULT 0,
    valor_frete       REAL NOT NULL,
    total             REAL NOT NULL,
    cupom_codigo      TEXT,
    codigo_transacao  TEXT,
    criado_em         TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS itens_pedido (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    pedido_id          INTEGER NOT NULL REFERENCES pedidos(id),
    variacao_id        INTEGER NOT NULL REFERENCES variacoes(id),
    nome_produto       TEXT NOT NULL,
    descricao_variacao TEXT,
    preco_unitario     REAL NOT NULL,
    quantidade         INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS avaliacoes (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    produto_id    INTEGER NOT NULL REFERENCES produtos(id),
    cliente_id    INTEGER NOT NULL REFERENCES clientes(id),
    nota          INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
    comentario    TEXT,
    criado_em     TEXT NOT NULL,
    atualizado_em TEXT NOT NULL,
    UNIQUE (produto_id, cliente_id)
  );

  CREATE TABLE IF NOT EXISTS exclusoes_lgpd (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id    INTEGER NOT NULL,
    solicitado_em TEXT NOT NULL,
    concluido_em  TEXT NOT NULL
  );
`);

// Migration: garante a coluna cliente_id em bancos criados antes dela existir.
const colunasCarrinho = db.prepare('PRAGMA table_info(carrinhos)').all().map((c) => c.name);
if (!colunasCarrinho.includes('cliente_id')) {
  db.exec('ALTER TABLE carrinhos ADD COLUMN cliente_id INTEGER REFERENCES clientes(id)');
}

// Migration: garante a coluna excluido_em em bancos criados antes dela existir.
const colunasClientes = db.prepare('PRAGMA table_info(clientes)').all().map((c) => c.name);
if (!colunasClientes.includes('excluido_em')) {
  db.exec('ALTER TABLE clientes ADD COLUMN excluido_em TEXT');
}

// ---------- Catálogo de exemplo (só entra se o banco estiver vazio) ----------
if (db.prepare('SELECT COUNT(*) AS n FROM categorias').get().n === 0) {
  const addCat = db.prepare('INSERT INTO categorias (nome) VALUES (?)');
  const addProd = db.prepare(
    `INSERT INTO produtos (nome, marca, descricao, preco, tamanho, imagem, categoria_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const addVar = db.prepare(
    `INSERT INTO variacoes (produto_id, cor, fragrancia, cor_hex, quantidade_estoque)
     VALUES (?, ?, ?, ?, ?)`
  );

  // transaction = ou grava tudo, ou não grava nada
  db.transaction(() => {
    const idCategoria = {};
    categorias.forEach((nome) => { idCategoria[nome] = addCat.run(nome).lastInsertRowid; });

    produtos.forEach((p) => {
      const idProduto = addProd.run(
        p.nome, p.marca, p.descricao, p.preco, p.tamanho, p.imagem, idCategoria[p.categoria]
      ).lastInsertRowid;
      p.variacoes.forEach((v) => addVar.run(idProduto, v.cor, v.fragrancia, v.cor_hex, v.estoque));
    });
  })();
  console.log('Catálogo criado: ' + produtos.length + ' produtos.');
}

// ---------- Cupons de exemplo ----------
if (db.prepare('SELECT COUNT(*) AS n FROM cupons').get().n === 0) {
  const addCupom = db.prepare(
    'INSERT INTO cupons (codigo, tipo, valor, validade, valor_minimo) VALUES (?,?,?,?,?)'
  );
  addCupom.run('BEMVINDA10', 'percentual', 10, '2027-12-31', 0);   // 10% em qualquer compra
  addCupom.run('VERAO20', 'fixo', 20, '2027-12-31', 150);          // R$ 20 em compras a partir de R$ 150
  addCupom.run('EXPIRADO5', 'percentual', 5, '2024-01-01', 0);     // já vencido (teste da RN03)
  console.log('Cupons de exemplo criados.');
}

module.exports = db;
