import React, { useState, useEffect } from 'react';
import { narrate, stopNarration } from '../../utils/audio.js';
import { wonderNarration } from '../../utils/narration.js';

const BALLOON_DATA = [
  { id: 0, emoji: '🎈', color: '#ef4444', label: 'Red',    count: 3, group: 'red' },
  { id: 1, emoji: '🎈', color: '#3b82f6', label: 'Blue',   count: 4, group: 'blue' },
  { id: 2, emoji: '🎈', color: '#eab308', label: 'Yellow', count: 2, group: 'yellow' },
];

function generateBalloons() {
  const balloons = [];
  let idx = 0;
  BALLOON_DATA.forEach((type) => {
    for (let i = 0; i < type.count; i++) {
      balloons.push({
        id: idx++,
        emoji: type.emoji,
        color: type.color,
        group: type.group,
        left: 10 + Math.random() * 80,
        top: 10 + Math.random() * 70,
        delay: Math.random() * 2,
        dur: 2.5 + Math.random() * 1.5,
        popped: false,
      });
    }
  });
  return balloons;
}

function BalloonIcon({ color = '#ef4444', size = 36, className = '' }) {
  // Simple SVG balloon so we can control colour across platforms
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="32" cy="22" rx="16" ry="18" fill={color} />
      <ellipse cx="24" cy="16" rx="5" ry="3" fill="rgba(255,255,255,0.35)" />
      <path d="M32 40 C30 44, 30 52, 32 56" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function WonderPhase({ state, dispatch, goToPhase, completePhase }) {
  const [balloons, setBalloons] = useState(generateBalloons);
  const [revealed, setRevealed] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    narrate(wonderNarration(), state.audioEnabled);
    return () => stopNarration();
  }, [state.audioEnabled]);

  const popBalloon = (id) => {
    setBalloons(prev => prev.map(b => b.id === id ? { ...b, popped: true } : b));
  };

  const poppedCount = balloons.filter(b => b.popped).length;
  const allPopped = poppedCount === balloons.length;

  const handleReveal = () => setRevealed(true);

  const handleContinue = () => {
    completePhase('wonder');
    goToPhase('story');
  };

  const OPTIONS = [7, 8, 9, 10];

  return (
    <div className="flex-col flex-center gap-2 w-full">
      <div className="phase-chip">🔍 Phase 1 — Wonder</div>

      <h2 className="section-title" style={{ fontSize: 'clamp(1.4rem,3.5vw,2rem)' }}>
        Jake's <span className="highlight">Balloons</span>! 🎈
      </h2>

      {/* Mascot question */}
      <div className="mascot-row" style={{ justifyContent: 'center' }}>
        <div className="mascot-avatar">🤖</div>
        <div className="mascot-bubble" style={{ borderRadius: '1rem 1rem 1rem 0.25rem' }}>
          Jake has three red balloons, four blue ones, and two yellow ones. How many balloons in all?
        </div>
      </div>

      {/* Balloon groups */}
      <div className="balloon-count-row">
        {BALLOON_DATA.map(type => (
          <div className="balloon-group" key={type.group}>
            <div className="balloon-group-label">{type.label}</div>
            <div className="balloon-group-count" style={{ color: type.color, display: 'flex', gap: 6, justifyContent: 'center', alignItems: 'center' }}>
              {Array.from({ length: type.count }).map((_, i) => (
                <BalloonIcon key={i} color={type.color} size={28} />
              ))}
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-muted)', marginTop: 4 }}>
              {type.count}
            </div>
          </div>
        ))}
      </div>

      {/* Balloon pop area */}
      <div className="card w-full" style={{ padding: '1rem' }}>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.75rem' }}>
          🖱️ Pop all the balloons to count them! ({poppedCount}/{balloons.length} popped)
        </p>
        <div className="balloon-area">
          {balloons.map(b => (
            !b.popped && (
              <span
                key={b.id}
                className="balloon"
                style={{
                  left: `${b.left}%`,
                  top: `${b.top}%`,
                  animationDuration: `${b.dur}s`,
                  animationDelay: `${b.delay}s`,
                    fontSize: '2.2rem',
                }}
                onClick={() => popBalloon(b.id)}
                role="button"
                aria-label={`Pop ${b.group} balloon`}
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && popBalloon(b.id)}
              >
                  <BalloonIcon color={b.color} size={36} />
              </span>
            )
          ))}
          {allPopped && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontSize: '2rem' }}>🎉</span>
              <span style={{ fontWeight: 800, color: 'var(--accent-gold)', fontSize: '1.1rem' }}>All popped! You counted {balloons.length}!</span>
            </div>
          )}
        </div>
      </div>

      {/* Mystery question */}
      <div className="card w-full" style={{ textAlign: 'center' }}>
        <div className="question-highlight">
          ✨ "How many balloons does Jake have in all?" ✨
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem' }}>
          Jake has <strong style={{ color: 'var(--accent-gold)' }}>3</strong> red +{' '}
          <strong style={{ color: 'var(--accent-blue)' }}>4</strong> blue +{' '}
          <strong style={{ color: '#eab308' }}>2</strong> yellow balloons.
        </p>

        {!revealed ? (
          <div className="mcq-grid" style={{ maxWidth: 320, margin: '0 auto' }}>
            {OPTIONS.map(opt => (
              <button
                key={opt}
                className={`mcq-btn ${selected === opt ? (opt === 9 ? 'correct' : 'incorrect') : ''}`}
                onClick={() => { setSelected(opt); if (opt === 9) handleReveal(); else setTimeout(handleReveal, 800); }}
                disabled={selected !== null}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <div style={{ animation: 'fadeIn 0.4s ease' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎈</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--accent-green)', marginBottom: '0.25rem' }}>
              3 + 4 + 2 = 9!
            </div>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.9rem' }}>
              Jake has <strong style={{ color: 'white' }}>9 balloons</strong> altogether!
            </p>
          </div>
        )}
      </div>

      {revealed && (
        <button className="btn-primary" onClick={handleContinue} style={{ marginTop: '0.5rem' }}>
          📖 Continue to Story →
        </button>
      )}
    </div>
  );
}
