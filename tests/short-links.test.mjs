import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createContext, runInContext } from 'node:vm';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const scripts = [...read('go.html').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const tracker = read('assets/track.js');
const rules = read('_redirects').split('\n').filter(l => l.startsWith('/')).map(l => l.split(/\s+/));

function playUrl(id) {
  const c = createContext({ window: {} });
  runInContext(read('assets/games.js'), c);
  return c.window.ETS_GAMES.find(g => g.id === id).playUrl;
}

// Opens a short address the way a browser would and returns the counted hits and where the visitor ends up.
function open(address, { referrer = '', saved = {}, language = 'en-AU', trackerLoads = true } = {}) {
  const location = new URL('https://ebontidestudios.com' + address);
  const store = init => { const m = new Map(Object.entries(init)); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; };
  const hits = [], went = [], timers = [];
  location.replace = u => went.push(new URL(u, location.origin).toString());
  const window = {};
  const c = createContext({
    window, location, URL, URLSearchParams, setTimeout: f => timers.push(f),
    history: { replaceState: (a, b, u) => { location.href = new URL(u, location.origin).toString(); } },
    sessionStorage: store({}), localStorage: store(saved),
    navigator: { language, sendBeacon: (u, body) => { assert.equal(u, '/api/hit'); hits.push(JSON.parse(body)); return true; } },
    document: { referrer, addEventListener() {} }
  });
  runInContext(scripts[0], c);
  if (trackerLoads) { runInContext(tracker, c); runInContext(scripts[1], c); }
  timers.forEach(f => f());
  return { hits, went };
}
const summary = r => r.hits.map(h => [h.e, h.ref, h.game || '']);

test('every short game address is routed to go.html, and the platform bio links are unchanged', () => {
  // share/<game>.html is go.html with the game's own share picture (tests/share-pages.test.mjs)
  for (const [a, id] of [['orbit', 'orbit-rush'], ['orbitrush', 'orbit-rush'], ['monster', 'monster-fusion-tycoon'], ['monsterfusion', 'monster-fusion-tycoon'], ['solar', 'solar-surfer'], ['dawn', 'ebon-dawn'], ['ebondawn', 'ebon-dawn']]) {
    for (const from of [`/${a}`, `/${a}/*`]) assert.deepEqual(rules.find(r => r[0] === from), [from, `/share/${id}.html`, '200']);
  }
  const bio = { tt: 'tiktok', yt: 'youtube', ig: 'instagram', fb: 'facebook', x: 'x', th: 'threads', dc: 'discord', rd: 'reddit' };
  for (const [code, name] of Object.entries(bio)) {
    assert.deepEqual(rules.find(r => r[0] === '/' + code), ['/' + code, '/links/?ref=' + name, '302']);
    assert.deepEqual(summary(open('/orbit/' + code)), [['visit', name, ''], ['play', name, 'orbit-rush']]);
  }
});

test('typed off a clip: one visit, one play, straight into the right game', () => {
  for (const [a, id] of [['/orbit', 'orbit-rush'], ['/Orbit/', 'orbit-rush'], ['/orbitrush', 'orbit-rush'], ['/monster', 'monster-fusion-tycoon'], ['/monsterfusion', 'monster-fusion-tycoon'], ['/solar', 'solar-surfer'], ['/dawn', 'ebon-dawn'], ['/ebondawn', 'ebon-dawn']]) {
    const r = open(a);
    assert.deepEqual(summary(r), [['visit', 'clip', ''], ['play', 'clip', id]]);
    assert.deepEqual(r.went, [new URL(playUrl(id), 'https://ebontidestudios.com').toString() + '?ref=clip']);
  }
});

test('a named source or a referring site wins over "clip"', () => {
  assert.equal(open('/orbit?ref=ad-br').hits[1].ref, 'ad-br');
  assert.equal(open('/orbit', { referrer: 'https://l.instagram.com/' }).hits[1].ref, 'instagram');
});

test('the language goes to the stats, and to the game only when it was chosen', () => {
  const phone = open('/orbit', { language: 'es-MX' });
  assert.equal(phone.hits[1].lang, 'es');
  assert.equal(phone.went[0], 'https://ebontidestudios.com/play/orbit-rush/?ref=clip');
  assert.equal(open('/orbit?lang=pt-BR').went[0], 'https://ebontidestudios.com/play/orbit-rush/?lang=pt-BR&ref=clip');
  assert.match(open('/orbit', { saved: { 'ets.lang': 'fil' } }).went[0], /lang=fil/);
});

test('the game still opens if the counter does not load, and "do not count me" is respected', () => {
  assert.deepEqual(open('/orbit', { trackerLoads: false }).went, ['https://ebontidestudios.com/play/orbit-rush/?ref=clip']);
  const off = open('/orbit', { saved: { 'ets.notrack': '1' } });
  assert.deepEqual(off.hits, []);
  assert.equal(off.went.length, 1);
});

test('the two big buttons on /links/ point at the games they name', () => {
  const html = read('links/index.html');
  for (const id of ['orbit-rush', 'monster-fusion-tycoon']) assert.ok(html.includes(`data-links-game="${id}" href="${playUrl(id)}"`));
});
