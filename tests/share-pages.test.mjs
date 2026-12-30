// Each game's share pages match go.html and games/game.html, and every picture the game list names is there with alt text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { PAGES, files, make } from '../tools/share-pages.mjs';
const root = new URL('..', import.meta.url).pathname, read = p => fs.readFileSync(root + p, 'utf8');
const c = vm.createContext({ window: {} });
vm.runInContext(read('assets/games.js'), c);
const { ETS_GAMES, ETS_ALTS } = c.window;

test('the share pages are up to date (node tools/share-pages.mjs) and their pictures exist', () => {
  for (const p of PAGES) {
    for (const [to, from, url] of files(p)) assert.equal(read(to), make(read(from), p, url), to);
    assert.ok(fs.existsSync(`${root}assets/img/og-${p.id}.jpg`), p.id);
  }
});

test('every picture named in the game list exists, with alt text in all five languages', () => {
  for (const g of ETS_GAMES) {
    const list = [g.cover, g.wide, g.poster, ...(g.shots || []), g.video, g.music, ...(g.hd ? [g.poster, ...g.shots].flatMap(s => ['-640', '-hd'].map(e => s.replace('.webp', e + '.webp'))) : []), ...(g.hd && g.video ? ['-hd', '-hd-av1'].map(e => g.video.replace('.mp4', e + '.mp4')) : []), ...(g.logo ? ['stacked', 'line'].map(k => `/assets/img/logos/${g.id}-${k}.webp`) : [])].filter(Boolean);
    for (const p of list) assert.ok(fs.existsSync(root + p.slice(1)), p);
    const need = g.shots ? 2 + g.shots.length : 1;
    for (const l of ['en', 'es', 'pt-BR', 'id', 'fil']) {
      const a = ETS_ALTS[g.id][l];
      assert.ok(a.length >= need && a.every(Boolean), g.id + ' ' + l);
    }
  }
});
