import { useEffect, useRef, useState } from 'react';
import { Mail, Send, X, CheckCircle2, ExternalLink, Copy, Check } from 'lucide-react';
import { api } from '../utils/api.js';
import { attachLightDismissFallback } from '../utils/ariaSync.js';

export default function SendEmailDialog({
  open,
  onClose,
  profile,
  user,
  defaultKind = 'both',
  onNotify
}) {
  const dialogRef = useRef(null);
  const [recipientEmail, setRecipientEmail] = useState(user?.email || profile?.data?.personal?.email || '');
  const [kind, setKind] = useState(defaultKind);
  const [subject, setSubject] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [sending, setSending] = useState(false);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [result, setResult] = useState(null);
  const [outbox, setOutbox] = useState([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setKind(defaultKind);
  }, [defaultKind]);

  useEffect(() => {
    if (!open) return;
    setResult(null);
    setError('');
    setCopied(false);
    setRecipientEmail((prev) => prev || user?.email || profile?.data?.personal?.email || '');
    Promise.all([api.getEmailStatus(), api.listOutbox()])
      .then(([statusRes, outboxRes]) => {
        setSmtpConfigured(Boolean(statusRes.smtpConfigured));
        setOutbox(outboxRes.emails || []);
      })
      .catch(() => {});
  }, [open, user, profile]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const cleanup = attachLightDismissFallback(dialog);
    const onCloseEvt = () => onClose();
    dialog.addEventListener('close', onCloseEvt);
    return () => {
      cleanup();
      dialog.removeEventListener('close', onCloseEvt);
    };
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await api.sendEmailCopy({
        profileId: profile.id,
        recipientEmail,
        kind,
        subject,
        personalNote,
        baseUrl: window.location.origin
      });
      setResult(res);
      const outboxRes = await api.listOutbox();
      setOutbox(outboxRes.emails || []);
      onNotify(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleCopyText = async () => {
    if (!result?.textBody) return;
    await navigator.clipboard.writeText(result.textBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const mailtoHref = result
    ? `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(result.subject)}&body=${encodeURIComponent(result.textBody.slice(0, 1800))}`
    : '';

  const gmailComposeHref = result
    ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipientEmail)}&su=${encodeURIComponent(result.subject)}&body=${encodeURIComponent(result.textBody.slice(0, 1800))}`
    : '';

  return (
    <dialog ref={dialogRef} closedby="any" aria-labelledby="send-email-title">
      <div className="dialog-shell">
        <div className="dialog-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Mail size={18} aria-hidden="true" />
            <h1 id="send-email-title">Send Copy to Email</h1>
          </div>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => dialogRef.current?.close()}>
            <X size={16} aria-hidden="true" /> Close
          </button>
        </div>

        <div className="dialog-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <form id="send-copy-form" onSubmit={handleSubmit}>
            <div className="field-row">
              <div className="field">
                <label htmlFor="mail-recipient">Recipient Email</label>
                <span id="mail-rec-hint" className="hint">Your email or any recipient address.</span>
                <input
                  id="mail-recipient"
                  type="email"
                  required
                  autoComplete="email"
                  spellCheck={false}
                  aria-describedby="mail-rec-hint"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="mail-kind">Copy Type</label>
                <span className="hint">Choose what to include in the email.</span>
                <select id="mail-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
                  <option value="both">Resume &amp; Portfolio Copy</option>
                  <option value="resume">Resume Copy Only</option>
                  <option value="portfolio">Portfolio Copy Only</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="mail-subject">Subject (Optional)</label>
              <input
                id="mail-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={`Resume & Portfolio Copy — ${profile.data.personal.fullName}`}
              />
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="mail-note">Personal Note (Optional)</label>
              <textarea
                id="mail-note"
                rows={3}
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                placeholder="Hi, sharing a copy of my resume and portfolio..."
              />
            </div>
          </form>

          {error ? (
            <div role="alert" style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.88rem' }}>{error}</div>
          ) : null}

          {result && (
            <div className="editor-card">
              <div className="editor-card-header">
                <h2 style={{ margin: 0, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} aria-hidden="true" style={{ color: 'var(--success)' }} />
                  {result.deliveryMode === 'outbox-preview'
                    ? 'Copy ready! Send via your email app or set RESEND_API_KEY on server for automatic delivery.'
                    : result.message}
                </h2>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-sm" onClick={handleCopyText}>
                    {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                    {copied ? 'Copied' : 'Copy Text'}
                  </button>
                  <a className="btn btn-sm" href={mailtoHref}>
                    <ExternalLink size={13} aria-hidden="true" /> Email App
                  </a>
                  <a className="btn btn-sm btn-primary" href={gmailComposeHref} target="_blank" rel="noopener noreferrer">
                    <Mail size={13} aria-hidden="true" /> Send via Gmail
                  </a>
                </div>
              </div>
              <iframe
                title="Rendered email copy preview"
                sandbox=""
                srcDoc={result.previewHtml}
                style={{ width: '100%', height: 320, border: '1px solid var(--border-color)', borderRadius: 10, background: '#ffffff' }}
              />
            </div>
          )}

          {outbox.length > 0 && (
            <div className="editor-card">
              <h2 style={{ margin: 0, fontSize: '0.92rem' }}>Recent Sent Copies ({outbox.length})</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {outbox.slice(0, 5).map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', fontSize: '0.82rem', padding: '0.4rem 0', borderBottom: '1px solid var(--border-color)' }}>
                    <span><strong>{item.recipient_email}</strong> · {item.kind} — {item.subject}</span>
                    <span className="hint">{new Date(item.created_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="dialog-footer">
          <button type="button" className="btn" onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
          <button type="submit" form="send-copy-form" className="btn btn-primary" disabled={sending}>
            <Send size={15} aria-hidden="true" />
            {sending ? 'Sending...' : smtpConfigured ? 'Send to Email' : 'Generate & Send Copy'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
