import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addFiveMinutes, bellDue, bellDueOnPress, strikesDue, timeLeft } from './session.ts';

const IDLE = 0;
const NOON = Date.UTC(2026, 0, 1, 12, 0);
const at = (minutes: number, seconds = 0) => Date.UTC(2026, 0, 1, 12, minutes, seconds);

test('the first press starts a 5 minute session', () => {
  assert.equal(timeLeft(addFiveMinutes(IDLE, NOON), NOON), '5:00');
});

test('pressing again adds 5 minutes to the time left', () => {
  const endsAt = addFiveMinutes(IDLE, NOON);
  assert.equal(timeLeft(addFiveMinutes(endsAt, at(1, 40)), at(1, 40)), '8:20');
});

test('part of a second counts as a whole one, so the display starts at 5:00 and ends on the bell', () => {
  const endsAt = addFiveMinutes(IDLE, NOON);
  assert.equal(timeLeft(endsAt, NOON + 250), '5:00');
  assert.equal(timeLeft(endsAt, at(4, 59) + 750), '0:01');
});

test('there is no time left before a session starts, or once its 17 second ending has rung out', () => {
  assert.equal(timeLeft(IDLE, NOON), null);
  assert.equal(timeLeft(at(5), at(5, 17)), null);
  assert.equal(timeLeft(at(5), at(9)), null);
});

test('the timer stays at 0:00 for the 17 seconds the ending rings', () => {
  assert.equal(timeLeft(at(5), at(5)), '0:00');
  assert.equal(timeLeft(at(5), at(5, 16) + 999), '0:00');
});

test('the bell is due when the time left passes a multiple of 5 minutes', () => {
  assert.equal(bellDue(at(10), at(4, 59), at(5)), true);
  assert.equal(bellDue(at(10), at(9, 59), at(10)), true);
});

test('the bell is not due between multiples, or again on the next tick', () => {
  assert.equal(bellDue(at(10), at(2), at(3)), false);
  assert.equal(bellDue(at(10), at(5), at(5, 1)), false);
});

test('adding time neither rings the bell nor moves the next one', () => {
  const extended = addFiveMinutes(at(5), at(1, 40));
  assert.equal(bellDue(extended, at(1, 40), at(1, 41)), false);
  assert.equal(bellDue(extended, at(4, 59), at(5)), true);
});

test('the bell stays silent before a session starts and after it ends', () => {
  assert.equal(bellDue(IDLE, at(4, 59), at(5)), false);
  assert.equal(bellDue(at(10), at(14, 59), at(15)), false);
});

test('pressing rings the bell only when it starts a session or lands on a bell not yet rung', () => {
  assert.equal(bellDueOnPress(IDLE, at(1), at(2)), true);
  assert.equal(bellDueOnPress(at(10), at(2), at(2, 1)), false);
  assert.equal(bellDueOnPress(at(10), at(4, 59) + 900, at(5) + 50), true);
});

test('the ending strikes three times when the session ends, even on a late tick', () => {
  assert.equal(strikesDue(at(10), at(9, 59), at(10)), 3);
  assert.equal(strikesDue(at(10), at(9, 30), at(11)), 3);
});

test('an interval bell strikes once, and nothing rings after the ending', () => {
  assert.equal(strikesDue(at(10), at(4, 59), at(5)), 1);
  assert.equal(strikesDue(at(10), at(2), at(3)), 0);
  assert.equal(strikesDue(at(10), at(10), at(10, 1)), 0);
  assert.equal(strikesDue(IDLE, at(4, 59), at(5)), 0);
});
