import React from 'react';
import { ShieldCheck, Wifi, RefreshCw, Sun, Moon, Monitor, Router, LogOut } from 'lucide-react';

const THEMES = [
  { key: 'light',  icon: Sun,     label: 'Light'  },
  { key: 'system', icon: Monitor, label: 'System' },
  { key: 'dark',   icon: Moon,    label: 'Dark'   },
];

const Header = ({ onRefresh, isRefreshing, lastUpdated, theme, onThemeChange, routerIp, onLogout }) => {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(var(--header-bg, 6,11,20),0.85)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border)',
      padding: '0 28px',
      backgroundColor: 'color-mix(in srgb, var(--bg-primary) 85%, transparent)',
    }}>
      <div style={{
        maxWidth: '1600px', margin: '0 auto', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px',
      }}>

        {/* ── Brand ──────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: 38, height: 38, borderRadius: 'var(--radius-sm)',
            background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(59,130,246,0.4)',
          }}>
            <ShieldCheck size={20} color="white" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, letterSpacing: '-0.01em', lineHeight: 1.2, color: 'var(--text-primary)' }}>
              Network Guardian
            </h1>
            <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              SOC Operations Center
            </p>
          </div>
        </div>

        {/* ── Live indicator ─────────────────────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            background: 'rgba(34,197,94,0.08)',
            border: '1px solid rgba(34,197,94,0.25)',
            borderRadius: '20px', padding: '4px 12px',
          }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%', background: '#22c55e',
              animation: 'pulse-dot 2s ease-in-out infinite', display: 'inline-block',
            }} />
            <Wifi size={12} color="#22c55e" />
            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#22c55e' }}>LIVE MONITORING</span>
          </div>

          {/* ── Router IP badge ───────────────────────────────────── */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            background: 'rgba(59,130,246,0.08)',
            border: '1px solid rgba(59,130,246,0.25)',
            borderRadius: '20px', padding: '4px 12px',
          }}>
            <Router size={12} color="#3b82f6" />
            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#3b82f6' }}>
              {routerIp ? `Gateway: ${routerIp}` : 'Gateway: detecting…'}
            </span>
          </div>
        </div>


        {/* ── Right controls ─────────────────────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>

          {/* Theme toggle pill */}
          <div style={{
            display: 'flex', alignItems: 'center',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-bright)',
            borderRadius: 'var(--radius-sm)',
            overflow: 'hidden',
            flexShrink: 0,
          }}>
            {THEMES.map(({ key, icon: Icon, label }) => {
              const active = theme === key;
              return (
                <button
                  key={key}
                  onClick={() => onThemeChange(key)}
                  title={`${label} mode`}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                    padding: '6px 11px',
                    background: active
                      ? 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))'
                      : 'transparent',
                    border: 'none',
                    borderRight: key !== 'dark' ? '1px solid var(--border)' : 'none',
                    color: active ? 'white' : 'var(--text-muted)',
                    fontSize: '0.72rem', fontWeight: active ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.18s',
                  }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.color = 'var(--text-primary)'; }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.color = 'var(--text-muted)'; }}
                >
                  <Icon size={13} />
                  <span style={{ display: window.innerWidth > 600 ? 'inline' : 'none' }}>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Last updated */}
          {lastUpdated && (
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              Updated {lastUpdated}
            </span>
          )}

          {/* Refresh */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh data"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '7px 14px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-bright)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
              fontSize: '0.78rem', fontWeight: 500,
              cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-blue)'; e.currentTarget.style.color = 'var(--accent-blue)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-bright)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            <RefreshCw size={13} style={{ animation: isRefreshing ? 'spin 1s linear infinite' : 'none' }} />
            Refresh
          </button>

          {/* Logout */}
          {onLogout && (
            <button
              onClick={onLogout}
              title="Sign out"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                padding: '7px 14px',
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.25)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--accent-red)',
                fontSize: '0.78rem', fontWeight: 500,
                cursor: 'pointer', transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.16)'; e.currentTarget.style.borderColor = 'var(--accent-red)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.25)'; }}
            >
              <LogOut size={13} />
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
