import React, { useEffect } from 'react';
import { narrate, stopNarration } from '../../utils/audio.js';
import { storyNarration } from '../../utils/narration.js';
import { storyPanels } from '../../data/storyContent.js';
import ThreePartBond from '../shared/ThreePartBond.jsx';

const STRATEGY_COLORS = ['var(--accent-blue)', 'var(--accent-green)', 'var(--primary)', 'var(--accent-purple)'];

function ScenePlaceholder({ panel }) {
  const scenes = {
    scene_hawker_market: { bg: 'linear-gradient(135deg,#1a3a2a,#2d5a3d)', emoji: '🍎🍊🥭🛒', caption: 'Maya at the Hawker Fruit Stall' },
    scene_group_count:   { bg: 'linear-gradient(135deg,#2a1a3a,#3d2d5a)', emoji: '🍎🍊🥭👆🔢', caption: 'Group & Count — pile everything together!' },
    scene_make_a_ten:    { bg: 'linear-gradient(135deg,#1a2a3a,#2d3d5a)', emoji: '🔟✨🍎🥭', caption: '12 + 8 = 20! Make a Ten magic!' },
    scene_number_line:   { bg: 'linear-gradient(135deg,#2a3a1a,#3d5a2d)', emoji: '📏➡️🏃', caption: 'Hop along the number line: 25→37→45' },
    scene_celebration:   { bg: 'linear-gradient(135deg,#3a2a1a,#5a3d2d)', emoji: '🎉🌟🎊45', caption: 'Maya solved it! The answer is 45!' },
  };
  const s = scenes[panel.scene] || scenes.scene_hawker_market;
  return (
    <div className="story-image-box" style={{ background: s.bg, minHeight: 200 }}>
      <div className="story-image-placeholder">
        <div style={{ fontSize: '3rem', lineHeight: 1.2 }}>{s.emoji}</div>
        <div className="scene-title">{s.caption}</div>
      </div>
      <div className="story-slide-num">{panel.id + 1} / {storyPanels.length}</div>
    </div>
  );
}

export default function StoryPhase({ state, dispatch, goToPhase, completePhase }) {
  const panelIdx = state.storyPanel;
  const panel = storyPanels[panelIdx];
  const isLast = panelIdx === storyPanels.length - 1;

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
    <div className="flex-col flex-center gap-2 w-full">
      <div className="phase-chip">📖 Phase 2 — Story</div>

      {/* Scene image */}
      <ScenePlaceholder panel={panel} />

      {/* Story card */}
      <div className="card w-full">
        <div className="story-card-title">{panel.title}</div>
        <p className="story-card-body">{panel.body}</p>

        {panel.question && (
          <div className="question-highlight" style={{ marginTop: '0.75rem' }}>
            ✨ "{panel.question}" ✨
          </div>
        )}

        {/* Number bond on first panel */}
        {panel.id === 0 && (
          <div style={{ marginTop: '1rem' }}>
            <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textAlign: 'center', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Three-Part Number Bond</p>
            <ThreePartBond a={12} b={25} c={8} whole={45} filledA filledB filledC filledWhole />
          </div>
        )}

        {/* Strategy highlight on panels 1-3 */}
        {panel.strategyName && (
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(249,115,22,0.15)',
            border: '1px solid rgba(249,115,22,0.35)',
            borderRadius: 'var(--radius-md)',
            padding: '0.5rem 1rem',
            marginTop: '0.75rem',
            fontWeight: 800,
            fontSize: '0.9rem',
            color: STRATEGY_COLORS[panel.id - 1] || 'var(--primary)',
          }}>
            {panel.strategyIcon} {panel.strategyName}
          </div>
        )}
      </div>

      {/* Mascot */}
      <div className="mascot-row">
        <div className="mascot-avatar" style={{ width: '2.8rem', height: '2.8rem', fontSize: '1.3rem' }}>🤖</div>
        <div className="mascot-bubble">{panel.mascotLine}</div>
      </div>

      {/* Dots nav */}
      <div className="dots-nav">
        {storyPanels.map((_, i) => (
          <div
            key={i}
            className={`dot-nav ${i === panelIdx ? 'active' : ''}`}
            onClick={() => dispatch({ type: i < panelIdx ? 'PREV_STORY_PANEL' : 'NEXT_STORY_PANEL' })}
            role="button"
            aria-label={`Go to panel ${i + 1}`}
          />
        ))}
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: '0.25rem' }}>
        <button className="btn-secondary" onClick={goBack}>← Back</button>
        <button className="btn-nav" onClick={goNext}>
          {isLast ? '✏️ Start Simulate →' : 'Next →'}
        </button>
      </div>
    </div>
  );
}
