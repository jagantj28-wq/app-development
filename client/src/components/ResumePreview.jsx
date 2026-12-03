import { useState } from 'react';
import { Printer, Download, ZoomIn, ZoomOut } from 'lucide-react';
import { safeHref } from '../data/defaults.js';

export default function ResumePreview({ profile }) {
  const [zoom, setZoom] = useState(0.86);
  const { data, settings } = profile;
  const p = data.personal || {};
  const hidden = new Set(data.hiddenSections || []);
  const order = data.sectionOrder || [
    'summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'awards', 'publications', 'volunteer', 'languages'
  ];

  const renderSection = (key) => {
    if (hidden.has(key)) return null;

    if (key === 'summary' && data.summary?.trim()) {
      return (
        <section key={key} className="resume-section">
          <h2 className="resume-section-title">Summary</h2>
          <p style={{ margin: 0 }}>{data.summary}</p>
        </section>
      );
    }

    if (key === 'experience' && data.experience?.length > 0) {
      return (
        <section key={key} className="resume-section">
          <h2 className="resume-section-title">Experience</h2>
          {data.experience.map((exp) => (
            <article key={exp.id} className="resume-entry">
              <div className="resume-entry-head">
                <div>
                  <span className="resume-entry-title">{exp.role}</span>
                  {exp.company ? <span className="resume-entry-sub"> · {exp.company}{exp.location ? `, ${exp.location}` : ''}</span> : null}
                </div>
                <span className="resume-dates">{exp.startDate} — {exp.current ? 'Present' : exp.endDate}</span>
              </div>
              {exp.bullets?.length > 0 ? (
                <ul className="resume-bullets">
                  {exp.bullets.filter(Boolean).map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              ) : null}
            </article>
          ))}
        </section>
      );
    }

    if (key === 'projects' && data.projects?.length > 0) {
      return (
        <section key={key} className="resume-section">
          <h2 className="resume-section-title">Projects</h2>
          {data.projects.map((proj) => (
            <article key={proj.id} className="resume-entry">
              <div className="resume-entry-head">
                <div>
                  <span className="resume-entry-title">{proj.name}</span>
                  {proj.tagline ? <span className="resume-entry-sub"> — {proj.tagline}</span> : null}
                </div>
                {proj.techStack?.length > 0 ? (
                  <span className="resume-dates">{proj.techStack.slice(0, 5).join(' · ')}</span>
                ) : null}
              </div>
              {proj.description ? <p style={{ margin: '0.18rem 0 0' }}>{proj.description}</p> : null}
              {proj.impact ? <p style={{ margin: '0.15rem 0 0', fontSize: '9pt' }}><strong>Impact:</strong> {proj.impact}</p> : null}
            </article>
          ))}
        </section>
      );
    }

    if (key === 'skills' && data.skills?.length > 0) {
      return (
        <section key={key} className="resume-section">
          <h2 className="resume-section-title">Skills</h2>
          <div className="resume-skills-list">
            {data.skills.map((grp) => (
              <div key={grp.id} className="resume-skill-row">
                <strong>{grp.category}:</strong> {(grp.items || []).join(', ')}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === 'education' && data.education?.length > 0) {
      return (
        <section key={key} className="resume-section">
          <h2 className="resume-section-title">Education</h2>
          {data.education.map((edu) => (
            <article key={edu.id} className="resume-entry">
              <div className="resume-entry-head">
                <div>
                  <span className="resume-entry-title">{edu.degree}{edu.field ? `, ${edu.field}` : ''}</span>
                  <span className="resume-entry-sub"> — {edu.institution}</span>
                </div>
                <span className="resume-dates">{edu.startDate} — {edu.endDate}</span>
              </div>
              {(edu.gpa || edu.highlights) ? (
                <div style={{ fontSize: '9pt', color: 'var(--paper-muted)' }}>
                  {edu.gpa ? `GPA: ${edu.gpa}` : ''}{edu.gpa && edu.highlights ? ' · ' : ''}{edu.highlights}
                </div>
              ) : null}
            </article>
          ))}
        </section>
      );
    }

    if (key === 'certifications' && data.certifications?.length > 0) {
      return (
        <section key={key} className="resume-section">
          <h2 className="resume-section-title">Certifications</h2>
          {data.certifications.map((c) => (
            <div key={c.id} className="resume-entry-head" style={{ marginBottom: '0.25rem' }}>
              <span><strong>{c.name}</strong>{c.issuer ? ` — ${c.issuer}` : ''}</span>
              <span className="resume-dates">{c.date}</span>
            </div>
          ))}
        </section>
      );
    }

    if ((key === 'awards' || key === 'publications' || key === 'volunteer') && data[key]?.length > 0) {
      const titles = { awards: 'Awards & Honors', publications: 'Publications & Talks', volunteer: 'Leadership & Volunteering' };
      return (
        <section key={key} className="resume-section">
          <h2 className="resume-section-title">{titles[key]}</h2>
          {data[key].map((item) => (
            <div key={item.id} className="resume-entry">
              <div className="resume-entry-head">
                <span><strong>{item.title}</strong>{item.subtitle ? ` — ${item.subtitle}` : ''}</span>
                <span className="resume-dates">{item.date}</span>
              </div>
              {item.description ? <p style={{ margin: '0.12rem 0 0', fontSize: '9pt' }}>{item.description}</p> : null}
            </div>
          ))}
        </section>
      );
    }

    if (key === 'languages' && data.languages?.length > 0) {
      return (
        <section key={key} className="resume-section">
          <h2 className="resume-section-title">Languages</h2>
          <div style={{ fontSize: '9.4pt' }}>
            {data.languages.map((l) => `${l.language} (${l.proficiency})`).join(' · ')}
          </div>
        </section>
      );
    }

    return null;
  };

  const isCreative = settings.resumeTemplate === 'creative-studio';
  const sidebarKeys = new Set(['skills', 'education', 'certifications', 'languages']);

  const contactItems = [
    p.email ? <span key="email">{p.email}</span> : null,
    p.phone ? <span key="phone">{p.phone}</span> : null,
    p.location ? <span key="loc">{p.location}</span> : null,
    safeHref(p.website) ? <a key="web" href={safeHref(p.website)} target="_blank" rel="noopener noreferrer">{p.website.replace(/^https?:\/\//, '')}</a> : null,
    safeHref(p.github) ? <a key="gh" href={safeHref(p.github)} target="_blank" rel="noopener noreferrer">GitHub</a> : null,
    safeHref(p.linkedin) ? <a key="li" href={safeHref(p.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn</a> : null
  ].filter(Boolean);

  return (
    <div>
      <div className="preview-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <strong style={{ fontSize: '0.92rem' }}>Live ATS Resume Preview</strong>
          <span className="chip">{settings.resumeTemplate}</span>
          <span className="chip">{settings.paperSize}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm" onClick={() => setZoom((z) => Math.max(0.55, +(z - 0.1).toFixed(2)))} aria-label="Zoom out">
            <ZoomOut size={14} aria-hidden="true" />
          </button>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, minWidth: 44, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
          <button type="button" className="btn btn-sm" onClick={() => setZoom((z) => Math.min(1.15, +(z + 0.1).toFixed(2)))} aria-label="Zoom in">
            <ZoomIn size={14} aria-hidden="true" />
          </button>
          <a className="btn btn-sm" href={`/api/export/${encodeURIComponent(profile.id)}/resume-html`} download>
            <Download size={14} aria-hidden="true" /> HTML
          </a>
          <a className="btn btn-sm" href={`/api/export/${encodeURIComponent(profile.id)}/markdown`} download>
            <Download size={14} aria-hidden="true" /> Markdown
          </a>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => window.print()}>
            <Printer size={14} aria-hidden="true" /> Export PDF / Print
          </button>
        </div>
      </div>

      <div className="resume-stage">
        <div className="resume-scale-wrap" style={{ transform: `scale(${zoom})` }}>
          <article
            className="resume-paper"
            data-template={settings.resumeTemplate}
            data-paper={settings.paperSize}
            data-density={settings.density}
            data-font={settings.fontPair}
            style={{ '--resume-accent': settings.accentColor }}
          >
            {isCreative ? (
              <div className="resume-creative-grid">
                <div className="resume-creative-sidebar">
                  <h2 className="resume-name" style={{ fontSize: '17pt' }}>{p.fullName}</h2>
                  <p className="resume-headline" style={{ fontSize: '10.2pt' }}>{p.headline}</p>
                  <div style={{ fontSize: '8.5pt', color: 'var(--paper-muted)', display: 'flex', flexDirection: 'column', gap: '0.2rem', marginBottom: '1rem' }}>
                    {contactItems}
                  </div>
                  {order.filter((k) => sidebarKeys.has(k)).map(renderSection)}
                </div>
                <div className="resume-creative-main">
                  {order.filter((k) => !sidebarKeys.has(k)).map(renderSection)}
                </div>
              </div>
            ) : (
              <>
                <header className="resume-header">
                  <h2 className="resume-name">{p.fullName}</h2>
                  {p.headline ? <p className="resume-headline">{p.headline}</p> : null}
                  <div className="resume-contact-line">{contactItems}</div>
                </header>
                {order.map(renderSection)}
              </>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
