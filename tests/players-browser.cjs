// The player count in a real browser, in all five games:  node tests/players-browser.cjs [preview address]
// Needs playwright; CHROME_PATH for your own Chromium, GAMES=orbit-rush,ebon-dawn for some of them, SHOTS for pictures.
// Without an address it serves this folder and looks at what each page sends. With a preview (always one with "--" in
// its name, so the real totals are never touched) it also reads /api/stats before and after. One clean profile a link.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.join(__dirname, '..'), T = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const LIVE = process.argv[2], U = LIVE ? LIVE.replace(/\/$/, '') : 'http://localhost:8124', DAY = 864e5;
if (LIVE && !new URL(LIVE).hostname.includes('--')) throw Error('Previews only: this would count into the real totals.');
const srv = LIVE ? null : http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/api/hit') { q.resume(); r.statusCode = 204; return r.end(); }
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(root, p), (e, b) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(b); });
}).listen(8124);
// How each game is started, and what its title or menu does before that.
const wait = ms => new Promise(r => setTimeout(r, ms)), middle = async (p, y = .5) => { const v = p.viewportSize(); await p.mouse.click(v.width / 2, v.height * y); };
const side = p => p.setViewportSize({ width: 640, height: 300 });   // a phone turned sideways
const GAMES = {
  'monster-fusion-tycoon': { link: 'mft_jay', up: p => p.waitForSelector('#start.ready', { timeout: 60000 }), title: async p => { await middle(p); await p.waitForFunction(() => { const s = document.getElementById('start'); return !s || s.classList.contains('gone'); }); }, play: async p => { await wait(1500); await middle(p, .6); } },
  'orbit-rush': { link: 'orb_daily', up: p => p.waitForFunction(() => document.readyState === 'complete'), play: p => p.click('#btn-play', { timeout: 15000 }) },
  'ebon-dawn': { link: 'orb_indie', up: p => p.waitForFunction(() => document.readyState === 'complete'), title: async p => { await p.click('#deploy', { timeout: 60000 }); await wait(500); }, play: p => p.click('#overlay button:has-text("Deploy")', { timeout: 15000 }) },
  'solar-surfer': { link: 'orb_fbring', up: async p => { await side(p); await p.waitForFunction(() => window.ssLoad && window.ssLoad.gone(), null, { timeout: 240000 }); }, play: async p => { const run = () => p.evaluate(() => !!window.ssRuns && window.ssLoad.gone());
      // Set Sail, then the first move.
      for (let i = 0; i < 40 && !await run(); i++) { await p.mouse.click(178, 149); await wait(1500); } await wait(1000); await middle(p); } },
  'stop-the-spuds': { link: 'orb_thring', up: p => p.waitForFunction(() => !!window.stsLoadMs, null, { timeout: 240000 }), title: async p => { await p.waitForFunction(() => document.getElementById('turn').style.display === 'flex'); await middle(p); await wait(1500); await side(p); await p.waitForFunction(() => document.getElementById('turn').style.display !== 'flex'); await wait(500); }, play: p => middle(p) }
};
const tagOf = G => '?ref=' + G.link;
const only = (process.env.GAMES || Object.keys(GAMES).join()).split(',');
const totals = async () => { if (!LIVE) return {}; const d = (await (await fetch(U + '/api/stats?days=3', { cache: 'no-store' })).json()).days, t = {}; for (const day in d) for (const k in d[day]) t[k] = (t[k] || 0) + d[day][k]; return t; };
const since = (a, b) => Object.fromEntries(Object.keys(b).filter(k => b[k] !== (a[k] || 0)).map(k => [k, b[k] - (a[k] || 0)]).sort());
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'], proxy: LIVE && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
  const ua = `Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${b.version().split('.')[0]}.0.0.0 Mobile Safari/537.36`;   // the server drops robots, and a headless browser says it is one
  for (const game of only) {
    const G = GAMES[game]; const hits = []; let c = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: ua, hasTouch: true });
    c.on('request', q => { if (q.url().endsWith('/api/hit')) hits.push(JSON.parse(q.postData())); });
    const open = async (query, ahead = 0, sound = false) => { const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
      await p.addInitScript(ms => { if (!ms) return; const D = Date; window.Date = new Proxy(D, { construct: (t, a) => a.length ? new t(...a) : new t(t.now() + ms), apply: t => new t(t.now() + ms).toString(), get: (t, k) => k === 'now' ? () => t.now() + ms : Reflect.get(t, k) }); }, ahead);
      // A phone plays no sound before the first touch, and Monster Fusion's title waits for that touch. This browser allows it at once.
      if (!sound) await p.addInitScript(() => { const P = window.BaseAudioContext && BaseAudioContext.prototype, was = P && Object.getOwnPropertyDescriptor(P, 'state'); let on = false;
        for (const k of ['pointerdown', 'keydown']) window.addEventListener(k, () => { on = true; }, true); if (was) Object.defineProperty(P, 'state', { ...was, get() { return on ? was.get.call(this) : 'suspended'; } }); });
      await p.goto(`${U}/play/${game}/${query}`, { waitUntil: 'commit' }); return p; };
    const step = async (name, want) => { const got = hits.splice(0).map(h => h.e === 'open' ? [h.e, h.ref, h.who] : [h.e, h.from[0], h.from[1]]); assert.deepEqual(got, want, `${name}: ${JSON.stringify(got)}`); };
    try {
      if (!LIVE && game === 'monster-fusion-tycoon') { const c2 = await b.newContext({ userAgent: ua }), was = c; c = c2; c.on('request', q => { if (q.url().endsWith('/api/hit')) hits.push(JSON.parse(q.postData())); });
        const p = await open(tagOf(G), 0, true); await p.waitForFunction(() => !document.getElementById('start')); await wait(3000); await step('sound allowed, hands off', [['open', G.link, 'new']]); await c2.close(); c = was; }
      const before = await totals(), tag = tagOf(G);
      let p = await open(tag); await G.up(p); if (G.title) await G.title(p); await wait(3500); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${game}-open.png` });
      await step('opened, not played', [['open', G.link, 'new']]); await p.close(); await wait(300); await step('left', []);
      p = await open(tag); await G.up(p); if (G.title) await G.title(p); await G.play(p); await wait(3500); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${game}-play.png` });
      await step('first real play', [['open', G.link, 'new'], ['new', G.link, 0]]); const errs = p.errs; await p.close();
      p = await open(tag); await G.up(p); if (G.title) await G.title(p); await G.play(p); await wait(3500); await step('played again the same day', [['open', G.link, 'back']]); await p.close();
      p = await open('', DAY); await G.up(p); if (G.title) await G.title(p); await G.play(p); await wait(3500); await step('the next day, no tag', [['open', G.link, 'back'], ['back', G.link, 1]]); await p.close();
      assert.deepEqual(errs, []);
      if (LIVE) { await wait(1500); const got = since(before, await totals()), L = G.link, want = {}; for (const g of [game, 'all']) Object.assign(want, { [`open|${L}|new|-|${g}`]: 2, [`open|${L}|back|-|${g}`]: 2, [`new|play|-|-|${g}`]: 1, [`back|play|-|-|${g}`]: 1, [`from|${L}|d0|-|${g}`]: 1, [`from|${L}|d1|-|${g}`]: 1 }); assert.deepEqual(got, Object.fromEntries(Object.entries(want).sort())); }
      console.log('PASS', game, G.link);
    } catch (e) { console.log('FAIL', game, e.message.slice(0, 900)); process.exitCode = 1; }
    await c.close();
  }
  await b.close(); if (srv) srv.close();
})();
