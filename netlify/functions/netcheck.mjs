// TEMPORARY. Reads this deploy's own Solar Surfer files over the public
// address as a Brotli browser would, and reports what came down the wire.
import https from 'node:https'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto';
const get = (u, ae) => new Promise((ok, no) => { const t = Date.now(); https.get(u, { headers: { 'accept-encoding': ae, 'user-agent': 'Mozilla/5.0 Chrome/159 netcheck' } }, r => {
  const c = []; r.on('data', d => c.push(d)); r.on('error', no); r.on('end', () => { const b = Buffer.concat(c); const e = r.headers['content-encoding']; let full;
    try { full = e === 'br' ? zlib.brotliDecompressSync(b) : e === 'gzip' ? zlib.gunzipSync(b) : b; } catch (x) { return ok('BAD BODY ' + x); }
    ok([r.statusCode, 'enc=' + e, 'type=' + r.headers['content-type'], 'len=' + r.headers['content-length'], 'vary=' + r.headers.vary, 'cc=' + r.headers['cache-control'], 'cache=' + r.headers['cache-status'], 'wire=' + b.length, 'full=' + full.length, 'sha=' + createHash('sha256').update(full).digest('hex').slice(0, 16), (Date.now() - t) + 'ms'].join(' | ')); }); }).on('error', no); });
export default async (req) => { const base = new URL('/play/solar-surfer/build/', req.url); const id = (await (await fetch(new URL('BUILD_ID', base))).text()).trim(); const L = [];
  for (const [f, ae] of [['wasm', 'gzip, deflate, br, zstd'], ['wasm', 'gzip, deflate, br, zstd'], ['wasm', 'gzip, deflate'], ['wasm', 'gzip, deflate, br'], ['pck', 'gzip, deflate, br, zstd'], ['pck', 'gzip'], ['js', 'gzip, deflate, br, zstd'], ['js', 'identity'], ['audio.worklet.js', 'gzip, deflate, br']])
    try { L.push(f + ' [' + ae + '] ' + await get(new URL('ss-' + id + '.' + f, base), ae)); } catch (e) { L.push(f + ' ERR ' + e); }
  for (const f of ['wasm','pck','js']) try { L.push('LIVE ' + f + ' ' + await get('https://ebontidestudios.com/play/solar-surfer/build/ss-5b8826e06d.' + f, 'gzip, deflate, br, zstd')); L.push('PLAIN ' + f + ' ' + await get(new URL('ss-' + id + '.' + f + '?plain=1', base), 'gzip, deflate, br, zstd')); } catch (e) { L.push('ERR ' + e); }
  return new Response(L.join('\n') + '\nDONE', { headers: { 'content-type': 'text/plain', 'cache-control': 'no-store' } }); };
export const config = { path: '/play/solar-surfer/netcheck' };
