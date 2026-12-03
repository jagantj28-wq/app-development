import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import {
  aiGenerateSchema,
  aiEnhanceBulletSchema,
  aiAtsSchema,
  aiCoverLetterSchema
} from '../validation.js';
import {
  generateFullProfile,
  enhanceBullet,
  analyzeAts,
  generateCoverLetter
} from '../ai/engine.js';

export function createAiRouter(db) {
  const router = Router();

  router.get('/status', (_req, res) => {
    res.json({
      builtinAvailable: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      openaiConfigured: Boolean(process.env.OPENAI_API_KEY?.trim())
    });
  });

  router.post('/generate', async (req, res) => {
    const parsed = aiGenerateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid AI generation prompt', details: parsed.error.flatten() });
    }
    const result = await generateFullProfile(parsed.data);
    db.prepare(`
      INSERT INTO ai_history (id, action, prompt_preview, provider, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(randomUUID(), 'generate', parsed.data.prompt.slice(0, 140), result.providerUsed, new Date().toISOString());

    res.json(result);
  });

  router.post('/enhance-bullet', async (req, res) => {
    const parsed = aiEnhanceBulletSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid bullet enhancement request', details: parsed.error.flatten() });
    }
    const result = await enhanceBullet(parsed.data);
    res.json(result);
  });

  router.post('/ats-analyze', async (req, res) => {
    const parsed = aiAtsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid ATS analysis request', details: parsed.error.flatten() });
    }
    const result = await analyzeAts(parsed.data);
    res.json(result);
  });

  router.post('/cover-letter', async (req, res) => {
    const parsed = aiCoverLetterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid cover letter request', details: parsed.error.flatten() });
    }
    const result = await generateCoverLetter(parsed.data);
    res.json(result);
  });

  return router;
}
