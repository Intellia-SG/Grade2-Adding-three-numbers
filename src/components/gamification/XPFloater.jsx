import React from 'react';

export default function XPFloater({ value }) {
  return (
    <div
      className="xp-floater"
      style={{ top: '5rem', right: '1.5rem' }}
    >
      +{value} XP ⚡
    </div>
  );
}
