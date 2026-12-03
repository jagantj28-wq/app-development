import { useEffect, useRef, useState } from 'react';
import { X, History, Mail, RotateCcw, BookmarkPlus } from 'lucide-react';
import { attachLightDismissFallback } from '../utils/ariaSync.js';

export default function InboxDialog({
  open,
  onClose,
  profile,
  messages,
  versions,
  onCreateSnapshot,
  onRestoreVersion
}) {
  const dialogRef = useRef(null);
  const [snapLabel, setSnapLabel] = useState('');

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

  const handleSaveSnap = async (e) => {
    e.preventDefault();
    await onCreateSnapshot(snapLabel.trim() || `Checkpoint ${new Date().toLocaleTimeString()}`);
    setSnapLabel('');
  };

  return (
    <dialog ref={dialogRef} closedby="any" aria-labelledby="inbox-dialog-title">
      <div className="dialog-shell">
        <div className="dialog-header">
          <h1 id="inbox-dialog-title">Portfolio Inbox &amp; Version Snapshots</h1>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => dialogRef.current?.close()}>
            <X size={16} aria-hidden="true" /> Close
          </button>
        </div>

        <div className="dialog-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div className="editor-card">
            <div className="editor-card-header">
              <h2 style={{ margin: 0, fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Mail size={16} aria-hidden="true" /> Visitor Inquiries ({messages.length})
              </h2>
              <span className="chip">{profile.views || 0} public views</span>
            </div>

            {messages.length === 0 ? (
              <p className="hint" style={{ margin: 0 }}>
                No visitor messages yet. Share your public page at <code>/p/{profile.slug}</code> to receive inquiries directly here.
              </p>
            ) : (
              messages.map((m) => (
                <div key={m.id} style={{ padding: '0.7rem', borderRadius: 10, border: '1px solid var(--border-color)', background: 'var(--surface-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', fontSize: '0.84rem' }}>
                    <strong>{m.sender_name} ({m.sender_email})</strong>
                    <span className="hint">{new Date(m.created_at).toLocaleString()}</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', marginTop: '0.25rem' }}>{m.subject}</div>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem' }}>{m.message}</p>
                </div>
              ))
            )}
          </div>

          <div className="editor-card">
            <div className="editor-card-header">
              <h2 style={{ margin: 0, fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <History size={16} aria-hidden="true" /> Version History ({versions.length})
              </h2>
            </div>

            <form onSubmit={handleSaveSnap} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <label htmlFor="snap-label-input" className="visually-hidden">Snapshot label</label>
              <input
                id="snap-label-input"
                type="text"
                value={snapLabel}
                onChange={(e) => setSnapLabel(e.target.value)}
                placeholder="Snapshot label (e.g. Before Fintech Tailoring)"
                style={{ flex: 1, minWidth: 200, minHeight: 40, padding: '0.4rem 0.75rem', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'var(--surface-2)', color: 'var(--text-primary)' }}
              />
              <button type="submit" className="btn btn-primary">
                <BookmarkPlus size={15} aria-hidden="true" /> Save Snapshot
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {versions.map((v) => (
                <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.55rem 0.7rem', borderRadius: 10, border: '1px solid var(--border-color)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{v.label}</div>
                    <div className="hint">{new Date(v.created_at).toLocaleString()}</div>
                  </div>
                  <button type="button" className="btn btn-sm" onClick={() => onRestoreVersion(v.id)}>
                    <RotateCcw size={13} aria-hidden="true" /> Restore
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="dialog-footer">
          <button type="button" className="btn btn-primary" onClick={() => dialogRef.current?.close()}>
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}
