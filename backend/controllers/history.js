import express from 'express';
import BalanceLog from '../models/balance_log.js';

const router = express.Router();

export const getBalanceHistory = async (req, res) => {
  try {
    const items = await BalanceLog.find({ userId: req.userId }).sort({ loggedAt: -1 }).limit(500);
    res.status(200).json(items);
  } catch (error) {
    res.status(400).json({ message: 'Failed to fetch history.' });
  }
}

export default router;
