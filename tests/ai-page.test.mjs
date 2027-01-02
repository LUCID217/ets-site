// The "How we use AI" page (/ai/): every footer that links Privacy links it too, and every live game is on it.
// The English in the HTML matches assets/i18n.js, and all five languages say it with the same facts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');

test('footers with a Privacy link also link the AI page', () => {
  const pages = execFileSync('git', ['ls-files', '*.html'], { cwd: root, encoding: 'utf8' }).split('\n')
    .filter(p => p && !/^(play|share|stats)\//.test(p) && /"\/privacy\/" data-(i18n|t)="footer\.privacy"/.test(read(p)) && /<footer|lk-foot/.test(read(p)));
  assert.ok(pages.length >= 14, 'found ' + pages.length);
  for (const p of pages) if (p !== 'privacy/monster-fusion-tycoon.html') assert.match(read(p), /href="\/ai\/"/, p);
});

test('every live game is named on the AI page', () => {
  const page = read('ai/index.html'), games = read('assets/games.js');
  const live = [...games.matchAll(/\bid: '([a-z0-9-]+)',\s*\n\s*status: 'live'/g)].map(m => m[1]);
  assert.ok(live.length >= 5, 'live games found: ' + live);
  for (const id of live) assert.ok(page.toLowerCase().split('<b>').some(s => s.startsWith(id.replace(/-/g, ' ') + ':')), id);
});

const LANGS = ['en', 'es', 'pt-BR', 'id', 'fil'];
function loadI18n(lang) {
  const ctx = { window: {}, document: { documentElement: {} }, navigator: { languages: [lang] },
    location: { search: '' }, localStorage: { getItem() { return null; }, setItem() {} }, URLSearchParams };
  vm.runInNewContext(read('assets/i18n.js'), ctx);
  return ctx.window.ETS_I18N;
}
const pageLines = () => [...read('ai/index.html').matchAll(/<(\w+)[^>]* data-i18n(-html)?="(ai\.[\w.]+)">([\s\S]*?)<\/\1>/g)]
  .map(([, , isHtml, key, text]) => ({ isHtml, key, text }));

test('the AI page English matches i18n.js, and no line on it is left untranslated', () => {
  const en = loadI18n('en'), html = read('ai/index.html'), lines = pageLines();
  for (const { isHtml, key, text } of lines) {
    assert.equal(text, en.t(key), key);
    if (!isHtml) assert.doesNotMatch(text, /[<&]/, key + ' needs data-i18n-html');
  }
  const keys = new Set([...read('assets/i18n.js').matchAll(/^\s+'(ai\.[\w.]+)':/gm)].map(m => m[1]));
  assert.ok(keys.size >= 37, 'lines found: ' + keys.size);
  assert.deepEqual([...new Set(lines.map(l => l.key))].sort(), [...keys].sort(), 'page and i18n.js list the same lines');
  // Only the studio name and the game names in the table may stay as they are.
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  assert.doesNotMatch(main, /<main[^>]*lang=/);
  for (const [, tag, attrs, text] of main.matchAll(/<(p|h1|h2|li|td|th|a)\b([^>]*)>([^<]+)/g))
    assert.ok(/data-i18n/.test(attrs) || /scope="row"/.test(attrs), `<${tag}> not translated: ${text}`);
});

test('every AI page line has five languages with the same numbers, names and markup', () => {
  const rows = LANGS.map(loadI18n);
  const numbers = s => (s.match(/\d+/g) || []).sort();
  const tags = s => s.match(/<[^>]+>/g) || [];
  const names = ['Orbit Rush', 'Monster Fusion Tycoon', 'Solar Surfer', 'Stop the Spuds', 'Ebon Dawn', 'Ebon Tide',
    'HTML', 'JavaScript', 'Python', 'GDScript'];
  const sameWord = new Set(['ai.thGame', ...pageLines().map(l => l.key).filter(k => k.startsWith('ai.d.'))]); // "Game" and "Jul 2026" are the same in Indonesian
  for (const key of new Set(pageLines().map(l => l.key))) {
    const en = rows[0].t(key);
    rows.slice(1).forEach((r, i) => {
      const s = r.t(key), at = key + ' (' + LANGS[i + 1] + ')';
      if (!sameWord.has(key)) assert.notEqual(s, en, at + ' not translated');
      assert.deepEqual(numbers(s), numbers(en), at + ' numbers differ');
      assert.deepEqual(tags(s), tags(en), at + ' markup differs');
      for (const n of names) assert.equal(s.includes(n), en.includes(n), at + ' ' + n);
      assert.doesNotMatch(s, /[—–]/, at);
    });
  }
});
