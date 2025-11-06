import { useState, useEffect } from 'react';
import Auth from './components/Auth';
import MultiCurrency from './components/MultiCurrency';
import Analytics from './components/Analytics';
import './index.css';

function App() {
  const [currencies, setCurrencies] = useState({});
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [amount, setAmount] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [history, setHistory] = useState([]);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [activeTab, setActiveTab] = useState('converter');
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    
    fetchCurrencies();
  }, []);

  useEffect(() => {
    fetchHistory();
    if (token) {
      fetchFavorites();
    }
  }, [token]);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  const getAuthHeaders = () => {
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  const fetchCurrencies = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/currencies');
      const data = await response.json();
      setCurrencies(data);
    } catch (error) {
      console.error('Error fetching currencies:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/history?limit=5', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      setHistory(data);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const fetchFavorites = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/favorites', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      setFavorites(data);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  const toggleFavorite = async () => {
    try {
      const isFavorite = favorites.some(
        f => f.from_currency === fromCurrency && f.to_currency === toCurrency
      );

      if (isFavorite) {
        await fetch('http://localhost:3000/api/favorites', {
          method: 'DELETE',
          headers: {
            ...getAuthHeaders(),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ from: fromCurrency, to: toCurrency })
        });
      } else {
        await fetch('http://localhost:3000/api/favorites', {
          method: 'POST',
          headers: {
            ...getAuthHeaders(),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ from: fromCurrency, to: toCurrency })
        });
      }
      
      fetchFavorites();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const loadFavorite = (fav) => {
    setFromCurrency(fav.from_currency);
    setToCurrency(fav.to_currency);
    setActiveTab('converter');
  };

  const handleConvert = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/convert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          from: fromCurrency,
          to: toCurrency,
          amount: parseFloat(amount),
        }),
      });
      const data = await response.json();
      setResult(data);
      fetchHistory();
    } catch (error) {
      console.error('Error converting:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setResult(null);
  };

  const handleAuthSuccess = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    setShowAuth(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
    setHistory([]);
    setResult(null);
  };

  if (showAuth) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-4xl font-bold text-gray-800 dark:text-white">
                  💸 ExchangeFlow
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 italic">
                  Where currencies flow freely
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-3 rounded-lg bg-white dark:bg-gray-700 shadow-md hover:shadow-lg transition-shadow"
                >
                  {darkMode ? '☀️' : '🌙'}
                </button>
                {user ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      👤 {user.username}
                    </span>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAuth(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
                  >
                    Login / Sign Up
                  </button>
                )}
              </div>
            </div>

            {/* Tabs */}
            <div className="mb-6 flex gap-2 overflow-x-auto">
              <button
                onClick={() => setActiveTab('converter')}
                className={`px-6 py-3 rounded-lg font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'converter'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
              >
                💱 Converter
              </button>
              <button
                onClick={() => setActiveTab('multi')}
                className={`px-6 py-3 rounded-lg font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'multi'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
              >
                🌐 Multi-Currency
              </button>
              {user && (
                <button
                  onClick={() => setActiveTab('analytics')}
                  className={`px-6 py-3 rounded-lg font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'analytics'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
                >
                  📊 Analytics
                </button>
              )}
            </div>

            {!user && activeTab === 'converter' && (
              <div className="mb-6 p-4 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded-lg">
                ℹ️ Login to access favorites and analytics features.
              </div>
            )}

            {activeTab === 'converter' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-6">
                <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Amount
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Enter amount"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      From
                    </label>
                    <select
                      value={fromCurrency}
                      onChange={(e) => setFromCurrency(e.target.value)}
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
                      To
                    </label>
                    <select
                      value={toCurrency}
                      onChange={(e) => setToCurrency(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                    >
                      {Object.entries(currencies).map(([code, name]) => (
                        <option key={code} value={code}>
                          {code} - {name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={handleConvert}
                    disabled={loading}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Converting...' : 'Convert'}
                  </button>
                  <button
                    onClick={handleSwap}
                    className="px-6 py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
                    title="Swap currencies"
                  >
                    ⇄
                  </button>
                  {user && (
                    <button
                      onClick={toggleFavorite}
                      className={`px-6 py-3 rounded-lg transition-colors ${
                        favorites.some(f => f.from_currency === fromCurrency && f.to_currency === toCurrency)
                          ? 'bg-yellow-400 hover:bg-yellow-500 text-gray-900'
                          : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                      }`}
                      title={favorites.some(f => f.from_currency === fromCurrency && f.to_currency === toCurrency) ? "Remove from favorites" : "Add to favorites"}
                    >
                      ⭐
                    </button>
                  )}
                </div>

                {result && (
                  <div className="mt-6 p-6 bg-indigo-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                      Conversion Result
                    </p>
                    <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                      {result.amount} {result.from} = {result.convertedAmount.toFixed(2)} {result.to}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      Rate: 1 {result.from} = {result.rate.toFixed(4)} {result.to}
                    </p>
                  </div>
                )}
              </div>
                </div>
            )}

            {activeTab === 'multi' && (
              <MultiCurrency currencies={currencies} token={token} />
            )}

            {activeTab === 'analytics' && (
              <Analytics token={token} />
            )}

            {user && favorites.length > 0 && activeTab === 'converter' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                  ⭐ Favorite Currency Pairs
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {favorites.map((fav) => (
                    <button
                      key={fav.id}
                      onClick={() => loadFavorite(fav)}
                      className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-gray-700 dark:to-gray-600 hover:from-yellow-100 hover:to-orange-100 dark:hover:from-gray-600 dark:hover:to-gray-500 rounded-lg transition-all text-left"
                    >
                      <div className="text-sm font-bold text-gray-800 dark:text-white">
                        {fav.from_currency} → {fav.to_currency}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {history.length > 0 && activeTab === 'converter' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                  {user ? '📊 Your Recent Conversions' : '📊 Recent Conversions'}
                </h2>
                <div className="space-y-3">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {item.amount} {item.from_currency} → {item.converted_amount.toFixed(2)} {item.to_currency}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(item.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        Rate: {item.rate.toFixed(4)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
