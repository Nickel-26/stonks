import { stockPrice } from './markets.js';
import Stock from '../models/stock.js';
import { fetchLiveStockData } from '../services/stockApi.js';

const tickers = async (io) => {
    try {
        const apiKey = process.env.FINNHUB_API_KEY;
        
        // If we have a Finnhub API key, use live data
        if (apiKey && apiKey !== 'your_finnhub_api_key_here') {
            const liveStocks = await fetchLiveStockData(apiKey);
            for (let i = 0; i < liveStocks.length; i++) {
                // Faster ticks (1.5–3s) with much smaller percent moves (~0.005% per tick)
                const sigmaPct = 0.00005; // 0.005%
                const delayTime = Math.floor(Math.random() * (3000 - 1500) + 1500);
                stockPrice(io, liveStocks[i].currentPrice, delayTime, liveStocks[i].ticker, sigmaPct, liveStocks[i]._id, apiKey);
            }
        } else {
            // Fall back to MongoDB data; slightly higher sigma but still small
            const allStocks = await Stock.find();
            for (let i = 0; i < allStocks.length; i++) {
                const sigmaPct = 0.0001; // 0.01%
                const delayTime = Math.floor(Math.random() * (3000 - 1500) + 1500);
                stockPrice(io, allStocks[i].currentPrice, delayTime, allStocks[i].ticker, sigmaPct, allStocks[i].id, null);
            }
        }
    } catch (error) {
        console.log("Stock fetching error:", error);
    }
}

export { tickers }
