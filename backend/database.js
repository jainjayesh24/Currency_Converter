import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new sqlite3.Database(join(__dirname, 'currency.db'), (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database');
  }
});

db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('❌ Error creating users table:', err.message);
    } else {
      console.log('✅ Table "users" ready');
    }
  });

  // Conversion history table with user reference
  db.run(`
    CREATE TABLE IF NOT EXISTS conversion_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      from_currency TEXT NOT NULL,
      to_currency TEXT NOT NULL,
      amount REAL NOT NULL,
      converted_amount REAL NOT NULL,
      rate REAL NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `, (err) => {
    if (err) {
      console.error('❌ Error creating conversion_history table:', err.message);
    } else {
      console.log('✅ Table "conversion_history" ready');
    }
  });

  // Favorite currency pairs table
  db.run(`
    CREATE TABLE IF NOT EXISTS favorite_pairs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      from_currency TEXT NOT NULL,
      to_currency TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, from_currency, to_currency)
    )
  `, (err) => {
    if (err) {
      console.error('❌ Error creating favorite_pairs table:', err.message);
    } else {
      console.log('✅ Table "favorite_pairs" ready');
    }
  });
});

// User operations
export const createUser = (username, email, hashedPassword) => {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`,
      [username, email, hashedPassword],
      function(err) {
        if (err) {
          console.error('❌ Error creating user:', err.message);
          reject(err);
        } else {
          console.log(`✅ User created: ${username} (ID: ${this.lastID})`);
          resolve({ id: this.lastID, username, email });
        }
      }
    );
  });
};

export const findUserByEmail = (email) => {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT * FROM users WHERE email = ?`,
      [email],
      (err, row) => {
        if (err) reject(err);
        else resolve(row);
      }
    );
  });
};

export const findUserById = (id) => {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT id, username, email, created_at FROM users WHERE id = ?`,
      [id],
      (err, row) => {
        if (err) reject(err);
        else resolve(row);
      }
    );
  });
};

// Conversion operations
export const saveConversion = (fromCurrency, toCurrency, amount, convertedAmount, rate, userId = null) => {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO conversion_history (user_id, from_currency, to_currency, amount, converted_amount, rate)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, fromCurrency, toCurrency, amount, convertedAmount, rate],
      function(err) {
        if (err) {
          console.error('❌ Error saving conversion:', err.message);
          reject(err);
        } else {
          console.log(`✅ Saved conversion #${this.lastID}: ${amount} ${fromCurrency} → ${convertedAmount.toFixed(2)} ${toCurrency}`);
          resolve({ id: this.lastID });
        }
      }
    );
  });
};

export const getHistory = (limit = 10, userId = null) => {
  return new Promise((resolve, reject) => {
    const query = userId 
      ? `SELECT * FROM conversion_history WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?`
      : `SELECT * FROM conversion_history WHERE user_id IS NULL ORDER BY timestamp DESC LIMIT ?`;
    
    const params = userId ? [userId, limit] : [limit];
    
    db.all(query, params, (err, rows) => {
      if (err) {
        console.error('❌ Error fetching history:', err.message);
        reject(err);
      } else {
        console.log(`✅ Retrieved ${rows.length} conversion records`);
        resolve(rows);
      }
    });
  });
};

export const getAllConversions = (userId = null) => {
  return new Promise((resolve, reject) => {
    const query = userId
      ? `SELECT * FROM conversion_history WHERE user_id = ? ORDER BY timestamp DESC`
      : `SELECT * FROM conversion_history ORDER BY timestamp DESC`;
    
    const params = userId ? [userId] : [];
    
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

export const clearHistory = (userId = null) => {
  return new Promise((resolve, reject) => {
    const query = userId
      ? `DELETE FROM conversion_history WHERE user_id = ?`
      : `DELETE FROM conversion_history WHERE user_id IS NULL`;
    
    const params = userId ? [userId] : [];
    
    db.run(query, params, function(err) {
      if (err) reject(err);
      else resolve({ deleted: this.changes });
    });
  });
};

export const getDatabaseStats = (userId = null) => {
  return new Promise((resolve, reject) => {
    const query = userId
      ? `SELECT COUNT(*) as total FROM conversion_history WHERE user_id = ?`
      : `SELECT COUNT(*) as total FROM conversion_history`;
    
    const params = userId ? [userId] : [];
    
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Favorite pairs operations
export const addFavoritePair = (userId, fromCurrency, toCurrency) => {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO favorite_pairs (user_id, from_currency, to_currency) VALUES (?, ?, ?)`,
      [userId, fromCurrency, toCurrency],
      function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      }
    );
  });
};

export const removeFavoritePair = (userId, fromCurrency, toCurrency) => {
  return new Promise((resolve, reject) => {
    db.run(
      `DELETE FROM favorite_pairs WHERE user_id = ? AND from_currency = ? AND to_currency = ?`,
      [userId, fromCurrency, toCurrency],
      function(err) {
        if (err) reject(err);
        else resolve({ deleted: this.changes });
      }
    );
  });
};

export const getFavoritePairs = (userId) => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM favorite_pairs WHERE user_id = ? ORDER BY created_at DESC`,
      [userId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
};

// Analytics operations
export const getUserAnalytics = (userId) => {
  return new Promise((resolve, reject) => {
    const queries = [
      // Total conversions
      db.get.bind(db, 
        `SELECT COUNT(*) as total_conversions, SUM(amount) as total_amount FROM conversion_history WHERE user_id = ?`,
        [userId]
      ),
      // Most used currency pairs
      db.all.bind(db,
        `SELECT from_currency, to_currency, COUNT(*) as count FROM conversion_history 
         WHERE user_id = ? GROUP BY from_currency, to_currency ORDER BY count DESC LIMIT 5`,
        [userId]
      ),
      // Currency usage breakdown
      db.all.bind(db,
        `SELECT from_currency as currency, COUNT(*) as count FROM conversion_history 
         WHERE user_id = ? GROUP BY from_currency ORDER BY count DESC LIMIT 10`,
        [userId]
      ),
      // Daily activity (last 7 days)
      db.all.bind(db,
        `SELECT DATE(timestamp) as date, COUNT(*) as conversions FROM conversion_history 
         WHERE user_id = ? AND timestamp >= datetime('now', '-7 days') 
         GROUP BY DATE(timestamp) ORDER BY date DESC`,
        [userId]
      )
    ];

    Promise.all([
      new Promise((res, rej) => queries[0]((err, row) => err ? rej(err) : res(row))),
      new Promise((res, rej) => queries[1]((err, rows) => err ? rej(err) : res(rows))),
      new Promise((res, rej) => queries[2]((err, rows) => err ? rej(err) : res(rows))),
      new Promise((res, rej) => queries[3]((err, rows) => err ? rej(err) : res(rows)))
    ])
    .then(([stats, topPairs, currencyBreakdown, dailyActivity]) => {
      resolve({
        ...stats,
        topPairs,
        currencyBreakdown,
        dailyActivity
      });
    })
    .catch(reject);
  });
};

export default db;
