// Solar Surfer: send the engine and the first pack in their Brotli form.
// The build puts <file>.br beside the big files. Netlify ignores such files,
// and a Content-Encoding header in netlify.toml has no effect, so this swaps
// the body and names the encoding. The answer is kept in Netlify's cache, so
// it rarely runs. Anything unexpected falls through to the plain file.
const TYPES = { wasm: 'application/wasm', js: 'text/javascript; charset=utf-8', pck: 'application/octet-stream' };

export default async (request) => {
  const url = new URL(request.url);
  const type = TYPES[url.pathname.split('.').pop()];
  const accepts = /(^|,)\s*br\s*(;\s*q=(?!0(\.0*)?\s*(,|$))[^,]*)?(,|$)/i.test(request.headers.get('accept-encoding') || '');
  if (!type || !accepts || request.headers.has('range') || url.searchParams.has('plain')) return;
  const packed = await fetch(new URL(url.pathname + '.br', url));
  if (!packed.ok || !packed.body || packed.headers.has('content-encoding')
    || (packed.headers.get('content-type') || '').includes('text/html')) {
    await packed.body?.cancel();
    return;
  }
  const headers = new Headers({
    'Content-Type': type,
    'Content-Encoding': 'br',
    'Vary': 'Accept-Encoding',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Netlify-CDN-Cache-Control': 'public, durable, max-age=31536000, immutable',
  });
  const length = packed.headers.get('content-length');
  if (length) headers.set('Content-Length', length);
  return new Response(packed.body, { headers });
};

export const config = {
  path: ['/play/solar-surfer/build/ss-:build([0-9a-f]+).wasm', '/play/solar-surfer/build/ss-:build([0-9a-f]+).pck', '/play/solar-surfer/build/ss-:build([0-9a-f]+).js'],
  method: 'GET',
  cache: 'manual',
  onError: 'bypass',
};
