import Rule from '../models/rule.js';
import User from '../models/user.js';
import PurchasedStock from '../models/purchased_stock.js';
import Transaction from '../models/transaction.js';
import BalanceLog from '../models/balance_log.js';

// Evaluate rules for a single ticker and price; perform one-shot actions and delete triggered rules
export const evaluateRulesForTicker = async (ticker, price) => {
  try {
    const rules = await Rule.find({ ticker: ticker.toUpperCase(), active: true });
    if (!rules.length) return;
    for (const r of rules) {
      const condMet = (r.condition === 'gt') ? (price > r.amount) : (price < r.amount);
      if (!condMet) continue;

      const user = await User.findById(r.userId);
      if (!user) { await Rule.findByIdAndDelete(r._id); continue; }
      const qty = Math.max(1, Number(r.quantity) || 1);

      if (r.action === 'BUY') {
        const maxAffordable = Math.floor(user.coins / price);
        const buyQty = Math.max(0, Math.min(qty, maxAffordable));
        if (buyQty < 1) { await Rule.findByIdAndDelete(r._id); continue; }
        const cost = buyQty * price;
        // upsert purchase
        let purchased = await PurchasedStock.findOne({ userId: user._id, tickerBought: ticker });
        if (!purchased) {
          purchased = new PurchasedStock({ userId: user._id, stock: ticker, tickerBought: ticker, shares: buyQty, initialInvestment: cost });
          await purchased.save();
        } else {
          await PurchasedStock.findOneAndUpdate({ userId: user._id, tickerBought: ticker }, { $inc: { shares: buyQty, initialInvestment: cost } });
        }
  await User.findByIdAndUpdate(user._id, { $inc: { coins: -cost } });
  const userAfterBuy = await User.findById(user._id);
        const transactionLog = new Transaction({ userId: user._id, transactionType: 'RULE_BUY', tickerBought: ticker, shares: buyQty, investment: cost });
        await transactionLog.save();
  await new BalanceLog({ userId: user._id, action: 'RULE_BUY', ticker, shares: buyQty, change: -cost, balanceAfter: userAfterBuy.coins, note: 'Rule triggered' }).save();
      } else if (r.action === 'SELL') {
        const purchased = await PurchasedStock.findOne({ userId: user._id, tickerBought: ticker });
        if (!purchased || purchased.shares <= 0) { await Rule.findByIdAndDelete(r._id); continue; }
        const sellQty = Math.min(qty, purchased.shares);
        const proceeds = sellQty * price;
        const avgCost = purchased.shares > 0 ? (purchased.initialInvestment / purchased.shares) : 0;
        if (sellQty === purchased.shares) {
          await PurchasedStock.findOneAndDelete({ userId: user._id, tickerBought: ticker });
        } else {
          await PurchasedStock.findOneAndUpdate({ userId: user._id, tickerBought: ticker }, { $inc: { shares: -sellQty, initialInvestment: -(sellQty * price) } });
        }
  await User.findByIdAndUpdate(user._id, { $inc: { coins: proceeds } });
  const userAfterSell = await User.findById(user._id);
        const transactionLog = new Transaction({ userId: user._id, transactionType: 'RULE_SELL', tickerBought: ticker, shares: sellQty, investment: proceeds });
        await transactionLog.save();
  await new BalanceLog({ userId: user._id, action: 'RULE_SELL', ticker, shares: sellQty, change: proceeds, balanceAfter: userAfterSell.coins, note: `Original price: $${avgCost.toFixed(2)}` }).save();
      }

      // one-shot: delete rule after trigger
      await Rule.findByIdAndDelete(r._id);
    }
  } catch (err) {
    console.log('Rules engine error:', err.message);
  }
};
