// Who may add to the visit counter, the optional stats key, and the site-wide headers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isOurs, fromElsewhere, cors, statsAllowed } from '../netlify/functions/shared.mjs';

const req = headers => new Request('https://ebontidestudios.com/api/hit', { method: 'POST', headers, body: '{}' });
const OURS = ['https://ebontidestudios.com', 'https://www.ebontidestudios.com', 'https://monsterfusion.ebontidestudios.com',
  'https://ets-games.netlify.app', 'https://ets-orbit-rush.netlify.app', 'https://monsterfusion-ets.netlify.app', 'https://monster-fusion-0125bf.netlify.app',
  'https://deploy-preview-32--ets-games.netlify.app', 'https://deploy-preview-16--ets-orbit-rush.netlify.app', 'https://deploy-preview-41--monsterfusion-ets.netlify.app',
  'https://site-lettering-2026-12-27--ets-games.netlify.app'];
const OTHERS = ['https://example.com', 'https://ebontidestudios.com.evil.com', 'https://evil-ebontidestudios.com', 'https://notets-games.netlify.app',
  'https://ets-games.netlify.app.evil.com', 'https://evil.com--ets-games.netlify.app', 'http://ebontidestudios.com', 'https://someone.netlify.app'];

test('our sites, subdomains and previews count, by Origin or by Referer', () => {
  for (const o of OURS) {
    assert.equal(isOurs(o), true, o);
    assert.equal(fromElsewhere(req({ origin: o })), false, o);
    assert.equal(fromElsewhere(req({ referer: o + '/orbit/ig?x=1' })), false, o);
    assert.equal(cors(req({ origin: o }))['access-control-allow-origin'], o);
  }
});
test('other sites do not count', () => {
  for (const o of OTHERS) {
    assert.equal(fromElsewhere(req({ origin: o })), true, o);
    assert.equal(fromElsewhere(req({ referer: o + '/' })), true, o);
    assert.deepEqual(cors(req({ origin: o })), {});
  }
  assert.equal(fromElsewhere(req({ origin: 'https://example.com', referer: OURS[0] })), true, 'a real Origin wins over Referer');
});
test('a hit with no usable sender still counts', () => {
  for (const h of [{}, { origin: 'null' }, { referer: '' }, { referer: 'about:client' }, { origin: 'null', referer: 'not a url' }]) assert.equal(fromElsewhere(req(h)), false, JSON.stringify(h));
});
test('every address the site sends players to is on the list', () => {
  const src = readFileSync(new URL('../assets/games.js', import.meta.url), 'utf8') + readFileSync(new URL('../go.html', import.meta.url), 'utf8');
  for (const u of src.match(/https:\/\/[a-z0-9.-]+/g)) assert.equal(isOurs(new URL(u).origin), true, u);
});
test('stats are open without STATS_KEY, and want exactly that key with it', () => {
  for (const none of [undefined, '']) { assert.equal(statsAllowed(null, none), true); assert.equal(statsAllowed('anything', none), true); }
  assert.equal(statsAllowed('right', 'right'), true);
  for (const bad of [null, '', 'wrong', 'righ', 'right ']) assert.equal(statsAllowed(bad, 'right'), false, String(bad));
});
test('headers: safe ones on every page, none that could break a game or a portal', () => {
  const toml = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8').replace(/^\s*#.*$/gm, '');
  assert.match(toml, /for = "\/\*"[\s\S]*?X-Content-Type-Options = "nosniff"/);
  assert.match(toml, /Referrer-Policy = "strict-origin-when-cross-origin"/);
  assert.doesNotMatch(toml, /Content-Security-Policy|X-Frame-Options|no-referrer|same-origin"/);
  const pp = toml.match(/Permissions-Policy = "([^"]*)"/)[1];
  assert.doesNotMatch(pp, /autoplay|fullscreen|gyroscope|accelerometer|gamepad|vibrat|wake-lock|clipboard|web-share|orientation/);
});
