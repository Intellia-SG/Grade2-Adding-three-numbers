import React, { useReducer, useEffect, useCallback, useState } from 'react';
import { fisherYatesShuffle } from './utils/shuffle.js';
import { questionBank } from './data/questionBank.js';
import { stopNarration, setMuted } from './utils/audio.js';
import { checkBadges } from './utils/badgeEngine.js';
import { calcXP } from './utils/scoring.js';

import IntroScreen from './components/IntroScreen.jsx';
import ProgressMap from './components/ProgressMap.jsx';
import WonderPhase from './components/phases/WonderPhase.jsx';
import StoryPhase from './components/phases/StoryPhase.jsx';
import SimulatePhase from './components/phases/SimulatePhase.jsx';
import PlayPhase from './components/phases/PlayPhase.jsx';
import ReflectPhase from './components/phases/ReflectPhase.jsx';
import XPTracker from './components/gamification/XPTracker.jsx';
import BadgePanel from './components/gamification/BadgePanel.jsx';
import StreakCounter from './components/gamification/StreakCounter.jsx';
import XPFloater from './components/gamification/XPFloater.jsx';
import Confetti from './components/shared/Confetti.jsx';
import ModalPopup from './components/shared/ModalPopup.jsx';

// ── Background floating numbers ───────────────────────────────────────────────
const BG_NUMS = ['3','7','12','25','8','45','10','4','6','15','20','9','18','3+4','7+3','5+5'];

function BackgroundNumbers() {
  return (
    <div className="bg-numbers" aria-hidden="true">
      {BG_NUMS.map((n, i) => (
        <span
          key={i}
          className="bg-number"
          style={{
            left: `${(i * 13 + 5) % 95}%`,
            animationDuration: `${12 + (i * 3) % 15}s`,
            animationDelay: `${(i * 2.3) % 10}s`,
            fontSize: `${2 + (i % 3)}rem`,
          }}
        >{n}</span>
      ))}
    </div>
  );
}

// ── Initial state ─────────────────────────────────────────────────────────────
const initialState = {
  phase: 'intro',
  storyPanel: 0,
  currentSimStation: 0,
  simStationsComplete: [false, false, false],
  questionSet: [],
  currentQuestion: 0,
  currentWorld: 0,
  worldScores: Array(10).fill(null),
  hintsUsed: 0,
  attemptCount: 0,
  xp: 0,
  totalStars: 0,
  streak: 0,
  maxStreak: 0,
  badges: [],
  phaseComplete: { wonder: false, story: false, simulate: false, play: false, reflect: false },
  sessionId: Math.random().toString(36).slice(2),
  audioEnabled: true,
};

// ── Reducer ───────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.payload };

    case 'NEXT_STORY_PANEL':
      return { ...state, storyPanel: Math.min(state.storyPanel + 1, 4) };

    case 'PREV_STORY_PANEL':
      return { ...state, storyPanel: Math.max(state.storyPanel - 1, 0) };

    case 'COMPLETE_SIM_STATION': {
      const updated = [...state.simStationsComplete];
      updated[action.payload] = true;
      return { ...state, simStationsComplete: updated };
    }

    case 'ADVANCE_SIM_STATION':
      return { ...state, currentSimStation: Math.min(state.currentSimStation + 1, 2) };

    case 'SET_SIM_STATION':
      return { ...state, currentSimStation: action.payload };

    case 'LOAD_QUESTIONS':
      return { ...state, questionSet: action.payload, currentQuestion: 0 };

    case 'ANSWER_CORRECT': {
      const earnedXP = calcXP(true, state.attemptCount + 1, state.hintsUsed);
      const newStreak = state.streak + 1;
      const newScores = [...state.worldScores];
      const worldQ = state.currentWorld;
      newScores[worldQ] = (newScores[worldQ] || 0) + 1;
      const newState = {
        ...state,
        xp: state.xp + earnedXP,
        streak: newStreak,
        maxStreak: Math.max(state.maxStreak, newStreak),
        worldScores: newScores,
        hintsUsed: 0,
        attemptCount: 0,
        lastEarnedXP: earnedXP,
      };
      const newBadges = checkBadges(newState);
      return { ...newState, badges: [...newState.badges, ...newBadges], newUnlockedBadges: newBadges };
    }

    case 'ANSWER_INCORRECT':
      return { ...state, streak: 0, attemptCount: state.attemptCount + 1 };

    case 'USE_HINT':
      return { ...state, hintsUsed: state.hintsUsed + 1 };

    case 'NEXT_QUESTION':
      return {
        ...state,
        currentQuestion: state.currentQuestion + 1,
        hintsUsed: 0,
        attemptCount: 0,
      };

    case 'SET_WORLD':
      return { ...state, currentWorld: action.payload };

    case 'COMPLETE_PHASE': {
      const newPhase = { ...state.phaseComplete, [action.payload]: true };
      const newState = { ...state, phaseComplete: newPhase };
      const newBadges = checkBadges(newState);
      return { ...newState, badges: [...newState.badges, ...newBadges], newUnlockedBadges: newBadges };
    }

    case 'CLEAR_NEW_BADGES':
      return { ...state, newUnlockedBadges: [] };

    case 'TOGGLE_AUDIO':
      return { ...state, audioEnabled: !state.audioEnabled };

    case 'RESET_SESSION':
      return { ...initialState, sessionId: Math.random().toString(36).slice(2) };

    default:
      return state;
  }
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [showBadgePanel, setShowBadgePanel] = useState(false);
  const [xpFloater, setXpFloater] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [unlockedBadgeModal, setUnlockedBadgeModal] = useState(null);

  // Sync mute state into audio engine
  useEffect(() => {
    setMuted(!state.audioEnabled);
  }, [state.audioEnabled]);

  // Load and shuffle questions
  useEffect(() => {
    const shuffled = fisherYatesShuffle(questionBank);
    dispatch({ type: 'LOAD_QUESTIONS', payload: shuffled });
  }, []);

  // XP floater trigger
  useEffect(() => {
    if (state.lastEarnedXP > 0) {
      setXpFloater({ value: state.lastEarnedXP, key: Date.now() });
    }
  }, [state.xp]);

  // Check new unlocked badges
  useEffect(() => {
    if (state.newUnlockedBadges?.length > 0) {
      setUnlockedBadgeModal(state.newUnlockedBadges[0]);
      dispatch({ type: 'CLEAR_NEW_BADGES' });
    }
  }, [state.newUnlockedBadges]);

  // Confetti on phase complete
  useEffect(() => {
    if (state.phaseComplete.reflect) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
    }
  }, [state.phaseComplete.reflect]);

  const goToPhase = useCallback((phase) => {
    stopNarration();
    dispatch({ type: 'SET_PHASE', payload: phase });
  }, []);

  const completePhase = useCallback((phase) => {
    dispatch({ type: 'COMPLETE_PHASE', payload: phase });
  }, []);

  const renderPhase = () => {
    switch (state.phase) {
      case 'intro':
        return <IntroScreen state={state} dispatch={dispatch} goToPhase={goToPhase} />;
      case 'wonder':
        return <WonderPhase state={state} dispatch={dispatch} goToPhase={goToPhase} completePhase={completePhase} />;
      case 'story':
        return <StoryPhase state={state} dispatch={dispatch} goToPhase={goToPhase} completePhase={completePhase} />;
      case 'simulate':
        return <SimulatePhase state={state} dispatch={dispatch} goToPhase={goToPhase} completePhase={completePhase} />;
      case 'play':
        return <PlayPhase state={state} dispatch={dispatch} goToPhase={goToPhase} completePhase={completePhase} setXpFloater={setXpFloater} />;
      case 'reflect':
        return <ReflectPhase state={state} dispatch={dispatch} goToPhase={goToPhase} completePhase={completePhase} setShowConfetti={setShowConfetti} />;
      default:
        return <IntroScreen state={state} dispatch={dispatch} goToPhase={goToPhase} />;
    }
  };

  return (
    <>
      <BackgroundNumbers />

      {/* Top bar */}
      <header className="top-bar">
        {state.phase !== 'intro' && (
          <ProgressMap phase={state.phase} phaseComplete={state.phaseComplete} goToPhase={goToPhase} />
        )}

        <div className="top-bar-actions">
          {state.phase !== 'intro' && (
            <>
              <button
                className="home-btn"
                onClick={() => goToPhase('intro')}
                title="Return to Home Screen"
              >
                🏠 Home
              </button>
              <StreakCounter streak={state.streak} />
              <XPTracker xp={state.xp} />
              <button
                className="home-btn"
                onClick={() => setShowBadgePanel(true)}
                title="View badges"
              >🏆 Badges</button>
            </>
          )}
        </div>
      </header>

      {/* Fixed Right-Center Sound/Audio Toggle */}
      <button
        className="floating-audio-toggle"
        onClick={() => dispatch({ type: 'TOGGLE_AUDIO' })}
        aria-label={state.audioEnabled ? 'Mute audio' : 'Unmute audio'}
        title={state.audioEnabled ? 'Sound ON (Click to Mute)' : 'Sound MUTED (Click to Unmute)'}
      >
        <span className="floating-audio-icon">{state.audioEnabled ? '🔊' : '🔇'}</span>
        <span className="floating-audio-label">{state.audioEnabled ? 'Sound ON' : 'Muted'}</span>
      </button>

      {/* Phase content */}
      <main className="app-shell">
        <div className="phase-wrapper">
          {renderPhase()}
        </div>
      </main>

      {/* Overlays */}
      {xpFloater && (
        <XPFloater key={xpFloater.key} value={xpFloater.value} />
      )}

      {showBadgePanel && (
        <BadgePanel
          badges={state.badges}
          onClose={() => setShowBadgePanel(false)}
        />
      )}

      {unlockedBadgeModal && (
        <ModalPopup
          isOpen={true}
          type="achievement"
          title="New Badge Unlocked!"
          subtitle={unlockedBadgeModal.name || 'Awesome milestone achieved!'}
          icon="🏆"
          primaryBtnText="Awesome!"
          onPrimary={() => setUnlockedBadgeModal(null)}
          onClose={() => setUnlockedBadgeModal(null)}
        />
      )}

      {showConfetti && <Confetti />}
    </>
  );
}
