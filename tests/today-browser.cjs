const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
// Today in a real browser: node tests/today-browser.cjs (needs playwright; CHROME_PATH for your own Chromium). Pictures go to SHOTS.
const root=require('path').join(__dirname,'..'),T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.wasm':'application/wasm','.svg':'image/svg+xml'};
const hits=[];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/api/hit'){let b='';q.on('data',d=>b+=d).on('end',()=>{hits.push(b);r.end()});return}if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(root,p),(e,b)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',T[path.extname(p)]||'application/octet-stream');r.end(b)})}).listen(8123);
const U='http://localhost:8123',DAY=864e5,S=(process.env.SHOTS||require('os').tmpdir())+'/td-';
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
const page=async(o={},init)=>{const c=await b.newContext({viewport:{width:360,height:780},...o});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));if(init)await p.addInitScript(init);return p};
const test=async(n,f)=>{try{await f();console.log('PASS',n)}catch(e){console.log('FAIL',n,e.message.slice(0,600));process.exitCode=1}};
const today=()=>Math.floor(Date.now()/DAY);
await test('home, first visit: three tickets, nothing written',async()=>{
 for(const [n,v] of [['phone',{width:360,height:780}],['tablet',{width:900,height:900}],['wide',{width:3440,height:1440}]]){
  const p=await page({viewport:v});await p.goto(U+'/');await p.waitForSelector('.ticket');
  assert.equal(await p.locator('.ticket').count(),3);
  const keys=await p.evaluate(()=>Object.keys(localStorage));assert(!keys.some(k=>/mft_save|orbitRush/.test(k)),keys.join());
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'sideways');
  await p.locator('#today').scrollIntoViewIfNeeded();await p.waitForTimeout(700);await p.screenshot({path:S+n+'-top.png'});
  await p.evaluate(()=>document.querySelector('#today').scrollIntoView());await p.waitForTimeout(500);await p.screenshot({path:S+n+'.png'});assert.deepEqual(p.errs,[]);await p.context().close()}
});
await test('home, a player back: reads both saves, changes neither',async()=>{
 const p=await page();await p.goto(U+'/404.html');
 const d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const mk=(claimed,n)=>JSON.stringify({version:16,counters:{fusions:n},objectives:{dailyDate:t,daily:[0,1,2].map(i=>({counter:'fusions',baseline:0,target:2,claimed:claimed.includes(i)}))}});
 const set=async(o,m)=>p.evaluate(([o,m])=>{localStorage['orbitRush.save.v1']=o;localStorage.mft_save=m},[o,m]);
 const txt=async()=>{await p.goto(U+'/');await p.waitForSelector('.ticket');return p.innerText('#todayCards')};
 const o=JSON.stringify({daily:{day:today(),score:42,t:1}});
 await set(o,mk([0],2));let s=await txt();assert.match(s,/You scored 42/);assert.match(s,/2 ready to claim/);
 assert.equal(await p.evaluate(()=>localStorage['orbitRush.save.v1']),o);assert.equal(await p.evaluate(()=>localStorage.mft_save),mk([0],2));
 await set(o,mk([0],0));assert.match(await txt(),/1 of 3 done/);
 await set(o,mk([0,1,2],9));assert.match(await txt(),/New goals at midnight/);await p.locator('#today').scrollIntoViewIfNeeded();await p.screenshot({path:S+'phone-done.png'});
 for(const bad of ['{','null','[]','5','{"daily":7,"objectives":{"daily":[null,3]}}']){await set(bad,bad);assert.match(await txt(),/first run counts/)}
 for(const l of ['es','pt','id','fil']){await p.goto(U+'/?lang='+l);await p.waitForSelector('.ticket');const x=await p.innerText('#today');assert(!/undefined|\{/.test(x));if(l!=='fil'&&l!=='id')assert(!/free in/.test(x));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),l);await p.locator('#today').scrollIntoViewIfNeeded();await p.screenshot({path:S+'phone-'+l+'.png'})}
 assert.deepEqual(p.errs,[]);
});
await test('blocked storage: the list still shows',async()=>{const p=await page({},()=>Object.defineProperty(window,'localStorage',{get(){throw Error('no')}}));await p.goto(U+'/');await p.waitForSelector('.ticket');assert.equal(await p.locator('.ticket').count(),3)});
await test('challenge a friend: the link opens that day, tagged',async()=>{
 const p=await page({permissions:['clipboard-read','clipboard-write']},()=>{navigator.share=undefined});await p.goto(U+'/');await p.click('.ticket.orbit-rush button');await p.waitForFunction(()=>document.querySelector('.says').textContent);
 const c=await p.evaluate(()=>navigator.clipboard.readText());const l=c.match(/http\S+/)[0];assert.match(l,/\?daily=\d{8}&ref=friend$/);
 await p.goto(l);await p.waitForSelector('#sh-daily:not(.hidden)',{timeout:20000});await p.waitForTimeout(800);assert.match(await p.innerText('#d-info'),/first run counts/);assert.deepEqual(p.errs,[]);
});
await test('Play goes to the Daily, and a Play click is counted once',async()=>{hits.length=0;const p=await page();await p.goto(U+'/');await p.click('.ticket.orbit-rush .go');await p.waitForSelector('#sh-daily:not(.hidden)',{timeout:20000});await p.waitForTimeout(600);assert.match(await p.innerText('#d-info'),/first run counts/);assert.equal(hits.filter(h=>/"play","ref/.test(h)).length,1,hits.join('|'))});
await test('Orbit Rush: after a run, Daily Orbit opens; after the Daily, More today; nothing shows mid-run',async()=>{
 for(const [n,v] of [['phone',{width:360,height:780}],['short',{width:360,height:560}],['wide',{width:3440,height:1440}]]){
 const p=await page({viewport:v});await p.goto(U+'/play/orbit-rush/');await p.waitForTimeout(2500);
 const die=()=>p.evaluate(()=>{Game.score=7;Game.rings=7;UI.gameOver()});
 await p.evaluate(()=>{document.querySelector('#btn-play')?.click()});await p.waitForTimeout(800);await die();await p.waitForTimeout(1800);
 assert(await p.isVisible('#ets-today'));assert.equal(await p.innerText('#ets-today'),await p.textContent('#sh-daily-h'));await p.screenshot({path:S+'or-'+n+'.png'});
 const box=await p.locator('#ets-today').boundingBox();assert(box.y+box.height<=v.height&&box.x>=0&&box.x+box.width<=v.width,n+JSON.stringify(box));
 await p.click('#ets-today');await p.waitForSelector('#sh-daily:not(.hidden)');assert(await p.isHidden('#over'));
 assert.equal(await p.evaluate(()=>S.daily.day),-1,'opening it spends nothing');
 await p.click('#btn-d-play');await p.waitForTimeout(700);await die();await p.waitForTimeout(1800);assert.equal(await p.innerText('#ets-today'),'Today');await p.screenshot({path:S+'or-daily-'+n+'.png'});
 const b2=await p.locator('#ets-today').boundingBox();assert(b2.y+b2.height<=v.height&&b2.x>=0&&b2.x+b2.width<=v.width,n+JSON.stringify(b2));
 await p.click('#ets-today');await p.waitForURL(/#today$/);assert.deepEqual(p.errs,[]);await p.context().close()}
});

await test('Monster Fusion: the line shows only once all three goals are claimed; ?today=1 opens the goals for a keeper, never for a new one',async()=>{
 for(const [n,v] of [['phone',{width:360,height:780}],['wide',{width:3440,height:1440}]]){
 const p=await page({viewport:v});await p.goto(U+'/play/monster-fusion-tycoon/?today=1');await p.waitForTimeout(4000);
 const press=async()=>{await p.mouse.click(v.width/2,v.height*.75);await p.waitForTimeout(1500)};
 await press();if(!await p.evaluate(()=>document.getElementById('start')?.classList.contains('gone')??true)){await p.evaluate(()=>document.querySelector('#start button')?.click());await p.waitForTimeout(1500)}
 assert(!await p.evaluate(()=>document.getElementById('tab-objectives').classList.contains('active')),'new keeper stays with Cinder');
 await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await p.waitForTimeout(300);
 const s=await p.evaluate(()=>localStorage.mft_save);assert(s,'a save');
 const edit=f=>p.context().newPage().then(async q=>{await q.goto(U+'/404.html');await q.evaluate(f);await q.close()});
 // a keeper with the tour behind them, two goals claimed and one ready
 await p.goto(U+'/404.html');
 await p.evaluate(s=>{const o=JSON.parse(s);o.tutorial.done=true;const d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');o.counters.fusions=5;o.objectives.dailyDate=t;o.objectives.daily=[0,1,2].map(i=>({id:t+'_'+i,kind:'fuse',label:'Perform '+(i+1)+' fusions',target:i+1,baseline:0,counter:'fusions',claimed:i<2}));localStorage.mft_save=JSON.stringify(o)},s);
 await p.goto(U+'/play/monster-fusion-tycoon/?today=1');await p.waitForTimeout(3000);await p.evaluate(()=>document.querySelector('#start button')?.click());await press();await p.waitForTimeout(1500);
 assert(await p.evaluate(()=>document.getElementById('tab-objectives').classList.contains('active')),'goals open');
 assert(await p.isHidden('#ets-today'));await p.click('#tab-objectives .section [data-daily]');await p.waitForTimeout(400);assert(await p.isVisible('#ets-today'));
 await p.waitForTimeout(3000);assert(await p.isVisible('#ets-today'));await p.screenshot({path:S+'mft-'+n+'.png'});
 await p.click('#tabs [data-tab="shop"]');await p.waitForTimeout(200);assert(await p.isHidden('#ets-today'));
 await p.click('#tabs [data-tab="objectives"]');await p.waitForTimeout(200);await p.click('#ets-today');await p.waitForURL(/#today$/);await p.waitForSelector('.ticket');assert.match(await p.innerText('.ticket.monster-fusion-tycoon'),/midnight/);
 assert(await p.evaluate(()=>!!(document.querySelector('#today').compareDocumentPosition(document.querySelector('#games'))&4)),'list first');
 const y=await p.evaluate(()=>document.querySelector('#today').getBoundingClientRect().top);assert(y<300&&y>-50,'lands on it '+y);
 assert.deepEqual(p.errs,[]);await p.context().close()}
});
await b.close();srv.close()})();
