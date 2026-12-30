/* Ebon Tide Studios: a game's own page (/games/<id>/): the gameplay video, the pitch and Play, the action shots,
 * how to play, the other games. Everything comes from assets/games.js. Needs tide.js first. */
(() => {
'use strict';
const {$,$$,t,element,title,page,onRender,playMusic}=window.TIDE, I=window.ETS_I18N, G=window.ETS_GAMES||[];
const m=location.pathname.match(/\/games\/([^/]+)/);
const id=m&&m[1]!=='game.html'?m[1]:new URLSearchParams(location.search).get('id');
const g=G.find(x=>x.id===id&&x.status!=='future');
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
function build(){
 document.body.style.setProperty('--glow',g.theme&&g.theme.glow||'#2b6d8a');
 // Drawn light, not a blurred picture: a small picture stretched over a wide monitor shows its compression blocks.
 (g.theme&&g.theme.sky||[]).forEach((c,i)=>$('.backdrop').style.setProperty('--sky'+(i+1),c));
 const box=$('[data-g-screen]');
 // Every computer gets the big film: the small one is for phones and tablets.
 const big=g.hd&&innerWidth>900;
 if(g.video){
  video=element(box,'video','');
  Object.assign(video,{muted:true,loop:true,playsInline:true,poster:big?named(g.poster,'-hd'):g.poster,preload:'none'});
  video.setAttribute('muted','');video.setAttribute('playsinline','');
  const b=element(box,'button','pause');b.type='button';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="on" d="M8 5v14M16 5v14"/><path class="go" d="M7 4 20 12 7 20Z"/></svg>';
  b.onclick=()=>video.paused?video.play():video.pause();
  video.onplay=video.onpause=playing;
  // A video that can't load leaves its poster in place.
  video.onerror=()=>{if(video.src.includes('-av1.')){video.src=film;if(!held)video.play().catch(()=>{});return}const p=element(box,'img','');p.src=g.poster;p.alt=ETS_ALT(g,1);video.remove();b.remove()};
  // Only runs while it's on screen: no battery spent on a video nobody sees.
  let held=still.matches;
  b.addEventListener('click',()=>{held=!video.paused});
  // It loads after the rest of the page.
  // The big film also comes in AV1, cleaner in dark colours and fast scenes. A browser that can't play it smoothly gets the H.264 one; phones always do.
  const film=big?named(g.video,'-hd'):g.video;
  const pick=async()=>{
   let good=false;
   if(big)try{const i=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="av01.0.12M.10"',width:2560,height:1440,bitrate:14e6,framerate:60}});good=i.supported&&i.smooth}catch(e){}
   video.src=good?named(film,'-av1'):film;
  };
  const watch=async()=>{await pick();new IntersectionObserver(([e])=>{if(e.isIntersecting){if(!held)video.play().catch(()=>{})}else video.pause()},{threshold:.15}).observe(video)};
  document.readyState==='complete'?watch():addEventListener('load',watch);
 }else{
  const p=element(box,'img','');if(g.hd)sizes(p,0,'(max-width:1080px) 100vw,60vw');else p.src=g.poster||g.cover;p.alt=ETS_ALT(g,g.poster?1:0);
 }
 const reel=$('[data-g-shots]');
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
 $('[data-g-play]').hidden=$('[data-g-free]').hidden=!live;
 $('[data-g-soon]').hidden=live;
 if(g.music){const music=playMusic(g.music);$('[data-g-play]').addEventListener('click',()=>music.leave())}
 const priv=$('[data-g-privacy]');priv.hidden=!g.privacy;if(g.privacy)priv.firstElementChild.href=g.privacy;
}
function draw(){
 const name=I.pick(g.text,'name');
 document.title=name+' · Ebon Tide Studios';
 $('meta[name="description"]').content=I.pick(g.text,'short')||'';
 title($('.stage h1'),g,'stacked');put('genre',I.pick(g.text,'genre'));
 put('tagline',live?I.pick(g.text,'tagline')||I.pick(g.text,'short'):I.pick(g.text,'short'));
 put('notifyTitle',I.t('game.notifyTitle',{name}));
 put('notifyText',I.t(live?'game.notifyText':'game.soonText',{name}));
 if(live)$('[data-g-play]').href=I.withLang(g.playUrl);
 $$('[data-g-shots] button').forEach((b,i)=>b.setAttribute('aria-label',t('game.shots')+' '+(i+1)+(ETS_ALT(g,i+2)?': '+ETS_ALT(g,i+2):'')));
 const how=I.pick(g.text,'how')||[], list=$('[data-g-how]');
 $('[data-g-how-wrap]').hidden=!how.length;list.replaceChildren();
 how.forEach(([a,b])=>{const li=element(list,'li','');element(li,'b','',a);element(li,'span','',b)});
 const more=$('[data-g-more]');more.replaceChildren();
 G.filter(x=>x!==g&&x.status==='live').forEach(x=>{
  const a=element(more,'a','');a.href=page(x);
  const img=element(a,'img','');img.src=x.wide||x.poster||x.cover;img.alt=ETS_ALT(x,x.wide?x.wideAlt||0:x.poster?1:0);img.loading='lazy';
  title(element(a,'span',''),x,'line');
 });
 if(video){playing();video.setAttribute('aria-label',ETS_ALT(g,1))}
}
$('[data-g-only]').hidden=!g;$('[data-g-missing]').hidden=!!g;
if(g){build();onRender(draw)}
else{$('.backdrop').remove();onRender(()=>{document.title=I.t('nf.title')+' · Ebon Tide Studios'})}
})();
