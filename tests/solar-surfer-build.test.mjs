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
