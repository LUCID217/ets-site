// Each game's share pages match go.html and games/game.html, and every picture the game list names is there with alt text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { PAGES, PREVIEWS, files, make } from '../tools/share-pages.mjs';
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

test('upcoming booklets have shareable pages, translated illustrations and no play shortcut', () => {
  const previews = ETS_GAMES.filter(g => g.preview);
  assert.deepEqual([...previews.map(g => g.id)].sort(), PREVIEWS.map(p => p.id).sort());
  for (const p of PREVIEWS) {
    const g = previews.find(x => x.id === p.id);
    assert.notEqual(g.status, 'live');
    assert.equal(g.playUrl, undefined);
    assert.equal(g.cover, p.image);
    assert.equal(files(p).length, 1);
    const [[to, from, url]] = files(p);
    assert.equal(url, '/games/' + g.id + '/');
    const html = read(to);
    assert.equal(html, make(read(from), p, url));
    assert.equal(html.match(/data-g-play hidden/g)?.length, 2);
    assert.equal(g.preview.length, 3);
    for (const src of [p.image, ...g.preview]) assert.ok(fs.existsSync(root + src.slice(1)), src);
    for (const lang of ['en', 'es', 'pt-BR', 'id', 'fil']) {
      const { pages, book, read: label, slogan, short } = g.text[lang];
      assert.ok(book && label && slogan && short);
      assert.equal(pages.length, g.preview.length);
      pages.forEach((page, i) => {
        assert.ok(page.length === 3 && page.every(Boolean));
        assert.ok(ETS_ALTS[g.id][lang][i + 1]);
      });
    }
  }
});
