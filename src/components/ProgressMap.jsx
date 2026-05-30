import React from 'react';

const PHASES = [
  { key: 'wonder',   label: 'Wonder',   icon: '🔍', num: '01' },
  { key: 'story',    label: 'Story',    icon: '📖', num: '02' },
  { key: 'simulate', label: 'Simulate', icon: '✏️', num: '03' },
  { key: 'play',     label: 'Play',     icon: '🎮', num: '04' },
  { key: 'reflect',  label: 'Reflect',  icon: '📓', num: '05' },
];

export default function ProgressMap({ phase, phaseComplete, goToPhase }) {
  return (
    <nav className="progress-tracker" aria-label="Lesson phases">
      {PHASES.map((p, i) => {
        const isDone   = phaseComplete[p.key];
        const isActive = phase === p.key;
        const dotClass = isDone ? 'complete' : isActive ? 'active' : 'locked';

        return (
          <React.Fragment key={p.key}>
            {i > 0 && (
              <div className={`progress-connector ${phaseComplete[PHASES[i-1].key] ? 'done' : ''}`} />
            )}
            <div
              className="progress-step"
              onClick={() => isDone || isActive ? goToPhase(p.key) : null}
              title={p.label}
              role="button"
              tabIndex={isDone || isActive ? 0 : -1}
              aria-current={isActive ? 'step' : undefined}
              aria-label={`${p.label} ${isDone ? '(complete)' : isActive ? '(current)' : '(locked)'}`}
            >
              <div className={`progress-dot ${dotClass}`}>
                {isDone ? '✓' : p.num}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </nav>
  );
}
