/* v1.1 ETSAO frame pacing (scripts/etsao.gd). The engine draws in
 * requestAnimationFrame; ETSAO sets window.ssPaceDiv = d and the engine is
 * handed every d-th screen refresh, counted in refreshes, never in time, so
 * 60 on a 120 Hz screen or 50 on 100 Hz is perfectly even (Godot's own
 * max_fps limiter counts time and jitters between 1 and 3 refreshes).
 * window.ssHz: the screen's refresh rate, measured all the time from a
 * separate refresh clock (lower quartile of the last 120 intervals), so a
 * phone that changes its rate is followed. */
(function () {
  if (window.ssPaceDiv !== undefined || typeof window.requestAnimationFrame !== 'function') return;
  var raf = window.requestAnimationFrame.bind(window);
  window.ssRawRAF = raf;
  window.ssPaceDiv = 1;
  window.ssHz = 0;
  window.requestAnimationFrame = function (cb) {
    var n = Math.max(1, window.ssPaceDiv | 0);
    if (n === 1) return raf(cb);
    var tick = function (ts) { if (--n > 0) raf(tick); else cb(ts); };
    return raf(tick);
  };
  var gaps = [], last = 0, count = 0, maxHz = 0;
  function clock(ts) {
    if (last) {
      var d = ts - last;
      if (d > 2 && d < 100) { gaps.push(d); if (gaps.length > 120) gaps.shift(); }
    }
    last = ts;
    if (++count % 30 === 0 && gaps.length >= 30) {
      var s = gaps.slice().sort(function (a, b) { return a - b; });
      var hz = 1000 / s[Math.floor(s.length * 0.25)];
      // never under 60 on a screen that has shown 60 or more (a busy page or
      // a paced game stretches the gaps; this clock is never paced itself)
      if (hz > maxHz) maxHz = hz;
      window.ssHz = (maxHz >= 58 && hz < 60) ? 60 : hz;
    }
    raf(clock);
  }
  raf(clock);
  document.addEventListener('visibilitychange', function () { last = 0; gaps = []; });
})();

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
    // Brief 012: the loading screen lives in the stage too, so it still shows
    // in full screen (the first tap on a phone goes full screen mid-load).
    var status = document.getElementById('status');
    if (status) stage.appendChild(status);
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
    // iPhone only (23 Dec 2026): a page can't turn an iPhone's screen, so with its rotation lock on this screen never goes
    // away. After a few seconds upright, say how to switch the lock off. Android turns itself and never gets this line.
    var help = null, helpTimer = 0;
    if (/iPhone|iPod/.test(navigator.userAgent)) {
      help = document.createElement('div');
      help.id = 'ss-rotate-help';
      help.style.cssText = 'display:none;max-width:320px;font-weight:400;font-size:16px;color:#c9c2ae';
      help.textContent = 'Screen not turning? Swipe down from the top right corner of your iPhone and tap the lock with the arrow around it, then turn your phone again.';
      d.appendChild(help);
    }
    var portrait = window.matchMedia('(orientation: portrait)');
    function update() {
      var show = isTouch && portrait.matches;
      d.style.display = show ? 'flex' : 'none';
      if (help) {
        clearTimeout(helpTimer);
        if (show) helpTimer = setTimeout(function () { help.style.display = 'block'; }, 3000);
        else help.style.display = 'none';
      }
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
        'refresh ~' + Math.round(window.ssHz || (fast > 0 ? 1000 / fast : 0)) + ' Hz (screen; frame line = game frames)\n' +
        'canvas ' + (c ? c.width + 'x' + c.height : '?') + ' @' + (window.devicePixelRatio || 1).toFixed(2) + 'x\n' +
        (window.ssPerfGodot || 'game: starting') + '\n' +
        'gpu ' + gpu;
    }, 500);
  }

  // Brief 021 (review 022 F4): closing the tab, going Back or switching away
  // mid-run banks the run like Exit does (window.ssBeforeExit is idempotent:
  // a banked run is never banked twice). Coming back to a banked run goes to
  // the menu, as the app does (window.ssPageBack).
  function bankOnHide() {
    function bank() { try { if (window.ssBeforeExit) window.ssBeforeExit(); } catch (e) {} }
    window.addEventListener('pagehide', bank);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') bank();
      else { try { if (window.ssPageBack) window.ssPageBack(); } catch (e) {} }
    });
  }

  function start() { makeStage(); css(); exitButton(); fullButton(); rotateScreen(); fullOnFirstTap(); perfReadout(); bankOnHide(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ===== Web ads (brief 009): Google's H5 Games Ads (Ad Placement API), TEST MODE.
 * Copies Orbit Rush brief 021 (www/index.html, Ads.web*). Setup per
 * support.google.com/adsense/answer/9955214 and developers.google.com/ad-placement:
 * adsbygoogle.js?client=... with data-ad-client, crossorigin, data-adbreak-test="on"
 * and data-ad-frequency-hint; the shim adBreak = adConfig = o => adsbygoogle.push(o).
 * - SS_ADS_CONFIG below is the one switch. enabled:false = Google's script never
 *   loads and Recharge always uses the game's 30-second wait.
 * - Nothing loads during boot or loading: the game calls ssAds.start() when its
 *   menu first shows (scripts/web_ads.gd).
 * - Consent: nothing is configured (adConfig) or requested (adBreak) until Google's
 *   consent message says consent data is ready (googlefc CONSENT_DATA_READY). With
 *   no consent message after consentWaitS, test mode goes on (Google's mock ads, no
 *   real ad requests); live mode shows no ads.
 * - Rewarded (Recharge): the game is told "offer" only when Google calls
 *   beforeReward; the refill is paid only on adViewed ("viewed").
 * - Interstitial ("next") at game over only, when the game's rules allow it.
 * - beforeAd / afterAd are passed to the game, which pauses a live run and turns
 *   its sound off while the ad shows.
 * - No fill, an ad blocker or an error: the game is told and uses the wait.
 * The Android app never loads this file (web export only). */
(function () {
  var SS_ADS_CONFIG = {
    enabled: false,                      // THE switch for web ads. OFF for the 18 Dec release (review 022 F1, Eugene 16 Dec); on again only with a real publisher ID and Google's consent message
    client: 'ca-pub-0000000000000000',   // PLACEHOLDER. Eugene enters the real AdSense publisher ID; agents never do
    test: true,                          // data-adbreak-test="on": Google's test ads. Off only after AdSense + H5 approval
    scriptUrl: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js',
    consentWaitS: 8,
    frequencyHintS: 60
  };
  var st = { started: false, allowed: false, ready: false, blocked: false, cmp: false,
             wantOffer: false, rewardOpen: false, showAdFn: null, offerId: 0,
             viewed: false, adOpen: false, ignoredReasks: 0 };
  function tell(name, detail) {
    try { if (window.ssAdsEvent) window.ssAdsEvent(name, detail || ''); } catch (e) {}
  }
  function log(m) { try { console.log('[ads] ' + m); } catch (e) {} }

  function start() {
    if (!SS_ADS_CONFIG.enabled || st.started) return false;
    st.started = true;
    window.adsbygoogle = window.adsbygoogle || [];
    window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o); };
    var fc = window.googlefc = window.googlefc || {};
    fc.callbackQueue = fc.callbackQueue || [];
    fc.callbackQueue.push({ CONSENT_DATA_READY: function () { st.cmp = true; allow(); } });
    try {
      var s = document.createElement('script');
      s.async = true;
      s.src = SS_ADS_CONFIG.scriptUrl + '?client=' + encodeURIComponent(SS_ADS_CONFIG.client);
      s.crossOrigin = 'anonymous';
      s.setAttribute('data-ad-client', SS_ADS_CONFIG.client);
      s.setAttribute('data-ad-frequency-hint', SS_ADS_CONFIG.frequencyHintS + 's');
      if (SS_ADS_CONFIG.test) s.setAttribute('data-adbreak-test', 'on');
      s.onerror = function () { st.blocked = true; log('ad script blocked or offline: Recharge uses the wait'); tell('no_offer'); };
      document.head.appendChild(s);
    } catch (e) { st.blocked = true; tell('no_offer'); }
    setTimeout(function () {
      if (st.cmp || st.allowed) return;
      // brief 021 (review 022 F7): say test ads go on only when allow() really runs
      if (SS_ADS_CONFIG.test) { if (allow()) log('no consent message loaded: test mode (mock ads) goes on'); else log('no consent message loaded: ad script blocked, no ads'); }
      else log('no consent message loaded: no web ads requested');
    }, SS_ADS_CONFIG.consentWaitS * 1000);
    return true;
  }

  // Consent is settled: only from here may anything be configured or requested.
  // Returns true when it configured ads now
  function allow() {
    if (st.allowed || st.blocked) return false;
    st.allowed = true;
    window.adConfig({
      preloadAdBreaks: 'on',
      sound: 'on',
      onReady: function () { st.ready = true; if (st.wantOffer) offerReward(); }
    });
    return true;
  }

  function beforeAd(kind) { st.adOpen = true; tell('before_ad', kind); }
  function afterAd() {
    st.adOpen = false; tell('after_ad');
    if (st.wantOffer && !st.rewardOpen) setTimeout(offerReward, 0);
  }

  // Ask Google for a rewarded ad; "offer" goes to the game only if one is there.
  function offerReward() {
    st.wantOffer = true;
    if (!st.allowed || !st.ready || st.blocked) { if (st.blocked) tell('no_offer'); return false; }
    if (st.rewardOpen || st.adOpen) return true;
    var id = ++st.offerId;
    st.rewardOpen = true; st.viewed = false;
    window.adBreak({
      type: 'reward', name: 'recharge',
      beforeAd: function () { beforeAd('reward'); },
      afterAd: afterAd,
      beforeReward: function (showAdFn) {
        if (id !== st.offerId) return;
        st.showAdFn = showAdFn; tell('offer');
      },
      adDismissed: function () { st.viewed = false; },
      adViewed: function () { st.viewed = true; tell('viewed'); },   // the only place a recharge is paid
      adBreakDone: function (info) {
        var status = (info && info.breakStatus) || '';
        log('reward break: ' + status);
        if (id !== st.offerId) return;
        var viewed = st.viewed;
        st.rewardOpen = false; st.showAdFn = null; st.viewed = false;
        if (viewed || status === 'dismissed') st.wantOffer = false;
        tell('reward_done', viewed ? 'viewed' : status);
        // another break (the interstitial) replaced the offer: ask again, once
        if (status === 'ignored' && st.ignoredReasks < 1) { st.ignoredReasks++; offerReward(); }
      }
    });
    return true;
  }

  // The player tapped Recharge with an offer on screen.
  function showReward() {
    if (!st.showAdFn) return false;
    var f = st.showAdFn; st.showAdFn = null; st.wantOffer = false;
    try { f(); return true; } catch (e) { log('rewarded show failed'); return false; }
  }

  // Game over, and the game's rules allow an interstitial.
  function next() {
    if (!st.allowed || !st.ready || st.blocked) return false;
    window.adBreak({
      type: 'next', name: 'game-over',
      beforeAd: function () { beforeAd('next'); },
      afterAd: afterAd,
      adBreakDone: function (info) { log('interstitial break: ' + ((info && info.breakStatus) || '')); }
    });
    return true;
  }

  window.ssAds = {
    start: start, offerReward: offerReward, showReward: showReward, next: next,
    testMode: function () { return SS_ADS_CONFIG.test; },
    state: function () { return JSON.stringify({ started: st.started, allowed: st.allowed, ready: st.ready, blocked: st.blocked, cmp: st.cmp }); }
  };
})();
