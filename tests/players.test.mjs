// New and returning players per day: every game page carries the count, it counts each player once a day, and nothing
// it does can slow a load or stop a game.
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { block, putIn } from '../tools/players.mjs';
import { storeName, playDay, cleanAge, AGES } from '../netlify/functions/shared.mjs';
const root = new URL('..', import.meta.url), read = p => fs.readFileSync(new URL(p, root), 'utf8');
const GAMES = ['monster-fusion-tycoon', 'orbit-rush', 'stop-the-spuds', 'solar-surfer', 'ebon-dawn'];
const code = block().replace(/^<script[^>]*>/, '').replace(/<\/script>\n$/, '');

const METHODS = { getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; }, setItem(k, v) { this[k] = String(v); }, removeItem(k) { delete this[k]; } };
const drawer = (o = {}) => Object.assign(Object.create(METHODS), o);
// One page opening. go(ms) lets time pass; load() is the page finishing its load.
// begin() is the game being played, the way each game's own page shows it.
function open(store, { game = 'orbit-rush', at = '2027-01-10T20:00:00', search = '', beacon = () => true, online = true, seen = 'visible', referrer = '', visit = drawer() } = {}) {
  // Openings are kept apart from players; visit is the browser tab's own storage.
  const body = new Set(), start = new Set(), hud = { hidden: true }, turn = { style: { display: 'none' } };
  let now = 0, today = new Date(at).getTime(); const hits = [], opens = [], timers = [], on = {};
  class FakeDate extends Date { constructor(...a) { super(...(a.length ? a : [today + now])); } static now() { return today + now; } }
  const add = (t, f) => { (on[t] ||= []).push(f); };
  const document = { referrer, visibilityState: seen, readyState: 'loading', addEventListener: add, body: { classList: { contains: c => body.has(c) } }, getElementById: id => ({ hud, turn, start: { classList: { contains: c => start.has(c) } } })[id] || null };
  const window = { location: { pathname: `/play/${game}/`, search, hostname: 'ebontidestudios.com' }, document, sessionStorage: visit, addEventListener: add, setTimeout: (f, ms) => timers.push([now + ms, f]),
    navigator: { onLine: online, sendBeacon: (u, b) => { assert.equal(u, '/api/hit'); const ok = beacon(), h = JSON.parse(b); if (ok) (h.e === 'open' ? opens : hits).push(h); return ok; } } };
  if (typeof store === 'function') Object.defineProperty(window, 'localStorage', { get: store }); else window.localStorage = store;
  vm.runInNewContext(code, { window, document, Date: FakeDate, URLSearchParams, URL });
  const go = ms => { const end = now + ms; for (;;) { timers.sort((a, b) => a[0] - b[0]); if (!timers.length || timers[0][0] > end) break; const t = timers.shift(); now = t[0]; t[1](); } now = end; };
  const touch = (ev = {}) => (on.pointerdown || []).forEach(f => f(ev)), key = ev => (on.keydown || []).forEach(f => f(ev));
  const leave = () => { document.visibilityState = 'hidden'; (on.visibilitychange || []).forEach(f => f()); (on.pagehide || []).forEach(f => f()); };
  const ready = () => { start.add('gone'); window.stsLoadMs = 900; window.ssLoad = { gone: () => true }; };   // the game is up, nobody has done anything yet
  const begin = () => { ready(); window.ssRuns = 1; touch(); body.add('inrun'); hud.hidden = false; };
  return { hits, opens, turn, key, leave, go, timers, document, window, touch, ready, begin, body, load() { document.readyState = 'complete'; (on.load || []).forEach(f => f()); }, wake(day) { today = new Date(day).getTime() - now; (on.visibilitychange || []).forEach(f => f()); }, on };
}
const play = (store, o) => { const p = open(store, o); p.load(); p.begin(); p.go(5000); return p.hits; };
// The link story travels with a hit but has tests of its own, so the older tests read a hit without it.
const stories = x => JSON.parse(JSON.stringify(x));
const plain = x => stories(x).map(({ from, allFrom, ...h }) => h);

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
  assert.deepEqual(plain(play(s)), [{ e: 'new', game: 'orbit-rush', day: '2027-01-10', by: 'play', all: 'new' }]);
  assert.deepEqual(play(s), [], 'the same day again');
  assert.deepEqual(plain(play(s, { at: '2027-01-11T00:05:00' })), [{ e: 'back', game: 'orbit-rush', day: '2027-01-11', by: 'play', all: 'back' }]);
  assert.deepEqual(plain(play(s, { at: '2027-02-20T09:00:00' })).map(h => h.e), ['back']);
});

test('a second game the same day counts for that game but not as a second player', () => {
  const s = drawer(); play(s);
  assert.deepEqual(plain(play(s, { game: 'ebon-dawn' })), [{ e: 'new', game: 'ebon-dawn', day: '2027-01-10', by: 'play' }]);
  assert.deepEqual(plain(play(s, { game: 'solar-surfer', at: '2027-01-12T09:00:00' })), [{ e: 'new', game: 'solar-surfer', day: '2027-01-12', by: 'play', all: 'back' }]);
});

test('a save from before the count means returning; one made by this very visit does not', () => {
  assert.deepEqual(plain(play(drawer({ 'orbitRush.save.v1': '{}' }))).map(h => [h.e, h.all]), [['back', 'back']]);
  assert.deepEqual(plain(play(drawer({ mft_save: '{}' }))).map(h => [h.e, h.all]), [['new', 'back']]);
  // Opens the game, never plays (the game still makes its save), and plays for the first time two days later.
  const s = drawer(), p = open(s); s['orbitRush.save.v1'] = '{}'; p.load(); p.ready(); p.go(60000);
  assert.deepEqual(p.hits, [], 'a minute on the menu');
  assert.deepEqual(plain(play(s, { at: '2027-01-12T09:00:00' })).map(h => [h.e, h.all]), [['new', 'new']], 'the first day is the first day played');
});

test('days kept by the first version: a counted day stands, a page that was only opened does not', () => {
  const was = (first, last) => drawer({ 'ets.days': JSON.stringify({ first, last }), 'orbitRush.save.v1': '{}' });
  assert.deepEqual(plain(play(was({ 'orbit-rush': '2027-01-02', all: '2027-01-02' }, { 'orbit-rush': '2027-01-02', all: '2027-01-02' }))).map(h => [h.e, h.all]), [['back', 'back']]);
  assert.deepEqual(plain(play(was({ 'orbit-rush': '2027-01-02', all: '2027-01-02' }, {}))).map(h => [h.e, h.all]), [['new', 'new']]);
  assert.deepEqual(plain(play(was({ 'orbit-rush': 'before', all: 'before' }, {}))).map(h => [h.e, h.all]), [['back', 'back']]);
});

test('opening a game is not playing it: each game counts when play begins', () => {
  for (const game of GAMES) {
    const p = open(drawer(), { game }); p.go(60000); assert.equal(p.timers.length, 0, 'nothing runs while the game loads');
    p.load(); p.go(60000); p.ready(); p.go(60000); assert.deepEqual(p.hits, [], game + ' is open and ready, nobody has played');
    if (!/spuds|monster/.test(game)) { p.touch(); p.go(60000); assert.deepEqual(p.hits, [], game + ': a tap on the menu'); }
    p.begin(); p.go(1000); assert.equal(p.hits.length, 1, game);
    p.go(600000); assert.equal(p.hits.length, 1); assert.equal(p.timers.length, 0, 'and then it stops looking');
  }
  assert.doesNotMatch(code, /createElement|\.src\s*=|await |XMLHttpRequest|fetch\(/, 'no file to load, nothing to wait for');
});

test('the tap that clears a title screen is not play; the next one is', () => {
  const s = drawer(), q = { game: 'monster-fusion-tycoon', search: '?ref=mft_jay' };
  const title = open(s, q); title.load(); title.go(5000);
  title.touch(); title.ready(); title.key({ key: 'Enter', repeat: true }); title.go(60000);
  assert.deepEqual([title.opens.length, title.hits.length], [1, 0], 'title only, then gone');
  const p = open(s, q); p.load(); p.touch(); p.ready(); p.go(3000); assert.equal(p.hits.length, 0);
  p.touch(); p.go(1000); assert.deepEqual(stories(p.hits), [{ e: 'new', game: q.game, day: '2027-01-10', by: 'play', from: ['mft_jay', 0], all: 'new', allFrom: ['mft_jay', 0] }], 'the first monster');
  p.touch(); p.go(60000); assert.equal(p.hits.length, 1, 'the second');
  assert.deepEqual(stories(play(s, { game: q.game, at: '2027-01-11T20:00:00' })).map(h => [h.e, h.from]), [['back', ['mft_jay', 1]]], 'next day, no tag');
  const spuds = open(drawer(), { game: 'stop-the-spuds' }); spuds.turn.style.display = 'flex'; spuds.load(); spuds.ready(); spuds.touch(); spuds.turn.style.display = 'none'; spuds.go(60000);
  assert.equal(spuds.hits.length, 0, 'a tap on "turn your phone sideways, or tap here"'); spuds.touch(); spuds.go(1000); assert.equal(spuds.hits.length, 1);
  const surf = open(drawer(), { game: 'solar-surfer' }); surf.load(); surf.window.ssRuns = 1; surf.window.ssLoad = { gone: () => false }; surf.touch(); surf.ready(); surf.go(60000);
  assert.equal(surf.hits.length, 0, 'a first run that started by itself, with one tap on the loading picture'); surf.touch(); surf.go(1000); assert.equal(surf.hits.length, 1, 'the first move');
  for (const game of ['monster-fusion-tycoon', 'stop-the-spuds']) {
    const auto = open(drawer(), { game }); auto.ready(); auto.load(); auto.go(60000); assert.equal(auto.hits.length, 0, game + ': sound allowed, no title, nobody there');
    for (const ev of [{ key: 'r', ctrlKey: true }, { key: 'Tab' }, { key: 'F5' }]) auto.key(ev);
    auto.go(2000); assert.equal(auto.hits.length, 0, game + ': a key for the browser');
    auto.key({ key: 'Enter' }); auto.go(1000); assert.equal(auto.hits.length, 1, game + ': a key for the game');
    const early = open(drawer(), { game }); early.touch(); early.load(); early.ready(); early.go(60000); assert.equal(early.hits.length, 0, game + ': a touch while it loads');
  }
});

test('an opening is counted once a visit, by the link of that visit, and never makes a player', () => {
  for (const game of GAMES) {
    const s = drawer(), visit = drawer(), o = { game, visit, search: '?ref=orb_daily' }, p = open(s, o);
    assert.equal(p.opens.length, 0, 'nothing is sent while the game loads'); p.load(); p.ready(); p.go(60000);
    assert.deepEqual(stories(p.opens), [{ e: 'open', game, day: '2027-01-10', ref: 'orb_daily', who: 'new', all: 'new' }]); assert.equal(p.hits.length, 0, game);
    const again = open(s, o); again.load(); again.leave(); assert.equal(again.opens.length, 0, 'a reload is the same visit');
    const other = GAMES.find(g => g !== game), second = open(s, { ...o, game: other }); second.load();
    assert.deepEqual(stories(second.opens), [{ e: 'open', game: other, day: '2027-01-10', ref: 'orb_daily', who: 'new' }], 'a second game is not a second person');
    play(s, { game }); const back = open(s, { game, at: '2027-01-12T10:00:00', visit, search: '?ref=orb_indie' }); back.load();
    assert.deepEqual(stories(back.opens), [{ e: 'open', game, day: '2027-01-12', ref: 'orb_indie', who: 'back', all: 'back' }], 'a player coming back is told apart');
  }
});

test('leaving before the game has loaded is an opening; a tab nobody looked at is not', () => {
  const gone = open(drawer(), { search: '?ref=orb_indie' }); gone.leave(); assert.equal(gone.opens.length, 1); gone.load(); gone.leave(); assert.equal(gone.opens.length, 1);
  const tab = open(drawer(), { seen: 'hidden' }); tab.load(); tab.go(60000); tab.leave(); assert.equal(tab.opens.length, 0);
  tab.document.visibilityState = 'visible'; tab.wake('2027-01-10T21:00:00'); assert.equal(tab.opens.length, 1, 'looked at later');
  const off = open(drawer({ 'ets.notrack': '1' })); off.load(); off.leave(); assert.equal(off.opens.length, 0);
  const s = drawer(); const nt = open(s, { search: '?ref=orb_indie&notrack=1' }); nt.load(); assert.deepEqual([nt.opens.length, s['ets.ref']], [0, undefined]);
  const line = open(drawer(), { online: false }); line.load(); line.leave(); assert.equal(line.opens.length, 0);
  const noTab = open(drawer(), { visit: null }); noTab.load(); noTab.begin(); noTab.go(1000); assert.deepEqual([noTab.opens.length, noTab.hits.length], [1, 1], 'a browser without tab storage');
});

test('someone who only looks today and plays tomorrow without the tag still counts for the link', () => {
  const s = drawer(); const p = open(s, { search: '?ref=orb_thring' }); p.load(); p.leave();
  assert.deepEqual(stories(play(s, { at: '2027-01-11T09:00:00' }))[0].from, ['orb_thring', 0]);
  const site = drawer({ 'ets.ref': JSON.stringify({ r: 'tiktok', t: Date.parse('2027-01-09T00:00:00') }) }); open(site, { search: '?ref=direct' });
  assert.equal(JSON.parse(site['ets.ref']).r, 'tiktok', "the site's own ref=direct doesn't wipe a link");
});

test('the sign of play that each game gives is really in its page', () => {
  const signs = { 'orbit-rush': /classList\.toggle\("inrun",/, 'ebon-dawn': /<section id="hud" hidden>[\s\S]*\$\('hud'\)\.hidden=c\.hidden=false/, 'solar-surfer': /window\.ssRuns = \(window\.ssRuns \|\| 0\) \+ 1;[\s\S]*gone\(\) \{ return hidden; \}/,
    'stop-the-spuds': /\$\('turn'\)\.style\.display = show \? 'flex' : 'none';[\s\S]*window\.stsLoadMs = /, 'monster-fusion-tycoon': /id="start"/ };
  for (const g of GAMES) assert.match(read(`play/${g}/index.html`).replace(block(), ''), signs[g], `${g} changed how it shows that play has begun: see PLAYING in tools/players.js`);
});

test('a game left open overnight counts again when it is picked up', () => {
  const p = open(drawer()); p.load(); p.begin(); p.go(5000); p.wake('2027-01-11T08:00:00'); p.go(5000);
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

test('the first link stays with a player, and each return says how many days it has been', () => {
  const s = drawer(), story = o => stories(play(s, o)).map(h => [h.e, h.from, h.allFrom]);
  assert.deepEqual(story({ game: 'ebon-dawn', search: '?ref=TikTok_Case1!' }), [['new', ['tiktok_case1', 0], ['tiktok_case1', 0]]]);
  assert.deepEqual(story({ game: 'ebon-dawn', at: '2027-01-17T23:59:00', search: '?ref=reddit' }), [['back', ['tiktok_case1', 7], ['tiktok_case1', 7]]], 'a later link never replaces the first');
  assert.deepEqual(story({ game: 'orbit-rush', at: '2027-01-17T23:59:00', search: '?ref=reddit' }), [['new', ['reddit', 0], undefined]], 'a second game can have a link of its own');
  assert.deepEqual(story({ game: 'orbit-rush', at: '2027-04-05T01:00:00' }), [['back', ['reddit', 78], ['tiktok_case1', 85]]], 'over the clock change');
});

test('where a link is looked for: the address, what the site kept for 30 days, another site, nothing', () => {
  const t = Date.parse('2027-01-10T20:00:00'), first = (store, o) => stories(play(drawer(store), o))[0].from[0];
  const kept = age => ({ 'ets.ref': JSON.stringify({ r: 'youtube', t: t - age * 864e5 }) });
  assert.equal(first(kept(2), { search: '?utm_source=newsletter' }), 'newsletter');
  assert.equal(first(kept(29)), 'youtube');
  assert.equal(first(kept(31)), 'direct');
  assert.equal(first({}, { referrer: 'https://www.reddit.com/r/games' }), 'web');
  assert.equal(first({}, { referrer: 'https://ebontidestudios.com/games/' }), 'direct');
  for (const bad of ['{', 'null', '7', '{"r":{}}']) assert.ok(first({ 'ets.ref': bad }), bad);
});

test('whoever played before links were kept is unknown, not credited to today\'s link', () => {
  const was = { 'ets.days': JSON.stringify({ first: { 'orbit-rush': '2027-01-02', all: '2027-01-02' }, last: { 'orbit-rush': '2027-01-02', all: '2027-01-02' } }) };
  assert.deepEqual(stories(play(drawer(was), { search: '?ref=tiktok' }))[0].from, ['unknown', 8]);
  assert.deepEqual(stories(play(drawer({ 'orbitRush.save.v1': '{}' }), { search: '?ref=tiktok' }))[0].from, ['unknown', -1]);
});

test('the server keeps link and days as a total of their own, and drops nonsense', async () => {
  const stores = {}, hit = await load('hit', stores);
  const send = body => hit(new Request('https://ebontidestudios.com/api/hit', { method: 'POST', body: JSON.stringify({ day: today, by: 'play', ...body }), headers: { 'user-agent': 'Mozilla/5.0' } }), { geo: {}, ip: '203.0.113.9' });
  await send({ e: 'back', game: 'ebon-dawn', all: 'back', from: ['tiktok', 7], allFrom: ['tiktok', 12] });
  await send({ e: 'back', game: 'ebon-dawn', from: ['<b>|x', 400], allFrom: ['tiktok', 12] });
  for (const from of ['x', [], ['x'], ['x', 'y'], ['x', 1.5], ['x', 1e9], null, { 0: 'x', 1: 2 }]) await send({ e: 'new', game: 'orbit-rush', from });
  await send({ e: 'visit', game: 'orbit-rush', from: ['x', 1] });
  assert.deepEqual(stores['ets-stats']['d/' + today], { 'back|play|-|-|ebon-dawn': 2, 'back|play|-|-|all': 1, 'from|tiktok|d7|-|ebon-dawn': 1, 'from|tiktok|d8-14|-|all': 1,
    'from|bx|d31+|-|ebon-dawn': 1, 'new|play|-|-|orbit-rush': 8, 'visit|direct|XX|-|orbit-rush': 1 });
  assert.deepEqual([-1, 0, 1, 7, 8, 14, 15, 30, 31, 900].map(cleanAge), ['before', 'd0', 'd1', 'd7', 'd8-14', 'd8-14', 'd15-30', 'd15-30', 'd31+', 'd31+']);
  assert.ok([-1, 0, 5, 9, 20, 99].every(n => AGES.includes(cleanAge(n))));
});

test('the server keeps openings as totals of their own and adds no player', async () => {
  const stores = {}, hit = await load('hit', stores);
  const send = body => hit(new Request('https://ebontidestudios.com/api/hit', { method: 'POST', body: JSON.stringify({ e: 'open', day: today, ...body }), headers: { 'user-agent': 'Mozilla/5.0' } }), { geo: { country: { code: 'AU' } }, ip: '203.0.113.9' });
  await send({ game: 'orbit-rush', ref: 'orb_daily', who: 'new', all: 'new', lang: 'en', by: 'play', from: ['x', 1], allFrom: ['x', 1] });
  await send({ game: 'orbit-rush', ref: '<Orb_Daily>', who: 'back' });
  assert.deepEqual(stores['ets-stats']['d/' + today], { 'open|orb_daily|new|-|orbit-rush': 1, 'open|orb_daily|new|-|all': 1, 'open|orb_daily|back|-|orbit-rush': 1 });
  assert.equal((await send({ ref: 'x', who: 'new' })).status, 400); assert.equal((await send({ game: 'orbit-rush', who: 'nobody' })).status, 400);
});

// The stats page itself, with the numbers it would get from /api/stats.
async function table(days, now) {
  const el = {}, make = () => ({ innerHTML: '', insertAdjacentHTML() {}, addEventListener() {} });
  class At extends Date { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } }
  const code = read('stats/index.html').match(/<script>([\s\S]*)<\/script>/)[1];
  vm.runInNewContext(code, { document: { getElementById: id => el[id] ||= make(), querySelectorAll: () => [] }, Date: At, fetch: async () => ({ ok: true, json: async () => ({ days }) }) });
  await new Promise(r => setTimeout(r, 5));
  return [...el.byLink.innerHTML.matchAll(/<tr>(.*?)<\/tr>/g)].slice(1).map(m => m[1].split('</td>').slice(0, 4).map(c => c.replace(/<[^>]*>/g, '')));
}
test('stats: openings beside new players, and the next day as a true rate', async () => {
  const day = (k, n) => [k, n], all = o => Object.fromEntries(Object.entries(o).map(([k, n]) => day(k + '|-|all', n)));
  const days = { '2027-01-10': all({ 'open|orb_daily|new': 160, 'open|orb_daily|back': 9, 'from|orb_daily|d0': 20, 'open|orb_indie|new': 7 }),
    '2027-01-11': all({ 'from|orb_daily|d1': 3, 'from|orb_daily|d0': 10, 'from|unknown|before': 4 }), '2027-01-12': all({ 'from|orb_daily|d1': 2, 'from|orb_daily|d0': 50, 'from|orb_daily|d2': 1 }) };
  // 12 January isn't over everywhere, so only the 20 of the 10th have had their next day.
  assert.deepEqual(await table(days, Date.parse('2027-01-13T11:00:00Z')), [['All links', '167', '80 · 48%', '15% · 3 of 20'], ['orb_daily', '160', '80 · 50%', '15% · 3 of 20'], ['unknown', '–', '0', '–'], ['orb_indie', '7', '0', '–']]);
  assert.deepEqual((await table(days, Date.parse('2027-01-13T12:00:00Z')))[1], ['orb_daily', '160', '80 · 50%', '17% · 5 of 30']);
});

test('the privacy pages say so, in every language', () => {
  const src = read('assets/i18n.js');
  for (const words of ['which link first brought you', 'qué enlace te trajo la primera vez', 'qual link trouxe você pela primeira vez', 'tautan mana yang pertama kali membawamu', 'aling link ang unang nagdala']) assert.equal(src.split(words).length, 3, words);
});

test('the server adds one for the game and one for all games, and keeps nothing else', async () => {
  const stores = {}, hit = await load('hit', stores), stats = await load('stats', stores);
  const send = (body, host = 'ebontidestudios.com', ua = 'Mozilla/5.0 (Linux; Android 14)') => hit(new Request(`https://${host}/api/hit`, { method: 'POST', body: JSON.stringify(body), headers: { 'user-agent': ua } }), { geo: { country: { code: 'AU' } }, ip: '203.0.113.9' });
  assert.equal((await send({ e: 'back', game: 'ebon-dawn', day: today, all: 'back' })).status, 204);
  assert.equal((await send({ e: 'new', game: 'orbit-rush', day: today })).status, 204);
  assert.equal((await send({ e: 'back', game: 'ebon-dawn', day: '1999-01-01', all: 'nonsense', lang: 'en', ref: 'tiktok' })).status, 204);
  assert.equal((await send({ e: 'new', day: today })).status, 400);
  assert.equal((await send({ e: 'new', game: 'orbit-rush' }, undefined, 'Googlebot')).status, 204);
  assert.equal((await send({ e: 'visit', ref: 'tiktok', lang: 'en' })).status, 204);
  assert.equal((await send({ e: 'new', game: 'solar-surfer', day: today, all: 'new', by: 'play' })).status, 204);
  const want = { 'new|play|-|-|solar-surfer': 1, 'new|play|-|-|all': 1, 'back|-|-|-|ebon-dawn': 2, 'back|-|-|-|all': 1, 'new|-|-|-|orbit-rush': 1, 'visit|tiktok|AU|en|-': 1 };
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
