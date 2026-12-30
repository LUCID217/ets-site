// A game page's music (assets/music.js): starts once the page is up or on the first tap, stops when it should, and
// remembers "off". Run in a small stand-in for the browser.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const settle = () => new Promise(r => setImmediate(r));

function browser({ blocked = false, saved = {}, saveData = false } = {}) {
  const events = () => { const l = {}; return { addEventListener: (n, f) => (l[n] ||= new Set()).add(f), removeEventListener: (n, f) => l[n]?.delete(f), fire: (n, e = {}) => [...(l[n] || [])].forEach(f => f(e)) }; };
  const win = events(), doc = Object.assign(events(), { hidden: false, readyState: 'loading' }), store = { ...saved };
  const b = { win, doc, store, blocked, plays: 0 };
  class Audio {
    paused = true; error = null; volume = 1;
    constructor() { b.track = this; }
    play() { b.plays++; if (b.blocked) return Promise.reject(Error('NotAllowedError')); this.paused = false; this.onplay?.(); return Promise.resolve(); }
    pause() { if (!this.paused) { this.paused = true; this.onpause?.(); } }
    load() { this.error = null; }
  }
  const c = vm.createContext({ Audio, document: doc, addEventListener: win.addEventListener, navigator: { connection: { saveData } }, performance, setInterval: () => 0, clearInterval() {}, setTimeout: f => f(), localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } });
  c.window = c;
  vm.runInContext(read('assets/music.js'), c);
  b.music = c.ETS_MUSIC('/media/music/x.m4a', () => {});
  b.load = async () => { win.fire('load'); await settle(); };
  b.tap = async on => { doc.fire('click', { target: { closest: () => on || null } }); await settle(); };
  b.hide = async v => { doc.hidden = v; doc.fire('visibilitychange'); await settle(); };
  return b;
}

test('nothing is fetched until the page is up, then it plays from silence', async () => {
  const b = browser();
  assert.equal(b.track.preload, 'none'); assert.equal(b.plays, 0); assert.equal(b.music.on, false);
  await b.load();
  assert.equal(b.music.on, true); assert.equal(b.track.volume, 0); assert.equal(b.track.loop, true);
});

test('a browser that wants a tap first starts on the first tap, but not on a link away or the sound button', async () => {
  const b = browser({ blocked: true });
  await b.load(); assert.equal(b.music.on, false);
  b.blocked = false;
  await b.tap('a link'); assert.equal(b.music.on, false);
  await b.tap(); assert.equal(b.music.on, true);
  b.track.pause(); await b.tap(); assert.equal(b.music.on, false, 'only the first tap starts it');
});

test('"off" is remembered and "on" brings it back', async () => {
  const b = browser(); await b.load();
  b.music.toggle(); assert.equal(b.music.on, false); assert.equal(b.store['ets-sound'], 'off');
  await b.hide(true); await b.hide(false); await b.tap(); assert.equal(b.music.on, false);
  const next = browser({ saved: b.store }); await next.load(); assert.equal(next.plays, 0);
  next.music.toggle(); await settle(); assert.equal(next.music.on, true); assert.equal(next.store['ets-sound'], 'on');
});

test('it stops when the tab is hidden, on the way out and when Play is pressed', async () => {
  const b = browser(); await b.load();
  await b.hide(true); assert.equal(b.music.on, false);
  await b.hide(false); assert.equal(b.music.on, true);
  b.win.fire('pagehide'); assert.equal(b.music.on, false);
  b.win.fire('pageshow', { persisted: true }); await settle(); assert.equal(b.music.on, true);
  b.music.leave(); await b.tap(); assert.equal(b.music.on, false);
});

test('a missing track shows as off, and data saver waits for the button', async () => {
  const b = browser(); await b.load();
  b.track.error = {}; b.track.onerror(); assert.equal(b.music.on, false);
  const s = browser({ saveData: true }); await s.load(); assert.equal(s.plays, 0);
  s.music.toggle(); await settle(); assert.equal(s.music.on, true);
});

test('every live game has its own track, small enough to stream', () => {
  const c = vm.createContext({ window: {} }); vm.runInContext(read('assets/games.js'), c);
  const live = c.window.ETS_GAMES.filter(g => g.status === 'live');
  assert.equal(new Set(live.map(g => g.music)).size, live.length);
  for (const g of live) { assert.match(g.music, new RegExp(g.id)); assert.ok(fs.statSync(new URL('..' + g.music, import.meta.url)).size < 2.5e6, g.id); }
});
