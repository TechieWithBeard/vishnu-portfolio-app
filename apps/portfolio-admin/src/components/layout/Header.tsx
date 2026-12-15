import React, { useState } from 'react';
import { HealthResponse } from '../../types/admin.types';
import { AdminApi } from '../../services/api.service';

interface HeaderProps {
  health: HealthResponse | null;
  onRefresh: () => void;
  onSeed: () => void;
  loading: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  health,
  onRefresh,
  onSeed,
  loading,
}) => {
  const isDemo = AdminApi.isDemoMode();
  const [hasToken, setHasToken] = useState(() => Boolean(AdminApi.getAdminToken()));
  const [editingToken, setEditingToken] = useState(false);
  const [tokenInput, setTokenInput] = useState('');

  const handleSaveToken = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = tokenInput.trim();
    if (!trimmed) return;
    AdminApi.setAdminToken(trimmed);
    setHasToken(true);
    setTokenInput('');
    setEditingToken(false);
    onRefresh();
  };

  const handleClearToken = () => {
    AdminApi.clearAdminToken();
    setHasToken(false);
    setEditingToken(false);
  };

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div
          className={`status-pill ${
            health?.storageMode === 'supabase' ? 'online' : 'local'
          }`}
        >
          <span className="dot" />
          <span>
            {health?.storageMode === 'supabase'
              ? 'Supabase Cloud Connected'
              : 'Local Store Active'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        {!isDemo && !editingToken && (
          <button
            type="button"
            onClick={() => (hasToken ? handleClearToken() : setEditingToken(true))}
            className="btn btn-secondary btn-sm"
            title={hasToken ? 'Clear saved Admin API Token' : 'Set Admin API Token for live writes'}
          >
            <span>{hasToken ? '🔓' : '🔒'}</span> {hasToken ? 'Token Set (Lock)' : 'Unlock Writes'}
          </button>
        )}

        {!isDemo && editingToken && (
          <form onSubmit={handleSaveToken} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Admin API Token"
              aria-label="Admin API Token"
              autoFocus
              style={{
                padding: '0.28rem 0.6rem',
                fontSize: '0.8rem',
                borderRadius: '6px',
                border: '1px solid rgba(148, 163, 184, 0.35)',
                background: 'var(--bg-primary, #0f172a)',
                color: 'var(--text-primary, #f8fafc)',
              }}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Save
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setTokenInput('');
                setEditingToken(false);
              }}
            >
              Cancel
            </button>
          </form>
        )}

        <button
          onClick={onRefresh}
          className="btn btn-secondary btn-sm"
          disabled={loading}
          title="Refresh Data"
        >
          <span>🔄</span> Refresh
        </button>
        <button
          onClick={onSeed}
          className="btn btn-secondary btn-sm"
          disabled={loading}
          title="Reset to initial portfolio data"
        >
          <span>🌱</span> Re-Seed Defaults
        </button>
      </div>
    </header>
  );
};
