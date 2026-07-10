import React, { useState } from 'react';
import { BarChart2, FileText, Globe, ChevronUp, ChevronDown, Search } from 'lucide-react';

const severityColors = {
  Critical: { bg: 'rgba(239,68,68,0.15)',  text: '#fca5a5', border: 'rgba(239,68,68,0.3)' },
  High:     { bg: 'rgba(249,115,22,0.15)', text: '#fdba74', border: 'rgba(249,115,22,0.3)' },
  Medium:   { bg: 'rgba(234,179,8,0.15)',  text: '#fde047', border: 'rgba(234,179,8,0.3)' },
  Low:      { bg: 'rgba(34,197,94,0.15)',  text: '#86efac', border: 'rgba(34,197,94,0.3)' },
};

const ScoreBar = ({ score = 0 }) => {
  const pct = Math.min(score, 100);
  const col  = pct >= 80 ? '#ef4444' : pct >= 60 ? '#f97316' : pct >= 35 ? '#eab308' : '#22c55e';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ width: 70, height: 5, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: col, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: '0.72rem', fontFamily: "'JetBrains Mono', monospace", color: col, fontWeight: 700, minWidth: 22 }}>
        {pct}
      </span>
    </div>
  );
};

const Badge = ({ label }) => {
  const c = severityColors[label] || severityColors.High;
  return (
    <span style={{
      padding: '2px 9px', background: c.bg, border: `1px solid ${c.border}`,
      borderRadius: '20px', fontSize: '0.68rem', fontWeight: 700, color: c.text,
    }}>
      {label}
    </span>
  );
};

// Aggregate incidents by IP address
function aggregateByIP(incidents) {
  const map = {};
  for (const inc of incidents) {
    const ip = inc.ipAddress;
    if (!map[ip]) {
      map[ip] = {
        ip,
        count: 0,
        totalPackets: 0,
        maxThreatScore: 0,
        totalThreatScore: 0,
        maxSeverity: 'Low',
        lastSeen: inc.timestamp,
        firstSeen: inc.timestamp,
        blockedCount: 0,
        country: inc.geolocation?.country || 'Unknown',
        countryCode: inc.geolocation?.countryCode || '--',
        city: inc.geolocation?.city || 'Unknown',
        isp: inc.geolocation?.isp || 'Unknown',
        latestId: inc._id,
      };
    }
    const entry = map[ip];
    entry.count++;
    entry.totalPackets   += inc.packetCount   || 0;
    entry.totalThreatScore += inc.threatScore || 0;
    entry.maxThreatScore  = Math.max(entry.maxThreatScore, inc.threatScore || 0);
    if (inc.status === 'Blocked') entry.blockedCount++;

    // Track last/first seen
    if (new Date(inc.timestamp) > new Date(entry.lastSeen))  entry.lastSeen  = inc.timestamp;
    if (new Date(inc.timestamp) < new Date(entry.firstSeen)) entry.firstSeen = inc.timestamp;

    // Max severity
    const sev = ['Low', 'Medium', 'High', 'Critical'];
    if (sev.indexOf(inc.severity) > sev.indexOf(entry.maxSeverity)) entry.maxSeverity = inc.severity;

    // Keep latest incident ID for "View Report"
    if (new Date(inc.timestamp) >= new Date(entry.lastSeen)) entry.latestId = inc._id;
  }
  return Object.values(map).map(e => ({
    ...e,
    avgThreatScore: Math.round(e.totalThreatScore / e.count),
  }));
}

const IPOverview = ({ incidents, onViewReport }) => {
  const [search,  setSearch]  = useState('');
  const [sortKey, setSortKey] = useState('maxThreatScore');
  const [sortDir, setSortDir] = useState('desc');

  const rows = aggregateByIP(incidents);

  const filtered = rows
    .filter(r =>
      r.ip.includes(search) ||
      r.country.toLowerCase().includes(search.toLowerCase()) ||
      r.city.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (typeof av === 'string') { av = av.toLowerCase(); bv = bv.toLowerCase(); }
      if (av < bv) return sortDir === 'asc' ? -1 :  1;
      if (av > bv) return sortDir === 'asc' ?  1 : -1;
      return 0;
    });

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const SortIcon = ({ k }) => {
    if (sortKey !== k) return <ChevronUp size={11} color="var(--text-muted)" />;
    return sortDir === 'asc'
      ? <ChevronUp   size={11} color="var(--accent-blue)" />
      : <ChevronDown size={11} color="var(--accent-blue)" />;
  };

  const th = (key, label) => (
    <th onClick={() => toggleSort(key)} style={{
      padding: '11px 14px',
      fontSize: '0.68rem', fontWeight: 700,
      color: sortKey === key ? 'var(--accent-blue)' : 'var(--text-muted)',
      textTransform: 'uppercase', letterSpacing: '0.08em',
      cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap',
      background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)',
      textAlign: 'left',
    }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
        {label}<SortIcon k={key} />
      </span>
    </th>
  );

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      {/* Header bar */}
      <div style={{
        padding: '14px 18px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap',
        background: 'linear-gradient(90deg, rgba(139,92,246,0.06) 0%, transparent 100%)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <BarChart2 size={16} color="var(--accent-purple)" />
          <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700 }}>IP Intelligence Overview</h3>
          <span style={{
            background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)',
            color: 'var(--accent-purple)', fontSize: '0.68rem', fontWeight: 700,
            padding: '2px 8px', borderRadius: '20px',
          }}>
            {rows.length} unique IPs
          </span>
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={13} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            type="text"
            placeholder="Search IP, country, city..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              paddingLeft: '30px', paddingRight: '12px', paddingTop: '7px', paddingBottom: '7px',
              background: 'var(--bg-secondary)', border: '1px solid var(--border-bright)',
              borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
              fontSize: '0.78rem', outline: 'none', width: '220px', fontFamily: 'inherit',
            }}
          />
        </div>
      </div>

      {/* Summary stat bar */}
      {rows.length > 0 && (
        <div style={{
          padding: '10px 18px', borderBottom: '1px solid var(--border)',
          display: 'flex', gap: '24px', flexWrap: 'wrap',
          background: 'var(--bg-secondary)',
        }}>
          {[
            { label: 'Unique IPs',     value: rows.length },
            { label: 'Total Incidents', value: incidents.length },
            { label: 'Top Offender',   value: [...rows].sort((a,b) => b.count - a.count)[0]?.ip || '—', mono: true },
            { label: 'Highest Score',  value: Math.max(...rows.map(r => r.maxThreatScore)) },
          ].map(s => (
            <div key={s.label}>
              <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</p>
              <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: s.mono ? "'JetBrains Mono', monospace" : 'inherit' }}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
          <thead>
            <tr>
              {th('ip',            'IP Address')}
              {th('count',         'Incidents')}
              {th('totalPackets',  'Total Packets')}
              {th('avgThreatScore','Avg Score')}
              {th('maxThreatScore','Peak Score')}
              {th('maxSeverity',   'Max Severity')}
              {th('country',       'Origin')}
              {th('lastSeen',      'Last Seen')}
              <th style={{
                padding: '11px 14px', fontSize: '0.68rem', fontWeight: 700,
                color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em',
                background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', textAlign: 'left',
              }}>Report</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Globe size={28} color="var(--text-muted)" style={{ display: 'block', margin: '0 auto 10px' }} />
                  {incidents.length === 0 ? 'No incidents yet. Launch a wave to populate data.' : 'No IPs match your search.'}
                </td>
              </tr>
            ) : filtered.map((row, idx) => (
              <tr
                key={row.ip}
                style={{
                  borderBottom: '1px solid var(--border)',
                  background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}
              >
                <td style={{ padding: '12px 14px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
                  {row.ip}
                </td>
                <td style={{ padding: '12px 14px' }}>
                  <span style={{
                    background: row.count >= 5 ? 'rgba(239,68,68,0.15)' : 'rgba(59,130,246,0.1)',
                    border: `1px solid ${row.count >= 5 ? 'rgba(239,68,68,0.3)' : 'rgba(59,130,246,0.2)'}`,
                    color: row.count >= 5 ? '#fca5a5' : 'var(--accent-blue)',
                    padding: '2px 9px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: 700,
                  }}>
                    {row.count}×
                  </span>
                </td>
                <td style={{ padding: '12px 14px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--text-primary)', fontSize: '0.79rem' }}>
                  {row.totalPackets.toLocaleString()}
                </td>
                <td style={{ padding: '12px 14px' }}>
                  <ScoreBar score={row.avgThreatScore} />
                </td>
                <td style={{ padding: '12px 14px' }}>
                  <ScoreBar score={row.maxThreatScore} />
                </td>
                <td style={{ padding: '12px 14px' }}>
                  <Badge label={row.maxSeverity} />
                </td>
                <td style={{ padding: '12px 14px', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {row.city !== 'Unknown' ? `${row.city}, ${row.countryCode}` : row.country}
                </td>
                <td style={{ padding: '12px 14px', fontSize: '0.76rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {new Date(row.lastSeen).toLocaleString()}
                </td>
                <td style={{ padding: '12px 14px' }}>
                  <button
                    onClick={() => onViewReport && onViewReport(row.latestId)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '5px',
                      padding: '5px 12px',
                      background: 'rgba(139,92,246,0.12)',
                      border: '1px solid rgba(139,92,246,0.35)',
                      borderRadius: 'var(--radius-sm)',
                      color: '#a78bfa', fontSize: '0.72rem', fontWeight: 600,
                      cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(139,92,246,0.25)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(139,92,246,0.12)'; }}
                  >
                    <FileText size={12} /> View Report
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default IPOverview;
