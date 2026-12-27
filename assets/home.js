/* Ebon Tide Studios: the home page (game cards, the Ebon Tide gallery, the signup boxes). Needs tide.js first.
 * Play on a card opens the game's own page (/games/<id>/); the big Play button there starts the game. */
(() => {
'use strict';
const {$,$$,t,element,title,page,onRender}=window.TIDE, I=window.ETS_I18N;
const plates=[['tides-fang','anchorage'],['mast-960','cap.mast'],['medallion-lg','medal'],['sailors-log-960','cap.log'],['sextant-960','cap.sextant'],['skull-anchor-960','cap.anchor']];
let slide=0;
function showPlate(step=0){
 slide=(slide+step+plates.length)%plates.length;
 const [file,key]=plates[slide];
 $('.plate').src='/assets/img/tide/'+file+'.webp';
 $('.plate').alt=key==='medal'?t('world.medal'):t(key);
 $('.plate-nav span').textContent=t(key);
}
$('.prev').onclick=()=>showPlate(-1);
$('.next').onclick=()=>showPlate(1);
$('.gallery').onkeydown=e=>{if(e.key==='ArrowLeft')showPlate(-1);if(e.key==='ArrowRight')showPlate(1)};
const art={'monster-fusion-tycoon':'panel-0.webp','cinderwrought':'panel-2.webp'};
const order=['solar-surfer','monster-fusion-tycoon','orbit-rush'];
let list='live';
function games(){
 const cards=$('#cards');
 cards.replaceChildren();
 const playable=list==='live';
 const group=ETS_GAMES.filter(g=>playable===(g.status==='live'));
 if(playable)group.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
 group.forEach(g=>{
  const name=I.pick(g.text,'name'), url=page(g);
  const card=element(cards,'article','game '+g.status);
  const poster=element(card,'div','poster '+g.id);
  const picture=element(poster,'img','');
  picture.alt='';picture.src=art[g.id]?'/assets/img/'+art[g.id]:g.cover;
  if(g.id==='monster-fusion-tycoon'){
   const trio=element(poster,'img','trio');trio.src=g.art;trio.alt='';
  }
  const genre=I.pick(g.text,'genre').split(' · ')[0];
  element(card,'span','tag',playable?genre:t(g.status==='future'?'pill.future':'soon.eyebrow'));
  title(element(card,'h3',''),g,'line');
  element(card,'p','',g.id==='solar-surfer'?t('ssHook'):I.pick(g.text,'hook')||I.pick(g.text,'short'));
  if(g.status==='future')return;
  const buttons=element(card,'div','actions');
  // A game in development with a page of its own (ownPage in games.js): Info opens it, and so does the picture.
  const info=g.ownPage&&!playable&&element(buttons,'a','btn',t('card.info'));
  if(info){info.href=url;info.setAttribute('aria-label',t('card.info')+' · '+name)}
  const btn=element(buttons,'a','btn');
  if(playable)btn.innerHTML='<svg aria-hidden="true"><use href="#play"/></svg>';
  const action=t(playable?'card.play':'card.notify');
  element(btn,'span','',action);
  btn.setAttribute('aria-label',action+' · '+name);
  btn.href=playable?url:url+'#notify';
  picture.parentNode.addEventListener('click',()=>(info||btn).click());
 });
 $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.list===list)));
 $('.note').textContent=t(playable?'home.free':'future.note');
}
$$('.filters button').forEach(btn=>btn.onclick=()=>{list=btn.dataset.list;games()});
function checks(){
 const box=$('[data-notify-games]'), picked=$$('[data-notify-games] input:checked').map(i=>i.value);
 box.replaceChildren();
 ETS_GAMES.filter(g=>g.status!=='future').forEach(g=>{
  const label=element(box,'label',''), input=element(label,'input','');
  input.type='checkbox';input.name='games';input.value=g.text.en.name; // saved in English so signups are easy to sort
  input.checked=picked.includes(input.value);
  label.append(' '+I.pick(g.text,'name'));
 });
}
onRender(()=>{
 for(const k of ['prev','next'])$('.'+k).setAttribute('aria-label',t(k));
 $('.filters').setAttribute('aria-label',t('nav.games'));
 showPlate();games();checks();
});
})();
