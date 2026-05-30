import React from 'react';

export default function ThreePartBond({ a, b, c, whole, filledA, filledB, filledC, filledWhole, labelA, labelB, labelC }) {
  return (
    <div className="bond-container">
      <div className={`bond-whole ${filledWhole ? 'filled' : ''}`}>
        {filledWhole ? whole : '?'}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 0, height: '2rem', width: '14rem', position: 'relative' }}>
        <svg width="224" height="32" style={{ position: 'absolute', top: 0, left: 0 }}>
          <line x1="112" y1="0" x2="28" y2="32" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
          <line x1="112" y1="0" x2="112" y2="32" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
          <line x1="112" y1="0" x2="196" y2="32" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
        </svg>
      </div>
      <div className="bond-parts-row">
        <div style={{ textAlign: 'center' }}>
          <div className={`bond-part ${filledA ? 'filled' : ''}`}>{filledA ? a : '?'}</div>
          {labelA && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, marginTop: 2 }}>{labelA}</div>}
        </div>
        <div style={{ textAlign: 'center' }}>
          <div className={`bond-part ${filledB ? 'filled' : ''}`}>{filledB ? b : '?'}</div>
          {labelB && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, marginTop: 2 }}>{labelB}</div>}
        </div>
        <div style={{ textAlign: 'center' }}>
          <div className={`bond-part ${filledC ? 'filled' : ''}`}>{filledC ? c : '?'}</div>
          {labelC && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, marginTop: 2 }}>{labelC}</div>}
        </div>
      </div>
    </div>
  );
}
