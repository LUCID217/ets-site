// Checks the Monster Fusion Tycoon privacy page (brief 001):
// - the English text written into the HTML matches assets/i18n.js (so the page reads the same without JavaScript)
// - every mft.pv.* line has all five languages, and each translation keeps the English links
// - the page, the footers and the MFT game entry link to it
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');

function loadI18n(lang) {
  const ctx = { window: {}, document: { documentElement: {} }, navigator: { languages: [lang] },
    location: { search: '' }, localStorage: { getItem() { return null; }, setItem() {} }, URLSearchParams };
  vm.runInNewContext(read('assets/i18n.js'), ctx);
  return ctx.window.ETS_I18N;
}
const LANGS = ['en', 'es', 'pt-BR', 'id', 'fil'];
const PAGE = 'privacy/monster-fusion-tycoon.html';
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const hrefs = s => (s.match(/href="[^"]*"/g) || []).sort();

test('page English matches i18n.js', () => {
  const en = loadI18n('en'), html = read(PAGE);
  const found = [...html.matchAll(/data-i18n(-html)?="(mft\.pv\.[\w.]+)">([\s\S]*?)<\/(p|h1|h2)>/g)];
  assert.ok(found.length >= 26, 'expected title, date, intro and 12 sections, found ' + found.length);
  for (const [, isHtml, key, text] of found) {
    assert.equal(isHtml ? text : unesc(text), en.t(key), key);
  }
});

test('every policy line has five languages with the same links', () => {
  const rows = LANGS.map(loadI18n);
  const keys = [...read('assets/i18n.js').matchAll(/'(mft\.pv\.[\w.]+)'/g)].map(m => m[1]);
  assert.ok(keys.length >= 27);
  for (const key of keys) {
    const en = rows[0].t(key);
    rows.forEach((r, i) => {
      const s = r.t(key);
      assert.ok(s && s !== key, key + ' missing');
      if (i > 0 && key !== 'mft.pv.h12' && !/^mft\.pv\.h/.test(key)) assert.notEqual(s, en, key + ' not translated (' + LANGS[i] + ')');
      assert.deepEqual(hrefs(s), hrefs(en), key + ' links differ (' + LANGS[i] + ')');
    });
  }
});

test('the policy is linked from the footers, the website policy and the MFT game entry', () => {
  for (const p of ['index.html', 'games/game.html', 'privacy/index.html', 'world/index.html']) {
    assert.match(read(p), /href="\/privacy\/monster-fusion-tycoon\.html"/, p);
  }
  assert.match(read('assets/games.js'), /privacy: '\/privacy\/monster-fusion-tycoon\.html'/);
});

test('both policies carry one date, the day the release goes live, in every language', () => {
  const days = LANGS.map(loadI18n).flatMap(r => ['pv.updated', 'mft.pv.updated'].map(k => r.t(k).match(/\b\d{1,2}\b/)[0]));
  assert.equal(new Set(days).size, 1, days.join());
});
