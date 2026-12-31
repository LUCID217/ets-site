// POST /api/hit  {e: 'visit'|'play'|'signup'|'ask'|'join'|'skip', ref, lang, game}
// game is the game id for plays, or where an email signup came from (orbit-rush, site, links).
// {e: 'new'|'back', game, day, all?: 'new'|'back'}  one player's first five seconds in a game that day; all is there when
// it is their first game of the day, so a player of three games is still one player.
// Adds one to today's totals. Stores nothing about the visitor.
import { getStore } from '@netlify/blobs';
import { EVENTS, PLAYERS, storeName, playDay, cleanRef, cleanCountry, cleanGame, today, isBotHit, cors } from './shared.mjs';

const MAX_KEYS_PER_DAY = 3000;

export default async (req, context) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors(req), 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } });
  if (req.method !== 'POST') return new Response('POST only', { status: 405 });
  // Robots and Meta's link checkers are dropped. The IP is only checked, never stored.
  const ip = (context && context.ip) || req.headers.get('x-nf-client-connection-ip') || '';
  if (isBotHit(req.headers.get('user-agent'), ip)) return new Response(null, { status: 204, headers: cors(req) });
  let body = {};
  try { body = JSON.parse(await req.text() || '{}'); } catch (e) { return new Response('bad json', { status: 400 }); }
  if (!body || typeof body !== 'object') body = {};
  const players = PLAYERS.includes(body.e);
  const e = players || EVENTS.includes(body.e) ? body.e : null;
  if (!e) return new Response('bad event', { status: 400 });

  const ref = cleanRef(body.ref);
  const country = cleanCountry(context.geo && context.geo.country && context.geo.country.code);
  const game = cleanGame(body.game);
  const lang = String(body.lang || '').replace(/[^a-zA-Z-]/g, '').slice(0, 6) || '-';
  if (players && !game) return new Response('no game', { status: 400 });
  // Players are kept without source, country or language: only the game.
  const keys = players ? [[e, game]].concat(PLAYERS.includes(body.all) ? [[body.all, 'all']] : []).map(([k, g]) => [k, '-', '-', '-', g].join('|'))
    : [[e, ref, country, lang, game || '-'].join('|')];

  const store = getStore({ name: storeName(req.url), consistency: 'strong' });
  const day = 'd/' + (players ? playDay(body.day) : today());
  const counts = (await store.get(day, { type: 'json' })) || {};
  for (const key of keys) {
    if (counts[key] == null && Object.keys(counts).length >= MAX_KEYS_PER_DAY) return new Response(null, { status: 204 });
    counts[key] = (counts[key] || 0) + 1;
  }
  await store.setJSON(day, counts);
  return new Response(null, { status: 204, headers: { 'cache-control': 'no-store', ...cors(req) } });
};

export const config = { path: '/api/hit' };
