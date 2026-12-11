# Report: ets-site 001, Monster Fusion Tycoon privacy page, address and tracker bot filter

**Run:** 11 Dec 2026, scheduled cloud run, about 15 minutes. Branch `claude/privacy-and-tracker`, pushed. No PR.
**Production deploys: 0.** Nothing was merged or deployed, and Netlify and DNS were not touched.

## Done
1. **`privacy/monster-fusion-tycoon.html`** uses the plain Orbit Rush policy style and is in all five languages (the `mft.pv.*` lines in `assets/i18n.js`). A small picker switches language, and `?lang=` works. The English text is also in the HTML so the page reads without JavaScript. `tests/privacy-page.test.mjs` checks that the English matches i18n.js, that every line has five languages and that every translation keeps the English links. The script is a separate file, `assets/policy.js`, with no inline script, so it still works under the CSP on the unmerged `claude/security-hardening` branch.
   - The page matches what the game code does today (game repo `main`, read only). The game saves only in the browser (save, backups and a random `deviceId` that nothing sends), export and share stay on the device, and **the game makes no network calls**. The page also covers Netlify hosting and the studio site's anonymous counting, with the `?notrack=1` opt-out.
   - **Accounts (Supabase magic link and cloud save), purchases (Stripe hosted checkout, where card details never reach us) and ads (Google rewarded ads plus capped interstitials, with consent)** are each marked "not in the game yet" or "when ads are switched on". None of them is in the game's code yet; they exist only as plans and briefs 094-097. The page promises an update before any of them is switched on.
   - The page also covers: the data controller, Salt and Wool Pty Ltd trading as Ebon Tide Studios; hello@ebontidestudios.com; the Australian Privacy Principles; how to ask for access, correction or deletion (reply within 30 days); the OAIC; children under 13; no selling; overseas providers (including the US). It is dated "Last updated: 11 December 2026".
2. **Links** to the page are in every site footer (home, world, game pages, website policy, thanks, 404), in the website policy's app list and on the MFT game page, under its Play button. That last link comes from a new optional `privacy` field in `assets/games.js`. The `/links/` page keeps its single Privacy link.
3. **Studio address:** the README and the site's own absolute links (the `og:image` tags) now use `https://ebontidestudios.com`. The MFT Play link now goes through **`MFT_URL`** at the top of `assets/games.js`, which is still set to `https://monster-fusion-0125bf.netlify.app/`. Switching to `https://monsterfusion.ebontidestudios.com/` means changing that one line.
4. **Tracker bot filter:** `/api/hit` now drops the user agents `facebookcatalog`, `meta-externalagent` and `meta-externalfetcher` (added to `BOT`) and anything from Meta's IPv6 block `2a03:2880::/32`. It reads `context.ip`, or `x-nf-client-connection-ip` as a fallback, compares it and never stores it. `tests/bot-filter.test.mjs` covers Meta addresses in several written forms, the neighbouring blocks and malformed addresses. It also checks that people using the Instagram and Facebook in-app browsers are still counted.
5. **Browser check at 390 px**, Chromium, `/api/*` stubbed: every page (home, world, links, both existing policies, the new policy in all five languages, all three game pages, thanks, 404, stats) has **no horizontal overflow**, and every page except one has **no console errors**. The exception is `/games/orbit-rush/`, which is old and explained below. Switching language with the picker works. Screenshots: `_briefs/001-shots/mft-privacy-en.webp`, `mft-privacy-es.webp`, and the MFT game page in Indonesian, `mft-game-id.webp`.
6. README now covers the privacy page, `MFT_URL`, the `privacy` field, the robot filter and the tests. Run the tests with `node --test tests/*.test.mjs`: **9/9 pass**, with no packages needed.

## Blocked
Nothing.

## Not fixed (old problem, outside this brief)
- `/games/orbit-rush/` asks for `media/orbit-rush.mp4`, which isn't in the repo, so the live page logs a 404 to the console. The fix is to add the clip or drop `clip:` from the Orbit Rush entry.

## Needs Eugene (yes/no where possible)
- **E1 (lawyer):** the page says MFT is "not directed at children under 13", the same wording as Orbit Rush. Is that right for a cute monster game? If children are part of the audience, the children's-privacy and Google Families ad rules change things, especially for ads. Keep the wording: yes/no?
- **E2 (lawyer):** the page says we follow the Australian Privacy Principles and points people to the OAIC. If Salt and Wool falls under the small business exemption, that is a voluntary commitment. Keep it: yes/no?
- **E3 (accountant):** for purchase records, the page says only "where the law requires us to" keep them, with no period given. Do you want the period stated, for example 5 years for tax: yes/no?
- **E4:** the contact block has the email and company name only, with no ABN or postal address. Add them: yes/no (and the details)?
- **E5:** the website policy (`privacy/index.html`) and `privacy/orbit-rush.html` still show `[ETS HOLDINGS PTY LTD]`, `[ABN]` and `[DATE]` placeholders. Change them to Salt and Wool Pty Ltd in a follow-up: yes/no?
- **E6:** is hello@ebontidestudios.com set up and receiving mail? This run couldn't check.
- **E7:** the game itself doesn't link to this page yet. That change is in the game repo, outside this brief. Add a Settings → Privacy link in the next MFT build brief: yes/no?
- **E8:** only Meta's IPv6 block is filtered, as the brief asked. Meta also checks links from IPv4 ranges. Add those if they show up in /stats: yes/no?
- **Note:** I wrote the translations myself, and no native speaker has checked them. Each translated version says the English one applies. Also, `/api/hit`'s CORS list allows only `ets-*.netlify.app`. That doesn't matter today because MFT reports nothing, but it would need its domain added if MFT ever sends counts.

## Playbook
- A policy page that third parties check (Google, Stripe, Supabase) should carry its English text in the HTML so it reads without JavaScript. A small test that compares it with the translation file stops the two drifting apart. The cost is one test file.
