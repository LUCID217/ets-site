// Turns the Ebon Dawn repo into this site's play/ebon-dawn/ (tools/week.sh add ebon-dawn <repo> runs it).
//   node tools/ebon-dawn.mjs <repo> <folder to fill>
// The page is the game's own light build. Its paintings go in build/<hash>/ so a browser can keep them for a year,
// and only the ones the page asks for are copied.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const [repo, out] = process.argv.slice(2), read = f => fs.readFileSync(path.join(repo, f));
const nights = String(read('src/campaign.js')).match(/\bconst openNights\s*=\s*(\d+)/);
if (!nights) throw Error('Cannot tell how many nights are open: the site only promises one.');
if (+nights[1] !== 1) throw Error(`${nights[1]} nights are open, but the site's words say one night. Change the words in assets/games.js first.`);
let page = String(read('play/index.html'));
const names = Object.keys(JSON.parse(read('src/webp/sizes.json')));
const files = names.flatMap(n => [['webp', n + '.webp'], ['art', n + '.webp'], ['art', n + '.avif']]).filter(([d, f]) => fs.existsSync(path.join(repo, 'src', d, f)));
const hash = createHash('sha256');
for (const [d, f] of files) hash.update(d + f).update(read(`src/${d}/${f}`));
const id = hash.digest('hex').slice(0, 12), count = page.split("'../src/").length - 1;
if (!count) throw Error('The page no longer asks for its pictures the way this tool knows.');
page = page.replaceAll("'../src/", `'build/${id}/`);
if (/["'(]\.\.\//.test(page)) throw Error('The page still asks for a file outside its folder.');
page = page.replace('<title>', () => `<link rel="icon" type="image/png" href="icon.png">
<link rel="apple-touch-icon" href="icon.png">
<meta name="description" content="Two men, one night, and the Pack is coming up the rocks. Make it to dawn.">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Ebon Dawn">
<title>`);
fs.rmSync(path.join(out, 'build'), { recursive: true, force: true });
for (const [d, f] of files) { const to = path.join(out, 'build', id, d, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(repo, 'src', d, f), to); }
fs.writeFileSync(path.join(out, 'index.html'), page);
console.log(`Ebon Dawn: ${files.length} pictures in build/${id}`);
