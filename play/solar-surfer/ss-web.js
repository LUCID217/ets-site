/* Solar Surfer, browser version only (brief 006): landscape and an Exit button.
 * Copied next to index.html by the web build; the Android app never loads it.
 * - Exit: a small button in the bottom-left corner. It banks the current run
 *   (through the game's window.ssBeforeExit) and returns to the game's page.
 * - Full screen: the first tap on a phone, or the Full screen button, puts the
 *   game alone on screen (no browser bars, nothing else from the page); on
 *   Android it also locks landscape.
 * - Landscape: on Android, full screen locks landscape.
 *   iPhones can't lock it from a web page, so on any phone held upright a
 *   "turn sideways" screen covers the game and the run pauses.
 * - ?perf=1 in the address (brief 007): a small readout, top left: frame
 *   time, refresh rate estimate, canvas size, the game's 3D scale and size
 *   (sent by scripts/web_perf.gd), and the graphics chip the browser uses. */
(function () {
  var EXIT_TO = '/games/solar-surfer/';
  var isTouch = window.matchMedia('(pointer: coarse)').matches;

  // Everything that should stay on screen in full screen lives in one stage:
  // the game canvas, Exit, Full screen and the turn-sideways screen. Anything
  // else a host adds to the page (like a hosting badge) is left outside it.
  var stage;
  function makeStage() {
    stage = document.createElement('div');
    stage.id = 'ss-stage';
    var canvas = document.getElementById('canvas');
    document.body.appendChild(stage);
    if (canvas) stage.appendChild(canvas);
  }
  function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function goFull() {
    if (isFull()) return;
    var fs = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (!fs) return;  // iPhone Safari: pages can't go full screen
    Promise.resolve(fs.call(stage, { navigationUI: 'hide' })).then(function () {
      if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape');
    }).catch(function () {});
  }

  function css() {
    var s = document.createElement('style');
    s.textContent =
      '#ss-exit{position:fixed;left:12px;bottom:12px;z-index:1000;min-width:56px;min-height:44px;padding:0 14px;' +
      'border:1px solid rgba(255,255,255,.55);border-radius:22px;background:rgba(10,10,20,.72);color:#fff;' +
      'font:600 15px/44px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.04em;cursor:pointer;' +
      'touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
      '#ss-stage{position:fixed;inset:0;background:#0e0e14}' +
      '#ss-full{position:fixed;left:80px;bottom:12px;z-index:1000;min-width:44px;min-height:44px;padding:0 12px;' +
      'border:1px solid rgba(255,255,255,.55);border-radius:22px;background:rgba(10,10,20,.72);color:#fff;' +
      'font:600 15px/44px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;cursor:pointer;touch-action:manipulation}' +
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
    stage.appendChild(b);
  }

  function fullButton() {
    var stageFs = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (!stageFs) return;  // no full screen on this browser (iPhone): no button
    var b = document.createElement('button');
    b.id = 'ss-full';
    b.type = 'button';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="vertical-align:-4px"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.setAttribute('aria-label', 'Full screen');
    b.addEventListener('click', function () { goFull(); });
    stage.appendChild(b);
    function update() { b.style.display = isFull() ? 'none' : 'block'; }
    document.addEventListener('fullscreenchange', update);
    document.addEventListener('webkitfullscreenchange', update);
    update();
  }

  function rotateScreen() {
    var d = document.createElement('div');
    d.id = 'ss-rotate';
    d.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="20" y="6" width="24" height="52" rx="5" fill="none" stroke="#ffd27a" stroke-width="4"/><circle cx="32" cy="50" r="2.5" fill="#ffd27a"/></svg>' +
      '<div>Turn your phone sideways to play</div>';
    stage.appendChild(d);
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

  // Phones: the first tap goes full screen (and landscape on Android). Chrome
  // only allows full screen at the end of a touch, so this listens for that.
  function fullOnFirstTap() {
    if (!isTouch) return;
    function go(e) {
      if (e && e.target && e.target.id === 'ss-exit') return;
      window.removeEventListener('touchend', go, true);
      window.removeEventListener('click', go, true);
      goFull();
    }
    window.addEventListener('touchend', go, true);
    window.addEventListener('click', go, true);
  }

  function gpuName() {
    try {
      var c = document.getElementById('canvas');
      var gl = c && (c.getContext('webgl2') || c.getContext('webgl'));
      if (!gl) return 'unknown';
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      return String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    } catch (e) { return 'unknown'; }
  }

  function perfReadout() {
    if (!/[?&]perf=1(&|$)/.test(window.location.search)) return;
    var d = document.createElement('div');
    d.id = 'ss-perf';
    d.style.cssText = 'position:fixed;left:8px;top:8px;z-index:1001;max-width:calc(100vw - 16px);padding:6px 8px;' +
      'background:rgba(0,0,0,.72);color:#9ff5c8;font:12px/1.35 ui-monospace,Consolas,monospace;white-space:pre-wrap;pointer-events:none;border-radius:4px';
    stage.appendChild(d);
    var times = [], last = performance.now(), gpu = '';
    function pct(a, q) { var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.min(b.length - 1, Math.floor(b.length * q))] || 0; }
    function tick(now) {
      times.push(now - last); last = now;
      if (times.length > 120) times.shift();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setInterval(function () {
      if (!gpu || gpu === 'unknown') gpu = gpuName();
      var c = document.getElementById('canvas');
      var med = pct(times, 0.5), p90 = pct(times, 0.9), fast = pct(times, 0.1);
      d.textContent =
        'frame ' + med.toFixed(1) + ' ms (90%: ' + p90.toFixed(1) + ' ms)\n' +
        'refresh ~' + (fast > 0 ? Math.round(1000 / fast) : 0) + ' Hz\n' +
        'canvas ' + (c ? c.width + 'x' + c.height : '?') + ' @' + (window.devicePixelRatio || 1).toFixed(2) + 'x\n' +
        (window.ssPerfGodot || 'game: starting') + '\n' +
        'gpu ' + gpu;
    }, 500);
  }

  function start() { makeStage(); css(); exitButton(); fullButton(); rotateScreen(); fullOnFirstTap(); perfReadout(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
