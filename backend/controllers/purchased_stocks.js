import express from 'express';
import mongoose from 'mongoose';
import User from '../models/user.js';
import Stock from '../models/stock.js';
import Transaction from '../models/transaction.js';
import PurchasedStock from '../models/purchased_stock.js';
import { fetchLiveStockData } from '../services/stockApi.js';
import BalanceLog from '../models/balance_log.js';

const router = express.Router();

// Cache for stock data (shared with stocks controller)
let cachedStocks = null;
let cacheTime = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Helper function to get stock by ID (ticker symbol)
async function getStockData(stockId) {
  const apiKey = process.env.FINNHUB_API_KEY;
  
  // If no API key, fall back to MongoDB
  if (!apiKey || apiKey === 'your_finnhub_api_key_here') {
    return await Stock.findById(stockId);
  }

  // Check cache
  const now = Date.now();
  if (!cachedStocks || !cacheTime || (now - cacheTime) >= CACHE_DURATION) {
    cachedStocks = await fetchLiveStockData(apiKey);
    cacheTime = now;
  }

  // Find stock by _id (ticker symbol)
  return cachedStocks.find(s => s._id === stockId);
}

// Auto-cleanup: keep transaction history under 20 entries per user
async function clearFirstTransactionLog(res, userId) {
  try {
    const countTransactions = await Transaction.find({ userId: userId }).countDocuments();
    if (countTransactions > 20) {
      await Transaction.findOneAndDelete({ userId: userId }, { sort: { transactedAt: 1 } });
    }
  } catch (error) {
    res.status(400).json({ message: "Failure to cleanup transaction logs!" });
  }
}

export const getPurchasedStocks = async (req, res) => {
  try {
    const allPurchasedStocks = await PurchasedStock.find({ userId: req.userId });
    res.status(200).json(allPurchasedStocks);
  } catch (error) {
    res.status(404).json({ message: "An error has occurred fetching your purchased stocks." });
  }
}

//GET /:id
export const getPurchasedStock = async (req, res) => {
  try {
    const { id } = req.params;
    // Find existing purchase by ticker symbol (supports new schema)
    const onePurchasedStock = await PurchasedStock.findOne({ userId: req.userId, tickerBought: id });
    // Return null if not found (not an error - user hasn't bought this stock yet)
    res.status(200).json(onePurchasedStock);
  } catch (error) {
    console.error('Error fetching purchased stock:', error);
    res.status(404).json({ message: "An error has occurred fetching your purchased stock." });
  }
}

// POST
export const addPurchasedStock = async (req, res) => {
  try {
    const { stockId, sharesBought } = req.body;

    const stock = await getStockData(stockId);
    if (!stock) {
      return res.status(404).json({ message: "Stock not found!" });
    }
    
    const user = await User.findById(req.userId);
    const alreadyPurchased = await PurchasedStock.find({ userId: req.userId, tickerBought: stock.ticker }).countDocuments() > 0;

    if (alreadyPurchased) {
      return res.status(409).send(`Stock: ${stock.ticker} was already purchased!`);
    }

    // sharesBought must be between 1 and 100 for a new purchase
    if (sharesBought <= 0 || sharesBought > 100) {
      return res.status(400).json({ message: "Invalid shares!" });
    }

    const initialInvestment = sharesBought * stock.currentPrice;
    if (initialInvestment > user.coins) {
      return res.status(400).json({ message: "Not enough funds!" });
    }

    const newPurchasedStock = new PurchasedStock({
      userId: req.userId,
      stock: stockId, // Store the ticker symbol as reference
      tickerBought: stock.ticker,
      shares: sharesBought,
      initialInvestment: initialInvestment
    });
    const cost = user.coins - initialInvestment;

  await User.findByIdAndUpdate(req.userId, { coins: cost });
  // Log balance change (debit)
  await new BalanceLog({ userId: req.userId, action: 'BUY', ticker: stock.ticker, shares: sharesBought, change: -initialInvestment, balanceAfter: cost }).save();
    await newPurchasedStock.save();

    const transactionLog = new Transaction({
      userId: req.userId,
      transactionType: "BUY",
      tickerBought: stock.ticker,
      shares: sharesBought,
      investment: initialInvestment
    });
    await transactionLog.save();
    clearFirstTransactionLog(res, req.userId);

    res.status(200).json(newPurchasedStock);
  } catch (error) {
    console.error('Error purchasing stock:', error);
    res.status(404).json({ message: "An error has occurred purchasing stock." });
  }
}


// PATCH
export const updatePurchasedStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { sharesBought } = req.body;
    const bought = parseInt(sharesBought);

    // Reject invalid or zero updates; allow negative values for sells
    if (isNaN(bought) || bought === 0 || Math.abs(bought) > 100) {
      return res.status(400).json({ message: "Invalid shares!" });
    }

    const stock = await getStockData(id);
    if (!stock) {
      return res.status(404).json({ message: "Stock not found!" });
    }
    
    const user = await User.findById(req.userId);
    const purchased = await PurchasedStock.findOne({ userId: req.userId, tickerBought: stock.ticker });

    const transactionLog = new Transaction({
      userId: req.userId,
      transactionType: "ADJUST",
      tickerBought: stock.ticker,
      shares: bought,
      investment: (stock.currentPrice * purchased.shares)
    });
    await transactionLog.save();
    clearFirstTransactionLog(res, req.userId);

    if ((purchased.shares + bought) <= 0) {
      const profit = user.coins + (stock.currentPrice * purchased.shares);
      const avgCost = purchased.shares > 0 ? (purchased.initialInvestment / purchased.shares) : 0;
      await User.findByIdAndUpdate(req.userId, { coins: profit });
      await new BalanceLog({ userId: req.userId, action: 'SELL', ticker: stock.ticker, shares: purchased.shares, change: (stock.currentPrice * purchased.shares), balanceAfter: profit, note: `Original price: $${avgCost.toFixed(2)}` }).save();
      await PurchasedStock.findOneAndDelete({ userId: req.userId, tickerBought: stock.ticker });
      return res.status(200).json({ message: "Fully sold stock!" });
    }

    if (bought < 0) {
      const profit = user.coins + (stock.currentPrice * Math.abs(bought));
      const avgCost = purchased.shares > 0 ? (purchased.initialInvestment / purchased.shares) : 0;
      await User.findByIdAndUpdate(req.userId, { coins: profit });
      await new BalanceLog({ userId: req.userId, action: 'SELL', ticker: stock.ticker, shares: Math.abs(bought), change: (stock.currentPrice * Math.abs(bought)), balanceAfter: profit, note: `Original price: $${avgCost.toFixed(2)}` }).save();
      await PurchasedStock.findOneAndUpdate({ userId: req.userId, tickerBought: stock.ticker }, { shares: purchased.shares - Math.abs(bought), initialInvestment: purchased.initialInvestment - (Math.abs(bought) * stock.currentPrice) });
      return res.status(200).json({ message: "Sold some shares!" });
    }

    if ((bought * stock.currentPrice) > user.coins) {
      return res.status(400).json({ message: "Not enough funds!" });
    }

  const cost = user.coins - (bought * stock.currentPrice);
  await User.findByIdAndUpdate(req.userId, { coins: cost });
  await new BalanceLog({ userId: req.userId, action: 'BUY', ticker: stock.ticker, shares: bought, change: -(bought * stock.currentPrice), balanceAfter: cost }).save();
    await PurchasedStock.findOneAndUpdate({ userId: req.userId, tickerBought: stock.ticker }, { shares: purchased.shares + bought, initialInvestment: purchased.initialInvestment + (bought * stock.currentPrice) });

    res.status(200).json({ message: "Bought more shares!" });
  } catch (error) {
    console.error('Error updating purchased stock:', error);
    res.status(404).json({ message: "An error has occurred updated your purchased stock." });
  }
}

// DELETE
export const removePurchasedStock = async (req, res) => {
  try {
    const { id } = req.params;

    const stock = await getStockData(id);
    if (!stock) {
      return res.status(404).json({ message: "Stock not found!" });
    }
    
    const user = await User.findById(req.userId);
    const sold = await PurchasedStock.findOne({ userId: req.userId, tickerBought: stock.ticker });
    const profit = user.coins + (stock.currentPrice * sold.shares);

  await User.findByIdAndUpdate(req.userId, { coins: profit });
  const avgCost = sold.shares > 0 ? (sold.initialInvestment / sold.shares) : 0;
  await new BalanceLog({ userId: req.userId, action: 'SELL', ticker: stock.ticker, shares: sold.shares, change: (stock.currentPrice * sold.shares), balanceAfter: profit, note: `Original price: $${avgCost.toFixed(2)}` }).save();
    await PurchasedStock.findOneAndDelete({ userId: req.userId, tickerBought: stock.ticker });

    const transactionLog = new Transaction({
      userId: req.userId,
      transactionType: "SELL",
      tickerBought: stock.ticker,
      shares: sold.shares,
      investment: profit
    });
    await transactionLog.save();
    clearFirstTransactionLog(res, req.userId);

    res.status(200).json({ message: "Stock fully sold!" });
  } catch (error) {
    console.error('Error removing purchased stock:', error);
    res.status(404).json({ message: "An error has occurred selling your purchased stock." });
  }
}

export default router;
