import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { hashPassword } from './auth.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const defaultDbPath = resolve(__dirname, '../data/folioforge.db');

export const DEMO_USER = {
  id: 'demo-user',
  fullName: 'Alex Rivera',
  email: 'demo@folioforge.ai'
};

export function createPersonalStarterProfile({ fullName = 'Your Name', email = '' } = {}) {
  const safeName = fullName.trim() || 'Your Name';
  return {
    title: `${safeName} — Resume & Portfolio`,
    published: true,
    data: {
      personal: {
        fullName: safeName,
        headline: 'Your Target Role (e.g. Software Engineer)',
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
        'Write a crisp 2–3 sentence summary—or use the AI Prompt bar above to generate your full resume and portfolio automatically from a quick description.',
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

export function createSampleProfile() {
  return {
    id: 'demo-alex-rivera',
    userId: DEMO_USER.id,
    title: 'Alex Rivera — Staff Full-Stack & AI Engineer',
    slug: 'alex-rivera',
    published: true,
    views: 142,
    data: {
      personal: {
        fullName: 'Alex Rivera',
        headline: 'Staff Full-Stack & AI Product Engineer',
        email: 'alex.rivera@example.dev',
        phone: '+1 (415) 555-0192',
        location: 'San Francisco, CA (Hybrid / Remote)',
        website: 'https://alexrivera.dev',
        github: 'https://github.com/alexrivera',
        linkedin: 'https://linkedin.com/in/alexrivera',
        avatarUrl: '',
        availability: 'Open to Senior / Staff Product Roles'
      },
      summary:
        'Full-stack engineer with 7+ years architecting low-latency web platforms, design systems, and applied AI workflows. Led teams shipping developer tools used by 180K+ monthly active engineers, cutting p95 latency by 58% and scaling revenue-critical SaaS pipelines.',
      portfolio: {
        heroTagline: 'Designing resilient web systems & human-centered AI products from prototype to global scale.',
        aboutNarrative:
          'I bridge product engineering, systems architecture, and thoughtful visual craft. Over the past seven years I have built collaborative web editors, real-time analytics dashboards, and LLM-assisted developer workflows. I care deeply about accessibility, sub-second interaction responsiveness, and maintainable codebases.',
        ctaLabel: 'Start a conversation',
        stats: [
          { label: 'Years Experience', value: '7+' },
          { label: 'Active Users Served', value: '180K+' },
          { label: 'Latency Reduction', value: '58%' },
          { label: 'Open Source Stars', value: '4.2K' }
        ],
        testimonials: [
          {
            id: 'test-1',
            quote: 'Alex combines rare systems rigor with sharp product intuition. Our checkout & studio rebuild shipped three weeks early and doubled conversion.',
            author: 'Maya Lin',
            role: 'VP of Engineering, PulseGrid'
          },
          {
            id: 'test-2',
            quote: 'The AI copilot architecture Alex designed cut onboarding time from days to under four minutes while staying rock-solid under peak load.',
            author: 'Devon Brooks',
            role: 'Head of Product, Nimbus AI'
          }
        ],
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
          id: 'exp-1',
          role: 'Staff Software Engineer',
          company: 'Nimbus AI',
          location: 'San Francisco, CA',
          startDate: '2023-03',
          endDate: 'Present',
          current: true,
          bullets: [
            'Architected a real-time collaborative prompt canvas in React, TypeScript, and WebSockets serving 180K+ monthly builders with 99.98% uptime.',
            'Reduced AI inference time-to-first-token by 58% through streaming edge proxies, semantic caching, and optimistic UI state synchronization.',
            'Mentored 9 engineers across 3 squads and instituted automated accessibility & Core Web Vitals gates in CI.'
          ]
        },
        {
          id: 'exp-2',
          role: 'Senior Frontend & Platform Engineer',
          company: 'PulseGrid',
          location: 'Remote',
          startDate: '2020-06',
          endDate: '2023-02',
          current: false,
          bullets: [
            'Spearheaded migration from legacy monolith to modular Vite/Node microservices, shrinking bundle size by 47% and lifting Lighthouse performance from 64 to 98.',
            'Built an accessible multi-theme design system (WCAG 2.2 AA) adopted across 14 product surfaces.',
            'Partnered with Product & Data Science to launch usage-based billing telemetry processing 12M+ daily events.'
          ]
        },
        {
          id: 'exp-3',
          role: 'Full-Stack Software Engineer',
          company: 'KiteWorks Labs',
          location: 'Austin, TX',
          startDate: '2018-07',
          endDate: '2020-05',
          current: false,
          bullets: [
            'Developed REST & GraphQL APIs in Node.js and PostgreSQL powering automated workflow orchestration for 400+ enterprise teams.',
            'Implemented zero-downtime schema migrations and comprehensive integration test suites reducing production regressions by 65%.'
          ]
        }
      ],
      education: [
        {
          id: 'edu-1',
          institution: 'University of Texas at Austin',
          degree: 'B.S. in Computer Science',
          field: 'Distributed Systems & Human-Computer Interaction',
          location: 'Austin, TX',
          startDate: '2014-08',
          endDate: '2018-05',
          gpa: '3.88 / 4.0',
          highlights: 'Dean’s Honors List, ACM Programming Team Lead'
        }
      ],
      projects: [
        {
          id: 'proj-1',
          name: 'Synapse Studio',
          role: 'Creator & Lead Architect',
          tagline: 'Visual LLM workflow debugger and latency profiler',
          description:
            'Open-source interactive graph studio for tracing multi-step AI agent pipelines, comparing token costs, and replaying deterministic prompt snapshots.',
          techStack: ['TypeScript', 'React', 'Node.js', 'SQLite', 'WebSockets'],
          liveUrl: 'https://synapse-studio.example.dev',
          repoUrl: 'https://github.com/alexrivera/synapse-studio',
          impact: '4.2K+ GitHub stars; adopted by 90+ engineering teams for prompt evaluation.',
          featured: true
        },
        {
          id: 'proj-2',
          name: 'ChromaKit Tokens',
          role: 'Core Maintainer',
          tagline: 'Accessible OKLCH & light-dark() design token generator',
          description:
            'Zero-dependency CSS token compiler enforcing WCAG 2.2 AA contrast ratios automatically across light, dark, and Windows Forced Colors modes.',
          techStack: ['CSS', 'OKLCH', 'Vite', 'PostCSS', 'Accessibility'],
          liveUrl: 'https://chromakit.example.dev',
          repoUrl: 'https://github.com/alexrivera/chromakit',
          impact: '18K+ weekly npm downloads; zero runtime overhead.',
          featured: true
        },
        {
          id: 'proj-3',
          name: 'EdgePulse Monitor',
          role: 'Full-Stack Developer',
          tagline: 'Global synthetic API & Core Web Vitals watchdog',
          description:
            'Lightweight edge telemetry collector with anomaly alerts, flamegraph waterfall diffs, and Slack/webhook incident routing.',
          techStack: ['Express', 'SQLite', 'Workers', 'Charts'],
          liveUrl: 'https://edgepulse.example.dev',
          repoUrl: 'https://github.com/alexrivera/edgepulse',
          impact: 'Monitored 2.4M synthetic checks/month under $25/mo infra cost.',
          featured: true
        }
      ],
      skills: [
        {
          id: 'skill-1',
          category: 'Languages & Core',
          items: ['TypeScript', 'JavaScript (ES2025)', 'Python', 'SQL', 'HTML5', 'Modern CSS']
        },
        {
          id: 'skill-2',
          category: 'Frontend & Design',
          items: ['React 19', 'Next.js', 'Vite', 'Design Systems', 'WCAG Accessibility', 'Web Animations']
        },
        {
          id: 'skill-3',
          category: 'Backend & AI',
          items: ['Node.js', 'Express', 'PostgreSQL', 'SQLite', 'REST & GraphQL', 'Gemini / OpenAI APIs']
        },
        {
          id: 'skill-4',
          category: 'Cloud & DevOps',
          items: ['Docker', 'GitHub Actions', 'Cloudflare Workers', 'AWS', 'OpenTelemetry']
        }
      ],
      certifications: [
        {
          id: 'cert-1',
          name: 'AWS Certified Solutions Architect – Associate',
          issuer: 'Amazon Web Services',
          date: '2024-02',
          credentialUrl: ''
        },
        {
          id: 'cert-2',
          name: 'W3C Web Accessibility Specialist (WAS)',
          issuer: 'IAAP',
          date: '2023-09',
          credentialUrl: ''
        }
      ],
      awards: [
        {
          id: 'awd-1',
          title: 'Engineering Excellence Award',
          subtitle: 'Nimbus AI Annual Summit',
          date: '2024',
          description: 'Recognized for pioneering low-latency streaming UI architecture.'
        }
      ],
      publications: [
        {
          id: 'pub-1',
          title: 'Designing Sub-100ms AI Interfaces with Optimistic State',
          subtitle: 'Smashing & Frontend Systems Conf',
          date: '2025',
          description: 'Deep dive into streaming tokens, accessible live regions, and resilient fallbacks.'
        }
      ],
      volunteer: [
        {
          id: 'vol-1',
          title: 'Technical Mentor',
          subtitle: 'Code2040 & First-Gen CS Fellows',
          date: '2021 – Present',
          description: 'Conducted 60+ mock system design interviews and resume reviews for underrepresented grads.'
        }
      ],
      languages: [
        { id: 'lang-1', language: 'English', proficiency: 'Native / Bilingual' },
        { id: 'lang-2', language: 'Spanish', proficiency: 'Professional Working' }
      ],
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

export function createPresetExample(preset, user) {
  if (preset === 'basic') {
    return createPersonalStarterProfile({
      fullName: user?.fullName || 'Sam Carter',
      email: user?.email || 'sam@example.com'
    });
  }
  if (preset === 'designer') {
    const sample = createSampleProfile();
    sample.title = `${user?.fullName || 'Maya Lin'} — Product Designer (Example)`;
    sample.data.personal.fullName = user?.fullName || 'Maya Lin';
    sample.data.personal.email = user?.email || 'maya.lin@example.dev';
    sample.data.personal.headline = 'Lead Product & Systems Designer';
    sample.data.summary =
      'Product designer with 6+ years crafting accessible SaaS workspaces, multi-brand design systems, and data-rich creative tools. Led checkout and onboarding redesigns increasing activation by 34%.';
    sample.data.skills = [
      { id: randomUUID(), category: 'Design & Craft', items: ['Figma', 'Design Systems', 'Prototyping', 'UX Research', 'Typography'] },
      { id: randomUUID(), category: 'Frontend', items: ['HTML5', 'CSS Grid/Flex', 'Accessibility (WCAG)', 'Motion Design'] }
    ];
    sample.settings = {
      resumeTemplate: 'creative-studio',
      portfolioBackground: 'solaris-warm',
      portfolioLayout: 'editorial',
      accentColor: '#e11d48',
      fontPair: 'editorial-serif',
      paperSize: 'A4',
      density: 'balanced'
    };
    return sample;
  }

  const sample = createSampleProfile();
  sample.title = `${user?.fullName || 'Alex Rivera'} — Senior Engineer (Example)`;
  if (user?.fullName) sample.data.personal.fullName = user.fullName;
  if (user?.email) sample.data.personal.email = user.email;
  return sample;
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
      user_id TEXT,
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
  `);

  // Safe migration if upgrading an older profiles table without user_id
  const cols = db.prepare('PRAGMA table_info(profiles)').all();
  if (!cols.some((c) => c.name === 'user_id')) {
    db.exec('ALTER TABLE profiles ADD COLUMN user_id TEXT');
  }

  const now = new Date().toISOString();
  const demoExists = db.prepare('SELECT id FROM users WHERE id = ?').get(DEMO_USER.id);
  if (!demoExists) {
    db.prepare(`
      INSERT INTO users (id, full_name, email, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(DEMO_USER.id, DEMO_USER.fullName, DEMO_USER.email, hashPassword('DemoPass!2026'), now);
  }

  // Assign any legacy unowned profiles to demo-user
  db.prepare('UPDATE profiles SET user_id = ? WHERE user_id IS NULL').run(DEMO_USER.id);

  const countRow = db.prepare('SELECT COUNT(*) AS count FROM profiles').get();
  if (countRow.count === 0) {
    const sample = createSampleProfile();
    db.prepare(`
      INSERT INTO profiles (id, user_id, title, slug, published, views, data_json, settings_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      sample.id,
      DEMO_USER.id,
      sample.title,
      sample.slug,
      sample.published ? 1 : 0,
      sample.views,
      JSON.stringify(sample.data),
      JSON.stringify(sample.settings),
      now,
      now
    );

    db.prepare(`
      INSERT INTO profile_versions (id, profile_id, label, data_json, settings_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      randomUUID(),
      sample.id,
      'Initial Showcase Example',
      JSON.stringify(sample.data),
      JSON.stringify(sample.settings),
      now
    );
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
