import React, { useState } from 'react';
import { Terminal, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';

const AttackFeed = ({ logs, onClear }) => {
  const [expanded, setExpanded] = useState(true);

  if (logs.length === 0) {
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '60px 20px',
        textAlign: 'center',
      }}>
        <Terminal size={32} color="var(--text-muted)" style={{ display: 'block', margin: '0 auto 12px' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
          No attack events yet. Launch a wave to see live feed.
        </p>
      </div>
    );
  }

  return (
    <div style={{
      background: 'var(--bg-primary)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      fontFamily: "'JetBrains Mono', monospace",
    }}>
      {/* Terminal header bar */}
      <div style={{
        padding: '10px 18px',
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: '10px',
      }}>
        {/* Traffic lights */}
        <div style={{ display: 'flex', gap: '5px' }}>
          {['#ef4444', '#eab308', '#22c55e'].map(c => (
            <span key={c} style={{ width: 11, height: 11, borderRadius: '50%', background: c, display: 'inline-block' }} />
          ))}
        </div>
        <Terminal size={13} color="var(--accent-green)" style={{ marginLeft: 4 }} />
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-green)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Live Attack Console
        </span>
        <span style={{
          marginLeft: 4,
          fontSize: '0.65rem', color: 'var(--text-muted)',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          padding: '1px 7px', borderRadius: '20px',
        }}>
          {logs.length} events
        </span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
          <button onClick={onClear} title="Clear log" style={{
            background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
            display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', padding: '3px 6px',
            borderRadius: 4, transition: 'color 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <Trash2 size={12} /> Clear
          </button>
          <button onClick={() => setExpanded(e => !e)} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
            display: 'flex', alignItems: 'center',
          }}>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* Log entries */}
      {expanded && (
        <div style={{ padding: '12px 18px', maxHeight: '520px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '3px' }}>
          {/* Cursor line */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '6px', opacity: 0.5 }}>
            <span style={{ color: '#22c55e', fontSize: '0.75rem' }}>guardian@soc:~$</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>tail -f /var/log/ids/attacks.log</span>
          </div>

          {logs.map((log, i) => {
            const isError  = log.includes('✗');
            const time     = log.match(/\[([^\]]+)\]/)?.[1] || '';
            const message  = log.replace(/^\[[^\]]+\]\s*/, '');
            return (
              <div key={i} style={{
                display: 'flex', gap: '10px', alignItems: 'flex-start',
                padding: '5px 0',
                borderBottom: i < logs.length - 1 ? '1px solid rgba(30,47,72,0.4)' : 'none',
                animation: i === 0 ? 'fadeInUp 0.25s ease' : 'none',
              }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.68rem', whiteSpace: 'nowrap', flexShrink: 0, marginTop: 1 }}>
                  [{time}]
                </span>
                <span style={{ color: isError ? '#ef4444' : '#22c55e', fontSize: '0.7rem', flexShrink: 0, marginTop: 1 }}>
                  {isError ? '✗' : '›'}
                </span>
                <p style={{
                  margin: 0, fontSize: '0.78rem',
                  color: isError ? '#fca5a5' : '#86efac',
                  lineHeight: 1.5,
                }}>
                  {message.replace('✗ ', '')}
                </p>
              </div>
            );
          })}

          {/* Blinking cursor */}
          <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
            <span style={{ color: '#22c55e', fontSize: '0.75rem' }}>guardian@soc:~$</span>
            <span style={{
              display: 'inline-block', width: 8, height: 14,
              background: '#22c55e', borderRadius: 1,
              animation: 'blink 1s step-end infinite',
            }} />
          </div>
        </div>
      )}

      <style>{`@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }`}</style>
    </div>
  );
};

export default AttackFeed;
