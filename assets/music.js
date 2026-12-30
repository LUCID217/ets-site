/* Ebon Tide Studios: a game page's own music, behind the sound button. game.js starts it with the game's `music`
 * track from assets/games.js.
 * It loads nothing until the page is up. It then tries to play; browsers that want a tap first get it on the first
 * tap, click or key anywhere. It stops when the tab is hidden, on the way out and the moment Play is pressed, and
 * the visitor's "off" is remembered. `on` is read from the player itself, so the button can't show the wrong state.
 * The files are mixed quiet, with a fade at each end, because iPhones ignore the volume set here. */
window.ETS_MUSIC=(src,changed)=>{
'use strict';
const KEY='ets-sound', FADE=2500, track=new Audio();
Object.assign(track,{preload:'none',loop:true,src});
const saved=v=>{try{return v?localStorage.setItem(KEY,v):localStorage.getItem(KEY)}catch(e){return null}};
let away=false, armed=false, timer;
const off=()=>saved()==='off';
function fade(){
 const from=performance.now();clearInterval(timer);track.volume=0;
 timer=setInterval(()=>{const v=Math.min(1,(performance.now()-from)/FADE);track.volume=v*v;if(v===1)clearInterval(timer)},40);
}
const first=['pointerdown','pointerup','touchend','click','keydown'];
// The sound button and links that leave the page have their own job.
const tap=e=>{if(!e.target.closest?.('.sound,a[href]:not([href^="#"])'))start()};
function arm(yes){
 if(armed===yes)return;armed=yes;
 first.forEach(n=>document[yes?'addEventListener':'removeEventListener'](n,tap,true));
}
function start(){
 if(away||document.hidden||off()||!track.paused)return;
 if(track.error)track.load();
 fade();
 track.play().then(()=>{arm(false);if(away||document.hidden||off())track.pause()},()=>{if(!off())arm(true)});
}
function stop(){clearInterval(timer);track.pause()}
track.onplay=track.onpause=changed;
track.onerror=()=>{stop();changed()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else{away=false;start()}});
addEventListener('pagehide',()=>{away=true;stop()});
addEventListener('pageshow',e=>{if(e.persisted){away=false;start()}});
// With the phone's data saver on, music waits for the button.
if(!navigator.connection?.saveData)document.readyState==='complete'?setTimeout(start,300):addEventListener('load',()=>setTimeout(start,300));
return {
 get on(){return !track.paused&&!track.error},
 toggle(){if(track.paused){saved('on');away=false;start()}else{saved('off');arm(false);stop()}},
 leave(){away=true;stop()}
};
};
