// Solar Surfer: send the engine and the first pack in their Brotli form.
// The build puts <file>.br beside the big files, which Netlify would ignore.
// This swaps them in for browsers that take Brotli and names the encoding.
// Measured 29 Dec 2026: engine 9.1 to 6.9 MB. Netlify caches the answer, so
// it rarely runs. Anything unexpected falls through to the plain file.
const TYPES = { wasm: 'application/wasm', js: 'text/javascript; charset=utf-8', pck: 'application/octet-stream' };

export default async (request) => {
  const url = new URL(request.url);
  const type = TYPES[url.pathname.split('.').pop()];
  const accepts = /(^|,)\s*br\s*(;\s*q=(?!0(\.0*)?\s*(,|$))[^,]*)?(,|$)/i.test(request.headers.get('accept-encoding') || '');
  if (!type || !accepts || request.headers.has('range')) return;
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
  path: ['/play/solar-surfer/build/ss-:build([0-9a-f]+).wasm', '/play/solar-surfer/build/ss-:build([0-9a-f]+).pck', '/play/solar-surfer/build/ss-:build([0-9a-f]+).js',
    '/play/solar-surfer/build/engine-:build([0-9a-f]+).wasm'],
  method: 'GET',
  cache: 'manual',
  onError: 'bypass',
};
