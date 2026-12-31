// The site is published from the repo's own folder, so anything here can be opened by a stranger.
// Every working file must have a "page not found" rule in _redirects, and none may hold a key.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8', maxBuffer: 1e8 }).trim().split('\n').filter(existsSync);
const hidden = readFileSync('_redirects', 'utf8').split('\n').map(l => l.trim().split(/\s+/))
  .filter(p => p[1] === '/404.html' && p[2] === '404!').map(p => p[0]);
const isHidden = f => hidden.some(h => h.endsWith('/*') ? ('/' + f).startsWith(h.slice(0, -1)) : '/' + f === h);

test('working notes, tests and tools cannot be opened on the site', () => {
  const open = files.filter(f => /^(_briefs|tests|tools|netlify)\/|\.(md|toml|sh)$|(^|\/)README|(^|\/)package(-lock)?\.json$|(^|\/)\.env/i.test(f)).filter(f => !isHidden(f));
  assert.deepEqual(open, []);
});

test('the hidden list never covers a page or a game', () => {
  const pages = files.filter(f => /\.html$/.test(f) || /^(play|assets|share|privacy|links|stats|world|games)\//.test(f));
  assert.deepEqual(pages.filter(isHidden), []);
});

test('no secret key in anything the site serves', () => {
  const bad = /\b[sr]k_(live|test)_[A-Za-z0-9]{16,}|\bwhsec_[A-Za-z0-9]{24,}|\bsb_secret_[A-Za-z0-9_-]{16,}|\bgh[pousr]_[A-Za-z0-9]{36}|-----BEGIN [A-Z ]*PRIVATE KEY-----/;
  const text = files.filter(f => /\.(html|m?js|json|css|txt|md|toml|sh|webmanifest)$/.test(f));
  assert.deepEqual(text.filter(f => bad.test(readFileSync(f, 'latin1'))), []);
});
