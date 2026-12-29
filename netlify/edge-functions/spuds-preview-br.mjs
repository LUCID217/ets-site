// PREVIEW ONLY. Stop the Spuds: send the engine and first pack in their Brotli form.
// Same approach as solar-surfer-br.mjs on release/ss-lit-space.
const TYPES = { bin: 'application/octet-stream', js: 'text/javascript; charset=utf-8' };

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
    'X-Robots-Tag': 'noindex',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Netlify-CDN-Cache-Control': 'public, durable, max-age=31536000, immutable',
  });
  const length = packed.headers.get('content-length');
  if (length) headers.set('Content-Length', length);
  return new Response(packed.body, { headers });
};

export const config = {
  path: ['/preview/spuds-fast-7k3q/build/sts-:build([0-9a-f]+).js', '/preview/spuds-fast-7k3q/build/sts-:build([0-9a-f]+).wasm.bin', '/preview/spuds-fast-7k3q/build/sts-:build([0-9a-f]+).pck.bin'],
  method: 'GET',
  cache: 'manual',
  onError: 'bypass',
};
