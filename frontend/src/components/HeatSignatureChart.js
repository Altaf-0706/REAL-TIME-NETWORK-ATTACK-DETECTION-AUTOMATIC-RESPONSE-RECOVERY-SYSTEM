import React from 'react';

const PATTERN_COLORS = {
  'Ramping Up':   '#ef4444',
  'Ramping Down': '#22c55e',
  'Flat':         '#3b82f6',
  'Erratic':      '#f97316',
  'Single Hit':   '#64748b',
};

const PATTERN_ICONS = {
  'Ramping Up':   '↗',
  'Ramping Down': '↘',
  'Flat':         '→',
  'Erratic':      '⇝',
  'Single Hit':   '·',
};

/* ── Mini SVG bar chart for packet rhythm ─────────────────────────── */
const RhythmChart = ({ packets, color }) => {
  if (!packets || packets.length === 0) return null;

  const W = 100, H = 48;
  const max  = Math.max(...packets, 1);
  const barW = Math.max(4, Math.floor((W - packets.length * 2) / packets.length));
  const gap  = 2;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: '100%', height: 'auto', overflow: 'visible' }}
      aria-label="Packet rhythm chart"
    >
      {packets.map((val, i) => {
        const barH  = Math.max(2, Math.round((val / max) * (H - 6)));
        const x     = i * (barW + gap);
        const y     = H - barH;
        const alpha = 0.4 + (val / max) * 0.6;
        return (
          <g key={i}>
            <rect
              x={x} y={y}
              width={barW} height={barH}
              rx={1}
              fill={color}
              opacity={alpha}
            />
            <rect
              x={x} y={y}
              width={barW} height={2}
              rx={1}
              fill={color}
              opacity={0.9}
            />
          </g>
        );
      })}
      {/* Baseline */}
      <line x1={0} y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
    </svg>
  );
};

const HeatSignatureChart = ({ heatSignature }) => {
  if (!heatSignature) return null;

  const { pattern = 'Single Hit', packetHistory = [], fingerprint = '' } = heatSignature;
  const color = PATTERN_COLORS[pattern] || '#64748b';
  const icon  = PATTERN_ICONS[pattern] || '·';

  return (
    <div style={{
      background: 'var(--bg-secondary)',
      border: `1px solid ${color}30`,
      borderRadius: 'var(--radius-md)',
      padding: '16px 18px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
        <div>
          <p style={{
            margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)',
            fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em',
          }}>
            Heat Signature
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
            <span style={{
              fontSize: '1.4rem', fontWeight: 800,
              color, lineHeight: 1, fontFamily: 'monospace',
            }}>
              {icon}
            </span>
            <span style={{ fontSize: '0.98rem', fontWeight: 800, color }}>
              {pattern}
            </span>
          </div>
        </div>

        {/* Packet count pill */}
        <span style={{
          padding: '3px 10px',
          background: `${color}15`, border: `1px solid ${color}30`,
          borderRadius: '20px', fontSize: '0.68rem', fontWeight: 700,
          color, fontFamily: "'JetBrains Mono', monospace",
          whiteSpace: 'nowrap',
        }}>
          {packetHistory.length} sample{packetHistory.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Rhythm chart */}
      {packetHistory.length > 0 && (
        <div>
          <p style={{
            margin: '0 0 6px', fontSize: '0.62rem',
            color: 'var(--text-muted)', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.08em',
          }}>
            Packet Volume Rhythm (oldest → newest)
          </p>
          <div style={{ position: 'relative' }}>
            <RhythmChart packets={packetHistory} color={color} />
            {/* Min / Max labels */}
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              marginTop: '4px', fontSize: '0.6rem',
              color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace",
            }}>
              <span>min {Math.min(...packetHistory)}</span>
              <span>max {Math.max(...packetHistory)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Fingerprint text */}
      {fingerprint && (
        <div style={{
          background: 'rgba(0,0,0,0.2)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: 'var(--radius-sm)',
          padding: '9px 12px',
        }}>
          <p style={{
            margin: 0, fontSize: '0.76rem',
            color: 'var(--text-secondary)', lineHeight: 1.65,
          }}>
            {fingerprint}
          </p>
        </div>
      )}
    </div>
  );
};

export default HeatSignatureChart;
