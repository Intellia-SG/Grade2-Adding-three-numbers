import React, { useState, useEffect } from 'react';
import { narrate, stopNarration } from '../../utils/audio.js';
import { wonderNarration } from '../../utils/narration.js';

/* ─── Balloon visual ──────────────────────────────────────────────── */
function Balloon({ color, count, label, delay = '0s' }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.4rem',
      animation: `wonderFloat 3s ease-in-out infinite`,
      animationDelay: delay,
    }}>
      <div style={{
        display: 'flex',
        gap: '0.3rem',
        flexWrap: 'wrap',
        justifyContent: 'center',
        maxWidth: '7rem',
      }}>
        {Array.from({ length: count }).map((_, i) => (
          <span key={i} style={{ fontSize: 'clamp(1.6rem, 4vw, 2.2rem)' }}>
            {color === 'red' ? '🔴' : color === 'blue' ? '🔵' : '🟡'}
          </span>
        ))}
      </div>
      <div style={{
        background: 'rgba(255,255,255,0.12)',
        border: '1px solid rgba(255,255,255,0.2)',
        borderRadius: '2rem',
        padding: '0.2rem 0.75rem',
        fontSize: '0.8rem',
        fontFamily: 'var(--font-body)',
        color: 'var(--text-muted)',
        fontWeight: 700,
        letterSpacing: '0.02em',
      }}>
        {count} {label}
      </div>
    </div>
  );
}

/* ─── WonderPhase ─────────────────────────────────────────────────── */
export default function WonderPhase({ state, dispatch, goToPhase, completePhase }) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    narrate(wonderNarration(), state.audioEnabled);
    return () => stopNarration();
  }, [state.audioEnabled]);

  const handleContinue = () => {
    completePhase('wonder');
    goToPhase('story');
  };

  return (
    <div className="wonder-root">
      {/* ── Decorative orbiting blobs ── */}
      <div className="wonder-blob wonder-blob-1" aria-hidden="true" />
      <div className="wonder-blob wonder-blob-2" aria-hidden="true" />

      <div className="wonder-inner">

        {/* ── Badge / phase label ── */}
        <div className="wonder-phase-badge">
          <span className="wonder-phase-dot" />
          WONDER
        </div>

        {/* ── Mascot speech bubble ── */}
        <div className="wonder-mascot-row">
          <div className="wonder-mascot-emoji">🤖</div>
          <div className="wonder-speech-bubble">
            Hmm… I wonder something! 🤔
          </div>
        </div>

        {/* ── Big question card ── */}
        <div className="wonder-question-card">
          <div className="wonder-question-glow" aria-hidden="true" />
          <p className="wonder-question-text">
            Jake has three red balloons, four blue ones, and two yellow ones.
            <br />
            <span className="wonder-question-highlight">How many balloons in all?</span>
          </p>
        </div>

        {/* ── Visual balloon groups ── */}
        <div className="wonder-balloon-row">
          <Balloon color="red"    count={3} label="red"    delay="0s"    />
          <div className="wonder-plus">+</div>
          <Balloon color="blue"   count={4} label="blue"   delay="0.4s"  />
          <div className="wonder-plus">+</div>
          <Balloon color="yellow" count={2} label="yellow" delay="0.8s"  />
          <div className="wonder-equals">=</div>
          <div className="wonder-question-mark">?</div>
        </div>

        {/* ── Think-about-it hint ── */}
        <div className="wonder-hint-card">
          <span className="wonder-hint-icon">💡</span>
          <p className="wonder-hint-text">
            <strong>Think about it…</strong><br />
            Can you count them all? Let's find out together!
          </p>
        </div>

        {/* ── CTA buttons ── */}
        {!revealed ? (
          <button
            className="wonder-btn-primary"
            onClick={() => setRevealed(true)}
          >
            ✨ Let's Find Out!
          </button>
        ) : (
          <div className="wonder-revealed">
            <div className="wonder-cheer">🎉</div>
            <button
              className="wonder-btn-continue"
              onClick={handleContinue}
            >
              📖 Continue to Story →
            </button>
          </div>
        )}

      </div>

      {/* ── Inline styles / keyframes ── */}
      <style>{`
        .wonder-root {
          min-height: 100vh;
          background: linear-gradient(160deg, var(--bg-deep) 0%, var(--bg-mid) 60%, #1e1b4b 100%);
          padding: 2rem 1rem 3rem;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: flex-start;
          justify-content: center;
        }

        /* blobs */
        .wonder-blob {
          position: fixed;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
          z-index: 0;
        }
        .wonder-blob-1 {
          width: 420px; height: 420px;
          background: radial-gradient(circle, rgba(167,139,250,0.18) 0%, transparent 70%);
          top: -120px; left: -120px;
          animation: blobDrift 14s ease-in-out infinite;
        }
        .wonder-blob-2 {
          width: 340px; height: 340px;
          background: radial-gradient(circle, rgba(249,115,22,0.14) 0%, transparent 70%);
          bottom: -80px; right: -80px;
          animation: blobDrift 18s ease-in-out infinite reverse;
        }
        @keyframes blobDrift {
          0%,100% { transform: translate(0,0) scale(1); }
          50%      { transform: translate(40px,30px) scale(1.08); }
        }

        /* inner layout */
        .wonder-inner {
          position: relative;
          z-index: 1;
          max-width: 780px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.75rem;
          padding-top: 1rem;
        }

        /* phase badge */
        .wonder-phase-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(249,115,22,0.15);
          border: 1px solid rgba(249,115,22,0.35);
          border-radius: 2rem;
          padding: 0.3rem 1rem;
          font-family: var(--font-body);
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          color: var(--primary);
          text-transform: uppercase;
        }
        .wonder-phase-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: var(--primary);
          animation: pulseDot 1.5s ease-in-out infinite;
        }
        @keyframes pulseDot {
          0%,100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.5; transform: scale(1.4); }
        }

        /* mascot row */
        .wonder-mascot-row {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          justify-content: center;
          flex-wrap: wrap;
        }
        .wonder-mascot-emoji {
          font-size: clamp(2.2rem, 6vw, 3.2rem);
          filter: drop-shadow(0 0 18px rgba(167,139,250,0.6));
          animation: wonderFloat 4s ease-in-out infinite;
        }
        .wonder-speech-bubble {
          background: #fff;
          color: var(--bg-deep);
          padding: 0.7rem 1.2rem;
          border-radius: 1.5rem 1.5rem 1.5rem 0.25rem;
          font-family: var(--font-body);
          font-size: clamp(0.9rem, 2.5vw, 1.05rem);
          font-weight: 700;
          max-width: 280px;
          box-shadow: 0 6px 24px rgba(0,0,0,0.25);
          position: relative;
        }

        /* question card */
        .wonder-question-card {
          width: 100%;
          background: var(--bg-card);
          border: 2px solid rgba(249,115,22,0.4);
          border-radius: var(--radius-xl);
          padding: 2.25rem 2rem;
          text-align: center;
          position: relative;
          overflow: hidden;
          box-shadow: 0 0 0 1px rgba(249,115,22,0.12),
                      0 12px 40px rgba(0,0,0,0.35),
                      inset 0 1px 0 rgba(255,255,255,0.07);
        }
        .wonder-question-glow {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.12) 0%, transparent 65%);
          pointer-events: none;
        }
        .wonder-question-text {
          font-family: var(--font-display);
          font-size: clamp(1.25rem, 4vw, 1.85rem);
          color: var(--text-white);
          line-height: 1.45;
          position: relative;
          z-index: 1;
        }
        .wonder-question-highlight {
          color: var(--accent-gold);
        }

        /* balloon row */
        .wonder-balloon-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: clamp(0.5rem, 2vw, 1.25rem);
          flex-wrap: wrap;
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: 1.5rem 2rem;
          width: 100%;
          box-shadow: var(--shadow-card);
        }
        .wonder-plus,
        .wonder-equals {
          font-family: var(--font-display);
          font-size: clamp(1.8rem, 5vw, 2.6rem);
          color: var(--accent-gold);
          line-height: 1;
          padding: 0 0.1rem;
          opacity: 0.85;
        }
        .wonder-question-mark {
          font-family: var(--font-display);
          font-size: clamp(2.4rem, 7vw, 3.6rem);
          color: var(--primary);
          animation: pulseDot 1.8s ease-in-out infinite;
          line-height: 1;
        }

        /* hint card */
        .wonder-hint-card {
          display: flex;
          gap: 0.85rem;
          align-items: flex-start;
          background: rgba(251,191,36,0.08);
          border: 1.5px solid rgba(251,191,36,0.3);
          border-radius: var(--radius-lg);
          padding: 1.1rem 1.4rem;
          width: 100%;
          box-shadow: 0 4px 18px rgba(251,191,36,0.08);
        }
        .wonder-hint-icon {
          font-size: 1.5rem;
          flex-shrink: 0;
          filter: drop-shadow(0 0 6px rgba(251,191,36,0.5));
        }
        .wonder-hint-text {
          font-family: var(--font-body);
          font-size: 0.95rem;
          line-height: 1.65;
          color: var(--text-muted);
        }
        .wonder-hint-text strong {
          color: var(--accent-gold);
          display: block;
          margin-bottom: 0.2rem;
          font-size: 1rem;
        }

        /* CTA primary */
        .wonder-btn-primary {
          background: linear-gradient(135deg, var(--primary) 0%, #fb923c 100%);
          color: #fff;
          border: none;
          padding: 0.9rem 2.8rem;
          font-family: var(--font-display);
          font-size: clamp(1.1rem, 3vw, 1.35rem);
          border-radius: var(--radius-lg);
          cursor: pointer;
          box-shadow: var(--shadow-btn), 0 0 0 3px rgba(249,115,22,0.2);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          letter-spacing: 0.02em;
        }
        .wonder-btn-primary:hover {
          transform: translateY(-2px) scale(1.03);
          box-shadow: 0 8px 28px rgba(249,115,22,0.55), 0 0 0 3px rgba(249,115,22,0.25);
        }
        .wonder-btn-primary:active {
          transform: scale(0.97);
        }

        /* revealed state */
        .wonder-revealed {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          animation: fadeUp 0.45s ease both;
        }
        .wonder-cheer {
          font-size: 2.8rem;
          animation: wonderFloat 1.2s ease-in-out infinite;
        }
        .wonder-btn-continue {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: #fff;
          border: none;
          padding: 0.9rem 2.4rem;
          font-family: var(--font-display);
          font-size: clamp(1rem, 3vw, 1.25rem);
          border-radius: var(--radius-lg);
          cursor: pointer;
          box-shadow: 0 6px 20px rgba(16,185,129,0.4);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          letter-spacing: 0.02em;
        }
        .wonder-btn-continue:hover {
          transform: translateY(-2px) scale(1.03);
          box-shadow: 0 10px 28px rgba(16,185,129,0.55);
        }
        .wonder-btn-continue:active { transform: scale(0.97); }

        /* animations */
        @keyframes wonderFloat {
          0%,100% { transform: translateY(0px); }
          50%      { transform: translateY(-10px); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
