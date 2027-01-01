// The visit counter loses nobody when players arrive together, and turns away one address sending far too many.
// Run from the repo root:  node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { addOne, addUp, dayOf, MAX_KEYS } from '../netlify/functions/shared.mjs';

// Blobs as Netlify runs it: every call takes time, and a conditional write is refused if the drawer changed.
function blobs(wait = () => 5 + Math.random() * 20) {
  const all = new Map(); let n = 0;
  const pause = () => new Promise(r => setTimeout(r, wait()));
  return { all,
    async getWithMetadata(k) { await pause(); const b = all.get(k); await pause(); return b ? { data: JSON.parse(b.body), etag: b.etag, metadata: {} } : null; },
    async setJSON(k, v, o = {}) { await pause(); const b = all.get(k);
      if (o.onlyIfNew ? b : o.onlyIfMatch !== (b && b.etag)) return { modified: false };
      all.set(k, { body: JSON.stringify(v), etag: 'e' + ++n }); await pause(); return { modified: true, etag: 'e' + n }; } };
}
const totals = store => { const days = {}; for (const [k, b] of store.all) addUp(days[dayOf(k)] ||= {}, JSON.parse(b.body)); return days; };

test('500 players at the same instant are 500 players', async () => {
  const s = blobs();
  await Promise.all(Array.from({ length: 500 }, (_, i) => addOne(s, '2027-01-08', ['new|-|-|-|' + (i % 2 ? 'orbit-rush' : 'ebon-dawn'), 'new|-|-|-|all'])));
  assert.deepEqual(totals(s), { '2027-01-08': { 'new|-|-|-|orbit-rush': 250, 'new|-|-|-|ebon-dawn': 250, 'new|-|-|-|all': 500 } });
});

test('a quiet day stays in the one drawer it always had, and adds to what is there', async () => {
  const s = blobs(() => 0); s.all.set('d/2027-01-08', { body: '{"visit|direct|AU|en|-":7}', etag: 'old' });
  for (let i = 0; i < 5; i++) await addOne(s, '2027-01-08', ['visit|direct|AU|en|-']);
  assert.deepEqual([...s.all.keys()], ['d/2027-01-08']);
  assert.equal(totals(s)['2027-01-08']['visit|direct|AU|en|-'], 12);
});

test('a hit that clashes every time still gets a drawer of its own', async () => {
  const s = blobs(() => 0), real = s.setJSON;
  s.setJSON = async (k, v, o) => k.includes('.x') ? real(k, v, o) : { modified: false };
  assert.match(await addOne(s, '2027-01-08', ['play|tiktok|AU|en|orbit-rush']), /^d\/2027-01-08\.x/);
  assert.equal(totals(s)['2027-01-08']['play|tiktok|AU|en|orbit-rush'], 1);
});

test('made-up names cannot fill a drawer for ever, and a full one still counts the names it knows', async () => {
  const s = blobs(() => 0), full = Object.fromEntries(Array.from({ length: MAX_KEYS }, (_, i) => ['k' + i, 1]));
  s.all.set('d/2027-01-08', { body: JSON.stringify(full), etag: 'f' });
  await addOne(s, '2027-01-08', ['k0', 'another']);
  const day = totals(s)['2027-01-08']; assert.equal(day.k0, 2); assert.equal(day.another, undefined);
});

test('one address is limited, far above what a busy clip on a shared phone network brings', () => {
  const hit = fs.readFileSync(new URL('../netlify/functions/hit.mjs', import.meta.url), 'utf8');
  assert.match(hit, /rateLimit: \{ windowLimit: 300, windowSize: 60, aggregateBy: \['ip', 'domain'\] \}/);
});
