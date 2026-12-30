/* Ebon Tide Studios: the header, language switch, sound button and shared words for the home page and the game
 * pages. Needs i18n.js and games.js first. home.js and game.js build their pages through window.TIDE. */
(() => {
'use strict';
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const I = window.ETS_I18N;
const words = {
 intro:["Original games and stories from Melbourne, Australia.","Juegos e historias originales desde Melbourne, Australia.","Jogos e histórias originais de Melbourne, Austrália.","Game dan cerita orisinal dari Melbourne, Australia.","Mga orihinal na laro at kuwento mula sa Melbourne, Australia."],
 explore:["Explore games","Ver juegos","Ver jogos","Lihat game","Mga laro"],
 ourworld:["Our world","Nuestro mundo","Nosso mundo","Dunia kami","Mundo namin"],
 anchorage:["Tide’s Fang","Tide’s Fang","Tide’s Fang","Tide’s Fang","Tide’s Fang"],
 ssHook:["Ride a solar-powered rocket board through the debris of Vox Ignis. Dodge the rocks and time your boosts.","Surca los escombros de Vox Ignis en una tabla cohete solar. Esquiva las rocas y calcula tus impulsos.","Atravesse os destroços de Vox Ignis numa prancha movida a energia solar. Desvie das rochas e acelere na hora certa.","Pacu papan roket bertenaga surya melewati puing Vox Ignis. Hindari bebatuan dan gunakan dorongan di saat yang tepat.","Sumakay sa rocket board na pinapagana ng araw sa gitna ng mga labi ng Vox Ignis. Umiwas sa mga bato at itiyempo ang pagbilis."],
 spaceText:["The same solar winds that drive your board in Solar Surfer carry ships between worlds. When the sky burns green, even a captain like William Kane has reason to fear the storm.","Los mismos vientos solares que impulsan tu tabla en Solar Surfer llevan naves entre mundos. Cuando el cielo arde en verde, hasta un capitán como William Kane tiene motivos para temer la tormenta.","Os mesmos ventos solares que movem sua prancha em Solar Surfer levam naves entre mundos. Quando o céu arde em verde, até um capitão como William Kane tem motivos para temer a tempestade.","Angin surya yang mendorong papanmu di Solar Surfer juga membawa kapal antardunia. Saat langit membara hijau, bahkan kapten seperti William Kane pun punya alasan untuk takut pada badai.","Ang hanging solar na nagtutulak sa iyong board sa Solar Surfer ang naghahatid ng mga barko sa pagitan ng mga mundo. Kapag nagliyab sa berde ang langit, kahit si Kapitan William Kane ay may dahilan para matakot sa unos."],
 nameplate:["The Ebon Tide universe","El universo de Ebon Tide","O universo de Ebon Tide","Semesta Ebon Tide","Ang mundo ng Ebon Tide"],
 medal:["The Dominion’s mercy","La misericordia del Dominio","A misericórdia do Domínio","Belas kasih Dominion","Ang awa ng Dominion"],
 waves:["Solar wind ambience","Viento solar","Vento solar","Angin surya","Hangin ng araw"],
 music:["Game music","Música del juego","Música do jogo","Musik game","Musika ng laro"],
 spaceTitle:["An age of sail among the stars","Una era de vela entre las estrellas","Uma era de velas entre as estrelas","Zaman layar di antara bintang","Panahon ng paglalayag sa mga bituin"],
 indie:['Independent game studio','Estudio independiente','Estúdio independente','Studio game independen','Indie game studio'],
 aboutOne:['We’re a small Melbourne studio. We build games you can play in a browser, from the split-second timing of Orbit Rush to the surprise of seeing what hatches next in Monster Fusion Tycoon.','Somos un pequeño estudio de Melbourne. Creamos juegos de navegador, desde la precisión de Orbit Rush hasta la sorpresa de ver qué sale del próximo huevo en Monster Fusion Tycoon.','Somos um pequeno estúdio de Melbourne. Criamos jogos de navegador, da precisão de Orbit Rush à surpresa de ver o que vai nascer do próximo ovo em Monster Fusion Tycoon.','Kami studio kecil dari Melbourne. Kami membuat game browser, dari ketepatan waktu di Orbit Rush hingga kejutan saat telur menetas di Monster Fusion Tycoon.','Maliit kaming studio sa Melbourne. Gumagawa kami ng mga laro sa browser, mula sa eksaktong tiyempo ng Orbit Rush hanggang sa sorpresa sa pagpisa ng itlog sa Monster Fusion Tycoon.'],
 aboutTwo:['We’re also writing Ebon Tide, the world that gave the studio its name.','También escribimos Ebon Tide, el mundo que dio nombre al estudio.','Também escrevemos Ebon Tide, o mundo que deu nome ao estúdio.','Kami juga menulis Ebon Tide, dunia yang menginspirasi nama studio ini.','Isinusulat din namin ang Ebon Tide, ang mundong pinagmulan ng pangalan ng studio.'],
 back:['Back to top','Volver arriba','Voltar ao topo','Ke atas','Balik sa itaas'],
 off:['Sound off','Sin sonido','Sem som','Suara mati','Walang tunog'],
 on:['Sound on','Con sonido','Com som','Suara aktif','May tunog'],
 prev:['Previous image','Imagen anterior','Imagem anterior','Gambar sebelumnya','Nakaraang larawan'],
 next:['Next image','Imagen siguiente','Próxima imagem','Gambar berikutnya','Susunod na larawan'],
 menu:['Menu','Menú','Menu','Menu','Menu']
};
const t = key => words[key]?.[I.LANGS.findIndex(l=>l.code===I.lang)] || I.t(key);
const language = $('.language select');
I.LANGS.forEach(l => language.add(new Option(l.name,l.code)));
language.onchange=()=>{I.set(language.value);const url=new URL(location.href);url.searchParams.set('lang',I.lang);history.replaceState(null,'',url)};
const mast = $('.mast');
function menu(open){
 mast.classList.toggle('open',open);
 $('.menu').setAttribute('aria-expanded',String(open));
}
$('.menu').onclick=()=>menu(!mast.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && mast.classList.contains('open')){menu(false);$('.menu').focus()}});
mast.addEventListener('focusout',e=>{if(!mast.contains(e.relatedTarget))menu(false)});
function dock(){
 mast.classList.toggle('docked',scrollY>12);
 const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-5;
 const active=!$('#cards')?null:atBottom?'#contact':$$('nav a').map(a=>a.hash).filter(id=>id&&$(id)&&$(id).getBoundingClientRect().top < innerHeight*.38).pop();
 $$('nav a').forEach(a=>a.classList.toggle('active',active===a.hash));
}
addEventListener('scroll',dock,{passive:true});
addEventListener('resize',dock);
function element(parent,type,css,value){
 const el=document.createElement(type);el.className=css;if(value)el.textContent=value;parent.append(el);return el;
}
// A game's name as its own logo when it has one. The plain name stays as text for screen readers and search.
function title(el,g,kind){
 const name=window.ETS_I18N.pick(g.text,'name');
 if(!g.logo){el.textContent=name;return}
 const [w,h]=g.logo[kind];
 let img=el.querySelector('img');
 if(!img){
  el.textContent='';el.classList.add('logo-'+kind,g.id);
  img=element(el,'img','');img.width=w;img.height=h;img.alt='';img.src='/assets/img/logos/'+g.id+'-'+kind+'.webp';
  element(el,'span','sr');
 }
 el.querySelector('.sr').textContent=name;
}
const sound=$('.sound');
let ctx,master,music,audible=false;
function soundUI(){
 if(music)audible=music.on;
 sound.setAttribute('aria-pressed',String(audible));
 sound.setAttribute('aria-label',t(music?'music':'waves'));
 sound.title=t(music?'music':'waves');
 $('#soundText').textContent=t(audible?'on':'off');
}
// Two bands of filtered noise with independent slow tides. Start only on request.
function ocean(){
 ctx=new (window.AudioContext||window.webkitAudioContext)();
 master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const noise=ctx.createBuffer(2,ctx.sampleRate*9,ctx.sampleRate);
 for(let c=0;c<2;c++){const data=noise.getChannelData(c);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1}
 for(const [hz,rate,volume] of [[310,.086,.35],[1250,.119,.075],[4300,.172,.016]]){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  const wave=ctx.createOscillator(),depth=ctx.createGain();
  source.buffer=noise;source.loop=true;filter.type='lowpass';filter.frequency.value=hz;filter.Q.value=-4;
  gain.gain.value=volume;wave.frequency.value=rate;depth.gain.value=volume*.67;
  wave.connect(depth).connect(gain.gain);source.connect(filter).connect(gain).connect(master);
  wave.start();source.start(0,Math.random()*8);
 }
}
if(!window.AudioContext&&!window.webkitAudioContext)sound.hidden=true;
sound.onclick=async()=>{
 if(music)return music.toggle();
 if(!ctx)ocean();
 if(ctx.state!=='running')await ctx.resume();
 audible=!audible;
 master.gain.setTargetAtTime(audible?.65:0,ctx.currentTime,audible?.55:.08);
 soundUI();
 if(!audible)setTimeout(()=>{if(!audible)ctx.suspend()},650);
};
document.addEventListener('visibilitychange',()=>{if(audible&&!music)document.hidden?ctx.suspend():ctx.resume()});
if($('.spray')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let i=0;i<34;i++){
  const fleck=element($('.spray'),'i','');
  fleck.style.left=15+Math.random()*83+'%';
  fleck.style.animationDelay=-Math.random()*18+'s';
  fleck.style.animationDuration=9+Math.random()*8+'s';
 }
}
const draws=[];
function render(){
 document.documentElement.lang=I.lang;
 $$('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 $$('[data-t-html]').forEach(el=>el.innerHTML=t(el.dataset.tHtml));
 $$('[data-t-ph]').forEach(el=>{el.placeholder=t(el.dataset.tPh);el.setAttribute('aria-label',t(el.dataset.tPh))});
 $$('[data-t-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.tAria)));
 $$('input[name="lang"]').forEach(el=>el.value=I.lang);
 language.value=I.lang;
 $('#code').textContent=I.LANGS.find(l=>l.code===I.lang).short;
 language.setAttribute('aria-label',t('lang.label'));
 $('.menu').setAttribute('aria-label',t('menu'));
 soundUI();draws.forEach(fn=>fn());dock();
}
window.TIDE={$,$$,t,element,title,page:g=>'/games/'+g.id+'/',onRender(fn){draws.push(fn);fn()},
 // A game's page swaps the wind for that game's own music (assets/music.js).
 playMusic(src){sound.hidden=false;music=ETS_MUSIC(src,soundUI);soundUI();return music}};
I.onChange(render);render();
})();
