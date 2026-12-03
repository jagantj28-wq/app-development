import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { sendCopyEmailSchema } from '../validation.js';
import { serializeProfileRow } from '../db.js';
import { buildCopyEmailPayload, dispatchCopyEmail, isSmtpConfigured } from '../services/mailer.js';

export function createEmailRouter(db) {
  const router = Router();

  router.get('/status', (_req, res) => {
    res.json({ smtpConfigured: isSmtpConfigured() });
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

    let result;
    try {
      result = await dispatchCopyEmail({ recipientEmail, payload });
    } catch (err) {
      return res.status(502).json({ error: `SMTP delivery failed: ${err.message}` });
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
