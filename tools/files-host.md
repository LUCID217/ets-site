# The file host

Solar Surfer, Stop the Spuds and Ebon Dawn download 4 to 20 MB each. Netlify charges 20 credits a GB for that; Bunny charges US$0.01 to 0.06. With `FILES_HOST` set in `netlify.toml`, those downloads come from Bunny. The pages, saves, forms, counter, the website's pictures, Orbit Rush and Monster Fusion stay on Netlify.

**Off:** `FILES_HOST = ""`. Every file comes from our own site, as before. Netlify's rollback button does the same at once.

- **Saves** can't be affected: they belong to the page's address, which doesn't change.
- **If Bunny fails,** is blocked or sends something wrong, the page takes the rest from our own site. The player sees a game that opens.
- **New releases** need nothing: Bunny copies a file from our site the first time somebody asks. Every download except the songs has its content in its name.
- **A game that changes how it loads** stops the publish with a message naming the line in `files-host.mjs`.

## Bunny's settings
| Setting | Value |
|---|---|
| Pull zone | `etsfiles`, Standard network, every region. `FILES_HOST` is then `https://etsfiles.b-cdn.net` |
| Origin address | `https://ebontidestudios.com` |
| Origin Shield | on, so Netlify is asked once per file and not once per city |
| Edge rule 1: block | any address that doesn't match `*/play/*/build/*` or `*/play/solar-surfer/music/*`. Our pages must never open there: a save made there would be lost |
| Edge rule 2: response header | for `*.br`, set `Content-Encoding` to `br` |
| Monthly bandwidth limit | set one. Past it Bunny stops and the games use Netlify |
| Account | two-step login on: whoever controls it could change the engine files |

## Still to check with a real Bunny account
Rule 2 on a packed engine file; the first load after a release, when Bunny doesn't have the files yet; an iPhone playing a song from Bunny.
