# 👥 User Database Queries & Commands

## 🎯 Quick Commands

### View All Users
```bash
cd backend
npm run db:users
```

**Output Example:**
```
👥 Currency Converter - User Database Viewer
================================================================================

✅ Total Users: 3

================================================================================

👤 User #1 (1/3)
   Username: jainjayesh24
   Email: jain@test.com
   Created: 11/3/2025, 1:45:23 PM
--------------------------------------------------------------------------------
   📊 Conversions: 5
   💰 Total Amount Converted: 12450.00
   📜 Recent Conversions:
      • 100 USD → 92.50 EUR
      • 50 GBP → 63.50 USD
      • 200 EUR → 18000.00 INR
```

---

### View Specific User Details
```bash
cd backend
npm run db:user 1
```

Replace `1` with the user ID you want to view.

**Output Example:**
```
👤 Detailed User Information (ID: 1)
================================================================================

📋 User Profile:
   ID: 1
   Username: jainjayesh24
   Email: jain@test.com
   Account Created: 11/3/2025, 1:45:23 PM

--------------------------------------------------------------------------------

📊 Conversion History: 5 total conversions

1. Conversion #12
   From: 100 USD
   To:   92.50 EUR
   Rate: 1 USD = 0.9250 EUR
   Date: 11/3/2025, 2:30:00 PM

2. Conversion #13
   From: 50 GBP
   To:   63.50 USD
   Rate: 1 GBP = 1.2700 USD
   Date: 11/3/2025, 2:31:00 PM

--------------------------------------------------------------------------------

📈 User Statistics:
   Total Conversions: 5
   Total Amount Converted: 12450.00
   First Conversion: 11/3/2025, 1:50:00 PM
   Last Conversion: 11/3/2025, 2:31:00 PM

🔝 Most Used Currency Pairs:
   1. USD → EUR (3 times)
   2. GBP → USD (1 times)
   3. EUR → INR (1 times)
```

---

## 📊 SQL Queries for User Data

### 1. View All Users
```sql
SELECT * FROM users ORDER BY created_at DESC;
```

### 2. View User with Conversion Count
```sql
SELECT 
  u.id,
  u.username,
  u.email,
  u.created_at,
  COUNT(c.id) as total_conversions
FROM users u
LEFT JOIN conversion_history c ON u.id = c.user_id
GROUP BY u.id
ORDER BY total_conversions DESC;
```

### 3. View Specific User Details
```sql
SELECT * FROM users WHERE id = 1;
```

### 4. View User's Conversions
```sql
SELECT * FROM conversion_history 
WHERE user_id = 1 
ORDER BY timestamp DESC;
```

### 5. User Statistics
```sql
SELECT 
  u.username,
  u.email,
  COUNT(c.id) as conversions,
  SUM(c.amount) as total_amount,
  MIN(c.timestamp) as first_conversion,
  MAX(c.timestamp) as last_conversion
FROM users u
LEFT JOIN conversion_history c ON u.id = c.user_id
WHERE u.id = 1
GROUP BY u.id;
```

### 6. Most Active Users
```sql
SELECT 
  u.username,
  u.email,
  COUNT(c.id) as conversion_count
FROM users u
LEFT JOIN conversion_history c ON u.id = c.user_id
GROUP BY u.id
ORDER BY conversion_count DESC
LIMIT 10;
```

### 7. User's Favorite Currency Pairs
```sql
SELECT 
  from_currency,
  to_currency,
  COUNT(*) as usage_count
FROM conversion_history
WHERE user_id = 1
GROUP BY from_currency, to_currency
ORDER BY usage_count DESC;
```

### 8. Guest vs Registered User Conversions
```sql
SELECT 
  CASE 
    WHEN user_id IS NULL THEN 'Guest'
    ELSE 'Registered'
  END as user_type,
  COUNT(*) as conversions
FROM conversion_history
GROUP BY user_type;
```

### 9. User Registration Timeline
```sql
SELECT 
  DATE(created_at) as date,
  COUNT(*) as new_users
FROM users
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

### 10. Find User by Email
```sql
SELECT * FROM users WHERE email = 'jain@test.com';
```

### 11. Find User by Username
```sql
SELECT * FROM users WHERE username LIKE '%jayesh%';
```

### 12. Users Who Haven't Made Conversions
```sql
SELECT u.* 
FROM users u
LEFT JOIN conversion_history c ON u.id = c.user_id
WHERE c.id IS NULL;
```

---

## 🛠 Using SQLite CLI

### Open Database
```bash
cd backend
sqlite3 currency.db
```

### View Users Table Schema
```sql
.schema users
```

**Output:**
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### View Conversion History Schema
```sql
.schema conversion_history
```

**Output:**
```sql
CREATE TABLE conversion_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  from_currency TEXT NOT NULL,
  to_currency TEXT NOT NULL,
  amount REAL NOT NULL,
  converted_amount REAL NOT NULL,
  rate REAL NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### View All Tables
```sql
.tables
```

**Output:**
```
conversion_history  users
```

### Pretty Print Table Data
```sql
.mode column
.headers on
SELECT * FROM users;
```

### Export User Data to CSV
```sql
.mode csv
.output users.csv
SELECT * FROM users;
.output stdout
```

### Count Users
```sql
SELECT COUNT(*) as total_users FROM users;
```

---

## 🔍 Advanced Queries

### Complete User Profile with All Data
```sql
SELECT 
  u.id,
  u.username,
  u.email,
  u.created_at,
  COUNT(c.id) as total_conversions,
  SUM(c.amount) as total_amount_converted,
  MIN(c.timestamp) as first_conversion,
  MAX(c.timestamp) as last_conversion,
  GROUP_CONCAT(DISTINCT c.from_currency) as currencies_used
FROM users u
LEFT JOIN conversion_history c ON u.id = c.user_id
WHERE u.id = 1
GROUP BY u.id;
```

### Daily Activity per User
```sql
SELECT 
  u.username,
  DATE(c.timestamp) as date,
  COUNT(*) as conversions_per_day
FROM users u
JOIN conversion_history c ON u.id = c.user_id
WHERE u.id = 1
GROUP BY u.id, DATE(c.timestamp)
ORDER BY date DESC;
```

### User Conversion Summary by Currency
```sql
SELECT 
  u.username,
  c.from_currency,
  COUNT(*) as times_used,
  SUM(c.amount) as total_amount
FROM users u
JOIN conversion_history c ON u.id = c.user_id
WHERE u.id = 1
GROUP BY u.id, c.from_currency
ORDER BY times_used DESC;
```

---

## 📱 API Endpoints for User Data

### Get All Users (Admin - Add this endpoint)
```http
GET http://localhost:3000/api/admin/users
```

### Get User by ID
```http
GET http://localhost:3000/api/auth/me
Headers: Authorization: Bearer <token>
```

### Get User's Conversion History
```http
GET http://localhost:3000/api/history/all
Headers: Authorization: Bearer <token>
```

### Get User Statistics
```http
GET http://localhost:3000/api/stats
Headers: Authorization: Bearer <token>
```

---

## 🎯 Quick Reference Table

| Command | Purpose |
|---------|---------|
| `npm run db:users` | View all registered users |
| `npm run db:user <id>` | View specific user details |
| `npm run db:view` | View all conversions (all users) |
| `npm run db:seed` | Add sample data |
| `npm run db:migrate` | Update database schema |

---

## 💡 Tips

1. **User ID**: Each user has a unique ID (auto-increment)
2. **Email Unique**: Can't register same email twice
3. **Username Unique**: Can't have duplicate usernames
4. **Guest Users**: Conversions with `user_id = NULL` are from guests
5. **Password**: Stored as bcrypt hash (never visible in plain text)

---

## 🔐 Security Note

⚠️ **Never share or expose:**
- User passwords (even hashed)
- JWT tokens
- Database file

✅ **Safe to view:**
- Usernames
- Emails (with user permission)
- Conversion statistics
- Aggregated data

---

**All set!** You can now view all user data and their conversion history using the commands above. 🎉
