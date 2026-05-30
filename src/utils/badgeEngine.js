// src/utils/badgeEngine.js

export const BADGES = [
  { id: 'first_correct',    name: 'First Add!',       icon: '⭐', desc: 'Get your first correct answer' },
  { id: 'perfect_world',    name: 'Perfect 10!',      icon: '🏆', desc: 'Score 10/10 in a world' },
  { id: 'streak_5',         name: 'On Fire!',         icon: '🔥', desc: 'Get a 5-answer streak' },
  { id: 'make_a_ten_hero',  name: 'Ten Hero',         icon: '🔟', desc: 'Use Make-a-10 strategy 3 times' },
  { id: 'simulate_master',  name: 'Sim Master',       icon: '🎮', desc: 'Complete all 3 simulation stations' },
  { id: 'story_reader',     name: 'Story Star',       icon: '📖', desc: 'Complete the Story phase' },
  { id: 'reflect_thinker',  name: 'Deep Thinker',     icon: '🧠', desc: 'Complete the Reflect phase' },
  { id: 'full_journey',     name: 'Full Journey!',    icon: '🌟', desc: 'Complete all 5 phases' },
];

export function checkBadges(state) {
  const newBadges = [];
  const { xp, streak, maxStreak, worldScores, simStationsComplete, phaseComplete, badges } = state;

  const has = (id) => badges.includes(id);

  if (!has('first_correct') && xp > 0) newBadges.push('first_correct');
  if (!has('streak_5') && maxStreak >= 5) newBadges.push('streak_5');
  if (!has('simulate_master') && simStationsComplete.every(Boolean)) newBadges.push('simulate_master');
  if (!has('story_reader') && phaseComplete.story) newBadges.push('story_reader');
  if (!has('reflect_thinker') && phaseComplete.reflect) newBadges.push('reflect_thinker');

  const perfect = worldScores.find(s => s === 10);
  if (!has('perfect_world') && perfect !== undefined) newBadges.push('perfect_world');

  if (!has('full_journey') &&
    phaseComplete.wonder && phaseComplete.story &&
    phaseComplete.simulate && phaseComplete.play && phaseComplete.reflect) {
    newBadges.push('full_journey');
  }

  return newBadges;
}
