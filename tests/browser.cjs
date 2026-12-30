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
  await p.click('#b-go'); assert.ok(!(await p.isVisible('#p-sets'))); await shot('3a-one-set'); await p.click('#p-split'); await p.click('[data-reps="10"]'); await p.click('[data-reps="8"]'); await p.click('#p-undo');
  assert.equal(await text('#c-name'), '15 pushups to go'); await shot('3-pushups');
  await p.click('#c-pause'); await p.clock.runFor(60000); await p.click('#c-pause'); // paused time does not count
  await p.clock.runFor(118000); await p.click('#p-all');
  assert.match(await text('#c-step'), /Get ready, round 1 of 7/); assert.equal(await text('#c-name'), 'Superman');
  await p.click('#c-swap'); assert.equal(await text('#c-name'), 'Bird dog');
  await p.clock.runFor(21000); assert.match(await text('#c-step'), /Go, round 1/); await shot('4-move');
  await p.clock.runFor(400000); assert.equal(await text('#c-name'), 'Stretch');
  await p.clock.runFor(60000); await p.waitForSelector('#done:not([hidden])');
  const d = (await log())['2026-12-31']; assert.deepEqual(d.calisthenics.sets, [10, 15]); assert.ok(d.calisthenics.seconds <= 600, String(d.calisthenics.seconds));
  await p.fill('#d-note', 'Listen first'); await shot('5-done'); await p.click('#d-home');
  assert.match(await text('#h-recent'), /Both halves/); assert.equal((await log())['2026-12-31'].note, 'Listen first'); await shot('6-home-after');
  // Pushups never finished: stops at 10:00 and does not count
  await p.clock.runFor(24 * 3600e3); await p.reload(); await p.waitForSelector('#start:enabled');
  await p.click('#only-cal'); await p.click('#p-split'); await p.click('[data-reps="5"]'); await p.clock.runFor(601000);
  assert.match(await text('#d-sub'), /Time is up at 5 pushups/); assert.equal((await log())['2027-01-01'], undefined);
  await p.click('#d-home');
  // Stop needs two taps
  await p.click('#only-cal'); await p.click('#c-stop'); assert.ok(await p.isVisible('#cal')); await p.click('#c-stop'); assert.ok(await p.isVisible('#home'));
  await p.evaluate(() => navigator.serviceWorker.ready); srv.close(); srv.closeAllConnections();
  await p.reload(); await p.waitForSelector('#start:enabled'); assert.match(await text('#h-recent'), /Both halves/);
  assert.deepEqual(errs, []); console.log('browser run passed, offline reopen included'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
