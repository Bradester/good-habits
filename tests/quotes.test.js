import test from 'node:test'; import assert from 'node:assert/strict';
import { QUOTES } from '../public/quotes.js';
import { THEMES, emptyState, themeFor, quoteFor, mergeQuotes } from '../public/daily.js';
import { addDays } from '../public/streak.js';
test('30 quotes for each theme, all with an author and a source link', () => {
  for (const t of THEMES) assert.equal(QUOTES.filter(q => q[1] === t).length, 30, t);
  assert.equal(new Set(QUOTES.map(q => q[0])).size, 150); assert.equal(new Set(QUOTES.map(q => q[2])).size, 150);
  for (const [, , text, author, work, source] of QUOTES) { assert.ok(text && author && work); assert.match(source, /^https:\/\//); }
});
test('five days in a row cover all five themes, over a year end too', () => {
  for (let i = 0; i < 400; i++) assert.equal(new Set([0, 1, 2, 3, 4].map(n => themeFor(addDays('2026-12-20', i + n)))).size, 5);
});
test('150 days without a repeat, and the same quote all day', () => {
  let s = emptyState(), q; const seen = new Set();
  for (let i = 0; i < 150; i++) {
    const d = addDays('2026-12-31', i); [q, s] = quoteFor(d, QUOTES, s); seen.add(q[0]);
    assert.equal(q[1], themeFor(d)); assert.equal(quoteFor(d, QUOTES, s)[0], q);
  }
  assert.equal(seen.size, 150); [q] = quoteFor(addDays('2026-12-31', 150), QUOTES, s); assert.ok(q);
});
test('a hidden quote never comes back, even when its whole theme is hidden', () => {
  const d = '2026-12-31', theme = QUOTES.filter(q => q[1] === themeFor(d)); let s = emptyState();
  for (let i = 0; i < 30; i++) { const [q, n] = quoteFor(d, QUOTES, s); assert.ok(!s.hidden.includes(q[0])); s = { ...n, hidden: [...n.hidden, q[0]] }; }
  assert.equal(s.hidden.length, theme.length); assert.equal(quoteFor(d, QUOTES, s)[0], null);
});
test('restoring a backup only adds', () => {
  const m = mergeQuotes({ ...emptyState(), favourites: ['a'] }, { favourites: ['b', 3], hidden: 'x' });
  assert.deepEqual(m.favourites, ['a', 'b']); assert.deepEqual(m.hidden, []);
});
