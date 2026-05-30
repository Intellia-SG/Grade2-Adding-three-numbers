import React from 'react';

export default function StreakCounter({ streak }) {
  if (streak === 0) return null;
  return (
    <div className="streak-badge" title={`${streak} answer streak!`}>
      🔥{streak}
    </div>
  );
}
