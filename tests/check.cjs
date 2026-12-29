// Real-time run of the 1-minute track, then an offline reload.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../public');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.m4a': 'audio/mp4', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = q.url === '/' ? '/index.html' : q.url; const f = path.join(root, u);
  fs.readFile(f, (e, d) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': types[path.extname(f)] }).end(d)); });
(async () => {
  await new Promise(r => srv.listen(8123, r));
  const o = { args: ['--autoplay-policy=no-user-gesture-required'] };
  let b; try { b = await chromium.launch({ ...o, channel: 'chrome' }); } catch { b = await chromium.launch(o); }
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/'); await p.waitForSelector('#full:enabled');
  await p.screenshot({ path: '/tmp/ready.png', fullPage: true });
  await p.click('#full'); await p.waitForTimeout(3000); console.log('14-min clock after 3s:', await p.textContent('#clock')); await p.click('#stop');
  await p.click('#quick'); await p.waitForSelector('#ask:not([hidden])', { timeout: 90000 });
  await p.click('#yes'); console.log('result:', await p.textContent('#log'));
  await p.evaluate(() => navigator.serviceWorker.ready); srv.close(); srv.closeAllConnections();
  await p.reload(); await p.waitForSelector('#full:enabled'); console.log('offline reload:', await p.textContent('#status'), '| kept:', (await p.textContent('#log')).length > 20);
  console.log('errors:', errs); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
