import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getRules, addRule, removeRule } from '../../actions/rules';
import { aiParseRule } from '../../api';

const Rules = () => {
  const dispatch = useDispatch();
  const rules = useSelector((state) => state.rulesReducer);
  const error = useSelector((state) => state.rulesErrorsReducer);

  const [aiMessage, setAiMessage] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    dispatch(getRules());
  }, [dispatch]);

  // Model dropdown removed; backend/default model will be used

  // Auto-dismiss error after 5 seconds
  useEffect(() => {
    if (error) {
      setShowError(true);
      const timer = setTimeout(() => {
        setShowError(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Auto-dismiss AI error after 5 seconds
  useEffect(() => {
    if (aiError) {
      const timer = setTimeout(() => {
        setAiError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [aiError]);

  const [deletingId, setDeletingId] = useState("");
  const del = async (id) => {
    const sure = window.confirm('Delete this rule? This cannot be undone.');
    if (!sure) return;
    try {
      setDeletingId(id);
      await dispatch(removeRule(id));
    } finally {
      setDeletingId("");
    }
  };

  const onAiParse = async (e) => {
    e?.preventDefault();
    setAiError('');
    const prompt = aiMessage?.trim();
    if (!prompt) return;
    try {
      setAiLoading(true);
      // No explicit model selection; let backend/default decide
      const { data } = await aiParseRule(prompt);
      
      // Directly add the rule
      const payload = {
        ...data.rule,
        ticker: data.rule.ticker.toUpperCase(),
        amount: Number(data.rule.amount || 0),
        quantity: Number(data.rule.quantity || 1),
      };
      await dispatch(addRule(payload));
      
      setAiMessage('');
    } catch (err) {
      const apiMsg = err?.response?.data?.message;
      const detail = err?.response?.data?.detail;
      setAiError(apiMsg ? `${apiMsg}${detail ? ` — ${detail}` : ''}` : 'Failed to parse rule.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 pt-24 lg:pt-16 md:pt-32 sm:pt-32 min-h-screen">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 dark:bg-blue-900/30 border border-primary/20 dark:border-blue-800 flex items-center justify-center shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6 text-primary dark:text-blue-300">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-6 4 4 7-7" />
              </svg>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-800 dark:text-white">Automation Rules</h1>
          </div>
        </div>

        {/* AI Rule Creator - Prominent Section */}
        <div className="mb-8 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-purple-200/60 dark:border-purple-900/40 overflow-hidden max-w-3xl mx-auto">
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-primary/10 dark:bg-blue-900/30 border border-primary/20 dark:border-blue-800 p-3 rounded-xl shadow-sm">
                <svg className="w-6 h-6 text-primary dark:text-blue-300" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">AI-Powered Rule Creator</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">Describe your trading rule in natural language</p>
              </div>
            </div>

            {aiError && (
              <div className="mb-4 w-full p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl border-l-4 border-l-red-500 animate-fade-in flex items-start gap-2 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-red-800 dark:text-red-200">Error</p>
                  <p className="text-xs text-red-700 dark:text-red-300 mt-1">{aiError}</p>
                </div>
                <button onClick={() => setAiError('')} className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}

            <form onSubmit={onAiParse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Command</label>
                <textarea
                  className="w-full px-4 py-3 text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none md:min-h-[120px]"
                  value={aiMessage}
                  onChange={(e) => setAiMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      onAiParse(e);
                    }
                  }}
                  placeholder="Example: Buy 5 shares of AAPL when the price goes above $150&#10;&#10;Or: Sell 2 shares of TSLA if it drops below $200"
                  rows={4}
                />
              </div>

              <div className="flex justify-end">
                <button 
                  type="submit" 
                  disabled={aiLoading || !aiMessage.trim()} 
                  className="btn-transition w-full sm:w-auto min-w-[220px] px-8 py-3 text-base font-semibold text-white bg-primary-dark hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center gap-2 rounded-lg"
                >
                  {aiLoading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating Rule...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Create Rule with AI
                    </>
                  )}
                </button>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-600 rounded-lg p-3 border-l-4 border-l-blue-500 dark:border-l-blue-500">
                <p className="text-xs text-blue-900 dark:text-dark-blue-100 flex items-start gap-2">
                  <svg className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-700 dark:text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-semibold">The AI will automatically understand your intent and create a trading rule. Just describe what you want in plain English!</span>
                </p>
              </div>
            </form>
          </div>
        </div>

        {/* Fixed position error notification */}
        {showError && error && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-slide-up">
            <div className="flex max-w-sm overflow-hidden bg-white rounded-lg shadow-lg dark:bg-gray-800 border-l-4 border-red-500">
              <div className="flex items-center justify-center w-12 bg-red-500">
                <svg className="w-6 h-6 text-white fill-current" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 3.36667C10.8167 3.36667 3.3667 10.8167 3.3667 20C3.3667 29.1833 10.8167 36.6333 20 36.6333C29.1834 36.6333 36.6334 29.1833 36.6334 20C36.6334 10.8167 29.1834 3.36667 20 3.36667ZM19.1334 33.3333V22.9H13.3334L21.6667 6.66667V17.1H27.25L19.1334 33.3333Z" />
                </svg>
              </div>
              <div className="px-4 py-3 flex items-center justify-between flex-1">
                <div>
                  <span className="font-semibold text-red-500 dark:text-red-400">Error</span>
                  <p className="text-sm text-gray-600 dark:text-gray-200">{error}</p>
                </div>
                <button onClick={() => setShowError(false)} className="ml-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">Your Rules</h2>
          <div className="overflow-x-auto">
            <div className="rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
            <table className="min-w-full leading-normal">
              <thead>
                <tr>
                  <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Ticker</th>
                  <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Condition</th>
                  <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Amount</th>
                  <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Action</th>
                  <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider">Qty</th>
                  <th className="px-5 py-3 bg-gray-50 dark:bg-gray-900"> </th>
                </tr>
              </thead>
              <tbody>
                {rules?.length ? rules.map(r => (
                  <tr key={r._id} className="bg-white dark:bg-gray-700">
                    <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">{r.ticker}</td>
                    <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">{r.condition === 'gt' ? '>' : '<'}</td>
                    <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">${Number(r.amount).toFixed(2)}</td>
                    <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">{r.action}</td>
                    <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">{r.quantity}</td>
                    <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm">
                      <button onClick={() => del(r._id)} disabled={deletingId === r._id} className={"px-3 py-1 text-white rounded-md " + (deletingId === r._id ? "bg-red-300 cursor-not-allowed" : "bg-red-500 hover:bg-red-600")}>{deletingId === r._id ? 'Deleting...' : 'Delete'}</button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" className="px-5 py-5 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-900 dark:text-white">No rules yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed position error notification */}
      {showError && error && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-slide-up">
          <div className="flex max-w-sm overflow-hidden bg-white rounded-lg shadow-lg dark:bg-gray-800 border-l-4 border-red-500">
            <div className="flex items-center justify-center w-12 bg-red-500">
              <svg className="w-6 h-6 text-white fill-current" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 3.36667C10.8167 3.36667 3.3667 10.8167 3.3667 20C3.3667 29.1833 10.8167 36.6333 20 36.6333C29.1834 36.6333 36.6334 29.1833 36.6334 20C36.6334 10.8167 29.1834 3.36667 20 3.36667ZM19.1334 33.3333V22.9H13.3334L21.6667 6.66667V17.1H27.25L19.1334 33.3333Z" />
              </svg>
            </div>
            <div className="px-4 py-3 flex items-center justify-between flex-1">
              <div>
                <span className="font-semibold text-red-500 dark:text-red-400">Error</span>
                <p className="text-sm text-gray-600 dark:text-gray-200">{error}</p>
              </div>
              <button onClick={() => setShowError(false)} className="ml-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Rules;
