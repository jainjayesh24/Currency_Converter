import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new sqlite3.Database(join(__dirname, 'currency.db'));

console.log('\n📊 ExchangeFlow Database Viewer\n');
console.log('='.repeat(80));

db.all('SELECT * FROM conversion_history ORDER BY timestamp DESC', [], (err, rows) => {
  if (err) {
    console.error('❌ Error:', err.message);
    return;
  }

  if (rows.length === 0) {
    console.log('\n📭 No conversions found. Database is empty.\n');
    db.close();
    return;
  }

  console.log(`\n✅ Total Conversions: ${rows.length}\n`);
  console.log('='.repeat(80));

  rows.forEach((row, index) => {
    console.log(`\n📌 Conversion #${row.id} (${index + 1}/${rows.length})`);
    console.log(`   From: ${row.amount} ${row.from_currency}`);
    console.log(`   To:   ${row.converted_amount.toFixed(2)} ${row.to_currency}`);
    console.log(`   Rate: 1 ${row.from_currency} = ${row.rate.toFixed(4)} ${row.to_currency}`);
    console.log(`   Date: ${new Date(row.timestamp).toLocaleString()}`);
    console.log('-'.repeat(80));
  });

  db.get('SELECT COUNT(*) as total, SUM(amount) as total_amount FROM conversion_history', [], (err, stats) => {
    if (!err && stats) {
      console.log('\n📈 Database Statistics:');
      console.log(`   Total Conversions: ${stats.total}`);
      console.log(`   Total Amount Converted: ${stats.total_amount?.toFixed(2) || 0}`);
    }
    console.log('\n' + '='.repeat(80) + '\n');
    db.close();
  });
});
