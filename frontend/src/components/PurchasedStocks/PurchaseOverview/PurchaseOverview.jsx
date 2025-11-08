import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

const PurchaseOverview = (props) => {
  const { purchases, socket } = props;
  const { state } = useLocation();
  const [currentPrices, setCurrentPrices] = useState({});

  // Ensure purchases is an array (wrapped in useMemo)
  const purchasesArray = useMemo(() => 
    Array.isArray(purchases) ? purchases : [], 
    [purchases]
  );

  // Subscribe to socket updates for all tickers
  useEffect(() => {
    if (!socket || !purchasesArray.length) return;

    const handlers = {};
    
    purchasesArray.forEach(purchase => {
      const ticker = purchase.tickerBought;
      if (ticker && !handlers[ticker]) {
        const handler = (price) => {
          setCurrentPrices(prev => ({ ...prev, [ticker]: price }));
        };
        handlers[ticker] = handler;
        socket.on(ticker, handler);
        
        // Initialize with initial investment price per share
        setCurrentPrices(prev => ({ 
          ...prev, 
          [ticker]: purchase.initialInvestment / purchase.shares 
        }));
      }
    });

    return () => {
      Object.entries(handlers).forEach(([ticker, handler]) => {
        if (socket && typeof socket.off === 'function') {
          socket.off(ticker, handler);
        }
      });
    };
  }, [socket, purchasesArray]);

  // Calculate total invested (sum of original prices)
  const totalInvested = purchasesArray.reduce((sum, purchase) => {
    return sum + (Number(purchase.initialInvestment) || 0);
  }, 0);

  // Calculate current portfolio worth using live prices
  const currentWorth = purchasesArray.reduce((sum, purchase) => {
    const ticker = purchase.tickerBought;
    const shares = Number(purchase.shares) || 0;
    const currentPrice = Number(currentPrices[ticker]) || (purchase.initialInvestment / shares) || 0;
    return sum + (currentPrice * shares);
  }, 0);

  const profitLoss = currentWorth - totalInvested;
  const profitLossPercentage = totalInvested > 0 ? ((profitLoss / totalInvested) * 100) : 0;

  return (
    <div className="bg-white dark:bg-gray-800 pt-12">
      <div className="text-center w-full mx-auto py-12 px-4 sm:px-6 lg:py-24 lg:px-8 z-20">
        <h2 className="text-3xl font-extrabold text-black dark:text-white sm:text-4xl">
          <span className="block">
            You have {purchasesArray.length} {(purchasesArray.length === 0 || purchasesArray.length > 1) ? "portfolio items" : "portfolio item"}.
          </span>
        </h2>
        <p className="text-xl mt-4 max-w-md mx-auto text-gray-400">
          See the stocks you bought below.
        </p>

        {/* Portfolio Summary Boxes */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {/* Total Invested Box */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Total Invested</p>
                <p className="text-3xl font-bold mt-2">${totalInvested.toFixed(2)}</p>
              </div>
              <svg className="w-12 h-12 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>

          {/* Current Worth Box */}
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Current Worth</p>
                <p className="text-3xl font-bold mt-2">${currentWorth.toFixed(2)}</p>
              </div>
              <svg className="w-12 h-12 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>

          {/* Profit/Loss Box */}
          <div className={`bg-gradient-to-br ${profitLoss >= 0 ? 'from-green-500 to-green-600' : 'from-red-500 to-red-600'} rounded-lg shadow-lg p-6 text-white`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Profit/Loss</p>
                <p className="text-3xl font-bold mt-2">${Math.abs(profitLoss).toFixed(2)}</p>
                <p className="text-sm font-medium mt-1 opacity-90">
                  {profitLoss >= 0 ? '+' : '-'}{Math.abs(profitLossPercentage).toFixed(2)}%
                </p>
              </div>
              <svg className="w-12 h-12 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {profitLoss >= 0 ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                )}
              </svg>
            </div>
          </div>
        </div>

        {
          state &&
          <div onClick={() => { window.history.replaceState({}, document.title); window.location.reload(); }} className="cursor-pointer mt-6 flex w-full max-w-sm mx-auto overflow-hidden bg-white rounded-lg shadow-md dark:bg-gray-800">
            <div className="flex items-center justify-center w-12 bg-blue-500">
              <svg className="w-6 h-6 text-white fill-current" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 3.33331C10.8 3.33331 3.33337 10.8 3.33337 20C3.33337 29.2 10.8 36.6666 20 36.6666C29.2 36.6666 36.6667 29.2 36.6667 20C36.6667 10.8 29.2 3.33331 20 3.33331ZM21.6667 28.3333H18.3334V25H21.6667V28.3333ZM21.6667 21.6666H18.3334V11.6666H21.6667V21.6666Z" />
              </svg>
            </div>

            <div className="px-4 py-2 -mx-3">
              <div className="mx-3">
                <span className="font-semibold text-blue-500 dark:text-blue-400">Info</span>
                <p className="text-xs text-gray-600 dark:text-gray-200">Looks like you sold an investment. Your funds may not be updated away. Click here to refresh the funding amount in the top bar.</p>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  );
}

export default PurchaseOverview;