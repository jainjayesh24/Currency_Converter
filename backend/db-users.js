import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new sqlite3.Database(join(__dirname, 'currency.db'));

console.log('\n👥 ExchangeFlow - User Database Viewer\n');
console.log('='.repeat(80));

// Get all users
db.all('SELECT * FROM users ORDER BY created_at DESC', [], (err, users) => {
  if (err) {
    console.error('❌ Error:', err.message);
    db.close();
    return;
  }

  if (users.length === 0) {
    console.log('\n📭 No users found. Database is empty.\n');
    db.close();
    return;
  }

  console.log(`\n✅ Total Users: ${users.length}\n`);
  console.log('='.repeat(80));

  let processedUsers = 0;

  users.forEach((user, index) => {
    console.log(`\n👤 User #${user.id} (${index + 1}/${users.length})`);
    console.log(`   Username: ${user.username}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Created: ${new Date(user.created_at).toLocaleString()}`);
    console.log('-'.repeat(80));

    // Get conversion count for this user
    db.get(
      'SELECT COUNT(*) as total, SUM(amount) as total_amount FROM conversion_history WHERE user_id = ?',
      [user.id],
      (err, stats) => {
        if (!err && stats) {
          console.log(`   📊 Conversions: ${stats.total}`);
          console.log(`   💰 Total Amount Converted: ${stats.total_amount?.toFixed(2) || 0}`);
        }

        // Get recent conversions for this user
        db.all(
          'SELECT * FROM conversion_history WHERE user_id = ? ORDER BY timestamp DESC LIMIT 3',
          [user.id],
          (err, conversions) => {
            if (!err && conversions.length > 0) {
              console.log(`   📜 Recent Conversions:`);
              conversions.forEach((conv) => {
                console.log(`      • ${conv.amount} ${conv.from_currency} → ${conv.converted_amount.toFixed(2)} ${conv.to_currency}`);
              });
            }
            console.log('');

            processedUsers++;
            if (processedUsers === users.length) {
              // All users processed, show summary
              console.log('='.repeat(80));
              db.get(
                'SELECT COUNT(*) as total FROM conversion_history WHERE user_id IS NOT NULL',
                [],
                (err, totals) => {
                  if (!err && totals) {
                    console.log(`\n📈 Overall Statistics:`);
                    console.log(`   Total Registered Users: ${users.length}`);
                    console.log(`   Total User Conversions: ${totals.total}`);
                  }
                  
                  // Guest conversions
                  db.get(
                    'SELECT COUNT(*) as total FROM conversion_history WHERE user_id IS NULL',
                    [],
                    (err, guest) => {
                      if (!err && guest) {
                        console.log(`   Guest Conversions: ${guest.total}`);
                      }
                      console.log('\n' + '='.repeat(80) + '\n');
                      db.close();
                    }
                  );
                }
              );
            }
          }
        );
      }
    );
  });
});
