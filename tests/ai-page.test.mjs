// The "How we use AI" page (/ai/): every footer that links Privacy links it too, and every live game is on it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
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
