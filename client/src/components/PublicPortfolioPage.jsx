import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { api } from '../utils/api.js';
import PortfolioCanvas from './PortfolioCanvas.jsx';

export default function PublicPortfolioPage({ slug }) {
  const [state, setState] = useState({ loading: true, portfolio: null, error: '' });

  useEffect(() => {
    let active = true;
    setState({ loading: true, portfolio: null, error: '' });
    api.getPublicPortfolio(slug)
      .then((res) => {
        if (!active) return;
        document.title = `${res.portfolio.data.personal.fullName} — Portfolio`;
        setState({ loading: false, portfolio: res.portfolio, error: '' });
      })
      .catch((err) => {
        if (!active) return;
        setState({ loading: false, portfolio: null, error: err.message });
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (state.loading) {
    return (
      <main style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <p>Loading portfolio...</p>
      </main>
    );
  }

  if (state.error || !state.portfolio) {
    return (
      <main style={{ padding: '4rem 1.5rem', maxWidth: 540, margin: '0 auto', textAlign: 'center' }}>
        <h1>Portfolio Not Found</h1>
        <p className="hint">{state.error || 'This portfolio is either unpublished or does not exist.'}</p>
        <a className="btn btn-primary" href="/">
          <ArrowLeft size={15} aria-hidden="true" /> Open FolioForge AI Studio
        </a>
      </main>
    );
  }

  return (
    <main>
      <div style={{ position: 'fixed', bottom: '1rem', left: '1rem', zIndex: 50 }}>
        <a className="btn btn-sm" href="/">
          <ArrowLeft size={14} aria-hidden="true" /> Edit in Studio
        </a>
      </div>
      <PortfolioCanvas
        profile={state.portfolio}
        isPublic={true}
        onSubmitContact={(form) => api.sendPublicContact(slug, form)}
      />
    </main>
  );
}
