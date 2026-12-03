import { Router } from 'express';
import { serializeProfileRow } from '../db.js';
import { escapeHtml, safeUrl } from '../utils/htmlEscape.js';

function getThemePalette(bg, accent) {
  const safeAccent = /^#[0-9a-fA-F]{6}$/.test(accent || '') ? accent : '#6366f1';
  switch (bg) {
    case 'editorial-paper':
      return {
        isDark: false,
        bgCss: '#faf7f2',
        surface: 'rgba(255,255,255,0.88)',
        text: '#1c1917',
        muted: '#57534e',
        border: 'rgba(28,25,23,0.12)',
        accent: safeAccent,
        ambientCss: `radial-gradient(circle at 12% 18%, rgba(217,119,6,0.08), transparent 45%), radial-gradient(circle at 88% 82%, rgba(29,78,216,0.07), transparent 45%)`
      };
    case 'nordic-slate':
      return {
        isDark: false,
        bgCss: '#f1f5f9',
        surface: 'rgba(255,255,255,0.9)',
        text: '#0f172a',
        muted: '#475569',
        border: 'rgba(15,23,42,0.1)',
        accent: safeAccent,
        ambientCss: `radial-gradient(circle at 15% 15%, rgba(56,189,248,0.14), transparent 45%), radial-gradient(circle at 85% 20%, rgba(99,102,241,0.12), transparent 42%)`
      };
    case 'solaris-warm':
      return {
        isDark: true,
        bgCss: '#181113',
        surface: 'rgba(34,24,28,0.78)',
        text: '#fdf4f5',
        muted: '#d6b4bc',
        border: 'rgba(255,255,255,0.12)',
        accent: safeAccent,
        ambientCss: `radial-gradient(circle at 18% 20%, rgba(244,63,94,0.28), transparent 48%), radial-gradient(circle at 84% 72%, rgba(245,158,11,0.22), transparent 50%)`
      };
    case 'cyber-grid':
      return {
        isDark: true,
        bgCss: '#060b14',
        surface: 'rgba(13,22,38,0.82)',
        text: '#e2f1ff',
        muted: '#94b3d4',
        border: 'rgba(56,189,248,0.22)',
        accent: safeAccent,
        ambientCss: `linear-gradient(rgba(56,189,248,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.06) 1px, transparent 1px), radial-gradient(circle at 75% 20%, rgba(14,165,233,0.25), transparent 50%)`
      };
    case 'midnight-glass':
      return {
        isDark: true,
        bgCss: '#090d16',
        surface: 'rgba(17,24,39,0.75)',
        text: '#f8fafc',
        muted: '#94a3b8',
        border: 'rgba(255,255,255,0.11)',
        accent: safeAccent,
        ambientCss: `radial-gradient(circle at 20% 20%, rgba(16,185,129,0.22), transparent 45%), radial-gradient(circle at 82% 80%, rgba(139,92,246,0.24), transparent 50%)`
      };
    case 'aurora-mesh':
    default:
      return {
        isDark: true,
        bgCss: '#0b0f1f',
        surface: 'rgba(19,25,48,0.74)',
        text: '#f8fafc',
        muted: '#cbd5e1',
        border: 'rgba(255,255,255,0.12)',
        accent: safeAccent,
        ambientCss: `radial-gradient(circle at 18% 18%, rgba(99,102,241,0.34), transparent 45%), radial-gradient(circle at 82% 24%, rgba(236,72,153,0.24), transparent 45%), radial-gradient(circle at 50% 85%, rgba(6,182,212,0.22), transparent 50%)`
      };
  }
}

export function renderStandalonePortfolioHtml(profile) {
  const { data, settings } = profile;
  const p = data.personal || {};
  const port = data.portfolio || {};
  const theme = getThemePalette(settings?.portfolioBackground, settings?.accentColor);
  const fullName = escapeHtml(p.fullName || 'Portfolio');
  const headline = escapeHtml(p.headline || '');
  const tagline = escapeHtml(port.heroTagline || data.summary || '');
  const about = escapeHtml(port.aboutNarrative || data.summary || '');

  const statsHtml = (port.stats || []).map((s) => `
    <div class="stat-card">
      <div class="stat-value">${escapeHtml(s.value)}</div>
      <div class="stat-label">${escapeHtml(s.label)}</div>
    </div>
  `).join('');

  const projectsHtml = (data.projects || []).map((proj) => {
    const live = safeUrl(proj.liveUrl);
    const repo = safeUrl(proj.repoUrl);
    return `
      <article class="card">
        <div class="card-head">
          <h3>${escapeHtml(proj.name)}</h3>
          ${proj.role ? `<span class="badge">${escapeHtml(proj.role)}</span>` : ''}
        </div>
        ${proj.tagline ? `<p class="tagline">${escapeHtml(proj.tagline)}</p>` : ''}
        <p>${escapeHtml(proj.description)}</p>
        ${proj.impact ? `<p class="impact"><strong>Impact:</strong> ${escapeHtml(proj.impact)}</p>` : ''}
        <div class="tags">${(proj.techStack || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
        <div class="links">
          ${live ? `<a href="${escapeHtml(live)}" target="_blank" rel="noopener noreferrer">Live Demo</a>` : ''}
          ${repo ? `<a href="${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer">Source Code</a>` : ''}
        </div>
      </article>
    `;
  }).join('');

  const expHtml = (data.experience || []).map((exp) => `
    <article class="timeline-item">
      <div class="timeline-head">
        <div>
          <h3>${escapeHtml(exp.role)}</h3>
          <p class="muted">${escapeHtml(exp.company)}${exp.location ? ` · ${escapeHtml(exp.location)}` : ''}</p>
        </div>
        <span class="dates">${escapeHtml(exp.startDate)} — ${escapeHtml(exp.current ? 'Present' : exp.endDate)}</span>
      </div>
      <ul>${(exp.bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
    </article>
  `).join('');

  const skillsHtml = (data.skills || []).map((grp) => `
    <div class="card">
      <h3>${escapeHtml(grp.category)}</h3>
      <div class="tags">${(grp.items || []).map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join('')}</div>
    </div>
  `).join('');

  const emailHref = p.email ? `mailto:${escapeHtml(p.email)}` : '';
  const githubHref = safeUrl(p.github);
  const linkedinHref = safeUrl(p.linkedin);
  const websiteHref = safeUrl(p.website);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fullName} — ${headline}</title>
  <style>
    :root {
      color-scheme: ${theme.isDark ? 'dark' : 'light'};
      --bg: ${theme.bgCss};
      --surface: ${theme.surface};
      --text: ${theme.text};
      --muted: ${theme.muted};
      --border: ${theme.border};
      --accent: ${theme.accent};
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background-color: var(--bg);
      background-image: ${theme.ambientCss};
      background-size: ${settings?.portfolioBackground === 'cyber-grid' ? '40px 40px, 40px 40px, 100% 100%' : '100% 100%'};
      color: var(--text);
      line-height: 1.6;
      min-height: 100vh;
    }
    .container { max-width: 1040px; margin: 0 auto; padding: 3rem 1.5rem 5rem; }
    header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 4rem; }
    .brand { font-weight: 700; font-size: 1.1rem; letter-spacing: -0.02em; }
    nav { display: flex; gap: 1.25rem; flex-wrap: wrap; }
    nav a { color: var(--muted); text-decoration: none; font-weight: 500; }
    nav a:hover { color: var(--text); }
    .pill { display: inline-block; padding: 0.35rem 0.85rem; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); font-size: 0.85rem; color: var(--muted); }
    h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); line-height: 1.1; margin: 1rem 0; letter-spacing: -0.03em; }
    .hero-sub { font-size: 1.2rem; color: var(--muted); max-width: 62ch; }
    .cta-row { display: flex; flex-wrap: wrap; gap: 0.85rem; margin-top: 1.75rem; }
    .btn { display: inline-flex; align-items: center; padding: 0.75rem 1.35rem; border-radius: 12px; font-weight: 600; text-decoration: none; border: 1px solid var(--border); color: var(--text); background: var(--surface); }
    .btn-primary { background: var(--accent); color: #fff; border-color: transparent; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 1rem; margin: 3rem 0; }
    .stat-card, .card, .timeline-item { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 1.35rem; backdrop-filter: blur(14px); }
    .stat-value { font-size: 1.9rem; font-weight: 800; color: var(--accent); }
    .stat-label { font-size: 0.9rem; color: var(--muted); }
    section { margin-top: 4rem; }
    h2 { font-size: 1.65rem; margin-bottom: 1.25rem; letter-spacing: -0.02em; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; }
    .card-head, .timeline-head { display: flex; justify-content: space-between; align-items: baseline; gap: 0.75rem; flex-wrap: wrap; }
    h3 { margin: 0 0 0.35rem; font-size: 1.15rem; }
    .tagline { color: var(--accent); font-weight: 600; margin: 0.25rem 0 0.65rem; }
    .muted, .dates { color: var(--muted); font-size: 0.92rem; }
    .tags { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-top: 0.9rem; }
    .tag, .badge { font-size: 0.8rem; padding: 0.25rem 0.65rem; border-radius: 999px; border: 1px solid var(--border); color: var(--muted); }
    .links { display: flex; gap: 1rem; margin-top: 1rem; }
    .links a { color: var(--accent); font-weight: 600; text-decoration: none; }
    .stack { display: flex; flex-direction: column; gap: 1rem; }
    ul { padding-left: 1.2rem; margin: 0.65rem 0 0; }
    footer { margin-top: 5rem; padding-top: 2rem; border-top: 1px solid var(--border); color: var(--muted); font-size: 0.9rem; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="brand">${fullName}</div>
      <nav aria-label="Portfolio sections">
        <a href="#about">About</a>
        <a href="#projects">Projects</a>
        <a href="#experience">Experience</a>
        <a href="#skills">Skills</a>
      </nav>
    </header>
    <main>
      <section>
        ${p.availability ? `<span class="pill">${escapeHtml(p.availability)}</span>` : ''}
        <h1>${fullName} — ${headline}</h1>
        <p class="hero-sub">${tagline}</p>
        <div class="cta-row">
          ${emailHref ? `<a class="btn btn-primary" href="${emailHref}">${escapeHtml(port.ctaLabel || 'Contact Me')}</a>` : ''}
          ${githubHref ? `<a class="btn" href="${escapeHtml(githubHref)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
          ${linkedinHref ? `<a class="btn" href="${escapeHtml(linkedinHref)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ''}
          ${websiteHref ? `<a class="btn" href="${escapeHtml(websiteHref)}" target="_blank" rel="noopener noreferrer">Website</a>` : ''}
        </div>
        ${statsHtml ? `<div class="stats-grid">${statsHtml}</div>` : ''}
      </section>
      <section id="about">
        <h2>About</h2>
        <div class="card"><p>${about}</p></div>
      </section>
      <section id="projects">
        <h2>Featured Projects</h2>
        <div class="grid">${projectsHtml}</div>
      </section>
      <section id="experience">
        <h2>Experience</h2>
        <div class="stack">${expHtml}</div>
      </section>
      <section id="skills">
        <h2>Skills & Stack</h2>
        <div class="grid">${skillsHtml}</div>
      </section>
    </main>
    <footer>
      <span>${fullName}${p.location ? ` · ${escapeHtml(p.location)}` : ''}</span>
      <span>Built with FolioForge AI</span>
    </footer>
  </div>
</body>
</html>`;
}

export function renderResumeMarkdown(profile) {
  const { data } = profile;
  const p = data.personal || {};
  const contact = [p.email, p.phone, p.location, p.website, p.github, p.linkedin].filter(Boolean).join(' | ');
  const lines = [
    `# ${p.fullName || 'Resume'}`,
    p.headline ? `**${p.headline}**` : '',
    contact,
    '',
    '## Summary',
    data.summary || '',
    ''
  ];

  if (data.experience?.length) {
    lines.push('## Experience');
    for (const exp of data.experience) {
      lines.push(`### ${exp.role} — ${exp.company} (${exp.startDate} – ${exp.current ? 'Present' : exp.endDate})`);
      if (exp.location) lines.push(`*${exp.location}*`);
      for (const b of exp.bullets || []) lines.push(`- ${b}`);
      lines.push('');
    }
  }

  if (data.projects?.length) {
    lines.push('## Projects');
    for (const proj of data.projects) {
      lines.push(`### ${proj.name}${proj.tagline ? ` — ${proj.tagline}` : ''}`);
      if (proj.description) lines.push(proj.description);
      if (proj.techStack?.length) lines.push(`**Tech:** ${proj.techStack.join(', ')}`);
      if (proj.impact) lines.push(`**Impact:** ${proj.impact}`);
      lines.push('');
    }
  }

  if (data.skills?.length) {
    lines.push('## Skills');
    for (const grp of data.skills) {
      lines.push(`- **${grp.category}:** ${(grp.items || []).join(', ')}`);
    }
    lines.push('');
  }

  if (data.education?.length) {
    lines.push('## Education');
    for (const edu of data.education) {
      lines.push(`- **${edu.degree}**${edu.field ? ` in ${edu.field}` : ''} — ${edu.institution} (${edu.startDate} – ${edu.endDate})${edu.gpa ? ` | GPA: ${edu.gpa}` : ''}`);
    }
    lines.push('');
  }

  return lines.filter((l) => l !== undefined).join('\n');
}

export function renderStandaloneResumeHtml(profile) {
  const { data, settings } = profile;
  const p = data.personal || {};
  const accent = /^#[0-9a-fA-F]{6}$/.test(settings?.accentColor || '') ? settings.accentColor : '#2563eb';
  const contact = [p.email, p.phone, p.location, safeUrl(p.website), safeUrl(p.github), safeUrl(p.linkedin)]
    .filter(Boolean)
    .map((v) => escapeHtml(v))
    .join(' · ');

  const expHtml = (data.experience || []).map((exp) => `
    <div class="entry">
      <div class="entry-head">
        <span><strong>${escapeHtml(exp.role)}</strong>${exp.company ? ` — ${escapeHtml(exp.company)}` : ''}${exp.location ? `, ${escapeHtml(exp.location)}` : ''}</span>
        <span class="dates">${escapeHtml(exp.startDate)} – ${escapeHtml(exp.current ? 'Present' : exp.endDate)}</span>
      </div>
      <ul>${(exp.bullets || []).filter(Boolean).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
    </div>
  `).join('');

  const projHtml = (data.projects || []).map((proj) => `
    <div class="entry">
      <div class="entry-head">
        <span><strong>${escapeHtml(proj.name)}</strong>${proj.tagline ? ` — ${escapeHtml(proj.tagline)}` : ''}</span>
        <span class="dates">${escapeHtml((proj.techStack || []).slice(0, 5).join(' · '))}</span>
      </div>
      ${proj.description ? `<p>${escapeHtml(proj.description)}</p>` : ''}
      ${proj.impact ? `<p><strong>Impact:</strong> ${escapeHtml(proj.impact)}</p>` : ''}
    </div>
  `).join('');

  const skillsHtml = (data.skills || []).map((g) => `
    <div><strong>${escapeHtml(g.category)}:</strong> ${escapeHtml((g.items || []).join(', '))}</div>
  `).join('');

  const eduHtml = (data.education || []).map((ed) => `
    <div class="entry-head">
      <span><strong>${escapeHtml(ed.degree)}</strong>${ed.field ? `, ${escapeHtml(ed.field)}` : ''} — ${escapeHtml(ed.institution)}</span>
      <span class="dates">${escapeHtml(ed.startDate)} – ${escapeHtml(ed.endDate)}</span>
    </div>
  `).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(p.fullName || 'Resume')} — Resume</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 28px; background: #f8fafc; color: #0f172a; font-family: Inter, system-ui, -apple-system, sans-serif; line-height: 1.48; }
    .sheet { max-width: 820px; margin: 0 auto; background: #ffffff; padding: 40px 46px; border: 1px solid #cbd5e1; border-radius: 6px; }
    header { border-bottom: 2px solid ${accent}; padding-bottom: 12px; margin-bottom: 18px; }
    h1 { margin: 0; font-size: 26px; }
    .headline { color: ${accent}; font-weight: 700; margin: 3px 0 6px; font-size: 15px; }
    .contact { color: #475569; font-size: 13px; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: ${accent}; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 18px 0 8px; }
    .entry { margin-bottom: 10px; }
    .entry-head { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .dates { color: #475569; font-size: 13px; font-weight: 600; }
    p { margin: 4px 0; font-size: 14px; }
    ul { margin: 4px 0 0; padding-left: 18px; font-size: 14px; }
    @media print { body { padding: 0; background: #fff; } .sheet { border: none; padding: 0; } }
  </style>
</head>
<body>
  <article class="sheet">
    <header>
      <h1>${escapeHtml(p.fullName || 'Resume')}</h1>
      ${p.headline ? `<div class="headline">${escapeHtml(p.headline)}</div>` : ''}
      ${contact ? `<div class="contact">${contact}</div>` : ''}
    </header>
    ${data.summary ? `<section><h2>Summary</h2><p>${escapeHtml(data.summary)}</p></section>` : ''}
    ${expHtml ? `<section><h2>Experience</h2>${expHtml}</section>` : ''}
    ${projHtml ? `<section><h2>Projects</h2>${projHtml}</section>` : ''}
    ${skillsHtml ? `<section><h2>Skills</h2>${skillsHtml}</section>` : ''}
    ${eduHtml ? `<section><h2>Education</h2>${eduHtml}</section>` : ''}
  </article>
</body>
</html>`;
}

export function createExportRouter(db) {
  const router = Router();

  router.get('/:id/html', (req, res) => {
    const row = db.prepare('SELECT * FROM profiles WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!row) return res.status(404).json({ error: 'Profile not found' });
    const profile = serializeProfileRow(row);
    const html = renderStandalonePortfolioHtml(profile);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${profile.slug || 'portfolio'}.html"`);
    res.send(html);
  });

  router.get('/:id/resume-html', (req, res) => {
    const row = db.prepare('SELECT * FROM profiles WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!row) return res.status(404).json({ error: 'Profile not found' });
    const profile = serializeProfileRow(row);
    const html = renderStandaloneResumeHtml(profile);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${profile.slug || 'resume'}.html"`);
    res.send(html);
  });

  router.get('/:id/markdown', (req, res) => {
    const row = db.prepare('SELECT * FROM profiles WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!row) return res.status(404).json({ error: 'Profile not found' });
    const profile = serializeProfileRow(row);
    const md = renderResumeMarkdown(profile);
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${profile.slug || 'resume'}.md"`);
    res.send(md);
  });

  return router;
}
