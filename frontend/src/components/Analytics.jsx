import { useState, useEffect } from 'react';

function Analytics({ token }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchAnalytics();
    }
  }, [token]);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/analytics', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
        <p className="text-gray-600 dark:text-gray-400">
          📊 Login to view your analytics dashboard
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
        <p className="text-gray-600 dark:text-gray-400">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
          📊 Your Analytics Dashboard
        </h2>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg p-6 text-white">
            <div className="text-sm opacity-90">Total Conversions</div>
            <div className="text-4xl font-bold mt-2">
              {analytics?.total_conversions || 0}
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg p-6 text-white">
            <div className="text-sm opacity-90">Total Amount Converted</div>
            <div className="text-4xl font-bold mt-2">
              {(analytics?.total_amount || 0).toFixed(2)}
            </div>
          </div>
        </div>

        {/* Top Currency Pairs */}
        {analytics?.topPairs && analytics.topPairs.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              🔝 Most Used Currency Pairs
            </h3>
            <div className="space-y-2">
              {analytics.topPairs.map((pair, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                      #{index + 1}
                    </span>
                    <span className="text-gray-800 dark:text-white font-medium">
                      {pair.from_currency} → {pair.to_currency}
                    </span>
                  </div>
                  <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full text-sm font-semibold">
                    {pair.count} times
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Currency Usage Breakdown */}
        {analytics?.currencyBreakdown && analytics.currencyBreakdown.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              💰 Currency Usage Breakdown
            </h3>
            <div className="space-y-2">
              {analytics.currencyBreakdown.map((item, index) => {
                const maxCount = analytics.currencyBreakdown[0]?.count || 1;
                const percentage = (item.count / maxCount) * 100;
                
                return (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-700 dark:text-gray-300 font-medium">
                        {item.currency}
                      </span>
                      <span className="text-gray-600 dark:text-gray-400">
                        {item.count} conversions
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Daily Activity */}
        {analytics?.dailyActivity && analytics.dailyActivity.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              📅 Activity (Last 7 Days)
            </h3>
            <div className="grid grid-cols-7 gap-2">
              {analytics.dailyActivity.map((day, index) => {
                const maxConversions = Math.max(...analytics.dailyActivity.map(d => d.conversions));
                const height = (day.conversions / maxConversions) * 100;
                
                return (
                  <div key={index} className="flex flex-col items-center">
                    <div className="w-full flex items-end justify-center" style={{ height: '100px' }}>
                      <div
                        className="w-full bg-gradient-to-t from-indigo-500 to-purple-600 rounded-t-lg transition-all duration-500"
                        style={{ height: `${height}%`, minHeight: '5px' }}
                        title={`${day.conversions} conversions`}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-2 text-center">
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    <div className="text-xs font-semibold text-gray-800 dark:text-white">
                      {day.conversions}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {!analytics?.total_conversions && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No data yet. Start converting to see your analytics!</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Analytics;
