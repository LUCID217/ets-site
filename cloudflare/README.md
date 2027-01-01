# The Cloudflare copy of the site

Prepared 1 January 2027 so the site can leave Netlify, which charges for every release and every gigabyte. **The live site is still Netlify until Eugene switches the address over.** Both hosts are built from the same files, so either can serve any commit.

| File | What it does |
|---|---|
| `build.mjs` | Copies only the public files to `.cloudflare-site/`, and turns `_redirects`, `_headers` and `netlify.toml` into Cloudflare's form. Runs by itself before every publish. |
| `worker.mjs` | The only code: visit counter, country lookup, forms, packed engine files, and parts of films and music for iPhones. |
| `rules.mjs` | The rules inside that code that can be tested without Cloudflare. |
| `old-counts.json` | Counts from Netlify, pasted in on the day of the switch. |
| `../wrangler.jsonc` | Cloudflare's settings. Netlify ignores it. |

Try it on a computer: `npx wrangler dev`, then open http://localhost:8787. Checks: `node --test tests/*.test.mjs`.

## How it differs from Netlify
- **Page addresses:** `/thanks.html` sends the visitor on to `/thanks`. Old addresses keep working.
- **Forms** arrive as emails to the studio inbox instead of waiting in Netlify's list. At most 5 a minute from one address and 300 a day in all.
- **Unknown names under `/games/`** get the 404 page instead of a blank game page.
- **Test copies** (`*.workers.dev`) count into a store of their own and are hidden from search engines.
- **New top-level folders** stay private until they are added to `PUBLIC` in `build.mjs`. A test fails if one is forgotten.

## Limits to know
- One file can be 25 MiB at most (the largest is Solar Surfer's spare engine, 21 MiB), and a site 20,000 files (2,607 today). The build stops if either is passed.
- Plain files are free without limit. Code is free for 100,000 calls a day, about 12,000 players. Past that, the counter, forms, engine files and films stop until midnight UTC, so move to the US$5 a month plan at about 5,000 players a day.

## The switch (only on Eugene's yes)
1. The copy on `workers.dev` passes on his phone, on Telstra mobile and home internet: every game opens as fast as on the live site.
2. Merge the branch, so both hosts have the same files. Save `https://ebontidestudios.com/api/stats?days=400` into `old-counts.json` as late as possible.
3. In Cloudflare, for ebontidestudios.com: Web Analytics off, Email Address Obfuscation off, SSL/TLS mode Full (strict), Always Use HTTPS on, Browser Cache TTL "Respect Existing Headers". The first two would otherwise add Cloudflare's own scripts to our pages.
4. Add the route `ebontidestudios.com/*` (and `www.ebontidestudios.com/*` if that record exists) to the Worker.
5. Turn the cloud orange on that DNS record. Nothing else in DNS changes: mail and `monsterfusion` stay as they are.

**Way back:** turn the cloud grey. Visitors return to Netlify within minutes, because its copy is never removed. Counts made on Cloudflare stay there.

**Saves:** they live in the player's browser under the address ebontidestudios.com, which doesn't change. Don't ever serve the games from another address.
