import React from 'react';

const colours = [
  { max: 25,  stroke: '#22c55e', glow: '#22c55e' },
  { max: 50,  stroke: '#eab308', glow: '#eab308' },
  { max: 75,  stroke: '#f97316', glow: '#f97316' },
  { max: 100, stroke: '#ef4444', glow: '#ef4444' },
];

function getColour(score) {
  return colours.find(c => score <= c.max) || colours[colours.length - 1];
}

const ThreatScoreGauge = ({ score = 0, size = 160 }) => {
  const r         = (size / 2) - 14;
  const cx        = size / 2;
  const cy        = size / 2;
  const startAngle = -210;         // degrees — left side
  const totalArc   = 240;          // degrees span
  const pct        = Math.min(score, 100) / 100;
  const { stroke, glow } = getColour(score);

  // Convert polar to cartesian
  const polar = (angleDeg, radius) => {
    const a = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) };
  };

  // Build arc path
  const describeArc = (startDeg, endDeg, radius) => {
    const s   = polar(startDeg, radius);
    const e   = polar(endDeg,   radius);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${large} 1 ${e.x} ${e.y}`;
  };

  const endAngle  = startAngle + totalArc * pct;
  const trackPath = describeArc(startAngle, startAngle + totalArc, r);
  const fillPath  = pct > 0 ? describeArc(startAngle, endAngle, r) : null;

  const label = score >= 80 ? 'CRITICAL' : score >= 60 ? 'HIGH' : score >= 35 ? 'MEDIUM' : 'LOW';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <filter id="glow-gauge">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Track (background arc) */}
        <path d={trackPath} fill="none" stroke="#1e2f48" strokeWidth={10} strokeLinecap="round" />

        {/* Filled arc */}
        {fillPath && (
          <path
            d={fillPath}
            fill="none"
            stroke={stroke}
            strokeWidth={10}
            strokeLinecap="round"
            filter="url(#glow-gauge)"
            style={{ transition: 'stroke-dasharray 0.6s ease' }}
          />
        )}

        {/* Centre score */}
        <text x={cx} y={cy - 6} textAnchor="middle" fill={stroke} fontSize="28" fontWeight="800" fontFamily="Inter, sans-serif">
          {score}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="600" fontFamily="Inter, sans-serif" letterSpacing="0.1em">
          / 100
        </text>
      </svg>

      <span style={{
        fontSize: '0.65rem',
        fontWeight: 800,
        letterSpacing: '0.15em',
        color: stroke,
        background: `${stroke}18`,
        border: `1px solid ${stroke}40`,
        padding: '3px 12px',
        borderRadius: '20px',
      }}>
        {label} THREAT
      </span>
    </div>
  );
};

export default ThreatScoreGauge;
