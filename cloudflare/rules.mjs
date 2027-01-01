// The Cloudflare copy's rules that can be tested without Cloudflare (tests/cloudflare.test.mjs).
import { EVENTS, PLAYERS, cleanRef, cleanGame } from '../netlify/functions/shared.mjs';

// _headers covers plain files only, so answers made by code carry the same safety headers. A test keeps the two alike.
export const SAFETY = {
  'x-content-type-options': 'nosniff', 'x-frame-options': 'SAMEORIGIN', 'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000', 'permissions-policy': 'camera=(), microphone=(), geolocation=()'
};

// What one hit adds to: the same names netlify/functions/hit.mjs writes, so old and new totals add up.
export function eventKeys(body, country) {
  if (!body || typeof body !== 'object') body = {};
  const player = PLAYERS.includes(body.e), game = cleanGame(body.game);
  if (!player && !EVENTS.includes(body.e)) return { error: 'bad event' };
  if (player && !game) return { error: 'no game' };
  const lang = String(body.lang || '').replace(/[^a-zA-Z-]/g, '').slice(0, 6) || '-';
  const names = player ? [[body.e, game]].concat(PLAYERS.includes(body.all) ? [[body.all, 'all']] : []).map(([k, g]) => [k, body.by === 'play' ? 'play' : '-', '-', '-', g].join('|'))
    : [[body.e, cleanRef(body.ref), country, lang, game || '-'].join('|')];
  return { player, names };
}

// The three forms on the site, and the only fields each may send on.
const FORMS = { notify: ['email', 'games', 'lang', 'ref'], contact: ['email', 'topic', 'lang', 'ref', 'message'], newsletter: ['email', 'source', 'game', 'lang', 'country', 'ref'] };
const TITLES = { notify: 'Notify me', contact: 'Message', newsletter: 'Joined the crew' };
// 'robot' when the hidden field is filled, null when it isn't one of our forms or the address isn't one, else the email to send.
export function readForm(data) {
  const name = data.get('form-name');
  if (data.get('bot-field')) return 'robot';
  if (!Object.hasOwn(FORMS, name)) return null;
  const email = (data.get('email') || '').trim();
  if (email.length > 200 || !/^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]{2,}$/.test(email)) return null;
  const line = s => s.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim();
  const text = FORMS[name].map(f => {
    const v = data.getAll(f).join(', ').slice(0, f === 'message' ? 8000 : 200);
    return v && (f === 'message' ? '\n' + v : f + ': ' + line(v));
  }).filter(Boolean).join('\n');
  return { email, subject: 'Website: ' + TITLES[name], text };
}

export const acceptsBr = h => /(^|,)\s*br\s*(;\s*q=(?!0(\.0*)?\s*(,|$))[^,]*)?(,|$)/i.test(h || '');
export function packedType(p) {
  if (!/^\/play\/(solar-surfer\/build\/(ss|engine)-|stop-the-spuds\/build\/sts-)[0-9a-f]+[a-z.]*$/.test(p)) return null;
  return { wasm: 'application/wasm', js: 'text/javascript; charset=utf-8', pck: 'application/octet-stream', bin: 'application/octet-stream' }[p.split('.').pop()] || null;
}

// The part of a file that "Range: bytes=..." asks for: [first, last], 'none' when the file is too short, or null for the whole file.
export function rangeOf(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec((header || '').trim());
  if (!m || (!m[1] && !m[2]) || !size) return null;
  const first = m[1] ? +m[1] : Math.max(0, size - +m[2]), last = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (m[1] && m[2] && +m[2] < first) return null;
  return first >= size || (!m[1] && !+m[2]) ? 'none' : [first, last];
}
