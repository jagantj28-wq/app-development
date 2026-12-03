import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { sendCopyEmailSchema, mailSettingsSchema } from '../validation.js';
import { serializeProfileRow } from '../db.js';
import { encryptSecret, decryptSecret } from '../auth.js';
import {
  buildCopyEmailPayload,
  dispatchCopyEmail,
  isServerMailConfigured,
  verifyMailTransport
} from '../services/mailer.js';

function getUserMailConfig(db, userId) {
  const row = db.prepare('SELECT * FROM user_mail_settings WHERE user_id = ?').get(userId);
  if (!row) return null;
  return {
    provider: row.provider,
    host: row.host,
    port: row.port,
    secure: Boolean(row.secure),
    username: row.username,
    secret: decryptSecret(row.secret_enc),
    fromEmail: row.from_email,
    updatedAt: row.updated_at
  };
}

export function createEmailRouter(db) {
  const router = Router();

  router.get('/status', (req, res) => {
    const userCfg = getUserMailConfig(db, req.user.id);
    const serverConfigured = isServerMailConfigured();
    const userConfigured = Boolean(userCfg?.secret);
    res.json({
      smtpConfigured: serverConfigured || userConfigured,
      serverConfigured,
      userConfigured,
      userSettings: userCfg
        ? {
            provider: userCfg.provider,
            host: userCfg.host,
            port: userCfg.port,
            secure: userCfg.secure,
            username: userCfg.username,
            fromEmail: userCfg.fromEmail,
            hasSecret: Boolean(userCfg.secret)
          }
        : null
    });
  });

  router.put('/settings', (req, res) => {
    const parsed = mailSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid mail settings', details: parsed.error.flatten() });
    }
    const existing = getUserMailConfig(db, req.user.id);
    const nextSecret = parsed.data.secret.trim() || existing?.secret || '';
    if (!nextSecret) {
      return res.status(400).json({ error: 'Enter an App Password or API Key to save mail sender settings.' });
    }
    if (parsed.data.provider !== 'resend' && !parsed.data.username.trim()) {
      return res.status(400).json({ error: 'Enter your sender email or SMTP username.' });
    }
    if (parsed.data.provider === 'smtp' && !parsed.data.host.trim()) {
      return res.status(400).json({ error: 'Enter your SMTP host.' });
    }

    const now = new Date().toISOString();
    const encrypted = encryptSecret(nextSecret);
    db.prepare(`
      INSERT INTO user_mail_settings (user_id, provider, host, port, secure, username, secret_enc, from_email, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        provider = excluded.provider,
        host = excluded.host,
        port = excluded.port,
        secure = excluded.secure,
        username = excluded.username,
        secret_enc = excluded.secret_enc,
        from_email = excluded.from_email,
        updated_at = excluded.updated_at
    `).run(
      req.user.id,
      parsed.data.provider,
      parsed.data.host,
      parsed.data.port,
      parsed.data.secure ? 1 : 0,
      parsed.data.username,
      encrypted,
      parsed.data.fromEmail || parsed.data.username,
      now
    );

    res.json({ saved: true, provider: parsed.data.provider });
  });

  router.delete('/settings', (req, res) => {
    db.prepare('DELETE FROM user_mail_settings WHERE user_id = ?').run(req.user.id);
    res.json({ cleared: true });
  });

  router.post('/verify', async (req, res) => {
    const parsed = mailSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid mail settings', details: parsed.error.flatten() });
    }
    const existing = getUserMailConfig(db, req.user.id);
    const cfg = {
      ...parsed.data,
      secret: parsed.data.secret.trim() || existing?.secret || ''
    };
    try {
      const verified = await verifyMailTransport(cfg);
      res.json(verified);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.get('/outbox', (req, res) => {
    const rows = db.prepare(`
      SELECT id, profile_id, recipient_email, kind, subject, delivery_mode, status, created_at
      FROM sent_emails
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 30
    `).all(req.user.id);
    res.json({ emails: rows });
  });

  router.post('/send-copy', async (req, res) => {
    const parsed = sendCopyEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid email request', details: parsed.error.flatten() });
    }

    const { profileId, recipientEmail, kind, subject, personalNote, baseUrl } = parsed.data;
    const row = db.prepare('SELECT * FROM profiles WHERE id = ? AND user_id = ?').get(profileId, req.user.id);
    if (!row) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const profile = serializeProfileRow(row);
    const payload = buildCopyEmailPayload({ profile, kind, subject, personalNote, baseUrl });
    const userConfig = getUserMailConfig(db, req.user.id);

    let result;
    try {
      result = await dispatchCopyEmail({ recipientEmail, payload, userConfig });
    } catch (err) {
      return res.status(502).json({ error: `Mail delivery failed: ${err.message}` });
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO sent_emails (id, user_id, profile_id, recipient_email, kind, subject, html_body, text_body, delivery_mode, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      req.user.id,
      profile.id,
      recipientEmail,
      kind,
      payload.subject,
      payload.htmlBody,
      payload.textBody,
      result.deliveryMode,
      result.status,
      now
    );

    res.status(201).json({
      id,
      recipientEmail,
      kind,
      subject: payload.subject,
      deliveryMode: result.deliveryMode,
      status: result.status,
      message: result.message,
      previewHtml: payload.htmlBody,
      textBody: payload.textBody
    });
  });

  return router;
}
