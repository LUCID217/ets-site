// Today: the daily play the games already have, on the home page and at the end of a run. It may look at a save, never
// change one, and the games that have no place for it don't carry it.
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { block, putToday, todayBlock } from '../tools/players.mjs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const home = read('assets/today.js'), run = read('tools/today.js');

test('only the two games with a place for it carry it, once, right behind the count, and refreshed in place', () => {
  for (const g of ['orbit-rush', 'monster-fusion-tycoon', 'solar-surfer', 'stop-the-spuds', 'ebon-dawn']) {
    const page = read(`play/${g}/index.html`), has = ['orbit-rush', 'monster-fusion-tycoon'].includes(g);
    assert.equal(page.split('id="ets-today-js"').length - 1, has ? 1 : 0, g);
    assert.equal(putToday(page, g), page, g + ': run node tools/players.mjs play/' + g);
    if (has) assert.ok(page.includes(block() + todayBlock()), g);
  }
});
test('it never writes to a save, and its part of a game page stays small', () => {
  for (const code of [home, run]) assert.doesNotMatch(code, /setItem|removeItem|\.clear\(|localStorage\.\w+\s*=|localStorage\[/);
  assert.ok(todayBlock().length < 5000);
});
test('the daily play it names is really in the builds we ship', () => {
  const or = read('play/orbit-rush/index.html'), mft = read('play/monster-fusion-tycoon/index.html');
  for (const id of ['over', 'o-tag', 'btn-home', 'btn-daily', 'sh-daily-h']) assert.match(or, new RegExp(`id="${id}"`), id);
  assert.match(or, /SAVE_KEY: "orbitRush\.save\.v1"/); assert.match(or, /const Daily=\{/); assert.match(or, /class="orow"/);
  assert.match(mft, /id="tab-objectives"/); assert.match(mft, /data-tab="objectives"/);
  assert.match(mft, /mft_save/);
});
test('every line is written in all five languages, and fills only what it is given', () => {
  const words = [...home.matchAll(/^ (\w+):\[(.*)\],?$/gm)];
  assert.ok(words.length >= 15);
  for (const [, key, list] of words) {
    const five = Function('return [' + list + ']')(); assert.equal(five.length, 5, key);
    const holes = x => (x.match(/\{\w\}/g) || []).sort().join(); for (const x of five) { assert.ok(x, key); assert.equal(holes(x), holes(five[0]), key); }
  }
});
