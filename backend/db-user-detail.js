import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const userId = process.argv[2];

if (!userId) {
  console.log('\n❌ Usage: npm run db:user <user_id>');
  console.log('Example: npm run db:user 1\n');
  process.exit(1);
}

const db = new sqlite3.Database(join(__dirname, 'currency.db'));

console.log(`\n👤 Detailed User Information (ID: ${userId})\n`);
console.log('='.repeat(80));

// Get user details
db.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
  if (err) {
    console.error('❌ Error:', err.message);
    db.close();
    return;
  }

  if (!user) {
    console.log(`\n📭 User with ID ${userId} not found.\n`);
    db.close();
    return;
  }

  console.log('\n📋 User Profile:');
  console.log(`   ID: ${user.id}`);
  console.log(`   Username: ${user.username}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Account Created: ${new Date(user.created_at).toLocaleString()}`);
  console.log('\n' + '-'.repeat(80));

  // Get all conversions for this user
  db.all(
    'SELECT * FROM conversion_history WHERE user_id = ? ORDER BY timestamp DESC',
    [userId],
    (err, conversions) => {
      if (err) {
        console.error('❌ Error fetching conversions:', err.message);
        db.close();
        return;
      }

      console.log(`\n📊 Conversion History: ${conversions.length} total conversions\n`);
      
      if (conversions.length === 0) {
        console.log('   No conversions yet.\n');
        db.close();
        return;
      }

      conversions.forEach((conv, index) => {
        console.log(`${index + 1}. Conversion #${conv.id}`);
        console.log(`   From: ${conv.amount} ${conv.from_currency}`);
        console.log(`   To:   ${conv.converted_amount.toFixed(2)} ${conv.to_currency}`);
        console.log(`   Rate: 1 ${conv.from_currency} = ${conv.rate.toFixed(4)} ${conv.to_currency}`);
        console.log(`   Date: ${new Date(conv.timestamp).toLocaleString()}`);
        console.log('');
      });

      // Statistics
      db.get(
        `SELECT 
          COUNT(*) as total,
          SUM(amount) as total_amount,
          MIN(timestamp) as first_conversion,
          MAX(timestamp) as last_conversion
         FROM conversion_history 
         WHERE user_id = ?`,
        [userId],
        (err, stats) => {
          if (!err && stats) {
            console.log('-'.repeat(80));
            console.log('\n📈 User Statistics:');
            console.log(`   Total Conversions: ${stats.total}`);
            console.log(`   Total Amount Converted: ${stats.total_amount?.toFixed(2) || 0}`);
            console.log(`   First Conversion: ${new Date(stats.first_conversion).toLocaleString()}`);
            console.log(`   Last Conversion: ${new Date(stats.last_conversion).toLocaleString()}`);
          }

          // Most used currency pairs
          db.all(
            `SELECT 
              from_currency, 
              to_currency, 
              COUNT(*) as count 
             FROM conversion_history 
             WHERE user_id = ? 
             GROUP BY from_currency, to_currency 
             ORDER BY count DESC 
             LIMIT 5`,
            [userId],
            (err, pairs) => {
              if (!err && pairs.length > 0) {
                console.log('\n🔝 Most Used Currency Pairs:');
                pairs.forEach((pair, i) => {
                  console.log(`   ${i + 1}. ${pair.from_currency} → ${pair.to_currency} (${pair.count} times)`);
                });
              }

              console.log('\n' + '='.repeat(80) + '\n');
              db.close();
            }
          );
        }
      );
    }
  );
});
