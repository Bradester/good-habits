// Fast check: load, look for failed requests, reopen offline.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../public');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.m4a': 'audio/mp4', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url);
  fs.readFile(f, (e, d) => { if (e) { console.log('404', q.url); r.writeHead(404).end(); } else r.writeHead(200, { 'content-type': types[path.extname(f)] }).end(d); }); });
(async () => { await new Promise(r => srv.listen(8124, r)); const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text() + ' ' + m.location().url));
  await p.goto('http://localhost:8124/'); await p.waitForSelector('#full:enabled'); await p.screenshot({ path: '/tmp/ready.png', fullPage: true });
  await p.evaluate(() => navigator.serviceWorker.ready); srv.close(); srv.closeAllConnections();
  await p.reload(); await p.waitForSelector('#full:enabled', { timeout: 15000 }); console.log('offline ok; errors:', errs); await b.close(); })().catch(e => { console.error(e); process.exit(1); });
