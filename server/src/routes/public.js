import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { serializeProfileRow } from '../db.js';
import { contactMessageSchema } from '../validation.js';

export function createPublicRouter(db) {
  const router = Router();

  router.get('/:slug', (req, res) => {
    const row = db.prepare('SELECT * FROM profiles WHERE slug = ? AND published = 1').get(req.params.slug);
    if (!row) {
      return res.status(404).json({ error: 'Published portfolio not found' });
    }
    db.prepare('UPDATE profiles SET views = views + 1 WHERE id = ?').run(row.id);
    const updated = db.prepare('SELECT * FROM profiles WHERE id = ?').get(row.id);
    res.json({ portfolio: serializeProfileRow(updated) });
  });

  router.post('/:slug/contact', (req, res) => {
    const row = db.prepare('SELECT id FROM profiles WHERE slug = ? AND published = 1').get(req.params.slug);
    if (!row) {
      return res.status(404).json({ error: 'Published portfolio not found' });
    }
    const parsed = contactMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please fix the contact form fields', details: parsed.error.flatten() });
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    const { senderName, senderEmail, subject, message } = parsed.data;

    db.prepare(`
      INSERT INTO contact_messages (id, profile_id, sender_name, sender_email, subject, message, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, row.id, senderName, senderEmail, subject || 'Portfolio Inquiry', message, now);

    res.status(201).json({
      sent: true,
      message: { id, senderName, subject: subject || 'Portfolio Inquiry', createdAt: now }
    });
  });

  return router;
}
