import {
  Sparkles,
  FileText,
  Globe,
  Target,
  Sun,
  Moon,
  Save,
  Inbox,
  Settings,
  Plus,
  Copy,
  Mail,
  LogOut,
  BookOpen
} from 'lucide-react';

export default function HeaderBar({
  user,
  profiles,
  activeProfileId,
  onSelectProfile,
  onNewBlank,
  onDuplicate,
  onLoadExample,
  activeView,
  onChangeView,
  onOpenAiModal,
  onOpenEmailModal,
  onOpenInbox,
  onOpenSettings,
  onSave,
  onLogout,
  saving,
  dirty,
  onToggleColorScheme,
  messageCount
}) {
  return (
    <header className="studio-header">
      <div className="brand-lockup">
        <div className="brand-mark" aria-hidden="true">F</div>
        <div>
          <h1 className="brand-title">FolioForge AI</h1>
          <p className="brand-subtitle">{user?.fullName ? `Workspace · ${user.fullName}` : 'Prompt-to-Resume & Portfolio Studio'}</p>
        </div>
      </div>

      <div className="header-controls">
        <label htmlFor="profile-switcher" className="visually-hidden">Select active profile</label>
        <select
          id="profile-switcher"
          value={activeProfileId || ''}
          onChange={(e) => onSelectProfile(e.target.value)}
          style={{ minHeight: 38, borderRadius: 10, padding: '0.35rem 0.65rem', border: '1px solid var(--border-color)', background: 'var(--surface-2)', color: 'var(--text-primary)', maxWidth: 215 }}
        >
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>

        <button type="button" className="btn btn-sm" onClick={onNewBlank} title="New blank profile">
          <Plus size={14} aria-hidden="true" /> New
        </button>

        <button type="button" className="btn btn-sm" onClick={onDuplicate} title="Duplicate active profile" aria-label="Duplicate active profile">
          <Copy size={14} aria-hidden="true" />
        </button>

        <label htmlFor="example-loader" className="visually-hidden">Load starter example</label>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          <BookOpen size={14} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
          <select
            id="example-loader"
            value=""
            onChange={(e) => {
              if (e.target.value) onLoadExample(e.target.value);
            }}
            style={{ minHeight: 34, borderRadius: 9, padding: '0.2rem 0.5rem', border: '1px solid var(--border-color)', background: 'var(--surface-2)', color: 'var(--text-primary)', fontSize: '0.8rem', fontWeight: 600 }}
          >
            <option value="" disabled>Load Example...</option>
            <option value="basic">Basic Starter Example</option>
            <option value="engineer">Senior Engineer Showcase</option>
            <option value="designer">Product Designer Showcase</option>
          </select>
        </div>
      </div>

      <nav className="segmented-nav" aria-label="Workspace modes" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'resume'}
          onClick={() => onChangeView('resume')}
        >
          <FileText size={15} aria-hidden="true" /> Resume
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'portfolio'}
          onClick={() => onChangeView('portfolio')}
        >
          <Globe size={15} aria-hidden="true" /> Portfolio
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'ats'}
          onClick={() => onChangeView('ats')}
        >
          <Target size={15} aria-hidden="true" /> ATS &amp; Cover Letter
        </button>
      </nav>

      <div className="header-controls">
        <button type="button" className="btn btn-ai" onClick={onOpenAiModal}>
          <Sparkles size={15} aria-hidden="true" /> AI Prompt
        </button>

        <button type="button" className="btn" onClick={() => onOpenEmailModal('both')} title="Send copy to mail">
          <Mail size={15} aria-hidden="true" /> Email Copy
        </button>

        <button type="button" className="btn btn-primary" onClick={onSave} disabled={saving}>
          <Save size={15} aria-hidden="true" />
          {saving ? 'Saving...' : dirty ? 'Save*' : 'Saved'}
        </button>

        <button type="button" className="btn" onClick={onOpenInbox} aria-label={`Inbox and Snapshots (${messageCount} messages)`}>
          <Inbox size={15} aria-hidden="true" />
          {messageCount > 0 ? <span>{messageCount}</span> : null}
        </button>

        <button type="button" className="btn" onClick={onToggleColorScheme}>
          <span className="theme-option-dark">
            <Moon size={15} aria-hidden="true" />
            <span className="visually-hidden">Switch to dark theme</span>
          </span>
          <span className="theme-option-light">
            <Sun size={15} aria-hidden="true" />
            <span className="visually-hidden">Switch to light theme</span>
          </span>
        </button>

        <button type="button" className="btn" onClick={onOpenSettings} aria-label="Studio settings and backups">
          <Settings size={15} aria-hidden="true" />
        </button>

        <button type="button" className="btn btn-sm" onClick={onLogout} title="Sign out" aria-label="Sign out">
          <LogOut size={14} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
