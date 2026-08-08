import React from 'react';

const INTRO_CARDS = [
  { icon: '🧐', title: 'Wonder',   sub: 'A math mystery!' },
  { icon: '📖', title: 'Story',    sub: 'The fruit stall count' },
  { icon: '🧪', title: 'Simulate', sub: '3 Station Sandbox' },
  { icon: '🎮', title: 'Practice', sub: '100 challenges' },
  { icon: '📓', title: 'Reflect',  sub: 'Quiz & review' },
];

export default function IntroScreen({ state, dispatch, goToPhase }) {
  return (
    <div className="intro-root">
      {/* Top Grade Badge */}
      <div className="intro-badge">
        ✨ Grade 2 Math
      </div>

      {/* Main Hero Header */}
      <h1 className="intro-hero-title">
        Adding Three Numbers
      </h1>

      {/* Subtitle */}
      <p className="intro-hero-subtitle">
        Add within 100 using Three Addends!
      </p>

      {/* Intro Description Box */}
      <div className="intro-desc-box">
        Let's master adding three numbers at once, finding fast strategies, and solving real-world challenges! 🔢
      </div>

      {/* 5 Phase Cards Grid */}
      <div className="intro-grid">
        {INTRO_CARDS.map((card) => (
          <div key={card.title} className="intro-card">
            <div className="intro-card-icon">{card.icon}</div>
            <div className="intro-card-title">{card.title}</div>
            <div className="intro-card-sub">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Primary CTA Button */}
      <button
        className="intro-cta-btn"
        onClick={() => goToPhase('wonder')}
      >
        🚀 Begin Your Journey!
      </button>

      {/* Bottom Feature Pills Row */}
      <div className="intro-pills-row">
        <div className="intro-pill">🎯 100 Questions</div>
        <div className="intro-pill">🔢 Three Addends</div>
        <div className="intro-pill">🏆 Badges & XP</div>
      </div>
    </div>
  );
}
