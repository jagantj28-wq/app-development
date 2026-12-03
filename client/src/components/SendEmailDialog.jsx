import { useEffect, useRef, useState } from 'react';
import { Mail, Send, X, CheckCircle2, ExternalLink, Settings2, ShieldCheck, Trash2 } from 'lucide-react';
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

  const [mailStatus, setMailStatus] = useState({ smtpConfigured: false, serverConfigured: false, userConfigured: false, userSettings: null });
  const [showSenderSetup, setShowSenderSetup] = useState(false);
  const [senderForm, setSenderForm] = useState({
    provider: 'gmail',
    host: '',
    port: 465,
    secure: true,
    username: user?.email || '',
    secret: '',
    fromEmail: ''
  });
  const [savingSender, setSavingSender] = useState(false);
  const [senderMsg, setSenderMsg] = useState('');

  const [result, setResult] = useState(null);
  const [outbox, setOutbox] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setKind(defaultKind);
  }, [defaultKind]);

  const refreshMailInfo = async () => {
    try {
      const [statusRes, outboxRes] = await Promise.all([api.getEmailStatus(), api.listOutbox()]);
      setMailStatus(statusRes);
      setOutbox(outboxRes.emails || []);
      if (statusRes.userSettings) {
        setSenderForm((prev) => ({
          ...prev,
          provider: statusRes.userSettings.provider || 'gmail',
          host: statusRes.userSettings.host || '',
          port: statusRes.userSettings.port || 465,
          secure: Boolean(statusRes.userSettings.secure),
          username: statusRes.userSettings.username || '',
          fromEmail: statusRes.userSettings.fromEmail || '',
          secret: ''
        }));
      }
      if (!statusRes.smtpConfigured) {
        setShowSenderSetup(true);
      }
    } catch {
      // Non-fatal
    }
  };

  useEffect(() => {
    if (!open) return;
    setResult(null);
    setError('');
    setSenderMsg('');
    setRecipientEmail((prev) => prev || user?.email || profile?.data?.personal?.email || '');
    refreshMailInfo();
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

  const handleVerifyAndSaveSender = async () => {
    setError('');
    setSenderMsg('');
    setSavingSender(true);
    try {
      await api.verifyEmailSettings(senderForm);
      await api.saveEmailSettings(senderForm);
      await refreshMailInfo();
      setSenderMsg('Verified & saved! Emails will now deliver directly to inboxes.');
      setShowSenderSetup(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingSender(false);
    }
  };

  const handleClearSender = async () => {
    setError('');
    setSenderMsg('');
    await api.clearEmailSettings();
    await refreshMailInfo();
    setSenderMsg('Cleared saved sender credentials.');
  };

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

  const mailtoHref = result
    ? `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(result.subject)}&body=${encodeURIComponent(result.textBody.slice(0, 1800))}`
    : '';

  return (
    <dialog ref={dialogRef} closedby="any" aria-labelledby="send-email-title">
      <div className="dialog-shell">
        <div className="dialog-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Mail size={18} aria-hidden="true" />
            <h1 id="send-email-title">Send Resume or Portfolio Copy to Email</h1>
          </div>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => dialogRef.current?.close()}>
            <X size={16} aria-hidden="true" /> Close
          </button>
        </div>

        <div className="dialog-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
            <span className={`chip ${mailStatus.smtpConfigured ? 'chip--matched' : ''}`}>
              <ShieldCheck size={14} aria-hidden="true" />
              {mailStatus.smtpConfigured
                ? mailStatus.userConfigured
                  ? `Direct Delivery Ready (${mailStatus.userSettings?.provider?.toUpperCase()})`
                  : 'Direct Delivery Ready (Server Mail Configured)'
                : 'Connect Gmail / Resend / SMTP to Deliver Directly to Inbox'}
            </span>

            <button type="button" className="btn btn-sm" onClick={() => setShowSenderSetup((s) => !s)}>
              <Settings2 size={14} aria-hidden="true" />
              {showSenderSetup ? 'Hide Sender Setup' : 'Configure Mail Sender'}
            </button>
          </div>

          {showSenderSetup && (
            <div className="editor-card" style={{ background: 'var(--surface-subtle)' }}>
              <div className="editor-card-header">
                <h2 style={{ margin: 0, fontSize: '0.94rem' }}>Connect Your Mail Sender (Encrypted on Server)</h2>
                {mailStatus.userConfigured ? (
                  <button type="button" className="btn btn-sm btn-danger" onClick={handleClearSender}>
                    <Trash2 size={13} aria-hidden="true" /> Remove
                  </button>
                ) : null}
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="sender-provider">Mail Provider</label>
                  <select
                    id="sender-provider"
                    value={senderForm.provider}
                    onChange={(e) => {
                      const p = e.target.value;
                      setSenderForm((prev) => ({
                        ...prev,
                        provider: p,
                        port: p === 'gmail' ? 465 : p === 'outlook' ? 587 : prev.port,
                        secure: p === 'gmail'
                      }));
                    }}
                  >
                    <option value="gmail">Gmail (Email + 16-char App Password)</option>
                    <option value="resend">Resend API (HTTPS API Key)</option>
                    <option value="outlook">Outlook / Office 365</option>
                    <option value="smtp">Custom SMTP Server</option>
                  </select>
                </div>

                {senderForm.provider !== 'resend' ? (
                  <div className="field">
                    <label htmlFor="sender-user">Your Sender Email / Username</label>
                    <input
                      id="sender-user"
                      type="email"
                      spellCheck={false}
                      value={senderForm.username}
                      onChange={(e) => setSenderForm({ ...senderForm, username: e.target.value })}
                      placeholder="you@gmail.com"
                    />
                  </div>
                ) : (
                  <div className="field">
                    <label htmlFor="sender-from">From Email (Resend verified domain or onboarding@resend.dev)</label>
                    <input
                      id="sender-from"
                      type="text"
                      value={senderForm.fromEmail}
                      onChange={(e) => setSenderForm({ ...senderForm, fromEmail: e.target.value })}
                      placeholder="FolioForge AI <onboarding@resend.dev>"
                    />
                  </div>
                )}
              </div>

              {senderForm.provider === 'smtp' && (
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="sender-host">SMTP Host</label>
                    <input
                      id="sender-host"
                      type="text"
                      value={senderForm.host}
                      onChange={(e) => setSenderForm({ ...senderForm, host: e.target.value })}
                      placeholder="smtp.yourdomain.com"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="sender-port">SMTP Port</label>
                    <input
                      id="sender-port"
                      type="text"
                      inputMode="numeric"
                      value={senderForm.port}
                      onChange={(e) => setSenderForm({ ...senderForm, port: Number(e.target.value) || 587 })}
                    />
                  </div>
                </div>
              )}

              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="sender-secret">
                  {senderForm.provider === 'resend'
                    ? 'Resend API Key (re_...)'
                    : senderForm.provider === 'gmail'
                      ? 'Google App Password (16 characters, not your normal login password)'
                      : 'SMTP Password / App Password'}
                </label>
                <input
                  id="sender-secret"
                  type="password"
                  value={senderForm.secret}
                  onChange={(e) => setSenderForm({ ...senderForm, secret: e.target.value })}
                  placeholder={mailStatus.userSettings?.hasSecret ? 'Saved (leave blank to keep existing)' : 'Paste App Password or API Key...'}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                <button type="button" className="btn btn-primary btn-sm" disabled={savingSender} onClick={handleVerifyAndSaveSender}>
                  {savingSender ? 'Verifying...' : 'Verify & Save Mail Sender'}
                </button>
                {senderMsg ? <span style={{ fontSize: '0.82rem', color: 'var(--success)', fontWeight: 600 }}>{senderMsg}</span> : null}
              </div>
            </div>
          )}

          <form id="send-copy-form" onSubmit={handleSubmit}>
            <div className="field-row">
              <div className="field">
                <label htmlFor="mail-recipient">Recipient Email</label>
                <span id="mail-rec-hint" className="hint">Your email or any recipient.</span>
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
                <label htmlFor="mail-kind">What to Send</label>
                <span className="hint">Includes formatted HTML body + attachments.</span>
                <select id="mail-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
                  <option value="both">Both Resume &amp; Portfolio Copy</option>
                  <option value="resume">Resume Copy Only (+ Markdown)</option>
                  <option value="portfolio">Portfolio Copy Only (+ Standalone HTML)</option>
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
              <label htmlFor="mail-note">Personal Cover Note (Optional)</label>
              <textarea
                id="mail-note"
                rows={3}
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                placeholder="Hi, sharing a formatted copy of my latest resume and live portfolio..."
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
                  {result.message}
                </h2>
                <a className="btn btn-sm" href={mailtoHref}>
                  <ExternalLink size={13} aria-hidden="true" /> Open in Mail App
                </a>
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
                    <span className="hint">{item.delivery_mode} · {new Date(item.created_at).toLocaleString()}</span>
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
            {sending
              ? 'Sending...'
              : mailStatus.smtpConfigured
                ? 'Send Directly to Email'
                : 'Save Preview / Send'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
