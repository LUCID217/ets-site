// Checks the visit counter's robot filter (netlify/functions/shared.mjs), brief 001.
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isBotHit, isMetaIp, v6Head } from '../netlify/functions/shared.mjs';

const PHONE = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
// Instagram's and Facebook's in-app browsers are real people and must still count.
const IG_APP = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 358.0.0.34.80 Android';
const FB_APP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/490.0.0.40.107;FBBV/1;FBDV/iPhone15,2]';

test('Meta IPv6 block 2a03:2880::/32 is dropped', () => {
  for (const ip of [
    '2a03:2880:f12f:83:face:b00c:0:25de',
    '2a03:2880::1',
    '2a03:2880::',
    '2A03:2880:20FF:7::FACE:B00C',
    '2a03:2880:ffff:ffff:ffff:ffff:ffff:ffff',
    '[2a03:2880:f003:c07::1]:443',
    '2a03:2880:f12f::25de%eth0',
  ]) {
    assert.equal(isMetaIp(ip), true, ip);
    assert.equal(isBotHit(PHONE, ip), true, ip);
  }
});

test('addresses outside the block still count', () => {
  for (const ip of [
    '2a03:2881::1',            // next /32
    '2a03:287f:ffff::1',       // previous /32
    '2a03:288::1',             // short group, not 2880
    '2a02:2880::1',
    '2001:db8::1',
    '::1',
    '::ffff:31.13.24.1',       // IPv4 written as IPv6 (Meta's IPv4 ranges are not filtered)
    '31.13.24.1',
    '203.0.113.7',
    '',
    undefined,
    'not an ip',
    '2a03:2880:1:2:3:4:5:6:7', // nine groups: not an address
    '2a03::2880::1',           // two "::": not an address
  ]) {
    assert.equal(isMetaIp(ip), false, String(ip));
    assert.equal(isBotHit(PHONE, ip), false, String(ip));
  }
});

test('Meta and robot user agents are dropped', () => {
  for (const ua of [
    'facebookcatalog/1.0',
    'meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)',
    'meta-externalfetcher/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)',
    'Meta-ExternalAgent/1.1',
    'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
  ]) assert.equal(isBotHit(ua, '203.0.113.7'), true, ua);
});

test('people on phones and in-app browsers still count', () => {
  for (const ua of [PHONE, IPHONE, IG_APP, FB_APP, '', undefined]) {
    assert.equal(isBotHit(ua, '2001:db8::1'), false, String(ua));
    assert.equal(isBotHit(ua, '203.0.113.7'), false, String(ua));
  }
});

test('v6Head reads the first two groups', () => {
  assert.deepEqual(v6Head('2a03:2880::1'), [0x2a03, 0x2880]);
  assert.deepEqual(v6Head('::'), [0, 0]);
  assert.equal(v6Head('1.2.3.4'), null);
});
