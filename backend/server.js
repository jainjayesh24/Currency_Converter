import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { 
  saveConversion, 
  getHistory, 
  getAllConversions, 
  clearHistory, 
  getDatabaseStats,
  createUser,
  findUserByEmail,
  findUserById,
  addFavoritePair,
  removeFavoritePair,
  getFavoritePairs,
  getUserAnalytics
} from './database.js';
import { generateToken, authenticateToken, optionalAuth } from './auth.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const FRANKFURTER_API = 'https://api.frankfurter.app';

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUser(username, email, hashedPassword);
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: user.id, username: user.username, email: user.email }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Currency routes
app.get('/api/currencies', async (req, res) => {
  try {
    const response = await fetch(`${FRANKFURTER_API}/currencies`);
    const currencies = await response.json();
    res.json(currencies);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch currencies' });
  }
});

app.post('/api/convert', optionalAuth, async (req, res) => {
  try {
    const { from, to, amount } = req.body;

    if (!from || !to || !amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const response = await fetch(
      `${FRANKFURTER_API}/latest?from=${from}&to=${to}&amount=${amount}`
    );
    const data = await response.json();

    const convertedAmount = data.rates[to];
    const rate = convertedAmount / amount;

    await saveConversion(from, to, parseFloat(amount), convertedAmount, rate, req.userId);

    res.json({
      from,
      to,
      amount: parseFloat(amount),
      convertedAmount,
      rate,
      date: data.date
    });
  } catch (error) {
    res.status(500).json({ error: 'Conversion failed' });
  }
});

app.get('/api/history', optionalAuth, async (req, res) => {
  try {
    const limit = req.query.limit || 10;
    const history = await getHistory(parseInt(limit), req.userId);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

app.get('/api/history/all', optionalAuth, async (req, res) => {
  try {
    const history = await getAllConversions(req.userId);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch all history' });
  }
});

app.delete('/api/history', optionalAuth, async (req, res) => {
  try {
    const result = await clearHistory(req.userId);
    res.json({ message: 'History cleared', ...result });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

app.get('/api/stats', optionalAuth, async (req, res) => {
  try {
    const stats = await getDatabaseStats(req.userId);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Favorites routes
app.get('/api/favorites', authenticateToken, async (req, res) => {
  try {
    const favorites = await getFavoritePairs(req.userId);
    res.json(favorites);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
});

app.post('/api/favorites', authenticateToken, async (req, res) => {
  try {
    const { from, to } = req.body;
    if (!from || !to) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const result = await addFavoritePair(req.userId, from, to);
    res.json({ message: 'Favorite added', ...result });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint')) {
      return res.status(400).json({ error: 'This pair is already in favorites' });
    }
    res.status(500).json({ error: 'Failed to add favorite' });
  }
});

app.delete('/api/favorites', authenticateToken, async (req, res) => {
  try {
    const { from, to } = req.body;
    if (!from || !to) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const result = await removeFavoritePair(req.userId, from, to);
    res.json({ message: 'Favorite removed', ...result });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove favorite' });
  }
});

// Analytics route
app.get('/api/analytics', authenticateToken, async (req, res) => {
  try {
    const analytics = await getUserAnalytics(req.userId);
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Multi-currency conversion
app.post('/api/convert/multi', optionalAuth, async (req, res) => {
  try {
    const { from, toCurrencies, amount } = req.body;

    if (!from || !toCurrencies || !Array.isArray(toCurrencies) || !amount) {
      return res.status(400).json({ error: 'Invalid request format' });
    }

    const conversions = [];
    
    for (const to of toCurrencies) {
      const response = await fetch(
        `${FRANKFURTER_API}/latest?from=${from}&to=${to}&amount=${amount}`
      );
      const data = await response.json();
      
      conversions.push({
        to,
        amount: parseFloat(amount),
        convertedAmount: data.rates[to],
        rate: data.rates[to] / amount
      });
    }

    res.json({
      from,
      amount: parseFloat(amount),
      conversions,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Multi-conversion failed' });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Database viewer: npm run db:view`);
  console.log(`🌱 Seed database: npm run db:seed\n`);
});
