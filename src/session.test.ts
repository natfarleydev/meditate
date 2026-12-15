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
