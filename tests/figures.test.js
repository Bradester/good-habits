import test from 'node:test'; import assert from 'node:assert/strict';
import { FIGURES, poseAt, solve, draw, view } from '../public/figures.js';
import { MOVES } from '../public/plan.js';
test('every move has a figure, and so do the pushups and the stretch', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), [...Object.keys(MOVES), 'Pushups', 'Stretch'].sort());
});
for (const name of Object.keys(FIGURES)) test(`${name}: stays in frame, on the floor and in one piece`, () => {
  const total = FIGURES[name].frames.reduce((a, [, s]) => a + s, 0), top = -Number(view(name).split(' ')[1]); let last;
  for (let t = 0; t < total + .2; t += .05) {
    const s = solve(poseAt(name, t)), pts = [s.hip, s.neck, s.head, ...s.arms.flatMap(a => [a.mid, a.end]), ...s.legs.flatMap(l => [l.mid, l.end])];
    for (const [x, y] of pts) assert.ok(Math.abs(x) <= 66 && y >= -1 && y <= top, `${t.toFixed(2)}s at ${x.toFixed(0)},${y.toFixed(0)}`);
    for (const l of [...s.arms, ...s.legs]) assert.ok(l.missed < 5, `${t.toFixed(2)}s out of reach by ${l.missed.toFixed(1)}`);
    if (last) pts.forEach((q, i) => assert.ok(Math.hypot(q[0] - last[i][0], q[1] - last[i][1]) < 24, `${t.toFixed(2)}s point ${i} jumps`));
    last = pts;
  }
  assert.doesNotMatch(draw(name, .3), /NaN|undefined/);
});
