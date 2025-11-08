import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { aiParseRule, aiListModels } from '../../api';
import { addRule } from '../../actions/rules';

const RuleChat = () => {
  const [message, setMessage] = useState('If TSLA goes above $250, buy 2 shares');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [parsed, setParsed] = useState(null);
  const [form, setForm] = useState(null);
  const dispatch = useDispatch();
  const history = useHistory();
  const [models, setModels] = useState(['gemini-2.0-flash-exp','gemini-1.5-flash-002','gemini-1.5-pro']);
  const [selectedModel, setSelectedModel] = useState('gemini-2.0-flash-exp');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await aiListModels();
        if (data?.models?.length) {
          const enhanced = ['gemini-2.0-flash-exp', ...data.models.filter(m => m !== 'gemini-2.0-flash-exp')];
          setModels(enhanced);
        }
      } catch (_) {}
    })();
  }, []);

  const onSend = async (e) => {
    e?.preventDefault();
    setError('');
    setParsed(null);
    const prompt = message?.trim();
    if (!prompt) return;
    try {
      setLoading(true);
      const model = selectedModel === 'auto' ? undefined : selectedModel;
      const { data } = await aiParseRule(prompt, model);
  setParsed(data.rule);
  setForm(data.rule);
    } catch (err) {
      const apiMsg = err?.response?.data?.message;
      const detail = err?.response?.data?.detail;
      setError(apiMsg ? `${apiMsg}${detail ? ` — ${detail}` : ''}` : 'Failed to parse rule.');
    } finally {
      setLoading(false);
    }
  };

  const onCreate = async () => {
    const payload = form || parsed;
    if (!payload) return;
    try {
      setLoading(true);
      const normalized = {
        ...payload,
        ticker: String(payload.ticker || '').toUpperCase(),
        condition: payload.condition === 'lt' ? 'lt' : 'gt',
        action: payload.action === 'SELL' ? 'SELL' : 'BUY',
        amount: Number(payload.amount || 0),
        quantity: Math.max(1, parseInt(payload.quantity || 1, 10) || 1),
      };
      await dispatch(addRule(normalized));
      history.push('/rules');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create rule.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => {
      const next = { ...(f || {}) };
      if (name === 'amount') next.amount = value === '' ? '' : Number(value);
      else if (name === 'quantity') next.quantity = value === '' ? '' : Math.max(1, parseInt(value, 10) || 1);
      else if (name === 'ticker') next.ticker = value.toUpperCase();
      else next[name] = value;
      return next;
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 pt-24 lg:pt-16 md:pt-32 sm:pt-32 min-h-screen">
      <div className="flex h-full max-w-7xl mx-auto">
        {/* Left Sidebar - Chat Input */}
        <div className="w-full lg:w-80 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4 flex flex-col">
          <h1 className="text-xl font-bold text-gray-800 dark:text-white mb-4">AI Assistant</h1>
          
          <form onSubmit={onSend} className="flex-1 flex flex-col gap-3">
            <div className="flex-1">
              <textarea
                className="w-full h-full min-h-40 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white resize-none"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your rule...&#10;&#10;e.g., When AAPL drops below 150, sell 1 share"
              />
            </div>
            
            <div>
              <select 
                value={selectedModel} 
                onChange={(e) => setSelectedModel(e.target.value)} 
                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-md dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {models.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full px-3 py-2.5 text-sm text-white font-medium bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Parsing…
                </span>
              ) : 'Parse Rule'}
            </button>
          </form>
        </div>

        {/* Right Panel - Results */}
        <div className="flex-1 p-6 overflow-y-auto">
          {error && (
            <div className="mb-6 flex overflow-hidden bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <div className="flex items-center justify-center w-12 bg-red-500">
                <svg className="w-6 h-6 text-white fill-current" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 3.36667C10.8167 3.36667 3.3667 10.8167 3.3667 20C3.3667 29.1833 10.8167 36.6333 20 36.6333C29.1834 36.6333 36.6334 29.1833 36.6334 20C36.6334 10.8167 29.1834 3.36667 20 3.36667ZM19.1334 33.3333V22.9H13.3334L21.6667 6.66667V17.1H27.25L19.1334 33.3333Z" />
                </svg>
              </div>
              <div className="px-4 py-3">
                <span className="font-semibold text-red-700 dark:text-red-400">Error</span>
                <p className="text-sm text-red-600 dark:text-red-300 mt-1">{error}</p>
              </div>
            </div>
          )}

          {!parsed && !error && !loading && (
            <div className="flex items-center justify-center h-full text-center">
              <div className="max-w-md">
                <svg className="mx-auto h-24 w-24 text-gray-400 dark:text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No rules parsed yet</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Describe a trading rule in natural language and click "Parse to Rule" to get started.</p>
              </div>
            </div>
          )}

          {parsed && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 p-6 rounded-lg border border-blue-200 dark:border-gray-700 shadow-sm">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Parsed Rule
                </h2>
                <pre className="text-sm overflow-auto bg-white dark:bg-gray-800 p-4 rounded border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200">
{JSON.stringify(parsed, null, 2)}
                </pre>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Edit Rule Parameters</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Ticker</label>
                    <input 
                      name="ticker" 
                      value={form?.ticker || ''} 
                      onChange={handleChange} 
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Condition</label>
                    <select 
                      name="condition" 
                      value={form?.condition || 'gt'} 
                      onChange={handleChange} 
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="gt">&gt; Greater than</option>
                      <option value="lt">&lt; Less than</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Amount ($)</label>
                    <input 
                      name="amount" 
                      type="number" 
                      step="0.01" 
                      value={form?.amount ?? ''} 
                      onChange={handleChange} 
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Action</label>
                    <select 
                      name="action" 
                      value={form?.action || 'BUY'} 
                      onChange={handleChange} 
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="BUY">BUY</option>
                      <option value="SELL">SELL</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Quantity</label>
                    <input 
                      name="quantity" 
                      type="number" 
                      min="1" 
                      value={form?.quantity ?? 1} 
                      onChange={handleChange} 
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    />
                  </div>
                </div>
                
                <div className="mt-6 flex gap-3">
                  <button 
                    onClick={onCreate} 
                    disabled={loading} 
                    className="flex-1 px-6 py-3 text-white font-medium bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? 'Creating…' : '✓ Create Rule'}
                  </button>
                  <button 
                    onClick={() => { setParsed(null); setForm(null); setError(''); }} 
                    className="px-6 py-3 text-gray-700 dark:text-gray-300 font-medium bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RuleChat;
