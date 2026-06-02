import React, { useState, useEffect, useCallback } from 'react';
import { narrate, stopNarration } from '../../utils/audio.js';
import { feedbackNarration, hintNarration } from '../../utils/narration.js';
import { calcXP, calcStars } from '../../utils/scoring.js';
import { fisherYatesShuffle } from '../../utils/shuffle.js';
import { questionBank } from '../../data/questionBank.js';
import ThreePartBond from '../shared/ThreePartBond.jsx';

const WORLD_NAMES = [
  'Balloon Park','Fruit Stall','Playground','Hawker Centre','Library',
  'Garden','Bus Stop','Sports Hall','Night Market','Celebration Hall',
];
const WORLD_EMOJIS = ['🎈','🍎','🛝','🍜','📚','🌸','🚌','🏅','🌃','🎊'];
const QS_PER_WORLD = 10;

// ─── Feedback overlay ─────────────────────────────────────────────────────────
function FeedbackOverlay({ isCorrect, question, earnedXP, onNext }) {
  return (
    <div className="feedback-overlay">
      <div className="feedback-card">
        <span className="feedback-emoji">{isCorrect ? '🌟' : '💪'}</span>
        <div className={`feedback-title ${isCorrect ? 'correct' : 'incorrect'}`}>
          {isCorrect ? 'Excellent!' : 'Not Quite!'}
        </div>
        {isCorrect && earnedXP > 0 && (
          <div style={{ color: 'var(--accent-gold)', fontWeight: 800, fontSize: '1rem', marginBottom: '0.5rem' }}>
            +{earnedXP} XP ⚡
          </div>
        )}
        <p className="feedback-explanation">{question.explanation}</p>
        <button className="btn-primary" style={{ width: '100%' }} onClick={onNext}>
          {isCorrect ? 'Next Question →' : 'Try Again →'}
        </button>
      </div>
    </div>
  );
}

// ─── World select screen ──────────────────────────────────────────────────────
function WorldSelect({ worldScores, currentWorld, onSelect }) {
  return (
    <div className="flex-col flex-center gap-2 w-full">
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--accent-gold)' }}>
        🗺️ Choose a World
      </h3>
      <div className="world-map">
        {WORLD_NAMES.map((name, i) => {
          const score = worldScores[i];
          const done = score !== null;
          const stars = done ? calcStars(score, QS_PER_WORLD) : 0;
          const locked = i > 0 && worldScores[i - 1] === null;
          return (
            <div
              key={i}
              className={`world-node ${i === currentWorld ? 'active' : ''} ${done ? 'done' : ''} ${locked ? 'locked' : ''}`}
              onClick={() => !locked && onSelect(i)}
              title={locked ? 'Complete previous world first' : name}
            >
              <span className="world-icon">{WORLD_EMOJIS[i]}</span>
              <span className="world-name">{name}</span>
              <div className="world-stars">
                {[1,2,3].map(s => (
                  <span key={s} style={{ opacity: stars >= s ? 1 : 0.25 }}>⭐</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Question renderer ────────────────────────────────────────────────────────
function QuestionCard({ question, onAnswer, hintLevel, onHint, attempts }) {
  const [selected, setSelected] = useState(null);

  useEffect(() => { setSelected(null); }, [question.id]);

  const handleSelect = (opt) => {
    if (selected !== null) return;
    setSelected(opt);
    setTimeout(() => onAnswer(opt), 600);
  };

  const isString = typeof question.correctAnswer === 'string';

  return (
    <div className="question-card">
      {/* Counter visual */}
      {question.visual === 'counters' && (
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {[question.a, question.b, question.c].map((cnt, gi) => (
            <div key={gi} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', lineHeight: 1.4 }}>
                {Array.from({ length: Math.min(cnt, 10) }).map((_, i) => (
                  <span key={i}>{question.counterEmoji || '⭐'}</span>
                ))}
                {cnt > 10 && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>×{cnt}</span>}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--accent-gold)' }}>{cnt}</div>
            </div>
          ))}
        </div>
      )}

      {/* Bond visual */}
      {question.visual === 'bond3' && (
        <div style={{ marginBottom: '1rem' }}>
          <ThreePartBond
            a={question.a} b={question.b} c={question.c}
            whole={question.missingSlot === 'sum' ? null : question.sum}
            filledA={question.missingSlot !== 'a'}
            filledB={question.missingSlot !== 'b'}
            filledC={question.missingSlot !== 'c'}
            filledWhole={question.missingSlot !== 'sum'}
          />
        </div>
      )}

      {/* Number sentence visual — show ? only for the missing slot */}
      {(question.visual === 'sentence' || question.visual === 'picture') && (
        <div className="number-sentence" style={{ marginBottom: '0.75rem' }}>
          <span className="ns-num">
            {question.missingSlot === 'a' ? <span className="ns-blank" style={{ display:'inline-flex', minWidth:'2rem' }}>?</span> : question.a}
          </span>
          <span className="ns-op">+</span>
          <span className="ns-num">
            {question.missingSlot === 'b' ? <span className="ns-blank" style={{ display:'inline-flex', minWidth:'2rem' }}>?</span> : question.b}
          </span>
          <span className="ns-op">+</span>
          <span className="ns-num">
            {question.missingSlot === 'c' ? <span className="ns-blank" style={{ display:'inline-flex', minWidth:'2rem' }}>?</span> : question.c}
          </span>
          <span className="ns-op">=</span>
          <span className="ns-num" style={{ color: 'var(--primary)' }}>
            {question.missingSlot === 'sum' ? <span style={{ color:'var(--accent-gold)' }}>?</span> : question.sum}
          </span>
        </div>
      )}

      <p className="question-text">{question.questionText}</p>

      {/* Hint */}
      {hintLevel > 0 && (
        <div className="hint-box">
          💡 {hintLevel === 1 ? question.hint1 : question.hint2}
        </div>
      )}

      {/* Options */}
      <div className="mcq-grid" style={{ marginTop: '1rem' }}>
        {question.options.map((opt, i) => {
          const isCorrect = opt === question.correctAnswer || String(opt) === String(question.correctAnswer);
          const isSelected = selected !== null && (opt === selected || String(opt) === String(selected));
          // Only colour the button the student actually clicked:
          //   clicked + right  → green
          //   clicked + wrong  → red
          //   not clicked      → no colour (never reveal the correct one)
          const cls = isSelected ? (isCorrect ? 'correct' : 'incorrect') : '';
          return (
            <button
              key={i}
              className={`mcq-btn ${cls}`}
              onClick={() => handleSelect(opt)}
              disabled={selected !== null}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {/* Hint button */}
      {hintLevel < 2 && attempts > 0 && (
        <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
          <button className="hint-btn" onClick={onHint}>
            💡 Show Hint {hintLevel + 1}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Results screen ───────────────────────────────────────────────────────────
function WorldResults({ world, score, total, stars, xpEarned, onNext, onRetry, isLastWorld }) {
  return (
    <div className="flex-col flex-center gap-2 w-full" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '3rem' }}>{WORLD_EMOJIS[world]}</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--accent-gold)' }}>
        World {world + 1} Complete!
      </h2>
      <p style={{ color: 'var(--text-muted)', fontWeight: 700 }}>
        {WORLD_NAMES[world]}
      </p>
      <div className="results-stars">
        {[1,2,3].map(s => (
          <span key={s} className={`star-item ${stars >= s ? 'earned' : ''}`}
            style={{ animationDelay: `${(s-1)*0.15}s`, filter: stars >= s ? 'none' : 'grayscale(1) opacity(0.3)' }}>
            ⭐
          </span>
        ))}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--accent-green)' }}>
        {score} / {total}
      </div>
      {xpEarned > 0 && (
        <div style={{ color: 'var(--accent-gold)', fontWeight: 800 }}>+{xpEarned} XP earned ⚡</div>
      )}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn-secondary" onClick={onRetry}>🔄 Retry World</button>
        {!isLastWorld
          ? <button className="btn-primary" onClick={onNext}>Next World →</button>
          : <button className="btn-primary" onClick={onNext}>📓 Go to Reflect →</button>
        }
      </div>
    </div>
  );
}

// ─── Main PlayPhase ───────────────────────────────────────────────────────────
export default function PlayPhase({ state, dispatch, goToPhase, completePhase, setXpFloater }) {
  const [mode, setMode] = useState('worldSelect'); // 'worldSelect' | 'playing' | 'results'
  const [worldQuestions, setWorldQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null); // {isCorrect, earnedXP}
  const [hintLevel, setHintLevel] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [worldXP, setWorldXP] = useState(0);
  const [incorrectIds, setIncorrectIds] = useState([]);

  // Stop any in-progress narration when this phase unmounts (module switch)
  useEffect(() => {
    return () => stopNarration();
  }, []);

  const startWorld = useCallback((worldIdx) => {
    dispatch({ type: 'SET_WORLD', payload: worldIdx });
    // Get 10 questions for this world, prefer matching world index, fill from shuffled pool
    const worldQs = questionBank.filter(q => q.world === worldIdx);
    const otherQs = questionBank.filter(q => q.world !== worldIdx);
    const pool = [...fisherYatesShuffle(worldQs), ...fisherYatesShuffle(otherQs)].slice(0, QS_PER_WORLD);
    setWorldQuestions(pool);
    setQIdx(0);
    setScore(0);
    setWorldXP(0);
    setHintLevel(0);
    setAttempts(0);
    setFeedback(null);
    setIncorrectIds([]);
    setMode('playing');
  }, [dispatch]);

  const currentQ = worldQuestions[qIdx];

  const handleAnswer = useCallback((answer) => {
    const isCorrect = String(answer) === String(currentQ.correctAnswer);
    const earned = calcXP(isCorrect, attempts + 1, hintLevel);

    if (isCorrect) {
      dispatch({ type: 'ANSWER_CORRECT' });
      setScore(s => s + 1);
      setWorldXP(x => x + earned);
      if (earned > 0) setXpFloater({ value: earned, key: Date.now() });
    } else {
      dispatch({ type: 'ANSWER_INCORRECT' });
      setIncorrectIds(ids => [...ids, currentQ.id]);
      setAttempts(a => a + 1);
    }

    narrate(feedbackNarration(isCorrect), state.audioEnabled);
    setFeedback({ isCorrect, earnedXP: earned });
  }, [currentQ, attempts, hintLevel, dispatch, state.audioEnabled, setXpFloater]);

  const handleFeedbackNext = useCallback(() => {
    setFeedback(null);
    setHintLevel(0);
    setAttempts(0);
    if (feedback?.isCorrect || attempts >= 2) {
      if (qIdx >= worldQuestions.length - 1) {
        setMode('results');
        completePhase('play');
      } else {
        setQIdx(i => i + 1);
        dispatch({ type: 'NEXT_QUESTION' });
      }
    }
  }, [feedback, qIdx, worldQuestions.length, attempts, dispatch, completePhase]);

  const handleHint = () => {
    dispatch({ type: 'USE_HINT' });
    setHintLevel(h => Math.min(h + 1, 2));
    narrate(hintNarration(currentQ, hintLevel + 1), state.audioEnabled);
  };

  const handleNextWorld = () => {
    const next = state.currentWorld + 1;
    if (next >= WORLD_NAMES.length) {
      completePhase('play');
      goToPhase('reflect');
    } else {
      startWorld(next);
    }
  };

  const handleRetry = () => startWorld(state.currentWorld);

  const stars = calcStars(score, QS_PER_WORLD);

  return (
    <div className="flex-col flex-center gap-2 w-full">
      <div className="phase-chip">🎮 Phase 4 — Play</div>

      {mode === 'worldSelect' && (
        <WorldSelect
          worldScores={state.worldScores}
          currentWorld={state.currentWorld}
          onSelect={startWorld}
        />
      )}

      {mode === 'playing' && currentQ && (
        <>
          <div style={{ width: '100%' }}>
            <div className="quiz-progress-bar">
              <div className="quiz-progress-fill" style={{ width: `${(qIdx / QS_PER_WORLD) * 100}%` }} />
            </div>
            <div className="quiz-label">
              {WORLD_EMOJIS[state.currentWorld]} {WORLD_NAMES[state.currentWorld]} &nbsp;|&nbsp; {qIdx + 1} / {QS_PER_WORLD}
            </div>
          </div>

          <QuestionCard
            question={currentQ}
            onAnswer={handleAnswer}
            hintLevel={hintLevel}
            onHint={handleHint}
            attempts={attempts}
          />

          <button className="btn-secondary" onClick={() => setMode('worldSelect')}>
            ← World Map
          </button>
        </>
      )}

      {mode === 'results' && (
        <WorldResults
          world={state.currentWorld}
          score={score}
          total={QS_PER_WORLD}
          stars={stars}
          xpEarned={worldXP}
          onNext={handleNextWorld}
          onRetry={handleRetry}
          isLastWorld={state.currentWorld >= WORLD_NAMES.length - 1}
        />
      )}

      {feedback && (
        <FeedbackOverlay
          isCorrect={feedback.isCorrect}
          question={currentQ}
          earnedXP={feedback.earnedXP}
          onNext={handleFeedbackNext}
        />
      )}
    </div>
  );
}
