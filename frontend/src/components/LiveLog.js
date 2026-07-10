import React from 'react';
import { Terminal } from 'lucide-react';

const LiveLog = ({ logs }) => {
  if (logs.length === 0) return null;

  return (
    <div style={{
      background: 'var(--bg-primary)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 20px',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: '10px',
        background: 'var(--bg-card)',
      }}>
        <Terminal size={15} color="var(--accent-green)" />
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-green)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Live Attack Feed
        </span>
        <span style={{
          marginLeft: 'auto',
          fontSize: '0.65rem',
          color: 'var(--text-muted)',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          padding: '2px 8px',
          borderRadius: '20px',
        }}>
          {logs.length} events
        </span>
      </div>

      {/* Log body */}
      <div style={{
        padding: '12px 20px',
        maxHeight: '180px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
      }}>
        {logs.map((log, i) => {
          const isError = log.includes('✗');
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                padding: '4px 0',
                borderBottom: i < logs.length - 1 ? '1px solid rgba(30,47,72,0.5)' : 'none',
                animation: i === 0 ? 'fadeInUp 0.3s ease' : 'none',
              }}
            >
              <span style={{
                fontSize: '0.65rem',
                color: isError ? '#ef4444' : '#22c55e',
                marginTop: '1px',
                flexShrink: 0,
              }}>
                {isError ? '✗' : '›'}
              </span>
              <p style={{
                margin: 0,
                fontSize: '0.775rem',
                color: isError ? '#fca5a5' : '#86efac',
                fontFamily: "'JetBrains Mono', monospace",
                lineHeight: 1.5,
              }}>
                {log.replace('✗ ', '')}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LiveLog;
