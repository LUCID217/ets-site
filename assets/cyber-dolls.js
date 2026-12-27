/* Ebon Tide Studios: the Cyber Dolls page (/games/cyber-dolls/). Needs tide.js first (header, language).
 *
 * THREE PLACES ARE WAITING. Each stays hidden until its line below has something in it.
 *   FILM        ['/media/games/cyber-dolls.mp4', '/assets/img/cyber-dolls/film.webp', 1080, 1920]   the clip, its still, width, height
 *   STILLS      [['/assets/img/cyber-dolls/still-1.webp', 'What the picture shows', 3840, 2160], ...]  from the game, at their real size
 *   STORYBOARD  [['/assets/img/cyber-dolls/board-1.webp', 'What the panel shows', 1600, 900], ...]     in order
 */
const FILM = null;
const STILLS = [];
const STORYBOARD = [];

(() => {
'use strict';
const {$,$$,element,onRender}=window.TIDE, I=window.ETS_I18N;
const smooth=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';

/* The street at 10:14 and 10:16. The slider lies over the picture, so touch, mouse and arrow keys all work. */
const pair=$('.pair'), range=$('.pair input');
const move=()=>pair.style.setProperty('--x',range.value+'%');
if(innerWidth<=700)range.value=74; // on a phone the 10:16 label needs a little more room
range.addEventListener('input',move);move();

/* Posters: the buttons move the strip by about a screen. Swiping and arrow keys work without them. */
$$('[data-turn]').forEach(b=>b.addEventListener('click',()=>{
 const s=$('.notices .strip');s.scrollBy({left:b.dataset.turn*s.clientWidth*.7,behavior:smooth});
}));

/* The three places. */
function picture(box,[src,alt,w,h]){
 const img=element(box,'img','');img.loading='lazy';img.decoding='async';img.width=w;img.height=h;img.alt=alt;img.src=src;
}
function fill(name,put){const s=$('[data-slot="'+name+'"]');put(s.querySelector('[data-into]'));s.hidden=false}
if(FILM)fill('film',box=>{
 const v=element(box,'video','');v.controls=true;v.playsInline=true;v.preload='none';
 v.poster=FILM[1];v.width=FILM[2];v.height=FILM[3];v.src=FILM[0];
});
if(STILLS.length){
 fill('stills',box=>STILLS.forEach(s=>{const a=element(box,'a','');a.href=s[0];picture(a,s)}));
 $('[data-if-stills]').hidden=false;$('[data-unless-stills]').hidden=true;
}
if(STORYBOARD.length)fill('storyboard',box=>STORYBOARD.forEach(s=>picture(element(box,'li',''),s)));

/* The page itself is English for now. The header, form and footer follow the language switch; one line says so. */
onRender(()=>{const p=$('[data-tongue]');p.hidden=I.lang==='en';p.lang=I.lang;p.textContent=I.t('cd.english')});
})();
