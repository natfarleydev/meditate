import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addFiveMinutes, timeLeft } from './session.ts';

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

test('there is no time left before a session starts or once it ends', () => {
  assert.equal(timeLeft(IDLE, NOON), null);
  assert.equal(timeLeft(at(5), at(5)), null);
  assert.equal(timeLeft(at(5), at(9)), null);
});
