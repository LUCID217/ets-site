import https from 'node:https';
import { createHash } from 'node:crypto';
import { brotliDecompressSync } from 'node:zlib';
const get = u => new Promise((ok, no) => https.get(u, { headers: { 'accept-encoding': 'gzip, deflate, br, zstd', 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1' } }, r => { const c = []; r.on('data', d => c.push(d)); r.on('end', () => ok([r, Buffer.concat(c)])); r.on('error', no); }).on('error', no));
export default async (req) => {
  const base = new URL(req.url).origin + '/play/stop-the-spuds/', out = [];
  const name = new URL(req.url).searchParams.get('n').replace(/[^a-z0-9-]/g, '');
  for (const f of ['.js', '.wasm.bin', '.pck.bin']) {
    const [r, b] = await get(base + 'build/' + name + f); let open;
    try { open = brotliDecompressSync(b); } catch (e) { open = Buffer.alloc(0); }
    out.push([r.statusCode, f, r.headers['content-type'], r.headers['content-encoding'], 'wire ' + b.length, 'opens to ' + open.length, createHash('sha256').update(open).digest('hex').slice(0, 16), r.headers['cache-control'], r.headers['cache-status']].join(' | '));
  }
  return new Response(out.join('\n'), { headers: { 'content-type': 'text/plain' } });
};
export const config = { path: '/api/check-temp' };
