import React from 'react';

const StatCard = ({ icon: Icon, label, value, color, subLabel, trend }) => {
  const colors = {
    blue:   { border: '#3b82f6', glow: 'rgba(59,130,246,0.2)',  text: '#3b82f6',  bg: 'rgba(59,130,246,0.08)' },
    red:    { border: '#ef4444', glow: 'rgba(239,68,68,0.2)',   text: '#ef4444',  bg: 'rgba(239,68,68,0.08)' },
    green:  { border: '#22c55e', glow: 'rgba(34,197,94,0.2)',   text: '#22c55e',  bg: 'rgba(34,197,94,0.08)' },
    cyan:   { border: '#06b6d4', glow: 'rgba(6,182,212,0.2)',   text: '#06b6d4',  bg: 'rgba(6,182,212,0.08)' },
    purple: { border: '#8b5cf6', glow: 'rgba(139,92,246,0.2)',  text: '#8b5cf6',  bg: 'rgba(139,92,246,0.08)' },
    orange: { border: '#f97316', glow: 'rgba(249,115,22,0.2)',  text: '#f97316',  bg: 'rgba(249,115,22,0.08)' },
  };
  const c = colors[color] || colors.blue;

  return (
    <div style={{
      background: `linear-gradient(135deg, var(--bg-card) 0%, ${c.bg} 100%)`,
      border: `1px solid ${c.border}40`,
      borderLeft: `3px solid ${c.border}`,
      borderRadius: 'var(--radius-md)',
      padding: '20px 24px',
      boxShadow: `0 4px 24px ${c.glow}`,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      transition: 'transform 0.2s, box-shadow 0.2s',
      cursor: 'default',
      animation: 'fadeInUp 0.4s ease',
    }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = `0 8px 32px ${c.glow}`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = `0 4px 24px ${c.glow}`;
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          {label}
        </span>
        <div style={{
          width: 36, height: 36,
          borderRadius: 'var(--radius-sm)',
          background: c.bg,
          border: `1px solid ${c.border}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={18} color={c.text} />
        </div>
      </div>
      <div>
        <p style={{ fontSize: '2rem', fontWeight: 800, color: c.text, lineHeight: 1, letterSpacing: '-0.02em' }}>
          {value}
        </p>
        {subLabel && (
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {subLabel}
          </p>
        )}
      </div>
      {trend !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '0.7rem', color: trend > 0 ? '#ef4444' : '#22c55e', fontWeight: 600 }}>
            {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}%
          </span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>vs last window</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
