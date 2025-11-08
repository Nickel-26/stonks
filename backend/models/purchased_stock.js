import mongoose from 'mongoose';
import Stock from './stock.js';

const purchasedStockSchema = mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  // Store the stock identifier as the ticker symbol string (e.g., "AAPL")
  stock: {
    type: String,
    required: true,
  },
  tickerBought: {
    type: String,
    required: true,
  },
  shares: {
    type: Number,
    required: true,
    min: 0
  },
  initialInvestment: {
    type: Number,
    required: true
  }
});

var PurchasedStock = mongoose.model('PurchasedStock', purchasedStockSchema);

export default PurchasedStock;
