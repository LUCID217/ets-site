// New and returning players per day: every game page carries the count, it counts each player once a day, and nothing
// it does can slow a load or stop a game.
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { block, putIn } from '../tools/players.mjs';
import { storeName, playDay } from '../netlify/functions/shared.mjs';
const root = new URL('..', import.meta.url), read = p => fs.readFileSync(new URL(p, root), 'utf8');
const GAMES = ['monster-fusion-tycoon', 'orbit-rush', 'stop-the-spuds', 'solar-surfer', 'ebon-dawn'];
const code = block().replace(/^<script[^>]*>/, '').replace(/<\/script>\n$/, '');

const METHODS = { getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; }, setItem(k, v) { this[k] = String(v); }, removeItem(k) { delete this[k]; } };
const drawer = (o = {}) => Object.assign(Object.create(METHODS), o);
// One page opening. go(ms) lets time pass; load() is the page finishing its load.
function open(store, { game = 'orbit-rush', at = '2027-01-10T20:00:00', search = '', beacon = () => true, online = true, seen = 'visible' } = {}) {
  let now = 0, today = new Date(at).getTime(); const hits = [], timers = [], on = {};
  class FakeDate extends Date { constructor(...a) { super(...(a.length ? a : [today + now])); } }
  const add = (t, f) => { (on[t] ||= []).push(f); };
  const document = { visibilityState: seen, readyState: 'loading', addEventListener: add };
  const window = { location: { pathname: `/play/${game}/`, search }, document, addEventListener: add, setTimeout: (f, ms) => timers.push([now + ms, f]),
    navigator: { onLine: online, sendBeacon: (u, b) => { assert.equal(u, '/api/hit'); const ok = beacon(); if (ok) hits.push(JSON.parse(b)); return ok; } } };
  if (typeof store === 'function') Object.defineProperty(window, 'localStorage', { get: store }); else window.localStorage = store;
  vm.runInNewContext(code, { window, document, Date: FakeDate });
  const go = ms => { now += ms; for (const t of timers.splice(0)) t[0] <= now ? t[1]() : timers.push(t); };
  return { hits, go, timers, document, load() { document.readyState = 'complete'; (on.load || []).forEach(f => f()); }, wake(day) { today = new Date(day).getTime() - now; (on.visibilitychange || []).forEach(f => f()); }, on };
}
const play = (store, o) => { const p = open(store, o); p.load(); p.go(5000); return p.hits; };
const plain = x => JSON.parse(JSON.stringify(x));

test('each game page carries this exact count once, before the first script of the game', () => {
  for (const g of GAMES) {
    const page = read(`play/${g}/index.html`);
    assert.equal(page.split('id="ets-players"').length, 2, g);
    assert.equal(page.search(/<script[\s>]/), page.indexOf(block()), `${g}: run node tools/players.mjs play/${g}`);
    assert.equal(putIn(page), page, g);
  }
  assert.match(read('tools/week.sh'), /node tools\/players\.mjs "\$dest"/);
});

test('the save each game makes is the one the count looks for', () => {
  for (const [g, key] of Object.entries({ 'orbit-rush': 'orbitRush.save.v1', 'stop-the-spuds': 'sts.played', 'solar-surfer': 'ss.played', 'ebon-dawn': 'ets.ebondawn.field.01', 'monster-fusion-tycoon': 'mft_save' })) {
    const page = read(`play/${g}/index.html`).replace(block(), '');
    const all = page + (g === 'monster-fusion-tycoon' ? [...page.matchAll(/base64,([A-Za-z0-9+/=]{2000,})/g)].map(m => Buffer.from(m[1], 'base64').toString()).join('') : '');
    assert.ok(all.includes(key), g + ' ' + key);
  }
});

test('new on the first day, once; returning on any later day, once', () => {
  const s = drawer();
  assert.deepEqual(plain(play(s)), [{ e: 'new', game: 'orbit-rush', day: '2027-01-10', all: 'new' }]);
  assert.deepEqual(play(s), [], 'the same day again');
  assert.deepEqual(plain(play(s, { at: '2027-01-11T00:05:00' })), [{ e: 'back', game: 'orbit-rush', day: '2027-01-11', all: 'back' }]);
  assert.deepEqual(plain(play(s, { at: '2027-02-20T09:00:00' })).map(h => h.e), ['back']);
});

test('a second game the same day counts for that game but not as a second player', () => {
  const s = drawer(); play(s);
  assert.deepEqual(plain(play(s, { game: 'ebon-dawn' })), [{ e: 'new', game: 'ebon-dawn', day: '2027-01-10' }]);
  assert.deepEqual(plain(play(s, { game: 'solar-surfer', at: '2027-01-12T09:00:00' })), [{ e: 'new', game: 'solar-surfer', day: '2027-01-12', all: 'back' }]);
});

test('a save from before the count means returning; one made by this very visit does not', () => {
  assert.deepEqual(plain(play(drawer({ 'orbitRush.save.v1': '{}' }))).map(h => [h.e, h.all]), [['back', 'back']]);
  assert.deepEqual(plain(play(drawer({ mft_save: '{}' }))).map(h => [h.e, h.all]), [['new', 'back']]);
  const s = drawer(), p = open(s); s['orbitRush.save.v1'] = '{}'; p.load(); p.go(3000);
  assert.deepEqual(p.hits, [], 'left after three seconds');
  assert.deepEqual(plain(play(s)).map(h => h.e), ['new'], 'back the same day is still their first day');
});

test('nothing happens until the game has loaded and been open five seconds', () => {
  const p = open(drawer()); p.go(60000); assert.equal(p.timers.length, 0); assert.deepEqual(p.hits, []);
  p.load(); p.go(4900); assert.deepEqual(p.hits, []); p.go(100); assert.equal(p.hits.length, 1);
  assert.doesNotMatch(code, /createElement|\.src\s*=|await |XMLHttpRequest|fetch\(/, 'no file to load, nothing to wait for');
});

test('a game left open overnight counts again when it is picked up', () => {
  const p = open(drawer()); p.load(); p.go(5000); p.wake('2027-01-11T08:00:00'); p.go(5000);
  assert.deepEqual(plain(p.hits).map(h => [h.e, h.day]), [['new', '2027-01-10'], ['back', '2027-01-11']]);
});

test('hidden, offline or refused: not counted, and tried again next time', () => {
  for (const o of [{ seen: 'hidden' }, { online: false }, { beacon: () => false }, { beacon: () => { throw Error('blocked'); } }]) {
    const s = drawer(); assert.deepEqual(play(s, o), []); assert.equal(play(s).length, 1);
  }
});

test('storage that is blocked, full or damaged never reaches the game', () => {
  assert.deepEqual(play(() => { throw Error('SecurityError'); }), []);
  assert.deepEqual(play(() => null), []);
  const full = drawer(); Object.setPrototypeOf(full, { ...METHODS, setItem() { throw Error('QuotaExceeded'); } }); assert.deepEqual(play(full), []);
  for (const bad of ['{', 'null', '7', '[]', '{"first":null}']) assert.equal(play(drawer({ 'ets.days': bad })).length, 1, bad);
});

test('?notrack=1 on the site or on a game turns it off', () => {
  assert.deepEqual(play(drawer({ 'ets.notrack': '1' })), []);
  const s = drawer(); assert.deepEqual(play(s, { search: '?ref=x&notrack=1' }), []); assert.deepEqual(play(s), []);
});

// The two functions, with a drawer in place of Netlify's store.
async function load(file, stores) {
  globalThis.__store = ({ name }) => { const m = stores[name] ||= {}; return { get: async k => m[k] && structuredClone(m[k]), getWithMetadata: async k => m[k] ? { data: structuredClone(m[k]), etag: JSON.stringify(m[k]) } : null, setJSON: async (k, v, o = {}) => { const modified = o.onlyIfNew ? !m[k] : o.onlyIfMatch === JSON.stringify(m[k]); if (modified) m[k] = v; return { modified }; }, list: async () => ({ blobs: Object.keys(m).map(key => ({ key })) }) }; };
  const src = read(`netlify/functions/${file}.mjs`).replace("import { getStore } from '@netlify/blobs';", 'const getStore = globalThis.__store;').replace("'./shared.mjs'", `'${new URL('netlify/functions/shared.mjs', root)}'`);
  return (await import('data:text/javascript,' + encodeURIComponent(src) + `//${Math.random()}`)).default;
}
const today = new Date().toISOString().slice(0, 10);

test('the server adds one for the game and one for all games, and keeps nothing else', async () => {
  const stores = {}, hit = await load('hit', stores), stats = await load('stats', stores);
  const send = (body, host = 'ebontidestudios.com', ua = 'Mozilla/5.0 (Linux; Android 14)') => hit(new Request(`https://${host}/api/hit`, { method: 'POST', body: JSON.stringify(body), headers: { 'user-agent': ua } }), { geo: { country: { code: 'AU' } }, ip: '203.0.113.9' });
  assert.equal((await send({ e: 'back', game: 'ebon-dawn', day: today, all: 'back' })).status, 204);
  assert.equal((await send({ e: 'new', game: 'orbit-rush', day: today })).status, 204);
  assert.equal((await send({ e: 'back', game: 'ebon-dawn', day: '1999-01-01', all: 'nonsense', lang: 'en', ref: 'tiktok' })).status, 204);
  assert.equal((await send({ e: 'new', day: today })).status, 400);
  assert.equal((await send({ e: 'new', game: 'orbit-rush' }, undefined, 'Googlebot')).status, 204);
  assert.equal((await send({ e: 'visit', ref: 'tiktok', lang: 'en' })).status, 204);
  const want = { 'back|-|-|-|ebon-dawn': 2, 'back|-|-|-|all': 1, 'new|-|-|-|orbit-rush': 1, 'visit|tiktok|AU|en|-': 1 };
  assert.deepEqual(stores, { 'ets-stats': { ['d/' + today]: want } });
  await send({ e: 'new', game: 'orbit-rush', all: 'new' }, 'deploy-preview-44--ets-games.netlify.app');
  assert.deepEqual(stores['ets-stats']['d/' + today], want, 'a preview never touches the real totals');
  assert.deepEqual((await (await stats(new Request('https://ebontidestudios.com/api/stats?days=7'))).json()).days, { [today]: want });
});

test('days: a player\'s own date is used only when it is today somewhere', () => {
  const now = Date.parse('2027-01-10T22:00:00Z');
  for (const d of ['2027-01-09', '2027-01-10', '2027-01-11']) assert.equal(playDay(d, now), d);
  for (const d of ['2027-01-08', '2027-01-12', '', undefined, 5, '__proto__']) assert.equal(playDay(d, now), '2027-01-10');
  assert.equal(storeName('https://ebontidestudios.com/api/hit'), 'ets-stats');
  assert.equal(storeName('https://deploy-preview-45--ets-games.netlify.app/api/hit'), 'ets-stats-preview');
});
