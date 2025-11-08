import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { aiParseCommand, aiListModels, addPurchasedStock, updatePurchasedStock } from '../../../api';
import { addRule } from '../../../actions/rules';
import { getPurchases } from '../../../actions/purchased';
import { getUserInfo } from '../../../actions/auth';

const Landing = () => {
  const dispatch = useDispatch();
  const purchases = useSelector((state) => state.purchasedReducer);
  const [user,] = useState(JSON.parse(localStorage.getItem('profile')));
  const displayName = user?.result?.name || user?.name || '';
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [models, setModels] = useState(['gemini-2.0-flash-exp', 'gemini-1.5-flash-002', 'gemini-1.5-pro']);
  const [selectedModel, setSelectedModel] = useState('gemini-2.0-flash-exp');

  useEffect(() => {
    dispatch(getPurchases());
  }, [dispatch]);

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
      const list = data?.commands || (data?.command ? [data.command] : []);
      if (!Array.isArray(list) || list.length === 0) {
        throw new Error('AI did not return any commands.');
      }

      const successMsgs = [];
      const errorMsgs = [];

      for (const command of list) {
        if (command.type === 'immediate') {
          // Global SELL ALL across portfolio
          const isGlobalSellAll = command.action === 'SELL' && (
            command.scope === 'all' ||
            command.ticker === '*' ||
            (!command.ticker && (command.quantity === 'all' || command.quantity === undefined))
          );
          if (isGlobalSellAll) {
            if (!purchases || purchases.length === 0) {
              errorMsgs.push('No holdings to sell');
            } else {
              for (const p of purchases) {
                const qty = p.shares || 0;
                if (qty <= 0) continue;
                await updatePurchasedStock(p.tickerBought, { sharesBought: -qty });
                try { await dispatch(getUserInfo()); } catch (e) { /* ignore */ }
                successMsgs.push(`Sold all ${qty} ${p.tickerBought}`);
              }
            }
            continue;
          }
          if (command.action === 'BUY') {
          // Buy new shares or add to existing position
          const existingPurchase = purchases.find(p => p.tickerBought === command.ticker);
          
          if (existingPurchase) {
            // Update existing purchase
            const formInput = { sharesBought: command.quantity };
            await updatePurchasedStock(command.ticker, formInput);
            try { await dispatch(getUserInfo()); } catch (e) { /* ignore */ }
          } else {
            // Create new purchase
            const formInput = { stockId: command.ticker, sharesBought: command.quantity };
            await addPurchasedStock(formInput);
            try { await dispatch(getUserInfo()); } catch (e) { /* ignore */ }
          }
            successMsgs.push(`Bought ${command.quantity} ${command.ticker}`);
          } else if (command.action === 'SELL') {
            // Sell shares from existing position
            const existingPurchase = purchases.find(p => p.tickerBought === command.ticker);
            if (!existingPurchase) {
              errorMsgs.push(`No holdings for ${command.ticker} to sell`);
              continue;
            }
            // Handle "sell all" or specific quantity
            const quantityToSell = command.quantity === 'all' ? existingPurchase.shares : command.quantity;
            if (command.quantity !== 'all' && quantityToSell > existingPurchase.shares) {
              errorMsgs.push(`Only ${existingPurchase.shares} ${command.ticker} available to sell`);
              continue;
            }
            const formInput = { sharesBought: -quantityToSell };
            await updatePurchasedStock(command.ticker, formInput);
            try { await dispatch(getUserInfo()); } catch (e) { /* ignore */ }
            successMsgs.push(`Sold ${command.quantity === 'all' ? 'all ' + quantityToSell : quantityToSell} ${command.ticker}`);
          }
        } else if (command.type === 'rule') {
          const rulePayload = {
            ticker: command.ticker,
            condition: command.condition,
            amount: command.amount,
            action: command.action,
            quantity: command.quantity,
          };
          await dispatch(addRule(rulePayload));
          successMsgs.push(`Rule: ${command.action} ${command.quantity} ${command.ticker} when ${command.condition} $${command.amount}`);
        }
      }

      // Refresh once after batch
      await dispatch(getPurchases());
      if (successMsgs.length) setSuccess(`✓ ${successMsgs.join(' • ')}`);
      if (errorMsgs.length) setError(errorMsgs.join(' • '));
      setMessage('');
    } catch (err) {
      const apiMsg = err?.response?.data?.message;
      const detail = err?.response?.data?.detail;
      setError(apiMsg ? `${apiMsg}${detail ? ` — ${detail}` : ''}` : 'Failed to process command.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <header className="bg-gradient-to-b from-white to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container px-16 sm:px-32 pt-40 lg:pt-24 md:pt-48 sm:pt-40 mx-auto pb-16">
        <div className="items-center lg:flex gap-8">
          <div className="w-full lg:w-1/2">
            <div className="lg:max-w-lg">
              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white lg:text-4xl tracking-tight">
                { user?.result ? `Welcome back, ${String(displayName).split(" ")[0]}.` : "STONKS" }
              </h1>
              <p className="mt-3 text-gray-700 dark:text-gray-300 mb-6 leading-relaxed"> { user?.result ? <strong>STONKS - </strong> : "" } The trading platform for everyone. Start off with a $100k in imaginary currency to see how you perform in the markets.</p>
              <div className="flex flex-wrap gap-3">
                <Link to="/markets" className="btn-transition px-5 py-2.5 font-medium tracking-wide text-white capitalize bg-primary-dark rounded-md dark:bg-blue-700 hover:bg-blue-700 dark:hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-primary/50">
                  Browse Markets
                </Link>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-1/2 mt-8 lg:mt-0 lg:pl-8">
            <div className="hover-card animate-scale-in bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 dark:from-gray-700 dark:via-gray-800 dark:to-gray-700 rounded-2xl shadow-2xl p-6 pt-6 border border-purple-200/60 dark:border-purple-900/40">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-14 h-14 mb-3 rounded-full bg-primary/10 dark:bg-blue-900/30 border border-primary/20 dark:border-blue-800 text-primary dark:text-blue-300 shadow-sm">
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-1">AI Trading Assistant</h2>
                <p className="text-sm text-gray-600 dark:text-gray-300">Trade instantly or create smart rules</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Command */}
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Command</label>
                <div className="md:flex md:items-start md:gap-3">
                  <textarea
                    className="flex-1 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                    rows="2"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e);
                      }
                    }}
                    placeholder=""
                    disabled={loading}
                  />
                  <button
                    type="submit"
                    disabled={loading || !message.trim()}
                    className="mt-2 md:mt-0 md:self-stretch md:px-4 btn-transition px-6 py-2 text-sm font-medium text-white bg-primary-dark hover:bg-blue-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Execute
                      </>
                    )}
                  </button>
                </div>
              </form>

              {success && (
                <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg animate-fade-in border-l-4 border-l-green-500">
                  <div className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm font-medium text-green-800 dark:text-green-200 flex-1">{success}</p>
                    <button onClick={() => setSuccess('')} className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg animate-fade-in border-l-4 border-l-red-500">
                  <div className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm font-medium text-red-800 dark:text-red-200 flex-1">{error}</p>
                    <button onClick={() => setError('')} className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-600 rounded-lg border-l-4 border-l-blue-500 dark:border-l-blue-500">
                <div className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-blue-700 dark:text-blue-200 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-xs text-blue-900 dark:text-dark-blue-100">
                    <p className="font-semibold"><strong>Instant:</strong> "Buy 5 AAPL" <strong>•</strong> <strong>Rule:</strong> "When TSLA &lt; $200, sell 2"</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}

export default Landing;
