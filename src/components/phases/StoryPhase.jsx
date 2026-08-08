import React, { useEffect } from 'react';
import { narrate, stopNarration } from '../../utils/audio.js';
import { storyNarration } from '../../utils/narration.js';
import { storyPanels } from '../../data/storyContent.js';
import FormattedText from '../shared/FormattedText.jsx';

/* ─── Story image placeholder ─────────────────────────────────────── */
function StoryImage({ panel }) {
  if (panel.image) {
    return (
      <div className="story-img-placeholder">
        <img
          className="story-img-image"
          src={`/assets/images/${panel.image}`}
          alt={panel.sceneLabel || panel.title}
        />
      </div>
    );
  }

  return (
    <div className="story-img-placeholder">
      <div className="story-img-inner">
        <div className="story-img-icon" aria-hidden="true">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            width="48"
            height="48"
          >
            <rect x="4" y="12" width="56" height="40" rx="5" />
            <circle cx="21" cy="26" r="5" />
            <path d="M4 42l14-12 10 10 8-8 14 14" />
          </svg>
        </div>
        <p className="story-img-label">{panel.sceneLabel || panel.title}</p>
        <p className="story-img-hint">Image coming soon</p>
      </div>
    </div>
  );
}

/* ─── StoryPhase ──────────────────────────────────────────────────── */
export default function StoryPhase({ state, dispatch, goToPhase, completePhase }) {
  const panelIdx = state.storyPanel;
  const panel    = storyPanels[panelIdx];
  const isLast   = panelIdx === storyPanels.length - 1;

  useEffect(() => {
    narrate(storyNarration(panelIdx), state.audioEnabled);
    return () => stopNarration();
  }, [panelIdx, state.audioEnabled]);

  const goNext = () => {
    if (isLast) {
      completePhase('story');
      goToPhase('simulate');
    } else {
      dispatch({ type: 'NEXT_STORY_PANEL' });
    }
  };

  const goBack = () => {
    if (panelIdx === 0) goToPhase('wonder');
    else dispatch({ type: 'PREV_STORY_PANEL' });
  };

  return (
    <div className="story-root">
      {/* decorative blobs */}
      <div className="story-blob story-blob-1" aria-hidden="true" />
      <div className="story-blob story-blob-2" aria-hidden="true" />

      <div className="story-inner">

        {/* phase badge */}
        <div className="story-phase-badge">
          <span className="story-phase-dot" />
          STORY PHASE
        </div>

        {/* mascot speech bubble */}
        <div className="story-mascot-row">
          <div className="story-mascot-emoji">🤖</div>
          <div className="story-speech-bubble">
            <FormattedText text={panel.mascotLine} />
          </div>
        </div>

        {/* image placeholder */}
        <StoryImage panel={panel} />

        {/* text content */}
        <div className="story-content">
          <h2 className="story-title">
            <FormattedText text={panel.title} />
          </h2>
          <p className="story-body">
            <FormattedText text={panel.body} />
          </p>
        </div>

        {/* glowing question box */}
        {panel.question && (
          <div className="story-question-card">
            <div className="story-question-glow" aria-hidden="true" />
            <p className="story-question-text">
              ✨ <FormattedText text={panel.question} /> ✨
            </p>
          </div>
        )}

        {/* progress dots */}
        <div className="story-dots" role="tablist" aria-label="Story panels">
          {storyPanels.map((_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === panelIdx}
              aria-label={`Panel ${i + 1}`}
              className={`story-dot${i === panelIdx ? ' story-dot-active' : ''}`}
              onClick={() => {
                const diff = i - panelIdx;
                if (diff > 0) {
                  for (let j = 0; j < diff; j++) dispatch({ type: 'NEXT_STORY_PANEL' });
                } else if (diff < 0) {
                  for (let j = 0; j < -diff; j++) dispatch({ type: 'PREV_STORY_PANEL' });
                }
              }}
            />
          ))}
        </div>

        {/* nav buttons */}
        <div className="story-nav">
          <button className="story-btn-back" onClick={goBack}>
            ← Back
          </button>
          <button className="story-btn-back" onClick={() => goToPhase('intro')}>
            🏠 Home
          </button>
          <button className="story-btn-next" onClick={goNext}>
            {isLast ? '✏️ Continue' : 'Next →'}
          </button>
        </div>

      </div>

      {/* inline styles */}
      <style>{`
        .story-root {
          min-height: 100vh;
          background: linear-gradient(160deg, var(--bg-deep) 0%, var(--bg-mid) 60%, #1e1b4b 100%);
          padding: 2rem 1rem 3rem;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: flex-start;
          justify-content: center;
        }

        .story-blob {
          position: fixed;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
          z-index: 0;
        }
        .story-blob-1 {
          width: 380px; height: 380px;
          background: radial-gradient(circle, rgba(96,165,250,0.14) 0%, transparent 70%);
          top: -100px; right: -80px;
          animation: storyBlobDrift 16s ease-in-out infinite;
        }
        .story-blob-2 {
          width: 300px; height: 300px;
          background: radial-gradient(circle, rgba(249,115,22,0.11) 0%, transparent 70%);
          bottom: -80px; left: -60px;
          animation: storyBlobDrift 20s ease-in-out infinite reverse;
        }
        @keyframes storyBlobDrift {
          0%,100% { transform: translate(0,0) scale(1); }
          50%      { transform: translate(-30px,25px) scale(1.07); }
        }

        .story-inner {
          position: relative;
          z-index: 1;
          max-width: 780px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          padding-top: 1rem;
        }

        .story-phase-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(96,165,250,0.12);
          border: 1px solid rgba(96,165,250,0.3);
          border-radius: 2rem;
          padding: 0.3rem 1rem;
          font-family: var(--font-body);
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          color: var(--accent-blue);
          text-transform: uppercase;
        }
        .story-phase-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: var(--accent-blue);
          animation: storyDotPulse 1.5s ease-in-out infinite;
        }
        @keyframes storyDotPulse {
          0%,100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.5; transform: scale(1.4); }
        }

        .story-mascot-row {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          justify-content: center;
          flex-wrap: wrap;
        }
        .story-mascot-emoji {
          font-size: clamp(2rem, 5vw, 2.8rem);
          filter: drop-shadow(0 0 16px rgba(167,139,250,0.55));
          animation: storyFloat 4s ease-in-out infinite;
        }
        @keyframes storyFloat {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(-8px); }
        }
        .story-speech-bubble {
          background: #fff;
          color: var(--bg-deep);
          padding: 0.85rem 1.4rem;
          border-radius: 1.5rem 1.5rem 1.5rem 0.25rem;
          font-family: var(--font-body);
          font-size: clamp(1.1rem, 2.8vw, 1.35rem);
          font-weight: 800;
          max-width: 380px;
          box-shadow: 0 8px 28px rgba(0,0,0,0.3);
        }

        .story-img-placeholder {
          width: 100%;
          background: var(--bg-card);
          border: 2px dashed rgba(255,255,255,0.18);
          border-radius: var(--radius-xl);
          min-height: 260px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-card);
          overflow: hidden;
          position: relative;
        }
        .story-img-placeholder::before {
          content: '';
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            -45deg,
            transparent,
            transparent 20px,
            rgba(255,255,255,0.015) 20px,
            rgba(255,255,255,0.015) 40px
          );
          pointer-events: none;
        }
        .story-img-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.6rem;
          padding: 2.5rem 1rem;
          position: relative;
          z-index: 1;
        }
        .story-img-image {
          width: 100%;
          height: 100%;
          max-height: 420px;
          object-fit: cover;
          display: block;
        }
        .story-img-icon {
          color: rgba(255,255,255,0.18);
        }
        .story-img-label {
          font-family: var(--font-body);
          font-size: 1.1rem;
          font-weight: 800;
          color: rgba(255,255,255,0.6);
          text-align: center;
          max-width: 280px;
        }
        .story-img-hint {
          font-family: var(--font-body);
          font-size: 0.85rem;
          color: rgba(255,255,255,0.3);
          letter-spacing: 0.04em;
        }

        .story-content {
          width: 100%;
          text-align: center;
        }
        .story-title {
          font-family: var(--font-display);
          font-size: clamp(2.2rem, 5.5vw, 3.2rem);
          background: linear-gradient(135deg, var(--accent-gold) 0%, var(--primary) 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 1rem;
          line-height: 1.25;
          font-weight: 800;
        }
        .story-body {
          font-family: var(--font-body);
          font-size: clamp(1.35rem, 3.5vw, 1.75rem);
          line-height: 1.7;
          color: #ffffff;
          font-weight: 700;
          max-width: 760px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.06);
          border: 1.5px solid rgba(255, 255, 255, 0.15);
          border-radius: var(--radius-xl);
          padding: 1.5rem 1.75rem;
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }

        .story-question-card {
          width: 100%;
          background: var(--bg-card);
          border: 2px solid rgba(167,139,250,0.4);
          border-radius: var(--radius-xl);
          padding: 2rem 1.75rem;
          text-align: center;
          position: relative;
          overflow: hidden;
          box-shadow: 0 0 32px rgba(167,139,250,0.22), var(--shadow-card);
        }
        .story-question-glow {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at 50% 0%, rgba(167,139,250,0.18) 0%, transparent 65%);
          pointer-events: none;
        }
        .story-question-text {
          font-family: var(--font-display);
          font-size: clamp(1.4rem, 4vw, 2rem);
          color: var(--text-white);
          position: relative;
          z-index: 1;
          line-height: 1.45;
          font-weight: 800;
        }

        .story-dots {
          display: flex;
          gap: 0.5rem;
          align-items: center;
          justify-content: center;
        }
        .story-dot {
          width: 0.7rem;
          height: 0.7rem;
          border-radius: 0.35rem;
          background: rgba(255,255,255,0.25);
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          padding: 0;
        }
        .story-dot-active {
          width: 1.8rem;
          background: var(--accent-gold);
        }
        .story-dot:hover:not(.story-dot-active) {
          background: rgba(255,255,255,0.45);
        }

        .story-nav {
          display: flex;
          gap: 1rem;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }
        .story-btn-back {
          background: rgba(255,255,255,0.08);
          color: var(--text-muted);
          border: 1.5px solid rgba(255,255,255,0.18);
          padding: 0.7rem 1.5rem;
          font-family: var(--font-display);
          font-size: clamp(0.9rem, 2.5vw, 1.05rem);
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s, color 0.2s;
        }
        .story-btn-back:hover {
          background: rgba(255,255,255,0.15);
          border-color: rgba(255,255,255,0.35);
          color: var(--text-white);
        }
        .story-btn-next {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: #fff;
          border: none;
          padding: 0.7rem 2rem;
          font-family: var(--font-display);
          font-size: clamp(0.9rem, 2.5vw, 1.1rem);
          border-radius: var(--radius-lg);
          cursor: pointer;
          box-shadow: 0 5px 18px rgba(16,185,129,0.38);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .story-btn-next:hover {
          transform: translateY(-2px) scale(1.03);
          box-shadow: 0 8px 24px rgba(16,185,129,0.52);
        }
        .story-btn-next:active { transform: scale(0.97); }
      `}</style>
    </div>
  );
}
