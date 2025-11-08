import { GoogleGenerativeAI } from '@google/generative-ai';
import Rule from '../models/rule.js';

// Helpers to normalize parsed values into our Rule shape
const normalizeAction = (s = '') => {
  const x = String(s).toLowerCase();
  if (/(buy|purchase|long)/.test(x)) return 'BUY';
  if (/(sell|close|exit|short)/.test(x)) return 'SELL';
  return null;
};
const normalizeCondition = (s = '') => {
  const x = String(s).toLowerCase();
  if (/(gt|greater|above|over|>=?)/.test(x)) return 'gt';
  if (/(lt|less|below|under|<=?)/.test(x)) return 'lt';
  return null;
};
const safeNumber = (v) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[$,]/g, ''));
  return Number.isFinite(n) ? n : null;
};

const extractJson = (text) => {
  if (!text) return null;
  // Prefer direct JSON
  try { return JSON.parse(text); } catch (_) {}
  // Fallback: find first {...}
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start >= 0 && end > start) {
    const slice = text.slice(start, end + 1);
    try { return JSON.parse(slice); } catch (_) {}
  }
  return null;
};

export const parseRuleFromPrompt = async (req, res) => {
  try {
    const { prompt, model: modelOverride } = req.body || {};
    if (!prompt || !prompt.trim()) return res.status(400).json({ message: 'Prompt is required.' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(501).json({ message: 'GEMINI_API_KEY not configured on server.' });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    // Try provided model first (if any), then configured model, then known-good fallbacks
    const candidates = [
      ...(modelOverride ? [modelOverride] : []),
      process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp',
      'gemini-2.0-flash-exp',
      'gemini-1.5-flash-002',
      'gemini-1.5-flash-latest',
      'gemini-1.5-pro',
      'gemini-1.5-pro-latest',
      'gemini-pro',
    ];

    const instructions = `You are an assistant that extracts trading rule JSON from natural language. 
Return ONLY JSON with these exact fields and nothing else:
{
  "ticker": string (uppercase ticker like AAPL, TSLA),
  "condition": "gt" or "lt" (gt means current price > amount, lt means current price < amount),
  "amount": number (price threshold like 150.5),
  "action": "BUY" or "SELL",
  "quantity": integer (>=1)
}

- Infer fields from the user's message.
- Ticker must be uppercase.
- If the condition implies greater than (above/over/≥), use "gt"; if less than (below/under/≤), use "lt".
- If quantity is missing, default to 1.
- Always return valid JSON, no explanations.`;

    let raw = '';
    let lastErr = null;
    for (const name of candidates) {
      try {
        const model = genAI.getGenerativeModel({ model: name });
        const result = await model.generateContent({
          contents: [
            { role: 'user', parts: [{ text: `${instructions}\n\nUser message: ${prompt}` }] }
          ],
          generationConfig: { responseMimeType: 'application/json' }
        });
        raw = result?.response?.text?.() || '';
        if (raw) break; // success
      } catch (e) {
        lastErr = e;
        const msg = String(e?.message || '') + ' ' + String(e);
        // If model not found/unsupported, try next candidate
        if (/not\s*found|unsupported|404/i.test(msg)) {
          continue;
        }
        // Otherwise, abort early
        throw e;
      }
    }
    if (!raw && lastErr) {
      return res.status(502).json({ message: 'Model call failed. Try a different GEMINI_MODEL (e.g., gemini-1.5-flash-002 or gemini-1.5-pro).', detail: String(lastErr?.message || lastErr) });
    }

    const parsed = extractJson(raw);

    if (!parsed) {
      return res.status(422).json({ message: 'Could not parse model output into JSON.' });
    }

    // Normalize and validate
    const norm = {
      ticker: String(parsed.ticker || '').toUpperCase(),
      condition: normalizeCondition(parsed.condition),
      amount: safeNumber(parsed.amount),
      action: normalizeAction(parsed.action),
      quantity: Math.max(1, parseInt(parsed.quantity || 1, 10) || 1),
    };

    if (!norm.ticker || !norm.condition || !norm.action || !Number.isFinite(norm.amount)) {
      return res.status(422).json({ message: 'Missing or invalid fields after parsing.', parsed: parsed, normalized: norm });
    }

    return res.status(200).json({ rule: norm });
  } catch (err) {
    console.error('AI parse error:', err?.message || err);
    return res.status(500).json({ message: 'AI parsing failed.', detail: String(err?.message || err) });
  }
};

// Utility: list available models for this API key so users can pick a supported one
export const listModels = async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(501).json({ message: 'GEMINI_API_KEY not configured on server.' });

    // Try v1 first, then v1beta if needed
    const urls = [
      'https://generativelanguage.googleapis.com/v1/models',
      'https://generativelanguage.googleapis.com/v1beta/models',
    ];
    let data = null, lastErr = null;
    for (const base of urls) {
      try {
        const resp = await fetch(`${base}?key=${apiKey}`);
        if (!resp.ok) {
          lastErr = new Error(`${resp.status} ${resp.statusText}`);
          continue;
        }
        data = await resp.json();
        break;
      } catch (e) { lastErr = e; }
    }
    if (!data) return res.status(502).json({ message: 'Failed to list models', detail: String(lastErr) });
    const names = (data.models || []).map(m => m.name || m.displayName || m.baseModel || '').filter(Boolean);
    return res.status(200).json({ models: names, raw: data });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list models', detail: String(err?.message || err) });
  }
};

// Parse command for IMMEDIATE action (buy/sell now) OR rule creation
export const parseCommand = async (req, res) => {
  try {
    const { prompt, model: modelOverride } = req.body || {};
    if (!prompt || !prompt.trim()) return res.status(400).json({ message: 'Prompt is required.' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(501).json({ message: 'GEMINI_API_KEY not configured on server.' });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const candidates = [
      ...(modelOverride ? [modelOverride] : []),
      process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp',
      'gemini-2.0-flash-exp',
      'gemini-1.5-flash-002',
      'gemini-1.5-flash-latest',
      'gemini-1.5-pro',
      'gemini-1.5-pro-latest',
      'gemini-pro',
    ];

  const instructions = `You are an AI assistant for a stock trading platform. Parse user commands into JSON.

There are TWO types of commands. OUTPUT FORMAT MUST BE ONE of these:
1) Preferred: An object with a "commands" array of items, e.g., { "commands": [ {..}, {..} ] }
2) Backward-compat: A single command object { ... }

COMMAND ITEM TYPES:

- IMMEDIATE ACTION (buy/sell stock NOW):
{
  "type": "immediate",
  "ticker": string (uppercase like AAPL),
  "action": "BUY" or "SELL",
  "quantity": integer (>=1) OR "all" (string) to sell all shares
}
Examples: "buy 5 shares of AAPL", "sell 10 TSLA", "purchase 3 GOOGL now", "sell all AAPL", "sell all my TSLA shares"

- AUTOMATED RULE (trigger when condition is met):
{
  "type": "rule",
  "ticker": string (uppercase),
  "condition": "gt" or "lt" (gt means price > amount, lt means price < amount),
  "amount": number (price threshold),
  "action": "BUY" or "SELL",
  "quantity": integer (>=1)
}
Examples: "when AAPL drops below 150, sell 1 share", "if TSLA goes above 200, buy 2 shares"

MULTI-COMMAND INPUTS:
- The user may combine commands with words like "and", commas, or periods. Split and parse each into a separate command item.

Rules:
- If user says "when", "if", "below", "above", or mentions a price threshold → type: "rule"
- If user says "buy now", "sell now", "purchase", "immediately" without a condition → type: "immediate"
- If user says "sell all" or "sell all my" → type: "immediate" with quantity: "all"
- If user says "sell all" with no ticker OR phrases like "sell everything", "liquidate portfolio/profile", "close all positions" → output a single IMMEDIATE command representing GLOBAL liquidation with: { "type": "immediate", "action": "SELL", "quantity": "all", "ticker": "*", "scope": "all" }
- Ticker must be uppercase
- For conditions: "above/over/greater" = "gt", "below/under/less" = "lt"
- Default quantity is 1 if not specified (except for "sell all" commands)
- Return ONLY JSON with either {"commands":[...]} or a single command object.`;

    let raw = '';
    let lastErr = null;
    for (const name of candidates) {
      try {
        const model = genAI.getGenerativeModel({ model: name });
        const result = await model.generateContent({
          contents: [
            { role: 'user', parts: [{ text: `${instructions}\n\nUser command: ${prompt}` }] }
          ],
          generationConfig: { responseMimeType: 'application/json' }
        });
        raw = result?.response?.text?.() || '';
        if (raw) break;
      } catch (e) {
        lastErr = e;
        const msg = String(e?.message || '') + ' ' + String(e);
        if (/not\s*found|unsupported|404/i.test(msg)) {
          continue;
        }
        throw e;
      }
    }
    if (!raw && lastErr) {
      return res.status(502).json({ message: 'Model call failed.', detail: String(lastErr?.message || lastErr) });
    }

    const parsed = extractJson(raw);
    if (!parsed) {
      return res.status(422).json({ message: 'Could not parse model output into JSON.' });
    }

    // Normalize into an array of raw items first
    let items = [];
    if (Array.isArray(parsed)) {
      items = parsed;
    } else if (Array.isArray(parsed.commands)) {
      items = parsed.commands;
    } else if (parsed && typeof parsed === 'object') {
      items = [parsed];
    } else {
      return res.status(422).json({ message: 'Unrecognized output format from model.' });
    }

    // Detect global liquidation intent directly from the prompt as a safety net
    const promptLower = String(prompt).toLowerCase();
    const promptWantsGlobalSellAll = /\b(sell|close)\s+all(\s+(holdings|positions|shares|stock|stocks))?\b/.test(promptLower)
      || /\bliquidate\b/.test(promptLower) && /(portfolio|profile|positions|all)/.test(promptLower)
      || /\b(close|exit)\s+all\b/.test(promptLower)
      || /\bsell\s+everything\b/.test(promptLower);

    const results = [];
    for (const it of items) {
      const t = String(it.type || '').toLowerCase();
      if (t === 'immediate') {
        const quantityRaw = it.quantity;
        let quantity;
        if (String(quantityRaw).toLowerCase() === 'all') {
          quantity = 'all';
        } else {
          quantity = Math.max(1, parseInt(quantityRaw || 1, 10) || 1);
        }
        const actionNorm = normalizeAction(it.action);
        const tickerNorm = String(it.ticker || '').toUpperCase();
        // Determine if this is a GLOBAL liquidation: explicit scope, wildcard ticker,
        // or missing ticker with an 'all' quantity or prompt-level global sell intent
        const scopeAll = String(it.scope || '').toLowerCase() === 'all'
          || String(it.ticker || '') === '*'
          || (actionNorm === 'SELL' && (!tickerNorm || tickerNorm.length === 0) && (String(quantityRaw).toLowerCase() === 'all' || promptWantsGlobalSellAll));
        const result = {
          type: 'immediate',
          ticker: scopeAll ? '*' : tickerNorm,
          action: actionNorm,
          quantity,
          ...(scopeAll ? { scope: 'all' } : {}),
        };
        // If it's a global liquidation, force quantity to 'all' and allow missing ticker
        if (scopeAll) {
          result.quantity = 'all';
        }
        if ((!result.ticker || !result.action) && !scopeAll) {
          return res.status(422).json({ message: 'Missing ticker or action for immediate command.', item: it });
        }
        results.push(result);
      } else if (t === 'rule') {
        const result = {
          type: 'rule',
          ticker: String(it.ticker || '').toUpperCase(),
          condition: normalizeCondition(it.condition),
          amount: safeNumber(it.amount),
          action: normalizeAction(it.action),
          quantity: Math.max(1, parseInt(it.quantity || 1, 10) || 1),
        };
        if (!result.ticker || !result.condition || !result.action || !Number.isFinite(result.amount)) {
          return res.status(422).json({ message: 'Missing or invalid fields for rule.', item: it });
        }
        results.push(result);
      } else {
        return res.status(422).json({ message: 'Unknown command type. Expected "immediate" or "rule".', item: it });
      }
    }

    return res.status(200).json({ commands: results });
  } catch (err) {
    console.error('AI command parse error:', err?.message || err);
    return res.status(500).json({ message: 'AI parsing failed.', detail: String(err?.message || err) });
  }
};
