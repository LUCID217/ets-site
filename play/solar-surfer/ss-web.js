/* Solar Surfer, browser version only (brief 006): landscape and an Exit button.
 * Copied next to index.html by the web build; the Android app never loads it.
 * - Exit: a small button in the bottom-left corner. It banks the current run
 *   (through the game's window.ssBeforeExit) and returns to the game's page.
 * - Landscape: on Android, the first tap goes full screen and locks landscape.
 *   iPhones can't lock it from a web page, so on any phone held upright a
 *   "turn sideways" screen covers the game and the run pauses. */
(function () {
  var EXIT_TO = '/games/solar-surfer/';
  var isTouch = window.matchMedia('(pointer: coarse)').matches;

  function css() {
    var s = document.createElement('style');
    s.textContent =
      '#ss-exit{position:fixed;left:12px;bottom:12px;z-index:1000;min-width:56px;min-height:44px;padding:0 14px;' +
      'border:1px solid rgba(255,255,255,.55);border-radius:22px;background:rgba(10,10,20,.72);color:#fff;' +
      'font:600 15px/44px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.04em;cursor:pointer;' +
      'touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
      '#ss-exit:focus-visible{outline:3px solid #ffd27a;outline-offset:2px}' +
      '#ss-rotate{position:fixed;inset:0;z-index:999;display:none;flex-direction:column;align-items:center;justify-content:center;' +
      'gap:18px;background:#0e0e14;color:#e8e2d0;font:600 20px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;padding:24px}' +
      '#ss-rotate svg{width:72px;height:72px;animation:ss-turn 1.6s ease-in-out infinite}' +
      '@keyframes ss-turn{0%,20%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}';
    document.head.appendChild(s);
  }

  function exitButton() {
    var b = document.createElement('button');
    b.id = 'ss-exit';
    b.type = 'button';
    b.textContent = 'Exit';
    b.setAttribute('aria-label', 'Exit Solar Surfer');
    b.addEventListener('click', function () {
      try { if (window.ssBeforeExit) window.ssBeforeExit(); } catch (e) {}
      b.disabled = true;
      b.textContent = 'Saving…';
      // Give the game a moment to write its save before the page closes.
      setTimeout(function () { window.location.href = EXIT_TO; }, 800);
    });
    document.body.appendChild(b);
  }

  function rotateScreen() {
    var d = document.createElement('div');
    d.id = 'ss-rotate';
    d.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="20" y="6" width="24" height="52" rx="5" fill="none" stroke="#ffd27a" stroke-width="4"/><circle cx="32" cy="50" r="2.5" fill="#ffd27a"/></svg>' +
      '<div>Turn your phone sideways to play</div>';
    document.body.appendChild(d);
    var portrait = window.matchMedia('(orientation: portrait)');
    function update() {
      var show = isTouch && portrait.matches;
      d.style.display = show ? 'flex' : 'none';
      if (show) { try { if (window.ssPause) window.ssPause(); } catch (e) {} }
    }
    if (portrait.addEventListener) portrait.addEventListener('change', update); else portrait.addListener(update);
    window.addEventListener('resize', update);
    update();
  }

  function lockLandscapeOnFirstTap() {
    if (!isTouch) return;
    var done = false;
    function go() {
      if (done) return;
      done = true;
      var el = document.documentElement;
      var fs = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!fs) return;  // iPhone: no full screen for pages; the turn-sideways screen covers it
      Promise.resolve(fs.call(el, { navigationUI: 'hide' })).then(function () {
        if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape');
      }).catch(function () {});
    }
    window.addEventListener('pointerdown', go, { once: true, capture: true });
  }

  function start() { css(); exitButton(); rotateScreen(); lockLandscapeOnFirstTap(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
