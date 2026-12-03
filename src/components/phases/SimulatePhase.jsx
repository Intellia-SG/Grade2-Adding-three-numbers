import React, { useState, useEffect } from 'react';
import { narrate, stopNarration } from '../../utils/audio.js';
import { simulateStationIntro } from '../../utils/narration.js';
import ThreePartBond from '../shared/ThreePartBond.jsx';
import FormattedText from '../shared/FormattedText.jsx';
import ModalPopup from '../shared/ModalPopup.jsx';

// ── Station 1: Counter Collector ──────────────────────────────────────────────
function CounterCollector({ onComplete }) {
  const A = 4, B = 6, C = 3;
  const [countA, setCountA] = useState(0);
  const [countB, setCountB] = useState(0);
  const [countC, setCountC] = useState(0);
  const [poured, setPoured] = useState(false);

  const fullA = countA >= A, fullB = countB >= B, fullC = countC >= C;
  const allFull = fullA && fullB && fullC;

  const add = (group) => {
    if (group === 'a' && countA < A) setCountA(c => c + 1);
    if (group === 'b' && countB < B) setCountB(c => c + 1);
    if (group === 'c' && countC < C) setCountC(c => c + 1);
  };

  return (
    <div className="flex-col flex-center gap-2 w-full">
      <p style={{ color: 'var(--text-muted)', fontWeight: 700, textAlign: 'center', fontSize: '0.9rem' }}>
        <FormattedText text="Click each basket to add items one by one. **Fill all three baskets!**" />
      </p>

      <div className="baskets-row">
        {[
          { label: 'Red 🍎', count: countA, max: A, group: 'a', emoji: '🍎', color: '#ef4444' },
          { label: 'Blue 🫐', count: countB, max: B, group: 'b', emoji: '🫐', color: '#3b82f6' },
          { label: 'Green 🍏', count: countC, max: C, group: 'c', emoji: '🍏', color: '#22c55e' },
        ].map(basket => (
          <div
            key={basket.group}
            className={`basket ${basket.count === basket.max ? 'highlight' : ''}`}
            onClick={() => add(basket.group)}
            role="button"
            style={{ cursor: basket.count < basket.max ? 'pointer' : 'default' }}
          >
            <div className="basket-label">{basket.label}</div>
            <div className="basket-emoji">{basket.emoji.repeat(Math.min(basket.count, 6))}</div>
            <div className="basket-count" style={{ color: basket.color }}>
              {basket.count}<span style={{ fontSize: '1rem', color: 'var(--text-dim)' }}>/{basket.max}</span>
            </div>
          </div>
        ))}
      </div>

      <ThreePartBond
        a={A} b={B} c={C} whole={A + B + C}
        filledA={fullA} filledB={fullB} filledC={fullC}
        filledWhole={allFull}
        labelA="red" labelB="blue" labelC="green"
      />

      {allFull && !poured && (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--accent-green)', marginBottom: '0.5rem' }}>
            🎉 {A} + {B} + {C} = {A + B + C}!
          </div>
          <button className="btn-primary" onClick={() => { setPoured(true); onComplete(); }}>
            Great! Next Station →
          </button>
        </div>
      )}
    </div>
  );
}

// ── Station 2: Ten-Frame Builder ──────────────────────────────────────────────
function TenFrameBuilder({ onComplete }) {
  const A = 6, B = 4, C = 5;
  const [step, setStep] = useState(0);
  const [cells, setCells] = useState(Array(20).fill(null));
  const [done, setDone] = useState(false);

  const placeA = () => {
    const next = [...cells];
    for (let i = 0; i < A; i++) next[i] = 'a';
    setCells(next);
    setStep(1);
  };

  const placeB = () => {
    const next = [...cells];
    for (let i = A; i < A + B; i++) next[i] = 'b';
    setCells(next);
    setStep(2);
  };

  const makeTen = () => {
    const next = [...cells];
    for (let i = 0; i < 10; i++) next[i] = 'make10';
    setCells(next);
    setStep(3);
  };

  const addC = () => {
    const next = [...cells];
    for (let i = 10; i < 10 + C; i++) next[i] = 'c';
    setCells(next);
    setStep(4);
    setDone(true);
  };

  const STEPS = [
    { label: `Place ${A} orange counters`, action: placeA, color: 'var(--primary)' },
    { label: `Place ${B} blue counters`, action: placeB, color: 'var(--accent-blue)' },
    { label: `Make a 10! (${A} + ${B} = 10)`, action: makeTen, color: 'var(--accent-green)' },
    { label: `Now add ${C} more purple counters`, action: addC, color: 'var(--accent-purple)' },
  ];

  const colorMap = { a: 'filled-a', b: 'filled-b', make10: 'filled-make10', c: 'filled-b' };

  return (
    <div className="flex-col flex-center gap-2 w-full">
      <p style={{ color: 'var(--text-muted)', fontWeight: 700, textAlign: 'center', fontSize: '0.9rem' }}>
        <FormattedText text={`Use **Make-a-Ten strategy**: **${A} + ${B} + ${C} = ?**`} />
      </p>

      <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-lg)', padding: '1rem', width: '100%', maxWidth: 320, margin: '0 auto' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textAlign: 'center', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
          Ten Frame (2 rows × 5)
        </p>
        <div className="ten-frame">
          {cells.map((cell, i) => (
            <div key={i} className={`ten-frame-cell ${cell ? colorMap[cell] : ''}`}>
              {cell === 'a' ? '🟠' : cell === 'b' ? '🔵' : cell === 'make10' ? '✅' : cell === 'c' ? '🟣' : ''}
            </div>
          ))}
        </div>
      </div>

      {!done ? (
        <button className="btn-primary" onClick={STEPS[step]?.action} style={{ background: STEPS[step]?.color }}>
          {step + 1}. {STEPS[step]?.label}
        </button>
      ) : (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--accent-green)', marginBottom: '0.5rem' }}>
            🎉 {A} + {B} + {C} = {A + B + C}! Make-a-Ten worked!
          </div>
          <button className="btn-primary" onClick={onComplete}>Next Station →</button>
        </div>
      )}
    </div>
  );
}

// ── Station 3: Number Race ────────────────────────────────────────────────────
const RACE_QUESTIONS = [
  { a: 3, b: 7, c: 5, sum: 15, pair: [3, 7] },
  { a: 9, b: 1, c: 8, sum: 18, pair: [9, 1] },
  { a: 4, b: 6, c: 7, sum: 17, pair: [4, 6] },
];

function NumberRace({ onComplete }) {
  const [qIdx, setQIdx] = useState(0);
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);

  const q = RACE_QUESTIONS[qIdx];

  const check = () => {
    if (!input) return;
    const val = parseInt(input, 10);
    if (val === q.sum) {
      setResult('correct');
    } else {
      setResult('incorrect');
    }
  };

  const next = () => {
    if (qIdx >= RACE_QUESTIONS.length - 1) {
      onComplete();
    } else {
      setQIdx(i => i + 1);
      setInput('');
      setResult(null);
    }
  };

  return (
    <div className="flex-col flex-center gap-2 w-full">
      <p style={{ color: 'var(--text-muted)', fontWeight: 700, textAlign: 'center', fontSize: '0.9rem' }}>
        Complete the number sentence! Question {qIdx + 1} of {RACE_QUESTIONS.length}
      </p>

      <div className="number-sentence">
        <span className="ns-num">{q.a}</span>
        <span className="ns-op">+</span>
        <span className="ns-num">{q.b}</span>
        <span className="ns-op">+</span>
        <span className="ns-num">{q.c}</span>
        <span className="ns-op">=</span>
        <span className={`ns-blank ${input ? 'filled' : ''}`}>{input || ''}</span>
      </div>

      {q.pair && (
        <div className="hint-box" style={{ fontSize: '0.82rem' }}>
          💡 Tip: {q.pair[0]} + {q.pair[1]} = {q.pair[0] + q.pair[1]} (Make a Ten!)
        </div>
      )}

      <div className="number-pad">
        {[1,2,3,4,5,6,7,8,9,0,'⌫','✓'].map(k => (
          <button
            key={k}
            className={`num-key ${k === '⌫' ? 'del' : ''}`}
            onClick={() => {
              if (k === '⌫') setInput(i => i.slice(0, -1));
              else if (k === '✓') check();
              else if (String(input).length < 3) setInput(i => i + k);
            }}
            disabled={result !== null}
          >{k}</button>
        ))}
      </div>

      {result && (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: result === 'correct' ? 'var(--accent-green)' : 'var(--accent-red)', marginBottom: '0.5rem' }}>
            {result === 'correct' ? `✅ Correct! ${q.a} + ${q.b} + ${q.c} = ${q.sum}` : `❌ Not quite! The answer is ${q.sum}`}
          </div>
          <button className="btn-primary" onClick={next}>
            {qIdx >= RACE_QUESTIONS.length - 1 ? '🎉 Complete Simulate!' : 'Next →'}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Main SimulatePhase ────────────────────────────────────────────────────────
const STATIONS = [
  { id: 0, name: 'Counter Collector', icon: '🧺', desc: 'Drag the objects from each basket into the big tray. Watch your number bond fill up!' },
  { id: 1, name: 'Ten-Frame Builder', icon: '🔟', desc: 'Find two numbers that make ten. Then add the third number. Make-a-Ten is your superpower!' },
  { id: 2, name: 'Number Race',       icon: '🏁', desc: 'Complete the number sentence. Use a strategy if you need a hint!' },
];

export default function SimulatePhase({ state, dispatch, goToPhase, completePhase }) {
  const station = state.currentSimStation;
  const [showIntroModal, setShowIntroModal] = useState(false);

  useEffect(() => {
    narrate(simulateStationIntro(station), state.audioEnabled);
    setShowIntroModal(true);
    return () => stopNarration();
  }, [station, state.audioEnabled]);

  const markDone = () => {
    dispatch({ type: 'COMPLETE_SIM_STATION', payload: station });
    if (station < 2) {
      dispatch({ type: 'ADVANCE_SIM_STATION' });
    } else {
      completePhase('simulate');
      goToPhase('play');
    }
  };

  return (
    <div className="flex-col flex-center gap-2 w-full">
      <div className="phase-chip">✏️ Phase 3 — Simulate</div>

      <h2 className="section-title" style={{ fontSize: 'clamp(1.2rem,3vw,1.8rem)' }}>
        Build the <span className="highlight">Concept</span>
      </h2>

      {/* Station tabs */}
      <div className="station-tabs">
        {STATIONS.map(s => (
          <button
            key={s.id}
            type="button"
            className={`station-tab ${s.id === station ? 'active' : ''} ${state.simStationsComplete[s.id] ? 'done' : ''}`}
            onClick={() => dispatch({ type: 'SET_SIM_STATION', payload: s.id })}
            aria-current={s.id === station ? 'step' : undefined}
          >
            {state.simStationsComplete[s.id] ? '✅' : s.icon} {s.name}
          </button>
        ))}
      </div>

      {/* Station content */}
      <div className="card w-full">
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>
          {STATIONS[station].icon} Station {station + 1}: {STATIONS[station].name}
        </div>

        {station === 0 && <CounterCollector onComplete={markDone} />}
        {station === 1 && <TenFrameBuilder onComplete={markDone} />}
        {station === 2 && <NumberRace onComplete={markDone} />}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', alignSelf: 'flex-start' }}>
        <button className="btn-secondary" onClick={() => goToPhase('story')}>
          ← Back to Story
        </button>
        <button className="btn-secondary" onClick={() => goToPhase('intro')}>
          🏠 Home
        </button>
      </div>

      {/* Station Instruction Popup */}
      {showIntroModal && (
        <ModalPopup
          isOpen={true}
          type="instruction"
          title={`Station ${station + 1}: ${STATIONS[station].name}`}
          icon={STATIONS[station].icon}
          primaryBtnText="Let's Build! 🚀"
          onPrimary={() => setShowIntroModal(false)}
          onClose={() => setShowIntroModal(false)}
        >
          <p style={{ fontSize: '1.05rem', lineHeight: 1.6, textAlign: 'center' }}>
            <FormattedText text={STATIONS[station].desc} />
          </p>
        </ModalPopup>
      )}
    </div>
  );
}
