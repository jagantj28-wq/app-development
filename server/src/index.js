import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase } from './db.js';
import { attachUser, requireAuth } from './auth.js';
import { createAuthRouter } from './routes/auth.js';
import { createProfilesRouter } from './routes/profiles.js';
import { createAiRouter } from './routes/ai.js';
import { createPublicRouter } from './routes/public.js';
import { createExportRouter } from './routes/export.js';
import { createEmailRouter } from './routes/email.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const clientDistDir = resolve(__dirname, '../../client/dist');

export function createApp({ dbPath } = {}) {
  const db = initDatabase(dbPath);
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  });

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(attachUser(db));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'folioforge-ai', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', createAuthRouter(db));
  app.use('/api/public', createPublicRouter(db));
  app.use('/api/profiles', requireAuth, createProfilesRouter(db));
  app.use('/api/ai', requireAuth, createAiRouter(db));
  app.use('/api/export', requireAuth, createExportRouter(db));
  app.use('/api/email', requireAuth, createEmailRouter(db));

  if (existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(resolve(clientDistDir, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    console.error('[server error]', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return { app, db };
}

const isMainModule = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMainModule) {
  const port = Number(process.env.PORT) || 4000;
  const { app } = createApp();
  app.listen(port, () => {
    console.log(`FolioForge AI server listening on http://localhost:${port}`);
  });
}
