import React from 'react';

const shimmer = `
@keyframes ng-shimmer {
  0%   { background-position: -400px 0; }
  100% { background-position: 400px 0; }
}
`;

const Bar = ({ width, height = 14, radius = 6, mb = 0 }) => (
  <div style={{
    width, height, borderRadius: radius, marginBottom: mb,
    background: 'linear-gradient(90deg, var(--bg-hover) 25%, var(--border) 50%, var(--bg-hover) 75%)',
    backgroundSize: '800px 100%',
    animation: 'ng-shimmer 1.6s infinite ease-in-out',
  }} />
);

const CardSkeleton = () => (
  <div style={{
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)', padding: '18px 20px',
  }}>
    <Bar width="45%" height={10} mb={10} />
    <Bar width="60%" height={24} mb={8} />
    <Bar width="80%" height={8} />
  </div>
);

const TableRowSkeleton = () => (
  <div style={{
    display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
    gap: 12, padding: '14px 18px',
    borderBottom: '1px solid var(--border)',
  }}>
    <Bar width="70%" height={12} />
    <Bar width="50%" height={12} />
    <Bar width="40%" height={12} />
    <Bar width="60%" height={12} />
    <Bar width="55%" height={12} />
  </div>
);

const LoadingSkeleton = () => (
  <>
    <style>{shimmer}</style>
    <div style={{ maxWidth: 1600, margin: '0 auto', padding: '22px 22px 60px' }}>

      {/* Stat cards */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(178px, 1fr))',
        gap: 12, marginBottom: 22,
      }}>
        {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
      </section>

      {/* Main content area */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr minmax(280px, 365px)',
        gap: 18,
      }}>
        {/* Left: Table skeleton */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)', overflow: 'hidden',
        }}>
          {/* Tab bar skeleton */}
          <div style={{
            display: 'flex', gap: 4, padding: '10px 16px',
            borderBottom: '1px solid var(--border)',
          }}>
            {[100, 80, 90, 70].map((w, i) => (
              <Bar key={i} width={w} height={28} radius={6} />
            ))}
          </div>
          {/* Table header */}
          <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)' }}>
            <Bar width="30%" height={10} />
          </div>
          {/* Table rows */}
          {[...Array(6)].map((_, i) => <TableRowSkeleton key={i} />)}
        </div>

        {/* Right: Simulator skeleton */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)', padding: '20px',
        }}>
          <Bar width="55%" height={14} mb={16} />
          <Bar width="100%" height={40} mb={12} radius={8} />
          <Bar width="100%" height={40} mb={12} radius={8} />
          <Bar width="100%" height={40} mb={20} radius={8} />
          <Bar width="100%" height={44} radius={8} />
        </div>
      </div>
    </div>
  </>
);

export default LoadingSkeleton;
