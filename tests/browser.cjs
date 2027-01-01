// Full morning in Chrome with a fast-forwarded clock, then an offline reopen.
// Run: NODE_PATH=$(npm root -g) node tests/browser.cjs   (needs playwright)
const { chromium } = require('playwright'); const assert = require('assert/strict');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../public'), SHOTS = process.env.SHOTS;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.m4a': 'audio/mp4', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url);
  fs.readFile(f, (e, d) => { if (e) r.writeHead(404).end(); else r.writeHead(200, { 'content-type': types[path.extname(f)] }).end(d); }); });
(async () => {
  await new Promise(r => srv.listen(8125, r));
  const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] }).catch(() => chromium.launch());
  const c = await b.newContext({ viewport: { width: 375, height: 667 }, timezoneId: 'Pacific/Auckland', deviceScaleFactor: 2 });
  const p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const skip = async ms => { await p.clock.fastForward(ms - 250); await p.clock.runFor(250); }; // quick, even with the figure moving
  const shot = n => SHOTS && p.screenshot({ path: `${SHOTS}/${n}.png`, fullPage: true });
  const text = s => p.textContent(s), log = () => p.evaluate(() => JSON.parse(localStorage.getItem('good-habits-log'))?.days);
  await p.clock.install({ time: new Date('2026-12-30T17:00:00Z') }); // Thursday 06:00 in Auckland
  await p.goto('http://localhost:8125/'); await p.waitForSelector('#start:enabled');
  assert.match(await text('#h-title'), /Thursday/); assert.match(await text('#h-moves'), /Back and posture/); await shot('1-home');
  // Meditation: jump to just before the closing bell
  await p.click('#start'); await p.waitForFunction(() => document.getElementById('bell').currentTime > 0.3); await shot('2-meditation');
  await p.evaluate(() => { document.getElementById('bell').currentTime = 838.8; });
  await p.waitForSelector('#between:not([hidden])', { timeout: 8000 }); assert.ok((await log())['2026-12-31'].meditation);
  // Calisthenics: sets, undo, pause, swap, swap back to time, end at the limit
  await p.click('#b-go'); assert.ok(!(await p.isVisible('#p-sets'))); assert.ok(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'the pushup screen scrolls'); await shot('3a-one-set'); await p.click('#p-split'); await p.click('[data-reps="10"]'); await p.click('[data-reps="8"]'); await p.click('#p-undo');
  assert.equal(await text('#c-name'), '15 pushups to go'); await shot('3-pushups');
  await p.click('#c-pause'); await skip(60000); await p.click('#c-pause'); // paused time does not count
  await skip(118000); await p.click('#p-all');
  assert.match(await text('#c-step'), /Get ready, round 1 of 7/); assert.equal(await text('#c-name'), 'Superman');
  await p.click('#c-swap'); assert.equal(await text('#c-name'), 'Bird dog'); await shot('3b-ready');
  await skip(21000); assert.match(await text('#c-step'), /Go, round 1/); await shot('4-move');
  const fits = () => p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1);
  assert.ok(await fits(), 'the exercise screen scrolls on a small phone');
  const fig = () => p.evaluate(() => document.getElementById('c-fig').innerHTML); const f1 = await fig(); await p.clock.runFor(500); assert.notEqual(await fig(), f1);
  await p.click('#c-pause'); await p.clock.runFor(100); const f2 = await fig(); await p.clock.runFor(1000); assert.equal(await fig(), f2); await p.click('#c-pause');
  await skip(400000); assert.equal(await text('#c-name'), 'Stretch');
  await skip(60000); await p.waitForSelector('#done:not([hidden])');
  const d = (await log())['2026-12-31']; assert.deepEqual(d.calisthenics.sets, [10, 15]); assert.ok(d.calisthenics.seconds <= 600, String(d.calisthenics.seconds));
  const q1 = await text('#d-quote blockquote'); await p.click('#d-quote [data-q=keep]'); assert.match(await text('#d-quote [data-q=keep]'), /Saved/);
  await p.fill('#d-note', 'Listen first'); await shot('5-done'); await p.click('#d-home');
  assert.equal(await text('#h-quote blockquote'), q1); assert.equal(await text('#s-now'), '1'); assert.equal((await log())['2026-12-31'].note, 'Listen first'); await shot('6-home-after');
  // Apple Health: hidden until turned on, then one link that moves from one half to the next
  assert.ok(!(await p.isVisible('#h-health'))); await p.click('#h-progress'); await p.click('#a-setup summary'); await shot('6a-health-setup'); await p.click('#a-toggle'); await p.click('#g-home');
  await p.evaluate(() => document.addEventListener('click', e => { const a = e.target.closest('.health a'); if (a) { e.preventDefault(); (window.opened ||= []).push(a.href); } }));
  assert.equal(await text('#h-health a'), 'Add meditation to Apple Health'); await shot('6b-health'); await p.click('#h-health a'); await p.clock.runFor(400);
  assert.equal(await text('#h-health a'), 'Add calisthenics to Apple Health'); await p.click('#h-health a'); await p.clock.runFor(400);
  assert.equal(await p.locator('#h-health a').count(), 0); await shot('6c-health-sent');
  const opened = await p.evaluate(() => window.opened); assert.match(opened[0], /^shortcuts:\/\/run-shortcut\?name=Log%20Meditation&input=text&text=2026-12-31%2005%3A\d\d$/); assert.match(opened[1], /name=Log%20Calisthenics&input=text&text=2026-12-31%2006%3A\d\d$/);
  await p.click('#h-health button'); assert.equal(await text('#h-health a'), 'Add meditation to Apple Health');
  // Pushups never finished: stops at 10:00 and does not count
  await skip(24 * 3600e3); await p.reload(); await p.waitForSelector('#start:enabled');
  await p.click('#only-cal'); await p.click('#p-split'); await p.click('[data-reps="5"]'); await skip(601000);
  assert.match(await text('#d-sub'), /Time is up at 5 pushups/); assert.equal((await log())['2027-01-01'], undefined);
  const q2 = await text('#d-quote blockquote'); assert.notEqual(q2, q1); await p.click('#d-quote button:last-child');
  assert.notEqual(await text('#d-quote blockquote'), q2); await p.click('#d-home');
  assert.ok(!(await p.isVisible('#h-quote'))); // nothing finished today
  await p.click('#h-progress'); assert.match(await text('#q-restore'), /1 hidden quote$/); await p.click('#q-restore'); assert.ok(!(await p.isVisible('#q-restore'))); await p.click('#g-home');
  // Jan 1 unfinished: streak still alive. Jan 2: missed, so it is over until yesterday is added by hand.
  assert.equal(await text('#s-now'), '1');
  await skip(24 * 3600e3); await p.reload(); await p.waitForSelector('#start:enabled'); assert.equal(await text('#s-now'), '0');
  await p.click('#h-progress'); await shot('7-missed'); await p.click('[data-add="both"]'); assert.ok(!(await p.isVisible('#g-missed')));
  assert.match(await text('#g-day'), /added by hand/); await p.click('#g-prev'); await p.click('[aria-label^="Thursday, 31 December"], [aria-label^="Thursday 31 December"]');
  assert.match(await text('#g-day'), /meditation and calisthenics. Note: Listen first/); await shot('8-calendar');
  // Favourites are listed; a hidden quote is replaced and can be brought back
  assert.equal(await text('#q-list li div'), q1); await shot('8a-favourites');
  // Backup, wipe, restore gives the same log; a wrong file changes nothing
  const saved = await log(); await p.evaluate(() => { navigator.canShare = undefined; });
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#g-export')]); const file = await dl.path();
  await p.evaluate(() => localStorage.setItem('good-habits-log', JSON.stringify({ v: 1, days: { '2026-01-05': { meditation: 'x' } } })));
  await p.setInputFiles('#g-file', { name: 'b.json', mimeType: 'application/json', buffer: fs.readFileSync(file) });
  await p.waitForFunction(() => /Restored/.test(document.getElementById('g-backup').textContent));
  assert.deepEqual(await log(), { '2026-01-05': { meditation: 'x' }, ...saved });
  await p.setInputFiles('#g-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  await p.waitForFunction(() => /not a Good Habits backup/.test(document.getElementById('g-backup').textContent));
  assert.equal(Object.keys(await log()).length, 3);
  // Earlier counts join on to the run that starts the day after them
  await p.click('#k-open'); assert.equal(await p.inputValue('#k-through'), '2026-01-04');
  await p.fill('#k-streak', '300'); await p.fill('#k-total', '200'); await p.fill('#k-through', '2026-12-30'); await p.click('#k-form button');
  assert.match(await text('#k-problem'), /cannot be more/);
  await p.fill('#k-streak', '10'); await p.click('#k-form button'); assert.ok(!(await p.isVisible('#k-form')));
  assert.match(await text('#g-line'), /12 in a row, best 12, 202 in total/); await shot('8b-carry');
  await p.click('#g-home'); assert.equal(await text('#s-now'), '12'); await shot('9-home');
  // Stop needs two taps
  await p.click('#only-cal'); await p.click('#c-stop'); assert.ok(await p.isVisible('#cal')); await p.click('#c-stop'); assert.ok(await p.isVisible('#home'));
  await p.evaluate(() => navigator.serviceWorker.ready); srv.close(); srv.closeAllConnections();
  await p.reload(); await p.waitForSelector('#start:enabled'); assert.equal(await text('#s-total'), '202');
  assert.deepEqual(errs, []); console.log('browser run passed, offline reopen included'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
