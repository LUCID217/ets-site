// Shared rules for the visit counter. No cookies, no IPs, no IDs: only
// totals per day, per link source, per country and per kind of event.
// visit / play / signup ("Notify me" form) come from the site.
// ask / join / skip are the email invite: shown, joined, closed without joining.
export const EVENTS = ['visit', 'play', 'signup', 'ask', 'join', 'skip'];
// new / back are players per day (tools/players.js): the first day someone opened a game, or a later one.
export const PLAYERS = ['new', 'back'];
// open is a game's page being opened, played or not (tools/players.js). It is never a player. Its link is the one this
// visit came by, and who says whether that browser had played before.
export const OPEN = 'open';
// Which link first brought a player, and how long ago they first played: [ref, days]. Days are kept whole for the first
// week, then in spans, so a day's totals stay small and nobody stands out. -1 is a save from before players were counted.
export const AGES = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8-14', 'd15-30', 'd31+', 'before'];
export function cleanAge(n) {
  if (!Number.isInteger(n) || n > 4000) return null;
  return n < 0 ? 'before' : n <= 7 ? 'd' + n : n <= 14 ? 'd8-14' : n <= 30 ? 'd15-30' : 'd31+';
}
// Preview links count into a store of their own, so a test never lands in the real totals.
export function storeName(url) {
  return new URL(url).hostname.includes('--') ? 'ets-stats-preview' : 'ets-stats';
}
// A player's own calendar day, if it is today give or take a time zone. Otherwise today in UTC.
export function playDay(day, now = Date.now()) {
  const near = [-1, 0, 1].map(n => new Date(now + n * 864e5).toISOString().slice(0, 10));
  return near.includes(day) ? day : near[1];
}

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

// Adds one to each key in a day's totals and loses nobody when players arrive together. A write only lands if nobody else
// wrote since it was read (Blobs' onlyIfMatch). If somebody did, it tries one of that day's spare drawers, d/<day>.<n>, so a
// busy minute spreads out by itself and a quiet day stays one drawer. If even that keeps clashing, the hit gets a drawer of
// its own. /api/stats adds the drawers up (dayOf, addUp).
export const MAX_KEYS = 3000;
const DRAWERS = 32, TRIES = 8;
export async function addOne(store, day, keys, random = Math.random) {
  let at = 'd/' + day;
  for (let i = 0; i < TRIES; i++) {
    const was = await store.getWithMetadata(at, { type: 'json' });
    const counts = (was && was.data) || {};
    for (const k of keys) if (counts[k] != null || Object.keys(counts).length < MAX_KEYS) counts[k] = (counts[k] || 0) + 1;
    const { modified } = await store.setJSON(at, counts, was ? { onlyIfMatch: was.etag } : { onlyIfNew: true });
    if (modified) return at;
    at = 'd/' + day + '.' + Math.floor(random() * DRAWERS);
  }
  at = 'd/' + day + '.x' + crypto.randomUUID();
  await store.setJSON(at, Object.fromEntries(keys.map(k => [k, 1])), { onlyIfNew: true });
  return at;
}
export const dayOf = key => key.slice(2, 12);
export function addUp(total, more) {
  for (const k in more) total[k] = (total[k] || 0) + more[k];
  return total;
}
// The games live on their own Netlify sites (ets-*.netlify.app) and report here too.
export function cors(req) {
  const o = (req && req.headers.get('origin')) || '';
  const ok = /^https:\/\/([a-z0-9-]+--)?ets-[a-z0-9-]+\.netlify\.app$/.test(o);
  return ok ? { 'access-control-allow-origin': o, 'vary': 'origin' } : {};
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
