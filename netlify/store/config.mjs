// ============================================================================
// netlify/store/config.mjs — the studio store's settings that are NOT secret (docs/store.md).
//
// The three secrets live only in Netlify environment variables: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET,
// SUPABASE_SERVICE_ROLE_KEY. The Stripe key picks the block below: an sk_test_/rk_test_ key reads `test`, an
// sk_live_/rk_live_ key reads `live`. Test mode runs only outside Netlify's production context, live mode only inside
// it (netlify/store/core.mjs, closedReason).
//
// Per block: the Supabase project (URL and the PUBLIC anon key: both are safe in a page) and, per game, the origins
// allowed to call the store (CORS) and to be sent back to after Stripe Checkout. Exact origins in `origins`, regular
// expressions (whole origin, anchored) in `originPatterns`. No wildcard origin, ever.
//
// `live` has no Supabase project yet, so production answers 503 "off" whatever keys are set. Its allow-list already
// names the live game address so switching live on is only filling the two Supabase values (docs/store.md).
// ============================================================================

export const STORE_CONFIG = Object.freeze({
  test: {
    supabaseUrl: 'https://dyfybxlumnlcqupbbwqv.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR5ZnlieGx1bW5sY3F1cGJid3F2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3ODIyOTIsImV4cCI6MjExMzM1ODI5Mn0.r6FZERzXlypF3z1T1lAZttbNWFUqGkZhMvvP1J2kA04',
    games: {
      mft: {
        origins: [],
        originPatterns: [
          '^https://deploy-preview-\\d+--monsterfusion-ets\\.netlify\\.app$', // the game's deploy previews
          '^http://(localhost|127\\.0\\.0\\.1)(:\\d{2,5})?$',                   // local tests
        ],
      },
    },
  },
  live: {
    supabaseUrl: '',
    anonKey: '',
    games: {
      mft: { origins: ['https://monsterfusion.ebontidestudios.com'], originPatterns: [] },
    },
  },
});
