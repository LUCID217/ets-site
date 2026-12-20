// The studio store (docs/store.md): netlify/store/core.mjs as the three functions run it, against a local fake of
// Supabase and Stripe (tests/store/fake_payments.mjs) and Stripe-shaped, signed webhook fixtures. Never the network.
// Moved from MFT's tests/run.mjs (briefs 096, 097, purchases review 2) plus the multi-game, CORS, mode and
// idempotency rules of 21 Dec 2026.
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as PAY from '../netlify/store/core.mjs';
import { GAMES, LIMITS } from '../netlify/store/catalogues.mjs';
import { STORE_CONFIG } from '../netlify/store/config.mjs';
import { serviceHeaders, sessionForm, liveDeps } from '../netlify/store/live_deps.mjs';
import { createFakePayments, TEST_ENV, PREVIEW_CTX, PROD_CTX, webhookRequest, fixture } from './store/fake_payments.mjs';

const root = new URL('..', import.meta.url).pathname;
const ITEMS = GAMES.mft.items;
const KEEPER = '00000000-0000-4000-8000-0000000000a1';
const OTHER = '00000000-0000-4000-8000-0000000000b2';
const GAME_ORIGIN = 'https://deploy-preview-7--monsterfusion-ets.netlify.app';
const STORE_HOST = 'https://deploy-preview-1--ets-games.netlify.app';
let attemptN = 0;
const newAttempt = () => 'attempt-' + String(++attemptN).padStart(12, '0');

/** A request to a store function as a game page sends it (cross-origin, ?game=). */
function fnReq(name, { method = 'GET', token = null, body, game = 'mft', origin = GAME_ORIGIN, headers = {} } = {}) {
  const q = game === null ? '' : '?game=' + encodeURIComponent(game);
  return new Request(`${STORE_HOST}/.netlify/functions/${name}${q}`, {
    method, body: body === undefined ? undefined : JSON.stringify(body),
    headers: { ...(origin ? { origin } : {}), ...(token ? { authorization: 'Bearer ' + token } : {}), ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...headers },
  });
}
const resJson = async p => { const r = await p; const t = await r.text(); return { status: r.status, data: t ? JSON.parse(t) : null, headers: r.headers }; };
const checkout = (fake, tok, body, opts = {}) => resJson(PAY.handleCreateCheckout(fnReq('create-checkout', { method: 'POST', token: tok, body, ...opts }), opts.env || TEST_ENV, fake.deps(), 'ctx' in opts ? opts.ctx : PREVIEW_CTX));
async function payOpen(fake, tok, item, extraBody = {}) {
  const r = await checkout(fake, tok, { item, attempt: newAttempt(), ...extraBody });
  assert.ok(r.status === 200 && /^https:\/\/checkout\.stripe\.test\//.test(r.data.url), `checkout for ${item}: ${JSON.stringify(r.data)}`);
  return fake.sessions[fake.sessions.length - 1].id;
}
const hook = async (fake, ev, opts = {}) => resJson(PAY.handleWebhook(webhookRequest(ev, { tSec: Math.floor(fake.now().getTime() / 1000), ...opts }), opts.env || TEST_ENV, fake.deps(), 'ctx' in opts ? opts.ctx : PREVIEW_CTX));
const storeOf = async (fake, tok, opts = {}) => resJson(PAY.handleStore(fnReq('store', { token: tok, ...opts }), TEST_ENV, fake.deps(), PREVIEW_CTX));
const claim = (fake, tok, id, ids, opts = {}) => resJson(PAY.handleStore(fnReq('store', { method: 'POST', token: tok, body: { claim: id, grants: ids }, ...opts }), TEST_ENV, fake.deps(), PREVIEW_CTX));
function dispute(pi) {
  return { id: 'evt_test_dispute_' + pi, object: 'event', livemode: false, type: 'charge.dispute.created',
    data: { object: { id: 'dp_test_1', object: 'dispute', payment_intent: pi, amount: 299, currency: 'aud', livemode: false, status: 'needs_response' } } };
}

// --- Moved from MFT --------------------------------------------------------------------------------------------------

test('a forged webhook (bad signature, wrong secret, old timestamp, changed body, other mode) grants nothing; a real-shaped signed one grants once', async () => {
  const fake = createFakePayments();
  const tok = fake.token(KEEPER);
  const sid = await payOpen(fake, tok, 'satchel');
  const ev = fake.completedEvent(sid);
  const raw = JSON.stringify(ev);
  for (const [what, opts] of [
    ['wrong secret', { secret: 'whsec_attacker' }],
    ['old timestamp', { tSec: Math.floor(Date.now() / 1000) - 3600 }],
    ['future timestamp', { tSec: Math.floor(Date.now() / 1000) + 3600 }],
  ]) {
    const r = await hook(fake, ev, opts);
    assert.equal(r.status, 400, what);
    assert.equal(r.headers.get('access-control-allow-origin'), null, 'the webhook never sends CORS headers');
  }
  const good = webhookRequest(ev).headers.get('stripe-signature');
  const changed = raw.replace('"satchel"', '"chest"');
  const post = (body, headers) => PAY.handleWebhook(new Request(STORE_HOST + '/.netlify/functions/stripe-webhook', { method: 'POST', body, headers }), TEST_ENV, fake.deps(), PREVIEW_CTX);
  assert.equal((await post(changed, { 'stripe-signature': good })).status, 400, 'a changed body');
  assert.equal((await post(raw, { 'stripe-signature': 'v1=' + 'a'.repeat(64) })).status, 400, 'no timestamp');
  assert.equal((await post(raw, {})).status, 400, 'no signature');
  const live = JSON.parse(raw); live.livemode = true;
  const r4 = await hook(fake, live);
  assert.ok(r4.status === 200 && r4.data.ignored === 'livemode', 'a live-mode event in test mode is ignored');
  const noSecret = await PAY.handleWebhook(webhookRequest(ev), { ...TEST_ENV, STRIPE_WEBHOOK_SECRET: '' }, fake.deps(), PREVIEW_CTX);
  assert.equal(noSecret.status, 503, 'no webhook secret must refuse every event');
  assert.ok(fake.grants.size === 0 && fake.purchases.get(sid).status === 'open', 'a forged event changed the record');
  const ok = await hook(fake, ev);
  assert.ok(ok.status === 200 && ok.data.done === 'granted', JSON.stringify(ok.data));
  assert.ok(fake.grants.size === 1 && fake.purchases.get(sid).status === 'paid');
  assert.equal([...fake.grants.values()][0].game, 'mft', 'the grant carries its game');
  const stranger = await hook(fake, fixture('checkout.session.completed'));
  assert.ok(stranger.data.ignored === 'unknown-session' && fake.grants.size === 1, 'a session this server never made grants nothing');
});

test('a replayed event, or a second event for the same paid session, grants once; a claim is applied once and a retried claim (same id) gets the same grant', async () => {
  const fake = createFakePayments();
  const tok = fake.token(KEEPER);
  const sid = await payOpen(fake, tok, 'pouch');
  const ev = fake.completedEvent(sid);
  const a = await hook(fake, ev), b = await hook(fake, ev);
  const c = await hook(fake, { ...ev, id: ev.id + '_x', type: 'checkout.session.async_payment_succeeded' });
  assert.deepEqual([a.data.done, b.data.done, c.data.done], ['granted', 'already', 'already']);
  assert.equal(fake.grants.size, 1);
  const st = await storeOf(fake, tok);
  assert.ok(st.status === 200 && st.data.grants.length === 1 && st.data.grants[0].contents.essence === 100);
  const gid = st.data.grants[0].id;
  const c1 = await claim(fake, tok, 'claim-aaaaaaaaaaaaaaaa', [gid]);
  const c2 = await claim(fake, tok, 'claim-aaaaaaaaaaaaaaaa', [gid]);
  const c3 = await claim(fake, tok, 'claim-bbbbbbbbbbbbbbbb', [gid]);
  assert.ok(c1.data.grants.length === 1 && c2.data.grants.length === 1 && c2.data.grants[0].id === gid, 'the same claim id returns the same grant');
  assert.equal(c3.data.grants.length, 0, 'another claim id got an already-claimed grant');
  assert.equal((await storeOf(fake, tok)).data.grants.length, 0);
  const steal = await claim(fake, fake.token(OTHER), 'claim-cccccccccccccccc', [gid]);
  assert.equal(steal.data.grants.length, 0, 'another player claimed the grant');
  const junk = await claim(fake, tok, 'claim-dddddddddddddddd', ['not-a-uuid', 42]);
  assert.ok(junk.status === 200 && junk.data.grants.length === 0, 'review 2 L7: a grant id that is not a UUID is dropped, not a 500');
});

test('the client never sets a price: a price in the body is ignored, an unknown item is refused, a paid event whose amount, currency, item or game differs grants nothing', async () => {
  const fake = createFakePayments();
  const tok = fake.token(KEEPER);
  const sid = await payOpen(fake, tok, 'chest', { price: 1, cents: 1, amount: 1, unit_amount: 1, currency: 'usd', contents: { essence: 999999 } });
  const s = fake.sessions.at(-1);
  const chest = ITEMS.find(i => i.id === 'chest');
  assert.ok(s.cents === chest.cents && fake.purchases.get(sid).cents === chest.cents && fake.purchases.get(sid).currency === 'aud');
  const bad = await checkout(fake, tok, { item: 'free-chest', price: 0, attempt: newAttempt() });
  assert.ok(bad.status === 400 && fake.sessions.length === 1, 'an unknown item');
  const anon = await checkout(fake, null, { item: 'pouch', attempt: newAttempt() });
  assert.equal(anon.status, 401);
  const cheap = await hook(fake, fake.completedEvent(sid, { amount_total: 1 }));
  assert.ok(cheap.data.done === 'mismatch' && fake.grants.size === 0);
  const usd = await hook(fake, fake.completedEvent(await payOpen(fake, tok, 'pouch'), { currency: 'usd' }));
  const swapped = await hook(fake, fake.completedEvent(await payOpen(fake, tok, 'pouch'), { metadata: { game: 'mft', item: 'chest', user_id: KEEPER } }));
  const otherGame = await hook(fake, fake.completedEvent(await payOpen(fake, tok, 'pouch'), { metadata: { game: 'orbit-rush', item: 'pouch', user_id: KEEPER } }));
  assert.ok(usd.data.done === 'mismatch' && swapped.data.done === 'mismatch' && otherGame.data.done === 'mismatch' && fake.grants.size === 0);
  const pending = await hook(fake, fake.completedEvent(await payOpen(fake, tok, 'pouch'), { payment_status: 'unpaid' }));
  assert.ok(pending.data.ignored === 'unpaid' && fake.grants.size === 0);
});

test('a full refund takes the item back (unclaimed grant cancelled, entitlement gone; claimed currency stays); a partial refund waits; a dispute pauses purchases', async () => {
  const fake = createFakePayments(); fake.sellHeld = true;
  const tok = fake.token(KEEPER);
  const starter = await payOpen(fake, tok, 'starter');
  await hook(fake, fake.completedEvent(starter));
  let st = await storeOf(fake, tok);
  assert.equal(st.data.entitlements.founderBanner, true);
  await claim(fake, tok, 'claim-dddddddddddddddd', [st.data.grants[0].id]);
  const satchel = await payOpen(fake, tok, 'satchel');
  await hook(fake, fake.completedEvent(satchel));
  assert.equal((await hook(fake, fake.refundEvent(starter))).data.done, 'refunded');
  assert.equal((await hook(fake, fake.refundEvent(satchel))).data.done, 'refunded');
  st = await storeOf(fake, tok);
  assert.ok(!st.data.entitlements.founderBanner);
  assert.ok(st.data.grants.length === 0 && fake.grants.get(satchel).status === 'cancelled');
  assert.ok(fake.grants.get(starter).status === 'granted' && fake.grants.get(starter).claim_id, 'a claimed grant was changed');
  assert.equal(st.data.items.find(i => i.id === 'starter').owned, false);
  const pouch = await payOpen(fake, tok, 'pouch');
  await hook(fake, fake.completedEvent(pouch));
  const part = fake.refundEvent(pouch); part.data.object.refunded = false; part.data.object.amount_refunded = 100;
  assert.ok((await hook(fake, part)).data.done === 'partial' && fake.purchases.get(pouch).status === 'paid');
  assert.equal((await hook(fake, dispute(fake.purchases.get(pouch).payment_intent))).data.done, 'disputed');
  const blocked = await checkout(fake, tok, { item: 'pouch', attempt: newAttempt() });
  assert.ok(blocked.status === 403 && blocked.data.error === 'disputed' && (await storeOf(fake, tok)).data.blocked);
});

test('the monthly cap (A$100, Australia\'s month) holds on the server, counting paid purchases and open checkouts; a new month starts again', async () => {
  const fake = createFakePayments();
  fake.clock = new Date('2026-12-14T02:00:00Z');
  const tok = fake.token(KEEPER);
  const chest = ITEMS.find(i => i.id === 'chest').cents;
  const n = Math.floor(LIMITS.monthlyCapCents / chest);
  for (let i = 0; i < n - 1; i++) assert.equal((await hook(fake, fake.completedEvent(await payOpen(fake, tok, 'chest')))).data.done, 'granted');
  await payOpen(fake, tok, 'chest'); // still open: it counts
  const over = await checkout(fake, tok, { item: 'pouch', attempt: newAttempt() });
  assert.ok(over.status === 403 && over.data.error === 'cap' && over.data.spentCents === n * chest);
  const st = await storeOf(fake, tok);
  assert.ok(st.data.spentCents === n * chest && st.data.capCents === LIMITS.monthlyCapCents);
  fake.clock = new Date(fake.clock.getTime() + 40 * 60000);
  await payOpen(fake, tok, 'pouch');
  fake.clock = new Date('2026-12-31T14:30:00Z');
  assert.equal((await checkout(fake, tok, { item: 'chest', attempt: newAttempt() })).status, 200, 'a new Sydney month');
  assert.equal(PAY.monthStartIso(new Date('2026-12-31T14:30:00Z')), '2026-12-31T13:00:00.000Z');
  assert.equal(PAY.monthStartIso(new Date('2026-07-15T00:00:00Z')), '2026-06-30T14:00:00.000Z');
});

test('a once-only item can\'t be bought twice: refused while open or paid; a second paid session (two tabs) is kept for refund without a second grant', async () => {
  const fake = createFakePayments(); fake.sellHeld = true;
  fake.clock = new Date('2026-12-14T02:00:00Z');
  const tok = fake.token(KEEPER);
  const a = await payOpen(fake, tok, 'starter');
  const twice = await checkout(fake, tok, { item: 'starter', attempt: newAttempt() });
  assert.ok(twice.status === 409 && twice.data.error === 'once');
  fake.clock = new Date(fake.clock.getTime() + 40 * 60000);
  const b = await payOpen(fake, tok, 'starter');
  await hook(fake, fake.completedEvent(b));
  const late = await hook(fake, fake.completedEvent(a));
  assert.ok(late.data.done === 'duplicate' && fake.purchases.get(a).status === 'duplicate');
  assert.equal([...fake.grants.values()].filter(g => g.item === 'starter').length, 1);
  assert.equal((await checkout(fake, tok, { item: 'starter', attempt: newAttempt() })).status, 409);
});

test('held items (starter pack, Lantern Night) are not listed and a checkout for them is refused; their ids stay reserved', async () => {
  const fake = createFakePayments();
  const tok = fake.token(KEEPER);
  const st = await storeOf(fake, tok);
  assert.ok(st.status === 200 && st.data.items.length === 5 && !st.data.items.some(i => i.id === 'starter' || i.id === 'lantern-night'));
  for (const item of ['starter', 'lantern-night']) {
    const r = await checkout(fake, tok, { item, attempt: newAttempt() });
    assert.ok(r.status === 400 && r.data.error === 'item', item);
  }
  assert.equal(fake.sessions.length, 0);
  assert.equal(ITEMS.find(i => i.id === 'starter').entitlement, 'founderBanner');
});

test('review 2 M1: a new-format sb_secret_ service key goes on apikey only; the legacy service_role JWT keeps both headers', () => {
  assert.deepEqual(serviceHeaders('sb_secret_abc'), { apikey: 'sb_secret_abc' });
  assert.deepEqual(serviceHeaders('eyJhbGciOiJIUzI1NiJ9.x.y'), { apikey: 'eyJhbGciOiJIUzI1NiJ9.x.y', Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.x.y' });
});

// --- New: games, origins, the switch, idempotency ------------------------------------------------------------------

test('an unknown or missing game is refused before anything else (400, no CORS headers, no session)', async () => {
  const fake = createFakePayments();
  const tok = fake.token(KEEPER);
  for (const game of ['orbit-rush', '', null, '__proto__', 'constructor', 'MFT']) {
    const c = await checkout(fake, tok, { item: 'pouch', attempt: newAttempt() }, { game });
    const s = await storeOf(fake, tok, { game });
    const pre = await PAY.handleStore(fnReq('store', { method: 'OPTIONS', game }), TEST_ENV, fake.deps(), PREVIEW_CTX);
    for (const r of [c, s, pre]) {
      assert.equal(r.status, 400, String(game));
      assert.equal(r.headers.get('access-control-allow-origin'), null, String(game));
    }
  }
  assert.equal(fake.sessions.length, 0);
});

test('an origin not on the game\'s allow-list is refused with no CORS headers (preflight too); allowed origins get exactly their own origin back, never *', async () => {
  const fake = createFakePayments();
  const tok = fake.token(KEEPER);
  for (const origin of ['https://evil.example', 'https://monsterfusion.ebontidestudios.com' /* live origin, test mode */,
    'https://deploy-preview-7--monsterfusion-ets.netlify.app.evil.example', 'https://x-deploy-preview-7--monsterfusion-ets.netlify.app',
    'https://deploy-preview-7--other-site.netlify.app', 'null', '', 'http://localhost.evil.example']) {
    for (const method of ['GET', 'POST', 'OPTIONS']) {
      const r = method === 'POST'
        ? await PAY.handleCreateCheckout(fnReq('create-checkout', { method, token: tok, origin, body: { item: 'pouch', attempt: newAttempt() } }), TEST_ENV, fake.deps(), PREVIEW_CTX)
        : await PAY.handleStore(fnReq('store', { method, token: tok, origin }), TEST_ENV, fake.deps(), PREVIEW_CTX);
      assert.equal(r.status, 403, `${origin} ${method}`);
      for (const [k] of r.headers) assert.ok(!k.startsWith('access-control-'), `${origin} ${method}: ${k}`);
    }
  }
  assert.equal(fake.sessions.length, 0);
  for (const origin of [GAME_ORIGIN, 'http://localhost:8000', 'http://127.0.0.1:4173']) {
    const pre = await PAY.handleCreateCheckout(fnReq('create-checkout', { method: 'OPTIONS', origin, headers: { 'access-control-request-method': 'POST', 'access-control-request-headers': 'authorization,content-type' } }), TEST_ENV, fake.deps(), PREVIEW_CTX);
    assert.equal(pre.status, 204, origin);
    assert.equal(pre.headers.get('access-control-allow-origin'), origin);
    assert.match(pre.headers.get('access-control-allow-methods'), /POST/);
    assert.match(pre.headers.get('access-control-allow-headers'), /authorization/);
    assert.match(pre.headers.get('vary'), /Origin/);
    const st = await storeOf(fake, tok, { origin });
    assert.ok(st.status === 200 && st.headers.get('access-control-allow-origin') === origin, origin);
  }
  // The config itself: no wildcard anywhere, every pattern anchored.
  for (const m of ['test', 'live']) for (const g of Object.values(STORE_CONFIG[m].games)) {
    for (const o of g.origins) assert.ok(o !== '*' && /^https?:\/\/[^/*]+$/.test(o), o);
    for (const p of g.originPatterns) assert.ok(p.startsWith('^') && p.endsWith('$') && !p.includes('.*'), p);
  }
});

test('the return address is the caller\'s allow-listed origin, never one the client sends, never production from a preview', async () => {
  const fake = createFakePayments();
  const tok = fake.token(KEEPER);
  await checkout(fake, tok, { item: 'pouch', attempt: newAttempt(), successUrl: 'https://evil.example/', success_url: 'https://evil.example/', returnUrl: 'https://evil.example/', return: 'https://evil.example/' });
  const s = fake.sessions.at(-1);
  assert.equal(s.successUrl, GAME_ORIGIN + '/?checkout=done');
  assert.equal(s.cancelUrl, GAME_ORIGIN + '/?checkout=cancelled');
  await checkout(fake, tok, { item: 'pouch', attempt: newAttempt() }, { origin: 'http://localhost:8000' });
  assert.equal(fake.sessions.at(-1).successUrl, 'http://localhost:8000/?checkout=done');
  for (const x of fake.sessions) assert.ok(!/ebontidestudios\.com|evil/.test(x.successUrl + x.cancelUrl), x.successUrl);
  const s2 = PAY.settingsFrom(TEST_ENV, PREVIEW_CTX);
  assert.equal(PAY.returnUrlFor(s2, 'mft', 'https://evil.example'), null);
  assert.equal(PAY.returnUrlFor(s2, 'mft', 'https://monsterfusion.ebontidestudios.com'), null, 'test mode never returns to the live game');
});

test('the switch: test keys only outside production, live keys only in production; any missing secret or Supabase project = 503 "off"', async () => {
  const fake = createFakePayments();
  const tok = fake.token(KEEPER);
  const LIVE_CFG = { ...STORE_CONFIG, live: { ...STORE_CONFIG.live, supabaseUrl: 'https://live.example.supabase.co', anonKey: 'live-anon' } };
  const cases = [
    ['test key in production', TEST_ENV, PROD_CTX, 'test-on-production'],
    ['test key, no context', TEST_ENV, {}, 'test-on-production'],
    ['test key, production via CONTEXT', { ...TEST_ENV, CONTEXT: 'production' }, null, 'test-on-production'],
    ['live key on a preview', { ...TEST_ENV, STRIPE_SECRET_KEY: 'sk_live_x' }, PREVIEW_CTX, 'live-off-production'],
    ['live restricted key on a branch deploy', { ...TEST_ENV, STRIPE_SECRET_KEY: 'rk_live_x' }, { deploy: { context: 'branch-deploy' } }, 'live-off-production'],
    ['live key in production, live block empty', { ...TEST_ENV, STRIPE_SECRET_KEY: 'sk_live_x' }, PROD_CTX, 'no-supabase-project'],
    ['no Stripe key', { ...TEST_ENV, STRIPE_SECRET_KEY: '' }, PREVIEW_CTX, 'no-stripe-key'],
    ['unknown key', { ...TEST_ENV, STRIPE_SECRET_KEY: 'pk_test_x' }, PREVIEW_CTX, 'unknown-key'],
    ['no webhook secret', { ...TEST_ENV, STRIPE_WEBHOOK_SECRET: '' }, PREVIEW_CTX, 'no-webhook-secret'],
    ['no service key', { ...TEST_ENV, SUPABASE_SERVICE_ROLE_KEY: '' }, PREVIEW_CTX, 'no-service-key'],
    ['nothing set', {}, PROD_CTX, 'no-stripe-key'],
  ];
  for (const [what, env, ctx, why] of cases) {
    assert.equal(PAY.closedReason(PAY.settingsFrom(env, ctx)), why, what);
    const c = await checkout(fake, tok, { item: 'pouch', attempt: newAttempt() }, { env, ctx });
    const s = await resJson(PAY.handleStore(fnReq('store', { token: tok }), env, fake.deps(), ctx));
    const w = await resJson(PAY.handleWebhook(webhookRequest({ id: 'evt_x' }), env, fake.deps(), ctx));
    for (const r of [c, s, w]) assert.ok(r.status === 503 && r.data.error === 'off', `${what}: ${r.status} ${JSON.stringify(r.data)}`);
  }
  assert.equal(fake.sessions.length, 0, 'a session was made while off');
  // Off still answers the game with CORS (so it reads "closed", not "offline").
  const off = await resJson(PAY.handleStore(fnReq('store', { token: tok }), {}, fake.deps(), PROD_CTX));
  assert.equal(off.headers.get('access-control-allow-origin'), GAME_ORIGIN);
  // Open: test key on a preview; live key in production once the live block names a project.
  assert.equal(PAY.closedReason(PAY.settingsFrom(TEST_ENV, PREVIEW_CTX)), null);
  assert.equal(PAY.closedReason(PAY.settingsFrom({ ...TEST_ENV, STRIPE_SECRET_KEY: 'rk_test_x' }, { deploy: { context: 'branch-deploy' } })), null);
  assert.equal(PAY.closedReason(PAY.settingsFrom({ ...TEST_ENV, STRIPE_SECRET_KEY: 'sk_live_x' }, PROD_CTX, LIVE_CFG)), null);
  // In live mode only the live origin is allowed, and a test-mode event is ignored.
  const lf = createFakePayments(); lf.config = LIVE_CFG;
  const ldeps = () => ({ ...lf.deps(), config: LIVE_CFG });
  const LENV = { ...TEST_ENV, STRIPE_SECRET_KEY: 'sk_live_x' };
  const ltok = lf.token(KEEPER);
  const fromPreview = await PAY.handleStore(fnReq('store', { token: ltok }), LENV, ldeps(), PROD_CTX);
  const fromLive = await PAY.handleStore(fnReq('store', { token: ltok, origin: 'https://monsterfusion.ebontidestudios.com' }), LENV, ldeps(), PROD_CTX);
  assert.equal(fromPreview.status, 403, 'a preview origin in live mode');
  assert.equal(fromLive.status, 200, 'the live origin in live mode');
  const lr = await PAY.handleCreateCheckout(fnReq('create-checkout', { method: 'POST', token: ltok, origin: 'https://monsterfusion.ebontidestudios.com', body: { item: 'pouch', attempt: newAttempt() } }), LENV, ldeps(), PROD_CTX);
  assert.equal(lr.status, 200);
  assert.equal(lf.sessions.at(-1).successUrl, 'https://monsterfusion.ebontidestudios.com/?checkout=done');
  const tev = lf.completedEvent(lf.sessions.at(-1).id); // livemode false
  const ign = await resJson(PAY.handleWebhook(webhookRequest(tev, { tSec: Math.floor(Date.now() / 1000) }), LENV, ldeps(), PROD_CTX));
  assert.ok(ign.data.ignored === 'livemode' && lf.grants.size === 0, 'a test event in live mode');
  // The shipped live block is empty: production stays off.
  assert.ok(!STORE_CONFIG.live.supabaseUrl && !STORE_CONFIG.live.anonKey);
});

test('idempotency: every Checkout Session is created with an Idempotency-Key that is stable per attempt; a retried request opens no second session', async () => {
  const fake = createFakePayments();
  fake.clock = new Date('2026-12-21T01:00:10Z');
  const tok = fake.token(KEEPER);
  const attempt = newAttempt();
  const r1 = await checkout(fake, tok, { item: 'pouch', attempt });
  fake.clock = new Date('2026-12-21T01:00:40Z'); // the retry, 30 s later (same minute)
  const r2 = await checkout(fake, tok, { item: 'pouch', attempt });
  assert.ok(r1.status === 200 && r2.status === 200 && r1.data.url === r2.data.url, JSON.stringify([r1.data, r2.data]));
  assert.equal(fake.sessions.length, 1, 'a retry opened a second session');
  assert.equal(fake.purchases.size, 1, 'a retry wrote a second purchase');
  assert.equal(fake.stripeCalls, 2);
  // A retry in a later minute: Stripe answers an error (different parameters), still no second session.
  fake.clock = new Date('2026-12-21T01:03:00Z');
  const r3 = await checkout(fake, tok, { item: 'pouch', attempt });
  assert.ok(r3.status === 502 && fake.sessions.length === 1, JSON.stringify(r3.data));
  // The key: same inputs, same key; any change, another key. A new attempt opens a new session.
  const k = PAY.idempotencyKey(KEEPER, 'mft', 'pouch', attempt);
  assert.equal(k, PAY.idempotencyKey(KEEPER, 'mft', 'pouch', attempt));
  for (const other of [PAY.idempotencyKey(OTHER, 'mft', 'pouch', attempt), PAY.idempotencyKey(KEEPER, 'mft', 'satchel', attempt), PAY.idempotencyKey(KEEPER, 'mft', 'pouch', attempt + 'x')]) assert.notEqual(k, other);
  await checkout(fake, tok, { item: 'pouch', attempt: newAttempt() });
  assert.equal(fake.sessions.length, 2);
  // No attempt id (or a bad one): refused before Stripe.
  for (const bad of [undefined, '', 'short', 'x'.repeat(65), 'has spaces in it ok', 7]) {
    const r = await checkout(fake, tok, { item: 'pouch', attempt: bad });
    assert.ok(r.status === 400 && r.data.error === 'attempt', String(bad));
  }
  assert.equal(fake.sessions.length, 2);
});

test('live_deps sends the Idempotency-Key, cards only, the game in metadata and the catalogue price (fetch stubbed, no network)', async () => {
  const sent = [];
  const deps = liveDeps(TEST_ENV, STORE_CONFIG, async (url, init) => { sent.push({ url, init }); return { ok: true, status: 200, data: { id: 'cs_test_x', url: 'https://checkout.stripe.com/x' } }; });
  const item = ITEMS.find(i => i.id === 'satchel');
  const r = await deps.stripe.createSession({ item, game: 'mft', userId: KEEPER, email: null, successUrl: 'https://a.test/?checkout=done', cancelUrl: 'https://a.test/?checkout=cancelled', expiresAtSec: 1, idempotencyKey: 'ets-co-abc' });
  assert.equal(r.id, 'cs_test_x');
  assert.equal(sent[0].url, 'https://api.stripe.com/v1/checkout/sessions');
  assert.equal(sent[0].init.headers['Idempotency-Key'], 'ets-co-abc');
  const f = new URLSearchParams(sent[0].init.body);
  assert.equal(f.get('payment_method_types[0]'), 'card');
  assert.equal(f.get('line_items[0][price_data][unit_amount]'), String(item.cents));
  assert.equal(f.get('line_items[0][price_data][currency]'), 'aud');
  assert.equal(f.get('metadata[game]'), 'mft');
  assert.equal([...f.keys()].filter(k => k.startsWith('payment_method_types')).length, 1);
  assert.equal(sessionForm({ item, game: 'mft', userId: KEEPER, successUrl: 'a', cancelUrl: 'b', expiresAtSec: 1 }).get('payment_method_types[0]'), 'card');
  // The Supabase project comes from the config block the key picks.
  const auth = [];
  const d2 = liveDeps(TEST_ENV, STORE_CONFIG, async (url, init) => { auth.push({ url, init }); return { ok: true, status: 200, data: [] }; });
  await d2.auth.userFor('tok');
  await d2.store.unclaimedGrants(KEEPER, 'mft');
  assert.ok(auth[0].url.startsWith(STORE_CONFIG.test.supabaseUrl + '/auth/v1/user') && auth[0].init.headers.apikey === STORE_CONFIG.test.anonKey);
  assert.match(auth[1].url, /grants\?user_id=eq\.[^&]+&game=eq\.mft&/);
});

test('cross-game isolation: another game\'s grants are never listed or claimable from this game; once-only and entitlements are per game; the cap and a dispute are per account', async () => {
  const fake = createFakePayments(); fake.sellHeld = true;
  fake.clock = new Date('2026-12-14T02:00:00Z');
  const tok = fake.token(KEEPER);
  // Another game's paid purchases and grants on the same account (as the database would hold them).
  const other = (sid, item, cents, extra = {}) => {
    fake.purchases.set(sid, { session_id: sid, user_id: KEEPER, game: 'orbit-rush', item, cents, currency: 'aud', status: 'paid', payment_intent: 'pi_' + sid, event_id: null, created_at: fake.now().toISOString(), expires_at: fake.now().toISOString(), paid_at: fake.now().toISOString(), ...extra });
    fake.grants.set(sid, { id: '11111111-1111-4111-8111-' + sid.slice(-12).padStart(12, '0'), session_id: sid, user_id: KEEPER, game: 'orbit-rush', item, contents: { essence: 5000 }, status: 'granted', claim_id: null, claimed_at: null });
  };
  other('cs_test_or000000000001', 'starter', 9000); // same item id as MFT's once-only starter
  const orGrant = fake.grants.get('cs_test_or000000000001').id;
  let st = await storeOf(fake, tok);
  assert.equal(st.data.grants.length, 0, 'another game\'s grant listed');
  assert.ok(!st.data.entitlements.founderBanner, 'another game\'s purchase gave an MFT entitlement');
  assert.equal(st.data.items.find(i => i.id === 'starter').owned, false, 'once-only is per game');
  const c = await claim(fake, tok, 'claim-eeeeeeeeeeeeeeee', [orGrant]);
  assert.equal(c.data.grants.length, 0, 'claimed another game\'s grant');
  assert.equal(fake.grants.get('cs_test_or000000000001').claim_id, null);
  // The cap is per account: A$90 spent in the other game leaves A$10 here.
  assert.equal(st.data.spentCents, 9000);
  const over = await checkout(fake, tok, { item: 'chest', attempt: newAttempt() });
  assert.ok(over.status === 403 && over.data.error === 'cap', JSON.stringify(over.data));
  // MFT's own grant claims fine, and only under MFT; the same claim id from another game id is refused at the door.
  const sid = await payOpen(fake, tok, 'pouch');
  await hook(fake, fake.completedEvent(sid));
  st = await storeOf(fake, tok);
  assert.equal(st.data.grants.length, 1);
  const mine = st.data.grants[0].id;
  assert.equal((await claim(fake, tok, 'claim-ffffffffffffffff', [mine], { game: 'orbit-rush' })).status, 400, 'an unregistered game id');
  assert.equal((await claim(fake, tok, 'claim-ffffffffffffffff', [mine, orGrant])).data.grants.length, 1);
  assert.equal(fake.grants.get('cs_test_or000000000001').claim_id, null, 'a mixed claim touched another game');
  // A dispute in another game pauses the account here too.
  fake.purchases.get('cs_test_or000000000001').status = 'disputed';
  const blocked = await checkout(fake, tok, { item: 'pouch', attempt: newAttempt() });
  assert.ok(blocked.status === 403 && blocked.data.error === 'disputed');
});

// --- The repo: secrets, migrations, docs ------------------------------------------------------------------------------

test('no secret in the repo: functions read process.env; no Stripe secret, webhook secret or service-role key anywhere', () => {
  const files = [];
  const walk = d => { for (const e of fs.readdirSync(root + d, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = d + e.name;
    if (e.isDirectory()) walk(p + '/'); else if (/\.(mjs|js|json|toml|md|sql|html)$/.test(e.name)) files.push(p);
  } };
  walk('');
  for (const f of files) {
    const src = fs.readFileSync(root + f, 'utf8');
    assert.ok(!/(sk|rk)_(test|live)_[A-Za-z0-9]{12,}|whsec_[A-Za-z0-9]{12,}|sb_secret_[A-Za-z0-9]{8,}/.test(src), `${f}: a secret`);
    for (const m of src.matchAll(/eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]+/g)) {
      const claims = JSON.parse(Buffer.from(m[1], 'base64url').toString());
      assert.equal(claims.role, 'anon', `${f}: a JWT that isn't the public anon key`);
    }
  }
  for (const n of ['store', 'create-checkout', 'stripe-webhook']) {
    assert.match(fs.readFileSync(root + `netlify/functions/${n}.mjs`, 'utf8'), /process\.env/);
  }
});

test('migrations: the two MFT files are copied unchanged, the third adds game to all three tables, (user_id, game) keys cloud saves, and keeps RLS closed', () => {
  const dir = root + 'supabase/migrations/';
  const files = fs.readdirSync(dir).sort();
  assert.deepEqual(files, ['20261211000000_cloud_saves.sql', '20261213000000_payments.sql', '20261221000000_studio_store.sql']);
  const m3 = fs.readFileSync(dir + files[2], 'utf8');
  for (const t of ['purchases', 'grants', 'cloud_saves']) assert.match(m3, new RegExp(`alter table public\\.${t}[\\s\\S]*?add column if not exists game text`), t);
  assert.match(m3, /primary key \(user_id, game\)/);
  assert.match(m3, /add constraint cloud_saves_game_id check \(game in \('mft'\)\)/, 'cloud saves accept known games only (review M1)');
  assert.match(m3, /revoke all on public\.purchases, public\.grants, public\.stripe_events from anon, authenticated/);
  assert.match(m3, /grant select, insert, update on public\.cloud_saves to authenticated/);
  assert.match(m3, /has_table_privilege/); // the security check query
  assert.ok(!/disable row level security|grant [^;]*(purchases|grants|stripe_events)[^;]* to (anon|authenticated)/i.test(m3));
});

test('review L1: the source folders are hidden from the public site; the functions path and the existing rules are untouched', () => {
  const lines = fs.readFileSync(root + '_redirects', 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  const rules = lines.map(l => l.split(/\s+/));
  for (const dir of ['netlify', 'supabase', 'tests', 'docs', '_briefs']) {
    assert.ok(rules.some(([from, to, code]) => from === `/${dir}/*` && to === '/404.html' && code === '404!'), dir);
  }
  assert.ok(!rules.some(([from]) => from.startsWith('/.netlify')), 'a rule touches /.netlify/');
  for (const from of ['/games/*', '/play/orbit-rush', '/tt']) assert.ok(rules.some(r => r[0] === from), from);
});
