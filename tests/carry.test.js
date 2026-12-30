import test from 'node:test'; import assert from 'node:assert/strict';
import { stats, carryProblem, readBackup } from '../public/streak.js';
const m = { meditation: 'x' }, carry = { through: '2026-12-30', streak: 10, total: 200 };
test('the first morning here adds one to both counts', () => assert.deepEqual(stats({ '2026-12-31': m }, '2026-12-31', carry), { total: 201, current: 11, best: 11 }));
test('a day the old app already includes is not counted twice', () => {
  assert.deepEqual(stats({ '2026-12-31': m }, '2026-12-31', { ...carry, through: '2026-12-31' }), { total: 200, current: 10, best: 10 });
  assert.equal(stats({ '2026-12-31': m, '2027-01-01': m }, '2027-01-01', { ...carry, through: '2026-12-31' }).current, 11);
});
test('still alive on an unfinished day, over after a missed one', () => {
  assert.equal(stats({}, '2026-12-31', carry).current, 10);
  assert.deepEqual(stats({}, '2027-01-01', carry), { total: 200, current: 0, best: 10 });
  assert.deepEqual(stats({ '2027-01-01': m }, '2027-01-01', carry), { total: 201, current: 1, best: 10 });
});
test('counts are checked', () => {
  assert.equal(carryProblem(carry, '2026-12-31'), '');
  assert.ok(carryProblem({ ...carry, streak: 201 }, '2026-12-31')); assert.ok(carryProblem({ ...carry, total: NaN }, '2026-12-31')); assert.ok(carryProblem(carry, '2026-12-29'));
});
test('backups keep them', () => assert.deepEqual(readBackup(JSON.stringify({ app: 'good-habits', v: 1, days: {}, carry })), { days: {}, carry, quotes: null }));
