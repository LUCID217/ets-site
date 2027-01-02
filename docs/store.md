# The studio store

One store for every Ebon Tide Studios game: Stripe Checkout (hosted page), three Netlify Functions on this site and
one Supabase project for sign-in, cloud saves and the purchase record. Set up once; each new game plugs in.

| Piece | Where |
|---|---|
| Functions `store`, `create-checkout`, `stripe-webhook` | `netlify/functions/` → logic in `netlify/store/core.mjs` |
| Supabase and Stripe calls | `netlify/store/live_deps.mjs` |
| Non-secret settings (`test` and `live` blocks: Supabase URL, public anon key, per-game origins) | `netlify/store/config.mjs` |
| Games and shared limits (A$100 a month per account, all games) | `netlify/store/catalogues.mjs` |
| One catalogue per game (prices in AUD cents, contents) | `netlify/store/games/<game>.mjs` |
| Tables | `supabase/migrations/` (run in date order) |
| Tests | `tests/store.test.mjs` (`node --test tests/*.test.mjs`) |

## Switching it on
Three Netlify environment variables, nothing else: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
`SUPABASE_SERVICE_ROLE_KEY`. The key's prefix is the mode: `sk_test_`/`rk_test_` reads the `test` block and runs only
outside the production deploy context (deploy previews, branch deploys); `sk_live_`/`rk_live_` reads `live` and runs
only in production. A missing secret, a missing Supabase project in the block, or a mode in the wrong context: every
function answers `503 {"error":"off"}`. Webhook endpoint: `<site>/.netlify/functions/stripe-webhook`.

## Plugging in a game
1. **Catalogue:** copy `netlify/store/games/mft.mjs` to `games/<id>.mjs` (ids `[a-z0-9-]`), one entry per item:
   `id`, `name`, `cents`, `contents` (what the game adds), optional `once`, `entitlement`, `onSale: false`. Add the
   game to `GAMES` in `catalogues.mjs`. Prices live only here; the game never sends one.
2. **Allow-list:** in `config.mjs`, under `test.games.<id>` the game's deploy-preview pattern and localhost, under
   `live.games.<id>` its live origin. Exact origins or anchored patterns only; never `*`. After Checkout the player
   returns to the calling origin + `returnPath` (default `/`), so the list is also the list of return addresses.
3. **Client calls** (base = `https://ebontidestudios.com` on the live game, this site's deploy preview while testing;
   every call carries `?game=<id>`, the player's Supabase access token as `Authorization: Bearer`, and
   `credentials: 'omit'`):
   - `GET /.netlify/functions/store?game=<id>` → `{ items, spentCents, capCents, entitlements, blocked, grants, claimed }`
   - `POST /.netlify/functions/store?game=<id>` `{ claim, grants: [ids] }` → `{ grants }` (retry a lost answer with the same `claim`)
   - `POST /.netlify/functions/create-checkout?game=<id>` `{ item, attempt }` → `{ url }`; go to `url`. `attempt` is a
     random id per purchase attempt; a retry sends the same one (Stripe Idempotency-Key: never a second session).
   - The game adds each grant once and records its id in its own save (MFT: `grantsApplied`); `?checkout=done` on
     return is only a cue to ask `store` again.
   - Cloud saves: the game talks to Supabase directly with the public anon key; each row carries `game` and the key is
     `(user_id, game)`.
   - Portal builds (CrazyGames, itch.io) must switch accounts and the store off.
4. **Cloud saves:** a new migration that re-adds `cloud_saves_game_id` with the new id in its `game in (...)` list
   (players write those rows directly, so only known games are accepted).
5. **Supabase sign-in:** add the game's addresses to Authentication → URL Configuration → Redirect URLs.
6. Tests: add the game to the isolation test in `tests/store.test.mjs`.

## Before live money (not built yet)
- Rate limiting on the three functions (per user; Netlify function calls cost credits from the shared pool).
- Seller name and ABN, terms, refund policy and a privacy note (email goes to Supabase and Stripe) in each store screen.
  Prices show as A$ only; no "GST included" (the company is not registered for GST).
- Handle `charge.dispute.closed` won in our favour (today a dispute pauses the account until fixed by hand).
- An alert (or daily query) on `mismatch` and `duplicate` purchases: money taken with no grant.
- A live Supabase project: fill `live.supabaseUrl` and `live.anonKey` in `config.mjs`, run the migrations, set its
  redirect URLs.
- Pin the Stripe API version (`Stripe-Version` header) once the test run has shown the real event shapes.
- A restricted live key (`rk_live_…`, Checkout Sessions: Write only) instead of the full secret key.
