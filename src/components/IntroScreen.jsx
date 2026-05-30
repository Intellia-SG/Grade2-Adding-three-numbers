import React, { useEffect } from 'react';
import { narrate, stopNarration, ask, encourage } from '../utils/audio.js';

const JOURNEY_STEPS = [
  { icon: '🔍', label: 'Wonder',   sub: 'A mystery question' },
  { icon: '📖', label: 'Story',    sub: 'See it in action' },
  { icon: '✏️', label: 'Simulate', sub: 'Build the concepts' },
  { icon: '🎮', label: 'Play',     sub: 'Gamified challenges' },
  { icon: '📓', label: 'Reflect',  sub: 'What did you learn?' },
];

export default function IntroScreen({ state, dispatch, goToPhase }) {
  useEffect(() => {
    narrate([
      ask("Jake has three red balloons, four blue ones, and two yellow ones. How many balloons in all?"),
      encourage("Can you count them all? Let's find out together!"),
    ], state.audioEnabled);
    return () => stopNarration();
  }, [state.audioEnabled]);

  return (
    <div className="flex-col flex-center gap-3 w-full" style={{ paddingTop: '1rem' }}>
      {/* Grade chip */}
      <div className="phase-chip">✦ Grade 2 Maths</div>

      {/* Hero title */}
      <h1 className="section-title" style={{ marginBottom: 0 }}>
        <span className="highlight">Adding</span> Three{' '}
        <span style={{ color: 'var(--accent-gold)' }}>Numbers</span>
      </h1>
      <p className="section-subtitle">Lesson 2.3 · Add within 100 using three addends</p>

      {/* Mascot row */}
      <div className="mascot-row" style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
        <div className="mascot-avatar" aria-hidden="true">🤖</div>
        <div className="mascot-bubble">Let's crack three-number adding! 🔢</div>
      </div>

      {/* Intro description */}
      <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontWeight: 600, maxWidth: 520, fontSize: '1rem', lineHeight: 1.65 }}>
        Learn to add three numbers at once, find the fastest strategies, and solve
        real-world challenges from Singapore hawker centres to school playgrounds!
      </p>

      {/* Journey map */}
      <div className="journey-map w-full">
        <div className="journey-map-title">YOUR LEARNING JOURNEY</div>
        <div className="journey-steps">
          {JOURNEY_STEPS.map((s, i) => (
            <React.Fragment key={s.label}>
              <div className="journey-step">
                <span className="step-icon">{s.icon}</span>
                <div className="step-label">
                  <strong>{s.label}</strong>
                  <span>{s.sub}</span>
                </div>
              </div>
              {i < JOURNEY_STEPS.length - 1 && <span className="journey-arrow">→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button
        className="btn-primary"
        style={{ fontSize: '1.15rem', padding: '1rem 2.5rem', marginTop: '0.5rem' }}
        onClick={() => goToPhase('wonder')}
      >
        🚀 Begin Your Journey!
      </button>

      {/* Feature cards */}
      <div className="feature-cards w-full" style={{ marginTop: '0.5rem' }}>
        <div className="feature-card">
          <div className="feature-card-icon">🎯</div>
          <div className="feature-card-label">100 Challenges</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">🔢</div>
          <div className="feature-card-label">Number Bonds</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">✨</div>
          <div className="feature-card-label">Badges & XP</div>
        </div>
      </div>
    </div>
  );
}
