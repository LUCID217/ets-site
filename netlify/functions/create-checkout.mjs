// Netlify Function `create-checkout`: the studio store (docs/store.md). The logic is in ../store/core.mjs (handleCreateCheckout).
// Secrets come from Netlify environment variables only (STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET,
// SUPABASE_SERVICE_ROLE_KEY); everything else from ../store/config.mjs. Answers 503 "off" until all three are set and
// the key's mode matches the deploy context (test: previews; live: production).
import { handleCreateCheckout } from '../store/core.mjs';
import { liveDeps } from '../store/live_deps.mjs';

export default async (req, context) => handleCreateCheckout(req, process.env, liveDeps(process.env), context);
