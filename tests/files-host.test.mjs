// The three biggest games can fetch their downloads from a cheaper file host. These check that the switch still fits the
// games as they are today, that it is off unless asked for, and that only hashed downloads ever leave our own address.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { page, run, EDITS } from '../tools/files-host.mjs';

const HOST = 'https://files.example', html = game => fs.readFileSync('play/' + game + '/index.html', 'utf8');

test('off by default: nothing is changed', () => {
  assert.match(fs.readFileSync('netlify.toml', 'utf8'), /^\s*FILES_HOST = ""/m);
  assert.deepEqual(run('.', ''), []);
});

test('every edit fits the game as it is now, and the page still parses', () => {
  for (const game of Object.keys(EDITS)) {
    const out = page(game, html(game), HOST, []);
    for (const [, src] of out.matchAll(/<script(?![^>]*(?:src=|type="(?!text\/javascript|module)))[^>]*>([\s\S]*?)<\/script>/g)) new vm.Script(src);
  }
});

test('a game that changed its loading stops the publish', () => {
  assert.throws(() => page('ebon-dawn', html('ebon-dawn').replace('im.src=url', 'im.src = url'), HOST, []), /changed how it loads/);
});

test('only a plain https address is accepted', () => {
  for (const bad of ['http://x.example', 'https://x.example/', 'https://x.example/a', '"><script>']) assert.throws(() => run('.', bad), /FILES_HOST/);
});

// The page's own small script, run with a pretend network.
function visit(net) {
  const asked = [], script = /<script id="ets-files">([\s\S]*?)<\/script>/.exec(page('solar-surfer', html('solar-surfer'), HOST, ['build/a.wasm']))[1];
  const location = { origin: 'https://site.example' }, document = { baseURI: 'https://site.example/play/solar-surfer/' };
  const window = { fetch: async (url, init) => { asked.push(url); return net(url, init); } };
  vm.runInNewContext(script, { window, document, location, URL, Response, Set, JSON, Error, Object });
  return { window, asked };
}
const ok = (headers = {}) => new Response('x', { headers });

test('downloads come from the host, packed where we have a packed copy', async () => {
  const { window, asked } = visit(url => ok(url.endsWith('.br') ? { 'content-encoding': 'br' } : {}));
  assert.equal((await window.fetch('build/a.wasm')).headers.get('content-type'), 'application/wasm');
  await window.fetch('build/b.pck');
  assert.deepEqual(asked, [HOST + '/play/solar-surfer/build/a.wasm.br', HOST + '/play/solar-surfer/build/b.pck']);
});

test('the counter, the story and other sites never go to the host', async () => {
  const { window, asked } = visit(() => ok());
  for (const u of ['/api/hit', 'story/panels.txt', 'https://other.example/play/solar-surfer/build/x.pck', 'build/x.js']) await window.fetch(u);
  assert.ok(asked.every(u => !u.startsWith(HOST)), asked.join());
});

test('any trouble, and the rest of the visit uses our own site', async () => {
  for (const trouble of [() => { throw new TypeError('blocked'); }, () => new Response('', { status: 503 }), () => ok()]) {   // the last: packed, but not named as packed
    const { window, asked } = visit(url => url.startsWith(HOST) ? trouble() : ok());
    await window.fetch('build/a.wasm'); await window.fetch('build/b.pck');
    assert.deepEqual(asked, [HOST + '/play/solar-surfer/build/a.wasm.br', 'build/a.wasm', 'build/b.pck']);
    assert.equal(window.etsFiles.at('music/x.mp3'), 'https://site.example/play/solar-surfer/music/x.mp3');
  }
});

test('a second try never goes back to the host', async () => {
  const { window, asked } = visit(() => ok());
  await window.fetch('build/a.wasm', { cache: 'reload' });
  assert.deepEqual(asked, ['build/a.wasm']);
});
