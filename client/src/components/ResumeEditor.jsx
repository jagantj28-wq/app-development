import { useState } from 'react';
import {
  Plus,
  Trash2,
  Wand2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff
} from 'lucide-react';
import {
  createId,
  RESUME_TEMPLATES,
  PORTFOLIO_BACKGROUNDS,
  PORTFOLIO_LAYOUTS,
  FONT_PAIRS,
  SECTION_LABELS
} from '../data/defaults.js';

const EDITOR_TABS = [
  { id: 'personal', label: 'Personal' },
  { id: 'summary', label: 'Story & Bio' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'extras', label: 'More' },
  { id: 'design', label: 'Design & BG' }
];

export default function ResumeEditor({
  profile,
  onChangeProfile,
  onEnhanceBullet,
  enhancingKey
}) {
  const [tab, setTab] = useState('personal');
  const { data, settings } = profile;

  const updateData = (updater) => {
    const nextData = typeof updater === 'function' ? updater(data) : { ...data, ...updater };
    onChangeProfile({ ...profile, data: nextData });
  };

  const updatePersonal = (key, value) => {
    updateData({ ...data, personal: { ...data.personal, [key]: value } });
  };

  const updatePortfolio = (key, value) => {
    updateData({ ...data, portfolio: { ...data.portfolio, [key]: value } });
  };

  const updateSettings = (key, value) => {
    onChangeProfile({ ...profile, settings: { ...settings, [key]: value } });
  };

  const moveSection = (index, direction) => {
    const next = [...(data.sectionOrder || [])];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    updateData({ ...data, sectionOrder: next });
  };

  const toggleSectionVisibility = (key) => {
    const hidden = new Set(data.hiddenSections || []);
    if (hidden.has(key)) hidden.delete(key);
    else hidden.add(key);
    updateData({ ...data, hiddenSections: [...hidden] });
  };

  return (
    <aside className="glass-panel editor-pane" aria-label="Resume and portfolio editor">
      <div className="editor-tabs" role="tablist" aria-label="Editor sections">
        {EDITOR_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            className="editor-tab-btn"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'personal' && (
        <div className="editor-card">
          <div className="editor-card-header">
            <h3>Identity &amp; Public URL</h3>
          </div>
          <div className="field">
            <label htmlFor="prof-title">Workspace Title</label>
            <input
              id="prof-title"
              type="text"
              value={profile.title}
              onChange={(e) => onChangeProfile({ ...profile, title: e.target.value })}
            />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="prof-slug">Public Portfolio Slug (/p/...)</label>
              <input
                id="prof-slug"
                type="text"
                autocorrect="off"
                autocapitalize="none"
                spellCheck={false}
                value={profile.slug}
                onChange={(e) => onChangeProfile({ ...profile, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
              />
            </div>
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={profile.published}
                  onChange={(e) => onChangeProfile({ ...profile, published: e.target.checked })}
                />
                Published publicly
              </label>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="p-name">Full Name</label>
              <input
                id="p-name"
                type="text"
                autoComplete="name"
                required
                value={data.personal.fullName}
                onChange={(e) => updatePersonal('fullName', e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="p-headline">Role / Headline</label>
              <input
                id="p-headline"
                type="text"
                value={data.personal.headline}
                onChange={(e) => updatePersonal('headline', e.target.value)}
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="p-email">Email</label>
              <input
                id="p-email"
                type="email"
                autoComplete="email"
                autocorrect="off"
                autocapitalize="none"
                spellCheck={false}
                data-error="p-email-err"
                value={data.personal.email}
                onChange={(e) => updatePersonal('email', e.target.value)}
              />
              <div id="p-email-err" className="error-msg">
                <span role="img" aria-label="Error">❌</span> Enter a valid email like you@example.com.
              </div>
            </div>
            <div className="field">
              <label htmlFor="p-phone">Phone</label>
              <input
                id="p-phone"
                type="tel"
                autoComplete="tel"
                value={data.personal.phone}
                onChange={(e) => updatePersonal('phone', e.target.value)}
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="p-location">Location</label>
              <input
                id="p-location"
                type="text"
                value={data.personal.location}
                onChange={(e) => updatePersonal('location', e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="p-avail">Availability Badge</label>
              <input
                id="p-avail"
                type="text"
                value={data.personal.availability}
                onChange={(e) => updatePersonal('availability', e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="p-website">Personal Website</label>
            <input
              id="p-website"
              type="url"
              autocorrect="off"
              autocapitalize="none"
              spellCheck={false}
              value={data.personal.website}
              onChange={(e) => updatePersonal('website', e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="p-github">GitHub URL</label>
              <input
                id="p-github"
                type="url"
                autocorrect="off"
                autocapitalize="none"
                spellCheck={false}
                value={data.personal.github}
                onChange={(e) => updatePersonal('github', e.target.value)}
                placeholder="https://github.com/..."
              />
            </div>
            <div className="field">
              <label htmlFor="p-linkedin">LinkedIn URL</label>
              <input
                id="p-linkedin"
                type="url"
                autocorrect="off"
                autocapitalize="none"
                spellCheck={false}
                value={data.personal.linkedin}
                onChange={(e) => updatePersonal('linkedin', e.target.value)}
                placeholder="https://linkedin.com/in/..."
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'summary' && (
        <>
          <div className="editor-card">
            <div className="editor-card-header">
              <h3>Resume Summary</h3>
            </div>
            <div className="field">
              <label htmlFor="res-summary">Professional Summary</label>
              <textarea
                id="res-summary"
                rows={4}
                value={data.summary}
                onChange={(e) => updateData({ ...data, summary: e.target.value })}
              />
            </div>
          </div>

          <div className="editor-card">
            <div className="editor-card-header">
              <h3>Portfolio Hero &amp; Narrative</h3>
            </div>
            <div className="field">
              <label htmlFor="pf-tagline">Hero Tagline</label>
              <textarea
                id="pf-tagline"
                rows={2}
                value={data.portfolio.heroTagline}
                onChange={(e) => updatePortfolio('heroTagline', e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="pf-about">About Narrative</label>
              <textarea
                id="pf-about"
                rows={4}
                value={data.portfolio.aboutNarrative}
                onChange={(e) => updatePortfolio('aboutNarrative', e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="pf-cta">Primary Button Label</label>
              <input
                id="pf-cta"
                type="text"
                value={data.portfolio.ctaLabel}
                onChange={(e) => updatePortfolio('ctaLabel', e.target.value)}
              />
            </div>
          </div>

          <div className="editor-card">
            <div className="editor-card-header">
              <h3>Portfolio Highlight Stats</h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => updatePortfolio('stats', [...(data.portfolio.stats || []), { label: 'Metric', value: '100%' }])}
              >
                <Plus size={14} aria-hidden="true" /> Add Stat
              </button>
            </div>
            {(data.portfolio.stats || []).map((st, idx) => (
              <div key={idx} className="field-row" style={{ alignItems: 'end' }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label htmlFor={`stat-val-${idx}`}>Value</label>
                  <input
                    id={`stat-val-${idx}`}
                    type="text"
                    value={st.value}
                    onChange={(e) => {
                      const next = [...data.portfolio.stats];
                      next[idx] = { ...next[idx], value: e.target.value };
                      updatePortfolio('stats', next);
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'end' }}>
                  <div className="field" style={{ marginBottom: 0, flex: 1 }}>
                    <label htmlFor={`stat-lbl-${idx}`}>Label</label>
                    <input
                      id={`stat-lbl-${idx}`}
                      type="text"
                      value={st.label}
                      onChange={(e) => {
                        const next = [...data.portfolio.stats];
                        next[idx] = { ...next[idx], label: e.target.value };
                        updatePortfolio('stats', next);
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    aria-label={`Remove stat ${st.label}`}
                    onClick={() => updatePortfolio('stats', data.portfolio.stats.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="editor-card">
            <div className="editor-card-header">
              <h3>Testimonials</h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => updatePortfolio('testimonials', [
                  ...(data.portfolio.testimonials || []),
                  { id: createId('test'), quote: '', author: '', role: '' }
                ])}
              >
                <Plus size={14} aria-hidden="true" /> Add Quote
              </button>
            </div>
            {(data.portfolio.testimonials || []).map((t, idx) => (
              <div key={t.id} style={{ borderTop: idx ? '1px solid var(--border-color)' : 'none', paddingTop: idx ? '0.75rem' : 0 }}>
                <div className="field">
                  <label htmlFor={`test-q-${t.id}`}>Quote</label>
                  <textarea
                    id={`test-q-${t.id}`}
                    rows={2}
                    value={t.quote}
                    onChange={(e) => {
                      const next = [...data.portfolio.testimonials];
                      next[idx] = { ...next[idx], quote: e.target.value };
                      updatePortfolio('testimonials', next);
                    }}
                  />
                </div>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor={`test-a-${t.id}`}>Author</label>
                    <input
                      id={`test-a-${t.id}`}
                      type="text"
                      value={t.author}
                      onChange={(e) => {
                        const next = [...data.portfolio.testimonials];
                        next[idx] = { ...next[idx], author: e.target.value };
                        updatePortfolio('testimonials', next);
                      }}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`test-r-${t.id}`}>Title / Company</label>
                    <input
                      id={`test-r-${t.id}`}
                      type="text"
                      value={t.role}
                      onChange={(e) => {
                        const next = [...data.portfolio.testimonials];
                        next[idx] = { ...next[idx], role: e.target.value };
                        updatePortfolio('testimonials', next);
                      }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => updatePortfolio('testimonials', data.portfolio.testimonials.filter((_, i) => i !== idx))}
                >
                  <Trash2 size={14} aria-hidden="true" /> Remove Testimonial
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'experience' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              updateData({
                ...data,
                experience: [
                  {
                    id: createId('exp'),
                    role: 'Software Engineer',
                    company: 'Company Name',
                    location: 'Remote',
                    startDate: '2024-01',
                    endDate: 'Present',
                    current: true,
                    bullets: ['Delivered key product milestone with measurable reliability improvements.']
                  },
                  ...data.experience
                ]
              })
            }
          >
            <Plus size={15} aria-hidden="true" /> Add Experience
          </button>

          {data.experience.map((exp, expIdx) => (
            <div key={exp.id} className="editor-card">
              <div className="editor-card-header">
                <h3>{exp.role || 'Role'} @ {exp.company || 'Company'}</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  aria-label={`Delete experience at ${exp.company}`}
                  onClick={() => updateData({ ...data, experience: data.experience.filter((_, i) => i !== expIdx) })}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor={`exp-role-${exp.id}`}>Role</label>
                  <input
                    id={`exp-role-${exp.id}`}
                    type="text"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[expIdx] = { ...next[expIdx], role: e.target.value };
                      updateData({ ...data, experience: next });
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor={`exp-comp-${exp.id}`}>Company</label>
                  <input
                    id={`exp-comp-${exp.id}`}
                    type="text"
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[expIdx] = { ...next[expIdx], company: e.target.value };
                      updateData({ ...data, experience: next });
                    }}
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor={`exp-loc-${exp.id}`}>Location</label>
                  <input
                    id={`exp-loc-${exp.id}`}
                    type="text"
                    value={exp.location}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[expIdx] = { ...next[expIdx], location: e.target.value };
                      updateData({ ...data, experience: next });
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor={`exp-start-${exp.id}`}>Start Date</label>
                  <input
                    id={`exp-start-${exp.id}`}
                    type="text"
                    value={exp.startDate}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[expIdx] = { ...next[expIdx], startDate: e.target.value };
                      updateData({ ...data, experience: next });
                    }}
                    placeholder="2023-01"
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor={`exp-end-${exp.id}`}>End Date</label>
                  <input
                    id={`exp-end-${exp.id}`}
                    type="text"
                    disabled={exp.current}
                    value={exp.current ? 'Present' : exp.endDate}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[expIdx] = { ...next[expIdx], endDate: e.target.value };
                      updateData({ ...data, experience: next });
                    }}
                  />
                </div>
                <div className="field" style={{ justifyContent: 'flex-end' }}>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={exp.current}
                      onChange={(e) => {
                        const next = [...data.experience];
                        next[expIdx] = { ...next[expIdx], current: e.target.checked };
                        updateData({ ...data, experience: next });
                      }}
                    />
                    Currently working here
                  </label>
                </div>
              </div>

              <div>
                <div className="editor-card-header" style={{ marginBottom: '0.45rem' }}>
                  <h4>Impact Bullets (AI Rewrite Ready)</h4>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      const next = [...data.experience];
                      next[expIdx] = { ...next[expIdx], bullets: [...(next[expIdx].bullets || []), ''] };
                      updateData({ ...data, experience: next });
                    }}
                  >
                    <Plus size={14} aria-hidden="true" /> Bullet
                  </button>
                </div>

                {(exp.bullets || []).map((bullet, bIdx) => {
                  const key = `${exp.id}-${bIdx}`;
                  return (
                    <div key={key} style={{ marginBottom: '0.6rem' }}>
                      <label htmlFor={`b-${key}`} className="visually-hidden">Achievement bullet {bIdx + 1}</label>
                      <textarea
                        id={`b-${key}`}
                        rows={2}
                        style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'var(--surface-2)', color: 'var(--text-primary)', font: 'inherit', fontSize: '0.86rem' }}
                        value={bullet}
                        onChange={(e) => {
                          const next = [...data.experience];
                          const bullets = [...next[expIdx].bullets];
                          bullets[bIdx] = e.target.value;
                          next[expIdx] = { ...next[expIdx], bullets };
                          updateData({ ...data, experience: next });
                        }}
                      />
                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-ai"
                          disabled={enhancingKey === key || !bullet.trim()}
                          onClick={() => onEnhanceBullet(expIdx, bIdx, bullet, exp.role, key)}
                        >
                          <Wand2 size={13} aria-hidden="true" />
                          {enhancingKey === key ? 'Rewriting...' : 'AI Quantify'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          aria-label={`Delete bullet ${bIdx + 1}`}
                          onClick={() => {
                            const next = [...data.experience];
                            next[expIdx] = {
                              ...next[expIdx],
                              bullets: next[expIdx].bullets.filter((_, i) => i !== bIdx)
                            };
                            updateData({ ...data, experience: next });
                          }}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'projects' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              updateData({
                ...data,
                projects: [
                  {
                    id: createId('proj'),
                    name: 'New Project',
                    role: 'Creator',
                    tagline: 'Concise value proposition',
                    description: 'What problem it solves and how you engineered it.',
                    techStack: ['React', 'Node.js'],
                    liveUrl: '',
                    repoUrl: '',
                    impact: '',
                    featured: true
                  },
                  ...data.projects
                ]
              })
            }
          >
            <Plus size={15} aria-hidden="true" /> Add Project
          </button>

          {data.projects.map((proj, pIdx) => (
            <div key={proj.id} className="editor-card">
              <div className="editor-card-header">
                <h3>{proj.name || 'Untitled Project'}</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  aria-label={`Delete project ${proj.name}`}
                  onClick={() => updateData({ ...data, projects: data.projects.filter((_, i) => i !== pIdx) })}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor={`proj-name-${proj.id}`}>Project Name</label>
                  <input
                    id={`proj-name-${proj.id}`}
                    type="text"
                    value={proj.name}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[pIdx] = { ...next[pIdx], name: e.target.value };
                      updateData({ ...data, projects: next });
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor={`proj-role-${proj.id}`}>Your Role</label>
                  <input
                    id={`proj-role-${proj.id}`}
                    type="text"
                    value={proj.role}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[pIdx] = { ...next[pIdx], role: e.target.value };
                      updateData({ ...data, projects: next });
                    }}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor={`proj-tag-${proj.id}`}>Tagline</label>
                <input
                  id={`proj-tag-${proj.id}`}
                  type="text"
                  value={proj.tagline}
                  onChange={(e) => {
                    const next = [...data.projects];
                    next[pIdx] = { ...next[pIdx], tagline: e.target.value };
                    updateData({ ...data, projects: next });
                  }}
                />
              </div>
              <div className="field">
                <label htmlFor={`proj-desc-${proj.id}`}>Description</label>
                <textarea
                  id={`proj-desc-${proj.id}`}
                  rows={3}
                  value={proj.description}
                  onChange={(e) => {
                    const next = [...data.projects];
                    next[pIdx] = { ...next[pIdx], description: e.target.value };
                    updateData({ ...data, projects: next });
                  }}
                />
              </div>
              <div className="field">
                <label htmlFor={`proj-stack-${proj.id}`}>Tech Stack (comma separated)</label>
                <input
                  id={`proj-stack-${proj.id}`}
                  type="text"
                  value={(proj.techStack || []).join(', ')}
                  onChange={(e) => {
                    const next = [...data.projects];
                    next[pIdx] = {
                      ...next[pIdx],
                      techStack: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                    };
                    updateData({ ...data, projects: next });
                  }}
                />
              </div>
              <div className="field">
                <label htmlFor={`proj-impact-${proj.id}`}>Measured Impact</label>
                <input
                  id={`proj-impact-${proj.id}`}
                  type="text"
                  value={proj.impact}
                  onChange={(e) => {
                    const next = [...data.projects];
                    next[pIdx] = { ...next[pIdx], impact: e.target.value };
                    updateData({ ...data, projects: next });
                  }}
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor={`proj-live-${proj.id}`}>Live URL</label>
                  <input
                    id={`proj-live-${proj.id}`}
                    type="url"
                    autocorrect="off"
                    autocapitalize="none"
                    spellCheck={false}
                    value={proj.liveUrl}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[pIdx] = { ...next[pIdx], liveUrl: e.target.value };
                      updateData({ ...data, projects: next });
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor={`proj-repo-${proj.id}`}>GitHub Repo URL</label>
                  <input
                    id={`proj-repo-${proj.id}`}
                    type="url"
                    autocorrect="off"
                    autocapitalize="none"
                    spellCheck={false}
                    value={proj.repoUrl}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[pIdx] = { ...next[pIdx], repoUrl: e.target.value };
                      updateData({ ...data, projects: next });
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'skills' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              updateData({
                ...data,
                skills: [...data.skills, { id: createId('skill'), category: 'New Category', items: ['Skill 1'] }]
              })
            }
          >
            <Plus size={15} aria-hidden="true" /> Add Skill Group
          </button>

          {data.skills.map((grp, idx) => (
            <div key={grp.id} className="editor-card">
              <div className="editor-card-header">
                <h3>{grp.category || 'Category'}</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  aria-label={`Delete skill category ${grp.category}`}
                  onClick={() => updateData({ ...data, skills: data.skills.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="field">
                <label htmlFor={`sk-cat-${grp.id}`}>Category Name</label>
                <input
                  id={`sk-cat-${grp.id}`}
                  type="text"
                  value={grp.category}
                  onChange={(e) => {
                    const next = [...data.skills];
                    next[idx] = { ...next[idx], category: e.target.value };
                    updateData({ ...data, skills: next });
                  }}
                />
              </div>
              <div className="field">
                <label htmlFor={`sk-items-${grp.id}`}>Skills (comma separated)</label>
                <textarea
                  id={`sk-items-${grp.id}`}
                  rows={2}
                  value={(grp.items || []).join(', ')}
                  onChange={(e) => {
                    const next = [...data.skills];
                    next[idx] = {
                      ...next[idx],
                      items: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                    };
                    updateData({ ...data, skills: next });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'education' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              updateData({
                ...data,
                education: [
                  ...data.education,
                  {
                    id: createId('edu'),
                    institution: 'University Name',
                    degree: 'B.S. in Computer Science',
                    field: '',
                    location: '',
                    startDate: '2020-08',
                    endDate: '2024-05',
                    gpa: '',
                    highlights: ''
                  }
                ]
              })
            }
          >
            <Plus size={15} aria-hidden="true" /> Add Education
          </button>

          {data.education.map((edu, idx) => (
            <div key={edu.id} className="editor-card">
              <div className="editor-card-header">
                <h3>{edu.institution || 'Institution'}</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  aria-label={`Delete education ${edu.institution}`}
                  onClick={() => updateData({ ...data, education: data.education.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="field">
                <label htmlFor={`edu-inst-${edu.id}`}>Institution</label>
                <input
                  id={`edu-inst-${edu.id}`}
                  type="text"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...data.education];
                    next[idx] = { ...next[idx], institution: e.target.value };
                    updateData({ ...data, education: next });
                  }}
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor={`edu-deg-${edu.id}`}>Degree</label>
                  <input
                    id={`edu-deg-${edu.id}`}
                    type="text"
                    value={edu.degree}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx] = { ...next[idx], degree: e.target.value };
                      updateData({ ...data, education: next });
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor={`edu-field-${edu.id}`}>Major / Field</label>
                  <input
                    id={`edu-field-${edu.id}`}
                    type="text"
                    value={edu.field}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx] = { ...next[idx], field: e.target.value };
                      updateData({ ...data, education: next });
                    }}
                  />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor={`edu-start-${edu.id}`}>Start</label>
                  <input
                    id={`edu-start-${edu.id}`}
                    type="text"
                    value={edu.startDate}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx] = { ...next[idx], startDate: e.target.value };
                      updateData({ ...data, education: next });
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor={`edu-end-${edu.id}`}>End</label>
                  <input
                    id={`edu-end-${edu.id}`}
                    type="text"
                    value={edu.endDate}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx] = { ...next[idx], endDate: e.target.value };
                      updateData({ ...data, education: next });
                    }}
                  />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor={`edu-gpa-${edu.id}`}>GPA / Grade</label>
                  <input
                    id={`edu-gpa-${edu.id}`}
                    type="text"
                    value={edu.gpa}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx] = { ...next[idx], gpa: e.target.value };
                      updateData({ ...data, education: next });
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor={`edu-hi-${edu.id}`}>Honors / Coursework</label>
                  <input
                    id={`edu-hi-${edu.id}`}
                    type="text"
                    value={edu.highlights}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx] = { ...next[idx], highlights: e.target.value };
                      updateData({ ...data, education: next });
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'extras' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="editor-card">
            <div className="editor-card-header">
              <h3>Certifications</h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => updateData({ ...data, certifications: [...data.certifications, { id: createId('cert'), name: '', issuer: '', date: '', credentialUrl: '' }] })}
              >
                <Plus size={14} aria-hidden="true" /> Add
              </button>
            </div>
            {data.certifications.map((c, idx) => (
              <div key={c.id} className="field-row">
                <div className="field">
                  <label htmlFor={`cert-n-${c.id}`}>Name</label>
                  <input
                    id={`cert-n-${c.id}`}
                    type="text"
                    value={c.name}
                    onChange={(e) => {
                      const next = [...data.certifications];
                      next[idx] = { ...next[idx], name: e.target.value };
                      updateData({ ...data, certifications: next });
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'end' }}>
                  <div className="field" style={{ flex: 1 }}>
                    <label htmlFor={`cert-i-${c.id}`}>Issuer &amp; Year</label>
                    <input
                      id={`cert-i-${c.id}`}
                      type="text"
                      value={c.issuer}
                      onChange={(e) => {
                        const next = [...data.certifications];
                        next[idx] = { ...next[idx], issuer: e.target.value };
                        updateData({ ...data, certifications: next });
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    style={{ marginBottom: '0.75rem' }}
                    aria-label="Remove certification"
                    onClick={() => updateData({ ...data, certifications: data.certifications.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {['awards', 'publications', 'volunteer'].map((listKey) => (
            <div key={listKey} className="editor-card">
              <div className="editor-card-header">
                <h3>{SECTION_LABELS[listKey]}</h3>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => updateData({
                    ...data,
                    [listKey]: [...(data[listKey] || []), { id: createId(listKey), title: '', subtitle: '', date: '', description: '' }]
                  })}
                >
                  <Plus size={14} aria-hidden="true" /> Add
                </button>
              </div>
              {(data[listKey] || []).map((entry, idx) => (
                <div key={entry.id} style={{ borderTop: idx ? '1px solid var(--border-color)' : 'none', paddingTop: idx ? '0.6rem' : 0 }}>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor={`${listKey}-t-${entry.id}`}>Title</label>
                      <input
                        id={`${listKey}-t-${entry.id}`}
                        type="text"
                        value={entry.title}
                        onChange={(e) => {
                          const next = [...data[listKey]];
                          next[idx] = { ...next[idx], title: e.target.value };
                          updateData({ ...data, [listKey]: next });
                        }}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor={`${listKey}-s-${entry.id}`}>Organization / Venue</label>
                      <input
                        id={`${listKey}-s-${entry.id}`}
                        type="text"
                        value={entry.subtitle}
                        onChange={(e) => {
                          const next = [...data[listKey]];
                          next[idx] = { ...next[idx], subtitle: e.target.value };
                          updateData({ ...data, [listKey]: next });
                        }}
                      />
                    </div>
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor={`${listKey}-d-${entry.id}`}>Date</label>
                      <input
                        id={`${listKey}-d-${entry.id}`}
                        type="text"
                        value={entry.date}
                        onChange={(e) => {
                          const next = [...data[listKey]];
                          next[idx] = { ...next[idx], date: e.target.value };
                          updateData({ ...data, [listKey]: next });
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'end', justifyContent: 'flex-end', paddingBottom: '0.75rem' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => updateData({ ...data, [listKey]: data[listKey].filter((_, i) => i !== idx) })}
                      >
                        <Trash2 size={14} aria-hidden="true" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}

          <div className="editor-card">
            <div className="editor-card-header">
              <h3>Languages</h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => updateData({ ...data, languages: [...data.languages, { id: createId('lang'), language: '', proficiency: 'Conversational' }] })}
              >
                <Plus size={14} aria-hidden="true" /> Add
              </button>
            </div>
            {data.languages.map((lang, idx) => (
              <div key={lang.id} className="field-row">
                <div className="field">
                  <label htmlFor={`lang-n-${lang.id}`}>Language</label>
                  <input
                    id={`lang-n-${lang.id}`}
                    type="text"
                    value={lang.language}
                    onChange={(e) => {
                      const next = [...data.languages];
                      next[idx] = { ...next[idx], language: e.target.value };
                      updateData({ ...data, languages: next });
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'end' }}>
                  <div className="field" style={{ flex: 1 }}>
                    <label htmlFor={`lang-p-${lang.id}`}>Proficiency</label>
                    <input
                      id={`lang-p-${lang.id}`}
                      type="text"
                      value={lang.proficiency}
                      onChange={(e) => {
                        const next = [...data.languages];
                        next[idx] = { ...next[idx], proficiency: e.target.value };
                        updateData({ ...data, languages: next });
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    style={{ marginBottom: '0.75rem' }}
                    aria-label="Remove language"
                    onClick={() => updateData({ ...data, languages: data.languages.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'design' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="editor-card">
            <div className="editor-card-header">
              <h3>Portfolio Background Theme</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
              {PORTFOLIO_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  className="btn"
                  style={{
                    justifyContent: 'flex-start',
                    borderColor: settings.portfolioBackground === bg.id ? 'var(--brand)' : 'var(--border-color)',
                    background: settings.portfolioBackground === bg.id ? 'color-mix(in oklab, var(--brand) 12%, var(--surface-2))' : 'var(--surface-2)'
                  }}
                  onClick={() => updateSettings('portfolioBackground', bg.id)}
                >
                  <span style={{ width: 18, height: 18, borderRadius: 6, background: bg.swatch, flexShrink: 0, border: '1px solid rgba(128,128,128,0.4)' }} />
                  <span style={{ fontSize: '0.8rem', textAlign: 'left' }}>{bg.name}</span>
                </button>
              ))}
            </div>

            <div className="field-row" style={{ marginTop: '0.75rem' }}>
              <div className="field">
                <label htmlFor="pf-layout-sel">Portfolio Layout</label>
                <select
                  id="pf-layout-sel"
                  value={settings.portfolioLayout}
                  onChange={(e) => updateSettings('portfolioLayout', e.target.value)}
                >
                  {PORTFOLIO_LAYOUTS.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="accent-picker">Accent Color</label>
                <input
                  id="accent-picker"
                  type="color"
                  value={settings.accentColor}
                  onChange={(e) => updateSettings('accentColor', e.target.value)}
                  style={{ width: '100%', height: 44, padding: 3, borderRadius: 10, border: '1px solid var(--border-strong)', background: 'var(--surface-2)' }}
                />
              </div>
            </div>
          </div>

          <div className="editor-card">
            <div className="editor-card-header">
              <h3>Resume Template &amp; Typography</h3>
            </div>
            <div className="field">
              <label htmlFor="res-tpl-sel">Resume Template</label>
              <select
                id="res-tpl-sel"
                value={settings.resumeTemplate}
                onChange={(e) => updateSettings('resumeTemplate', e.target.value)}
              >
                {RESUME_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} — {t.desc}</option>
                ))}
              </select>
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="font-sel">Typography</label>
                <select
                  id="font-sel"
                  value={settings.fontPair}
                  onChange={(e) => updateSettings('fontPair', e.target.value)}
                >
                  {FONT_PAIRS.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="paper-sel">Paper Size</label>
                <select
                  id="paper-sel"
                  value={settings.paperSize}
                  onChange={(e) => updateSettings('paperSize', e.target.value)}
                >
                  <option value="A4">A4 (International)</option>
                  <option value="LETTER">US Letter</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="density-sel">Spacing Density</label>
              <select
                id="density-sel"
                value={settings.density}
                onChange={(e) => updateSettings('density', e.target.value)}
              >
                <option value="compact">Compact (Fits more on 1 page)</option>
                <option value="balanced">Balanced</option>
                <option value="spacious">Spacious</option>
              </select>
            </div>
          </div>

          <div className="editor-card">
            <div className="editor-card-header">
              <h3>Resume Section Order &amp; Visibility</h3>
            </div>
            {(data.sectionOrder || []).map((key, idx) => {
              const hidden = (data.hiddenSections || []).includes(key);
              return (
                <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', padding: '0.25rem 0' }}>
                  <span style={{ fontSize: '0.86rem', fontWeight: 600, opacity: hidden ? 0.5 : 1 }}>
                    {SECTION_LABELS[key] || key}
                  </span>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button type="button" className="btn btn-sm" onClick={() => moveSection(idx, -1)} disabled={idx === 0} aria-label={`Move ${key} up`}>
                      <ArrowUp size={13} aria-hidden="true" />
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => moveSection(idx, 1)} disabled={idx === data.sectionOrder.length - 1} aria-label={`Move ${key} down`}>
                      <ArrowDown size={13} aria-hidden="true" />
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => toggleSectionVisibility(key)} aria-label={hidden ? `Show ${key}` : `Hide ${key}`}>
                      {hidden ? <EyeOff size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
