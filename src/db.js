// src/db.js
// Entrada: nenhuma. Saída: o objeto `db` para as rotas consultarem o banco.
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'loja.db')); // cria o arquivo loja.db
db.pragma('foreign_keys = ON'); // faz o SQLite respeitar as chaves estrangeiras

// Cria as tabelas só se ainda não existirem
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
    categoria_id INTEGER NOT NULL REFERENCES categorias(id)
  );

  CREATE TABLE IF NOT EXISTS variacoes (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    produto_id         INTEGER NOT NULL REFERENCES produtos(id),
    cor                TEXT,
    fragrancia         TEXT,
    quantidade_estoque INTEGER NOT NULL DEFAULT 0
  );

    CREATE TABLE IF NOT EXISTS carrinhos (
    id            TEXT PRIMARY KEY,
    atualizado_em TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS itens_carrinho (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    carrinho_id TEXT NOT NULL REFERENCES carrinhos(id) ON DELETE CASCADE,
    variacao_id INTEGER NOT NULL REFERENCES variacoes(id),
    quantidade  INTEGER NOT NULL CHECK (quantidade > 0),
    UNIQUE (carrinho_id, variacao_id)
  );
`);

// Dados de exemplo (só roda se o banco estiver vazio)
const total = db.prepare('SELECT COUNT(*) AS n FROM categorias').get().n;
if (total === 0) {
  const addCat = db.prepare('INSERT INTO categorias (nome) VALUES (?)');
  const addProd = db.prepare(
    'INSERT INTO produtos (nome, marca, descricao, preco, tamanho, categoria_id) VALUES (?,?,?,?,?,?)'
  );
  const addVar = db.prepare(
    'INSERT INTO variacoes (produto_id, cor, fragrancia, quantidade_estoque) VALUES (?,?,?,?)'
  );

  // transaction = ou grava tudo, ou não grava nada
  db.transaction(() => {
    const maq = addCat.run('Maquiagem').lastInsertRowid;
    const skin = addCat.run('Skincare').lastInsertRowid;
    const cab = addCat.run('Cabelo').lastInsertRowid;
    const perf = addCat.run('Perfumaria').lastInsertRowid;

    let p = addProd.run('Batom Matte', 'Marca Exemplo', 'Batom de longa duração', 39.9, '3,5 g', maq).lastInsertRowid;
    addVar.run(p, 'Vermelho', null, 10);
    addVar.run(p, 'Rosa', null, 5);

    p = addProd.run('Base Líquida', 'Marca Exemplo', 'Cobertura média, acabamento natural', 69.9, '30 ml', maq).lastInsertRowid;
    addVar.run(p, 'Bege claro', null, 8);
    addVar.run(p, 'Bege médio', null, 0);

    p = addProd.run('Creme Hidratante Facial', 'Dermo Exemplo', 'Para pele sensível', 59.9, '50 g', skin).lastInsertRowid;
    addVar.run(p, null, null, 20);

    p = addProd.run('Shampoo Cachos', 'Capilar Exemplo', 'Para cabelo cacheado', 34.5, '300 ml', cab).lastInsertRowid;
    addVar.run(p, null, null, 15);

    p = addProd.run('Perfume Floral', 'Essência Exemplo', 'Eau de parfum', 189.0, '100 ml', perf).lastInsertRowid;
    addVar.run(p, null, 'Floral', 3);
    addVar.run(p, null, 'Amadeirada', 0);

    // Produto totalmente sem estoque, para testar a RN02
    p = addProd.run('Sérum Vitamina C', 'Dermo Exemplo', 'Ação antioxidante', 89.9, '30 ml', skin).lastInsertRowid;
    addVar.run(p, null, null, 0);
  })();
  console.log('Banco populado com dados de exemplo.');
}

module.exports = db;