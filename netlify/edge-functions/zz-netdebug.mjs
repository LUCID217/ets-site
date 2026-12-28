export default async (request) => {
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  const out = { headers: Object.fromEntries([...request.headers].filter(([k]) => /encod|via|user-agent$/.test(k))) };
  try {
    const r = await fetch(new URL('/play/solar-surfer/build/ss-' + id + '.js.br', url));
    out.br = [r.status, ...[...r.headers].map(h => h.join(': '))];
    const body = await r.arrayBuffer(); out.len = body.byteLength;
    if (url.searchParams.has('send')) return new Response(body, { headers: { 'content-type': 'text/javascript', 'content-encoding': 'br', 'vary': 'Accept-Encoding' } });
  } catch (e) { out.error = String(e); }
  return Response.json(out);
};
export const config = { path: '/play/solar-surfer/netdebug' };
