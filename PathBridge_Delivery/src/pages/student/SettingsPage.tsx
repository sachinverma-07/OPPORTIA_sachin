import { useAuth } from '../../context/AuthContext';

export function SettingsPage() {
  const { user, role, language, setLanguage } = useAuth();

  return (
    <div style={{ maxWidth: '640px' }} className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Settings</h1>
        <p className="small op-text-beige mb-0">Manage language, account, and privacy preferences.</p>
      </div>

      <div className="op-card p-4 d-flex flex-column gap-4">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            <i className="bi bi-translate fs-4 op-text-orange" />
            <div>
              <div className="fw-bold small op-text-cream">Interface & AI Language</div>
              <div className="small op-text-muted">Switch between English and Hindi</div>
            </div>
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'en' | 'hi')}
            className="form-select op-input"
            style={{ width: '160px' }}
          >
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
          </select>
        </div>

        <div
          className="d-flex align-items-center justify-content-between pt-3"
          style={{ borderTop: '1px solid rgba(213, 196, 174, 0.14)' }}
        >
          <div className="d-flex align-items-center gap-3">
            <i className="bi bi-shield-lock fs-4 op-text-pink" />
            <div>
              <div className="fw-bold small op-text-cream">Account & Role</div>
              <div className="small op-text-muted">{user?.email}</div>
            </div>
          </div>
          <span className="op-badge op-badge-pink text-uppercase">{role}</span>
        </div>
      </div>
    </div>
  );
}
