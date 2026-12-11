# ets-site 001: Monster Fusion Tycoon privacy page, address and tracker bot filter

**Status:** done (11 Dec 2026, report `_briefs/001-report.md`; branch pushed, no PR, 0 production deploys)
**Written:** 2026-12-11 by Claude (chat). Scheduled cloud run.
**Eugene, 11 Dec:** plan report 100 E10 yes: one ets-site brief for the privacy page and the tracker fix together (one deploy). Accounts (Supabase), payments (Stripe) and the H5 Games Ads application all need the privacy page.

## Do
1. **`privacy/monster-fusion-tycoon.html`**, styled like `privacy/orbit-rush.html`, in all five site languages through `assets/i18n.js`. Covers what the game actually does today and what is built but switched off: saves kept in the browser; optional account (email magic link, Supabase) and cloud save; payments through Stripe's hosted checkout (no card details reach Ebon Tide Studios); anonymous visit counting on the studio site (`assets/track.js`, opt-out with `?notrack=1`); ads (rewarded, plus capped interstitials, through Google, with consent) marked "when ads are switched on". Data controller: Salt and Wool Pty Ltd, trading as Ebon Tide Studios; contact hello@ebontidestudios.com. Australian Privacy Principles; how to ask for data deletion. Mark the page "Last updated" with the date. No legal claims beyond what the code does; list open points for Eugene's accountant or lawyer under Needs Eugene.
2. Link it from the MFT game page, the footer and `privacy/index.html`.
3. **Studio address:** the site's own links and README use `https://ebontidestudios.com` (the domain is live on this Netlify site); the MFT Play link points to `https://monsterfusion.ebontidestudios.com` **only behind a constant** `MFT_URL` in `assets/games.js`, left on the current game address until Eugene says the move is live.
4. **Tracker bot filter** (`netlify/functions/shared.mjs`, `hit.mjs`): drop hits from Meta's link checker range `2a03:2880::/32` and user agents containing `facebookcatalog`, `meta-externalagent` or `meta-externalfetcher` (9-10 Dec traffic was this, not visitors); add a unit test or a small script that checks the filter on sample IPs and user agents.
5. Check every page in a browser at 390 px for overflow and console errors; screenshot the new privacy page in English and one other language.

## Done when
The pages render with no console errors; the filter test passes; README updated (privacy page, `MFT_URL`).

## Out of scope
The game repo; deploying; Netlify settings; DNS.

## Rules and housekeeping
About 90 minutes; two strikes and stop; no other sessions, agents, scheduled tasks or briefs; commit and push branch `claude/privacy-and-tracker` only (never `main`: a push to `main` publishes the site); write a short report as `_briefs/001-report.md` (Done, Blocked, Needs Eugene, Production deploys: 0); mark this brief done.
