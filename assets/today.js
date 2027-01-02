/* Ebon Tide Studios: "Today" on the home page, the daily play our games already have. Needs tide.js first.
 * It looks at the games' own saves in this browser, and only looks: nothing here writes to one. A save it can't read is
 * treated as no save. Orbit Rush's day turns at midnight UTC and Monster Fusion's at midnight here, as in the games. */
(() => {
'use strict';
const {$,element,title,onRender}=window.TIDE, I=window.ETS_I18N, box=$('#todayCards');
if(!box)return;
const words={
 head:['Today','Hoy','Hoje','Hari ini','Ngayon'],
 note:['New every day, free in your browser.','Nuevo cada día, gratis en tu navegador.','Novo todo dia, grátis no seu navegador.','Baru setiap hari, gratis di browser-mu.','Bago araw-araw, libre sa browser mo.'],
 play:['Play','Jugar','Jogar','Main','Maglaro'],
 orbit:['Daily Orbit','Órbita diaria','Órbita diária','Orbit Harian','Daily Orbit'],
 orbitOpen:['The same rings for everyone today. Your first run counts.','Los mismos anillos para todos hoy. Cuenta tu primera partida.','Os mesmos anéis para todos hoje. Sua primeira partida vale.','Cincin yang sama untuk semua orang hari ini. Main pertamamu dihitung.','Pare-pareho ang singsing ng lahat ngayon. Bilang ang una mong laro.'],
 orbitDone:['You scored {n}. New rings at {t}.','Hiciste {n} puntos. Anillos nuevos a las {t}.','Você fez {n} pontos. Novos anéis às {t}.','Skormu {n}. Cincin baru pukul {t}.','Naka-{n} ka. May bagong singsing sa {t}.'],
 dare:['Challenge a friend','Reta a un amigo','Desafie um amigo','Tantang teman','Hamunin ang kaibigan'],
 dareOpen:['Same rings, one run that counts. Try today’s Daily Orbit with me:','Los mismos anillos, una partida que cuenta. Juega conmigo la Órbita diaria de hoy:','Os mesmos anéis, uma partida que vale. Jogue comigo a Órbita diária de hoje:','Cincin yang sama, satu permainan yang dihitung. Coba Orbit Harian hari ini bersamaku:','Parehong singsing, isang larong bibilangin. Subukan natin ang Daily Orbit ngayon:'],
 dareDone:['I scored {n} in today’s Daily Orbit. Can you beat me?','Hice {n} puntos en la Órbita diaria de hoy. ¿Me superas?','Fiz {n} pontos na Órbita diária de hoje. Você me supera?','Skorku {n} di Orbit Harian hari ini. Bisa kalahkan aku?','Naka-{n} ako sa Daily Orbit ngayon. Matatalo mo ba ako?'],
 copied:['Link copied','Enlace copiado','Link copiado','Tautan disalin','Nakopya ang link'],
 goals:['Today’s goals','Objetivos de hoy','Metas de hoje','Target hari ini','Mga layunin ngayon'],
 goalsNew:['Three goals to finish, and new ones tomorrow.','Tres objetivos por cumplir, y otros mañana.','Três metas para cumprir, e outras amanhã.','Tiga target untuk diselesaikan, dan yang baru besok.','Tatlong layuning tatapusin, at may bago bukas.'],
 goalsReady:['{n} ready to claim.','{n} por reclamar.','{n} para resgatar.','{n} siap diklaim.','{n} puwede nang kunin.'],
 goalsSome:['{n} of {m} done.','{n} de {m} cumplidos.','{n} de {m} cumpridas.','{n} dari {m} selesai.','{n} sa {m} ang tapos.'],
 goalsDone:['All done. New goals at midnight.','Todo listo. Objetivos nuevos a medianoche.','Tudo pronto. Novas metas à meia-noite.','Semua selesai. Target baru tengah malam.','Tapos na lahat. May bagong layunin sa hatinggabi.'],
 wheel:['Wheel of Fortune','Wheel of Fortune','Wheel of Fortune','Wheel of Fortune','Wheel of Fortune'],
 wheelLine:['One free spin a day, in the Black Market.','Un giro gratis al día, en el Black Market.','Um giro grátis por dia, no Black Market.','Satu putaran gratis setiap hari, di Black Market.','Isang libreng ikot bawat araw, sa Black Market.']
};
const t=(key,vars={})=>{
 const line=words[key][Math.max(0,I.LANGS.findIndex(l=>l.code===I.lang))]||words[key][0];
 return line.replace(/\{(\w)\}/g,(m,k)=>vars[k]??m);
};
const DAY=864e5;
function saved(key){try{const s=JSON.parse(localStorage.getItem(key));return s&&typeof s==='object'?s:{}}catch{return {}}}
function orbit(){
 const day=Math.floor(Date.now()/DAY), d=saved('orbitRush.save.v1').daily;
 const done=!!d&&Number.isFinite(d.score)&&d.day>=day;
 const at=new Date((day+1)*DAY).toLocaleTimeString(I.lang,{hour:'numeric',minute:'2-digit'});
 const key=new Date(day*DAY).toISOString().slice(0,10).replace(/-/g,'');
 return {name:t('orbit'),line:done?t('orbitDone',{n:d.score,t:at}):t('orbitOpen'),done,
  dare:done?t('dareDone',{n:d.score}):t('dareOpen'),link:location.origin+'/play/orbit-rush/?daily='+key+'&ref=friend'};
}
function goals(){
 const s=saved('mft_save'), o=s.objectives, now=new Date(), two=n=>String(n).padStart(2,'0');
 const today=now.getFullYear()+'-'+two(now.getMonth()+1)+'-'+two(now.getDate());
 const list=o&&o.dailyDate===today&&Array.isArray(o.daily)?o.daily.filter(d=>d&&typeof d==='object'):[];
 const met=d=>d.claimed===true||(s.counters?.[d.counter]-d.baseline>=d.target);
 const n=list.filter(met).length, ready=list.filter(d=>d.claimed!==true&&met(d)).length, m=list.length;
 return {name:t('goals'),done:!!m&&n===m&&!ready,
  line:ready?t('goalsReady',{n:ready}):!n?t('goalsNew'):n===m?t('goalsDone'):t('goalsSome',{n,m})};
}
const plays=[
 {id:'orbit-rush',go:'/play/orbit-rush/?daily=today',look:orbit},
 {id:'monster-fusion-tycoon',go:'/play/monster-fusion-tycoon/?today=1',look:goals},
 {id:'solar-surfer',go:'/play/solar-surfer/',look:()=>({name:t('wheel'),line:t('wheelLine')})}
];
async function dare(d,says){
 const text=d.dare+' '+d.link;
 if(navigator.share)try{await navigator.share({text});return}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text);says.textContent=t('copied')}catch{prompt(t('dare'),text)}
}
let shown='';
function draw(){
 const now=plays.map(p=>({...p,...p.look()})), key=I.lang+JSON.stringify(now);
 if(key===shown)return;   // nothing new: whatever has the focus keeps it
 shown=key;$('#today').hidden=false;   // it takes no room until it has something to say
 $('#todayTitle').textContent=t('head');$('#today .note').textContent=t('note');
 box.replaceChildren();
 for(const p of now){
  const g=ETS_GAMES.find(g=>g.id===p.id);
  if(!g||g.status!=='live')continue;
  const card=element(box,'article','ticket '+p.id+(p.done?' done':''));
  const art=element(card,'img','thumb');
  art.alt='';art.loading='lazy';art.width=art.height=96;art.src=g.cover;
  const info=element(card,'div','said');
  title(element(info,'div','from',''),g,'line');
  element(info,'h3','',p.name);
  element(info,'p','',p.line);
  const act=element(card,'div','act');
  const go=element(act,'a','btn small go'+(p.done?'':' primary'),t('play'));
  go.href=I.withLang(p.go);go.setAttribute('aria-label',t('play')+': '+p.name);
  if(p.link){
   const b=element(act,'button','btn small',t('dare')), says=element(act,'span','says');
   b.type='button';says.setAttribute('role','status');b.onclick=()=>dare(p,says);
  }
 }
}
onRender(draw);
// The list moved after the browser had already gone to it.
if(location.hash==='#today')$('#today').scrollIntoView({behavior:'instant'});
// Back from a game, or a page left open overnight.
addEventListener('pageshow',draw);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
})();
