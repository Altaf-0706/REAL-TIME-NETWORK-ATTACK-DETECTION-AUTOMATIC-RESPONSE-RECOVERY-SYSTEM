import React from 'react';
import { Moon, Target, TrendingUp, Shuffle, HelpCircle } from 'lucide-react';

const PROFILES = {
  'Night Owl': {
    icon: Moon,
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.12)',
    border: 'rgba(139,92,246,0.35)',
    desc: 'Operates in off-hours to evade detection',
  },
  'Persistent Stalker': {
    icon: Target,
    color: '#ef4444',
    bg: 'rgba(239,68,68,0.12)',
    border: 'rgba(239,68,68,0.35)',
    desc: 'Returns frequently — targeted, persistent threat',
  },
  'Escalator': {
    icon: TrendingUp,
    color: '#f97316',
    bg: 'rgba(249,115,22,0.12)',
    border: 'rgba(249,115,22,0.35)',
    desc: 'Incrementally growing packet volume per attack',
  },
  'Spray & Pray': {
    icon: Shuffle,
    color: '#06b6d4',
    bg: 'rgba(6,182,212,0.12)',
    border: 'rgba(6,182,212,0.35)',
    desc: 'Broad scanner — not specifically targeting this host',
  },
  'Unknown': {
    icon: HelpCircle,
    color: '#64748b',
    bg: 'rgba(100,116,139,0.12)',
    border: 'rgba(100,116,139,0.3)',
    desc: 'Insufficient history to classify',
  },
};

const BehaviorProfileBadge = ({ behaviorProfile }) => {
  if (!behaviorProfile) return null;

  const { type = 'Unknown', confidence = 0, reasoning = '' } = behaviorProfile;
  const p = PROFILES[type] || PROFILES['Unknown'];
  const Icon = p.icon;

  return (
    <div style={{
      background: p.bg,
      border: `1px solid ${p.border}`,
      borderRadius: 'var(--radius-md)',
      padding: '16px 18px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    }}>
      {/* Profile type header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: `${p.color}20`, border: `1px solid ${p.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Icon size={18} color={p.color} />
        </div>
        <div>
          <p style={{
            margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)',
            fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em',
          }}>
            Behavioral Profile
          </p>
          <p style={{
            margin: '2px 0 0', fontSize: '1.05rem', fontWeight: 800, color: p.color,
            letterSpacing: '-0.01em',
          }}>
            {type}
          </p>
        </div>

        {/* Confidence pill */}
        <span style={{
          marginLeft: 'auto',
          padding: '3px 10px',
          background: `${p.color}15`,
          border: `1px solid ${p.border}`,
          borderRadius: '20px',
          fontSize: '0.7rem', fontWeight: 700, color: p.color,
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          {confidence}% conf.
        </span>
      </div>

      {/* Confidence bar */}
      <div>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          marginBottom: '4px', fontSize: '0.65rem', color: 'var(--text-muted)',
          fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em',
        }}>
          <span>Classification Confidence</span>
          <span style={{ color: p.color, fontFamily: "'JetBrains Mono', monospace" }}>{confidence}/100</span>
        </div>
        <div style={{ height: 6, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{
            width: `${confidence}%`, height: '100%', borderRadius: 3,
            background: `linear-gradient(90deg, ${p.color}, ${p.color}99)`,
            boxShadow: `0 0 8px ${p.color}60`,
            transition: 'width 0.8s ease',
          }} />
        </div>
      </div>

      {/* Short description */}
      <p style={{
        margin: 0, fontSize: '0.73rem', color: p.color, fontWeight: 600,
        fontStyle: 'italic',
      }}>
        {p.desc}
      </p>

      {/* Reasoning */}
      {reasoning && (
        <div style={{
          background: 'rgba(0,0,0,0.2)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: 'var(--radius-sm)',
          padding: '10px 12px',
        }}>
          <p style={{
            margin: 0, fontSize: '0.78rem',
            color: 'var(--text-secondary)', lineHeight: 1.65,
          }}>
            {reasoning}
          </p>
        </div>
      )}
    </div>
  );
};

export default BehaviorProfileBadge;
