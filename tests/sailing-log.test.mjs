import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../play/solar-surfer/ss-web.js', import.meta.url), 'utf8');

function page(search, saved = new Map(), bufferedFailure = '') {
  let now = 0;
  const globalListeners = {};
  const documentListeners = {};
  const window = {
    ssLoad: { failureReason: () => bufferedFailure },
    matchMedia: () => ({ matches: false }),
    addEventListener: (name, callback) => { globalListeners[name] = callback; },
  };
  const document = {
    readyState: 'loading',
    addEventListener: (name, callback) => { documentListeners[name] = callback; },
  };
  runInNewContext(source, {
    window,
    document,
    location: { search },
    URLSearchParams,
    performance: { now: () => now },
    sessionStorage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => { saved.set(key, value); },
    },
  });
  return {
    log: window.ssSailingLog,
    report: () => JSON.parse(JSON.stringify(window.ssSailingLog.report())),
    advance: ms => { now += ms; },
    fire: (name, detail) => globalListeners[name]?.({ detail }),
    visibility: (visibilityState) => {
      document.visibilityState = visibilityState;
      documentListeners.visibilitychange();
    },
  };
}

test('the log is opt-in and ignores test or autoplay pages', () => {
  const saved = new Map();
  for (const search of ['', '?playtest=0', '?playtest=1&test=1', '?playtest=1&autoplay=1']) {
    assert.equal(page(search, saved).log, undefined);
  }
  assert.equal(saved.size, 0);
});

test('run events distinguish retries, hide and quit from death', () => {
  const game = page('?playtest=1');
  const { log } = game;
  log.record('play_click');
  log.beginRun();
  log.beginRun();
  log.record('first_swipe');
  log.record('first_swipe');
  log.record('first_free_boost');
  log.record('first_free_boost');
  game.visibility('hidden');
  game.fire('pagehide');
  game.fire('pageshow');
  game.visibility('visible');
  game.advance(4100);
  log.record('death');
  log.record('quit');
  log.record('retry');
  log.record('retry');
  log.beginRun();
  game.advance(7400);
  log.record('quit');
  const { counts, recentRuns } = game.report();
  assert.deepEqual(counts, {
    play_page_opened: 1, play_click: 1, first_controllable_frame: 2,
    first_swipe: 1, first_free_boost: 1, page_hide: 1, death: 1, retry: 1, quit: 1,
  });
  assert.deepEqual(recentRuns.map(run => [run.number, run.outcome, run.durationSeconds]), [
    [1, 'death', 4],
    [2, 'quit', 7],
  ]);
});

test('reports a fourth run within ten minutes and keeps anonymous totals on reload', () => {
  const saved = new Map([['some-game-save', 'original']]);
  const first = page('?playtest=1', saved);
  for (let i = 0; i < 4; i += 1) {
    first.log.beginRun();
    first.advance(75000);
    first.log.record('death');
    first.log.record('retry');
  }
  const restored = page('?playtest=1', saved);
  assert.equal(restored.report().fourthRunWithinTenMinutes, true);
  assert.equal(restored.report().counts.first_controllable_frame, 4);
  assert.equal(restored.report().counts.play_page_opened, 2);
  restored.log.reset();
  assert.deepEqual(restored.report().counts, {});
  assert.equal(saved.get('some-game-save'), 'original');
});

test('loader failures count separately, once per load, with a fixed reason list', () => {
  const game = page('?playtest=1', new Map(), 'webgl2_unavailable');
  game.fire('ss:loader-failure', { reason: 'webgl2_unavailable' });
  assert.deepEqual(game.report().counts, { play_page_opened: 1, loader_failure: 1 });
  assert.deepEqual(game.report().loaderFailures, { webgl2_unavailable: 1 });
  const next = page('?playtest=1');
  next.fire('ss:loader-failure', { reason: '<untrusted technical text>' });
  assert.deepEqual(next.report().loaderFailures, { other: 1 });
});
