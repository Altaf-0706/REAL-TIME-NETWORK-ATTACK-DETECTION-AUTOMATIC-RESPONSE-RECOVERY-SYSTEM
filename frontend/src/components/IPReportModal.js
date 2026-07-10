import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  X, Printer, ShieldAlert, MapPin, Search, Clock, FileText,
  Globe, Cpu, AlertTriangle, Lock, Copy, Check,
  Brain, Zap, Clock3, Activity, Eye,
} from 'lucide-react';
import ThreatScoreGauge      from './ThreatScoreGauge';
import GeoLocationCard       from './GeoLocationCard';
import EvidenceTimeline      from './EvidenceTimeline';
import BehaviorProfileBadge  from './BehaviorProfileBadge';
import HeatSignatureChart     from './HeatSignatureChart';

/* ── Highlight IP addresses in narrative text ─────────────────────────── */
function renderHighlightedText(text, ipAddress) {
  if (!text) return text;
  const escaped = ipAddress.replace(/\./g, '\\.');
  const parts = text.split(new RegExp(`(${escaped})`, 'g'));
  return parts.map((part, i) =>
    part === ipAddress
      ? <strong key={i} style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>{part}</strong>
      : part
  );
}

/* ── Header labels that get accent coloring ───────────────────────────── */
const SECTION_HEADERS = [
  'INCIDENT SUMMARY', 'ORIGIN INTELLIGENCE',
  'THREAT ASSESSMENT', 'AUTOMATED RESPONSE', 'ANALYST RECOMMENDATION',
];
const HEADER_COLORS = {
  'INCIDENT SUMMARY':       'var(--accent-orange)',
  'ORIGIN INTELLIGENCE':    'var(--accent-cyan)',
  'THREAT ASSESSMENT':      'var(--accent-red, #ef4444)',
  'AUTOMATED RESPONSE':     'var(--accent-blue)',
  'ANALYST RECOMMENDATION': 'var(--accent-green)',
};

/* ── Executive Summary component ─────────────────────────────────────── */
const NarrativeSection = ({ narrativeReport, ipAddress }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    if (!narrativeReport) return;
    navigator.clipboard.writeText(narrativeReport).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [narrativeReport]);

  const paragraphs = narrativeReport ? narrativeReport.split('\n\n') : [];

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      marginBottom: '16px',
    }}>
      {/* Header row */}
      <div style={{
        padding: '12px 20px',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'linear-gradient(90deg, rgba(99,102,241,0.1) 0%, transparent 100%)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FileText size={15} color="var(--accent-purple, #a78bfa)" />
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-purple, #a78bfa)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Executive Summary
          </span>
          <span style={{
            fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.1em',
            padding: '2px 8px', borderRadius: '20px',
            background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.35)',
            color: 'var(--accent-purple, #a78bfa)',
          }}>
            AI NARRATIVE
          </span>
        </div>
        {narrativeReport && (
          <button
            onClick={handleCopy}
            title="Copy report to clipboard"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '5px 12px',
              background: copied ? 'rgba(34,197,94,0.1)' : 'rgba(99,102,241,0.1)',
              border: `1px solid ${copied ? 'rgba(34,197,94,0.35)' : 'rgba(99,102,241,0.35)'}`,
              borderRadius: 'var(--radius-sm)',
              color: copied ? 'var(--accent-green)' : 'var(--accent-purple, #a78bfa)',
              fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied!' : 'Copy Report'}
          </button>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '20px' }}>
        {paragraphs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0, fontStyle: 'italic' }}>
            No narrative available for this incident. New incidents will include an auto-generated report.
          </p>
        ) : (
          paragraphs.map((para, idx) => {
            const headerMatch = SECTION_HEADERS.find(h => para.startsWith(h));
            if (headerMatch) {
              const rest = para.slice(headerMatch.length).replace(/^\s*[\u2014\-]\s*/, '\n').trim();
              const [firstLine, ...bodyLines] = rest.split('\n');
              const bodyText = bodyLines.join('\n').trim() || firstLine;
              return (
                <div key={idx} style={{ marginBottom: idx < paragraphs.length - 1 ? '18px' : 0 }}>
                  <div style={{
                    fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.12em',
                    color: HEADER_COLORS[headerMatch] || 'var(--accent-blue)',
                    textTransform: 'uppercase', marginBottom: '6px',
                    display: 'flex', alignItems: 'center', gap: '6px',
                  }}>
                    <span style={{ width: 3, height: 14, borderRadius: 2, background: HEADER_COLORS[headerMatch], display: 'inline-block', flexShrink: 0 }} />
                    {headerMatch}
                    {firstLine && !bodyLines.length && (
                      <span style={{ color: 'var(--text-muted)', fontWeight: 500, textTransform: 'none', letterSpacing: 0, fontSize: '0.72rem' }}>
                        — {firstLine}
                      </span>
                    )}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                    {renderHighlightedText(bodyText || firstLine, ipAddress)}
                  </p>
                </div>
              );
            }
            return (
              <p key={idx} style={{ margin: 0, marginBottom: idx < paragraphs.length - 1 ? '14px' : 0, fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                {renderHighlightedText(para, ipAddress)}
              </p>
            );
          })
        )}
      </div>
    </div>
  );
};

/* ── Section wrapper ──────────────────────────────────────────────────── */
const Section = ({ icon: Icon, title, color = 'var(--accent-blue)', children }) => (
  <div style={{
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    marginBottom: '16px',
  }}>
    <div style={{
      padding: '12px 20px',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', gap: '10px',
      background: `linear-gradient(90deg, ${color}0d 0%, transparent 100%)`,
    }}>
      <Icon size={15} color={color} />
      <span style={{ fontSize: '0.8rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        {title}
      </span>
    </div>
    <div style={{ padding: '20px' }}>
      {children}
    </div>
  </div>
);

/* ── Evidence field pair ─────────────────────────────────────────────── */
const EvidRow = ({ label, value, mono }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '9px 0', borderBottom: '1px solid rgba(30,47,72,0.5)',
    gap: '12px',
  }}>
    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, flexShrink: 0 }}>{label}</span>
    <span style={{
      fontSize: mono ? '0.78rem' : '0.82rem',
      color: 'var(--text-primary)',
      fontFamily: mono ? "'JetBrains Mono', monospace" : 'inherit',
      fontWeight: 500, textAlign: 'right',
    }}>
      {value ?? 'N/A'}
    </span>
  </div>
);

/* ── Status badge ────────────────────────────────────────────────────── */
const statusPalette = {
  Blocked:   { bg: 'rgba(239,68,68,0.15)',  border: 'rgba(239,68,68,0.4)',  text: '#fca5a5' },
  Unblocked: { bg: 'rgba(34,197,94,0.12)',  border: 'rgba(34,197,94,0.3)',  text: '#86efac' },
};
const predPalette = {
  Critical: { bg: 'rgba(239,68,68,0.15)',  border: 'rgba(239,68,68,0.4)',  text: '#fca5a5' },
  High:     { bg: 'rgba(249,115,22,0.15)', border: 'rgba(249,115,22,0.4)', text: '#fdba74' },
  Medium:   { bg: 'rgba(234,179,8,0.15)',  border: 'rgba(234,179,8,0.4)',  text: '#fde047' },
  Low:      { bg: 'rgba(34,197,94,0.12)',  border: 'rgba(34,197,94,0.3)',  text: '#86efac' },
};

const Pill = ({ label, palette }) => {
  const c = palette[label] || { bg: 'var(--bg-secondary)', border: 'var(--border)', text: 'var(--text-secondary)' };
  return (
    <span style={{
      padding: '4px 12px',
      background: c.bg, border: `1px solid ${c.border}`,
      borderRadius: '20px', fontSize: '0.72rem', fontWeight: 700, color: c.text,
      letterSpacing: '0.04em',
    }}>
      {label}
    </span>
  );
};

/* ══════════════════════════════════════════════════════════════════════ */
/*   MAIN MODAL                                                           */
/* ══════════════════════════════════════════════════════════════════════ */
const IPReportModal = ({ incident, onClose }) => {
  const overlayRef = useRef(null);

  /* Close on Escape */
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  /* Lock body scroll */
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  if (!incident) return null;

  const {
    ipAddress, timestamp, status, severity, threatScore, prediction,
    packetCount, geolocation, digitalEvidence, reportGeneratedAt,
    behaviorProfile, blockResistance, predictedNextAttack,
    heatSignature, deadZoneAlert,
  } = incident;

  /* ── Print handler ────────────────────────────────────────────────── */
  const handlePrint = () => window.print();

  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(6,11,20,0.92)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '24px 16px 40px',
        overflowY: 'auto',
        animation: 'fadeInUp 0.25s ease',
      }}
    >
      <div style={{
        width: '100%', maxWidth: '980px',
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-bright)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        boxShadow: '0 24px 80px rgba(0,0,0,0.7)',
      }}>

        {/* ── MODAL HEADER ──────────────────────────────────────────── */}
        <div style={{
          padding: '20px 28px',
          borderBottom: '1px solid var(--border)',
          background: 'linear-gradient(135deg, rgba(239,68,68,0.06) 0%, var(--bg-card) 100%)',
          display: 'flex', alignItems: 'center', gap: '14px',
          flexWrap: 'wrap',
        }}>
          {/* Icon */}
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: 'linear-gradient(135deg, #7f1d1d, #991b1b)',
            border: '1px solid rgba(239,68,68,0.4)',
            boxShadow: '0 0 20px rgba(239,68,68,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <ShieldAlert size={22} color="#fca5a5" />
          </div>

          {/* Title block */}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.01em' }}>
                Incident Investigation Report
              </h2>
              <Pill label={status} palette={statusPalette} />
              <Pill label={prediction || severity || 'High'} palette={predPalette} />
            </div>
            <p style={{
              margin: '4px 0 0',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 500,
            }}>
              {ipAddress}
            </p>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button onClick={handlePrint} style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '8px 16px',
              background: 'rgba(59,130,246,0.1)',
              border: '1px solid rgba(59,130,246,0.3)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--accent-blue)', fontSize: '0.8rem', fontWeight: 600,
              cursor: 'pointer',
            }}>
              <Printer size={14} /> Export / Print
            </button>
            <button onClick={onClose} style={{
              width: 36, height: 36,
              background: 'var(--bg-card)',
              border: '1px solid var(--border-bright)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--text-secondary)',
              transition: 'all 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.color = '#ef4444'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-bright)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── META BAR (report ID / timestamp) ─────────────────────── */}
        <div style={{
          padding: '10px 28px',
          background: 'var(--bg-primary)',
          borderBottom: '1px solid var(--border)',
          display: 'flex', gap: '24px', flexWrap: 'wrap',
        }}>
          {[
            { label: 'Incident ID', value: incident._id, mono: true },
            { label: 'Detected At', value: timestamp ? new Date(timestamp).toLocaleString() : 'N/A' },
            { label: 'Report Generated', value: reportGeneratedAt ? new Date(reportGeneratedAt).toLocaleString() : 'N/A' },
          ].map(item => (
            <div key={item.label}>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block' }}>
                {item.label}
              </span>
              <span style={{
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
                fontFamily: item.mono ? "'JetBrains Mono', monospace" : 'inherit',
              }}>
                {item.value}
              </span>
            </div>
          ))}
        </div>

        {/* ── BODY ──────────────────────────────────────────────────── */}
        <div style={{ padding: '24px 28px' }}>

          {/* Row 1: Threat Score + Geo */}
          <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '16px', marginBottom: '16px' }}>

            {/* Threat Score */}
            <Section icon={Cpu} title="Threat Score" color="var(--accent-orange)">
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <ThreatScoreGauge score={threatScore || 0} size={150} />
                <div style={{ width: '100%' }}>
                  <EvidRow label="Prediction" value={prediction || 'High'} />
                  <EvidRow label="Severity"   value={severity || 'High'} />
                  <EvidRow label="Packets"    value={(packetCount || 0).toLocaleString()} mono />
                </div>
              </div>
            </Section>

            {/* Geolocation */}
            <Section icon={Globe} title="Geolocation Intelligence" color="var(--accent-cyan)">
              <GeoLocationCard geo={geolocation || {}} />
            </Section>
          </div>

          {/* Row 2: Digital Evidence */}
          <Section icon={Search} title="Digital Evidence" color="var(--accent-purple)">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0 32px' }}>
              <div>
                <EvidRow label="Attack Type"   value={digitalEvidence?.attackType} />
                <EvidRow label="Burst Pattern" value={digitalEvidence?.burstPattern} />
                <EvidRow label="Repeat Count"  value={`${digitalEvidence?.repeatCount || 1}x offence`} />
              </div>
              <div>
                <EvidRow label="Protocol" value={digitalEvidence?.protocol} mono />
                <EvidRow label="Ports"    value={digitalEvidence?.ports}    mono />
                <EvidRow label="Firewall" value="netsh rule applied" />
              </div>
            </div>
          </Section>

          {/* Row 3: Attack Timeline */}
          <Section icon={Clock} title="Attack Timeline & Event Log" color="var(--accent-green)">
            <EvidenceTimeline
              evidence={digitalEvidence || {}}
              ip={ipAddress}
              timestamp={timestamp}
            />
          </Section>

          {/* ══ NOVEL INTELLIGENCE PANELS ══════════════════════════════ */}

          {/* Row 4: Behavioral Profile + Heat Signature */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <Section icon={Brain} title="Attacker Behavioral Profile" color="#8b5cf6">
              <BehaviorProfileBadge behaviorProfile={behaviorProfile} />
            </Section>
            <Section icon={Activity} title="Heat Signature Fingerprint" color="#f97316">
              <HeatSignatureChart heatSignature={heatSignature} />
            </Section>
          </div>

          {/* Row 5: Block Resistance + Predicted Next Attack */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>

            {/* Block Resistance */}
            <Section icon={Zap} title="Block Resistance Score" color="#ef4444">
              {blockResistance ? (() => {
                const lvl = blockResistance.level || 'Low';
                const score = blockResistance.score || 0;
                const colorMap = { Low: '#22c55e', Medium: '#eab308', High: '#f97316', Extreme: '#ef4444' };
                const c = colorMap[lvl] || '#22c55e';
                const nextBlock = blockResistance.adaptiveDuration === 0
                  ? 'PERMANENT'
                  : blockResistance.adaptiveDuration
                  ? `${blockResistance.adaptiveDuration}s`
                  : 'N/A';
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{
                        fontSize: '2rem', fontWeight: 900, color: c,
                        fontFamily: "'JetBrains Mono', monospace", lineHeight: 1,
                      }}>{score}</span>
                      <div>
                        <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Resistance Level</p>
                        <span style={{
                          padding: '2px 10px',
                          background: `${c}15`, border: `1px solid ${c}40`,
                          borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, color: c,
                        }}>{lvl}</span>
                      </div>
                    </div>
                    {/* Score bar */}
                    <div style={{ height: 6, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{
                        width: `${score}%`, height: '100%', borderRadius: 3,
                        background: `linear-gradient(90deg, ${c}, ${c}99)`,
                        boxShadow: `0 0 8px ${c}60`, transition: 'width 0.8s ease',
                      }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Adaptive Next Block</span>
                        <span style={{ color: c, fontFamily: "'JetBrains Mono'", fontWeight: 700 }}>{nextBlock}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Return Samples</span>
                        <span style={{ color: 'var(--text-primary)', fontFamily: "'JetBrains Mono'" }}>{(blockResistance.returnDelays || []).length} recorded</span>
                      </div>
                      {(blockResistance.returnDelays || []).length > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Avg Return Delay</span>
                          <span style={{ color: 'var(--text-primary)', fontFamily: "'JetBrains Mono'" }}>
                            {Math.round(blockResistance.returnDelays.reduce((a,b)=>a+b,0)/blockResistance.returnDelays.length)}s
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })() : <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>No resistance data yet</p>}
            </Section>

            {/* Predicted Next Attack */}
            <Section icon={Clock3} title="Predicted Next Attack" color="#06b6d4">
              {predictedNextAttack?.estimatedAt ? (() => {
                const eta  = new Date(predictedNextAttack.estimatedAt);
                const now  = new Date();
                const diff = eta - now;
                const isFuture = diff > 0;
                const mins = Math.round(Math.abs(diff) / 60000);
                const confColor = { High: '#22c55e', Medium: '#eab308', Low: '#94a3b8' }[predictedNextAttack.confidence] || '#94a3b8';
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{
                      background: 'rgba(6,182,212,0.08)',
                      border: '1px solid rgba(6,182,212,0.25)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '14px 16px', textAlign: 'center',
                    }}>
                      <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Estimated At</p>
                      <p style={{ margin: '4px 0 0', fontSize: '0.9rem', fontWeight: 700, color: '#06b6d4', fontFamily: "'JetBrains Mono', monospace" }}>
                        {eta.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p style={{ margin: '2px 0 0', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {eta.toLocaleDateString()}
                      </p>
                      <p style={{
                        margin: '8px 0 0', fontSize: '0.8rem', fontWeight: 700,
                        color: isFuture ? '#22c55e' : '#ef4444',
                      }}>
                        {isFuture ? `in ~${mins} min` : `${mins} min ago`}
                      </p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Avg Interval</span>
                        <span style={{ color: 'var(--text-primary)', fontFamily: "'JetBrains Mono'" }}>{predictedNextAttack.avgIntervalMinutes} min</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Prediction Confidence</span>
                        <span style={{ color: confColor, fontWeight: 700 }}>{predictedNextAttack.confidence}</span>
                      </div>
                    </div>
                  </div>
                );
              })() : (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <Clock3 size={28} color="var(--text-muted)" style={{ opacity: 0.4, display: 'block', margin: '0 auto 8px' }} />
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>Need 2+ incidents from same IP to predict</p>
                </div>
              )}
            </Section>
          </div>

          {/* Row 6: Dead Zone Alert */}
          {deadZoneAlert?.detected && (
            <div style={{
              background: 'rgba(239,68,68,0.08)',
              border: '2px solid rgba(239,68,68,0.5)',
              borderRadius: 'var(--radius-md)',
              padding: '18px 22px',
              marginBottom: '16px',
              display: 'flex', gap: '16px', alignItems: 'flex-start',
              animation: 'pulse 2s ease-in-out infinite',
            }}>
              <div style={{
                width: 42, height: 42, borderRadius: 10, flexShrink: 0,
                background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Eye size={20} color="#ef4444" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.06em' }}>⚠ Dead Zone Detected</span>
                  <span style={{
                    padding: '2px 9px',
                    background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)',
                    borderRadius: '20px', fontSize: '0.65rem', fontWeight: 700, color: '#fca5a5',
                  }}>TIMER-AWARE ATTACKER</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  This IP returned only{' '}
                  <strong style={{ color: '#fca5a5', fontFamily: "'JetBrains Mono'" }}>
                    {deadZoneAlert.returnedInSeconds}s
                  </strong>{' '}
                  after the firewall block expired (block was{' '}
                  <strong style={{ color: '#fca5a5', fontFamily: "'JetBrains Mono'" }}>
                    {deadZoneAlert.blockDurationWas}s
                  </strong>).
                  This strongly suggests the attacker is <strong style={{ color: '#fca5a5' }}>actively monitoring your block timer</strong> — a sign of a sophisticated, targeted threat actor.
                  Sync ratio: <strong style={{ color: '#fca5a5', fontFamily: "'JetBrains Mono'" }}>{deadZoneAlert.syncRatio}</strong>.
                </p>
              </div>
            </div>
          )}

          {/* Row 7: Executive Summary (Natural Language Report) */}
          <NarrativeSection narrativeReport={incident.narrativeReport} ipAddress={ipAddress} />

        </div>
      </div>
    </div>
  );
};

export default IPReportModal;
