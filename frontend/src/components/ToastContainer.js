import React, { useEffect } from 'react';
import { X, ShieldAlert, ShieldCheck, AlertTriangle, Info, Clock } from 'lucide-react';

const CONFIG = {
  block:   { icon: ShieldAlert,  bg: 'rgba(239,68,68,0.15)',  border: 'rgba(239,68,68,0.5)',  accent: '#ef4444', text: '#fca5a5' },
  success: { icon: ShieldCheck,  bg: 'rgba(34,197,94,0.12)',  border: 'rgba(34,197,94,0.4)',  accent: '#22c55e', text: '#86efac' },
  warning: { icon: AlertTriangle,bg: 'rgba(234,179,8,0.12)',  border: 'rgba(234,179,8,0.4)',  accent: '#eab308', text: '#fde047' },
  info:    { icon: Info,         bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.4)', accent: '#3b82f6', text: '#93c5fd' },
  timer:   { icon: Clock,        bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.4)', accent: '#f97316', text: '#fdba74' },
};

const Toast = ({ toast, onDismiss }) => {
  const c = CONFIG[toast.type] || CONFIG.info;
  const Icon = c.icon;

  useEffect(() => {
    const id = setTimeout(() => onDismiss(toast.id), toast.duration || 4500);
    return () => clearTimeout(id);
  }, [toast.id, toast.duration, onDismiss]);

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: '10px',
      padding: '12px 14px',
      background: 'var(--bg-card)',
      border: `1px solid ${c.border}`,
      borderLeft: `3px solid ${c.accent}`,
      borderRadius: 'var(--radius-md)',
      boxShadow: `0 8px 28px rgba(0,0,0,0.35), inset 0 0 40px ${c.bg}`,
      minWidth: 280, maxWidth: 380,
      animation: 'fadeInUp 0.3s ease',
      backdropFilter: 'blur(10px)',
    }}>
      <div style={{
        width: 30, height: 30, borderRadius: '6px', flexShrink: 0,
        background: c.bg, border: `1px solid ${c.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={14} color={c.accent} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        {toast.title && (
          <p style={{ margin: '0 0 2px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {toast.title}
          </p>
        )}
        <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
          {toast.message}
        </p>
      </div>
      <button onClick={() => onDismiss(toast.id)} style={{
        background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
        padding: '2px', flexShrink: 0, display: 'flex', alignItems: 'center',
        borderRadius: 4, transition: 'color 0.15s',
      }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
      >
        <X size={13} />
      </button>
    </div>
  );
};

const ToastContainer = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null;
  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 9000,
      display: 'flex', flexDirection: 'column-reverse', gap: '8px',
      pointerEvents: 'none',
    }}>
      {toasts.map(t => (
        <div key={t.id} style={{ pointerEvents: 'all' }}>
          <Toast toast={t} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
