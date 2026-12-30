// Solar Surfer v1.1: the page points only at version-stamped engine files that
// exist, and the page itself is served no-cache (netlify.toml).
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const dir = root + 'play/solar-surfer/';

test('solar surfer index.html names only stamped engine files, and they exist', () => {
  const html = fs.readFileSync(dir + 'index.html', 'utf8');
  const id = fs.readFileSync(dir + 'build/BUILD_ID', 'utf8').trim();
  assert.match(id, /^[0-9a-f]{10}$/);
  assert.ok(html.includes(`src="build/ss-${id}.js"`), 'script tag');
  assert.ok(html.includes(`"executable":"build/ss-${id}"`), 'engine executable');
  for (const ext of ['js', 'wasm', 'pck', 'audio.worklet.js', 'audio.position.worklet.js'])
    assert.ok(fs.existsSync(dir + `build/ss-${id}.${ext}`), ext);
  assert.ok(!/index\.(js|wasm|pck)/.test(html), 'no unstamped engine file named');
  const stale = fs.readdirSync(dir + 'build').filter(f => f.startsWith('ss-') && !f.startsWith(`ss-${id}.`));
  assert.deepEqual(stale, [], 'old builds left in build/');
});

test('netlify.toml serves the page no-cache and stamped files immutable', () => {
  const toml = fs.readFileSync(root + 'netlify.toml', 'utf8');
  for (const p of ['/play/solar-surfer/', '/play/solar-surfer/index.html'])
    assert.match(toml, new RegExp(`for = "${p.replace(/\//g, '\\/')}"\\s*\\n\\s*\\[headers.values\\]\\s*\\n\\s*Cache-Control = "no-cache"`));
  assert.match(toml, /for = "\/play\/solar-surfer\/build\/\*"\s*\n\s*\[headers.values\]\s*\n\s*Cache-Control = "public, max-age=31536000, immutable"/);
});

test('the engine, script and first pack have a Brotli copy that unpacks to the same file', async () => {
  const { brotliDecompressSync } = await import('node:zlib');
  const id = fs.readFileSync(dir + 'build/BUILD_ID', 'utf8').trim();
  for (const ext of ['js', 'wasm', 'pck']) {
    const file = dir + `build/ss-${id}.${ext}`;
    assert.ok(brotliDecompressSync(fs.readFileSync(file + '.br')).equals(fs.readFileSync(file)), ext);
  }
});

test('Brotli copies go only to browsers that ask for them; anything odd gets the plain file', async () => {
  const { default: send, config } = await import('../netlify/edge-functions/solar-surfer-br.mjs');
  assert.equal(config.onError, 'bypass');
  const real = globalThis.fetch;
  const ask = (accept) => send(new Request('https://x.test/play/solar-surfer/build/ss-0.wasm', { headers: { 'accept-encoding': accept } }));
  try {
    globalThis.fetch = async (u) => { assert.match(String(u), /ss-0\.wasm\.br$/); return new Response('packed'); };
    const r = await ask('gzip, deflate, br, zstd');
    assert.equal(r.headers.get('content-encoding'), 'br');
    assert.equal(r.headers.get('content-type'), 'application/wasm');
    assert.equal(await ask('gzip'), undefined);
    assert.equal(await ask('gzip, br;q=0'), undefined);
    globalThis.fetch = async () => new Response('no', { status: 404 });
    assert.equal(await ask('br'), undefined);
  } finally { globalThis.fetch = real; }
});

test('the rest of the engine: every part the page names is there, whole, and has its Brotli copy', async () => {
  const { brotliDecompressSync } = await import('node:zlib');
  const { config } = await import('../netlify/edge-functions/solar-surfer-br.mjs');
  const html = fs.readFileSync(dir + 'index.html', 'utf8');
  const info = JSON.parse(html.match(/const ENGINE_PARTS = (.*);/)[1]);
  const programs = JSON.parse(html.match(/const PROGRAMS = (.*);/)[1]);
  assert.ok(info.parts.length > 0);
  for (const [file, bytes] of info.parts) {
    const part = fs.readFileSync(dir + file);
    assert.equal(part.length, bytes, file);
    assert.ok(bytes < 8 * 1024 * 1024, 'Chrome will not build a bigger part at once');
    assert.ok(brotliDecompressSync(fs.readFileSync(dir + file + '.br')).equals(part), file + '.br');
    assert.ok(config.path.some((p) => new RegExp('^' + p.replace(/\./g, '\\.').replace(/:build\((.*?)\)/, '$1') + '$').test('/play/solar-surfer/' + file)), 'sent compressed');
  }
  const named = info.parts.map(([file]) => file.replace('build/', '')).sort();
  assert.deepEqual(fs.readdirSync(dir + 'build').filter((f) => /^engine-.*wasm$/.test(f)).sort(), named, 'no part left over from an old build');
  assert.ok(JSON.parse(fs.readFileSync(dir + programs, 'utf8')).programs.length > 60);
});
