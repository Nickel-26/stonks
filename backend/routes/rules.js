import express from 'express';
import auth from '../middleware/auth.js';
import { getRules, createRule, deleteRule } from '../controllers/rules.js';

const router = express.Router();

router.get('/', auth, getRules);
router.post('/', auth, createRule);
router.delete('/:id', auth, deleteRule);

export default router;
