// Search robots may read every page, icon and share picture, but not the games' heavy files.
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const rules = [...fs.readFileSync(root + 'robots.txt', 'utf8').matchAll(/^(Allow|Disallow): (\S+)$/gm)].map(m => [m[2], m[1] === 'Allow']);
// The longest rule that fits a path wins, as in the robots.txt standard.
const open = p => (rules.filter(r => p.startsWith(r[0])).sort((a, b) => b[0].length - a[0].length)[0] || ['', true])[1];

test('every heavy folder of every game is closed, so a new game needs its line too', () => {
  const size = d => fs.readdirSync(d, { recursive: true, withFileTypes: true }).reduce((n, f) => n + (f.isFile() ? fs.statSync(path.join(f.parentPath, f.name)).size : 0), 0);
  for (const g of fs.readdirSync(root + 'play')) for (const d of fs.readdirSync(root + 'play/' + g, { withFileTypes: true }))
    if (d.isDirectory() && size(`${root}play/${g}/${d.name}`) > 1e6) assert.ok(!open(`/play/${g}/${d.name}/x`), `add Disallow: /play/${g}/${d.name}/ to robots.txt`);
});

test('pages, their icons and the pictures shown when a link is shared stay open', () => {
  const pages = fs.readdirSync(root, { recursive: true }).filter(f => /\.html$/.test(f) && !/^(node_modules|stats)\//.test(f));
  assert.ok(pages.length > 10);
  for (const f of pages) {
    const at = new URL('/' + f, 'https://ebontidestudios.com'); assert.ok(open(at.pathname), f);
    for (const tag of fs.readFileSync(root + f, 'utf8').match(/<(?:meta|link)\b[^>]*>/g) || []) if (/og:image"|twitter:image|rel="(?:[a-z-]* )?(?:icon|apple-touch-icon)"/.test(tag)) {
      const u = (tag.match(/(?:content|href)="([^"]+)"/) || [])[1] || '';
      if (!/^data:/.test(u)) assert.ok(open(new URL(u, at).pathname), `${f}: ${u}`);
    }
  }
});
