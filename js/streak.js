// A gentle consistency counter: one missed day is forgiven, and the total never goes down.
const dayNumber = (key) => { const [y, m, d] = key.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
const GRACE_GAP = 2; // days between active days that still continues the run

export function markActive(streak, today) {
  if (streak.last === today) return;
  const gap = streak.last ? dayNumber(today) - dayNumber(streak.last) : Infinity;
  if (gap < 0) return; // device clock moved backwards: leave the record alone
  streak.run = gap <= GRACE_GAP ? streak.run + 1 : 1;
  streak.best = Math.max(streak.best, streak.run);
  streak.total += 1;
  streak.last = today;
}

export function describe(streak, today) {
  if (!streak.last) return '🌱 Your first day begins with one tap';
  const alive = dayNumber(today) - dayNumber(streak.last) <= GRACE_GAP;
  const days = (n) => `${n} day${n === 1 ? '' : 's'}`;
  return alive ? `🌱 ${streak.run}-day streak · ${days(streak.total)} in all`
               : `🌱 Welcome back · ${days(streak.total)} in all`;
}
