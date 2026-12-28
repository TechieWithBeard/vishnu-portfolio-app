import React, { useState, useEffect } from 'react';
import { HealthResponse, AgentQueryItem, SiteVisitSummary } from '../../types/admin.types';
import { AdminApi } from '../../services/api.service';

interface OverviewTabProps {
  health: HealthResponse | null;
  onNavigate: (tab: string) => void;
  onSeed: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  health,
  onNavigate,
  onSeed,
}) => {
  const [queries, setQueries] = useState<AgentQueryItem[]>([]);
  const [traffic, setTraffic] = useState<SiteVisitSummary | null>(null);

  useEffect(() => {
    AdminApi.getRecentQueries(6).then(setQueries);
    AdminApi.getVisitSummary(30).then(setTraffic);
  }, []);

  const stats = [
    {
      title: 'Experience Entries',
      count: health?.counts.experience ?? 0,
      icon: '💼',
      tab: 'experience',
      desc: 'Roles at AVEVA, ACI Logistix, Maistering B.V',
    },
    {
      title: 'Featured Projects',
      count: health?.counts.projects ?? 0,
      icon: '🚀',
      tab: 'projects',
      desc: 'Architecture, RAG Chat, Multi-Agent apps',
    },
    {
      title: 'Articles & Writing',
      count: health?.counts.writing ?? 0,
      icon: '✍️',
      tab: 'writing',
      desc: 'Medium, Dev.to, LinkedIn, YouTube',
    },
    {
      title: 'Live Demos',
      count: health?.counts.demos ?? 0,
      icon: '⚡',
      tab: 'demos',
      desc: 'Native Federation & AI iframes',
    },
    {
      title: 'Skill Categories',
      count: health?.counts.skillCategories ?? 0,
      icon: '🛠️',
      tab: 'skills',
      desc: 'Frontend Architecture, AI, Testing',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">
            Manage Vishnu Thankappan's professional portfolio data, Supabase sync, and API endpoints.
          </p>
        </div>
      </div>

      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #1e293b, #0f172a)',
          marginBottom: '2rem',
          borderColor: '#3b82f6',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.2rem' }}>⚡</span>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                API & Storage Engine:{' '}
                {health?.storageMode === 'supabase' ? 'Supabase Cloud (Active)' : 'Local In-Memory Repository (Active)'}
              </h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '640px' }}>
              {health?.storageMode === 'supabase'
                ? 'Connected directly to Supabase Postgres. All updates sync to cloud tables with Row-Level Security enabled.'
                : 'Running in zero-friction Local Store mode. To connect to Supabase Cloud, add SUPABASE_URL and SUPABASE_ANON_KEY to your environment.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary btn-sm" onClick={onSeed}>
              Seed Default Data
            </button>
            <a
              href="/api/health"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              View /api/health
            </a>
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '1rem' }}>Content Modules</h2>
      <div className="items-grid" style={{ marginBottom: '2rem' }}>
        {stats.map((s) => (
          <div
            key={s.title}
            className="item-card"
            style={{ cursor: 'pointer' }}
            onClick={() => onNavigate(s.tab)}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.5rem' }}>{s.icon}</span>
                <span style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {s.count}
                </span>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>{s.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{s.desc}</p>
            </div>
            <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', paddingLeft: 0 }}>
              Manage {s.title} →
            </button>
          </div>
        ))}
      </div>

      {/* Privacy-First Site Traffic & Referrer Analytics */}
      <div style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 600, margin: 0 }}>
              📈 Site Visits &amp; Traffic (Last 30 Days)
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0.2rem 0 0 0' }}>
              First-party, cookie-less page visit telemetry stored in Supabase (HMAC-hashed daily visitor IDs).
            </p>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => AdminApi.getVisitSummary(30).then(setTraffic)}
          >
            🔄 Refresh Traffic
          </button>
        </div>

        {!traffic ? (
          <div className="card" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
            Unlock Admin Token (🔒) in the header to view live production site traffic.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.85rem' }}>
              <div className="card" style={{ padding: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Visits Today</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 700, color: '#38bdf8' }}>{traffic.visitsToday}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{traffic.uniqueToday} unique</div>
              </div>
              <div className="card" style={{ padding: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last 7 Days</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-primary)' }}>{traffic.visitsLast7Days}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>page views</div>
              </div>
              <div className="card" style={{ padding: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last 30 Days</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-primary)' }}>{traffic.totalVisits}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{traffic.uniqueVisitors} unique visitors</div>
              </div>
              <div className="card" style={{ padding: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>View &amp; Device Split</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '0.3rem', color: 'var(--text-primary)' }}>
                  AI {traffic.viewModeBreakdown.ai} / Classic {traffic.viewModeBreakdown.classic}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                  Desktop {traffic.deviceBreakdown.desktop} • Mobile {traffic.deviceBreakdown.mobile}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <div className="card" style={{ padding: '1rem' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.65rem' }}>Top Pages</h3>
                {traffic.topPages.length === 0 ? (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No page views recorded yet.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {traffic.topPages.map((p) => (
                      <div key={p.path} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                        <span style={{ fontFamily: 'monospace', color: '#e2e8f0' }}>{p.path}</span>
                        <strong style={{ color: '#38bdf8' }}>{p.count}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: '1rem' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.65rem' }}>Top Referrers</h3>
                {traffic.topReferrers.length === 0 ? (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No referrer data yet.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {traffic.topReferrers.map((r) => (
                      <div key={r.referrerHost} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                        <span style={{ color: '#e2e8f0' }}>{r.referrerHost}</span>
                        <strong style={{ color: '#34d399' }}>{r.count}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live Agent Query Telemetry */}
      <div style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 600, margin: 0 }}>
              🤖 Recent Agent Queries (Live Telemetry)
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0.2rem 0 0 0' }}>
              Anonymous input questions submitted to the portfolio chat agent in production.
            </p>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => AdminApi.getRecentQueries(6).then(setQueries)}
          >
            🔄 Refresh Queries
          </button>
        </div>

        {queries.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No queries logged yet. Ask questions in the portfolio chat cockpit to see real-time telemetry!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {queries.map((q, idx) => (
              <div
                key={q.id || idx}
                className="card"
                style={{
                  padding: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  background: 'rgba(30, 41, 59, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.85rem' }}>💬</span>
                    <strong style={{ fontSize: '0.9rem', color: '#f8fafc' }}>
                      "{q.query}"
                    </strong>
                  </div>
                  {q.answerPreview && (
                    <p
                      style={{
                        margin: '0.25rem 0 0 1.35rem',
                        fontSize: '0.8rem',
                        color: '#94a3b8',
                        lineHeight: 1.4,
                      }}
                    >
                      {q.answerPreview}
                    </p>
                  )}
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: '0.25rem',
                    flexShrink: 0,
                  }}
                >
                  <span
                    className="tag"
                    style={{
                      fontSize: '0.68rem',
                      background: 'rgba(56, 189, 248, 0.15)',
                      color: '#38bdf8',
                    }}
                  >
                    🛠️ {q.selectedTool || 'ask_portfolio_agent'}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {q.createdAt ? new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: '#64748b', fontFamily: 'monospace' }}>
                    {q.sessionId ? q.sessionId.slice(0, 10) + '...' : 'anon'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
