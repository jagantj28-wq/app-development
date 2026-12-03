import { useEffect, useRef, useState } from 'react';
import { X, Download, Upload, Trash2, KeyRound } from 'lucide-react';
import { attachLightDismissFallback } from '../utils/ariaSync.js';

const STUDIO_BACKGROUNDS = [
  { id: 'midnight-cobalt', name: 'Midnight Cobalt', swatch: 'linear-gradient(135deg, #060913, #2563eb)' },
  { id: 'emerald-dusk', name: 'Emerald Dusk', swatch: 'linear-gradient(135deg, #060913, #10b981)' },
  { id: 'royal-plum', name: 'Royal Indigo', swatch: 'linear-gradient(135deg, #0b0816, #8b5cf6)' },
  { id: 'clean-carbon', name: 'Clean Carbon', swatch: 'linear-gradient(135deg, #111827, #64748b)' }
];

export default function SettingsDialog({
  open,
  onClose,
  profile,
  colorSchemePref,
  systemScheme,
  onSetColorScheme,
  studioBg,
  onChangeStudioBg,
  sessionApiKey,
  onChangeSessionApiKey,
  browserAiAvailable,
  onImportJson,
  onDeleteProfile,
  canDelete
}) {
  const dialogRef = useRef(null);
  const fileInputRef = useRef(null);
  const [importError, setImportError] = useState('');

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

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.slug || 'folioforge'}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed?.data?.personal) throw new Error('Invalid FolioForge JSON backup');
      setImportError('');
      await onImportJson(parsed);
      dialogRef.current?.close();
    } catch (err) {
      setImportError(err.message);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <dialog ref={dialogRef} closedby="any" aria-labelledby="settings-dialog-title">
      <div className="dialog-shell">
        <div className="dialog-header">
          <h1 id="settings-dialog-title">Studio Settings, Background &amp; Backups</h1>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => dialogRef.current?.close()}>
            <X size={16} aria-hidden="true" /> Close
          </button>
        </div>

        <div className="dialog-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <fieldset className="editor-card" style={{ border: '1px solid var(--border-color)' }}>
            <legend style={{ fontWeight: 700, fontSize: '0.9rem', padding: '0 0.4rem' }}>Studio Theme Mode</legend>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <label className="checkbox-row">
                <input
                  type="radio"
                  name="schemePref"
                  checked={colorSchemePref === 'system'}
                  onChange={() => onSetColorScheme('system')}
                />
                System (Currently {systemScheme})
              </label>
              <label className="checkbox-row">
                <input
                  type="radio"
                  name="schemePref"
                  checked={colorSchemePref === 'light'}
                  onChange={() => onSetColorScheme('light')}
                />
                Light
              </label>
              <label className="checkbox-row">
                <input
                  type="radio"
                  name="schemePref"
                  checked={colorSchemePref === 'dark'}
                  onChange={() => onSetColorScheme('dark')}
                />
                Dark
              </label>
            </div>
          </fieldset>

          <div className="editor-card">
            <h2 style={{ margin: 0, fontSize: '0.96rem' }}>Studio Background Palette</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.55rem' }}>
              {STUDIO_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  className="btn"
                  style={{
                    justifyContent: 'flex-start',
                    borderColor: studioBg === bg.id ? 'var(--brand)' : 'var(--border-color)'
                  }}
                  onClick={() => onChangeStudioBg(bg.id)}
                >
                  <span style={{ width: 16, height: 16, borderRadius: 5, background: bg.swatch, flexShrink: 0 }} />
                  <span>{bg.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="editor-card">
            <div className="editor-card-header">
              <h2 style={{ margin: 0, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <KeyRound size={16} aria-hidden="true" /> Optional External AI Key (Session Only)
              </h2>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="session-api-key">Gemini (AIza...) or OpenAI (sk-...) API Key</label>
              <span id="key-hint" className="hint">
                Optional: the built-in smart synthesizer works with zero keys. Browser Prompt API: {browserAiAvailable ? 'Available' : 'Unavailable'}.
              </span>
              <input
                id="session-api-key"
                type="password"
                aria-describedby="key-hint"
                value={sessionApiKey}
                onChange={(e) => onChangeSessionApiKey(e.target.value)}
                placeholder="Paste key for this browser session only..."
              />
            </div>
          </div>

          <div className="editor-card">
            <h2 style={{ margin: 0, fontSize: '0.96rem' }}>Data Portability &amp; Profile Actions</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <button type="button" className="btn" onClick={handleExportJson}>
                <Download size={15} aria-hidden="true" /> Export JSON Backup
              </button>
              <button type="button" className="btn" onClick={() => fileInputRef.current?.click()}>
                <Upload size={15} aria-hidden="true" /> Import JSON Backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="visually-hidden"
                onChange={handleFileChange}
              />
              {canDelete ? (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    onDeleteProfile();
                    dialogRef.current?.close();
                  }}
                >
                  <Trash2 size={15} aria-hidden="true" /> Delete Current Profile
                </button>
              ) : null}
            </div>
            {importError ? <p role="alert" style={{ color: 'var(--danger)', margin: 0 }}>{importError}</p> : null}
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
