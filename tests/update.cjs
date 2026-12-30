// The installed bell test must turn into the app. NEW picks the folder that replaces it.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const NEW = process.env.NEW || path.join(__dirname, '../public'); let root = process.env.OLD;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.m4a': 'audio/mp4', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url);
  fs.readFile(f, (e, d) => { if (e) r.writeHead(404).end(); else r.writeHead(200, { 'content-type': types[path.extname(f)], 'cache-control': 'max-age=600' }).end(d); }); });
(async () => { await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()); const c = await b.newContext(); let p = await c.newPage();
  await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1000);
  await p.evaluate(() => localStorage.setItem('good-habits-log', '{"v":1,"days":{"2026-12-31":{"meditation":"x","calisthenics":{"at":"x"}}},"carry":{"through":"2026-12-30","streak":10,"total":200}}'));
  root = NEW; await p.close(); p = await c.newPage(); await p.goto(url); console.log('1st open, at once:', await p.title(), '| total days shown:', await p.evaluate(() => document.getElementById('s-total')?.textContent));
  await p.waitForTimeout(4000); console.log('1st open, after 4s:', await p.title(), '| total days shown:', await p.evaluate(() => document.getElementById('s-total')?.textContent));
  await p.close(); p = await c.newPage(); await p.goto(url); await p.waitForTimeout(500); console.log('2nd open:', await p.title(), '| total days shown:', await p.evaluate(() => document.getElementById('s-total')?.textContent), '| log kept:', await p.evaluate(() => !!localStorage.getItem('good-habits-log')));
  await b.close(); srv.close(); srv.closeAllConnections(); })().catch(e => { console.error(e); process.exit(1); });
