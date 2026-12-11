/* Ebon Tide Studios: the plain policy pages (privacy/monster-fusion-tycoon.html).
 * The page carries its English text in the HTML; this swaps in the visitor's language from i18n.js
 * (data-i18n for plain text, data-i18n-html for text with links) and fills the language picker.
 * Needs i18n.js loaded first. Kept in its own file so the page has no inline script. */
(function () {
  var I = window.ETS_I18N;
  if (!I) return;
  function all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  var sel = document.querySelector('[data-lang-pick]');
  if (sel) {
    I.LANGS.forEach(function (l) {
      var o = document.createElement('option');
      o.value = l.code; o.textContent = l.name; sel.appendChild(o);
    });
    sel.addEventListener('change', function () { I.set(sel.value); });
  }
  function render() {
    document.documentElement.lang = I.lang;
    all('[data-i18n]').forEach(function (el) { el.textContent = I.t(el.getAttribute('data-i18n')); });
    all('[data-i18n-html]').forEach(function (el) { el.innerHTML = I.t(el.getAttribute('data-i18n-html')); });
    var title = document.body.getAttribute('data-title');
    if (title) document.title = I.t(title);
    if (sel) { sel.value = I.lang; sel.setAttribute('aria-label', I.t('lang.label')); }
  }
  render();
  I.onChange(render);
})();
