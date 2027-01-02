# Ebon Tide Studios website

The studio brand on the page is **Ebon Tide Studios**; the web address is `https://ebontidestudios.com` (the same Netlify site also still answers at `ets-games.netlify.app`). Use the studio address in the site's own links.

A plain static site with no build step. Pushing to `main` publishes it (see Deploys below).

Live: https://ebontidestudios.com. Every game is a folder here, `play/<id>/`. **How work gets in and goes live: [WEEKLY.md](WEEKLY.md).**

## Languages

The site speaks English, Spanish, Portuguese (Brazil), Indonesian and Filipino.

- **Picking the language:** a `?lang=` in the link wins first. Next comes the visitor's earlier choice, then their phone or browser language, and English last.
- **Switcher:** the globe button in the header. The choice is saved in the browser under `ets.lang`.
- **Codes:** `en`, `es`, `pt-BR`, `id`, `fil`. The games use the same codes.
- **Passing it to games:** every Play button adds `?lang=<code>` to the game's link, so the game opens in the same language.
- **Missing text:** if a translation is missing, the English text shows instead, so nothing is ever blank.

| File | What's in it |
|---|---|
| `assets/i18n.js` | Every word of the site's buttons, menus, forms and pages, in all 5 languages. Also the language detection. |
| `assets/games.js` | The game list: each game's name, descriptions, how-to-play, art and play link, per language. |
| `assets/site.css` | Two layers: the studio look (deep blue and brass, Cormorant Garamond display type with Manrope, lots of empty space, almost no motion), and each game's own look (`.gtheme`, coloured by the game's `theme`), which only the game pages wear. |
| `assets/img/tide/` | The Ebon Tide stills (medallion, crest, seal and coin, skull and anchor, sailor's log, sextant, mast, distant ship). Each comes as `<name>-960.webp` and `<name>-lg.webp`. The `assets/img/world/` folder holds the Solar Surfer cover. |
| `assets/site.js` | Words, language switch and crew box for the simpler pages (world, privacy, links, thanks, 404). You shouldn't need to touch it. |
| `assets/img/logo-*.webp`, `emblem-*.webp` | The studio mark (skull-kraken), cropped from Eugene's artwork. Also `favicon-64.png` and `apple-touch-icon.png`. |

## Pages

- **Home (`/`)** opens on a featured game, with links to play or open its booklet. The shelf leads to each game page. Keep the ship painting and `#wind` in the same 3:2 frame in the universe section.
- **Game pages (`/games/<id>/`)** use `games/game.html`, `assets/game.css` and `assets/game.js`. The illustrated manual pairs the four translated control tips in `games.js` with `<id>.book` and `<id>.0` through `<id>.3` in `i18n.js`. The illustration numbers in `game.js` refer to the poster (0) and four screenshots (1–4). Games without a booklet retain the plain controls section.
- **World (`/world/`)** introduces D Group comics at `#d-group` and the novels at `#novels`. The gallery still uses `figure.plate` and translated captions in `assets/i18n.js`.

## Add a new game

You only need to change `assets/games.js`. The home page card, the signup checkbox and the game's own page at `/games/<id>/` all appear automatically, in every language.

1. Put a 16:10 cover image in `assets/img/covers/<id>.webp`. If the game is live, also add its clip and stills (see Gameplay clips).
2. Copy an existing entry in `assets/games.js` and change it:
   - `id`: the address, lowercase with dashes, e.g. `solar-surfer`
   - `status`: `'future'` for a planned project, `'soon'` while in development, `'live'` once people can play it. Live games get a Play button. A game with no `cover` gets a plain dark card with its name.
   - `playUrl`: where Play goes, e.g. `/play/solar-surfer/`
   - `privacy` (optional): the game's own privacy page, linked under its Play button on `/games/<id>/`
   - `theme`: the game's own colours and display font for its page at `/games/<id>/` (the home page shows every game in the studio style), e.g. `bg`, `a1`/`a2` (button colours), `hot` (badge colour). The studio look stays around it.
   - `logo` (optional): the game's own lettering, shown wherever its name is a headline: `assets/img/logos/<id>-stacked.webp` (game page) and `<id>-line.webp` (cards, `/links/`), with each file's `[width, height]`. The plain name stays on the page as text. Without it, the name shows in the studio font.
   - `theme.sky`: four colours for the soft light behind the game's page. It is drawn, never a stretched, blurred picture: those show blocks on a wide monitor.
   - `cover`, `video`, `poster`, `shots`: image and video paths. Leave out any you don't have yet.
   - `text.en`: the English `name`, `genre`, `hook`, `short`, `tagline` and `how`
3. Fill in `text.es`, `text['pt-BR']`, `text.id` and `text.fil` with the same fields. You only need fields that differ, because the name usually stays the same. Easiest is to ask Claude to "translate the new game entry in games.js".
4. Push to `main`.

To move a game from "coming soon" to playable, change its `status` to `'live'` and add its `playUrl`.

## Stop the Spuds

- The game is `play/stop-the-spuds/`, copied unchanged from its own repo: `BROTLI=1 bash tools/build_web.sh builds/web`. `GAME_COMMIT` says which commit. The `.br` files beside the engine and first pack must come with it.
- **Swap the build:** delete `play/stop-the-spuds/`, copy the new `builds/web/` in its place, write the commit into `GAME_COMMIT`, run the tests. Nothing else names the build.
- `spuds.html` is `go.html`, and `games/stop-the-spuds/index.html` is `games/game.html`, with the game's own share picture and words. Change the originals and these together (`tests/stop-the-spuds.test.mjs` checks).

## Add a new language

1. Add it to `LANGS` at the top of `assets/i18n.js`, and teach `norm()` its browser codes.
2. Add one more item to the end of every line in `assets/i18n.js`. If you skip a line, it shows in English.
3. Add a `text.<code>` block to each game in `assets/games.js`.

## Add words to a page

In the HTML, mark the element with `data-i18n="some.key"`. Use `data-i18n-ph` for placeholder text, or `data-i18n-html` if the text contains a link. Then add `'some.key': [English, Spanish, Portuguese, Indonesian, Filipino]` to `assets/i18n.js`.

## Other bits

- **Email list ("Join the crew"):** a small email box at the top of every page footer and on `/links/`, plus an optional invite inside the Orbit Rush web game after a new best or a LEGENDARY run. All of them send to one Netlify form, `newsletter` (registered by a hidden form in `index.html`), with these fields: `email`, `source` (`site`, `links` or `game`), `game`, `lang`, `country` (from `/api/geo`) and `ref`. Honeypot field: `bot-field`. Find the list under Netlify → Forms → newsletter. The box is built by `assets/site.js`, and its words are the `crew.*` lines in `assets/i18n.js`.
- **Forms:** "Notify me" and "Contact" use Netlify Forms. Form detection must be on under Project configuration → Forms. Each submission records the visitor's language in a `lang` field, so you know which language to reply in.
- **Game pages:** all game pages are one file, `games/game.html`. The rule in `_redirects` sends every `/games/<id>/` address to it.
- **Pictures and clips, the look (29 Dec 2026):** bright and luminous like the marketing clips, one clear hero, no score panels, nothing under the lettering, characters facing in. Covers may be staged with the game's own art. The Screenshots row must be the real game (or, for Monster Fusion Tycoon, its real creatures). Every picture has alt text in five languages in `ETS_ALTS` at the end of `assets/games.js`: change it with the picture.
- **Share pictures:** `node tools/share-pages.mjs` makes `share/<id>.html` (the short addresses) and `games/<id>/index.html` from `go.html` and `games/game.html`, each with its own picture `assets/img/og-<id>.jpg` (1200×630). Run it after changing either original.
- **Gameplay clips:** 16:9, muted, H.264, three files: `media/games/<id>.mp4` (1280×720, about 3 MB, for phones and tablets), `<id>-hd.mp4` (2560×1440 where the original allows, 1920×1080 otherwise, under about 14 MB) and `<id>-hd-av1.mp4` (the same size in 10-bit AV1, under about 17 MB, no blocks in dark colours). Every window wider than 900 px gets a big one: AV1 where the browser plays it smoothly, H.264 otherwise. Never enlarge a small file and call it big: go back to the original clip or film the game again. Orbit Rush and Solar Surfer are the real game, panels hidden. Monster Fusion Tycoon's is its preview film: the game's own monsters staged around a real Ring fight.
- **Stills:** `assets/img/shots/<id>-1..5` (1 is the video's poster), each in three sizes: `-640.webp`, `.webp` (1280×720) and `-hd.webp` (up to 2560×1440). List the `-hd` widths in the game's `hd` line; the browser picks the size it needs. Monster Fusion Tycoon's four are hero pictures: its mythic creatures and island backdrops from the game's own art, cut larger than the game shows them.
- **Game music:** `media/music/<id>.m4a`, one per game (`music` in `assets/games.js`), played by `assets/music.js` behind the sound button on that game's page. To swap a track, replace the file. Keep it quiet in the file itself, because iPhones ignore volume set by a page: about -25 LUFS, a 2.5 s fade in, a 3 s fade out, AAC at 96 kbps. Monster Fusion Tycoon plays the game's theme, Solar Surfer Captain Kane's track (The Ride), Orbit Rush its own music at a full combo, Stop the Spuds Who Approved This Road?, Ebon Dawn its own theme, written out from the game's score
- **Monster Fusion Tycoon privacy policy:** `privacy/monster-fusion-tycoon.html`, in all five languages (the `mft.pv.*` lines in `assets/i18n.js`, filled in by `assets/policy.js`). The page also carries its English text in the HTML so it reads without JavaScript: change both together (`tests/privacy-page.test.mjs` checks they match). It describes what the game does today and marks accounts (Supabase), purchases (Stripe) and ads (Google) as not in the game yet. Re-check it against the game's code, and move its date, before any of those is switched on. Linked from every footer, `privacy/index.html` and the game's page.
- **Monster Fusion Tycoon's Play address:** `/play/monster-fusion-tycoon/`. Its address from 12 to 30 Dec 2026, `monsterfusion.ebontidestudios.com`, forwards there with the player's save.
- **How we use AI:** `ai/index.html` at `/ai/`, linked beside Privacy in every footer. It speaks for Eugene, so its words change only with his yes. It's in all five languages (the `ai.*` lines in `assets/i18n.js`), and its English is in the HTML too: change both together, and the four translations with them (`tests/ai-page.test.mjs` checks the English matches and that dates, numbers and names are the same in every language). The footer label is `footer.ai`. Every line has to stay true: when a game's art, music or code starts being made another way, or a new game goes live, update it.
- **App privacy policy:** `privacy/orbit-rush.html` is the Orbit Rush app policy for Google Play. It's still English only, and its `[PLACEHOLDERS]` need the company details once ETS Holdings is registered. The website policy is `privacy/index.html`, and it is translated.

## Deploys

Merging to `main` puts the site and every game live on Netlify (project ets-games). It is done once a week, from the branch `week`: see [WEEKLY.md](WEEKLY.md).

Last deploy test: 2026-11-22.

## Social links and traffic counting

- **Link-in-bio page:** `/links/` opens with a big picture button each for Ebon Dawn, Stop the Spuds, Monster Fusion Tycoon, Orbit Rush and Solar Surfer, so a viewer of any game's clip sees that game straight away. One tap starts the game. Any other live game gets a smaller button below, then the studio site, the email list and the social accounts. The four big buttons are written in `links/index.html` (`data-links-game`), their pictures are `assets/img/covers/*-wide.webp` (2:1). Every Play button counts as a play for its own game. Turn an account on in `assets/socials.js` (`on: true`) once it exists.
- **Short game addresses (for clips):** `ebontidestudios.com/orbit` opens Orbit Rush, `/monster` Monster Fusion Tycoon, `/solar` Solar Surfer, `/spuds` Stop the Spuds and `/dawn` Ebon Dawn (`/orbitrush`, `/monsterfusion`, `/stopthespuds` and `/ebondawn` work too). They are short enough to read off a video. `go.html` counts one visit and one play, then opens the game (each address serves its game's copy of it, `share/<id>.html`, so a posted link shows that game's picture). Typed in with no source, they count as `clip`. Add a platform code to name the source, e.g. `/orbit/ig` or `/orbit/tt`; `?ref=` works as well. To add a game: a pair of lines in `_redirects`, a line in each list in `go.html`, an entry in `tools/share-pages.mjs`, then run it.
- **Tracked short links:** put these in each platform's bio so the site knows where people came from. They're set in `_redirects`.

  | Platform | Bio link |
  |---|---|
  | TikTok | `ebontidestudios.com/tt` |
  | YouTube | `ebontidestudios.com/yt` |
  | Instagram | `ebontidestudios.com/ig` |
  | Facebook | `ebontidestudios.com/fb` |
  | X | `ebontidestudios.com/x` |
  | Threads / Discord / Reddit | `/th`, `/dc`, `/rd` |

  Any page also takes `?ref=<name>` (or `utm_source=`) for one-off links and ad campaigns, e.g. `/?ref=tt-ads-br`. No code change is needed for a new name.
- **The counter:** `assets/track.js` sends one *visit* per browser session, a *play* for each Play click and a *signup* for each "Notify me" form. It also passes `ref` on to the game and into the forms' `ref` field. Links from TikTok, YouTube etc. without a tag are still recognised from the referring site.
- **Email invite numbers:** `ask` (the game showed the invite), `join` (an email was sent, from anywhere) and `skip` (closed without joining) are counted too, in the "Email list" table on `/stats/`. The game reports from its own domain, so `/api/hit` and `/api/geo` allow `https://ets-*.netlify.app`.
- **Where the numbers go:** two Netlify Functions in `netlify/functions/` keep daily totals in Netlify Blobs (store `ets-stats`): source, country, language and game. No cookies, IP addresses or IDs. See them at **`/stats/`** (unlisted, not indexed). The privacy page explains this under "Counting visits".
- **Robots aren't counted:** `/api/hit` drops user agents that look like robots or link checkers (the `BOT` list in `netlify/functions/shared.mjs`, including Meta's `facebookexternalhit`, `facebookcatalog`, `meta-externalagent` and `meta-externalfetcher`) and anything from Meta's IPv6 block `2a03:2880::/32`. The address is only compared, never stored.
- **Tests:** `node --test tests/*.test.mjs` (Node 20+, no packages needed) checks the robot filter and that the MFT privacy page matches `assets/i18n.js`.
- `package.json` exists only so Netlify installs `@netlify/blobs` for the functions. There is still no build step.
