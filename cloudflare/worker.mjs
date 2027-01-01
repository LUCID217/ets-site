// The parts of the site that need code, on Cloudflare: the visit counter, the country lookup, the forms, and the
// compressed engine files. Everything else is plain files and never reaches this (run_worker_first in wrangler.jsonc).
// The counter's rules are the ones Netlify uses: netlify/functions/shared.mjs.
import { DurableObject } from 'cloudflare:workers';
import { MAX_KEYS, playDay, cleanCountry, today, addUp, isBotHit, cors } from '../netlify/functions/shared.mjs';
import { SAFETY, eventKeys, readForm, acceptsBr, packedType, rangeOf } from './rules.mjs';
// Totals counted on Netlify before the move: the answer of /api/stats?days=400 on the day of the switch.
import old from './old-counts.json';
import sizes from './sizes.json';   // made by build.mjs

// One store, one thing at a time: two players arriving together are always two players.
export class Counter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS counts (day TEXT, name TEXT, n INTEGER, PRIMARY KEY (day, name)) WITHOUT ROWID');
  }
  add(day, names) {
    for (const name of names) {
      const known = this.sql.exec('SELECT 1 FROM counts WHERE day = ? AND name = ?', day, name).toArray().length;
      if (!known && this.sql.exec('SELECT COUNT(*) AS c FROM counts WHERE day = ?', day).one().c >= MAX_KEYS) continue;
      this.sql.exec('INSERT INTO counts VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', day, name);
    }
  }
  since(day) {
    const days = {};
    for (const r of this.sql.exec("SELECT day, name, n FROM counts WHERE day >= ? AND day < 'a' ORDER BY day", day)) (days[r.day] ||= {})[r.name] = r.n;
    return days;
  }
  // True while fewer than max form messages came today, so a robot can't fill the studio's inbox.
  form(day, max) {
    this.sql.exec("DELETE FROM counts WHERE day LIKE 'forms %' AND day <> ?", 'forms ' + day);
    const n = this.sql.exec("INSERT INTO counts VALUES (?, 'sent', 1) ON CONFLICT DO UPDATE SET n = n + 1 RETURNING n", 'forms ' + day).one().n;
    return n <= max;
  }
}
const FORMS_A_DAY = 300;
// A test copy (workers.dev) counts into a store of its own, so a test never lands in the real totals.
const counter = (env, url) => env.COUNTER.get(env.COUNTER.idFromName(url.hostname.endsWith('.workers.dev') ? 'test' : 'site'));
const reply = (body, status, more) => new Response(body, { status, headers: { ...SAFETY, 'cache-control': 'no-store', 'x-robots-tag': 'noindex', ...more } });
const json = (data, more) => reply(JSON.stringify(data), 200, { 'content-type': 'application/json', ...more });
const ipOf = req => req.headers.get('cf-connecting-ip') || '';
// The address is only used as the limit's name, which Cloudflare forgets within a minute or two. Never stored.
const allowed = async (limit, req) => !limit || (await limit.limit({ key: ipOf(req) || 'none' })).success;

async function hit(req, env, url) {
  if (req.method === 'OPTIONS') return reply(null, 204, { ...cors(req), 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' });
  if (req.method !== 'POST') return reply('POST only', 405);
  if (isBotHit(req.headers.get('user-agent'), ipOf(req))) return reply(null, 204, cors(req));
  if (!await allowed(env.HIT_LIMIT, req)) return reply('too many', 429, cors(req));
  if (+req.headers.get('content-length') > 4096) return reply('too long', 413);
  let body = {};
  try { body = JSON.parse(await req.text() || '{}'); } catch (e) { return reply('bad json', 400); }
  const keys = eventKeys(body, cleanCountry(req.cf && req.cf.country));
  if (keys.error) return reply(keys.error, 400);
  await counter(env, url).add(keys.player ? playDay(body.day) : today(), keys.names);
  return reply(null, 204, cors(req));
}

async function stats(url, env) {
  const n = Math.min(Math.max(parseInt(url.searchParams.get('days') || '30', 10) || 30, 1), 400);
  const since = new Date(Date.now() - (n - 1) * 864e5).toISOString().slice(0, 10);
  const days = await counter(env, url).since(since);
  for (const d in old.days) if (d >= since) addUp(days[d] ||= {}, old.days[d]);
  return json({ since, days: Object.fromEntries(Object.entries(days).sort(([a], [b]) => a < b ? -1 : 1)) });
}

const sorry = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Message not sent</title>
<body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:14px;padding:24px;text-align:center;background:#0a1c2a;color:#f9f5e9;font:700 20px/1.4 system-ui,sans-serif">
<p>That didn't send.</p><p>Please email <a style="color:#f1cf96" href="mailto:hello@ebontidestudios.com">hello@ebontidestudios.com</a> instead.</p>`;
async function form(req, env, url) {
  if (req.method !== 'POST') return reply('POST only', 405);
  const html = { 'content-type': 'text/html; charset=utf-8' };
  if (!await allowed(env.FORM_LIMIT, req)) return reply(sorry, 429, html);
  if (!/^application\/x-www-form-urlencoded/i.test(req.headers.get('content-type') || '') || !(+req.headers.get('content-length') <= 32768)) return reply(sorry, 413, html);
  const mail = readForm(new URLSearchParams(await req.text()));
  const thanks = () => reply(null, 303, { location: url.origin + '/thanks' });
  if (mail === 'robot') return thanks();
  if (!mail) return reply(sorry, 400, html);
  try {
    if (!env.FORM_TO) throw new Error('FORM_TO is not set');
    if (!await counter(env, url).form(today(), FORMS_A_DAY)) return reply(sorry, 429, html);
    await env.EMAIL.send({ to: env.FORM_TO, from: { email: 'website@ebontidestudios.com', name: 'Ebon Tide website' }, replyTo: mail.email, subject: mail.subject, text: mail.text });
  } catch (e) {
    console.error('form not sent', e && (e.code || e.message));   // never the message itself
    return reply(sorry, 502, html);
  }
  return thanks();
}

// The engine and first pack in their Brotli form, as on Netlify. Any doubt gets the plain file.
async function packed(req, env, url) {
  const type = packedType(url.pathname);
  if (type && req.method === 'GET' && !req.headers.has('range') && acceptsBr((req.cf && req.cf.clientAcceptEncoding) || req.headers.get('accept-encoding'))) {
    const br = await env.ASSETS.fetch(new URL(url.pathname + '.br', url), { headers: { 'accept-encoding': 'identity' } });
    if (br.status === 200 && !(br.headers.get('content-type') || '').includes('text/html')) {
      const h = new Headers({ ...SAFETY, 'content-type': type, 'content-encoding': 'br', 'vary': 'Accept-Encoding', 'cache-control': 'public, max-age=31536000, immutable' });
      if (br.headers.get('content-length')) h.set('content-length', br.headers.get('content-length'));
      return new Response(br.body, { headers: h, encodeBody: 'manual' });
    }
    await br.body?.cancel();
  }
  return env.ASSETS.fetch(req);
}

// Films and music. iPhones ask for a part at a time and play nothing if they are sent the whole file; Cloudflare's plain
// files always come whole, so this cuts out the part.
async function part(req, env, url) {
  const size = sizes[url.pathname], asked = req.headers.get('range');
  if (!size || !asked || req.method !== 'GET') {
    const r = await env.ASSETS.fetch(req);
    if (!size || r.status !== 200) return r;
    const h = new Headers(r.headers); h.set('accept-ranges', 'bytes');
    return new Response(r.body, { headers: h });
  }
  const all = await env.ASSETS.fetch(url);   // without the phone's own headers, so the answer is always the whole file
  if (all.status !== 200) return all;
  const h = new Headers(all.headers), ifRange = req.headers.get('if-range'), want = ifRange && ifRange !== h.get('etag') ? null : rangeOf(asked, size);
  h.set('accept-ranges', 'bytes');
  if (!want) return new Response(all.body, { headers: h });
  if (want === 'none') { await all.body.cancel(); h.set('content-range', 'bytes */' + size); return new Response(null, { status: 416, headers: h }); }
  const [first, last] = want, length = last - first + 1;
  h.set('content-range', 'bytes ' + first + '-' + last + '/' + size);
  h.set('content-length', length);
  const out = new FixedLengthStream(length);
  if (length === size) { all.body.pipeTo(out.writable).catch(() => {}); return new Response(out.readable, { status: 206, headers: h }); }
  (async () => {
    const from = all.body.getReader(), to = out.writable.getWriter();
    for (let at = 0; at <= last;) {
      const { done, value } = await from.read();
      if (done) break;
      if (at + value.length > first) await to.write(value.subarray(Math.max(0, first - at), last + 1 - at));
      at += value.length;
    }
    await to.close(); await from.cancel();
  })().catch(() => { all.body.cancel?.().catch?.(() => {}); });   // the phone stopped listening
  return new Response(out.readable, { status: 206, headers: h });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    switch (url.pathname) {
      case '/api/hit': return hit(req, env, url);
      case '/api/stats': return stats(url, env);
      case '/api/geo': { const c = cleanCountry(req.cf && req.cf.country); return json({ country: c === 'XX' ? '' : c }, cors(req)); }
      case '/api/form': return form(req, env, url);
    }
    return /\.(mp4|m4a|mp3)$/.test(url.pathname) ? part(req, env, url) : packed(req, env, url);
  }
};
