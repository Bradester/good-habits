import test from 'node:test';
import assert from 'node:assert/strict';
import { startOf, shortcutUrl, healthParts } from '../public/health.js';
const local = (...a) => new Date(...a).toISOString();
const day = { meditation: local(2027, 0, 2, 0, 10), calisthenics: { at: local(2027, 0, 2, 17, 30), seconds: 540 } };

test('start times are local, 24-hour, and can fall on the day before', () => {
  assert.equal(startOf('meditation', day), '2027-01-01 23:56');
  assert.equal(startOf('calisthenics', day), '2027-01-02 17:21');
});
test('the link names the shortcut and passes the start time as text', () => {
  assert.equal(shortcutUrl('calisthenics', day), 'shortcuts://run-shortcut?name=Log%20Calisthenics&input=text&text=2027-01-02%2017%3A21');
});
test('only real, unsent halves are offered', () => {
  assert.deepEqual(healthParts(day), { next: 'meditation', sent: [] });
  assert.deepEqual(healthParts(day, { meditation: true }), { next: 'calisthenics', sent: ['meditation'] });
  assert.deepEqual(healthParts(day, { meditation: true, calisthenics: true }).next, null);
  assert.deepEqual(healthParts({ ...day, byHand: true }), { next: null, sent: [] });
  assert.deepEqual(healthParts({}), { next: null, sent: [] });
  assert.equal(startOf('meditation', { meditation: 'x' }), null);
});
