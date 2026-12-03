import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const defaultDbPath = resolve(__dirname, '../data/folioforge.db');

export function createPersonalStarterProfile({ fullName = 'Jagan T Jiju', email = '' } = {}) {
  const safeName = fullName.trim() || 'Jagan T Jiju';
  return {
    title: `${safeName} — Resume & Portfolio`,
    published: true,
    data: {
      personal: {
        fullName: safeName,
        headline: 'Your Target Role (e.g. Full-Stack Software Engineer)',
        email,
        phone: '',
        location: 'City, Country (or Remote)',
        website: '',
        github: '',
        linkedin: '',
        avatarUrl: '',
        availability: 'Open to Opportunities'
      },
      summary:
        'Write a crisp 2–3 sentence summary—or use the AI Prompt bar above to generate your complete resume and portfolio automatically from a quick description.',
      portfolio: {
        heroTagline: 'Designing and building reliable digital products with clarity and craft.',
        aboutNarrative:
          'Share your background, engineering or creative focus, and the problems you love solving.',
        ctaLabel: 'Get in touch',
        stats: [
          { label: 'Focus', value: 'Full-Stack' },
          { label: 'Availability', value: 'Immediate' }
        ],
        testimonials: [],
        showSections: {
          hero: true,
          stats: true,
          about: true,
          projects: true,
          experience: true,
          skills: true,
          testimonials: true,
          contact: true
        }
      },
      experience: [
        {
          id: randomUUID(),
          role: 'Your Latest Role',
          company: 'Company or Team',
          location: 'Remote',
          startDate: '2024-01',
          endDate: 'Present',
          current: true,
          bullets: [
            'Describe a key achievement and click "AI Quantify" to polish it with impact metrics.'
          ]
        }
      ],
      education: [
        {
          id: randomUUID(),
          institution: 'Your University / Institute',
          degree: 'Degree / Program',
          field: 'Field of Study',
          location: '',
          startDate: '2021-08',
          endDate: '2025-05',
          gpa: '',
          highlights: ''
        }
      ],
      projects: [
        {
          id: randomUUID(),
          name: 'Featured Project',
          role: 'Creator',
          tagline: 'One-line summary of what it does',
          description: 'Explain the architecture, challenges solved, and outcome.',
          techStack: ['React', 'Node.js', 'SQL'],
          liveUrl: '',
          repoUrl: '',
          impact: 'Add measurable impact here.',
          featured: true
        }
      ],
      skills: [
        { id: randomUUID(), category: 'Core Skills', items: ['JavaScript', 'React', 'Node.js', 'SQL'] }
      ],
      certifications: [],
      awards: [],
      publications: [],
      volunteer: [],
      languages: [{ id: randomUUID(), language: 'English', proficiency: 'Fluent' }],
      sectionOrder: [
        'summary',
        'experience',
        'projects',
        'skills',
        'education',
        'certifications',
        'awards',
        'publications',
        'volunteer',
        'languages'
      ],
      hiddenSections: []
    },
    settings: {
      resumeTemplate: 'executive',
      portfolioBackground: 'aurora-mesh',
      portfolioLayout: 'spotlight',
      accentColor: '#3b82f6',
      fontPair: 'modern-sans',
      paperSize: 'A4',
      density: 'balanced'
    }
  };
}

export function initDatabase(dbPath = defaultDbPath) {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      published INTEGER NOT NULL DEFAULT 1,
      views INTEGER NOT NULL DEFAULT 0,
      data_json TEXT NOT NULL,
      settings_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profile_versions (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      label TEXT NOT NULL,
      data_json TEXT NOT NULL,
      settings_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS sent_emails (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      profile_id TEXT NOT NULL,
      recipient_email TEXT NOT NULL,
      kind TEXT NOT NULL,
      subject TEXT NOT NULL,
      html_body TEXT NOT NULL,
      text_body TEXT NOT NULL,
      delivery_mode TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_history (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      prompt_preview TEXT NOT NULL,
      provider TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_mail_settings (
      user_id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      host TEXT NOT NULL DEFAULT '',
      port INTEGER NOT NULL DEFAULT 587,
      secure INTEGER NOT NULL DEFAULT 0,
      username TEXT NOT NULL DEFAULT '',
      secret_enc TEXT NOT NULL DEFAULT '',
      from_email TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const cols = db.prepare('PRAGMA table_info(profiles)').all();
  if (!cols.some((c) => c.name === 'user_id')) {
    db.exec('ALTER TABLE profiles ADD COLUMN user_id TEXT');
  }

  return db;
}

export function serializeProfileRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    slug: row.slug,
    published: Boolean(row.published),
    views: row.views,
    data: JSON.parse(row.data_json),
    settings: JSON.parse(row.settings_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
