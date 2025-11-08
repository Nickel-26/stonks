import express from 'express';
import Rule from '../models/rule.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// GET /rules - list rules for current user
export const getRules = async (req, res) => {
  try {
    const items = await Rule.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(400).json({ message: 'Failed to fetch rules.' });
  }
};

// POST /rules - create a new rule
export const createRule = async (req, res) => {
  try {
    const { ticker, condition, amount, action, quantity } = req.body;
    if (!ticker || !condition || typeof amount !== 'number' || !action) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }
    if (!['gt', 'lt'].includes(condition)) {
      return res.status(400).json({ message: 'Invalid condition. Use gt or lt.' });
    }
    if (!['BUY', 'SELL'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action. Use BUY or SELL.' });
    }
    const qty = Math.max(1, Number(quantity) || 1);
    const rule = new Rule({ userId: req.userId, ticker: ticker.toUpperCase(), condition, amount, action, quantity: qty, active: true });
    await rule.save();
    res.status(201).json(rule);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create rule.' });
  }
};

// DELETE /rules/:id - delete a rule
export const deleteRule = async (req, res) => {
  try {
    const { id } = req.params;
    await Rule.findOneAndDelete({ _id: id, userId: req.userId });
    res.status(200).json({ message: 'Rule deleted.' });
  } catch (error) {
    res.status(400).json({ message: 'Failed to delete rule.' });
  }
};

export default router;
