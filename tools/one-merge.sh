#!/bin/bash
# Builds release/one-merge = main + Solar Surfer (PR #35) + Stop the Spuds (PR #37) + fresh artwork. Run again whenever any of them moves.
# Run from any clone of ets-site, with this file copied outside the checkout or run from release/site-art.
#   bash tools/one-merge.sh      all of it
#   NOSPUDS=1 bash tools/one-merge.sh  Spuds held: it stays "Coming soon"
#   PUSH=1 ...                   also updates the draft PR (only if every test passes)
set -e
cd "$(git rev-parse --show-toplevel)"; git fetch -q; T=${WORK:-$(mktemp -d)/one}
rm -rf "$T"; git worktree prune; git worktree add -q -B release/one-merge "$T" origin/main; cd "$T"
git merge -q --no-ff -m "Solar Surfer: new light, faster start (PR 35)" origin/release/ss-lit-space
[ "$NOSPUDS" ] || git merge -q --no-ff -m "Stop the Spuds goes live (PR 37)" origin/release/stop-the-spuds
if ! git merge -q --no-ff -m "Fresh artwork across the site" origin/release/site-art; then
python3 - <<'P'
import re,subprocess
def both(p):
    s=open(p,encoding='utf8').read(); return s
def fix(p,f):
    s=open(p,encoding='utf8').read(); s,n=re.subn(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',lambda m:f(m[1],m[2]),s,flags=re.S); assert n,p; open(p,'w',encoding='utf8').write(s)
bad=set(subprocess.run('git diff --name-only --diff-filter=U',shell=True,capture_output=True,text=True).stdout.split())
assert bad<={'README.md','_redirects','assets/home.js'},('A new clash: sort it out by hand',bad)
if '_redirects' in bad: fix('_redirects',lambda a,b:b.rstrip('\n')+'\n'+a[a.index('# Stop the Spuds'):])
if 'assets/home.js' in bad: fix('assets/home.js',lambda a,b:re.search(r'const art=.*\n',b)[0]+re.search(r'const order=.*\n',a)[0])
if 'README.md' in bad:
    def r(a,b):
        for x,y in(("each for Monster Fusion Tycoon,","each for Stop the Spuds, Monster Fusion Tycoon,"),("The three big","The four big"),("`/monster` Monster Fusion Tycoon and `/solar` Solar Surfer (`/orbitrush` and `/monsterfusion` work too)","`/monster` Monster Fusion Tycoon, `/solar` Solar Surfer and `/spuds` Stop the Spuds (`/orbitrush`, `/monsterfusion` and `/stopthespuds` work too)")): b=b.replace(x,y)
        return b
    fix('README.md',r)
P
git add -A; git commit -qm "Fresh artwork across the site"
fi
node tools/share-pages.mjs; git add -A; git diff --cached --quiet || git commit -qm "Share pages rebuilt"
! grep -rnE '^(<<<<<<<|>>>>>>>)' README.md _redirects assets/*.js
node --test tests/*.test.mjs | grep -E '^# (tests|pass|fail)|^not ok'
node --test tests/*.test.mjs >/dev/null
echo "Built from: SS $(git rev-parse --short origin/release/ss-lit-space), art $(git rev-parse --short origin/release/site-art), Spuds $([ "$NOSPUDS" ] && echo held || git rev-parse --short origin/release/stop-the-spuds)"
if [ "$PUSH" ]; then git push -q --force-with-lease -u origin release/one-merge; echo "Pushed. Folder: $T"; fi
