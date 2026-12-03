import { useEffect, useRef } from 'react';
import { Download, FileText, Globe, Printer, FileCode2, X } from 'lucide-react';
import { attachLightDismissFallback } from '../utils/ariaSync.js';

export default function DownloadDialog({ open, onClose, profile }) {
  const dialogRef = useRef(null);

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

  const handlePrintPdf = () => {
    dialogRef.current?.close();
    setTimeout(() => window.print(), 120);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.slug || 'folioforge'}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const baseId = encodeURIComponent(profile.id);

  return (
    <dialog ref={dialogRef} closedby="any" aria-labelledby="download-dialog-title">
      <div className="dialog-shell">
        <div className="dialog-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Download size={18} aria-hidden="true" />
            <h1 id="download-dialog-title">Download Resume &amp; Portfolio</h1>
          </div>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => dialogRef.current?.close()}>
            <X size={16} aria-hidden="true" /> Close
          </button>
        </div>

        <div className="dialog-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="editor-card">
            <div className="editor-card-header">
              <div>
                <h2 style={{ margin: 0, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Printer size={16} aria-hidden="true" /> Resume PDF (Print / Save as PDF)
                </h2>
                <p className="hint" style={{ margin: '0.2rem 0 0' }}>
                  Clean A4 / US Letter resume sheet with zero studio chrome.
                </p>
              </div>
              <button type="button" className="btn btn-primary" onClick={handlePrintPdf}>
                <Printer size={15} aria-hidden="true" /> Save PDF
              </button>
            </div>
          </div>

          <div className="editor-card">
            <div className="editor-card-header">
              <div>
                <h2 style={{ margin: 0, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <FileText size={16} aria-hidden="true" /> Resume Formats
                </h2>
                <p className="hint" style={{ margin: '0.2rem 0 0' }}>
                  Download a standalone printable HTML resume or clean ATS Markdown.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <a className="btn" href={`/api/export/${baseId}/resume-html`} download>
                  <Download size={14} aria-hidden="true" /> Resume .html
                </a>
                <a className="btn" href={`/api/export/${baseId}/markdown`} download>
                  <Download size={14} aria-hidden="true" /> Resume .md
                </a>
              </div>
            </div>
          </div>

          <div className="editor-card">
            <div className="editor-card-header">
              <div>
                <h2 style={{ margin: 0, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Globe size={16} aria-hidden="true" /> Standalone Portfolio Website
                </h2>
                <p className="hint" style={{ margin: '0.2rem 0 0' }}>
                  Single-file HTML portfolio with your active background theme ({profile.settings.portfolioBackground}), ready to host anywhere.
                </p>
              </div>
              <a className="btn btn-primary" href={`/api/export/${baseId}/html`} download>
                <Download size={14} aria-hidden="true" /> Portfolio .html
              </a>
            </div>
          </div>

          <div className="editor-card">
            <div className="editor-card-header">
              <div>
                <h2 style={{ margin: 0, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <FileCode2 size={16} aria-hidden="true" /> Full Data Backup (.json)
                </h2>
                <p className="hint" style={{ margin: '0.2rem 0 0' }}>
                  Export all resume &amp; portfolio fields so you can re-import anytime.
                </p>
              </div>
              <button type="button" className="btn" onClick={handleDownloadJson}>
                <Download size={14} aria-hidden="true" /> Backup .json
              </button>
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
