const FIVE_MINUTES = 5 * 60 * 1000;

export const addFiveMinutes = (endsAt: number, now: number) =>
  Math.max(now, endsAt) + FIVE_MINUTES;

// The three-strike ending in assets/bell.m4a lasts 17 seconds; the timer shows 0:00 while it rings.
const ENDING_MS = 17_000;

export function timeLeft(endsAt: number, now: number) {
  if (now >= endsAt + ENDING_MS) return null;
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

const intervalsLeft = (endsAt: number, now: number) =>
  Math.max(0, Math.ceil((endsAt - now) / FIVE_MINUTES));

export const bellDue = (endsAt: number, lastTick: number, now: number) =>
  intervalsLeft(endsAt, now) < intervalsLeft(endsAt, lastTick);

export const bellDueOnPress = (endsAt: number, lastTick: number, now: number) =>
  now >= endsAt || bellDue(endsAt, lastTick, now);

// The ending strikes three times, even when a late tick has skipped past it.
export const strikesDue = (endsAt: number, lastTick: number, now: number) => {
  if (lastTick < endsAt && now >= endsAt) return 3;
  return bellDue(endsAt, lastTick, now) ? 1 : 0;
};
