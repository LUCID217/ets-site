// Puts the players-per-day count (tools/players.js) into a game's page, or refreshes the one that is there. Also puts in Today (below).
//   node tools/players.mjs play/orbit-rush [more folders]      tools/week.sh add runs it for every build
// It goes inside the page, before the game's own first script: no extra file to load, and it sees whether there was a
// save before the game makes one. Only pages on this site get it; the games' own repos and other stores don't.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OPEN = '<script id="ets-players">', CLOSE = '</script>\n';
export const block = () => OPEN + fs.readFileSync(new URL('./players.js', import.meta.url), 'utf8').trim() + CLOSE;
export function putIn(page) {
  const at = page.indexOf(OPEN);
  if (at >= 0) page = page.slice(0, at) + page.slice(page.indexOf(CLOSE, at) + CLOSE.length);
  const first = page.search(/<script[\s>]/);
  if (first < 0) throw Error('The page has no script to go before.');
  return page.slice(0, first) + block() + page.slice(first);
}
// Today, at the end of a run (tools/today.js): only in the two games whose pages have somewhere to put it. It goes
// right behind the count: a script after the game's own would make the page wait for the game's first frames before it
// counts as loaded (0.7 s on a slow phone, measured). It does nothing until then anyway.
const TODAY = '<script id="ets-today-js">', HAS_TODAY = ['orbit-rush', 'monster-fusion-tycoon'];
export const todayBlock = () => TODAY + fs.readFileSync(new URL('./today.js', import.meta.url), 'utf8')
  .replace(/^\/\*[\s\S]*?\*\/\s*/, '').replace(/^\s*\/\/.*\n/gm, '').trim() + CLOSE;   // its notes stay here
export function putToday(page, game) {
  const at = page.indexOf(TODAY);
  if (at >= 0) page = page.slice(0, at) + page.slice(page.indexOf(CLOSE, at) + CLOSE.length);
  if (!HAS_TODAY.includes(game)) return page;
  const end = page.indexOf(CLOSE, page.indexOf(OPEN)) + CLOSE.length;
  return page.slice(0, end) + todayBlock() + page.slice(end);
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) for (const dir of process.argv.slice(2)) {
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, putToday(putIn(fs.readFileSync(file, 'utf8')), path.basename(path.resolve(dir))));
}
