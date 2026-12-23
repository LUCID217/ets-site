// The wind only changes light. Positions follow the spar, seams and rigging
// in the 1536 x 1024 artwork, even when a different srcset file is chosen.
(() => {
 'use strict';
 const canvas = document.querySelector('#wind');
 const ctx = canvas.getContext('2d');
 if (!ctx || !window.Path2D) return;
 const still = matchMedia('(prefers-reduced-motion: reduce)');
 const sail = new Path2D('M714 559 Q749 435 760 249 L1019 142 Q1062 403 1266 531 Q986 490 714 559Z');
 const cables = new Path2D('M761 245L853 545 M761 245Q947 354 1083 516 M761 245Q893 292 1064 313');
 const {sin,cos,PI} = Math;
 let onscreen = true, frame = 0, last = 0, clock = 0;
 function resize(){
   const scale = Math.min(2.5,canvas.getBoundingClientRect().width * Math.max(1.5,devicePixelRatio) / 672);
   if(!scale) return;
   canvas.width = Math.round(672*scale);
   canvas.height = Math.round(544*scale);
   ctx.setTransform(canvas.width/672,0,0,canvas.height/544,0,0);
   ctx.translate(-640,-96);
 }
 function halo(x,y,r,alpha){
   const light = ctx.createRadialGradient(x,y,0,x,y,r);
   light.addColorStop(0,'#b4ffff');
   light.addColorStop(.24,'#35eaff99');
   light.addColorStop(.6,'#008aff38');
   light.addColorStop(1,'#006fff00');
   ctx.globalAlpha = alpha;
   ctx.fillStyle = light;
   ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 function paint(t){
   ctx.clearRect(640,96,672,544);
   ctx.save();
   ctx.globalCompositeOperation='lighter';
   // Two slow swells drift out of phase. Light fills from the tack to the peak.
   const swell = .5 + .34*sin(t*.93-.8) + .16*sin(t*1.57+1);
   const gust = .5 + .5*cos(t*.77+.8);
   canvas.style.opacity = (.09+.91*swell).toFixed(3);
   halo(717,553,72,.08+.42*swell);
   halo(1011,153,49,.04+.2*gust);
   ctx.clip(sail);
   halo(883,371,290,.06+.27*swell);
   for(let i=0;i<6;i++){
     const p = (t/8.2+i/6)%1;
     const a = sin(PI*p);
     const x = 716+296*p+38*sin(p*PI);
     const y = 557-408*p+35*sin(p*PI);
     halo(x,y,100+62*swell,a*(.14+.58*(.5+.5*sin(t*.93-i*2.3))));
   }
   // Soft veils and fine refracted edges travel over the painted current.
   for(let i=0;i<9;i++){
     const side = i-4;
     const phase = t*1.24+i*.87;
     const energy = .5+.5*sin(phase*.7);
     const ribbon = new Path2D();
     const start = 793 + side*13 + 15*sin(phase);
     const end = 927 + side*11 + 13*cos(phase*.86);
     ribbon.moveTo(714,558);
     ribbon.bezierCurveTo(743+side*8,460,start,492+side*13,869+side*12,393+side*10+11*cos(phase));
     ribbon.bezierCurveTo(end,310+side*8,991+side*7,297+side*16+21*sin(phase),1014,148);
     const pos = (t/6.7+i*.382)%1;
     const drift = ctx.createLinearGradient(714+300*(pos*1.6-.62),558-410*(pos*1.6-.62),
                                              714+300*(pos*1.6+.02),558-410*(pos*1.6+.02));
     drift.addColorStop(0,'#008eff00');
     drift.addColorStop(.5,'#9cffff');
     drift.addColorStop(1,'#009fff00');
     ctx.strokeStyle=drift;
     const power=(.22+.7*energy)*Math.min(1,6*pos,6*(1-pos));
     for(const [width,weight] of [[19,.07],[5,.18],[1.45,.85]]){
       ctx.lineWidth=width;
       ctx.globalAlpha=weight*power;
       ctx.stroke(ribbon);
     }
   }
   // A fainter second lobe catches the lower part of the sail.
   halo(1037+78*sin(t*.82),452+14*cos(t*.86),156,.30*gust);
   ctx.globalCompositeOperation='destination-out';
   ctx.globalAlpha=.86;
   ctx.lineWidth=1.6;
   ctx.stroke(cables);
   ctx.restore();
 }
 function tick(now){
   frame=requestAnimationFrame(tick);
   if(now-last < 1000/30-1) return;
   clock += Math.min(65,now-last)/1000;
   last=now;
   paint(clock);
 }
 function sync(){
   cancelAnimationFrame(frame);
   if(!onscreen || document.hidden || still.matches) return;
   resize();
   last=performance.now();
   frame=requestAnimationFrame(tick);
 }
 if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;sync()}).observe(canvas);
 }
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',sync);
 still.addEventListener('change',sync);
 sync();
})();
