import React, { useState, useEffect } from 'react';
import { narrate, stopNarration } from '../../utils/audio.js';
import { reflectNarration } from '../../utils/narration.js';
import FormattedText from '../shared/FormattedText.jsx';

const REFLECT_PROMPTS = [
  { icon: '🤔', q: 'Which **adding strategy** did you like best today? Why?' },
  { icon: '🌍', q: 'Can you think of a time when **adding three things** would be useful?' },
  { icon: '🤖', q: 'Teach LearnFlow! Explain how to use **Make-a-Ten** in your own words.' },
];

function PromptCard({ prompt, idx, onSubmit }) {
  const [text, setText] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: `You are LearnFlow, a friendly Grade 2 math tutor. A student has answered a reflection question about adding three numbers. Give a warm, encouraging 2-3 sentence response. Acknowledge what they wrote, add one interesting insight, and end with encouragement. Keep it simple for a 7-8 year old. Do not use markdown.`,
          messages: [{ role: 'user', content: `Question: "${prompt.q}"\n\nStudent answered: "${text}"` }],
        }),
      });
      const data = await res.json();
      const aiText = data.content?.find(b => b.type === 'text')?.text || 'Great thinking! You are becoming an adding expert!';
      setResponse(aiText);
      onSubmit();
    } catch {
      setResponse('Amazing answer! You are thinking like a real mathematician! Keep practising and you will go far! 🌟');
      onSubmit();
    }
    setLoading(false);
  };

  return (
    <div className="card w-full">
      <div className="reflect-prompt">
        {prompt.icon} <FormattedText text={prompt.q} />
      </div>
      <textarea
        className="journal-textarea"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Write your answer here..."
        rows={3}
        disabled={!!response}
      />
      {!response ? (
        <button
          className="btn-primary"
          style={{ marginTop: '0.75rem', width: '100%' }}
          onClick={submit}
          disabled={!text.trim() || loading}
        >
          {loading ? '🤔 LearnFlow is thinking...' : '💬 Ask LearnFlow'}
        </button>
      ) : (
        <div className="ai-response" style={{ marginTop: '0.75rem' }}>
          <span style={{ fontWeight: 800, color: 'var(--accent-green)', display: 'block', marginBottom: '0.3rem' }}>
            🤖 LearnFlow says:
          </span>
          {response}
        </div>
      )}
    </div>
  );
}

export default function ReflectPhase({ state, dispatch, goToPhase, completePhase, setShowConfetti }) {
  const [promptIdx, setPromptIdx] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [done, setDone] = useState(false);

  const prompt = REFLECT_PROMPTS[promptIdx];

  useEffect(() => {
    narrate(reflectNarration(promptIdx), state.audioEnabled);
    return () => stopNarration();
  }, [promptIdx, state.audioEnabled]);

  const handleSubmit = () => {
    setAnsweredCount(c => c + 1);
  };

  const nextPrompt = () => {
    if (promptIdx < REFLECT_PROMPTS.length - 1) {
      setPromptIdx(i => i + 1);
    } else {
      completePhase('reflect');
      setShowConfetti(true);
      setDone(true);
      setTimeout(() => setShowConfetti(false), 4000);
    }
  };

  const totalXP = state.xp;
  const totalQs = state.worldScores.filter(s => s !== null).reduce((a, b) => a + (b || 0), 0);

  if (done) {
    return (
      <div className="flex-col flex-center gap-2 w-full" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '4rem' }}>🎊</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--accent-gold)' }}>
          Journey Complete!
        </h2>
        <p style={{ color: 'var(--text-muted)', fontWeight: 700, maxWidth: 400 }}>
          <FormattedText text="You have mastered **Adding Three Numbers**! You explored all five phases and showed amazing thinking." />
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', width: '100%', maxWidth: 360 }}>
          {[
            { icon: '⚡', val: totalXP, label: 'Total XP' },
            { icon: '✅', val: totalQs, label: 'Correct' },
            { icon: '🏆', val: state.badges.length, label: 'Badges' },
          ].map(s => (
            <div key={s.label} className="card" style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
              <div style={{ fontSize: '1.8rem' }}>{s.icon}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--accent-gold)' }}>{s.val}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '1rem' }}>
          <button className="btn-secondary" onClick={() => dispatch({ type: 'RESET_SESSION' })}>
            🔄 Start Again
          </button>
          <button className="btn-primary" onClick={() => goToPhase('play')}>
            🎮 Keep Practising
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-col flex-center gap-2 w-full">
      <div className="phase-chip">📓 Phase 5 — Reflect</div>

      <h2 className="section-title" style={{ fontSize: 'clamp(1.2rem,3vw,1.8rem)' }}>
        What did you <span className="highlight">learn</span>? 🧠
      </h2>

      <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-end', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>
        {REFLECT_PROMPTS.map((_, i) => (
          <span key={i} style={{ color: i < promptIdx ? 'var(--accent-green)' : i === promptIdx ? 'var(--primary)' : 'var(--text-dim)' }}>
            {i < promptIdx ? '✅' : i === promptIdx ? '●' : '○'}
          </span>
        ))}
      </div>

      <PromptCard key={promptIdx} prompt={prompt} idx={promptIdx} onSubmit={handleSubmit} />

      {answeredCount > 0 && (
        <button className="btn-nav" onClick={nextPrompt}>
          {promptIdx < REFLECT_PROMPTS.length - 1 ? 'Next Prompt →' : '🎉 Complete Journey!'}
        </button>
      )}

      <div style={{ display: 'flex', gap: '0.75rem', alignSelf: 'flex-start' }}>
        <button className="btn-secondary" onClick={() => goToPhase('play')}>
          ← Back to Practice
        </button>
        <button className="btn-secondary" onClick={() => goToPhase('intro')}>
          🏠 Home
        </button>
      </div>
    </div>
  );
}
