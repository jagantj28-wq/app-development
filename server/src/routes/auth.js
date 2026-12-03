import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { signupSchema, loginSchema } from '../validation.js';
import {
  hashPassword,
  verifyPassword,
  setSessionCookie,
  clearSessionCookie
} from '../auth.js';
import { createPersonalStarterProfile, DEMO_USER } from '../db.js';
import { slugify } from '../utils/htmlEscape.js';

export function createAuthRouter(db) {
  const router = Router();

  function makeUniqueSlug(base) {
    let candidate = slugify(base);
    let suffix = 1;
    while (db.prepare('SELECT id FROM profiles WHERE slug = ?').get(candidate)) {
      suffix += 1;
      candidate = `${slugify(base).slice(0, 50)}-${suffix}`;
    }
    return candidate;
  }

  router.get('/me', (req, res) => {
    res.json({ user: req.user || null });
  });

  router.post('/signup', (req, res) => {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please check your sign-up details', details: parsed.error.flatten() });
    }

    const fullName = parsed.data.fullName;
    const email = parsed.data.email.toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    const userId = randomUUID();
    const now = new Date().toISOString();
    const passwordHash = hashPassword(parsed.data.password);

    db.prepare(`
      INSERT INTO users (id, full_name, email, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(userId, fullName, email, passwordHash, now);

    // Create a clean personal starter profile pre-filled with their own name and email
    const starter = createPersonalStarterProfile({ fullName, email });
    const profileId = randomUUID();
    const slug = makeUniqueSlug(fullName);

    db.prepare(`
      INSERT INTO profiles (id, user_id, title, slug, published, views, data_json, settings_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
    `).run(
      profileId,
      userId,
      starter.title,
      slug,
      1,
      JSON.stringify(starter.data),
      JSON.stringify(starter.settings),
      now,
      now
    );

    setSessionCookie(req, res, userId);
    res.status(201).json({
      user: { id: userId, fullName, email, createdAt: now }
    });
  });

  router.post('/login', (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter a valid email and password' });
    }

    const email = parsed.data.email.toLowerCase();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
      return res.status(401).json({ error: 'Incorrect email or password' });
    }

    setSessionCookie(req, res, user.id);
    res.json({
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        createdAt: user.created_at
      }
    });
  });

  router.post('/demo', (req, res) => {
    const demo = db.prepare('SELECT id, full_name, email, created_at FROM users WHERE id = ?').get(DEMO_USER.id);
    if (!demo) {
      return res.status(404).json({ error: 'Demo account unavailable' });
    }
    setSessionCookie(req, res, demo.id);
    res.json({
      user: {
        id: demo.id,
        fullName: demo.full_name,
        email: demo.email,
        createdAt: demo.created_at
      }
    });
  });

  router.post('/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ loggedOut: true });
  });

  return router;
}
