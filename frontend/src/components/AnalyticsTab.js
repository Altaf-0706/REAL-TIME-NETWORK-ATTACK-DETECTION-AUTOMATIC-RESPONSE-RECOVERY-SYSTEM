import React, { useMemo } from 'react';
import { TrendingUp, Globe, Zap, BarChart2, AlertTriangle } from 'lucide-react';
import WorldAttackMap from './WorldAttackMap';

/* ── Helpers ────────────────────────────────────────────────────────── */
function groupByWindow(incidents, windowMins = 2, totalWindows = 20) {
  const now = Date.now();
  const windows = Array.from({ length: totalWindows }, (_, i) => {
    const minsAgo = (totalWindows - i) * windowMins;
    const label = minsAgo >= 60
      ? `${Math.floor(minsAgo / 60)}h`
      : `${minsAgo}m`;
    return { label, count: 0 };
  });
  incidents.forEach(inc => {
    const minsAgo = (now - new Date(inc.timestamp)) / 60000;
    const idx = Math.floor(minsAgo / windowMins);
    if (idx >= 0 && idx < totalWindows) {
      windows[totalWindows - 1 - idx].count++;
    }
  });
  return windows;
}

function countBy(incidents, key, subKey) {
  const map = {};
  incidents.forEach(inc => {
    const val = subKey ? inc[key]?.[subKey] : inc[key];
    if (!val || val === 'Unknown') return;
    map[val] = (map[val] || 0) + 1;
  });
  return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6);
}

/* ── SVG Line Chart ─────────────────────────────────────────────────── */
const LineChart = ({ data, color = '#3b82f6' }) => {
  const W = 560, H = 120;
  const PL = 34, PR = 12, PT = 8, PB = 28;
  const iW = W - PL - PR, iH = H - PT - PB;
  const maxVal = Math.max(...data.map(d => d.count), 1);
  const toX = i => PL + (data.length < 2 ? iW / 2 : (i / (data.length - 1)) * iW);
  const toY = v => PT + iH - (v / maxVal) * iH;
  const pts = data.map((d, i) => ({ x: toX(i), y: toY(d.count) }));
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = pts.length > 1
    ? `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${(PT + iH).toFixed(1)} L${PL},${(PT + iH).toFixed(1)} Z`
    : '';
  const gradId = `ag_${color.replace('#', '')}`;
  const gridY = [0, 0.5, 1].map(f => ({ y: PT + iH * (1 - f), val: Math.round(maxVal * f) }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} aria-label="Attack timeline">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {gridY.map(({ y, val }) => (
        <g key={val}>
          <line x1={PL} y1={y} x2={W - PR} y2={y} stroke="#1e2f48" strokeWidth={1} strokeDasharray={val === 0 ? '0' : '3 4'} />
          <text x={PL - 4} y={y + 3.5} textAnchor="end" fill="#475569" fontSize={8} fontFamily="Inter,sans-serif">{val}</text>
        </g>
      ))}
      {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
      {linePath && (
        <path d={linePath} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 4px ${color}60)` }} />
      )}
      {pts.map((p, i) => data[i].count > 0 && (
        <circle key={i} cx={p.x} cy={p.y} r={3} fill={color} />
      ))}
      {data.map((d, i) => {
        if (i % Math.max(1, Math.floor(data.length / 7)) !== 0 && i !== data.length - 1) return null;
        return (
          <text key={i} x={toX(i)} y={H - 3} textAnchor="middle" fill="#475569" fontSize={7.5} fontFamily="Inter,sans-serif">
            {d.label}
          </text>
        );
      })}
    </svg>
  );
};

/* ── Horizontal bar ─────────────────────────────────────────────────── */
const HBar = ({ label, value, max, color, total }) => {
  const pct = max > 0 ? (value / max) * 100 : 0;
  const share = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-primary)', fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontFamily: "'JetBrains Mono', monospace" }}>
          {value} <span style={{ color: 'var(--text-muted)' }}>({share}%)</span>
        </span>
      </div>
      <div style={{ height: 7, background: 'var(--bg-secondary)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${pct}%`, borderRadius: 4,
          background: `linear-gradient(90deg, ${color}, ${color}aa)`,
          boxShadow: `0 0 8px ${color}60`,
          transition: 'width 0.6s ease',
        }} />
      </div>
    </div>
  );
};

/* ── Stat box ───────────────────────────────────────────────────────── */
const StatBox = ({ label, value, color, icon: Icon }) => (
  <div style={{
    background: 'var(--bg-secondary)', border: `1px solid ${color}30`,
    borderRadius: 'var(--radius-md)', padding: '14px 16px',
    display: 'flex', alignItems: 'center', gap: '12px',
  }}>
    <div style={{
      width: 36, height: 36, borderRadius: 8,
      background: `${color}15`, border: `1px solid ${color}30`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <Icon size={16} color={color} />
    </div>
    <div>
      <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
      <p style={{ margin: '2px 0 0', fontSize: '1.4rem', fontWeight: 800, color, lineHeight: 1 }}>{value}</p>
    </div>
  </div>
);

/* ── Main ───────────────────────────────────────────────────────────── */
const SEVERITY_COLORS = { Critical: '#ef4444', High: '#f97316', Medium: '#eab308', Low: '#22c55e' };
const COUNTRY_COLORS  = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f97316', '#22c55e', '#ec4899'];
const TYPE_COLORS     = ['#ef4444', '#f97316', '#eab308', '#3b82f6'];

const AnalyticsTab = ({ incidents }) => {
  const timeline   = useMemo(() => groupByWindow(incidents), [incidents]);
  const countries  = useMemo(() => countBy(incidents, 'geolocation', 'country'), [incidents]);
  const attackTypes= useMemo(() => countBy(incidents, 'digitalEvidence', 'attackType'), [incidents]);


  const maxCountry  = countries[0]?.[1] || 1;
  const maxType     = attackTypes[0]?.[1] || 1;
  const totalInc    = incidents.length;

  const criticalCount = incidents.filter(i => i.prediction === 'Critical' || i.severity === 'Critical').length;
  const avgScore      = totalInc ? Math.round(incidents.reduce((s, i) => s + (i.threatScore || 0), 0) / totalInc) : 0;
  const uniqueIPs     = new Set(incidents.map(i => i.ipAddress)).size;
  const topCountry    = countries[0]?.[0] || '—';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* World attack map */}
      <WorldAttackMap incidents={incidents} />

      {/* Summary stat boxes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
        <StatBox label="Total Events"     value={totalInc}      color="#3b82f6" icon={BarChart2} />
        <StatBox label="Unique IPs"       value={uniqueIPs}     color="#8b5cf6" icon={Globe} />
        <StatBox label="Critical Events"  value={criticalCount} color="#ef4444" icon={AlertTriangle} />
        <StatBox label="Avg Threat Score" value={avgScore}      color="#f97316" icon={TrendingUp} />
        <StatBox label="Top Origin"       value={topCountry}    color="#06b6d4" icon={Zap} />
      </div>

      {/* Timeline chart */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrendingUp size={14} color="var(--accent-blue)" />
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>Attack Timeline</span>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginLeft: 4 }}>— last 40 minutes (2-min windows)</span>
        </div>
        <div style={{ padding: '12px 18px 8px' }}>
          {incidents.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '24px 0' }}>No data yet</p>
            : <LineChart data={timeline} color="#3b82f6" />
          }
        </div>
      </div>

      {/* Two-column: Countries + Attack Types */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>

        {/* Country distribution */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '16px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Globe size={14} color="var(--accent-cyan)" />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>Top Source Countries</span>
          </div>
          {countries.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No geo data yet</p>
            : countries.map(([country, count], i) => (
              <HBar key={country} label={country} value={count} max={maxCountry} total={totalInc} color={COUNTRY_COLORS[i % COUNTRY_COLORS.length]} />
            ))
          }
        </div>

        {/* Attack type breakdown */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '16px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Zap size={14} color="var(--accent-red)" />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>Attack Types</span>
          </div>
          {attackTypes.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No type data yet</p>
            : attackTypes.map(([type, count], i) => (
              <HBar key={type} label={type} value={count} max={maxType} total={totalInc} color={TYPE_COLORS[i % TYPE_COLORS.length]} />
            ))
          }
        </div>
      </div>

      {/* Severity breakdown */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '16px 18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <AlertTriangle size={14} color="var(--accent-orange)" />
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>Severity Distribution</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
          {['Critical', 'High', 'Medium', 'Low'].map(sev => {
            const count = incidents.filter(i => i.severity === sev).length;
            const pct   = totalInc > 0 ? Math.round((count / totalInc) * 100) : 0;
            const color = SEVERITY_COLORS[sev];
            return (
              <div key={sev} style={{
                background: `${color}10`, border: `1px solid ${color}25`,
                borderRadius: 'var(--radius-sm)', padding: '12px 14px',
              }}>
                <p style={{ margin: '0 0 6px', fontSize: '0.68rem', color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{sev}</p>
                <p style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800, color, lineHeight: 1 }}>{count}</p>
                <div style={{ marginTop: 6, height: 4, background: 'var(--bg-secondary)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 2 }} />
                </div>
                <p style={{ margin: '4px 0 0', fontSize: '0.68rem', color: 'var(--text-muted)' }}>{pct}% of total</p>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default AnalyticsTab;
