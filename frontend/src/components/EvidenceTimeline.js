import React from 'react';
import { Eye, AlertTriangle, Clock, Network, Layers } from 'lucide-react';

const eventColours = {
  'First Detection': { dot: '#06b6d4', line: '#06b6d410' },
  'Pattern Analysis': { dot: '#8b5cf6', line: '#8b5cf610' },
  'Threat Classified': { dot: '#f97316', line: '#f9731610' },
  'IP Blocked': { dot: '#ef4444', line: '#ef444410' },
  'Last Activity': { dot: '#eab308', line: '#eab30810' },
};

const EvidenceTimeline = ({ evidence = {}, ip, timestamp }) => {
  const { attackType, burstPattern, repeatCount, firstSeen, lastSeen, protocol, ports } = evidence;

  const events = [
    {
      label: 'First Detection',
      time: firstSeen ? new Date(firstSeen).toLocaleString() : 'N/A',
      detail: `Initial contact from ${ip}`,
      icon: Eye,
    },
    {
      label: 'Pattern Analysis',
      time: timestamp ? new Date(timestamp).toLocaleString() : 'N/A',
      detail: `Pattern: ${burstPattern || 'N/A'} · Protocol: ${protocol || 'TCP/IP'} · Ports: ${ports || 'N/A'}`,
      icon: Layers,
    },
    {
      label: 'Threat Classified',
      time: timestamp ? new Date(timestamp).toLocaleString() : 'N/A',
      detail: `Type: ${attackType || 'Unknown'} · Occurrences: ${repeatCount || 1}x`,
      icon: AlertTriangle,
    },
    {
      label: 'IP Blocked',
      time: timestamp ? new Date(timestamp).toLocaleString() : 'N/A',
      detail: 'Firewall rule applied via Windows netsh',
      icon: Network,
    },
    {
      label: 'Last Activity',
      time: lastSeen ? new Date(lastSeen).toLocaleString() : 'N/A',
      detail: `Most recent traffic observed from ${ip}`,
      icon: Clock,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {events.map((evt, idx) => {
        const col = eventColours[evt.label] || { dot: '#3b82f6', line: '#3b82f610' };
        const Icon = evt.icon;
        const isLast = idx === events.length - 1;

        return (
          <div key={evt.label} style={{ display: 'flex', gap: '14px', position: 'relative' }}>
            {/* Timeline line + dot */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
              <div style={{
                width: 32, height: 32,
                borderRadius: '50%',
                background: `${col.dot}18`,
                border: `2px solid ${col.dot}60`,
                boxShadow: `0 0 10px ${col.dot}40`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 1,
                flexShrink: 0,
              }}>
                <Icon size={13} color={col.dot} />
              </div>
              {!isLast && (
                <div style={{ width: 2, flexGrow: 1, minHeight: 24, background: `linear-gradient(to bottom, ${col.dot}50, transparent)`, margin: '2px 0' }} />
              )}
            </div>

            {/* Content */}
            <div style={{ paddingBottom: isLast ? 0 : 16, paddingTop: 4, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: col.dot }}>
                  {evt.label}
                </span>
                <span style={{
                  fontSize: '0.65rem', color: 'var(--text-muted)',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  padding: '1px 7px', borderRadius: '20px',
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                  {evt.time}
                </span>
              </div>
              <p style={{ margin: '3px 0 0', fontSize: '0.775rem', color: 'var(--text-secondary)' }}>
                {evt.detail}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default EvidenceTimeline;
