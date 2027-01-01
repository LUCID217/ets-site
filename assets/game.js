/* Ebon Tide Studios: a game's own page (/games/<id>/): the gameplay video, the pitch and Play, the action shots,
 * illustrated guides, controls and related games. Copy from games.js and i18n.js. Needs tide.js first. */
(() => {
'use strict';
const {$,$$,t,element,title,page,onRender,playMusic}=window.TIDE, I=window.ETS_I18N, G=window.ETS_GAMES||[];
const m=location.pathname.match(/\/games\/([^/]+)/);
const id=m&&m[1]!=='game.html'?m[1]:new URLSearchParams(location.search).get('id');
const g=G.find(x=>x.id===id&&(x.status!=='future'||x.preview));
const put=(k,v)=>$$('[data-g="'+k+'"]').forEach(el=>el.textContent=v||'');
const still=matchMedia('(prefers-reduced-motion: reduce)');
const shots=g&&g.shots||[], live=g&&g.status==='live';
// Films and stills come in sizes, so a big screen gets every pixel and a phone doesn't pay for them: <name>-640.webp,
// <name>.webp (1280) and <name>-hd.webp (g.hd gives each one's width, 2560 where the original allows); <id>.mp4 and
// <id>-hd.mp4.
const named=(src,end)=>src.replace(/(\.\w+)$/,end+'$1');
function sizes(img,n,css){
 const src=n?shots[n-1]:g.poster;
 if(g.hd){img.sizes=css;img.srcset=named(src,'-640')+' 640w,'+src+' 1280w,'+named(src,'-hd')+' '+g.hd[n]+'w'}
 img.src=src;
}
let at=0,video;
const viewer=$('.viewer');
function show(step){
 at=(at+step+shots.length)%shots.length;
 sizes($('.viewer img'),at+1,'min(94vw,calc(88vh*16/9))');$('.viewer img').alt=ETS_ALT(g,at+2)||I.pick(g.text,'name')+' '+(at+1)+'/'+shots.length;
}
function playing(){
 const b=$('.pause');if(!b)return;
 b.classList.toggle('off',video.paused);b.setAttribute('aria-label',t(video.paused?'video.play':'video.pause'));
}
// Index into [poster, ...shots]. Art follows the subject of each spread.
const illustrations={
 'ebon-dawn':[0,2,1,3], 'solar-surfer':[2,0,4,1], 'stop-the-spuds':[1,0,3,4],
 'orbit-rush':[4,0,1,3], 'monster-fusion-tycoon':[0,2,3,4]
};
const manual=$('[data-manual]'), preview=g&&g.preview, entries=preview||illustrations[id];
const bookName=()=>preview?I.pick(g.text,'book'):t(id+'.book');
let leaf=0;
function turn(to){
 if(!entries)return;
 const how=I.pick(g.text,preview?'pages':'how');
 leaf=(to+entries.length)%entries.length;
 const n=entries[leaf], pic=$('.illustration img');
 if(preview){
  pic.src=n;pic.alt=ETS_ALT(g,leaf+1);
 }else{
  sizes(pic,n,'(max-width:760px) 90vw,44vw');
  pic.alt=ETS_ALT(g,n+1);
 }
 const number=String(leaf+1).padStart(2,'0');
 $('.count').textContent=number+' / 0'+entries.length;
 $('.folio').textContent=I.pick(g.text,'name')+'   •   '+number;
 $('.leaf small').textContent=bookName()+'   /   '+number;
 $('.leaf h3').textContent=how[leaf][0];
 $('.leaf p').textContent=preview?how[leaf][1]:t(id+'.'+leaf);
 $('.advice b').hidden=!!preview;
 if(!preview)$('.advice b').textContent=t('game.how');
 $('.advice span').textContent=how[leaf][preview?2:1];
 $$('.chapters button').forEach((b,i)=>{
  b.textContent=how[i][0];b.setAttribute('aria-pressed',String(i===leaf));
 });
}
function bindManual(){
 $('[data-guide]').hidden=manual.hidden=!entries;
 if(!entries)return;
 entries.forEach((_,i)=>{
  const b=element($('.chapters'),'button','');
  b.type='button';b.onclick=()=>turn(i);
 });
 $('.earlier').onclick=()=>turn(leaf-1);
 $('.later').onclick=()=>turn(leaf+1);
 manual.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();turn(leaf+(e.key==='ArrowLeft'?-1:1));
   if(e.target.closest('.chapters'))$$('.chapters button')[leaf].focus();
  }
 };
 const spread=$('.spread');
 let origin;
 spread.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
 spread.addEventListener('touchend',e=>{
  if(!origin)return;
  const dx=e.changedTouches[0].clientX-origin.clientX, dy=e.changedTouches[0].clientY-origin.clientY;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.7)turn(leaf+(dx<0?1:-1));
  origin=null;
 },{passive:true});
}
function drawManual(){
 if(!entries)return;
 $('#manualTitle').textContent=bookName();
 $('.earlier').setAttribute('aria-label',t('prevPage'));
 $('.later').setAttribute('aria-label',t('nextPage'));
 const next=$('.onward');
 if(preview){
  const other=G.find(x=>x!==g&&x.preview);
  if(other){
   next.hidden=false;next.href=I.withLang(page(other));
   next.textContent=t('future.eyebrow')+' · '+I.pick(other.text,'name')+' ↗';
  }
 }else if(id==='ebon-dawn'||id==='solar-surfer'){
  next.hidden=false;
  next.href=I.withLang(id==='ebon-dawn'?'/world/#d-group':'/world/#novels');
  next.textContent=t(id==='ebon-dawn'?'meet':'world.go')+' ↗';
 }
 turn(leaf);
}
function build(){
 document.body.dataset.game=g.id;
 const art=$('.panorama');art.src=g.wide||g.cover;art.dataset.cover=g.id;
 bindManual();
 if(preview){
  document.body.classList.add('first-look');
  $('.media').hidden=true;
  $('.pitch h1').after(element($('.pitch'),'p','slogan'));
  $('[data-guide]').classList.add('primary');
  $('[data-g-soon]').classList.remove('primary','big');
  $('.more').before($('#notify'));
 }
 const box=$('[data-g-screen]');
 // Every computer gets the big film: the small one is for phones and tablets.
 const big=g.hd&&innerWidth>900;
 if(g.video){
  video=element(box,'video','');
  Object.assign(video,{muted:true,loop:true,playsInline:true,poster:big?named(g.poster,'-hd'):g.poster,preload:'none'});
  video.setAttribute('muted','');video.setAttribute('playsinline','');
  const b=element(box,'button','pause');b.type='button';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="on" d="M8 5v14M16 5v14"/><path class="go" d="M7 4 20 12 7 20Z"/></svg>';
  b.onclick=()=>{held=!video.paused;if(held)video.pause();else video.play().catch(playing)};
  video.onplay=video.onpause=playing;
  // A video that can't load leaves its poster in place.
  video.onerror=()=>{if(video.src.includes('-av1.')){video.src=film;if(!held)video.play().catch(()=>{});return}const p=element(box,'img','');p.src=g.poster;p.alt=ETS_ALT(g,1);video.remove();b.remove()};
  // Only runs while it's on screen: no battery spent on a video nobody sees.
  let held=still.matches||navigator.connection?.saveData===true;

  // It loads after the rest of the page.
  // The big film also comes in AV1, cleaner in dark colours and fast scenes. A browser that can't play it smoothly gets the H.264 one; phones always do.
  const film=big?named(g.video,'-hd'):g.video;
  const pick=async()=>{
   let good=false;
   if(big)try{const i=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="av01.0.12M.10"',width:2560,height:1440,bitrate:14e6,framerate:60}});good=i.supported&&i.smooth}catch(e){}
   video.src=good?named(film,'-av1'):film;
  };
  const watch=async()=>{await pick();if(!window.IntersectionObserver)return;new IntersectionObserver(([e])=>{if(e.isIntersecting){if(!held)video.play().catch(()=>{})}else video.pause()},{threshold:.15}).observe(video)};
  document.readyState==='complete'?watch():addEventListener('load',watch);
 }else if(!preview){
  const p=element(box,'img','');p.loading='lazy';if(g.hd)sizes(p,0,'(max-width:1080px) 100vw,60vw');else p.src=g.poster||g.cover;p.alt=ETS_ALT(g,g.poster?1:0);
 }
 const reel=$('[data-g-shots]');
 if(!shots.length) $('.media h2').hidden=true;
 shots.forEach((_,i)=>{
  const b=element(reel,'button','');b.type='button';
  const img=element(b,'img','');img.loading='lazy';img.alt='';img.width=1280;img.height=720;sizes(img,i+1,'(max-width:700px) 82vw,22vw');
  b.onclick=()=>{at=i;show(0);viewer.showModal()};
 });
 reel.hidden=!shots.length;
 $('.shut').onclick=()=>viewer.close();
 $('.viewer .prev').onclick=()=>show(-1);$('.viewer .next').onclick=()=>show(1);
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
 viewer.onkeydown=e=>{if(e.key==='ArrowLeft')show(-1);if(e.key==='ArrowRight')show(1)};
 $('[data-g-field]').value=g.text.en.name;
 $$('[data-g-play]').forEach(a=>a.hidden=!live);
 $('[data-g-free]').hidden=!live;
 $('[data-g-soon]').hidden=live;
 if(g.music){const music=playMusic(g.music);$$('[data-g-play]').forEach(a=>a.addEventListener('click',()=>music.leave()))}
 const priv=$('[data-g-privacy]');priv.hidden=!g.privacy;if(g.privacy)priv.firstElementChild.href=g.privacy;
}
function draw(){
 drawManual();
 const name=I.pick(g.text,'name');
 document.title=name+' · Ebon Tide Studios';
 $('meta[name="description"]').content=I.pick(g.text,'short')||'';
 title($('.stage h1'),g,'stacked');
 const genre=I.pick(g.text,'genre');
 put('genre',preview?t(g.status==='soon'?'soon.eyebrow':'pill.future')+' · '+genre:genre);
 if(preview){
  $('.return').href=I.withLang('/#upcoming');
  $('.return span').textContent=t('future.eyebrow');
  $('.slogan').textContent=I.pick(g.text,'slogan');
  $('[data-guide] span').textContent=I.pick(g.text,'read');
 }
 put('tagline',live?I.pick(g.text,'tagline')||I.pick(g.text,'short'):I.pick(g.text,'short'));
 put('notifyTitle',I.t('game.notifyTitle',{name}));
 put('notifyText',g.status==='future'?t('notify.text'):I.t(live?'game.notifyText':'game.soonText',{name}));
 if(live)$$('[data-g-play]').forEach(a=>a.href=I.withLang(g.playUrl));
 $$('[data-g-shots] button').forEach((b,i)=>b.setAttribute('aria-label',t('game.shots')+' '+(i+1)+(ETS_ALT(g,i+2)?': '+ETS_ALT(g,i+2):'')));
 const how=entries?[]:I.pick(g.text,'how')||[], list=$('[data-g-how]');
 $('[data-g-how-wrap]').hidden=!how.length;list.replaceChildren();
 how.forEach(([a,b])=>{const li=element(list,'li','');element(li,'b','',a);element(li,'span','',b)});
 const more=$('[data-g-more]');more.replaceChildren();
 G.filter(x=>x!==g&&x.status==='live').forEach(x=>{
  const a=element(more,'a','');a.href=I.withLang(page(x));
  const img=element(a,'img','');img.src=x.wide||x.poster||x.cover;img.alt=ETS_ALT(x,x.wide?x.wideAlt||0:x.poster?1:0);img.loading='lazy';
  title(element(a,'span',''),x,'line');
 });
 if(video){playing();video.setAttribute('aria-label',ETS_ALT(g,1))}else if($('.screen img'))$('.screen img').alt=ETS_ALT(g,g.poster?1:0);
}
$('[data-g-only]').hidden=!g;$('[data-g-missing]').hidden=!!g;
if(g){build();onRender(draw)}
else{$('.backdrop').remove();onRender(()=>{document.title=I.t('nf.title')+' · Ebon Tide Studios'})}
})();
