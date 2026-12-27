// Shared rules for the visit counter. No cookies, no IPs, no IDs: only
// totals per day, per link source, per country and per kind of event.
// visit / play / signup ("Notify me" form) come from the site.
// ask / join / skip are the email invite: shown, joined, closed without joining.
import { createHash, timingSafeEqual } from 'node:crypto';

export const EVENTS = ['visit', 'play', 'signup', 'ask', 'join', 'skip'];
export const STORE = 'ets-stats';

// Link sources the site knows. Anything else is kept (cleaned) so new ad
// campaigns show up without a code change, but capped in length.
export function cleanRef(r) {
  r = String(r || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  return r || 'direct';
}
export function cleanCountry(c) {
  c = String(c || '').toUpperCase();
  return /^[A-Z]{2}$/.test(c) ? c : 'XX';
}
export function cleanGame(g) {
  return String(g || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32);
}
export function today() { return new Date().toISOString().slice(0, 10); }
// Our own addresses: the studio site and its subdomains (monsterfusion.ebontidestudios.com), and the
// Netlify sites with their deploy previews (deploy-preview-32--ets-games.netlify.app). A new game on
// another address goes in this list, or its counts are dropped.
const OURS = [
  /^https:\/\/([a-z0-9-]+\.)*ebontidestudios\.com$/,
  /^https:\/\/([a-z0-9-]+--)?(ets-[a-z0-9-]+|monsterfusion-ets|monster-fusion-0125bf)\.netlify\.app$/
];
export function isOurs(origin) { return OURS.some(function (r) { return r.test(origin || ''); }); }
// The games live on their own sites and report here too.
export function cors(req) {
  const o = (req && req.headers.get('origin')) || '';
  return isOurs(o) ? { 'access-control-allow-origin': o, 'vary': 'origin' } : {};
}
// True when the request names another site as its sender. Our pages and games send with sendBeacon or fetch,
// so browsers add Origin (or at least Referer) themselves. Some in-app browsers and privacy tools strip both,
// or send "null": those still count, because losing real visits is worse than a few fake ones.
// Headers can be faked, so this stops casual abuse; the rate limit on /api/hit does the rest.
export function fromElsewhere(req) {
  const o = req.headers.get('origin');
  if (o && o !== 'null') return !isOurs(o);
  let r = '';
  try { r = new URL(req.headers.get('referer') || '').origin; } catch (e) { return false; }
  return r !== 'null' && !isOurs(r);
}
// The numbers at /api/stats are open unless STATS_KEY is set; then the same key must come in x-stats-key.
export function statsAllowed(given, key) {
  if (!key) return true;
  const a = createHash('sha256').update(String(given || '')).digest(), b = createHash('sha256').update(String(key)).digest();
  return timingSafeEqual(a, b);
}
// Robots and link checkers. The Meta ones were most of 9-10 Dec 2026's "visits" (brief 001).
export const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|facebookcatalog|meta-externalagent|meta-externalfetcher|headless|lighthouse|pingdom|monitor/i;

// Meta's link checkers also come from its own IPv6 block 2a03:2880::/32, whatever user agent they send.
// The address is only compared here and never stored.
const META_V6 = [0x2a03, 0x2880];
// The first two 16-bit groups of an IPv6 address, or null if it isn't one.
export function v6Head(ip) {
  let s = String(ip || '').trim().toLowerCase().replace(/^\[|\](:\d+)?$/g, '').replace(/%.*$/, '');
  if (s.indexOf(':') < 0 || !/^[0-9a-f:.]+$/.test(s)) return null;
  const halves = s.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  // An IPv4 tail (::ffff:1.2.3.4) takes two groups.
  const groups = left.length + right.length + (/\./.test(s) ? 1 : 0);
  if (halves.length === 1 && groups !== 8) return null;
  if (halves.length === 2 && groups > 7) return null;
  const all = halves.length === 2 ? left.concat(Array(8 - groups).fill('0'), right) : left;
  const head = all.slice(0, 2).map(function (g) { return /^[0-9a-f]{1,4}$/.test(g) ? parseInt(g, 16) : NaN; });
  return head.some(isNaN) ? null : head;
}
export function isMetaIp(ip) {
  const h = v6Head(ip);
  return !!h && h[0] === META_V6[0] && h[1] === META_V6[1];
}
// True when a hit should not be counted: a robot's user agent or Meta's address block.
export function isBotHit(ua, ip) {
  return BOT.test(String(ua || '')) || isMetaIp(ip);
}
