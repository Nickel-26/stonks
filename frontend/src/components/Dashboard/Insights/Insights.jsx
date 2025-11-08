import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getPurchases } from '../../../actions/purchased';
import InsightsChart from "./InsightsChart";
import InsightsSkeleton from "./InsightsSkeleton";
import { io } from 'socket.io-client';

const Insights = (props) => {
  const dispatch = useDispatch();
  const purchases = useSelector((state) => state.purchasedReducer);
  const { user } = props;
  const [priceMap, setPriceMap] = useState({});
  const socketRef = useRef(null);

  useEffect(() => {
    dispatch(getPurchases());
  }, [dispatch]);

  // establish socket and subscribe to purchased tickers for live prices
  useEffect(() => {
    if (!purchases || !purchases.length) return;

    // init socket once
    if (!socketRef.current) {
      const base = process.env.REACT_APP_STOCKS_API || 'http://localhost:5001';
      socketRef.current = io(base, { transports: ['websocket'] });
    }
    const socket = socketRef.current;

    // handlers per ticker
    const offFns = [];
    purchases.forEach(p => {
      const t = p.tickerBought;
      if (!t) return;
      const handler = (msg) => {
        // msg could be a number or object { price }
        const price = typeof msg === 'number' ? msg : (msg?.price ?? msg?.c ?? msg?.currentPrice);
        if (price && !Number.isNaN(price)) {
          setPriceMap(prev => (prev[t] === price ? prev : { ...prev, [t]: price }));
        }
      };
      socket.on(t, handler);
      offFns.push(() => socket.off(t, handler));
    });

    return () => {
      offFns.forEach(off => off());
    };
  }, [purchases]);

  useEffect(() => {
    return () => {
      if (socketRef.current) {
        try { socketRef.current.close(); } catch {}
        socketRef.current = null;
      }
    };
  }, []);

  // derive totals and per-ticker current values
  const { labels, costs, currents, totalCost, totalCurrent, pnlAbs, pnlPct, ranked } = useMemo(() => {
    const labels = [];
    const costs = [];
    const currents = [];
    let totalCost = 0;
    let totalCurrent = 0;
    const rows = [];
    (purchases || []).forEach(p => {
      const t = p.tickerBought;
      const cost = parseFloat(p.initialInvestment) || 0;
      const price = priceMap[t];
      const shares = Number(p.shares) || 0;
      const current = price ? price * shares : cost; // fallback to cost until first price
      rows.push({ t, cost, current });
      totalCost += cost;
      totalCurrent += current;
    });
    // pick up to 5 by highest cost
    rows.sort((a,b) => b.cost - a.cost);
    rows.slice(0,5).forEach(r => { labels.push(r.t); costs.push(r.cost); currents.push(r.current); });

    const pnlAbs = totalCurrent - totalCost;
    const pnlPct = totalCost > 0 ? (pnlAbs / totalCost) * 100 : 0;

    // rank gainers/losers by percent change per ticker
    const ranked = (purchases || []).map(p => {
      const t = p.tickerBought;
      const cost = parseFloat(p.initialInvestment) || 0;
      const shares = Number(p.shares) || 0;
      const price = priceMap[t];
      const current = price ? price * shares : cost;
      const diff = current - cost;
      const pct = cost > 0 ? (diff / cost) * 100 : 0;
      return { t, diff, pct };
    });
    ranked.sort((a,b) => b.pct - a.pct);

    return { labels, costs, currents, totalCost, totalCurrent, pnlAbs, pnlPct, ranked };
  }, [purchases, priceMap]);

  return (
    <div className="bg-white dark:bg-gray-900">
      <div className="container px-6 py-4 mx-auto">
        <h2 className="text-left text-lg font-semibold text-gray-700 capitalize dark:text-gray-200 mb-2">Insights</h2>
        <div className="text-xs overflow-auto max-h-96">
          <div className="rounded-lg flex flex-col sm:flex-row ">
            <span className="w-full sm:w-1/2 h-12 relative inline-block px-3 py-1 font-semibold text-yellow-900 leading-tight flex items-center justify-center">
              <span aria-hidden="true" className="absolute inset-0 bg-yellow-200 dark:bg-yellow-700 opacity-50 rounded-full">
              </span>
              <span className="text-lg sm:text-xl relative text-yellow-600 dark:text-yellow-400">
                ${user?.result.coins.toFixed(2)}
              </span>
            </span>
            <span className={`mt-2 sm:mt-0 ml-0 sm:ml-2 w-full sm:w-1/2 h-12 relative inline-block px-3 py-1 font-semibold leading-tight flex items-center justify-center ${pnlAbs >= 0 ? 'text-green-900' : 'text-red-900'}`}>
              <span aria-hidden="true" className={`absolute inset-0 opacity-50 rounded-full ${pnlAbs >= 0 ? 'bg-green-200 dark:bg-green-700' : 'bg-red-200 dark:bg-red-700'}`}></span>
              <span className={`text-lg sm:text-xl relative ${pnlAbs >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {pnlAbs >= 0 ? '+' : '-'} ${Math.abs(pnlAbs).toFixed(2)} ({Math.abs(pnlPct).toFixed(2)}%)
              </span>
            </span>
          </div>
        </div>
        {purchases?.length ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
              <div className="rounded p-3 bg-gray-50 dark:bg-gray-800">
                <div className="text-sm text-gray-500 dark:text-gray-300">Total Cost</div>
                <div className="text-xl font-semibold text-gray-800 dark:text-gray-100">${totalCost.toFixed(2)}</div>
              </div>
              <div className="rounded p-3 bg-gray-50 dark:bg-gray-800">
                <div className="text-sm text-gray-500 dark:text-gray-300">Total Current</div>
                <div className="text-xl font-semibold text-gray-800 dark:text-gray-100">${totalCurrent.toFixed(2)}</div>
              </div>
              <div className="rounded p-3 bg-gray-50 dark:bg-gray-800">
                <div className="text-sm text-gray-500 dark:text-gray-300">P&L</div>
                <div className={`text-xl font-semibold ${pnlAbs >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {pnlAbs >= 0 ? '+' : '-'} ${Math.abs(pnlAbs).toFixed(2)} ({Math.abs(pnlPct).toFixed(2)}%)
                </div>
              </div>
            </div>

            <div className="text-xs overflow-auto">
              <div className="rounded-lg flex">
                <InsightsChart id={"insights-on-purchases-bar-chart"} labels={labels} costs={costs} currents={currents} styleSet={"h-full w-full mt-8"} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <h3 className="text-md font-semibold text-gray-700 dark:text-gray-200 mb-2">Top Gainers</h3>
                <ul>
                  {ranked.filter(r => r.pct >= 0).slice(0,3).map(r => (
                    <li key={r.t} className="flex justify-between py-1 text-green-600 dark:text-green-400">
                      <span>{r.t}</span>
                      <span>+{r.pct.toFixed(2)}%</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-md font-semibold text-gray-700 dark:text-gray-200 mb-2">Top Losers</h3>
                <ul>
                  {ranked.filter(r => r.pct < 0).slice(-3).reverse().map(r => (
                    <li key={r.t} className="flex justify-between py-1 text-red-600 dark:text-red-400">
                      <span>{r.t}</span>
                      <span>{r.pct.toFixed(2)}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        ) : (
          <InsightsSkeleton />
        )}
      </div>
    </div>
  );
}

export default Insights;
