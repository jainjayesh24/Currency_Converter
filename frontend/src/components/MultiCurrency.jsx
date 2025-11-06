import { useState } from 'react';

function MultiCurrency({ currencies, token }) {
  const [from, setFrom] = useState('USD');
  const [amount, setAmount] = useState(100);
  const [selectedCurrencies, setSelectedCurrencies] = useState(['EUR', 'GBP', 'JPY', 'INR']);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleConvert = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/convert/multi', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        },
        body: JSON.stringify({
          from,
          toCurrencies: selectedCurrencies,
          amount: parseFloat(amount)
        })
      });
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Multi-currency conversion error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCurrency = (currency) => {
    setSelectedCurrencies(prev =>
      prev.includes(currency)
        ? prev.filter(c => c !== currency)
        : [...prev, currency]
    );
  };

  const popularCurrencies = ['EUR', 'GBP', 'JPY', 'CNY', 'INR', 'AUD', 'CAD', 'CHF'];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
        🌐 Multi-Currency Calculator
      </h2>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              From Currency
            </label>
            <select
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              {Object.entries(currencies).map(([code, name]) => (
                <option key={code} value={code}>
                  {code} - {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Amount
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Select Target Currencies ({selectedCurrencies.length} selected)
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {popularCurrencies.map((currency) => (
              <button
                key={currency}
                onClick={() => toggleCurrency(currency)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedCurrencies.includes(currency)
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {currency}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleConvert}
          disabled={loading || selectedCurrencies.length === 0}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? 'Converting...' : 'Convert to Multiple Currencies'}
        </button>

        {results && (
          <div className="mt-6 space-y-3">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              {results.amount} {results.from} equals:
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {results.conversions.map((conv) => (
                <div
                  key={conv.to}
                  className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-700 dark:to-gray-600 rounded-lg"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-800 dark:text-white">
                      {conv.to}
                    </span>
                    <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                      {conv.convertedAmount.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Rate: {conv.rate.toFixed(4)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MultiCurrency;
