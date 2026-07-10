import React, { useState } from 'react';
import { Globe, Clock, Shield, ChevronUp, ChevronDown, Search, FileText, Download } from 'lucide-react';
import BlockCountdown from './BlockCountdown';

const SEVERITY_FILTERS = ['All', 'Critical', 'High', 'Medium', 'Low'];
const SEVERITY_PILL_COLORS = {
  Critical: { active: '#ef4444', bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)', text: '#fca5a5' },
  High:     { active: '#f97316', bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.3)', text: '#fdba74' },
  Medium:   { active: '#eab308', bg: 'rgba(234,179,8,0.12)', border: 'rgba(234,179,8,0.3)', text: '#fde047' },
  Low:      { active: '#22c55e', bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.3)', text: '#86efac' },
};
const severityColors = {
  Critical: { bg: 'rgba(239,68,68,0.15)',  text: '#fca5a5', border: 'rgba(239,68,68,0.3)' },
  High:     { bg: 'rgba(249,115,22,0.15)', text: '#fdba74', border: 'rgba(249,115,22,0.3)' },
  Medium:   { bg: 'rgba(234,179,8,0.15)',  text: '#fde047', border: 'rgba(234,179,8,0.3)' },
  Low:      { bg: 'rgba(34,197,94,0.15)',  text: '#86efac', border: 'rgba(34,197,94,0.3)' },
};

const ScoreBar = ({ score = 0 }) => {
  const pct = Math.min(score, 100);
  const col = pct >= 80 ? '#ef4444' : pct >= 60 ? '#f97316' : pct >= 35 ? '#eab308' : '#22c55e';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
      <div style={{ width: 58, height: 5, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: col, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: '0.71rem', fontFamily: "'JetBrains Mono',monospace", color: col, fontWeight: 700 }}>{pct}</span>
    </div>
  );
};

const Badge = ({ label, colorMap }) => {
  const c = colorMap[label] || { bg: '#1e293b', text: '#94a3b8', border: '#2a3f60' };
  return (
    <span style={{ padding: '3px 9px', background: c.bg, border: `1px solid ${c.border}`, borderRadius: '20px', fontSize: '0.69rem', fontWeight: 600, color: c.text }}>
      {label}
    </span>
  );
};

const exportCSV = (incidents) => {
  const headers = ['IP Address','Timestamp','Packets','Threat Score','Severity','Status','Country','City','ISP','Attack Type'];
  const rows = incidents.map(i => [
    i.ipAddress,
    new Date(i.timestamp).toLocaleString(),
    i.packetCount || 0,
    i.threatScore  || 0,
    i.severity     || 'High',
    i.status,
    i.geolocation?.country || 'Unknown',
    i.geolocation?.city    || 'Unknown',
    i.geolocation?.isp     || 'Unknown',
    i.digitalEvidence?.attackType || 'N/A',
  ].map(v => `"${String(v).replace(/"/g, '""')}"`));
  const csv  = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `incidents_${new Date().toISOString().split('T')[0]}.csv` });
  a.click();
  URL.revokeObjectURL(url);
};

const IncidentsTable = ({ incidents, onViewReport }) => {
  const [search,         setSearch]         = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [sortKey,        setSortKey]        = useState('timestamp');
  const [sortDir,        setSortDir]        = useState('desc');

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const filtered = incidents
    .filter(i => severityFilter === 'All' || i.severity === severityFilter)
    .filter(i =>
      (i.ipAddress?.toLowerCase().includes(search.toLowerCase())) ||
      (i.status?.toLowerCase().includes(search.toLowerCase())) ||
      (i.geolocation?.country?.toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (sortKey === 'packetCount' || sortKey === 'threatScore') { av = Number(av); bv = Number(bv); }
      if (sortKey === 'timestamp') { av = new Date(av); bv = new Date(bv); }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ?  1 : -1;
      return 0;
    });

  const SortIcon = ({ k }) => {
    if (sortKey !== k) return <ChevronUp size={11} color="var(--text-muted)" />;
    return sortDir === 'asc' ? <ChevronUp size={11} color="var(--accent-blue)" /> : <ChevronDown size={11} color="var(--accent-blue)" />;
  };

  const th = (key, label, Icon) => (
    <th onClick={() => toggleSort(key)} style={{
      padding: '11px 14px', fontSize: '0.68rem', fontWeight: 700,
      color: sortKey === key ? 'var(--accent-blue)' : 'var(--text-muted)',
      textTransform: 'uppercase', letterSpacing: '0.08em',
      cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap',
      background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', textAlign: 'left',
    }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
        {Icon && <Icon size={11} style={{ verticalAlign: 'middle' }} />}{label}<SortIcon k={key} />
      </span>
    </th>
  );

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>

      {/* Header row */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Shield size={15} color="var(--accent-blue)" />
          <h3 style={{ margin: 0, fontSize: '0.93rem', fontWeight: 700 }}>Incident Log</h3>
          <span style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', color: 'var(--accent-blue)', fontSize: '0.67rem', fontWeight: 700, padding: '2px 8px', borderRadius: '20px' }}>
            {incidents.length} total
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={12} color="var(--text-muted)" style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: '28px', paddingRight: '10px', paddingTop: '6px', paddingBottom: '6px', background: 'var(--bg-secondary)', border: '1px solid var(--border-bright)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: '0.78rem', outline: 'none', width: '170px', fontFamily: 'inherit' }}
            />
          </div>
          {/* CSV Export */}
          <button onClick={() => exportCSV(filtered)} style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 12px',
            background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 'var(--radius-sm)',
            color: '#22c55e', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(34,197,94,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(34,197,94,0.1)'}
          >
            <Download size={12} /> Export CSV
          </button>
        </div>
      </div>

      {/* Severity filter pills */}
      <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)', display: 'flex', gap: '6px', flexWrap: 'wrap', background: 'var(--bg-secondary)' }}>
        {SEVERITY_FILTERS.map(f => {
          const active = severityFilter === f;
          const col = SEVERITY_PILL_COLORS[f];
          const count = f === 'All' ? incidents.length : incidents.filter(i => i.severity === f).length;
          return (
            <button key={f} onClick={() => setSeverityFilter(f)} style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              padding: '4px 11px', borderRadius: '20px', border: 'none', cursor: 'pointer',
              background: active ? (col ? col.active : 'var(--accent-blue)') : 'var(--bg-card)',
              color: active ? '#fff' : (col ? col.text : 'var(--text-muted)'),
              fontSize: '0.72rem', fontWeight: active ? 700 : 500,
              transition: 'all 0.15s', fontFamily: 'inherit',
              boxShadow: active && col ? `0 0 10px ${col.active}50` : 'none',
              border: active ? 'none' : `1px solid var(--border)`,
            }}>
              {f}
              <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '10px', padding: '0 5px', fontSize: '0.65rem' }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
          <thead>
            <tr>
              {th('ipAddress',   'IP Address', Globe)}
              {th('timestamp',   'Timestamp',  Clock)}
              {th('packetCount', 'Packets',    null)}
              {th('threatScore', 'Score',      null)}
              {th('severity',    'Severity',   null)}
              <th style={{ padding: '11px 14px', fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', textAlign: 'left', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>Status</th>
              {th('geolocation.country', 'Origin', null)}
              <th style={{ padding: '11px 14px', fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', textAlign: 'left', letterSpacing: '0.08em' }}>Report</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Shield size={28} color="var(--text-muted)" style={{ display: 'block', margin: '0 auto 10px' }} />
                {incidents.length === 0 ? 'No incidents detected — system nominal.' : 'No results match your filter.'}
              </td></tr>
            ) : filtered.map((incident, idx) => (
              <tr key={incident._id} style={{ borderBottom: '1px solid var(--border)', background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}
              >
                <td style={{ padding: '11px 14px', fontFamily: "'JetBrains Mono',monospace", fontSize: '0.79rem', color: 'var(--accent-cyan)' }}>
                  {incident.isEscalated && <span style={{ fontSize: '0.6rem', background: 'rgba(239,68,68,0.2)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.4)', borderRadius: 3, padding: '1px 4px', marginRight: 5, fontWeight: 700 }}>ESC</span>}
                  {incident.ipAddress}
                </td>
                <td style={{ padding: '11px 14px', color: 'var(--text-secondary)', fontSize: '0.77rem', whiteSpace: 'nowrap' }}>
                  {new Date(incident.timestamp).toLocaleString()}
                </td>
                <td style={{ padding: '11px 14px', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text-primary)', fontSize: '0.79rem' }}>
                  {(incident.packetCount || 0).toLocaleString()}
                </td>
                <td style={{ padding: '11px 14px' }}><ScoreBar score={incident.threatScore || 0} /></td>
                <td style={{ padding: '11px 14px' }}><Badge label={incident.severity || 'High'} colorMap={severityColors} /></td>
                <td style={{ padding: '11px 14px' }}>
                  <BlockCountdown status={incident.status} blockExpiresAt={incident.blockExpiresAt} />
                </td>
                <td style={{ padding: '11px 14px', fontSize: '0.77rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {incident.geolocation?.city && incident.geolocation.city !== 'Unknown'
                    ? `${incident.geolocation.city}, ${incident.geolocation.countryCode}`
                    : '—'}
                </td>
                <td style={{ padding: '11px 14px' }}>
                  <button onClick={() => onViewReport && onViewReport(incident._id)} style={{
                    display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 11px',
                    background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.35)', borderRadius: 'var(--radius-sm)',
                    color: '#a78bfa', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,92,246,0.25)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(139,92,246,0.12)'}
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

export default IncidentsTable;
