/* Today, at the end of a run (ets-site tools/today.js, put in by tools/players.mjs). It points at daily play that is
 * already there. Orbit Rush: a button beside Share while today's Daily Orbit is still open, and the site's Today list
 * after it's played. Monster Fusion: one line above the goals once all three are claimed. It waits for the page to
 * finish loading, never touches a save, and any failure leaves the game exactly as it was. */
(function (w, d) {
  var id = function (x) { return d.getElementById(x); };
  var GAME = (w.location.pathname.match(/^\/play\/([a-z0-9-]+)\//) || [])[1];
  var TODAY = { en: 'Today', es: 'Hoy', pt: 'Hoje', id: 'Hari ini', fil: 'Ngayon' };   // the site's heading for the list
  var GAMES = {
    'orbit-rush': function () {
      var over = id('over'), row = over.querySelector('.orow'), b = d.createElement('button'), open;
      b.className = 'ghostbtn'; b.id = 'ets-today'; b.type = 'button'; b.hidden = true; b.style.whiteSpace = 'nowrap'; row.appendChild(b);
      b.onclick = function () {
        if (!open) { w.location.href = '/#today'; return; }
        id('btn-home').click(); id('btn-daily').click();
      };
      new MutationObserver(function () {
        if (over.classList.contains('hidden')) return;
        // The game's own words, in the player's language: the tag is up after a Daily, the chip glows while today's is open.
        var daily = !id('o-tag').classList.contains('hidden');
        open = !daily && Daily.open();
        b.hidden = !open && !daily;
        b.textContent = open ? id('sh-daily-h').textContent : TODAY[d.documentElement.lang] || TODAY.en;
      }).observe(over, { attributes: true, attributeFilter: ['class'] });
    },
    'monster-fusion-tycoon': function () {
      var panel = id('tab-objectives'), a = d.createElement('a');
      a.id = 'ets-today'; a.className = 'section'; a.href = '/#today'; a.hidden = true;
      a.style.cssText = 'color:inherit;text-decoration:none;font-weight:700';
      a.textContent = 'All done. See what else is new today';
      panel.parentNode.insertBefore(a, panel);
      var look = function () {
        var today = panel.querySelector('.section'), goals = today ? today.querySelectorAll('.objective') : [], left = 0;
        for (var i = 0; i < goals.length; i++) if (!goals[i].querySelector('.good')) left++;
        a.hidden = !panel.classList.contains('active') || !goals.length || left > 0;
        a.style.display = a.hidden ? 'none' : 'block';
      };
      look();
      d.addEventListener('click', function () { w.setTimeout(look, 0); });
      // From the site's Today list: straight to the goals, for someone who knows the game.
      if (/[?&]today=1(&|$)/.test(w.location.search)) {
        var tries = 0, go = function () {
          var s = id('start');
          if (s && !s.classList.contains('gone')) { if (tries++ < 600) w.setTimeout(go, 500); return; }
          id('tabs').querySelector('[data-tab="objectives"]').click();
        };
        var save = JSON.parse(w.localStorage.getItem('mft_save'));
        if (save && save.tutorial && save.tutorial.done) go();   // nobody is pulled out of Cinder's tour
      }
    }
  };
  if (!GAMES[GAME]) return;
  var begin = function () { try { GAMES[GAME](); } catch (e) {} };
  if (d.readyState === 'complete') begin(); else w.addEventListener('load', begin);
})(window, document);
