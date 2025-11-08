import mongoose from 'mongoose';

const balanceLogSchema = mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true }, // BUY, SELL, ADJUST, RULE_BUY, RULE_SELL
  ticker: { type: String },
  shares: { type: Number },
  change: { type: Number, required: true }, // positive credit, negative debit
  balanceAfter: { type: Number, required: true },
  note: { type: String },
  loggedAt: { type: Date, default: Date.now }
});

const BalanceLog = mongoose.model('BalanceLog', balanceLogSchema);
export default BalanceLog;
