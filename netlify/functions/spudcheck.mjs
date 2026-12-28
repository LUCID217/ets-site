// TEMPORARY, preview only. Reads this deploy's own Spuds files as a Brotli browser would.
import https from 'node:https'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto';
const get = (u, ae) => new Promise((ok, no) => { const t = Date.now(); https.get(u, { headers: { 'accept-encoding': ae, 'user-agent': 'Mozilla/5.0 Chrome/159 check' } }, r => {
  const c = []; r.on('data', d => c.push(d)); r.on('error', no); r.on('end', () => { const b = Buffer.concat(c), e = r.headers['content-encoding']; let full;
    try { full = e === 'br' ? zlib.brotliDecompressSync(b) : b; if (full[0] === 0x1f) full = zlib.gunzipSync(full); } catch (x) { return ok('BAD BODY ' + x); }
    ok([r.statusCode, 'enc=' + e, 'wire=' + b.length, 'full=' + full.length, 'sha=' + createHash('sha256').update(full).digest('hex').slice(0, 16), 'cc=' + r.headers['cache-control'], 'cache=' + r.headers['cache-status'], (Date.now() - t) + 'ms'].join(' | ')); }); }).on('error', no); });
export default async (req) => { const L = [];
  for (const ae of ['gzip, deflate, br, zstd', 'gzip']) for (const f of ['js', 'wasm.bin', 'pck.bin'])
    try { L.push(f + ' [' + ae + '] ' + await get(new URL('/preview/spuds-fast-7k3q/build/sts-b7e1e785d6.' + f, req.url), ae)); } catch (e) { L.push(f + ' ERR ' + e); }
  return new Response(L.join('\n') + '\nDONE', { headers: { 'content-type': 'text/plain', 'cache-control': 'no-store' } }); };
export const config = { path: '/preview/spudcheck' };
