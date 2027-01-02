// Sends the three biggest games' downloads through a cheaper file host (Bunny), and keeps our own site as the spare.
// Netlify runs this before it publishes. It does nothing while FILES_HOST in netlify.toml is empty: that is the way back.
//   FILES_HOST=https://ets-files.b-cdn.net node tools/files-host.mjs        (add a folder to work on a copy)
// The pages, saves, forms and counter stay on our own address. The host copies each file from us the first time it is asked.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TYPES = { wasm: 'application/wasm', pck: 'application/octet-stream', bin: 'application/octet-stream', json: 'application/json' };

// Runs in the page before the game. Any trouble with the host, and the rest of the visit uses our own site.
function client(HOST, FOLDER, BR, TYPES) {
  const own = window.fetch.bind(window), br = new Set(BR);
  let down = false;
  const mine = (input) => {
    if (typeof input !== 'string') return '';
    const u = new URL(input, document.baseURI);
    return u.origin === location.origin && u.pathname.startsWith(FOLDER) && !u.search ? u.pathname : '';
  };
  const files = window.etsFiles = {
    get down() { return down; },
    lost() { down = true; },
    at(file, spare) { const p = mine(file); return p && !down && !spare ? HOST + p : new URL(file, document.baseURI).href; }
  };
  window.fetch = async (input, init) => {
    const p = mine(input), type = TYPES[p.split('.').pop()];
    if (!p || down || !type || !p.startsWith(FOLDER + 'build/')) return own(input, init);
    // Both games ask again with 'reload' after a download broke or stalled. A second try never goes back to the host.
    if (init?.cache === 'reload') { down = true; return own(input, init); }
    const packed = br.has(p.slice(FOLDER.length));
    let answer;
    try {
      // .br files are already packed tight. The host names the packing, and a browser only unpacks what is named.
      answer = await own(HOST + p + (packed ? '.br' : ''), { ...init, mode: 'cors', credentials: 'omit' });
      if (!answer.ok || !answer.body || (packed && answer.headers.get('content-encoding') !== 'br')) throw new Error('File host: ' + answer.status);
      return new Response(answer.body, { headers: { 'content-type': type } });
    } catch (error) {
      answer?.body?.cancel().catch(() => {});
      files.lost();
      if (init?.signal?.aborted) throw error;   // the game gave up waiting; its next try uses our own site
      return own(input, init);
    }
  };
}

// [what the game's page says today, what it says with a file host]. A game that changed its loading stops the publish here.
export const EDITS = {
  'solar-surfer': [
    ['url: new URL(file, document.baseURI).href, size, digest', 'url: etsFiles.at(file, retried.has(busy)), size, digest'],
    ['d.src = songs.get(file) || file;', 'd.src = songs.get(file) || etsFiles.at(file);'],
    ["deck.onerror = () => { if (deck === pending) message('Music'); };",
      "deck.onerror = () => { if (deck.file && !etsFiles.down && deck.src.startsWith(etsFiles.at(deck.file))) { etsFiles.lost(); deck.src = deck.file; resume(); return; } if (deck === pending) message('Music'); };"]
  ],
  'stop-the-spuds': [
    ['new URL(file, document.baseURI).href;\n            worker.postMessage([active, url, size, digest]);',
      'new URL(file, document.baseURI).href;\n            worker.postMessage([active, url, size, digest, etsFiles.at(file)]);'],
    ['self.onmessage = async ({data: [key, url, size, digest]}) => {', 'self.onmessage = async ({data: [key, url, size, digest, host]}) => {'],
    ['const response = await fetch(url, {signal: controller.signal});',
      'const response = await fetch(host, {signal: controller.signal}).then(r => r.ok ? r : Promise.reject(Error(r.status)))\n                    .catch(e => controller.signal.aborted ? Promise.reject(e) : fetch(url, {signal: controller.signal}));']
  ],
  'ebon-dawn': [
    ["im.onload=resolve;im.onerror=()=>reject(new Error('Unreadable image'))\n })\n im.src=url",
      "im.onload=resolve;im.onerror=()=>{if(im.crossOrigin){etsFiles.lost();im.removeAttribute('crossorigin');im.src=url}else reject(new Error('Unreadable image'))}\n })\n const from=/^build\\//.test(url)?etsFiles.at(url):url\n if(from.startsWith('http')&&!etsFiles.down)im.crossOrigin='anonymous'\n im.src=from"]
  ]
};

export function page(game, html, host, packed) {
  for (const [from, to] of EDITS[game]) {
    if (html.split(from).length !== 2) throw new Error(game + ' changed how it loads: update tools/files-host.mjs near "' + from.slice(0, 60) + '"');
    html = html.replace(from, () => to);
  }
  const script = '<link rel="preconnect" href="' + host + '" crossorigin><script id="ets-files">(' + client + ')('
    + [host, '/play/' + game + '/', packed, TYPES].map(v => JSON.stringify(v)).join(',') + ')</script>';
  if (html.split('<head>').length !== 2) throw new Error(game + ': no <head>');
  return html.replace('<head>', () => '<head>' + script);
}

export function run(root, host) {
  if (!host) return [];
  if (!/^https:\/\/[a-z0-9.-]+$/.test(host) && !/^http:\/\/localhost:\d+$/.test(host)) throw new Error('FILES_HOST must be an https address with nothing after the name');
  return Object.keys(EDITS).map(game => {
    const dir = path.join(root, 'play', game), file = path.join(dir, 'index.html');
    const packed = fs.readdirSync(path.join(dir, 'build')).filter(f => /\.(wasm|pck|bin)\.br$/.test(f)).map(f => 'build/' + f.slice(0, -3));
    fs.writeFileSync(file, page(game, fs.readFileSync(file, 'utf8'), host, packed));
    return game;
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const host = process.env.FILES_HOST || '', done = run(process.argv[2] || fileURLToPath(new URL('..', import.meta.url)), host);
  console.log(done.length ? done.join(', ') + ' download from ' + host : 'No file host: every file comes from our own site');
}
