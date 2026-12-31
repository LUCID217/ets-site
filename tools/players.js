/* Players per day (ets-site tools/players.js, put in by tools/players.mjs). Once a day it tells our own site "new" or
 * "returning" and which game. The days are kept in this browser only: no cookie, no ID, nothing about the player.
 * It waits until the game has loaded and been open for five seconds, and any failure is silent. */
(function (w, d) {
  try {
    var S = w.localStorage, GAME = (w.location.pathname.match(/^\/play\/([a-z0-9-]+)\//) || [])[1], KEY = 'ets.days';
    if (!GAME || !S) return;
    if (/[?&]notrack=1(&|$)/.test(w.location.search)) S.setItem('ets.notrack', '1');
    if (S.getItem('ets.notrack') === '1') return;
    // Someone with a save from before this count existed has played before. Looked at now, before the game makes one.
    var SAVES = { 'monster-fusion-tycoon': 'mft_save', 'orbit-rush': 'orbitRush.save.v1', 'stop-the-spuds': 'sts.played', 'solar-surfer': 'ss.played', 'ebon-dawn': 'ets.ebondawn.field.01' };
    var day = function () { var t = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate()); };
    var read = function () { var r; try { r = JSON.parse(S.getItem(KEY)); } catch (e) {} r = r && typeof r === 'object' ? r : {}; r.first = r.first || {}; r.last = r.last || {}; return r; };
    var r = read(), any = false;
    for (var g in SAVES) if (SAVES[g] in S) any = true;
    if (!r.first[GAME] || !r.first.all) {
      r.first[GAME] = r.first[GAME] || (SAVES[GAME] in S ? 'before' : day());
      r.first.all = r.first.all || (any ? 'before' : day());
      S.setItem(KEY, JSON.stringify(r));
    }
    var count = function () {
      try {
        if (d.visibilityState === 'hidden' || w.navigator.onLine === false) return;
        var r = read(), t = day(), kind = function (k) { return r.first[k] && r.first[k] !== t ? 'back' : 'new'; };
        if (r.last[GAME] === t) return;
        var hit = { e: kind(GAME), game: GAME, day: t };
        if (r.last.all !== t) hit.all = kind('all');
        if (!w.navigator.sendBeacon || !w.navigator.sendBeacon('/api/hit', JSON.stringify(hit))) return;
        r.last[GAME] = r.last.all = t;
        S.setItem(KEY, JSON.stringify(r));
      } catch (e) {}
    };
    var wait = function () { w.setTimeout(count, 5000); };
    if (d.readyState === 'complete') wait(); else w.addEventListener('load', wait);
    // A game left open overnight and picked up again is a new day's play.
    d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'visible' && d.readyState === 'complete') wait(); });
  } catch (e) {}
})(window, document);
