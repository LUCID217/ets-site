// The Cloudflare copy serves what Netlify serves: same rules, same counts, nothing private, and no file too big.
// Run from the repo root:  node --test tests/*.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { build, redirects, headers, forms, isPrivate, privateRules, PUBLIC } from '../cloudflare/build.mjs';
import { SAFETY, eventKeys, readForm, packedType, acceptsBr, rangeOf } from '../cloudflare/rules.mjs';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ets-cf-'));
before(() => build(undefined, out));
after(() => fs.rmSync(out, { recursive: true, force: true }));

test('every tracked file is either published or private, never forgotten', () => {
  const hide = privateRules(read('_redirects'));
  const files = execFileSync('git', ['ls-files'], { encoding: 'utf8', maxBuffer: 1e8 }).trim().split('\n').filter(f => fs.existsSync(f) && !/^(\.|_headers$|_redirects$)/.test(f));
  assert.deepEqual(files.filter(f => isPrivate(f, hide) === fs.existsSync(path.join(out, f))), []);
  assert.deepEqual(files.filter(f => !isPrivate(f, hide) && !PUBLIC.includes(f.split('/')[0])), []);
  assert.deepEqual(fs.readdirSync(out).filter(f => f.startsWith('.')), []);
});

test('forms post to the Cloudflare address, and every form on the site is covered', () => {
  const pages = execFileSync('git', ['ls-files', '*.html'], { encoding: 'utf8' }).trim().split('\n').filter(f => fs.existsSync(path.join(out, f)));
  for (const f of pages) assert.doesNotMatch(fs.readFileSync(path.join(out, f), 'utf8'), /action="\/thanks\.html"|CREW_SITE\+"\/",/, f);
  assert.match(fs.readFileSync(path.join(out, 'assets/site.js'), 'utf8'), /fetch\('\/api\/form'/);
  assert.equal(forms('nothing to change'), 'nothing to change');
});

test('short links go to the same places as on Netlify', () => {
  const rules = redirects(read('_redirects')).trim().split('\n').map(l => l.split(' '));
  const at = Object.fromEntries(rules.map(r => [r[0], r]));
  for (const l of read('_redirects').split('\n').filter(l => l.startsWith('/') && !/404!|\/games\//.test(l))) {
    const [from, to, code] = l.split(/\s+/);
    assert.equal(at[from][2], code);
    if (code === '302') assert.equal(at[from][1], to); else assert.ok(fs.existsSync(path.join(out, at[from][1] + '.html')), from);
  }
});

test('headers: the safety ones everywhere, and every caching rule in netlify.toml', () => {
  const h = headers(read('_headers'), read('netlify.toml'));
  for (const [k, v] of Object.entries(SAFETY)) assert.ok(h.toLowerCase().includes('  ' + k + ': ' + v.toLowerCase()), k);
  assert.equal(h.split('\n/*\n')[0].startsWith('#') || h.startsWith('/*'), true);
  assert.equal((read('_headers').match(/^\s+[A-Z][A-Za-z-]+:/gm) || []).length, Object.keys(SAFETY).length);
  for (const at of read('netlify.toml').matchAll(/for = "(.+)"/g)) assert.ok(h.includes('\n' + at[1] + '\n  Cache-Control: '), at[1]);
});

test('a hit adds to the same totals on both hosts', () => {
  const src = read('netlify/functions/hit.mjs');
  const same = new Function('body', 'country', 'PLAYERS', 'EVENTS', 'cleanRef', 'cleanGame', 'cleanCountry', 'context', 'Response',
    src.slice(src.indexOf("  const players = PLAYERS"), src.indexOf('  const store')).replace(/const country = [^;]+;/, '') + ' return keys;');
  return import('../netlify/functions/shared.mjs').then(m => {
    for (const body of [{ e: 'visit', ref: 'TikTok!', lang: 'pt-BR' }, { e: 'play', game: 'Orbit-Rush', ref: 'ig' }, { e: 'new', game: 'ebon-dawn', by: 'play', all: 'new' }, { e: 'back', game: 'solar-surfer' }, { e: 'join', game: 'site', lang: '<b>' }])
      assert.deepEqual(eventKeys(body, 'AU').names, same(body, 'AU', m.PLAYERS, m.EVENTS, m.cleanRef, m.cleanGame, null, null, null));
  });
});

test('wrong hits are refused', () => {
  for (const b of [null, [], 'x', {}, { e: 'nope' }, { e: '__proto__' }, { e: 'new' }]) assert.ok(eventKeys(b, 'AU').error);
});

test('forms: only ours, no robots, and no way to add a recipient or a header', () => {
  const f = o => readForm(new URLSearchParams(o));
  assert.deepEqual(f({ 'form-name': 'contact', email: ' a@b.co ', topic: 'Bug', message: 'Hi\nthere' }), { email: 'a@b.co', subject: 'Website: Message', text: 'email:  a@b.co'.replace('  ', ' ') + '\ntopic: Bug\n\nHi\nthere' });
  assert.equal(f({ 'form-name': 'contact', email: 'a@b.co', 'bot-field': 'x' }), 'robot');
  for (const email of ['', 'a', 'a@b.co\r\nBcc: x@y.co', 'a@b.co,x@y.co', '<a@b.co>', 'a'.repeat(200) + '@b.co']) assert.equal(f({ 'form-name': 'notify', email }), null);
  assert.equal(f({ 'form-name': 'toString', email: 'a@b.co' }), null);
  assert.equal(f({ 'form-name': 'notify', email: 'a@b.co', ref: 'x\r\ny: z' }).text, 'email: a@b.co\nref: x y: z');
  assert.ok(f({ 'form-name': 'contact', email: 'a@b.co', message: 'x'.repeat(30000) }).text.length < 8100);
});

test('only the engine files that have a packed twin are sent packed', () => {
  const big = execFileSync('git', ['ls-files', 'play/*.br'], { encoding: 'utf8' }).trim().split('\n').map(f => '/' + f.slice(0, -3));
  assert.ok(big.length); for (const f of big) assert.ok(packedType(f), f);
  assert.equal(packedType('/play/solar-surfer/index.html'), null); assert.equal(packedType('/play/solar-surfer/build/../../x.js'), null);
  assert.ok(acceptsBr('gzip, br')); assert.ok(!acceptsBr('gzip, br;q=0')); assert.ok(!acceptsBr(null));
});

test('a phone asking for part of a film gets that part', () => {
  assert.deepEqual(rangeOf('bytes=0-1', 100), [0, 1]); assert.deepEqual(rangeOf('bytes=90-', 100), [90, 99]);
  assert.deepEqual(rangeOf('bytes=-10', 100), [90, 99]); assert.deepEqual(rangeOf('bytes=5-900', 100), [5, 99]);
  assert.equal(rangeOf('bytes=100-', 100), 'none'); for (const h of ['', 'bytes=-', 'bytes=5-2', 'bytes=0-1,4-5', 'x']) assert.equal(rangeOf(h, 100), null);
});

test('the privacy pages name the right host in all five languages', () => {
  const was = read('assets/i18n.js'), now = fs.readFileSync(path.join(out, 'assets/i18n.js'), 'utf8');
  assert.equal(now.match(/inbox|nuestro correo nuestro|nosso e-mail pela|email kami oleh|email namin ng/g).length, 5);
  assert.equal(now.split('\n').length, was.split('\n').length);
  for (const f of ['assets/i18n.js', 'privacy/index.html', 'privacy/monster-fusion-tycoon.html', 'privacy/orbit-rush.html']) assert.doesNotMatch(fs.readFileSync(path.join(out, f), 'utf8'), /Netlify/, f);
});
