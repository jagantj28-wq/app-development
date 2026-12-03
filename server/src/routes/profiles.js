import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { serializeProfileRow } from '../db.js';
import { profileCreateSchema, profileUpdateSchema } from '../validation.js';
import { slugify } from '../utils/htmlEscape.js';

export function createProfilesRouter(db) {
  const router = Router();

  function ensureUniqueSlug(baseSlug, excludeId = null) {
    let candidate = slugify(baseSlug);
    let suffix = 1;
    while (true) {
      const existing = excludeId
        ? db.prepare('SELECT id FROM profiles WHERE slug = ? AND id != ?').get(candidate, excludeId)
        : db.prepare('SELECT id FROM profiles WHERE slug = ?').get(candidate);
      if (!existing) return candidate;
      suffix += 1;
      candidate = `${slugify(baseSlug).slice(0, 52)}-${suffix}`;
    }
  }

  // List all profiles (summary metadata + full data for fast switcher)
  router.get('/', (_req, res) => {
    const rows = db.prepare('SELECT * FROM profiles ORDER BY updated_at DESC').all();
    res.json({ profiles: rows.map(serializeProfileRow) });
  });

  // Get single profile
  router.get('/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Profile not found' });
    res.json({ profile: serializeProfileRow(row) });
  });

  // Create profile
  router.post('/', (req, res) => {
    const parsed = profileCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid profile payload', details: parsed.error.flatten() });
    }
    const { title, slug, published, data, settings } = parsed.data;
    const id = randomUUID();
    const uniqueSlug = ensureUniqueSlug(slug || data.personal.fullName || title);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO profiles (id, title, slug, published, views, data_json, settings_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?)
    `).run(id, title, uniqueSlug, published ? 1 : 0, JSON.stringify(data), JSON.stringify(settings), now, now);

    db.prepare(`
      INSERT INTO profile_versions (id, profile_id, label, data_json, settings_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(randomUUID(), id, 'Initial Version', JSON.stringify(data), JSON.stringify(settings), now);

    const created = db.prepare('SELECT * FROM profiles WHERE id = ?').get(id);
    res.status(201).json({ profile: serializeProfileRow(created) });
  });

  // Update profile
  router.put('/:id', (req, res) => {
    const existing = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Profile not found' });

    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid update payload', details: parsed.error.flatten() });
    }

    const prev = serializeProfileRow(existing);
    const nextTitle = parsed.data.title ?? prev.title;
    const nextPublished = parsed.data.published ?? prev.published;
    const nextData = parsed.data.data ?? prev.data;
    const nextSettings = parsed.data.settings ?? prev.settings;
    const nextSlug = parsed.data.slug
      ? ensureUniqueSlug(parsed.data.slug, req.params.id)
      : prev.slug;
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE profiles
      SET title = ?, slug = ?, published = ?, data_json = ?, settings_json = ?, updated_at = ?
      WHERE id = ?
    `).run(
      nextTitle,
      nextSlug,
      nextPublished ? 1 : 0,
      JSON.stringify(nextData),
      JSON.stringify(nextSettings),
      now,
      req.params.id
    );

    const updated = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id);
    res.json({ profile: serializeProfileRow(updated) });
  });

  // Delete profile
  router.delete('/:id', (req, res) => {
    const existing = db.prepare('SELECT id FROM profiles WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Profile not found' });
    db.prepare('DELETE FROM profiles WHERE id = ?').run(req.params.id);
    res.json({ deleted: true, id: req.params.id });
  });

  // Duplicate profile
  router.post('/:id/duplicate', (req, res) => {
    const existing = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Profile not found' });
    const src = serializeProfileRow(existing);
    const id = randomUUID();
    const now = new Date().toISOString();
    const copyTitle = `${src.title} (Copy)`.slice(0, 160);
    const copySlug = ensureUniqueSlug(`${src.slug}-copy`);

    db.prepare(`
      INSERT INTO profiles (id, title, slug, published, views, data_json, settings_json, created_at, updated_at)
      VALUES (?, ?, ?, 0, 0, ?, ?, ?, ?)
    `).run(id, copyTitle, copySlug, JSON.stringify(src.data), JSON.stringify(src.settings), now, now);

    const created = db.prepare('SELECT * FROM profiles WHERE id = ?').get(id);
    res.status(201).json({ profile: serializeProfileRow(created) });
  });

  // List snapshots
  router.get('/:id/versions', (req, res) => {
    const rows = db.prepare(
      'SELECT id, profile_id, label, created_at FROM profile_versions WHERE profile_id = ? ORDER BY created_at DESC LIMIT 30'
    ).all(req.params.id);
    res.json({ versions: rows });
  });

  // Save snapshot
  router.post('/:id/versions', (req, res) => {
    const existing = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Profile not found' });
    const label = String(req.body?.label || `Snapshot ${new Date().toLocaleTimeString()}`).slice(0, 120);
    const id = randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO profile_versions (id, profile_id, label, data_json, settings_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, req.params.id, label, existing.data_json, existing.settings_json, now);
    res.status(201).json({ version: { id, profile_id: req.params.id, label, created_at: now } });
  });

  // Restore snapshot
  router.post('/:id/restore/:versionId', (req, res) => {
    const version = db.prepare(
      'SELECT * FROM profile_versions WHERE id = ? AND profile_id = ?'
    ).get(req.params.versionId, req.params.id);
    if (!version) return res.status(404).json({ error: 'Version snapshot not found' });
    const now = new Date().toISOString();
    db.prepare(`
      UPDATE profiles SET data_json = ?, settings_json = ?, updated_at = ? WHERE id = ?
    `).run(version.data_json, version.settings_json, now, req.params.id);
    const updated = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id);
    res.json({ profile: serializeProfileRow(updated) });
  });

  // Owner contact inbox
  router.get('/:id/messages', (req, res) => {
    const rows = db.prepare(
      'SELECT id, sender_name, sender_email, subject, message, created_at FROM contact_messages WHERE profile_id = ? ORDER BY created_at DESC'
    ).all(req.params.id);
    res.json({ messages: rows });
  });

  return router;
}
