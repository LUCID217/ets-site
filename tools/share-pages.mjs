// Makes the pages an app reads when one of our links is posted, so each game shows its own picture and words.
//   node tools/share-pages.mjs
// share/<id>.html         = go.html (the short addresses: /orbit, /monster, /solar)
// games/<id>/index.html   = games/game.html (the game's own page)
// Both are copies with only the title, words and picture changed. Run it again after changing go.html, games/game.html
// or the list below; tests/share-pages.test.mjs fails if a copy is out of date.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const root = new URL('..', import.meta.url).pathname, site = 'https://ebontidestudios.com';
export const PAGES = [
  { id: 'orbit-rush', short: 'orbit', title: 'Orbit Rush: play free in your browser', text: 'Let go at the right moment and land on the next planet. One tap, no download.' },
  { id: 'solar-surfer', short: 'solar', title: 'Solar Surfer: play free in your browser', text: 'Surf the solar winds across the stars and see how far you can go. No download.' },
  { id: 'monster-fusion-tycoon', short: 'monster', title: 'Monster Fusion Tycoon: play free in your browser', text: 'Fuse two monsters and find out what hatches. 375 species to discover, no download.' },
  { id: 'ebon-dawn', short: 'dawn', title: 'Ebon Dawn: play free in your browser', text: 'Two men, one night, and the Pack is coming up the rocks. Make it to dawn. No download.' }
];
export function make(source, p, url) {
  const one = (html, pattern, value) => { if (html.match(new RegExp(pattern, 'g'))?.length !== 1) throw Error(pattern); return html.replace(new RegExp(pattern), () => value); };
  let h = one(source, '<title>.*?</title>', `<title>${p.title}</title>`);
  h = one(h, '<meta name="description".*?>', `<meta name="description" content="${p.text}">`);
  h = one(h, '<meta property="og:title".*?>', `<meta property="og:title" content="${p.title}">`);
  h = h.replace(/<meta property="og:description".*?>\n/, '');
  return one(h, '<meta property="og:image".*?>', [
    `<meta property="og:description" content="${p.text}">`, `<meta property="og:url" content="${site}${url}">`,
    `<meta property="og:image" content="${site}/assets/img/og-${p.id}.jpg">`, '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">'].join('\n'));
}
export const files = p => [[`share/${p.id}.html`, 'go.html', '/' + p.short], [`games/${p.id}/index.html`, 'games/game.html', `/games/${p.id}/`]];
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  for (const p of PAGES) for (const [to, from, url] of files(p)) {
    fs.mkdirSync(root + to.replace(/[^/]+$/, ''), { recursive: true });
    fs.writeFileSync(root + to, make(fs.readFileSync(root + from, 'utf8'), p, url));
  }
