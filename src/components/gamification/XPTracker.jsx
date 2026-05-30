import React from 'react';

export default function XPTracker({ xp }) {
  const level = Math.floor(xp / 100) + 1;
  const pct = (xp % 100);
  return (
    <div className="xp-bar-wrap" title={`${xp} XP — Level ${level}`}>
      <span style={{ color: 'var(--accent-gold)', fontSize: '0.82rem' }}>⚡{xp}</span>
      <div className="xp-bar-track">
        <div className="xp-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Lv{level}</span>
    </div>
  );
}
