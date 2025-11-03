import express from 'express';
import cors from 'cors';
import { saveConversion, getHistory } from './database.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const FRANKFURTER_API = 'https://api.frankfurter.app';

app.get('/api/currencies', async (req, res) => {
  try {
    const response = await fetch(`${FRANKFURTER_API}/currencies`);
    const currencies = await response.json();
    res.json(currencies);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch currencies' });
  }
});

app.post('/api/convert', async (req, res) => {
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

    await saveConversion(from, to, parseFloat(amount), convertedAmount, rate);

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

app.get('/api/history', async (req, res) => {
  try {
    const limit = req.query.limit || 10;
    const history = await getHistory(parseInt(limit));
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
