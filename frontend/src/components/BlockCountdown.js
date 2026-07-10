import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const BlockCountdown = ({ blockExpiresAt, status }) => {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    if (status !== 'Blocked' || !blockExpiresAt) { setRemaining(null); return; }
    const tick = () => {
      const ms = new Date(blockExpiresAt) - Date.now();
      setRemaining(ms > 0 ? ms : null);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [blockExpiresAt, status]);

  const statusPill = (label, col) => (
    <span style={{
      padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 600,
      background: col.bg, border: `1px solid ${col.border}`, color: col.text,
    }}>{label}</span>
  );

  if (status === 'Unblocked') {
    return statusPill('Unblocked', { bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.3)', text: '#86efac' });
  }

  if (!remaining) {
    return statusPill('Blocked', { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)', text: '#fca5a5' });
  }

  const totalSecs = Math.ceil(remaining / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'nowrap' }}>
      {statusPill('Blocked', { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)', text: '#fca5a5' })}
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '3px',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '0.67rem', color: '#f97316', fontWeight: 600,
      }}>
        <Clock size={10} />{mins}:{String(secs).padStart(2, '0')}
      </span>
    </div>
  );
};

export default BlockCountdown;
