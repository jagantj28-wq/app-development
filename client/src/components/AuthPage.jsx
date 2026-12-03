import { useState } from 'react';
import { Sparkles, FileText, Globe, Mail, ShieldCheck, ArrowRight, Sun, Moon } from 'lucide-react';
import { api } from '../utils/api.js';
import AmbientBackground from './AmbientBackground.jsx';

export default function AuthPage({ onAuthenticated, onToggleColorScheme, studioBg }) {
  const [mode, setMode] = useState('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = mode === 'signup'
        ? await api.signup({ fullName, email, password })
        : await api.login({ email, password });
      onAuthenticated(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await api.loginDemo();
      onAuthenticated(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <AmbientBackground studioBg={studioBg} />

      <header className="studio-header">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">F</div>
          <div>
            <span className="brand-title" style={{ display: 'block' }}>FolioForge AI</span>
            <span className="brand-subtitle">Executive Resume &amp; Portfolio Studio</span>
          </div>
        </div>

        <button type="button" className="btn" onClick={onToggleColorScheme}>
          <span className="theme-option-dark">
            <Moon size={15} aria-hidden="true" />
            <span>Dark mode</span>
          </span>
          <span className="theme-option-light">
            <Sun size={15} aria-hidden="true" />
            <span>Light mode</span>
          </span>
        </button>
      </header>

      <main className="auth-page">
        <section className="auth-showcase" aria-label="Platform highlights">
          <div>
            <span className="chip" style={{ marginBottom: '0.85rem' }}>
              <Sparkles size={14} aria-hidden="true" /> AI-Powered Career Workspace
            </span>
            <h1 className="auth-hero-title">
              Build an ATS Resume &amp; Live Portfolio from a Single Prompt.
            </h1>
            <p className="hint" style={{ fontSize: '1rem', marginTop: '0.85rem', maxWidth: '54ch' }}>
              Start clean with your own account or load curated basic and advanced examples anytime. Tailor to any job description, publish a live portfolio URL, and send polished HTML &amp; Markdown copies directly to email.
            </p>
          </div>

          <div className="auth-feature-grid">
            <div className="auth-feature-card">
              <FileText size={18} aria-hidden="true" style={{ color: 'var(--brand)', marginBottom: '0.4rem' }} />
              <h2 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem' }}>All-Aspects Resume</h2>
              <p className="hint" style={{ margin: 0 }}>4 print-perfect templates, AI bullet quantification, and ATS keyword scoring.</p>
            </div>
            <div className="auth-feature-card">
              <Globe size={18} aria-hidden="true" style={{ color: 'var(--brand)', marginBottom: '0.4rem' }} />
              <h2 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem' }}>6 Dynamic Backgrounds</h2>
              <p className="hint" style={{ margin: 0 }}>Publish to <code>/p/your-name</code> with custom layouts and standalone HTML export.</p>
            </div>
            <div className="auth-feature-card">
              <Mail size={18} aria-hidden="true" style={{ color: 'var(--brand)', marginBottom: '0.4rem' }} />
              <h2 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem' }}>Send Copy to Mail</h2>
              <p className="hint" style={{ margin: 0 }}>Email formatted Resume or Portfolio copies with attachments right from the studio.</p>
            </div>
            <div className="auth-feature-card">
              <ShieldCheck size={18} aria-hidden="true" style={{ color: 'var(--brand)', marginBottom: '0.4rem' }} />
              <h2 style={{ margin: '0 0 0.25rem', fontSize: '0.95rem' }}>Private Workspace</h2>
              <p className="hint" style={{ margin: 0 }}>Your profiles, snapshots, and visitor messages stay secured under your account.</p>
            </div>
          </div>
        </section>

        <section className="auth-card" aria-label="Account authentication">
          <div className="segmented-nav" role="tablist" aria-label="Authentication mode" style={{ width: '100%', marginBottom: '1.25rem' }}>
            <button
              type="button"
              role="tab"
              style={{ flex: 1, justifyContent: 'center' }}
              aria-selected={mode === 'signup'}
              onClick={() => { setMode('signup'); setError(''); }}
            >
              Create account
            </button>
            <button
              type="button"
              role="tab"
              style={{ flex: 1, justifyContent: 'center' }}
              aria-selected={mode === 'login'}
              onClick={() => { setMode('login'); setError(''); }}
            >
              Sign in
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="auth-full-name">Full name</label>
                <span id="auth-name-hint" className="hint">Used to initialize your personal resume &amp; portfolio.</span>
                <input
                  id="auth-full-name"
                  name="full-name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  minLength={2}
                  aria-describedby="auth-name-hint"
                  data-error="auth-name-err"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <div id="auth-name-err" className="error-msg">
                  <span role="img" aria-label="Error">❌</span> Please enter your full name (at least 2 characters).
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Email address</label>
              <span id="auth-email-hint" className="hint">Format: you@example.com</span>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                aria-describedby="auth-email-hint"
                data-error="auth-email-err"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div id="auth-email-err" className="error-msg">
                <span role="img" aria-label="Error">❌</span> Enter an email address in the format you@example.com.
              </div>
            </div>

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              {mode === 'signup' && (
                <ul id="auth-pwd-rules" className="rules-list">
                  <li>At least 8 characters</li>
                  <li>One uppercase and one lowercase letter</li>
                  <li>One number and one special character</li>
                </ul>
              )}
              <div className="password-wrap">
                <input
                  id="auth-password"
                  name={mode === 'signup' ? 'new-password' : 'current-password'}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  enterKeyHint="done"
                  required
                  minLength={mode === 'signup' ? 8 : 1}
                  pattern={mode === 'signup' ? '(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\\W_]).{8,}' : undefined}
                  aria-describedby={mode === 'signup' ? 'auth-pwd-rules' : undefined}
                  data-error="auth-pwd-err"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <div id="auth-pwd-err" className="error-msg">
                <span role="img" aria-label="Error">❌</span>{' '}
                {mode === 'signup'
                  ? 'Password must meet all requirements listed above.'
                  : 'Please enter your password.'}
              </div>
            </div>

            {error ? (
              <div role="alert" style={{ marginBottom: '0.85rem', padding: '0.65rem 0.8rem', borderRadius: 10, background: 'var(--danger-bg)', color: 'var(--danger)', fontSize: '0.86rem', fontWeight: 600 }}>
                {error}
              </div>
            ) : null}

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Please wait...' : mode === 'signup' ? 'Create account' : 'Sign in'}
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </form>

          <div style={{ marginTop: '1.15rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
            <button type="button" className="btn" style={{ width: '100%' }} disabled={submitting} onClick={handleDemoLogin}>
              <Sparkles size={15} aria-hidden="true" /> Try Demo Workspace (Alex Rivera Example)
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
