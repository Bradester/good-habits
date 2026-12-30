import test from 'node:test'; import assert from 'node:assert/strict';
import { DAYS, MOVES, schedule, swapMove, localDate } from '../public/plan.js';
test('every day has seven rounds and every move has instructions', () => {
  assert.equal(DAYS.length, 7);
  for (const d of DAYS) { assert.equal(d.moves.length, 7); for (const m of d.moves) assert.equal(MOVES[m]?.length, 3, m); }
});
test('calisthenics never passes 10 minutes, whenever pushups finish', () => {
  for (let t = 0; t < 600; t += 0.5) {
    const s = schedule(t); assert.equal(s[0].start, t); assert.ok(s.at(-1).end <= 600, `at ${t}`);
    s.forEach((p, i) => { assert.ok(p.end > p.start); if (i) assert.equal(p.start, s[i - 1].end); });
  }
});
test('two minutes of pushups leaves seven rounds and ends at 10:00', () => {
  const s = schedule(120); assert.equal(s.filter(p => p.kind === 'work').length, 7); assert.equal(s.at(-1).end, 600);
});
test('late pushups shorten the circuit', () => assert.equal(schedule(200).filter(p => p.kind === 'work').length, 5));
test('swapping gives a different move from the same day', () => {
  for (const d of DAYS) for (const m of d.moves) { const n = swapMove(d.moves, m); assert.notEqual(n, m); assert.ok(d.moves.includes(n)); }
});
test('dates are local', () => assert.equal(localDate(new Date(2026, 11, 31, 0, 5)), '2026-12-31'));
