// ============================================================================
// netlify/store/live_deps.mjs — the real outside world for core.mjs: Supabase (who the player is, and the purchases /
// grants / stripe_events tables through PostgREST with the service-role key) and Stripe's REST API (Checkout
// Sessions). The Supabase project comes from config.mjs (the block the Stripe key's mode picks); the secrets come from
// Netlify environment variables only. Nothing here ships in a page.
//
// Not yet run against the real services (moved from MFT unchanged apart from the game column, the idempotency key and
// cards only). The tests run core.mjs against tests/store/fake_payments.mjs.
// ============================================================================

import { STORE_CONFIG } from './config.mjs';
import { modeOfKey } from './core.mjs';

const TIMEOUT_MS = 10000;

async function call(url, init) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...init, signal: ctl.signal });
    const raw = await res.text();
    let data = null;
    if (raw) { try { data = JSON.parse(raw); } catch { data = null; } }
    return { ok: res.ok, status: res.status, data };
  } finally { clearTimeout(t); }
}

/** Purchases review 2 M1: a new-format secret key (sb_secret_…) is not a JWT and goes on `apikey` only; the legacy
 *  service_role JWT keeps working on both headers. */
export function serviceHeaders(service) {
  const key = String(service || '');
  return /^sb_secret_/.test(key) ? { apikey: key } : { apikey: key, Authorization: 'Bearer ' + key };
}

/** The Checkout Session form Stripe gets (exported for the tests: the price only from the catalogue, cards only). */
export function sessionForm({ item, game, userId, email, successUrl, cancelUrl, expiresAtSec }) {
  const f = new URLSearchParams();
  f.set('mode', 'payment');
  f.set('payment_method_types[0]', 'card'); // cards only, whatever the dashboard says (review 2 M2)
  f.set('line_items[0][quantity]', '1');
  f.set('line_items[0][price_data][currency]', 'aud');
  f.set('line_items[0][price_data][unit_amount]', String(item.cents)); // from the catalogue, never from the client
  f.set('line_items[0][price_data][product_data][name]', item.name);
  f.set('client_reference_id', userId);
  f.set('metadata[game]', game);
  f.set('metadata[item]', item.id);
  f.set('metadata[user_id]', userId);
  if (email) f.set('customer_email', email);
  f.set('success_url', successUrl);
  f.set('cancel_url', cancelUrl);
  f.set('expires_at', String(expiresAtSec));
  return f;
}

export function liveDeps(env, config = STORE_CONFIG, fetchImpl = null) {
  const doCall = fetchImpl ? (url, init) => fetchImpl(url, init) : call;
  const stripeKey = String(env.STRIPE_SECRET_KEY || '');
  const block = config[modeOfKey(stripeKey)] || {};
  const sbUrl = String(block.supabaseUrl || '').replace(/\/+$/, '');
  const anon = String(block.anonKey || '');
  const service = String(env.SUPABASE_SERVICE_ROLE_KEY || '');
  const rest = (path, { method = 'GET', body, prefer } = {}) => {
    const headers = serviceHeaders(service);
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (prefer) headers.Prefer = prefer;
    return doCall(sbUrl + '/rest/v1/' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
      .then(r => { if (!r.ok && r.status !== 409) throw new Error(`supabase ${method} ${path.split('?')[0]}: ${r.status}`); return r; });
  };
  const enc = encodeURIComponent;
  const rows = r => (Array.isArray(r.data) ? r.data : []);

  return {
    auth: {
      async userFor(token) {
        if (!sbUrl || !anon) return null;
        const r = await doCall(sbUrl + '/auth/v1/user', { headers: { apikey: anon, Authorization: 'Bearer ' + token } });
        return r.ok && r.data && r.data.id ? { id: String(r.data.id), email: r.data.email ? String(r.data.email) : null } : null;
      },
    },
    stripe: {
      async createSession(p) {
        const r = await doCall('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST', body: sessionForm(p).toString(),
          headers: {
            Authorization: 'Bearer ' + stripeKey, 'Content-Type': 'application/x-www-form-urlencoded',
            'Idempotency-Key': p.idempotencyKey, // one session per purchase attempt (core.mjs idempotencyKey)
          },
        });
        return r.ok && r.data ? { id: r.data.id, url: r.data.url } : null;
      },
    },
    store: {
      async purchasesFor(userId) {
        return rows(await rest(`purchases?user_id=eq.${enc(userId)}&select=*`)); // every game (cap, disputes)
      },
      async purchase(sessionId) {
        return rows(await rest(`purchases?session_id=eq.${enc(sessionId)}&select=*`))[0] || null;
      },
      async purchaseByPaymentIntent(pi) {
        return rows(await rest(`purchases?payment_intent=eq.${enc(pi)}&select=*`))[0] || null;
      },
      async insertPurchase(row) {
        await rest('purchases', { method: 'POST', body: row, prefer: 'return=minimal' });
      },
      /** Change a purchase only while its status is one of `from` (one statement: two events can't both move it). */
      async updatePurchase(sessionId, from, patch) {
        const r = await rest(`purchases?session_id=eq.${enc(sessionId)}&status=in.(${from.map(enc).join(',')})`,
          { method: 'PATCH', body: patch, prefer: 'return=representation' });
        return rows(r)[0] || null;
      },
      /** Insert the session's one grant; false when it already has one (unique session_id). */
      async insertGrant(g) {
        const r = await rest('grants?on_conflict=session_id', { method: 'POST', body: g, prefer: 'resolution=ignore-duplicates,return=representation' });
        return rows(r).length === 1;
      },
      async updateGrant(sessionId, { status, claimed }, patch) {
        await rest(`grants?session_id=eq.${enc(sessionId)}&status=eq.${enc(status)}${claimed === false ? '&claim_id=is.null' : ''}`,
          { method: 'PATCH', body: patch, prefer: 'return=minimal' });
      },
      async unclaimedGrants(userId, game) {
        return rows(await rest(`grants?user_id=eq.${enc(userId)}&game=eq.${enc(game)}&status=eq.granted&claim_id=is.null&select=id,item,contents`));
      },
      async claimedGrants(userId, game, sinceIso) {
        return rows(await rest(`grants?user_id=eq.${enc(userId)}&game=eq.${enc(game)}&claim_id=not.is.null&claimed_at=gte.${enc(sinceIso)}&select=id,item,contents,session_id,status`));
      },
      async claimGrants(userId, game, claimId, ids) {
        const mine = `grants?user_id=eq.${enc(userId)}&game=eq.${enc(game)}`;
        if (ids.length) {
          await rest(`${mine}&status=eq.granted&claim_id=is.null&id=in.(${ids.map(enc).join(',')})`,
            { method: 'PATCH', body: { claim_id: claimId, claimed_at: new Date().toISOString() }, prefer: 'return=minimal' });
        }
        return rows(await rest(`${mine}&claim_id=eq.${enc(claimId)}&select=id,item,contents`));
      },
      async recordEvent(row) {
        await rest('stripe_events?on_conflict=event_id', { method: 'POST', body: row, prefer: 'resolution=ignore-duplicates,return=minimal' });
      },
    },
  };
}
