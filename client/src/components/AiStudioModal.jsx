import { useEffect, useRef, useState } from 'react';
import { Sparkles, X, Wand2 } from 'lucide-react';
import { PROMPT_IDEAS } from '../data/defaults.js';
import { attachLightDismissFallback } from '../utils/ariaSync.js';

export default function AiStudioModal({
  open,
  onClose,
  onGenerate,
  loading,
  aiStatus,
  sessionApiKey
}) {
  const dialogRef = useRef(null);
  const [prompt, setPrompt] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('auto');
  const [tone, setTone] = useState('impactful');
  const [provider, setProvider] = useState('auto');
  const [replaceMode, setReplaceMode] = useState('new');
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const cleanupFallback = attachLightDismissFallback(dialog);
    const onDialogClose = () => onClose();
    dialog.addEventListener('close', onDialogClose);
    return () => {
      cleanupFallback();
      dialog.removeEventListener('close', onDialogClose);
    };
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (prompt.trim().length < 10) {
      setError('Please describe your background, skills, or goals (at least 10 characters).');
      return;
    }
    setError('');
    await onGenerate({
      prompt,
      targetRole,
      experienceLevel,
      tone,
      provider,
      apiKey: sessionApiKey || '',
      replaceMode
    });
  };

  return (
    <dialog ref={dialogRef} closedby="any" aria-labelledby="ai-studio-title">
      <form className="dialog-shell" onSubmit={handleSubmit}>
        <div className="dialog-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Sparkles size={18} aria-hidden="true" />
            <h1 id="ai-studio-title">AI Prompt-to-Resume &amp; Portfolio Studio</h1>
          </div>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => dialogRef.current?.close()} aria-label="Close dialog">
            <X size={16} aria-hidden="true" /> Close
          </button>
        </div>

        <div className="dialog-body">
          <p className="hint" style={{ marginTop: 0, marginBottom: '0.85rem' }}>
            Describe yourself, paste your rough notes or LinkedIn bio, or specify any career goal. FolioForge AI builds your complete ATS resume, portfolio copy, projects, skills, and visual background automatically.
          </p>

          <div className="field">
            <label htmlFor="ai-prompt-input">Your Prompt or Background Notes</label>
            <span id="ai-prompt-hint" className="hint">
              Include name, role, technologies, projects, or target companies. Works out-of-the-box with built-in AI or your Gemini/OpenAI key.
            </span>
            <textarea
              id="ai-prompt-input"
              required
              minLength={10}
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  handleSubmit(e);
                }
              }}
              aria-describedby="ai-prompt-hint"
              placeholder="Example: Hi, I'm Jagan, a B.Tech CS student skilled in React, Node.js, Python, and AI/ML. Built ResQRoute emergency routing app..."
            />
          </div>

          <div style={{ marginBottom: '0.9rem' }}>
            <span className="hint" style={{ marginBottom: '0.35rem' }}>Quick starter prompts:</span>
            <div className="chip-list">
              {PROMPT_IDEAS.map((idea, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setPrompt(idea)}
                >
                  Idea #{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="ai-target-role">Target Role (Optional)</label>
              <input
                id="ai-target-role"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Full-Stack Engineer"
              />
            </div>

            <div className="field">
              <label htmlFor="ai-exp-level">Experience Level</label>
              <select
                id="ai-exp-level"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
              >
                <option value="auto">Auto-detect from prompt</option>
                <option value="student">Student / Intern / Fresher</option>
                <option value="junior">Junior (1–2 yrs)</option>
                <option value="mid">Mid-Level (3–5 yrs)</option>
                <option value="senior">Senior / Staff (6+ yrs)</option>
                <option value="executive">Principal / Executive</option>
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="ai-tone">Writing Tone</label>
              <select id="ai-tone" value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="impactful">Impactful &amp; Quantified</option>
                <option value="technical">Systems &amp; Technical</option>
                <option value="executive">Strategic &amp; Executive</option>
                <option value="creative">Creative &amp; Design-Led</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="ai-provider">AI Engine</label>
              <select id="ai-provider" value={provider} onChange={(e) => setProvider(e.target.value)}>
                <option value="auto">
                  Auto ({aiStatus.geminiConfigured || sessionApiKey ? 'External Key / Fallback' : 'Built-in Smart Synthesizer'})
                </option>
                <option value="builtin">Built-in Zero-Key Synthesizer</option>
                <option value="gemini">Google Gemini API</option>
                <option value="openai">OpenAI API</option>
              </select>
            </div>
          </div>

          <fieldset style={{ border: '1px solid var(--border-color)', borderRadius: 12, padding: '0.65rem 0.9rem' }}>
            <legend style={{ fontSize: '0.82rem', fontWeight: 700, padding: '0 0.35rem' }}>Apply Generated Output To</legend>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
              <label className="checkbox-row">
                <input
                  type="radio"
                  name="replaceMode"
                  checked={replaceMode === 'new'}
                  onChange={() => setReplaceMode('new')}
                />
                Create a new saved Resume &amp; Portfolio
              </label>
              <label className="checkbox-row">
                <input
                  type="radio"
                  name="replaceMode"
                  checked={replaceMode === 'current'}
                  onChange={() => setReplaceMode('current')}
                />
                Update current active profile
              </label>
            </div>
          </fieldset>

          {error ? (
            <div role="alert" style={{ marginTop: '0.75rem', color: 'var(--danger)', fontWeight: 600, fontSize: '0.88rem' }}>
              {error}
            </div>
          ) : null}
        </div>

        <div className="dialog-footer">
          <button type="button" className="btn" onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
          <button type="submit" className="btn btn-ai" disabled={loading}>
            <Wand2 size={15} aria-hidden="true" />
            {loading ? 'Synthesizing...' : 'Generate Resume & Portfolio'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
