import express from 'express';
import auth from '../middleware/auth.js';
import { parseRuleFromPrompt, listModels, parseCommand } from '../controllers/ai.js';

const router = express.Router();

router.post('/parse-rule', auth, parseRuleFromPrompt);
router.post('/parse-command', auth, parseCommand);
router.get('/models', auth, listModels);

export default router;
