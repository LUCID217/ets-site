// The Cyber Dolls page: its pictures exist with the right sizes, nothing loads from another site, the mature note comes
// first, the signup is the site's own form, and the three waiting places stay hidden until they are filled.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');
const html = read('games/cyber-dolls/index.html'), js = read('assets/cyber-dolls.js'), css = read('assets/cyber-dolls.css');

// Width and height of a lossy or alpha .webp
function size(file) {
  const b = fs.readFileSync(root + file), kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  throw new Error(file + ': ' + kind);
}

test('every picture exists, states its real size and has alt text', () => {
  const tags = [...html.matchAll(/<(?:img|source)\b[^>]*>/g)].map(m => m[0]).filter(t => t.includes('/cyber-dolls/'));
  assert.ok(tags.length > 30);
  for (const t of tags) {
    const file = t.match(/(?:src|srcset)="\/([^" ]+)"/)[1];
    assert.deepEqual([+t.match(/ width="(\d+)"/)[1], +t.match(/ height="(\d+)"/)[1]], size(file), file);
    if (t.startsWith('<img')) assert.match(t, / alt="/, file);
  }
  for (const [, f] of html.matchAll(/\/(assets\/img\/cyber-dolls\/[\w.-]+)/g)) assert.ok(fs.existsSync(root + f), f);
});

test('nothing on the page loads from another site', () => {
  for (const [, u] of html.matchAll(/<(?:script|img|source|iframe|link rel="(?:stylesheet|preload)")\b[^>]*?(?:src|href)="([^"]+)"/g)) assert.match(u, /^\/(?!\/)/, u);
  assert.doesNotMatch(css.replace(/xmlns='[^']+'/g, ''), /https?:|@import/);
});

test('the mature note is the first line, and drawings are called concept art', () => {
  assert.match(html, /<main[^>]*>\s*<p class="mature">/);
  assert.match(html, /<span data-unless-stills>\. None of it is gameplay<\/span>/);
});

test('the signup is the site\'s own Netlify form', () => {
  const names = f => [...f.matchAll(/ name="([^"]+)"/g)].map(m => m[1]).sort();
  const form = h => h.match(/<form name="notify"[\s\S]*?<\/form>/)[0];
  assert.deepEqual(names(form(html)), names(form(read('games/game.html'))));
});

test('film, stills and storyboard are hidden until they are filled', () => {
  for (const n of ['film', 'stills', 'storyboard']) assert.match(html, new RegExp(`data-slot="${n}" hidden`));
  for (const n of ['FILM', 'STILLS', 'STORYBOARD']) assert.match(js, new RegExp(`^const ${n} = `, 'm'));
});
