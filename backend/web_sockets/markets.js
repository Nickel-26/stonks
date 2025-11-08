import Stock from '../models/stock.js';
import { evaluateRulesForTicker } from '../services/rulesEngine.js';
import { fetchQuotePrice } from '../services/stockApi.js';

const delay = async (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const stockPrice = async (io, currPrice, delayMs, stockTicker, fluctuationRange, stockId, apiKey) => {
  try {
    let price = currPrice;
    let lastFetch = Date.now();
    // Immediately emit the current price so new clients see the latest value without waiting
    io.emit(stockTicker, Number(price).toFixed(2));
    
    while (true) { // Always run, broadcasting to all connected clients
      // Every minute, refresh price from API if available
      const now = Date.now();
      if (apiKey && (now - lastFetch >= 60_000)) {
        try {
          const fetched = await fetchQuotePrice(apiKey, stockTicker);
          if (fetched && fetched > 0) {
            price = fetched;
          }
        } catch (e) {
          console.log(`Minute refresh failed for ${stockTicker}:`, e?.message || e);
        } finally {
          lastFetch = now;
        }
      }
      // Calmer percentage-based move around current price
      const sigmaPct = fluctuationRange; // reuse param name as per caller; represents percent move amplitude
      const pctMove = (Math.random() * 2 - 1) * sigmaPct; // uniform in [-sigma, +sigma]
      price = price * (1 + pctMove);
      if (price < 0) {
        price = 0;
      }
      // Only update MongoDB if stockId is a number (old MongoDB id field)
      // For ticker symbols (like 'AAPL'), skip the database update
      if (typeof stockId === 'number') {
        await Stock.findOneAndUpdate({ id: stockId }, { currentPrice: price });
      }
      // Evaluate user rules for this ticker and price
      await evaluateRulesForTicker(stockTicker, price);
      io.emit(stockTicker, price.toFixed(2)); // Broadcast to ALL clients
      await delay(delayMs);
    }
  } catch (error) {
    console.log("Market error", error);
  }
}

export { stockPrice }
