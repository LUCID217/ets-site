/* Players per day (ets-site tools/players.js, put in by tools/players.mjs). Once a day it tells our own site "new" or
 * "returning" and which game, at the moment that person really starts to play. Opening the page isn't enough.
 * With it goes which link first brought them to our games (?ref=) and how many days ago they first played, so we can see
 * which links bring people who come back. An opening is counted too, apart from players, so a link that brings people who
 * leave again shows as that. The dates stay in this browser: no cookie, no ID. Any failure is silent. */
(function (w, d) {
  try {
    var S = w.localStorage, GAME = (w.location.pathname.match(/^\/play\/([a-z0-9-]+)\//) || [])[1], KEY = 'ets.days';
    if (!GAME || !S) return;
    if (/[?&]notrack=1(&|$)/.test(w.location.search)) S.setItem('ets.notrack', '1');
    if (S.getItem('ets.notrack') === '1') return;
    // Someone with a save from before this count existed has played before. Looked at now, before the game makes one.
    var SAVES = { 'monster-fusion-tycoon': 'mft_save', 'orbit-rush': 'orbitRush.save.v1', 'stop-the-spuds': 'sts.played', 'solar-surfer': 'ss.played', 'ebon-dawn': 'ets.ebondawn.field.01' };
    // Has play begun? A run or a night is under way. Monster Fusion and the Spuds' map are played from their first screen,
    // and Solar Surfer starts a newcomer's first run by itself, so there it's the player's first touch once that is up.
    // The tap that clears a title screen isn't play: what counts is how the game stood when the touch came (UP), not a
    // second later.
    var id = function (x) { return d.getElementById(x); }, touched = false;
    var UP = {
      'solar-surfer': function () { return !!(w.ssRuns && w.ssLoad.gone()); },
      'stop-the-spuds': function () { var t = id('turn'); return !!w.stsLoadMs && !(t && t.style.display === 'flex'); },   // not on "turn your phone"
      'monster-fusion-tycoon': function () { var s = id('start'); return d.readyState !== 'loading' && (!s || s.classList.contains('gone')); }
    };
    var PLAYING = {
      'orbit-rush': function () { return d.body.classList.contains('inrun'); },
      'ebon-dawn': function () { return !id('hud').hidden; },
      'solar-surfer': function () { return touched; },
      'stop-the-spuds': function () { return touched; },
      'monster-fusion-tycoon': function () { return touched; }
    };
    if (!PLAYING[GAME]) return;
    var day = function () { var t = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate()); };
    var read = function () {
      var r; try { r = JSON.parse(S.getItem(KEY)); } catch (e) {}
      r = r && typeof r === 'object' ? r : {};
      ['first', 'last', 'open', 'from'].forEach(function (k) { if (!r[k] || typeof r[k] !== 'object') r[k] = {}; });
      // The first version wrote a first day for anyone who opened the page. Only a counted day is one.
      for (var k in r.first) if (r.first[k] !== 'before' && !r.last[k]) { delete r.first[k]; r.open[k] = 1; }
      return r;
    };
    var r = read();
    for (var g in SAVES) if (SAVES[g] in S && !r.open[g] && !r.last[g]) { r.first[g] = 'before'; r.first.all = r.first.all || 'before'; }
    // The link that brought them this time: in the address, kept by the site (assets/track.js) for 30 days, or none.
    var clean = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24); };
    var link = function () {
      var x, k;
      try { k = new URLSearchParams(w.location.search); x = clean(k.get('ref') || k.get('utm_source')); } catch (e) {}
      if (x) {   // kept the way the site keeps it, so whoever only looks today and plays tomorrow still counts for it
        if (x !== 'direct') try { S.setItem('ets.ref', JSON.stringify({ r: x, t: Date.now() })); } catch (e) {}
        return x;
      }
      try { k = JSON.parse(S.getItem('ets.ref')); if (k && Date.now() - k.t < 30 * 864e5 && clean(k.r)) return clean(k.r); } catch (e) {}
      try { if (d.referrer && new URL(d.referrer).hostname !== w.location.hostname) return 'web'; } catch (e) {}
      return 'direct';
    };
    var came = link();   // read now: a game may tidy its address later
    r.open[GAME] = 1;   // from now on a save may be from a visit without play, so it no longer proves anything
    S.setItem(KEY, JSON.stringify(r));
    // One opening per visit and day, for this game and for all games, and whether this person had played before. Sent once
    // the page has loaded, or as they leave if that's sooner. A tab nobody has looked at yet isn't one.
    var looked = d.visibilityState !== 'hidden', sent = false;
    var opened = function () {
      try {
        if (sent || !looked || w.navigator.onLine === false || !w.navigator.sendBeacon) return;
        var V = null, t = day(), had = [];
        try { V = w.sessionStorage; had = (V.getItem('ets.opened') || '').split(' '); } catch (e) {}
        if (had[0] !== t) had = [t];
        sent = had.indexOf(GAME) > 0;
        if (sent) return;
        var hit = { e: 'open', game: GAME, day: t, ref: came, who: r.first[GAME] ? 'back' : 'new' };
        if (had.length < 2) hit.all = r.first.all ? 'back' : 'new';
        sent = w.navigator.sendBeacon('/api/hit', JSON.stringify(hit));
        if (sent && V) V.setItem('ets.opened', had.concat(GAME).join(' '));
      } catch (e) {}
    };
    // True once today is counted, so there is nothing left to wait for.
    var count = function () {
      try {
        var r = read(), t = day();
        if (r.last[GAME] === t) return true;
        if (d.visibilityState === 'hidden' || w.navigator.onLine === false || !PLAYING[GAME]()) return false;
        var kind = function (k) { r.first[k] = r.first[k] || t; return r.first[k] === t ? 'new' : 'back'; };
        var hit = { e: kind(GAME), game: GAME, day: t, by: 'play' };
        // The first link is written down once, on a first day. Whoever played before that day came from 'unknown'.
        var story = function (k) {
          if (!r.from[k]) r.from[k] = r.first[k] === t ? came : 'unknown';
          return [r.from[k], r.first[k] === 'before' ? -1 : Math.max(0, Math.round((Date.parse(t) - Date.parse(r.first[k])) / 864e5))];
        };
        hit.from = story(GAME);
        if (r.last.all !== t) { hit.all = kind('all'); hit.allFrom = story('all'); }
        if (!w.navigator.sendBeacon || !w.navigator.sendBeacon('/api/hit', JSON.stringify(hit))) return false;
        r.last[GAME] = r.last.all = t;
        S.setItem(KEY, JSON.stringify(r));
        return true;
      } catch (e) { return false; }
    };
    // One small look a second, only after the page has loaded and only until today is counted.
    var waiting = 0, look = function () { waiting = 0; if (d.visibilityState !== 'hidden' && !count()) wait(); };
    var wait = function () { if (!waiting) waiting = w.setTimeout(look, 1000); };
    var touch = function (ev) {
      if (ev && (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || /^(Tab|F\d+)$/.test(ev.key))) return;   // a browser's key, or one held down since the title
      if (UP[GAME] && UP[GAME]()) touched = true;
    };
    d.addEventListener('pointerdown', touch, true); d.addEventListener('keydown', touch, true);
    var loaded = function () { opened(); wait(); };
    if (d.readyState === 'complete') loaded(); else w.addEventListener('load', loaded);
    w.addEventListener('pagehide', opened);
    // Back from another app, or a game left open overnight and picked up again: a new day's play.
    d.addEventListener('visibilitychange', function () {
      var seen = d.visibilityState === 'visible';
      if (seen) looked = true;
      if (!seen || d.readyState === 'complete') opened();
      if (seen && d.readyState === 'complete') { touched = false; wait(); }
    });
  } catch (e) {}
})(window, document);
