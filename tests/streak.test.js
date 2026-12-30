import test from 'node:test'; import assert from 'node:assert/strict';
import { stats, addDays, monthCells, readBackup, mergeDays } from '../public/streak.js';
const m = { meditation: 'x' }, c = { calisthenics: { at: 'x' } };
const log = (...ks) => Object.fromEntries(ks.map(k => [k, m]));
test('day one', () => assert.deepEqual(stats({ '2026-12-31': { ...m, ...c } }, '2026-12-31'), { total: 1, current: 1, best: 1 }));
test('empty log', () => assert.deepEqual(stats({}, '2026-12-31'), { total: 0, current: 0, best: 0 }));
test('either half counts, a note alone does not', () => {
  assert.equal(stats({ '2026-12-30': m, '2026-12-31': c }, '2026-12-31').current, 2);
  assert.equal(stats({ '2026-12-31': { note: 'hi' } }, '2026-12-31').total, 0);
});
test('alive until the end of today, over after a missed day', () => {
  const d = log('2026-12-30', '2026-12-31');
  assert.equal(stats(d, '2027-01-01').current, 2); assert.deepEqual(stats(d, '2027-01-02'), { total: 2, current: 0, best: 2 });
});
test('best run survives a gap, and year ends join up', () => {
  const d = log('2026-12-30', '2026-12-31', '2027-01-01', '2027-01-03');
  assert.deepEqual(stats(d, '2027-01-03'), { total: 4, current: 1, best: 3 });
});
test('daylight saving days and leap day are ordinary days', () => {
  assert.equal(stats(log('2027-04-03', '2027-04-04', '2027-04-05'), '2027-04-05').current, 3);
  assert.equal(stats(log('2027-09-25', '2027-09-26', '2027-09-27'), '2027-09-27').current, 3);
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
});
test('January 2027 starts on a Friday', () => { const x = monthCells(2027, 0); assert.equal(x.indexOf('2027-01-01'), 4); assert.equal(x.length, 35); });
test('backups are checked, and the phone wins when merging', () => {
  assert.throws(() => readBackup('nope'), /not a Good Habits/); assert.throws(() => readBackup('{"app":"good-habits","v":1,"days":{"bad":{}}}'), /damaged/);
  assert.deepEqual(mergeDays({ a: { note: 'phone' } }, { a: { note: 'file', ...m }, b: c }), { a: { note: 'phone', ...m }, b: c });
});
