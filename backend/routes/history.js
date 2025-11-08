import express from 'express';
import auth from '../middleware/auth.js';
import { getBalanceHistory } from '../controllers/history.js';

const router = express.Router();

router.get('/', auth, getBalanceHistory);

export default router;
