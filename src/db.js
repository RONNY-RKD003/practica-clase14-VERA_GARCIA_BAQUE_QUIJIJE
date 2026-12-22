const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const archivo =
  process.env.NODE_ENV === 'test'
    ? ':memory:'
    : process.env.DB_RUTA || path.join(__dirname, '..', 'datos.db');

if (archivo !== ':memory:') {
  fs.mkdirSync(path.dirname(archivo), { recursive: true });
}

const db = new sqlite3.Database(archivo, (err) => {
  if (err) {
    console.error('Error al conectar con SQLite:', err.message);
  } else if (process.env.NODE_ENV !== 'test') {
    console.log('Conectado a SQLite en:', archivo);
  }
});

db.listo = new Promise((resolve, reject) => {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS productos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        descripcion TEXT DEFAULT '',
        precio REAL NOT NULL
      )
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        correo TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        rol TEXT NOT NULL DEFAULT 'usuario'
        CHECK (rol IN ('usuario', 'admin'))
      )
    `);
    db.run(`
      CREATE INDEX IF NOT EXISTS idx_productos_nombre
      ON productos(nombre)
    `);
    db.run('SELECT 1', (error) => (error ? reject(error) : resolve()));
  });
});

module.exports = db;
