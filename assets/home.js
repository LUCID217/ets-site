/* Ebon Tide Studios: the home page (game cards, the Ebon Tide gallery, the signup boxes). Needs tide.js first.
 * A cover opens the game's own page. The featured game has direct play and guide links. */
(() => {
'use strict';
const {$,$$,t,element,title,page,onRender}=window.TIDE, I=window.ETS_I18N;
const plates=[['tides-fang','anchorage'],['mast-lg','cap.mast'],['medallion-lg','medal'],['sailors-log-lg','cap.log'],['sextant-lg','cap.sextant'],['skull-anchor-lg','cap.anchor']];
let slide=0;
function showPlate(step=0){
 slide=(slide+step+plates.length)%plates.length;
 const [file,key]=plates[slide];
 const img=$('.plate'), src='/assets/img/tide/'+file;
 img.sizes='(max-width:1080px) 90vw,46vw';
 img.srcset=file.endsWith('-lg')?src.replace('-lg','-960')+'.webp 960w,'+src+'.webp 1600w':'';
 img.src=src+'.webp';
 $('.plate').alt=key==='medal'?t('world.medal'):t(key);
 $('.plate-nav span').textContent=t(key);
}
$('.prev').onclick=()=>showPlate(-1);
$('.next').onclick=()=>showPlate(1);
$('.gallery').onkeydown=e=>{if(e.key==='ArrowLeft')showPlate(-1);if(e.key==='ArrowRight')showPlate(1)};
const order=['ebon-dawn','stop-the-spuds','solar-surfer','monster-fusion-tycoon','orbit-rush'];
const liveGames=ETS_GAMES.filter(g=>g.status==='live').sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
let current=0;
function feature(index){
 current=(index+liveGames.length)%liveGames.length;
 const g=liveGames[current], image=$('.panorama'), heading=$('#headline');
 image.src=g.wide||g.cover;
 image.alt=ETS_ALT(g,g.wideAlt||0);
 image.dataset.cover=g.id;
 heading.replaceChildren();
 heading.className='';
 title(heading,g,'stacked');
 $('.hook').textContent=I.pick(g.text,'hook')||I.pick(g.text,'short');
 $('#startGame').href=I.withLang(g.playUrl);
 $('#guide').href=I.withLang(page(g)+'#manual');
 $$('.marks button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
}
liveGames.forEach((g,i)=>{
 const button=element($('.marks'),'button','');
 button.onclick=()=>feature(i);
});
$('.earlier').onclick=()=>feature(current-1);
$('.later').onclick=()=>feature(current+1);
$('.feature').onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();feature(current+(e.key==='ArrowLeft'?-1:1));
  if(e.target.closest('.marks'))$$('.marks button')[current].focus();
 }
};
let list=location.hash==='#upcoming'?'upcoming':'live';
function games(){
 const cards=$('#cards');
 cards.replaceChildren();
 const playable=list==='live';
 const group=playable?liveGames:ETS_GAMES.filter(g=>g.status!=='live');
 cards.classList.toggle('shelf',playable);
 group.forEach(g=>{
  const name=I.pick(g.text,'name'), soon=g.status==='soon';
  const card=element(cards,'article','game '+g.status);
  const linked=g.status!=='future'||g.preview;
  const link=element(card,linked?'a':'div','case');
  if(linked)link.href=I.withLang(page(g));
  const poster=element(link,'div','poster '+g.id);
  const picture=element(poster,'img','jacket');
  picture.alt=ETS_ALT(g,0);picture.loading='lazy';picture.src=g.cover;
  const h=element(poster,'h3','');
  title(h,g,'stacked');
  const info=element(link,'div','caption');
  element(info,'span','',playable?I.pick(g.text,'genre').split(' · ')[0]:t(soon?'soon.eyebrow':'pill.future'));
  if(linked)element(info,'span','open','↗').setAttribute('aria-hidden','true');
  if(!playable)element(card,'p','',I.pick(g.text,'short'));
 });
 $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.list===list)));
 $('.note').textContent=t(playable?'home.free':'future.note');
}
$$('.filters button').forEach(btn=>btn.onclick=()=>{
 list=btn.dataset.list;
 history.replaceState(history.state,'',location.pathname+location.search+(list==='live'?'#games':'#upcoming'));
 games();
});
function checks(){
 const box=$('[data-notify-games]'), picked=$$('[data-notify-games] input:checked').map(i=>i.value);
 box.replaceChildren();
 ETS_GAMES.filter(g=>g.status!=='future'||g.preview).forEach(g=>{
  const label=element(box,'label',''), input=element(label,'input','');
  input.type='checkbox';input.name='games';input.value=g.text.en.name; // saved in English so signups are easy to sort
  input.checked=picked.includes(input.value);
  label.append(' '+I.pick(g.text,'name'));
 });
}
onRender(()=>{
 for(const k of ['prev','next'])$('.'+k).setAttribute('aria-label',t(k));
 $('.filters').setAttribute('aria-label',t('nav.games'));
 $('.earlier').setAttribute('aria-label',t('prevGame'));
 $('.later').setAttribute('aria-label',t('nextGame'));
 $$('.marks button').forEach((b,i)=>b.setAttribute('aria-label',I.pick(liveGames[i].text,'name')));
 feature(current);showPlate();games();checks();
});
})();
