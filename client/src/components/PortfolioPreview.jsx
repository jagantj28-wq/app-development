import { useState } from 'react';
import { Monitor, Tablet, Smartphone, Download, ExternalLink, Mail } from 'lucide-react';
import { PORTFOLIO_BACKGROUNDS } from '../data/defaults.js';
import PortfolioCanvas from './PortfolioCanvas.jsx';

export default function PortfolioPreview({ profile, onChangeBackground, onEmailCopy }) {
  const [viewport, setViewport] = useState('desktop');

  return (
    <div>
      <div className="preview-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <strong style={{ fontSize: '0.92rem' }}>Live Portfolio Preview</strong>
          {PORTFOLIO_BACKGROUNDS.map((bg) => (
            <button
              key={bg.id}
              type="button"
              className="btn btn-sm"
              title={`Background: ${bg.name}`}
              style={{
                borderColor: profile.settings.portfolioBackground === bg.id ? 'var(--brand)' : 'var(--border-color)'
              }}
              onClick={() => onChangeBackground(bg.id)}
            >
              <span style={{ width: 12, height: 12, borderRadius: 4, background: bg.swatch, display: 'inline-block' }} />
              {bg.name.split(' ')[0]}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <div className="segmented-nav" role="group" aria-label="Preview viewport size">
            <button type="button" aria-selected={viewport === 'desktop'} onClick={() => setViewport('desktop')} aria-label="Desktop view">
              <Monitor size={14} aria-hidden="true" />
            </button>
            <button type="button" aria-selected={viewport === 'tablet'} onClick={() => setViewport('tablet')} aria-label="Tablet view">
              <Tablet size={14} aria-hidden="true" />
            </button>
            <button type="button" aria-selected={viewport === 'mobile'} onClick={() => setViewport('mobile')} aria-label="Mobile view">
              <Smartphone size={14} aria-hidden="true" />
            </button>
          </div>

          <a className="btn btn-sm" href={`/api/export/${encodeURIComponent(profile.id)}/html`}>
            <Download size={14} aria-hidden="true" /> Export HTML
          </a>
          <button type="button" className="btn btn-sm" onClick={() => onEmailCopy?.('portfolio')}>
            <Mail size={14} aria-hidden="true" /> Email Copy
          </button>
          {profile.published ? (
            <a className="btn btn-sm btn-primary" href={`/p/${encodeURIComponent(profile.slug)}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={14} aria-hidden="true" /> Live /p/{profile.slug}
            </a>
          ) : null}
        </div>
      </div>

      <div className="portfolio-frame" data-viewport={viewport}>
        <PortfolioCanvas profile={profile} isPublic={false} />
      </div>
    </div>
  );
}
