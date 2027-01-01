// Every live game is a folder of this site (WEEKLY.md): Play stays on this address, the folder is whole, and nothing in
// it asks for a file outside itself.
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
const root = new URL('..', import.meta.url).pathname, read = p => fs.readFileSync(root + p, 'utf8');
const c = vm.createContext({ window: {} }); vm.runInContext(read('assets/games.js'), c);
const live = c.window.ETS_GAMES.filter(g => g.status === 'live');
const mft = 'play/monster-fusion-tycoon/', or = 'play/orbit-rush/';

test('every live game plays from its own folder here, and no page sends anyone to an old address', () => {
  assert.ok(live.length >= 4);
  for (const g of live) { assert.equal(g.playUrl, `/play/${g.id}/`); assert.ok(fs.existsSync(root + `play/${g.id}/index.html`), g.id); }
  for (const f of ['go.html', 'spuds.html', 'thanks.html', 'links/index.html', '_redirects', 'assets/games.js', ...fs.readdirSync(root + 'share').map(f => 'share/' + f)])
    assert.doesNotMatch(read(f), /ets-orbit-rush|monsterfusion\.ebontide|monster-fusion-0125bf/, f);
  assert.doesNotMatch(read('_redirects'), /^\/play\//m, 'a rule on /play/ would hide a game');
});

test('Monster Fusion: the page and its worker are one build, every picture is there with the right bytes', () => {
  const page = read(mft + 'index.html'), sw = read(mft + 'sw.js');
  const id = page.match(/name="mft-build" content="([0-9a-f]{10})"/)[1];
  assert.ok(sw.includes(`const BUILD = '${id}'`)); assert.ok(sw.includes("const PAGE = './'"));
  assert.match(page, /name="mft-old-home" content="https:\/\/monsterfusion\.ebontidestudios\.com\/"/);
  assert.doesNotMatch(page, /data-no-sw|mft-portal/);
  const files = JSON.parse(sw.match(/const PRECACHE = (\[.*\]);/)[1]).filter(f => f !== './');
  assert.ok(files.length > 100);
  for (const f of files) { const [p, v] = f.split('?v='); assert.equal(createHash('sha1').update(fs.readFileSync(root + mft + p)).digest('hex').slice(0, v.length), v, p); }
  const art = Object.keys(JSON.parse(sw.match(/const ART_VERSIONS = (\{.*\});/)[1]));
  for (const k of art) for (const s of [128, 512, 1024]) assert.ok(fs.existsSync(`${root}${mft}assets/creatures/${s}/${k}.webp`), k);
  assert.equal(JSON.parse(read(mft + 'manifest.webmanifest')).id, '/' + mft);
  assert.match(read('netlify.toml'), /for = "\/play\/monster-fusion-tycoon\/\*"\s*\n\s*\[headers.values\]\s*\n\s*Cache-Control = "no-cache"/);
});

test('Orbit Rush: every path is inside its folder, and every file it names is there', () => {
  const page = read(or + 'index.html');
  assert.doesNotMatch(page, /\b(?:src|href)="\/(?!\/)/);
  for (const [, f] of page.matchAll(/\b(?:src|href|srcset)="((?:assets|icons)\/[^"]+|manifest\.webmanifest)"/g)) assert.ok(fs.existsSync(root + or + f), f);
  const m = JSON.parse(read(or + 'manifest.webmanifest'));
  assert.equal(m.id, '/' + or); assert.equal(m.scope, './'); for (const i of m.icons) assert.ok(fs.existsSync(root + or + i.src), i.src);
});

test('Ebon Dawn: only one night is open, every picture is in its folder, and its files are cached right', () => {
  const ed = 'play/ebon-dawn/', page = read(ed + 'index.html');
  assert.match(page, /\bconst openNights\s*=\s*1\b/, 'the site promises one night');
  assert.doesNotMatch(page, /["'(]\.\.\//);
  const [, id] = page.match(/'(build\/[0-9a-f]{12})\//), sizes = JSON.parse(page.match(/const artSizes=(\{.*?\});/)[1]);
  for (const n of Object.keys(sizes)) assert.ok(['webp', 'art'].some(d => fs.existsSync(`${root}${ed}${id}/${d}/${n}.webp`)), n);
  assert.ok(fs.existsSync(root + ed + 'icon.png'));
  assert.ok(fs.statSync(root + ed + 'index.html').size < 1.6e6, 'the first page must stay light enough for a slow phone');
  const toml = read('netlify.toml');
  for (const [p, v] of [['', 'no-cache'], ['index.html', 'no-cache'], ['build/*', 'public, max-age=31536000, immutable']]) assert.ok(toml.includes(`for = "/play/ebon-dawn/${p}"\n  [headers.values]\n    Cache-Control = "${v}"`), p);
});

test('each game says which commit it was built from', () => {
  for (const g of ['monster-fusion-tycoon', 'orbit-rush', 'stop-the-spuds', 'ebon-dawn']) assert.match(read(`play/${g}/GAME_COMMIT`).trim(), /^[0-9a-f]{40}$/, g);
});
