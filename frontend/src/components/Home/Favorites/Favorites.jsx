import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { getStocks } from "../../../actions/stocks";
import { MARKET_ERROR_OCCURRED } from '../../../constants/actions';
import socketIOClient from "socket.io-client";
import StockCard from "../../StockCard/StockCard";

const Favorites = () => {
  const socket = socketIOClient(process.env.REACT_APP_STOCKS_API, { transports: ['websocket', 'polling', 'flashsocket'] });
  const stocks = useSelector((state) => state.stocksReducer);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getStocks());
  }, [dispatch]);

  useEffect(() => {
    socket.connect();
    dispatch({ type: MARKET_ERROR_OCCURRED, payload: "" });
    return () => {
      socket.disconnect();
      dispatch({ type: MARKET_ERROR_OCCURRED, payload: "" });
    }
  }, [socket, dispatch]);

  const favorites = useMemo(() => {
    const profileRaw = localStorage.getItem('profile');
    const profile = profileRaw ? JSON.parse(profileRaw) : null;
    const userKey = profile?.result?.email || 'guest';
    try {
      const saved = localStorage.getItem(`favorites:${userKey}`);
      const arr = saved ? JSON.parse(saved) : [];
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }, []);

  const favoriteStocks = useMemo(() => {
    if (!Array.isArray(stocks) || !stocks.length || !favorites.length) return [];
    const favSet = new Set(favorites);
    return stocks.filter(s => favSet.has(s.ticker));
  }, [stocks, favorites]);

  if (!favoriteStocks.length) return null;

  return (
    <section className="bg-gradient-to-b from-blue-50 to-white dark:from-gray-800 dark:to-gray-900">
      <div className="container px-16 sm:px-32 py-8 sm:py-12 mx-auto animate-fade-in">
        <h2 className="text-xl sm:text-2xl font-extrabold text-black dark:text-white mb-4">Your Favorites</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {favoriteStocks.map(stock => (
            <StockCard key={stock._id} stock={stock} socket={socket} showFavorite={false} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Favorites;
