/* Ebon Tide Studios: the older-style pages (world, privacy, links, thanks, 404): words, language switch and the crew box. Needs i18n.js and games.js loaded first. */
(function () {
  var I = window.ETS_I18N, G = window.ETS_GAMES || [];
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function gName(g) { return I.pick(g.text, 'name'); }
  function featured() { return G.filter(function (g) { return g.featured; })[0] || G.filter(function (g) { return g.status === 'live'; })[0] || G[0]; }
  function byId(id) { return G.filter(function (g) { return g.id === id; })[0]; }
  function page(g) { return '/games/' + g.id + '/'; }
  // The game's own look, as CSS variables for anything inside .gtheme
  function themeVars(g) {
    var t = g.theme || {}, map = { bg: '--g-bg', a1: '--g-a1', a2: '--g-a2', edge: '--g-edge', btnInk: '--g-btn-ink', hot: '--g-hot' }, out = [];
    Object.keys(map).forEach(function (k) { if (t[k]) out.push(map[k] + ':' + t[k]); });
    if (t.font) out.push('--g-font:"' + t.font + '", var(--sans)');
    return out.join(';');
  }
  function applyTheme(el, g) { if (el) { el.classList.add('gtheme'); el.setAttribute('style', themeVars(g)); } }

  /* ---------- language switcher (added to every page header) ---------- */
  function buildSwitcher() {
    var nav = $('.top .nav');
    if (!nav || $('.lang', nav)) return;
    var wrap = document.createElement('label');
    wrap.className = 'lang';
    wrap.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18" fill="none" stroke="currentColor" stroke-width="2"/></svg><span class="lang-code"></span><select></select>';
    var sel = $('select', wrap);
    I.LANGS.forEach(function (l) { var o = document.createElement('option'); o.value = l.code; o.textContent = l.name; sel.appendChild(o); });
    sel.addEventListener('change', function () { I.set(sel.value); });
    nav.appendChild(wrap);
  }
  function syncSwitcher() {
    var wrap = $('.top .lang'); if (!wrap) return;
    var l = I.LANGS.filter(function (x) { return x.code === I.lang; })[0];
    $('.lang-code', wrap).textContent = l.short;
    var sel = $('select', wrap); sel.value = I.lang; sel.setAttribute('aria-label', I.t('lang.label'));
  }

  /* ---------- fixed words marked in the HTML ---------- */
  function applyStatic() {
    var f = featured(), vars = { name: f ? gName(f) : '' };
    $$('[data-i18n]').forEach(function (el) { el.textContent = I.t(el.getAttribute('data-i18n'), vars); });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = I.t(el.getAttribute('data-i18n-html'), vars); });
    $$('[data-i18n-ph]').forEach(function (el) { el.placeholder = I.t(el.getAttribute('data-i18n-ph')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', I.t(el.getAttribute('data-i18n-aria'))); });
    $$('[data-i18n-alt]').forEach(function (el) { el.alt = I.t(el.getAttribute('data-i18n-alt')); });
    $$('input[name="lang"]').forEach(function (el) { el.value = I.lang; });
    if (f) {
      $$('[data-featured="name"]').forEach(function (el) { el.textContent = gName(f); });
      $$('[data-featured="hook"]').forEach(function (el) { el.textContent = I.pick(f.text, 'hook') || I.pick(f.text, 'short'); });
      $$('a[data-featured="play"]').forEach(function (el) { el.href = I.withLang(f.playUrl); });
      $$('a[data-play]').forEach(function (el) { var g = byId(el.getAttribute('data-play')); el.href = I.withLang(g.playUrl); el.textContent = I.t('thanks.cta', { name: gName(g) }); });
      $$('a[data-featured="page"]').forEach(function (el) { el.href = page(f); });
      $$('[data-featured-theme]').forEach(function (el) { applyTheme(el, f); });
      $$('img[data-featured="hero"]').forEach(function (el) {
        var src = f.art || f.hero; if (!src) return;
        el.src = src; var ph = el.closest('.phone'); if (ph) ph.classList.toggle('art', !!f.art);
        if (!el.closest('[aria-hidden]')) el.alt = gName(f);
      });
    }
  }

  /* ---------- "Join the crew" email box (footer of every page + /links) ----------
   * Sends to the Netlify form "newsletter" (registered by a hidden form in index.html).
   * Without JavaScript the box isn't shown; the "Notify me" form still works. */
  var crewCountry = '';
  function crewGeo() {
    if (crewCountry) return;
    crewCountry = '-';
    try {
      fetch('/api/geo', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; })
        .then(function (j) { crewCountry = (j && j.country) || ''; }).catch(function () { crewCountry = ''; });
    } catch (e) {}
  }
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function buildCrew() {
    var spots = $$('[data-crew]');
    var foot = $('footer .wrap');
    if (foot && !$('[data-crew]', foot)) {
      var d = document.createElement('div'); d.setAttribute('data-crew', 'site');
      foot.insertBefore(d, foot.firstChild); spots.push(d);
    }
    spots.forEach(function (box) {
      if (box.firstChild) return;
      var where = box.getAttribute('data-crew');
      box.classList.add('crew');
      box.innerHTML =
        '<div class="crew-copy"><span class="eyebrow" data-i18n="crew.eyebrow"></span><p data-i18n="crew.text"></p></div>' +
        '<form class="crew-form" novalidate>' +
          '<p class="hp"><label>Leave this empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>' +
          '<div class="field"><input type="email" name="email" required autocomplete="email" data-i18n-ph="notify.email" data-i18n-aria="crew.eyebrow">' +
          '<button class="s-btn" type="submit" data-i18n="crew.btn"></button></div>' +
          '<p class="fine crew-msg" role="status" data-i18n-html="crew.fine"></p>' +
        '</form>';
      var f = $('form', box), msg = $('.crew-msg', box), email = $('input[type=email]', f), btn = $('button', f);
      function done() { box.classList.add('is-done'); f.innerHTML = '<p class="crew-ok" data-i18n="crew.done">' + esc(I.t('crew.done')) + '</p>'; }
      function bad(key) { msg.textContent = I.t(key); msg.classList.add('bad'); }
      email.addEventListener('focus', crewGeo);
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var v = email.value.trim();
        if (!EMAIL.test(v) || v.length > 200) { bad('crew.bad'); email.focus(); return; }
        if ($('input[name="bot-field"]', f).value) { done(); return; }
        btn.disabled = true;
        var body = new URLSearchParams({ 'form-name': 'newsletter', 'bot-field': '', email: v, source: where, game: '',
          lang: I.lang, country: crewCountry === '-' ? '' : crewCountry, ref: window.ETS_REF || 'direct' });
        fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
          .then(function (r) {
            if (!r.ok) throw new Error(r.status);
            done();
            if (window.ETS_HIT) window.ETS_HIT('join', { game: where });
          })
          .catch(function () { btn.disabled = false; bad('crew.err'); });
      });
    });
  }

  function render() {
    document.documentElement.lang = I.lang;
    applyStatic(); syncSwitcher(); 
  }
  buildSwitcher();
  buildCrew();
  render();
  I.onChange(render);
})();
