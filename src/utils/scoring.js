// src/utils/scoring.js

export function calcXP(isCorrect, attemptCount, hintsUsed) {
  if (!isCorrect) return 0;
  if (attemptCount === 1 && hintsUsed === 0) return 15; // Perfect
  if (attemptCount === 1) return 10;                    // First try with hint
  if (attemptCount === 2) return 7;                     // Second try
  return 5;                                              // Third+ try
}

export function calcStars(score, total) {
  const pct = (score / total) * 100;
  if (pct >= 90) return 3;
  if (pct >= 70) return 2;
  if (pct >= 50) return 1;
  return 0;
}

export function generateDistractors(correct, count = 3) {
  const distractors = new Set();
  const offsets = [-2, -1, 1, 2, 3, -3, 4, -4, 5];
  for (const o of offsets) {
    const d = correct + o;
    if (d > 0 && d !== correct) distractors.add(d);
    if (distractors.size >= count) break;
  }
  return Array.from(distractors).slice(0, count);
}
