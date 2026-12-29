// Stop the Spuds: the hosted build is whole, its compressed files open to the right bytes, its short links
// are counted, and the two copied pages still match the pages they were copied from.
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';

const root = new URL('..', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');
const dir = root + 'play/stop-the-spuds/';
const html = read('play/stop-the-spuds/index.html');
const name = (html.match(/src="build\/(sts-[0-9a-f]{10})\.js"/) || [])[1];

test('the page names one stamped build, every file is there and no old build is left', () => {
  assert.ok(name);
  assert.match(html, new RegExp(`"executable": ?"build/${name}"`));
  for (const ext of ['js', 'js.br', 'wasm.bin', 'wasm.bin.br', 'pck.bin', 'pck.bin.br', 'audio.worklet.js', 'audio.position.worklet.js'])
    assert.ok(fs.statSync(`${dir}build/${name}.${ext}`).size > 0, ext);
  assert.deepEqual(fs.readdirSync(dir + 'build').filter(f => f.startsWith('sts-') && !f.startsWith(name + '.')), []);
  assert.match(read('play/stop-the-spuds/GAME_COMMIT').trim(), /^[0-9a-f]{40}$/);
});

test('each art pack matches the size and fingerprint the page expects', () => {
  const packs = [...html.matchAll(/\["(build\/[a-z0-9_]+-[0-9a-f]{16}\.bin)", (\d+), "([0-9a-f]{64})"\]/g)];
  assert.ok(packs.length > 30, String(packs.length));
  for (const [, file, size, digest] of packs) {
    const body = fs.readFileSync(dir + file);
    assert.equal(body.length, +size, file);
    assert.equal(createHash('sha256').update(body).digest('hex'), digest, file);
  }
});

test('the Brotli files open to the same bytes as the normal ones', () => {
  const at = f => fs.readFileSync(`${dir}build/${name}.${f}`);
  assert.ok(brotliDecompressSync(at('js.br')).equals(at('js')));
  for (const f of ['wasm.bin', 'pck.bin']) assert.ok(brotliDecompressSync(at(f + '.br')).equals(gunzipSync(at(f))), f);
});

test('the compression function covers the three big files and nothing else', async () => {
  const { default: send, config } = await import('../netlify/edge-functions/stop-the-spuds-br.mjs');
  for (const f of ['js', 'wasm.bin', 'pck.bin']) assert.ok(config.path.includes(`/play/stop-the-spuds/build/sts-:build([0-9a-f]+).${f}`));
  assert.equal(config.path.length, 3);
  assert.equal(config.onError, 'bypass');
  const url = 'https://x.test/play/stop-the-spuds/build/sts-1.wasm.bin', real = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response('packed', { headers: { 'content-type': 'application/octet-stream' } });
    const r = await send(new Request(url, { headers: { 'accept-encoding': 'gzip, br' } }));
    assert.equal(r.headers.get('content-encoding'), 'br');
    assert.equal(r.headers.get('content-type'), 'application/octet-stream');
    assert.equal(await send(new Request(url, { headers: { 'accept-encoding': 'gzip' } })), undefined);
    globalThis.fetch = async () => new Response('gone', { status: 404 });
    assert.equal(await send(new Request(url, { headers: { 'accept-encoding': 'br' } })), undefined);
  } finally { globalThis.fetch = real; }
});

test('the page is always checked and the stamped files are kept', () => {
  const toml = read('netlify.toml');
  for (const [p, v] of [['', 'no-cache'], ['index.html', 'no-cache'], ['build/*', 'public, max-age=31536000, immutable']])
    assert.ok(toml.includes(`for = "/play/stop-the-spuds/${p}"\n  [headers.values]\n    Cache-Control = "${v}"`), p);
});

test('/spuds and /spuds/<platform> count one visit and one play, then open the game', () => {
  const rules = read('_redirects').split('\n').map(l => l.split(/\s+/));
  for (const a of ['/spuds', '/spuds/*', '/stopthespuds', '/stopthespuds/*']) assert.deepEqual(rules.find(r => r[0] === a), [a, '/spuds.html', '200']);
  const scripts = [...read('spuds.html').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; };
  const codes = { '': 'clip', '/tt': 'tiktok', '/yt': 'youtube', '/ig': 'instagram', '/fb': 'facebook', '/x': 'x', '/th': 'threads', '/dc': 'discord', '/rd': 'reddit' };
  for (const start of ['/spuds', '/Spuds', '/stopthespuds']) for (const [code, ref] of Object.entries(codes)) {
    const location = new URL('https://ebontidestudios.com' + start + code), hits = [], went = [];
    location.replace = u => went.push(u);
    const c = vm.createContext({ window: {}, location, URL, URLSearchParams, setTimeout() {},
      history: { replaceState: (a, b, u) => { location.href = new URL(u, location.origin).toString(); } },
      sessionStorage: store(), localStorage: store(), navigator: { language: 'en-AU', sendBeacon: (u, b) => hits.push(JSON.parse(b)) },
      document: { referrer: '', addEventListener() {} } });
    vm.runInContext(scripts[0], c); vm.runInContext(read('assets/track.js'), c); vm.runInContext(scripts[1], c);
    assert.deepEqual(hits.map(h => [h.e, h.ref, h.game || '']), [['visit', ref, ''], ['play', ref, 'stop-the-spuds']]);
    assert.deepEqual(went, ['https://ebontidestudios.com/play/stop-the-spuds/?ref=' + ref]);
  }
});

test('the two copied pages differ from their originals only in the words and picture used for sharing', () => {
  const bare = p => read(p).split('\n').filter(l => !/^<title>|^<meta (name="(description|twitter:card)"|property="og:)/.test(l)).join('\n');
  assert.equal(bare('spuds.html'), bare('go.html'));
  assert.equal(bare('games/stop-the-spuds/index.html'), bare('games/game.html'));
  for (const p of ['spuds.html', 'games/stop-the-spuds/index.html']) assert.match(read(p), /og:image" content="https:\/\/ebontidestudios\.com\/assets\/img\/og-stop-the-spuds\.jpg"/);
});

test('the game list, the links page and every picture agree', () => {
  const c = vm.createContext({ window: {} });
  vm.runInContext(read('assets/games.js'), c);
  const g = c.window.ETS_GAMES.find(x => x.id === 'stop-the-spuds');
  assert.equal(g.status, 'live');
  assert.equal(g.playUrl, '/play/stop-the-spuds/');
  for (const p of [g.cover, g.poster, ...g.shots, '/assets/img/og-stop-the-spuds.jpg', '/assets/img/covers/stop-the-spuds-wide.webp', '/assets/img/logos/stop-the-spuds-line.webp', '/assets/img/logos/stop-the-spuds-stacked.webp'])
    assert.ok(fs.existsSync(root + p.slice(1)), p);
  for (const l of ['en', 'es', 'pt-BR', 'id', 'fil']) assert.ok(g.text[l].hook && g.text[l].tagline && g.text[l].how.length === 4, l);
  assert.ok(read('links/index.html').includes('data-links-game="stop-the-spuds" href="/play/stop-the-spuds/"'));
});
