const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../public'), types = { '.html': 'text/html', '.js': 'text/javascript', '.m4a': 'audio/mp4', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url); fs.readFile(f, (e, d) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': types[path.extname(f)] }).end(d)); });
const sizes = { small: { width: 375, height: 667 }, current: { width: 393, height: 815 } /* 852 less the notch and home bar */ };
(async () => { await new Promise(r => srv.listen(0, r)); const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()); let bad = 0, n = 0;
  await Promise.all(Object.entries(sizes).flatMap(([label, viewport]) => [0, 1, 2, 3, 4, 5, 6].map(async d => {
    const p = await (await b.newContext({ viewport, timezoneId: 'Pacific/Auckland', serviceWorkers: 'block' })).newPage();
    await p.clock.install({ time: new Date(Date.UTC(2027, 0, 2 + d, 18)) }); await p.goto(`http://localhost:${srv.address().port}/`); await p.click('#only-cal'); await p.click('#p-all');
    for (let i = 0; i < 7; i++) for (const ms of [19750, 39750]) {
      const r = await p.evaluate(() => [document.getElementById('c-name').textContent, document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth, document.getElementById('cal').className]); n++;
      if (r[1] > 1 || r[2] > 0) { bad++; console.log(label, r); }
      if (process.env.SHOTS && r[3] && (d + i) % 7 === 0) await p.screenshot({ path: `${process.env.SHOTS}/s-${label}-${d}.png` });
      await p.clock.fastForward(ms); await p.clock.runFor(250); } })));
  console.log(`${n} screens checked, ${bad} do not fit`); await b.close(); srv.close(); srv.closeAllConnections(); process.exit(bad ? 1 : 0); })().catch(e => { console.error(e); process.exit(1); });
