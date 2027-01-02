// POST /api/hit  {e: 'visit'|'play'|'signup'|'ask'|'join'|'skip', ref, lang, game}
// game is the game id for plays, or where an email signup came from (orbit-rush, site, links).
// {e: 'new'|'back', game, day, by: 'play', all?: 'new'|'back'}  one player starting to play a game that day; all is there
// when it is their first game of the day, so a player of three games is still one player. Without by: 'play' it comes from
// the first version, which counted five seconds on the page; the two are kept apart (the second part of the key).
// from / allFrom: [link, days] for the same player, kept apart as 'from|<link>|<days>|-|<game>' (cleanAge in shared.mjs).
// {e: 'open', game, day, ref, who: 'new'|'back', all?: 'new'|'back'}  a game's page opened, once a visit; who had never
// played it or had. Kept as 'open|<link>|<who>|-|<game or all>'. It adds no player.
// Adds one to today's totals. Stores nothing about the visitor.
import { getStore } from '@netlify/blobs';
import { EVENTS, PLAYERS, OPEN, storeName, playDay, cleanRef, cleanCountry, cleanGame, cleanAge, today, addOne, isBotHit, cors } from './shared.mjs';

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
  const opening = body.e === OPEN;
  const e = players || opening || EVENTS.includes(body.e) ? body.e : null;
  if (!e) return new Response('bad event', { status: 400 });

  const ref = cleanRef(body.ref);
  const country = cleanCountry(context.geo && context.geo.country && context.geo.country.code);
  const game = cleanGame(body.game);
  const lang = String(body.lang || '').replace(/[^a-zA-Z-]/g, '').slice(0, 6) || '-';
  if ((players || opening) && !game) return new Response('no game', { status: 400 });
  // Players are kept without country or language: only the game, and how they were counted. The link that first brought
  // them and how long ago is a second total beside it, never joined to the first.
  const keys = opening ? [[body.who, game], [body.all, 'all']].filter(([w]) => PLAYERS.includes(w)).map(([w, g]) => [OPEN, ref, w, '-', g].join('|'))
    : players ? [[e, game]].concat(PLAYERS.includes(body.all) ? [[body.all, 'all']] : []).map(([k, g]) => [k, body.by === 'play' ? 'play' : '-', '-', '-', g].join('|'))
    : [[e, ref, country, lang, game || '-'].join('|')];
  if (players && body.by === 'play') for (const [story, g] of [[body.from, game], [PLAYERS.includes(body.all) && body.allFrom, 'all']]) {
    const age = Array.isArray(story) && cleanAge(story[1]);
    if (age) keys.push(['from', cleanRef(story[0]), age, '-', g].join('|'));
  }

  if (!keys.length) return new Response('bad event', { status: 400 });
  const store = getStore({ name: storeName(req.url), consistency: 'strong' });
  await addOne(store, players || opening ? playDay(body.day) : today(), keys);
  return new Response(null, { status: 204, headers: { 'cache-control': 'no-store', ...cors(req) } });
};

// Netlify turns away an address that sends more than this in a minute. A visit sends 2 to 4 hits, and a whole phone
// network can share one address, so it sits well above what a busy clip brings.
export const config = { path: '/api/hit', rateLimit: { windowLimit: 300, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
