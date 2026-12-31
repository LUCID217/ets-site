self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(clients.claim()))
let free=0
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),m=u.pathname.match(/^\/preview\/check\/slow\/(.*)$/);if(!m)return
 e.respondWith((async()=>{const p=m[1]||'index.html',r=await fetch('/play/ebon-dawn/'+(p==='index.html'?'':p));if(!r.ok)return r
  let b=new Uint8Array(await r.arrayBuffer());if(p==='index.html'&&u.search.includes('fix')){let s=new TextDecoder().decode(b);const a="function requestPicture(name){\n";if(!s.includes(a))throw Error('no');s=s.replace(a,()=>a+" if(!embedded&&!courtReady&&!loaded[name]&&!fastCourt[name])return loaded[name]=fastReady.then(()=>{loaded[name]=null;return requestPicture(name)})\n");b=new TextEncoder().encode(s)}
  const page=p==='index.html',ratio=page?754416/1188743:1,rate=125000/ratio
  const wait=page?450:150;let at=0,t=Math.max(Date.now()+wait,free)
  return new Response(new ReadableStream({async pull(c){if(at>=b.length){c.close();return}const n=b.subarray(at,at+12000);at+=n.length
    t=Math.max(t,free)+n.length/rate*1000;free=t;const d=t-Date.now();if(d>0)await new Promise(r=>setTimeout(r,d));c.enqueue(n)}},{highWaterMark:0}),{headers:{'content-type':page?'text/html; charset=utf-8':r.headers.get('content-type')}})})())})
