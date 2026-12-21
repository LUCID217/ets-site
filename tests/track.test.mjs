import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createContext, runInContext } from 'node:vm';

const games = readFileSync(new URL('../assets/games.js', import.meta.url), 'utf8');
const tracker = readFileSync(new URL('../assets/track.js', import.meta.url), 'utf8');

function trackingPage() {
  const location = new URL('https://ebontidestudios.com/games/solar-surfer/?ref=playtest');
  const hits = [];
  const listeners = new Map();
  const context = createContext({
    window: {},
    location,
    URL,
    URLSearchParams,
    sessionStorage: new MapStorage(),
    localStorage: new MapStorage(),
    navigator: {
      sendBeacon(url, body) {
        assert.equal(url, '/api/hit');
        hits.push(JSON.parse(body));
        return true;
      },
    },
    document: {
      addEventListener(type, callback) { listeners.set(type, callback); },
    },
  });
  runInContext(games, context);
  runInContext(tracker, context);
  assert.deepEqual(hits.splice(0).map(hit => hit.e), ['visit']);
  return {
    hits,
    click(url) {
      const link = { href: url };
      listeners.get('click')({ target: { closest: () => link } });
      return link.href;
    },
  };
}

class MapStorage {
  #values = new Map();
  getItem(key) { return this.#values.get(key) ?? null; }
  setItem(key, value) { this.#values.set(key, value); }
  removeItem(key) { this.#values.delete(key); }
}

test('a relative Solar Surfer Play click records the game and retains its parameters', () => {
  const page = trackingPage();
  const url = page.click('/play/solar-surfer/?lang=es#intro');
  assert.equal(url, 'https://ebontidestudios.com/play/solar-surfer/?lang=es&ref=playtest#intro');
  assert.deepEqual(page.hits, [{ e: 'play', ref: 'playtest', lang: '', game: 'solar-surfer' }]);
});

test('Play matching requires the exact origin and path, including the trailing slash', () => {
  const page = trackingPage();
  const unrelated = [
    '/',
    '/games/solar-surfer/',
    '/play/solar-surfer',
    '/play/solar-surfer/index.html',
    '/play/solar-surfer-extra/',
    'https://different.example/play/solar-surfer/',
    'http://ebontidestudios.com/play/solar-surfer/',
    'https://ebontidestudios.com:8080/play/solar-surfer/',
    'https://ets-orbit-rush.netlify.app/help/',
  ];
  for (const url of unrelated) assert.equal(page.click(url), url);
  assert.deepEqual(page.hits, []);
});

test('absolute game Play URLs still report their respective games', () => {
  const page = trackingPage();
  assert.equal(page.click('https://ets-orbit-rush.netlify.app/?lang=en'), 'https://ets-orbit-rush.netlify.app/?lang=en&ref=playtest');
  assert.equal(page.click('https://monster-fusion-0125bf.netlify.app/'), 'https://monster-fusion-0125bf.netlify.app/?ref=playtest');
  assert.deepEqual(page.hits.map(hit => hit.game), ['orbit-rush', 'monster-fusion-tycoon']);
});
