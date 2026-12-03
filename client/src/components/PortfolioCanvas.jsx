import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Github, Mail, MapPin, Send, X, ArrowUpRight } from 'lucide-react';
import { safeHref } from '../data/defaults.js';
import { attachLightDismissFallback } from '../utils/ariaSync.js';

export default function PortfolioCanvas({
  profile,
  isPublic = false,
  onSubmitContact
}) {
  const { data, settings } = profile;
  const p = data.personal || {};
  const port = data.portfolio || {};
  const show = port.showSections || {};
  const [selectedProject, setSelectedProject] = useState(null);
  const projectDialogRef = useRef(null);

  const [contactForm, setContactForm] = useState({
    senderName: '',
    senderEmail: '',
    subject: '',
    message: ''
  });
  const [contactState, setContactState] = useState({ sending: false, sent: false, error: '' });

  useEffect(() => {
    const dialog = projectDialogRef.current;
    if (!dialog) return;
    if (selectedProject && !dialog.open) {
      dialog.showModal();
    } else if (!selectedProject && dialog.open) {
      dialog.close();
    }
  }, [selectedProject]);

  useEffect(() => {
    const dialog = projectDialogRef.current;
    if (!dialog) return;
    const cleanup = attachLightDismissFallback(dialog);
    const onClose = () => setSelectedProject(null);
    dialog.addEventListener('close', onClose);
    return () => {
      cleanup();
      dialog.removeEventListener('close', onClose);
    };
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!onSubmitContact) return;
    setContactState({ sending: true, sent: false, error: '' });
    try {
      await onSubmitContact(contactForm);
      setContactState({ sending: false, sent: true, error: '' });
      setContactForm({ senderName: '', senderEmail: '', subject: '', message: '' });
    } catch (err) {
      setContactState({ sending: false, sent: false, error: err.message });
    }
  };

  const githubHref = safeHref(p.github);
  const linkedinHref = safeHref(p.linkedin);
  const websiteHref = safeHref(p.website);
  const isCentered = settings.portfolioLayout === 'centered';
  const isSpotlight = settings.portfolioLayout === 'spotlight';

  return (
    <div
      className={`portfolio-canvas ${isPublic ? 'portfolio-canvas--public' : ''}`}
      data-bg={settings.portfolioBackground}
      data-layout={settings.portfolioLayout}
      style={{ '--portfolio-accent': settings.accentColor }}
    >
      <div className="portfolio-bg-orb" aria-hidden="true" />

      <div className="portfolio-inner">
        <div className="portfolio-topbar">
          <div className="portfolio-brand">{p.fullName || 'Portfolio'}</div>
          <nav className="portfolio-nav" aria-label="Portfolio sections">
            <a href="#pf-about">About</a>
            <a href="#pf-projects">Projects</a>
            <a href="#pf-experience">Experience</a>
            <a href="#pf-skills">Skills</a>
            <a href="#pf-contact">Contact</a>
          </nav>
        </div>

        {show.hero !== false && (
          <section className={isCentered ? 'pf-hero--centered' : isSpotlight ? 'pf-hero--spotlight' : ''}>
            <div>
              {p.availability ? (
                <span className="pf-pill">
                  <span className="pf-dot" aria-hidden="true" />
                  {p.availability}
                </span>
              ) : null}
              <h2 className="pf-hero-title">
                {p.fullName}
                {p.headline ? <span style={{ display: 'block', color: 'var(--pf-accent)', fontSize: '0.62em', marginTop: '0.25rem' }}>{p.headline}</span> : null}
              </h2>
              <p className="pf-hero-sub">{port.heroTagline || data.summary}</p>
              <div className="pf-cta-row">
                <a className="pf-btn pf-btn--primary" href="#pf-contact">
                  <Mail size={15} aria-hidden="true" />
                  {port.ctaLabel || 'Get in touch'}
                </a>
                {githubHref ? (
                  <a className="pf-btn" href={githubHref} target="_blank" rel="noopener noreferrer">
                    <Github size={15} aria-hidden="true" /> GitHub
                  </a>
                ) : null}
                {linkedinHref ? (
                  <a className="pf-btn" href={linkedinHref} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={15} aria-hidden="true" /> LinkedIn
                  </a>
                ) : null}
                {websiteHref ? (
                  <a className="pf-btn" href={websiteHref} target="_blank" rel="noopener noreferrer">
                    <ArrowUpRight size={15} aria-hidden="true" /> Website
                  </a>
                ) : null}
              </div>
            </div>

            {isSpotlight && (
              <div className="pf-card">
                <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--pf-accent)', fontWeight: 700, marginBottom: '0.5rem' }}>
                  Current Focus
                </div>
                <p style={{ margin: '0 0 0.85rem', fontSize: '0.94rem' }}>
                  {data.summary}
                </p>
                {p.location ? (
                  <div className="pf-muted" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem' }}>
                    <MapPin size={14} aria-hidden="true" /> {p.location}
                  </div>
                ) : null}
              </div>
            )}
          </section>
        )}

        {show.stats !== false && port.stats?.length > 0 && (
          <div className="pf-stats-grid">
            {port.stats.map((st, idx) => (
              <div key={idx} className="pf-card">
                <div className="pf-stat-val">{st.value}</div>
                <div className="pf-stat-label">{st.label}</div>
              </div>
            ))}
          </div>
        )}

        {show.about !== false && (port.aboutNarrative || data.summary) && (
          <section id="pf-about" className="pf-section">
            <h3 className="pf-section-heading">About</h3>
            <div className="pf-card">
              <p style={{ margin: 0 }}>{port.aboutNarrative || data.summary}</p>
            </div>
          </section>
        )}

        {show.projects !== false && data.projects?.length > 0 && (
          <section id="pf-projects" className="pf-section">
            <h3 className="pf-section-heading">Featured Projects</h3>
            <div className="pf-grid">
              {data.projects.map((proj) => {
                const live = safeHref(proj.liveUrl);
                const repo = safeHref(proj.repoUrl);
                return (
                  <article key={proj.id} className="pf-card pf-project-card">
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{proj.name}</h4>
                        {proj.role ? <span className="pf-tag">{proj.role}</span> : null}
                      </div>
                      {proj.tagline ? (
                        <p style={{ margin: '0.35rem 0 0.55rem', color: 'var(--pf-accent)', fontWeight: 600, fontSize: '0.9rem' }}>
                          {proj.tagline}
                        </p>
                      ) : null}
                      <p className="pf-muted" style={{ margin: 0, fontSize: '0.9rem' }}>{proj.description}</p>
                    </div>

                    <div>
                      <div className="pf-tags" style={{ marginBottom: '0.8rem' }}>
                        {(proj.techStack || []).map((t, i) => (
                          <span key={i} className="pf-tag">{t}</span>
                        ))}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <button type="button" className="pf-btn" style={{ minHeight: 34, padding: '0.35rem 0.75rem', fontSize: '0.82rem' }} onClick={() => setSelectedProject(proj)}>
                          Case Study
                        </button>
                        {live ? (
                          <a className="pf-btn" style={{ minHeight: 34, padding: '0.35rem 0.75rem', fontSize: '0.82rem' }} href={live} target="_blank" rel="noopener noreferrer">
                            Live <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        ) : null}
                        {repo ? (
                          <a className="pf-btn" style={{ minHeight: 34, padding: '0.35rem 0.75rem', fontSize: '0.82rem' }} href={repo} target="_blank" rel="noopener noreferrer">
                            Code
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {show.experience !== false && data.experience?.length > 0 && (
          <section id="pf-experience" className="pf-section">
            <h3 className="pf-section-heading">Experience</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {data.experience.map((exp) => (
                <article key={exp.id} className="pf-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'baseline' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1.05rem' }}>{exp.role}</h4>
                      <div className="pf-muted" style={{ fontSize: '0.9rem' }}>
                        {exp.company}{exp.location ? ` · ${exp.location}` : ''}
                      </div>
                    </div>
                    <span className="pf-tag">{exp.startDate} — {exp.current ? 'Present' : exp.endDate}</span>
                  </div>
                  {exp.bullets?.length > 0 ? (
                    <ul style={{ margin: '0.65rem 0 0', paddingLeft: '1.15rem' }}>
                      {exp.bullets.filter(Boolean).map((b, idx) => (
                        <li key={idx} style={{ marginBottom: '0.25rem', fontSize: '0.92rem' }}>{b}</li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        )}

        {show.skills !== false && data.skills?.length > 0 && (
          <section id="pf-skills" className="pf-section">
            <h3 className="pf-section-heading">Skills &amp; Capabilities</h3>
            <div className="pf-grid">
              {data.skills.map((grp) => (
                <div key={grp.id} className="pf-card">
                  <h4 style={{ margin: '0 0 0.65rem', fontSize: '0.98rem' }}>{grp.category}</h4>
                  <div className="pf-tags">
                    {(grp.items || []).map((item, i) => (
                      <span key={i} className="pf-tag">{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {show.testimonials !== false && port.testimonials?.length > 0 && (
          <section className="pf-section">
            <h3 className="pf-section-heading">Endorsements</h3>
            <div className="pf-grid">
              {port.testimonials.map((t) => (
                <blockquote key={t.id} className="pf-card" style={{ margin: 0 }}>
                  <p style={{ margin: '0 0 0.75rem', fontStyle: 'italic' }}>“{t.quote}”</p>
                  <footer style={{ fontSize: '0.86rem' }}>
                    <strong>{t.author}</strong>
                    {t.role ? <span className="pf-muted"> — {t.role}</span> : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {show.contact !== false && (
          <section id="pf-contact" className="pf-section">
            <h3 className="pf-section-heading">Get In Touch</h3>
            <div className="pf-card">
              {isPublic && onSubmitContact ? (
                <form onSubmit={handleContactSubmit}>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="pub-c-name" style={{ color: 'var(--pf-text)' }}>Your Name</label>
                      <input
                        id="pub-c-name"
                        className="pf-form-control"
                        type="text"
                        required
                        autoComplete="name"
                        value={contactForm.senderName}
                        onChange={(e) => setContactForm({ ...contactForm, senderName: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="pub-c-email" style={{ color: 'var(--pf-text)' }}>Your Email</label>
                      <input
                        id="pub-c-email"
                        className="pf-form-control"
                        type="email"
                        required
                        autoComplete="email"
                        value={contactForm.senderEmail}
                        onChange={(e) => setContactForm({ ...contactForm, senderEmail: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="pub-c-subj" style={{ color: 'var(--pf-text)' }}>Subject</label>
                    <input
                      id="pub-c-subj"
                      className="pf-form-control"
                      type="text"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      placeholder="Role / Collaboration inquiry"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="pub-c-msg" style={{ color: 'var(--pf-text)' }}>Message</label>
                    <textarea
                      id="pub-c-msg"
                      className="pf-form-control"
                      rows={4}
                      required
                      minLength={5}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    />
                  </div>
                  {contactState.error ? (
                    <p role="alert" style={{ color: '#fda4af', fontWeight: 600 }}>{contactState.error}</p>
                  ) : null}
                  {contactState.sent ? (
                    <p role="status" style={{ color: '#86efac', fontWeight: 600 }}>Message delivered! Thank you for reaching out.</p>
                  ) : null}
                  <button type="submit" className="pf-btn pf-btn--primary" disabled={contactState.sending}>
                    <Send size={15} aria-hidden="true" />
                    {contactState.sending ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                  <div>
                    <p style={{ margin: '0 0 0.25rem', fontWeight: 700 }}>Interested in working together?</p>
                    <p className="pf-muted" style={{ margin: 0, fontSize: '0.9rem' }}>
                      {p.email || 'Add your email in Personal settings'} · Live visitor contact form is active on your published `/p/{profile.slug}` page.
                    </p>
                  </div>
                  {p.email ? (
                    <a className="pf-btn pf-btn--primary" href={`mailto:${p.email}`}>
                      <Mail size={15} aria-hidden="true" /> Email Directly
                    </a>
                  ) : null}
                </div>
              )}
            </div>
          </section>
        )}

        <footer className="pf-footer">
          <span>{p.fullName}{p.location ? ` · ${p.location}` : ''}</span>
          <span>Powered by FolioForge AI · Jagan T Jiju</span>
        </footer>
      </div>

      <dialog ref={projectDialogRef} closedby="any" aria-labelledby="proj-modal-title">
        {selectedProject && (
          <div className="dialog-shell">
            <div className="dialog-header">
              <h2 id="proj-modal-title">{selectedProject.name}</h2>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => projectDialogRef.current?.close()}>
                <X size={15} aria-hidden="true" /> Close
              </button>
            </div>
            <div className="dialog-body">
              {selectedProject.tagline ? (
                <p style={{ marginTop: 0, fontWeight: 700, color: 'var(--brand)' }}>{selectedProject.tagline}</p>
              ) : null}
              <p>{selectedProject.description}</p>
              {selectedProject.impact ? (
                <div className="editor-card" style={{ marginBottom: '0.85rem' }}>
                  <strong>Measured Impact</strong>
                  <p style={{ margin: 0 }}>{selectedProject.impact}</p>
                </div>
              ) : null}
              <div className="chip-list">
                {(selectedProject.techStack || []).map((t, i) => (
                  <span key={i} className="chip">{t}</span>
                ))}
              </div>
            </div>
            <div className="dialog-footer">
              {safeHref(selectedProject.liveUrl) ? (
                <a className="btn btn-primary" href={safeHref(selectedProject.liveUrl)} target="_blank" rel="noopener noreferrer">
                  Live Demo <ExternalLink size={14} aria-hidden="true" />
                </a>
              ) : null}
              {safeHref(selectedProject.repoUrl) ? (
                <a className="btn" href={safeHref(selectedProject.repoUrl)} target="_blank" rel="noopener noreferrer">
                  Source Code <Github size={14} aria-hidden="true" />
                </a>
              ) : null}
              <button type="button" className="btn" onClick={() => projectDialogRef.current?.close()}>
                Done
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
