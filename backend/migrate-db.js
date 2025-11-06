import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new sqlite3.Database(join(__dirname, 'currency.db'));

console.log('\n🔄 Migrating Database Schema...\n');

db.serialize(() => {
  // Check if user_id column exists
  db.all("PRAGMA table_info(conversion_history)", [], (err, columns) => {
    if (err) {
      console.error('❌ Error checking table:', err.message);
      db.close();
      return;
    }

    const hasUserId = columns.some(col => col.name === 'user_id');

    if (!hasUserId) {
      console.log('📝 Adding user_id column to conversion_history table...');
      
      db.run(`ALTER TABLE conversion_history ADD COLUMN user_id INTEGER`, (err) => {
        if (err) {
          console.error('❌ Error adding column:', err.message);
        } else {
          console.log('✅ Successfully added user_id column');
        }
        db.close();
      });
    } else {
      console.log('✅ Database already up to date!');
      db.close();
    }
  });
});
