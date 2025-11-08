import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { aiParseCommand, aiListModels } from '../../../api';
import { addRule } from '../../../actions/rules';
import { addPurchase } from '../../../actions/purchased';

const AIAssistant = () => {
  const dispatch = useDispatch();
  const history = useHistory();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [models, setModels] = useState(['gemini-2.0-flash-exp', 'gemini-1.5-flash-002', 'gemini-1.5-pro']);
  const [selectedModel, setSelectedModel] = useState('gemini-2.0-flash-exp');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await aiListModels();
        if (data?.models?.length) {
          const enhanced = ['gemini-2.0-flash-exp', ...data.models.filter(m => m !== 'gemini-2.0-flash-exp')];
          setModels(enhanced);
        }
      } catch (err) {
        console.error('Failed to load AI models:', err);
      }
    })();
  }, []);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { data } = await aiParseCommand(message.trim(), selectedModel);
      const command = data.command;

      if (command.type === 'immediate') {
        // Execute immediate buy/sell
        const formInput = {
          stock: command.ticker,
          sharesBought: command.action === 'BUY' ? command.quantity : -command.quantity,
        };
        
        await dispatch(addPurchase(formInput, history));
        setSuccess(`✓ ${command.action === 'BUY' ? 'Bought' : 'Sold'} ${command.quantity} share${command.quantity > 1 ? 's' : ''} of ${command.ticker}`);
        setMessage('');
      } else if (command.type === 'rule') {
        // Create automated rule
        const rulePayload = {
          ticker: command.ticker,
          condition: command.condition,
          amount: command.amount,
          action: command.action,
          quantity: command.quantity,
        };
        
        await dispatch(addRule(rulePayload));
        setSuccess(`✓ Rule created: ${command.action} ${command.quantity} ${command.ticker} when price ${command.condition === 'gt' ? '>' : '<'} $${command.amount}`);
        setMessage('');
      }
    } catch (err) {
      const apiMsg = err?.response?.data?.message;
      const detail = err?.response?.data?.detail;
      setError(apiMsg ? `${apiMsg}${detail ? ` — ${detail}` : ''}` : 'Failed to process command.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-16">
      <div className="container px-6 mx-auto">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 mb-4 rounded-full bg-gradient-to-br from-purple-600 via-pink-500 to-blue-600 shadow-lg">
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">AI Trading Assistant</h2>
            <p className="text-gray-600 dark:text-gray-300">Execute trades instantly or create automated rules with natural language</p>
          </div>

          {/* AI Input Form */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 border border-purple-200 dark:border-purple-900">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  What would you like to do?
                </label>
                <textarea
                  className="w-full px-4 py-3 text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                  rows="4"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Try commands like:&#10;• Buy 5 shares of AAPL now&#10;• Sell 10 TSLA immediately&#10;• When GOOGL drops below 100, buy 2 shares&#10;• If MSFT goes above 400, sell 3 shares"
                  disabled={loading}
                />
              </div>

                <button
                  type="submit"
                  disabled={loading || !message.trim()}
                    className="w-full px-8 py-3 font-medium text-white bg-primary-dark hover:bg-blue-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Execute
                    </>
                  )}
                </button>
            </form>

            {/* Success/Error Messages */}
            {success && (
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg animate-slide-up">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-800 dark:text-green-200">{success}</p>
                  </div>
                  <button onClick={() => setSuccess('')} className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg animate-slide-up">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-800 dark:text-red-200">{error}</p>
                  </div>
                  <button onClick={() => setError('')} className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Info Box */}
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-600 rounded-lg border-l-4 border-l-blue-500 dark:border-l-blue-500">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-blue-700 dark:text-blue-200 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="text-sm text-blue-900 dark:text-blue-100">
                  <p className="font-semibold mb-1">Two types of commands:</p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li><strong>Immediate:</strong> "Buy 5 AAPL now" - executes right away</li>
                    <li><strong>Automated:</strong> "When TSLA drops below 200, sell 2 shares" - creates a rule</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Instant Trading</h3>
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Execute buy and sell orders immediately with simple commands. No forms, no hassle.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Smart Rules</h3>
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Set up automated trading rules that trigger when your conditions are met. Trade while you sleep.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIAssistant;
