import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Caught:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div style={{
        minHeight: '100vh',
        background: 'var(--bg-primary, #060b14)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Inter', sans-serif",
      }}>
        <div style={{
          maxWidth: 460, textAlign: 'center', padding: '48px 36px',
          background: 'var(--bg-card, #111927)',
          border: '1px solid var(--border, #1e2f48)',
          borderRadius: 16,
          boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
          animation: 'fadeInUp 0.4s ease',
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: 12,
            background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <AlertTriangle size={30} color="#ef4444" />
          </div>

          <h2 style={{
            margin: '0 0 10px', fontSize: '1.4rem', fontWeight: 800,
            color: 'var(--text-primary, #e2e8f0)',
          }}>
            Something went wrong
          </h2>

          <p style={{
            margin: '0 0 8px', fontSize: '0.88rem',
            color: 'var(--text-secondary, #94a3b8)', lineHeight: 1.6,
          }}>
            Network Guardian encountered an unexpected error. This usually resolves after a reload.
          </p>

          {this.state.error && (
            <pre style={{
              margin: '16px 0', padding: '12px 14px',
              background: 'var(--bg-secondary, #0d1626)',
              border: '1px solid var(--border, #1e2f48)',
              borderRadius: 8, textAlign: 'left',
              fontSize: '0.72rem', color: '#ef4444',
              fontFamily: "'JetBrains Mono', monospace",
              overflow: 'auto', maxHeight: 120, whiteSpace: 'pre-wrap',
            }}>
              {this.state.error.toString()}
            </pre>
          )}

          <button
            onClick={this.handleReload}
            style={{
              marginTop: 8, padding: '12px 28px',
              background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)',
              border: 'none', borderRadius: 8,
              color: 'white', fontSize: '0.88rem', fontWeight: 700,
              fontFamily: 'inherit', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 8,
              boxShadow: '0 4px 20px rgba(59,130,246,0.35)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 28px rgba(59,130,246,0.5)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(59,130,246,0.35)'; }}
          >
            <RefreshCw size={15} />
            Reload Dashboard
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
