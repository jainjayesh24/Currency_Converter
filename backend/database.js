import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new sqlite3.Database(join(__dirname, 'currency.db'));

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS conversion_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_currency TEXT NOT NULL,
      to_currency TEXT NOT NULL,
      amount REAL NOT NULL,
      converted_amount REAL NOT NULL,
      rate REAL NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

export const saveConversion = (fromCurrency, toCurrency, amount, convertedAmount, rate) => {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO conversion_history (from_currency, to_currency, amount, converted_amount, rate)
       VALUES (?, ?, ?, ?, ?)`,
      [fromCurrency, toCurrency, amount, convertedAmount, rate],
      function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      }
    );
  });
};

export const getHistory = (limit = 10) => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM conversion_history 
       ORDER BY timestamp DESC 
       LIMIT ?`,
      [limit],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
};

export default db;
