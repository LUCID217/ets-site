# One merge a week

Every game and the website go live from this repo, with one merge. Work lands on the branch `week` all week, one draft merge shows it all on one preview link, and Eugene presses it when he's happy. Nothing goes live before that, and previews cost nothing.

## Putting work in

```
bash tools/week.sh start                      # open this week's branch
bash tools/week.sh add monster-fusion-tycoon  # or any change to the site itself: edit, then commit
bash tools/week.sh send                       # push, and get the preview link
```

| Game | Its repo | What `add` needs |
|---|---|---|
| Monster Fusion Tycoon | Monster-Fusion-Tycoon | the repo, on the branch you want; it builds it |
| Orbit Rush | orbit-rush | the repo, on the branch you want |
| Solar Surfer | ebon-tide-_-solar-surfer | the folder with the finished web build |
| Stop the Spuds | Stop-the-Spuds | the folder with the finished web build (`BROTLI=1 bash tools/build_web.sh builds/web` there) |
| Ebon Dawn | ebon-dawn | the repo, on the branch you want. It stops if more than one night is open, because the site's words promise one |

The game's source stays in its own repo. Merging there publishes nothing and costs nothing. `play/<game>/GAME_COMMIT` says which commit is in.

## Good to know

- `add` also puts the players-per-day count (`tools/players.js`) into the page. Numbers are on `/stats/`; previews count apart from the real ones.
- Only `week` goes live. A test you don't want in the merge gets its own branch and draft, as before.
- After the merge, `start` begins a fresh week by itself.
- Netlify charges 15 credits for each time the site goes live, whatever is in it.
- All games share one address now, so they share the browser's storage. Each keeps to its own names (`mft_`, `orbitRush.`, Godot's own folder, `ebon-dawn`); never clear storage as a whole.
- The two old addresses, `monsterfusion.ebontidestudios.com` and `ets-orbit-rush.netlify.app`, only forward here with the player's save. Leave those Netlify sites up.
- Monster Fusion's sign-in and shop are off. Their server is PR 23.

## Today

The home page's Today list (`assets/today.js`) and the button at the end of a run (`tools/today.js`, put in by `tools/players.mjs`) point at daily play the games already have: Orbit Rush's Daily Orbit, Monster Fusion's three goals, Solar Surfer's free spin. They read the saves and never write one. Someone who has played here before sees the list above the games, a first visit below them. Left out on purpose: Ebon Dawn's report, which stays in its own world, and the end screens of Solar Surfer and Stop the Spuds, which are drawn inside the engine. If a game changes its daily play, `tests/today.test.mjs` and `tests/today-browser.cjs` say so.
