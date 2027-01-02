#!/usr/bin/env bash
# The week's one merge (WEEKLY.md). Run from a clone of ets-site, in Git Bash, Codex or a cloud session.
#   bash tools/week.sh start                 open this week's branch, with everything already in it
#   bash tools/week.sh add <game> [folder]   put a finished build in, run the tests, save it on the branch
#   bash tools/week.sh send                  push it and show the preview link (opens the draft merge if there is none)
# <game>: monster-fusion-tycoon, orbit-rush, solar-surfer, stop-the-spuds or ebon-dawn.
# [folder]: Monster Fusion, Orbit Rush and Ebon Dawn take the game's own repo and build it (default: beside this one). The others
#           take the finished web build, the folder with its index.html in it.
# It never merges and never touches main. Nothing here goes live until Eugene presses the merge.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
BRANCH=week
say() { printf '%s\n' "$*"; }
stop() { say "STOPPED: $*" >&2; exit 1; }
clean() { [ -z "$(git status --porcelain)" ] || stop "there is unsaved work here. Commit it (or put it aside) first."; }
tests() { say "Testing…"; node --test tests/*.test.mjs > /tmp/ets-week-tests.log 2>&1 || { grep -E '^not ok|error:' /tmp/ets-week-tests.log | head -20; stop "the site's tests fail. The whole list: /tmp/ets-week-tests.log"; }; }
repo() { # the repo a folder is in, whatever case its name has
  local d; for d in ../*/; do [ "$(basename "$d" | tr 'A-Z' 'a-z')" = "$1" ] && { (cd "$d" && pwd); return; }; done; }

case "${1:-}" in
start)
  clean; git fetch -q origin
  if git rev-parse -q --verify "origin/$BRANCH" >/dev/null && ! git merge-base --is-ancestor "origin/$BRANCH" origin/main; then
    git checkout -q -B "$BRANCH" "origin/$BRANCH"
    git merge -q --no-edit origin/main || stop "main changed the same lines as this week's work. Sort out the files above, commit, then send."
    say "This week's branch is open. In it so far:"; git log --no-merges --format='  %s' origin/main..HEAD | head -30
  else
    git checkout -q -B "$BRANCH" --no-track origin/main; say "A new week: the branch starts from what is live now."
  fi ;;
add)
  game=${2:-}; from=${3:-}; dest="play/$game"
  [ "$(git branch --show-current)" = "$BRANCH" ] || stop "run 'bash tools/week.sh start' first."
  case "$game" in monster-fusion-tycoon|orbit-rush|solar-surfer|stop-the-spuds|ebon-dawn) ;; *) stop "which game? One of: monster-fusion-tycoon orbit-rush solar-surfer stop-the-spuds ebon-dawn" ;; esac
  [ -z "$(git status --porcelain -- "$dest")" ] || stop "$dest has unsaved changes."
  case "$game" in
  monster-fusion-tycoon|orbit-rush|ebon-dawn)
    from=${from:-$(repo "$game")}; [ -d "$from/.git" ] || [ -f "$from/.git" ] || stop "give the folder of the game's repo: bash tools/week.sh add $game <folder>"
    from=$(cd "$from" && pwd)
    [ -z "$(git -C "$from" status --porcelain)" ] || stop "the game's repo has unsaved changes. Commit them there first, so we know exactly what goes live."
    mkdir -p "$dest"
    if [ "$game" = orbit-rush ]; then rm -rf play/orbit-rush/assets play/orbit-rush/icons; cp -R "$from/www/." play/orbit-rush/
    elif [ "$game" = ebon-dawn ]; then (cd "$from" && node tools/build.cjs --check >/dev/null) || stop "the game's page is older than its source. Run 'node tools/build.cjs' there and commit it first."
      node tools/ebon-dawn.mjs "$from" "$PWD/$dest"
    else node "$from/tools/build-single.mjs" --studio --out "$PWD/$dest"; fi
    git -C "$from" rev-parse HEAD > "$dest/GAME_COMMIT" ;;
  *)
    [ -n "$from" ] && [ -f "$from/index.html" ] || stop "give the folder that holds the finished build's index.html"
    from=$(cd "$from" && pwd); mkdir -p "$dest"
    [ -d "$from/build" ] && rm -rf "./$dest/build"   # old engine files never pile up
    cp -R "$from/." "$dest/"
    [ -f "$from/GAME_COMMIT" ] || git -C "$from" rev-parse HEAD > "$dest/GAME_COMMIT" 2>/dev/null || true ;;
  esac
  node tools/players.mjs "$dest"   # new and returning players per day (/stats/), and Today at the end of a run
  tests; git add -A "$dest"
  if git diff --cached --quiet; then say "$game is already up to date."; else
    git commit -qm "$game: build $(cut -c1-7 "$dest/GAME_COMMIT" 2>/dev/null || date +%F)"; say "In: $(git log -1 --format=%s). Next: bash tools/week.sh send"; fi ;;
send)
  [ "$(git branch --show-current)" = "$BRANCH" ] || stop "run 'bash tools/week.sh start' first."
  clean; git fetch -q origin
  if git rev-parse -q --verify "origin/$BRANCH" >/dev/null && ! git merge-base --is-ancestor "origin/$BRANCH" origin/main; then
    git merge -q --no-edit "origin/$BRANCH" || stop "someone else changed the same lines this week. Sort out the files above, commit, then send again."; fi
  tests
  git push -q -u origin "$BRANCH"
  R=$(git remote get-url origin | sed -E 's#.*[:/]([^/]+/[^/]+)$#\1#; s#\.git$##')
  n=$(gh api "repos/$R/pulls?state=open&head=${R%%/*}:$BRANCH" --jq '.[0].number // empty' 2>/dev/null | grep -E '^[0-9]+$' || true)
  [ -n "$n" ] || n=$(gh api "repos/$R/pulls" -f title="This week: games and website" -f head="$BRANCH" -f base=main -F draft=true \
    -f body="Everything for this week's one merge. WEEKLY.md says how work gets in. Eugene merges when he is happy with the preview." --jq .number 2>/dev/null | grep -E '^[0-9]+$' || true)
  if [ -n "$n" ]; then say "Preview, in a minute or two: https://deploy-preview-$n--ets-games.netlify.app/"; say "The merge: https://github.com/$R/pull/$n"
  else say "Pushed. Open the merge here: https://github.com/$R/compare/main...$BRANCH?expand=1"; fi ;;
*) sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//' ;;
esac
