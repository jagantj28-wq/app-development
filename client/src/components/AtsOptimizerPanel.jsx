import { useState } from 'react';
import { Target, Sparkles, FileText, Copy, Check } from 'lucide-react';
import { api } from '../utils/api.js';

export default function AtsOptimizerPanel({
  profile,
  onApplyTailoredData,
  sessionApiKey,
  onNotify
}) {
  const [jd, setJd] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [tone, setTone] = useState('confident');
  const [atsResult, setAtsResult] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [loadingAts, setLoadingAts] = useState(false);
  const [loadingCl, setLoadingCl] = useState(false);
  const [copied, setCopied] = useState(false);

  const runAts = async (applyTailoring = false) => {
    if (jd.trim().length < 20) {
      onNotify('Paste at least 20 characters of a job description first.');
      return;
    }
    setLoadingAts(true);
    try {
      const res = await api.aiAtsAnalyze({
        data: profile.data,
        jobDescription: jd,
        applyTailoring,
        provider: 'auto',
        apiKey: sessionApiKey || ''
      });
      setAtsResult(res);
      if (applyTailoring && res.tailoredData) {
        onApplyTailoredData(res.tailoredData);
        onNotify(`Tailored summary & skills for JD (${res.providerUsed}).`);
      }
    } catch (err) {
      onNotify(err.message);
    } finally {
      setLoadingAts(false);
    }
  };

  const runCoverLetter = async () => {
    if (jd.trim().length < 10) {
      onNotify('Paste a job description or role summary first.');
      return;
    }
    setLoadingCl(true);
    try {
      const res = await api.aiCoverLetter({
        data: profile.data,
        jobDescription: jd,
        companyName,
        tone,
        provider: 'auto',
        apiKey: sessionApiKey || ''
      });
      setCoverLetter(res.coverLetter);
      onNotify(`Generated tailored cover letter (${res.providerUsed}).`);
    } catch (err) {
      onNotify(err.message);
    } finally {
      setLoadingCl(false);
    }
  };

  const handleCopy = async () => {
    if (!coverLetter) return;
    await navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div className="preview-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Target size={18} aria-hidden="true" />
          <strong>ATS Match Scorer, AI Tailoring &amp; Cover Letter Studio</strong>
        </div>
      </div>

      <div className="editor-card">
        <div className="field">
          <label htmlFor="jd-input">Paste Target Job Description</label>
          <span id="jd-hint" className="hint">
            Compare your resume keywords against any job posting and auto-tailor or draft a matching cover letter.
          </span>
          <textarea
            id="jd-input"
            rows={6}
            aria-describedby="jd-hint"
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste job responsibilities, required skills, and preferred qualifications..."
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="cl-company">Target Company (for Cover Letter)</label>
            <input
              id="cl-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Stripe, Vercel, Google"
            />
          </div>
          <div className="field">
            <label htmlFor="cl-tone">Cover Letter Tone</label>
            <select id="cl-tone" value={tone} onChange={(e) => setTone(e.target.value)}>
              <option value="confident">Confident &amp; Direct</option>
              <option value="warm">Warm &amp; Collaborative</option>
              <option value="executive">Executive Leadership</option>
              <option value="concise">Short &amp; Concise</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <button type="button" className="btn btn-primary" disabled={loadingAts} onClick={() => runAts(false)}>
            <Target size={15} aria-hidden="true" />
            {loadingAts ? 'Analyzing...' : 'Analyze ATS Match'}
          </button>
          <button type="button" className="btn btn-ai" disabled={loadingAts} onClick={() => runAts(true)}>
            <Sparkles size={15} aria-hidden="true" />
            Tailor Resume to JD
          </button>
          <button type="button" className="btn" disabled={loadingCl} onClick={runCoverLetter}>
            <FileText size={15} aria-hidden="true" />
            {loadingCl ? 'Drafting...' : 'Generate Cover Letter'}
          </button>
        </div>
      </div>

      {atsResult && (
        <div className="editor-card">
          <div className="ats-score-card">
            <div className="ats-ring" style={{ '--score': atsResult.score }}>
              <span>{atsResult.score}%</span>
            </div>
            <div>
              <h3 style={{ margin: '0 0 0.2rem' }}>ATS Match Score: {atsResult.score}/100</h3>
              <p className="hint" style={{ margin: 0 }}>
                Keyword coverage: {atsResult.checks?.keywordCoveragePercent ?? 0}% · Quantified metrics: {atsResult.checks?.hasMetrics ? 'Yes' : 'Needs numbers'} · Engine: {atsResult.providerUsed}
              </p>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 0.4rem' }}>Matched Keywords ({atsResult.matchedKeywords.length})</h4>
            <div className="chip-list">
              {atsResult.matchedKeywords.map((kw, i) => (
                <span key={i} className="chip chip--matched">✓ {kw}</span>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 0.4rem' }}>Missing / Suggested Keywords ({atsResult.missingKeywords.length})</h4>
            <div className="chip-list">
              {atsResult.missingKeywords.map((kw, i) => (
                <span key={i} className="chip chip--missing">+ {kw}</span>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 0.4rem' }}>Actionable Recommendations</h4>
            <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
              {atsResult.recommendations.map((rec, i) => (
                <li key={i} style={{ marginBottom: '0.25rem', fontSize: '0.9rem' }}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {coverLetter && (
        <div className="editor-card">
          <div className="editor-card-header">
            <h3>Tailored Cover Letter</h3>
            <button type="button" className="btn btn-sm" onClick={handleCopy}>
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
          </div>
          <label htmlFor="cl-output" className="visually-hidden">Generated cover letter</label>
          <textarea
            id="cl-output"
            rows={12}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'var(--surface-2)', color: 'var(--text-primary)', font: 'inherit', lineHeight: 1.55 }}
          />
        </div>
      )}
    </div>
  );
}
