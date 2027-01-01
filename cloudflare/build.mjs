// Makes .cloudflare-site/, the folder Cloudflare serves, from the same files Netlify serves today.
// One source for both hosts: the rules come from _redirects, _headers and netlify.toml, never from a second copy.
// Run from the repo root:  node cloudflare/build.mjs     (wrangler runs it by itself before it publishes)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const OUT = path.join(ROOT, '.cloudflare-site');
// Only these are published. A new folder in the repo stays private until somebody adds it here.
export const PUBLIC = ['404.html', 'ads.txt', 'app-ads.txt', 'assets', 'games', 'go.html', 'index.html', 'links', 'media', 'play', 'privacy',
  'robots.txt', 'share', 'spuds.html', 'stats', 'thanks.html', 'world', 'preview'];
// Cloudflare's own limits on the free plan.
const MAX_FILE = 25 * 1024 * 1024, MAX_FILES = 20000;

const words = text => text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => l.split(/\s+/));
export const isPrivate = (rel, rules) => rules.some(r => r.endsWith('/*') ? ('/' + rel).startsWith(r.slice(0, -1)) : '/' + rel === r);
export const privateRules = redirects => words(redirects).filter(w => w[2] === '404!').map(w => w[0]);

// Netlify serves a real file before a rule; Cloudflare runs the rule first. So "page not found" rules become files that
// are never copied, and /games/* goes: every game has a page of its own, and any other name gets the 404 page.
export function redirects(text) {
  const out = [];
  for (const [from, to, code] of words(text)) {
    if (code === '404!' || from === '/games/*') continue;
    // Cloudflare serves /share/x.html at /share/x, and a rule must name that address or the visitor is sent on once more.
    const goal = code === '200' ? to.replace(/^\/spuds\.html$/, '/share/stop-the-spuds.html').replace(/\.html$/, '') : to;
    for (const f of from.endsWith('/*') || from.endsWith('/') ? [from] : [from, from + '/']) out.push(f + ' ' + goal + ' ' + code);
  }
  const open = l => l.split(' ')[0].endsWith('*');   // Cloudflare wants the exact addresses first
  return [...new Set(out)].sort((a, b) => open(a) - open(b)).join('\n') + '\n';
}

export function headers(headersFile, toml) {
  let out = headersFile.trim() + '\n';
  for (const block of toml.split('[[headers]]').slice(1)) {
    const at = /^\s*for = "(.+)"/m.exec(block)[1];
    const values = [...block.split('[headers.values]')[1].matchAll(/^\s*([A-Za-z-]+) = "(.*)"$/gm)];
    if (!values.length) throw new Error('No headers read for ' + at);
    out += '\n' + at + '\n' + values.map(v => '  ' + v[1] + ': ' + v[2] + '\n').join('');
  }
  // Test copies must never turn up in a search.
  return out + '\nhttps://:name.:account.workers.dev/*\n  X-Robots-Tag: noindex\n';
}

// Netlify takes a form post on any page; Cloudflare has no form service, so the same forms post to /api/form.
const POSTS = [[/\baction="\/thanks\.html"/g, 'action="/api/form"'], ["fetch('/', { method: 'POST'", "fetch('/api/form', { method: 'POST'"],
  ['fetch(CONFIG.CREW_SITE+"/",{method:"POST"', 'fetch(CONFIG.CREW_SITE+"/api/form",{method:"POST"']];
export const forms = text => POSTS.reduce((t, [a, b]) => t.replaceAll(a, b), text);

// The privacy pages name who serves the site and where a form goes. On Cloudflare that is Cloudflare, and the studio's own inbox.
const HOST = [
  ['stored by our website host, Netlify, Inc., which may process', 'sent to our inbox by our website host, Cloudflare, Inc., and kept there by our email provider, Google. Both may process'],
  ['los guarda nuestro proveedor de hosting, Netlify, Inc., que puede procesar', 'los envía a nuestro correo nuestro proveedor de hosting, Cloudflare, Inc., y los guarda allí Google, nuestro proveedor de correo. Ambos pueden procesar'],
  ['são armazenados pela nossa hospedagem, Netlify, Inc., que pode processar', 'são enviados ao nosso e-mail pela nossa hospedagem, Cloudflare, Inc., e guardados lá pelo Google, nosso provedor de e-mail. Ambos podem processar'],
  ['disimpan oleh penyedia hosting kami, Netlify, Inc., yang mungkin memproses', 'dikirim ke email kami oleh penyedia hosting kami, Cloudflare, Inc., dan disimpan di sana oleh Google, penyedia email kami. Keduanya mungkin memproses'],
  ['itinatago ng aming website host, ang Netlify, Inc., na maaaring magproseso', 'ipinapadala sa email namin ng aming website host, ang Cloudflare, Inc., at itinatago roon ng Google, ang aming email provider. Maaaring magproseso ang dalawa'],
  ['Netlify', 'Cloudflare']
];
const named = /^(privacy\/.*\.html|assets\/i18n\.js)$/;
export const host = (rel, text) => named.test(rel) ? HOST.reduce((t, [a, b]) => t.replaceAll(a, b), text) : text;

export function build(root = ROOT, out = OUT) {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  const hide = privateRules(read('_redirects'));
  fs.rmSync(out, { recursive: true, force: true });
  let count = 0, bytes = 0; const posts = [], sizes = {};
  const copy = rel => {
    const from = path.join(root, rel), to = path.join(out, rel), s = fs.lstatSync(from);
    if (s.isSymbolicLink() || path.basename(rel).startsWith('.') || isPrivate(rel, hide)) return;
    if (s.isDirectory()) { for (const f of fs.readdirSync(from)) copy(rel + '/' + f); return; }
    if (s.size > MAX_FILE) throw new Error(rel + ' is ' + s.size + ' bytes; Cloudflare takes files up to ' + MAX_FILE);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    const text = /\.(html|js)$/.test(rel) && !/\/build\//.test(rel) ? fs.readFileSync(from, 'utf8') : null, changed = text && host(rel, forms(text));
    if (text !== changed) { posts.push(rel); fs.writeFileSync(to, changed); } else fs.copyFileSync(from, to);
    if (/\.(mp4|m4a|mp3)$/.test(rel)) sizes['/' + rel] = s.size;
    count++; bytes += s.size;
  };
  for (const p of PUBLIC) if (fs.existsSync(path.join(root, p))) copy(p);
  // /spuds serves spuds.html, and a Cloudflare rule can't point an address at itself, so it gets a copy beside the other share pages.
  fs.copyFileSync(path.join(root, 'spuds.html'), path.join(out, 'share/stop-the-spuds.html')); count++;
  if (count > MAX_FILES) throw new Error(count + ' files; Cloudflare takes ' + MAX_FILES);
  for (const must of ['index.html', 'assets/site.js', 'play/orbit-rush/index.html']) if (!posts.includes(must)) throw new Error('The form in ' + must + ' changed: update POSTS');
  fs.writeFileSync(path.join(out, '_redirects'), redirects(read('_redirects')));
  fs.writeFileSync(path.join(out, '_headers'), headers(read('_headers'), read('netlify.toml')));
  return { count, bytes, posts, sizes };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = build();
  // worker.mjs needs each film's size to cut a part out of it, and Cloudflare doesn't tell it.
  fs.writeFileSync(path.join(ROOT, 'cloudflare/sizes.json'), JSON.stringify(r.sizes, null, 1) + '\n');
  console.log(r.count + ' files, ' + (r.bytes / 1e6).toFixed(0) + ' MB, ready for Cloudflare');
}
