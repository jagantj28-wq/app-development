import { useCallback, useEffect, useMemo, useState } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { api } from './utils/api.js';
import { createBlankProfile } from './data/defaults.js';
import { initAccessibleFormValidation } from './utils/ariaSync.js';
import { checkBrowserPromptApi } from './utils/browserAi.js';
import AmbientBackground from './components/AmbientBackground.jsx';
import AuthPage from './components/AuthPage.jsx';
import HeaderBar from './components/HeaderBar.jsx';
import ResumeEditor from './components/ResumeEditor.jsx';
import ResumePreview from './components/ResumePreview.jsx';
import PortfolioPreview from './components/PortfolioPreview.jsx';
import AtsOptimizerPanel from './components/AtsOptimizerPanel.jsx';
import AiStudioModal from './components/AiStudioModal.jsx';
import SendEmailDialog from './components/SendEmailDialog.jsx';
import InboxDialog from './components/InboxDialog.jsx';
import SettingsDialog from './components/SettingsDialog.jsx';
import PublicPortfolioPage from './components/PublicPortfolioPage.jsx';

function getStoredColorScheme() {
  try {
    const val = localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : 'system';
  } catch {
    return 'system';
  }
}

function getStoredStudioBg() {
  try {
    return localStorage.getItem('studio-bg') || 'midnight-cobalt';
  } catch {
    return 'midnight-cobalt';
  }
}

function applyColorSchemeMeta(pref) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = pref === 'light' || pref === 'dark' ? pref : 'light dark';
  }
}

export default function App() {
  const publicMatch = useMemo(() => {
    const match = window.location.pathname.match(/^\/p\/([^/]+)\/?$/);
    return match ? decodeURIComponent(match[1]) : null;
  }, []);

  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
  );
  const [colorSchemePref, setColorSchemePref] = useState(getStoredColorScheme);
  const [studioBg, setStudioBg] = useState(getStoredStudioBg);

  const [authChecking, setAuthChecking] = useState(!publicMatch);
  const [user, setUser] = useState(null);

  const [profiles, setProfiles] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [activeView, setActiveView] = useState('resume');

  const [quickPrompt, setQuickPrompt] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [enhancingKey, setEnhancingKey] = useState('');

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [emailModalState, setEmailModalState] = useState({ open: false, kind: 'both' });
  const [inboxOpen, setInboxOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [messages, setMessages] = useState([]);
  const [versions, setVersions] = useState([]);
  const [aiStatus, setAiStatus] = useState({ builtinAvailable: true, geminiConfigured: false, openaiConfigured: false });
  const [browserAiAvailable, setBrowserAiAvailable] = useState(false);
  const [sessionApiKey, setSessionApiKey] = useState('');
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => setToast(msg), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    applyColorSchemeMeta(colorSchemePref);
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onMqChange = (e) => setSystemDark(e.matches);
    mq?.addEventListener?.('change', onMqChange);

    const onStorage = (e) => {
      if (e.key === 'color-scheme') {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system';
        setColorSchemePref(next);
        applyColorSchemeMeta(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      mq?.removeEventListener?.('change', onMqChange);
      window.removeEventListener('storage', onStorage);
    };
  }, [colorSchemePref]);

  const setColorScheme = useCallback((nextPref) => {
    setColorSchemePref(nextPref);
    applyColorSchemeMeta(nextPref);
    try {
      if (nextPref === 'light' || nextPref === 'dark') {
        localStorage.setItem('color-scheme', nextPref);
      } else {
        localStorage.removeItem('color-scheme');
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleChangeStudioBg = useCallback((nextBg) => {
    setStudioBg(nextBg);
    try {
      localStorage.setItem('studio-bg', nextBg);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleToggleColorScheme = useCallback(() => {
    const sysScheme = systemDark ? 'dark' : 'light';
    const currentRendered = colorSchemePref === 'system' ? sysScheme : colorSchemePref;
    const target = currentRendered === 'dark' ? 'light' : 'dark';
    setColorScheme(target === sysScheme ? 'system' : target);
  }, [colorSchemePref, systemDark, setColorScheme]);

  useEffect(() => {
    return initAccessibleFormValidation(document);
  }, [user]);

  const refreshInboxAndVersions = useCallback(async (profileId) => {
    if (!profileId) return;
    try {
      const [msgRes, verRes] = await Promise.all([
        api.listMessages(profileId),
        api.listVersions(profileId)
      ]);
      setMessages(msgRes.messages || []);
      setVersions(verRes.versions || []);
    } catch {
      // Non-fatal
    }
  }, []);

  const loadWorkspace = useCallback(async () => {
    setLoadingWorkspace(true);
    try {
      const [listRes, statusRes, browserRes] = await Promise.all([
        api.listProfiles(),
        api.getAiStatus(),
        checkBrowserPromptApi()
      ]);
      const list = listRes.profiles || [];
      setProfiles(list);
      if (list.length > 0) {
        setActiveProfile(list[0]);
        refreshInboxAndVersions(list[0].id);
      } else {
        setActiveProfile(null);
      }
      setAiStatus(statusRes);
      setBrowserAiAvailable(browserRes.available);
    } catch (err) {
      notify(err.message);
    } finally {
      setLoadingWorkspace(false);
    }
  }, [notify, refreshInboxAndVersions]);

  useEffect(() => {
    if (publicMatch) return;
    let active = true;
    api.getMe()
      .then((res) => {
        if (!active) return;
        setUser(res.user);
        setAuthChecking(false);
        if (res.user) {
          loadWorkspace();
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, [publicMatch, loadWorkspace]);

  if (publicMatch) {
    return <PublicPortfolioPage slug={publicMatch} />;
  }

  if (authChecking) {
    return (
      <div className="app-shell">
        <AmbientBackground studioBg={studioBg} />
        <main style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
          <p>Loading FolioForge AI...</p>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        studioBg={studioBg}
        onToggleColorScheme={handleToggleColorScheme}
        onAuthenticated={(loggedInUser) => {
          setUser(loggedInUser);
          loadWorkspace();
        }}
      />
    );
  }

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setProfiles([]);
    setActiveProfile(null);
    setDirty(false);
  };

  const handleSelectProfile = (id) => {
    const found = profiles.find((p) => p.id === id);
    if (found) {
      setActiveProfile(found);
      setDirty(false);
      refreshInboxAndVersions(found.id);
    }
  };

  const handleChangeProfile = (updated) => {
    setActiveProfile(updated);
    setDirty(true);
  };

  const handleSave = async (overrideProfile = null) => {
    const target = overrideProfile || activeProfile;
    if (!target) return;
    setSaving(true);
    try {
      const res = await api.updateProfile(target.id, {
        title: target.title,
        slug: target.slug,
        published: target.published,
        data: target.data,
        settings: target.settings
      });
      setActiveProfile(res.profile);
      setProfiles((prev) => prev.map((p) => (p.id === res.profile.id ? res.profile : p)));
      setDirty(false);
      notify('Saved changes to database.');
    } catch (err) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleNewBlank = async () => {
    try {
      const blank = createBlankProfile();
      blank.data.personal.fullName = user.fullName || blank.data.personal.fullName;
      blank.data.personal.email = user.email || blank.data.personal.email;
      const res = await api.createProfile(blank);
      setProfiles((prev) => [res.profile, ...prev]);
      setActiveProfile(res.profile);
      setDirty(false);
      refreshInboxAndVersions(res.profile.id);
      notify('Created new blank workspace.');
    } catch (err) {
      notify(err.message);
    }
  };

  const handleLoadExample = async (preset) => {
    try {
      const res = await api.loadExamplePreset(preset);
      setProfiles((prev) => [res.profile, ...prev]);
      setActiveProfile(res.profile);
      setDirty(false);
      refreshInboxAndVersions(res.profile.id);
      notify(`Loaded "${preset}" example template.`);
    } catch (err) {
      notify(err.message);
    }
  };

  const handleDuplicate = async () => {
    if (!activeProfile) return;
    try {
      const res = await api.duplicateProfile(activeProfile.id);
      setProfiles((prev) => [res.profile, ...prev]);
      setActiveProfile(res.profile);
      setDirty(false);
      refreshInboxAndVersions(res.profile.id);
      notify('Duplicated active profile.');
    } catch (err) {
      notify(err.message);
    }
  };

  const handleDeleteProfile = async () => {
    if (!activeProfile || profiles.length <= 1) return;
    try {
      await api.deleteProfile(activeProfile.id);
      const remaining = profiles.filter((p) => p.id !== activeProfile.id);
      setProfiles(remaining);
      setActiveProfile(remaining[0]);
      setDirty(false);
      refreshInboxAndVersions(remaining[0].id);
      notify('Deleted profile.');
    } catch (err) {
      notify(err.message);
    }
  };

  const handleAiGenerate = async ({
    prompt,
    targetRole = '',
    experienceLevel = 'auto',
    tone = 'impactful',
    provider = 'auto',
    apiKey = sessionApiKey,
    replaceMode = 'new'
  }) => {
    setAiGenerating(true);
    try {
      const generated = await api.aiGenerate({
        prompt,
        targetRole,
        experienceLevel,
        tone,
        provider,
        apiKey
      });

      if (replaceMode === 'current' && activeProfile) {
        const updated = {
          ...activeProfile,
          title: generated.title,
          data: generated.data,
          settings: generated.settings
        };
        await handleSave(updated);
        notify(`${generated.rationale} (${generated.providerUsed})`);
      } else {
        const createdRes = await api.createProfile({
          title: generated.title,
          published: true,
          data: generated.data,
          settings: generated.settings
        });
        setProfiles((prev) => [createdRes.profile, ...prev]);
        setActiveProfile(createdRes.profile);
        setDirty(false);
        refreshInboxAndVersions(createdRes.profile.id);
        notify(`Built new Resume & Portfolio via ${generated.providerUsed}!`);
      }
      setAiModalOpen(false);
      setQuickPrompt('');
    } catch (err) {
      notify(err.message);
    } finally {
      setAiGenerating(false);
    }
  };

  const handleQuickPromptSubmit = async (e) => {
    e.preventDefault();
    if (quickPrompt.trim().length < 10) {
      setAiModalOpen(true);
      return;
    }
    await handleAiGenerate({ prompt: quickPrompt, replaceMode: 'new' });
  };

  const handleEnhanceBullet = async (expIdx, bulletIdx, bullet, role, key) => {
    setEnhancingKey(key);
    try {
      const res = await api.aiEnhanceBullet({
        bullet,
        role,
        mode: 'quantify',
        provider: 'auto',
        apiKey: sessionApiKey
      });
      const nextExp = [...activeProfile.data.experience];
      const bullets = [...nextExp[expIdx].bullets];
      bullets[bulletIdx] = res.enhanced;
      nextExp[expIdx] = { ...nextExp[expIdx], bullets };
      handleChangeProfile({
        ...activeProfile,
        data: { ...activeProfile.data, experience: nextExp }
      });
      notify(`Enhanced bullet (${res.providerUsed}).`);
    } catch (err) {
      notify(err.message);
    } finally {
      setEnhancingKey('');
    }
  };

  const handleCreateSnapshot = async (label) => {
    if (!activeProfile) return;
    try {
      await handleSave();
      await api.createVersion(activeProfile.id, label);
      await refreshInboxAndVersions(activeProfile.id);
      notify(`Saved snapshot "${label}".`);
    } catch (err) {
      notify(err.message);
    }
  };

  const handleRestoreVersion = async (versionId) => {
    if (!activeProfile) return;
    try {
      const res = await api.restoreVersion(activeProfile.id, versionId);
      setActiveProfile(res.profile);
      setProfiles((prev) => prev.map((p) => (p.id === res.profile.id ? res.profile : p)));
      setDirty(false);
      notify('Restored version snapshot.');
    } catch (err) {
      notify(err.message);
    }
  };

  const handleImportJson = async (parsed) => {
    try {
      const createdRes = await api.createProfile({
        title: parsed.title || `${parsed.data.personal.fullName} (Imported)`,
        published: true,
        data: parsed.data,
        settings: parsed.settings || createBlankProfile().settings
      });
      setProfiles((prev) => [createdRes.profile, ...prev]);
      setActiveProfile(createdRes.profile);
      setDirty(false);
      refreshInboxAndVersions(createdRes.profile.id);
      notify('Imported JSON profile.');
    } catch (err) {
      notify(err.message);
    }
  };

  return (
    <div className="app-shell">
      <a href="#main-workspace" className="skip-link visually-hidden">
        Skip to workspace
      </a>

      <AmbientBackground studioBg={studioBg} />

      <HeaderBar
        user={user}
        profiles={profiles}
        activeProfileId={activeProfile?.id}
        onSelectProfile={handleSelectProfile}
        onNewBlank={handleNewBlank}
        onDuplicate={handleDuplicate}
        onLoadExample={handleLoadExample}
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenAiModal={() => setAiModalOpen(true)}
        onOpenEmailModal={(kind) => setEmailModalState({ open: true, kind })}
        onOpenInbox={() => {
          refreshInboxAndVersions(activeProfile?.id);
          setInboxOpen(true);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        onSave={() => handleSave()}
        onLogout={handleLogout}
        saving={saving}
        dirty={dirty}
        onToggleColorScheme={handleToggleColorScheme}
        messageCount={messages.length}
      />

      <section className="prompt-hero-bar" aria-label="Quick AI Generator">
        <div>
          <strong style={{ fontSize: '0.94rem' }}>Just Prompt Anything</strong>
          <div className="hint">Describe your skills, projects, or role to auto-generate a full Resume + Portfolio + Background.</div>
        </div>

        <form onSubmit={handleQuickPromptSubmit}>
          <label htmlFor="quick-prompt-input" className="visually-hidden">Quick AI prompt</label>
          <input
            id="quick-prompt-input"
            type="text"
            value={quickPrompt}
            onChange={(e) => setQuickPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.nativeEvent.isComposing) e.preventDefault();
            }}
            placeholder={`e.g. I'm ${user.fullName}, skilled in React, Node.js, Python, built an AI app...`}
          />
          <button type="submit" className="btn btn-ai" disabled={aiGenerating}>
            <Sparkles size={15} aria-hidden="true" />
            {aiGenerating ? 'Building...' : 'Build With AI'}
          </button>
          <button type="button" className="btn" onClick={() => setAiModalOpen(true)}>
            Advanced Prompt
          </button>
        </form>
      </section>

      <main id="main-workspace" tabIndex={-1} className="workspace-grid">
        {loadingWorkspace || !activeProfile ? (
          <div className="glass-panel" style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center' }}>
            Loading your workspace...
          </div>
        ) : (
          <>
            <ResumeEditor
              profile={activeProfile}
              onChangeProfile={handleChangeProfile}
              onEnhanceBullet={handleEnhanceBullet}
              enhancingKey={enhancingKey}
            />

            <section className="glass-panel preview-pane" aria-label="Live preview and optimization workspace">
              {activeView === 'resume' && (
                <ResumePreview
                  profile={activeProfile}
                  onEmailCopy={(kind) => setEmailModalState({ open: true, kind })}
                />
              )}
              {activeView === 'portfolio' && (
                <PortfolioPreview
                  profile={activeProfile}
                  onEmailCopy={(kind) => setEmailModalState({ open: true, kind })}
                  onChangeBackground={(bg) =>
                    handleChangeProfile({
                      ...activeProfile,
                      settings: { ...activeProfile.settings, portfolioBackground: bg }
                    })
                  }
                />
              )}
              {activeView === 'ats' && (
                <AtsOptimizerPanel
                  profile={activeProfile}
                  sessionApiKey={sessionApiKey}
                  onNotify={notify}
                  onApplyTailoredData={(tailoredData) => {
                    handleChangeProfile({ ...activeProfile, data: tailoredData });
                    setActiveView('resume');
                  }}
                />
              )}
            </section>
          </>
        )}
      </main>

      {activeProfile && (
        <>
          <AiStudioModal
            open={aiModalOpen}
            onClose={() => setAiModalOpen(false)}
            onGenerate={handleAiGenerate}
            loading={aiGenerating}
            aiStatus={aiStatus}
            sessionApiKey={sessionApiKey}
          />
          <SendEmailDialog
            open={emailModalState.open}
            defaultKind={emailModalState.kind}
            onClose={() => setEmailModalState((s) => ({ ...s, open: false }))}
            profile={activeProfile}
            user={user}
            onNotify={notify}
          />
          <InboxDialog
            open={inboxOpen}
            onClose={() => setInboxOpen(false)}
            profile={activeProfile}
            messages={messages}
            versions={versions}
            onCreateSnapshot={handleCreateSnapshot}
            onRestoreVersion={handleRestoreVersion}
          />
          <SettingsDialog
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            profile={activeProfile}
            colorSchemePref={colorSchemePref}
            systemScheme={systemDark ? 'dark' : 'light'}
            onSetColorScheme={setColorScheme}
            studioBg={studioBg}
            onChangeStudioBg={handleChangeStudioBg}
            sessionApiKey={sessionApiKey}
            onChangeSessionApiKey={setSessionApiKey}
            browserAiAvailable={browserAiAvailable}
            onImportJson={handleImportJson}
            onDeleteProfile={handleDeleteProfile}
            canDelete={profiles.length > 1}
          />
        </>
      )}

      {toast ? (
        <div className="status-banner" role="status" aria-live="polite">
          <CheckCircle2 size={16} aria-hidden="true" style={{ color: 'var(--success)' }} />
          <span>{toast}</span>
        </div>
      ) : null}
    </div>
  );
}
