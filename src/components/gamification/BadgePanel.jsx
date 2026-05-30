import React from 'react';
import { BADGES } from '../../utils/badgeEngine.js';

export default function BadgePanel({ badges, onClose }) {
  return (
    <div className="feedback-overlay" onClick={onClose}>
      <div className="feedback-card" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--accent-gold)', marginBottom: '1rem' }}>
          🏆 Your Badges
        </h3>
        <div className="badge-grid">
          {BADGES.map(b => {
            const unlocked = badges.includes(b.id);
            return (
              <div key={b.id} className={`badge-item ${unlocked ? 'unlocked' : ''}`} title={b.desc}>
                <div className="badge-icon" style={{ filter: unlocked ? 'none' : 'grayscale(1) opacity(0.4)' }}>{b.icon}</div>
                <div className="badge-name">{b.name}</div>
              </div>
            );
          })}
        </div>
        <button className="btn-secondary" style={{ marginTop: '1rem', width: '100%' }} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
