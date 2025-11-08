import axios from 'axios';

const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

// Popular stocks to display
const DEFAULT_STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', exchange: 'NASDAQ' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', exchange: 'NASDAQ' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', exchange: 'NASDAQ' },
  { symbol: 'TSLA', name: 'Tesla Inc.', exchange: 'NASDAQ' },
  { symbol: 'META', name: 'Meta Platforms Inc.', exchange: 'NASDAQ' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', exchange: 'NASDAQ' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', exchange: 'NYSE' },
  { symbol: 'V', name: 'Visa Inc.', exchange: 'NYSE' },
  { symbol: 'WMT', name: 'Walmart Inc.', exchange: 'NYSE' },
  { symbol: 'DIS', name: 'The Walt Disney Company', exchange: 'NYSE' },
  { symbol: 'NFLX', name: 'Netflix Inc.', exchange: 'NASDAQ' },
  { symbol: 'BA', name: 'The Boeing Company', exchange: 'NYSE' },
  { symbol: 'NKE', name: 'Nike Inc.', exchange: 'NYSE' },
  { symbol: 'INTC', name: 'Intel Corporation', exchange: 'NASDAQ' }
];

export const fetchLiveStockData = async (apiKey) => {
  try {
    // Fetch quote data for all stocks in parallel
    const stockPromises = DEFAULT_STOCKS.map(async (stock, index) => {
      try {
        const response = await axios.get(`${FINNHUB_BASE_URL}/quote`, {
          params: {
            symbol: stock.symbol,
            token: apiKey
          }
        });

        const quote = response.data;
        // Prefer last traded price; fall back to previous close, then open
        const resolvedCurrent = (quote && typeof quote.c === 'number' && quote.c > 0)
          ? quote.c
          : (quote && typeof quote.pc === 'number' && quote.pc > 0)
          ? quote.pc
          : (quote && typeof quote.o === 'number' && quote.o > 0)
          ? quote.o
          : 0;
        const resolvedInitial = (quote && typeof quote.o === 'number' && quote.o > 0)
          ? quote.o
          : (quote && typeof quote.pc === 'number' && quote.pc > 0)
          ? quote.pc
          : resolvedCurrent;
        
        return {
          _id: stock.symbol, // Use ticker symbol as unique ID
          ticker: stock.symbol,
          exchange: stock.exchange,
          name: stock.name,
          initialPrice: resolvedInitial, // Open price, else previous close, else current
          currentPrice: resolvedCurrent, // Last price, else previous close, else open
          description: `${stock.name} is listed on ${stock.exchange}`,
          ipoDate: new Date().toISOString().split('T')[0],
          siteUrl: `https://finance.yahoo.com/quote/${stock.symbol}`,
          industries: ['Technology', 'Finance', 'Consumer'],
          icon: `https://logo.clearbit.com/${stock.symbol.toLowerCase()}.com`,
          favorited: false
        };
      } catch (error) {
        console.error(`Error fetching ${stock.symbol}:`, error.message);
        // Return a fallback object if API call fails
        return {
          _id: stock.symbol, // Use ticker symbol as unique ID
          ticker: stock.symbol,
          exchange: stock.exchange,
          name: stock.name,
          initialPrice: 0,
          currentPrice: 0,
          description: `${stock.name} - Data unavailable`,
          ipoDate: new Date().toISOString().split('T')[0],
          siteUrl: `https://finance.yahoo.com/quote/${stock.symbol}`,
          industries: ['Technology'],
          icon: `https://logo.clearbit.com/${stock.symbol.toLowerCase()}.com`,
          favorited: false
        };
      }
    });

    const stocks = await Promise.all(stockPromises);
    return stocks;
  } catch (error) {
    console.error('Error in fetchLiveStockData:', error);
    throw error;
  }
};

// Fetch a single ticker's latest price from Finnhub
export const fetchQuotePrice = async (apiKey, symbol) => {
  try {
    const response = await axios.get(`${FINNHUB_BASE_URL}/quote`, {
      params: {
        symbol,
        token: apiKey
      }
    });
    const q = response.data || {};
    const resolvedCurrent = (typeof q.c === 'number' && q.c > 0)
      ? q.c
      : (typeof q.pc === 'number' && q.pc > 0)
      ? q.pc
      : (typeof q.o === 'number' && q.o > 0)
      ? q.o
      : 0;
    return resolvedCurrent;
  } catch (err) {
    console.error(`Error fetching quote for ${symbol}:`, err.message);
    return 0;
  }
}
