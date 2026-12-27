// POST /api/hit  {e: 'visit'|'play'|'signup'|'ask'|'join'|'skip', ref, lang, game}
// game is the game id for plays, or where an email signup came from (orbit-rush, site, links).
// Adds one to today's totals. Stores nothing about the visitor.
import { getStore } from '@netlify/blobs';
import { EVENTS, STORE, cleanRef, cleanCountry, cleanGame, today, isBotHit, fromElsewhere, cors } from './shared.mjs';

const MAX_KEYS_PER_DAY = 3000;

export default async (req, context) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors(req), 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } });
  if (req.method !== 'POST') return new Response('POST only', { status: 405 });
  // Only our own pages and games count (see fromElsewhere). Others get the same quiet answer.
  if (fromElsewhere(req)) return new Response(null, { status: 204 });
  // Robots and Meta's link checkers are dropped. The IP is only checked, never stored.
  const ip = (context && context.ip) || req.headers.get('x-nf-client-connection-ip') || '';
  if (isBotHit(req.headers.get('user-agent'), ip)) return new Response(null, { status: 204, headers: cors(req) });
  let body = {};
  try { body = JSON.parse(await req.text() || '{}'); } catch (e) { return new Response('bad json', { status: 400 }); }
  const e = EVENTS.includes(body.e) ? body.e : null;
  if (!e) return new Response('bad event', { status: 400 });

  const ref = cleanRef(body.ref);
  const country = cleanCountry(context.geo && context.geo.country && context.geo.country.code);
  const game = cleanGame(body.game);
  const lang = String(body.lang || '').replace(/[^a-zA-Z-]/g, '').slice(0, 6) || '-';
  const key = [e, ref, country, lang, game || '-'].join('|');

  const store = getStore({ name: STORE, consistency: 'strong' });
  const day = 'd/' + today();
  const counts = (await store.get(day, { type: 'json' })) || {};
  if (counts[key] == null && Object.keys(counts).length >= MAX_KEYS_PER_DAY) return new Response(null, { status: 204 });
  counts[key] = (counts[key] || 0) + 1;
  await store.setJSON(day, counts);
  return new Response(null, { status: 204, headers: { 'cache-control': 'no-store', ...cors(req) } });
};

// Netlify turns away one address sending more than this a minute. A visit is 2 or 3 hits, and a whole
// mobile network can share one address, so it is set well above what a busy clip would bring.
export const config = {
  path: '/api/hit',
  rateLimit: { windowLimit: 300, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
