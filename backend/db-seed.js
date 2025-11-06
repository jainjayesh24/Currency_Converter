import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new sqlite3.Database(join(__dirname, 'currency.db'));

console.log('\n🌱 Seeding Database with Sample Data...\n');

const sampleConversions = [
  { from: 'USD', to: 'EUR', amount: 100, converted: 92.50, rate: 0.925 },
  { from: 'GBP', to: 'USD', amount: 50, converted: 63.50, rate: 1.270 },
  { from: 'EUR', to: 'INR', amount: 200, converted: 18000, rate: 90.0 },
  { from: 'CAD', to: 'AUD', amount: 150, converted: 165, rate: 1.10 },
  { from: 'JPY', to: 'USD', amount: 10000, converted: 67.5, rate: 0.00675 },
];

db.serialize(() => {
  const stmt = db.prepare(`
    INSERT INTO conversion_history (from_currency, to_currency, amount, converted_amount, rate)
    VALUES (?, ?, ?, ?, ?)
  `);

  sampleConversions.forEach((conversion, index) => {
    stmt.run(
      conversion.from,
      conversion.to,
      conversion.amount,
      conversion.converted,
      conversion.rate,
      function(err) {
        if (err) {
          console.log(`❌ Error inserting record ${index + 1}:`, err.message);
        } else {
          console.log(`✅ Inserted: ${conversion.amount} ${conversion.from} → ${conversion.converted} ${conversion.to}`);
        }
      }
    );
  });

  stmt.finalize(() => {
    console.log('\n✅ Database seeded successfully!\n');
    db.close();
  });
});
