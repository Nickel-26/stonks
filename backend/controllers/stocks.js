import express from 'express';
import Stock from '../models/stock.js';
import { fetchLiveStockData } from '../services/stockApi.js';

const router = express.Router();

// Cache for stock data (refresh every 5 minutes)
let cachedStocks = null;
let cacheTime = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const getStocks = async (req, res) => {
  try {
    const apiKey = process.env.FINNHUB_API_KEY;
    
    // If no API key, fall back to MongoDB data
    if (!apiKey || apiKey === 'your_finnhub_api_key_here') {
      console.log('No Finnhub API key found, using MongoDB data');
      const allStocks = await Stock.find().sort({ id: 1 });
      return res.status(200).json(allStocks);
    }

    // Check cache
    const now = Date.now();
    if (cachedStocks && cacheTime && (now - cacheTime) < CACHE_DURATION) {
      return res.status(200).json(cachedStocks);
    }

    // Fetch live data
    let liveStocks = await fetchLiveStockData(apiKey);

    // If we have a previous cache, preserve last known non-zero prices
    if (cachedStocks && Array.isArray(cachedStocks)) {
      liveStocks = liveStocks.map(s => {
        const prev = cachedStocks.find(p => p._id === s._id);
        if (prev) {
          const currentPrice = (s.currentPrice && s.currentPrice > 0) ? s.currentPrice : prev.currentPrice;
          const initialPrice = (s.initialPrice && s.initialPrice > 0) ? s.initialPrice : (prev.initialPrice || currentPrice);
          return { ...s, currentPrice, initialPrice };
        }
        return s;
      });
    }
    
    // Update cache
    cachedStocks = liveStocks;
    cacheTime = now;
    
    res.status(200).json(liveStocks);
  } catch (error) {
    console.error('Error fetching stocks:', error);
    res.status(404).json({ message: "An error has occurred fetching stocks." });
  }
}

export const getStock = async (req, res) => {
  try {
    const { id } = req.params;
    const apiKey = process.env.FINNHUB_API_KEY;
    
    // If no API key, fall back to MongoDB data
    if (!apiKey || apiKey === 'your_finnhub_api_key_here') {
      console.log('No Finnhub API key found, using MongoDB data');
      const oneStock = await Stock.findById(id);
      return res.status(200).json(oneStock);
    }

    // Check cache first
    const now = Date.now();
    if (cachedStocks && cacheTime && (now - cacheTime) < CACHE_DURATION) {
      const stock = cachedStocks.find(s => s._id === id);
      if (stock) {
        return res.status(200).json(stock);
      }
    }

    // Fetch live data if not in cache or cache expired
    let liveStocks = await fetchLiveStockData(apiKey);

    // Preserve last known non-zero prices if possible
    if (cachedStocks && Array.isArray(cachedStocks)) {
      liveStocks = liveStocks.map(s => {
        const prev = cachedStocks.find(p => p._id === s._id);
        if (prev) {
          const currentPrice = (s.currentPrice && s.currentPrice > 0) ? s.currentPrice : prev.currentPrice;
          const initialPrice = (s.initialPrice && s.initialPrice > 0) ? s.initialPrice : (prev.initialPrice || currentPrice);
          return { ...s, currentPrice, initialPrice };
        }
        return s;
      });
    }
    cachedStocks = liveStocks;
    cacheTime = now;
    
    const stock = liveStocks.find(s => s._id === id);
    
    if (!stock) {
      return res.status(404).json({ message: "Stock not found." });
    }
    
    res.status(200).json(stock);
  } catch (error) {
    console.error('Error fetching stock:', error);
    res.status(404).json({ message: "An error has occurred fetching the stock." });
  }
}

export default router;
