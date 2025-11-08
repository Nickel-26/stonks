import mongoose from 'mongoose';

const ruleSchema = mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ticker: { type: String, required: true },
  condition: { type: String, enum: ['gt', 'lt'], required: true }, // gt: >, lt: <
  amount: { type: Number, required: true },
  action: { type: String, enum: ['BUY', 'SELL'], required: true },
  quantity: { type: Number, default: 1 },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: new Date() },
});

const Rule = mongoose.model('Rule', ruleSchema);
export default Rule;
