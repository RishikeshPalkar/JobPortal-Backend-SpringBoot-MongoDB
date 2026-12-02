import { useState, useRef, useEffect } from 'react';
import {
  Briefcase,
  Plus,
  RefreshCw,
  Settings,
  Database,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

export function Navbar({
  apiBaseUrl,
  connectionStatus,
  demoMode,
  onSaveApiUrl,
  onRetryConnection,
  onToggleDemoMode,
  onOpenPostModal,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftUrl, setDraftUrl] = useState(apiBaseUrl);
  const popoverRef = useRef(null);

  useEffect(() => {
    setDraftUrl(apiBaseUrl);
  }, [apiBaseUrl]);

  useEffect(() => {
    if (!settingsOpen) return;
    const handleOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [settingsOpen]);

  const handleSubmitUrl = (e) => {
    e.preventDefault();
    if (!draftUrl.trim()) return;
    onSaveApiUrl(draftUrl);
    setSettingsOpen(false);
  };

  const statusBadge = demoMode
    ? { label: 'Demo Preview', tone: 'demo', Icon: Sparkles }
    : connectionStatus === 'connected'
    ? { label: 'API Connected', tone: 'online', Icon: CheckCircle2 }
    : connectionStatus === 'loading'
    ? { label: 'Connecting…', tone: 'loading', Icon: RefreshCw }
    : { label: 'Backend Offline', tone: 'offline', Icon: AlertTriangle };

  const StatusIcon = statusBadge.Icon;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#top" className="brand" aria-label="TalentGrid Home">
          <span className="brand-mark">
            <Briefcase size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <span className="brand-name">TalentGrid</span>
            <span className="brand-sub">Spring Boot · MongoDB</span>
          </span>
        </a>

        <div className="navbar-actions">
          <div className="settings-wrapper" ref={popoverRef}>
            <button
              type="button"
              className={`status-pill status-${statusBadge.tone}`}
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              aria-label="Configure backend connection"
            >
              <StatusIcon
                size={14}
                className={connectionStatus === 'loading' ? 'spin' : ''}
              />
              <span>{statusBadge.label}</span>
              <Settings size={13} className="status-gear" />
            </button>

            {settingsOpen && (
              <div className="settings-popover" role="dialog" aria-label="Backend Settings">
                <div className="popover-header">
                  <Database size={15} />
                  <span>Backend Connection</span>
                </div>

                <form onSubmit={handleSubmitUrl} className="popover-form">
                  <label htmlFor="api-base-url" className="popover-label">
                    Spring Boot Base URL
                  </label>
                  <input
                    id="api-base-url"
                    type="url"
                    className="input-field mono-input"
                    value={draftUrl}
                    onChange={(e) => setDraftUrl(e.target.value)}
                    placeholder="http://localhost:8013"
                    required
                  />
                  <div className="popover-buttons">
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save & Connect
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        onRetryConnection();
                        setSettingsOpen(false);
                      }}
                    >
                      <RefreshCw size={13} />
                      Retry
                    </button>
                  </div>
                </form>

                <div className="popover-divider" />

                <div className="popover-demo-row">
                  <div>
                    <div className="popover-demo-title">Offline Demo Mode</div>
                    <div className="popover-demo-desc">
                      Preview UI with local sample jobs if server is stopped.
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={demoMode}
                    className={`toggle-switch ${demoMode ? 'active' : ''}`}
                    onClick={() => onToggleDemoMode(!demoMode)}
                  >
                    <span className="toggle-thumb" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenPostModal}
          >
            <Plus size={16} strokeWidth={2.4} />
            <span>Post a Job</span>
          </button>
        </div>
      </div>
    </header>
  );
}
