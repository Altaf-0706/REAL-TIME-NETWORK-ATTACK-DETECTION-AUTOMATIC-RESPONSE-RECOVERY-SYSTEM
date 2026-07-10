import React from 'react';

const TabBar = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div style={{
      display: 'flex',
      gap: '2px',
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-md)',
      padding: '4px',
      marginBottom: '16px',
      flexWrap: 'wrap',
    }}>
      {tabs.map(({ key, label, icon: Icon, count }) => {
        const active = activeTab === key;
        return (
          <button
            key={key}
            onClick={() => onTabChange(key)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 18px',
              borderRadius: '7px',
              border: 'none',
              background: active
                ? 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))'
                : 'transparent',
              color: active ? '#fff' : 'var(--text-secondary)',
              fontSize: '0.83rem',
              fontWeight: active ? 700 : 500,
              cursor: 'pointer',
              transition: 'all 0.18s',
              boxShadow: active ? '0 2px 12px rgba(59,130,246,0.3)' : 'none',
              flex: '0 0 auto',
              fontFamily: 'inherit',
            }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-hover)'; }}
            onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
          >
            <Icon size={15} />
            {label}
            {count !== undefined && (
              <span style={{
                minWidth: 20,
                height: 20,
                borderRadius: '10px',
                background: active ? 'rgba(255,255,255,0.25)' : 'var(--bg-card)',
                border: active ? 'none' : '1px solid var(--border)',
                color: active ? '#fff' : 'var(--text-muted)',
                fontSize: '0.65rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 5px',
              }}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default TabBar;
