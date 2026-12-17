/* node tests/v256_test.js <port> [outdir] — v25.6 studio intro (t216u): tap gate first, sting decoded before the start,
   picture clock driven by the audio clock (start within 50 ms, no drift), hand-built voxel Bombo_Goat logo (no font),
   no clapperboard, background from real Block Z art (no intro_bg.webp), bar to 100% -> "Toca para entrar" -> menu,
   blocked autoplay, decode still running at the tap (spinner), audio dead (silent intro), offline SW start, save kept. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs");const port=process.argv[2]||8761,out=process.argv[3]||"/tmp/v256t";fs.mkdirSync(out,{recursive:true});
const URL0="http://127.0.0.1:"+port+"/index.html";
const CACHE="blockz-"+(process.env.BZVER||"25.6");const ARTOK=a=>{const m=/^(\d+)\/(\d+)$/.exec(a||"");return !!m&&m[1]===m[2]&&+m[2]>=16;};const R=[];function ok(name,cond,info){R.push({name,ok:!!cond,info:info===undefined?"":info});console.log((cond?"PASS ":"FAIL ")+name+(info!==undefined?"  "+JSON.stringify(info).slice(0,300):""));}
const launch=()=>chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});
async function page(b,w,h,errs,reqs){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();
  p.on("pageerror",e=>errs.push(w+" pe:"+e.message));p.on("console",m=>{if(m.type()==="error")errs.push(w+" c:"+m.text().slice(0,200));});
  if(reqs)p.on("request",r=>reqs.push(r.url()));return p;}
const st=p=>p.evaluate(()=>__v256.state());
const TXTCAP=()=>{window.__txt=[];window.__sh=[];setInterval(()=>{try{if(window.__v256){const q=__v256.state();if(q.phase==="intro"||q.phase==="hold")__sh.push([q.t,q.shown]);}}catch(e){}},30);
  const P=CanvasRenderingContext2D.prototype;["fillText","strokeText"].forEach(k=>{const o=P[k];P[k]=function(s){try{if(window.__v256){const ph=__v256.state().phase;if(ph!=="done")__txt.push(ph+"|"+String(s));}}catch(e){}return o.apply(this,arguments);};});};
async function luma(p){return p.evaluate(()=>{const c=document.getElementById("gameCanvas"),x=c.getContext("2d"),d=x.getImageData(0,0,c.width,c.height).data;let s=0,n=0;for(let i=0;i<d.length;i+=64){s+=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];n++;}return +(s/n).toFixed(1);});}
async function until(p,fn,arg,ms){const t0=Date.now();while(Date.now()-t0<(ms||15000)){if(await p.evaluate(fn,arg).catch(()=>false))return true;await p.waitForTimeout(15);}return false;}
async function gold(p){return p.evaluate(()=>{const G=__v256.geo(),c=document.getElementById("gameCanvas"),x=c.getContext("2d"),k=c.width/SW;
  const d=x.getImageData(Math.max(0,(G.cx-G.lw/2)*k)|0,Math.max(0,(G.cy-G.lh*0.5)*k)|0,(G.lw*k)|0,(G.lh*k)|0).data;let n=0,t=0;
  for(let i=0;i<d.length;i+=16){t++;if(d[i]>200&&d[i+1]>140&&d[i+2]<130)n++;}return {frac:+(n/t).toFixed(3)};});}
/* iOS Safari / Android Chrome autoplay blocking: AudioContext stays suspended, resume() never settles before a gesture */
const BLOCK=()=>{const AC=window.AudioContext||window.webkitAudioContext;let gest=false;
  ["pointerup","touchend","click"].forEach(t=>window.addEventListener(t,()=>{gest=true;},true));
  class Blocked extends AC{constructor(o){super(o);super.suspend();}
    get state(){const s=super.state;return gest||s==="closed"?s:"suspended";}
    resume(){if(!gest)return new Promise(()=>{});return super.resume();}}
  window.AudioContext=Blocked;window.webkitAudioContext=Blocked;window.__blocked=1;};
/* audio that never comes up, even after the tap */
const DEAD=()=>{const AC=window.AudioContext;class Dead extends AC{constructor(o){super(o);super.suspend();}get state(){return "suspended";}resume(){return new Promise(()=>{});}}window.AudioContext=Dead;window.webkitAudioContext=Dead;};
/* slow decoder: decodeAudioData settles 1.5 s late */
const SLOWDEC=()=>{const P=(window.AudioContext).prototype,o=P.decodeAudioData;P.decodeAudioData=function(ab,okc,bad){const self=this;return new Promise((res,rej)=>{setTimeout(()=>{o.call(self,ab).then(b=>{okc&&okc(b);res(b);},e=>{bad&&bad(e);rej(e);});},1500);});};};
const GATE=()=>window.__v256&&__v256.state().phase==="gate"&&!!window.__game&&__game().state==="title";
(async()=>{const errs=[];let b=await launch();
const src=fs.readFileSync(__dirname+"/../js/68_v254.js","utf8");
ok("module has no clapperboard code (clap/slate/stripes/clack)",!/clap|\bslate|\bstripes\(|clack/i.test(src.replace(/\/\*[\s\S]*?\*\//g,"")));
ok("logo glyphs are vector cells, no font in the logo code",/var BZL=/.test(src)&&!/BZL[\s\S]{0,4000}\.font\s*=/.test(src.slice(src.indexOf("var BZL="),src.indexOf("/* ---------------- intro art"))));
for(const [w,h] of [[915,412],[740,360]]){
 const reqs=[];let p=await page(b,w,h,errs,reqs);await p.addInitScript(TXTCAP);await p.goto(URL0+"?t="+Date.now());
 ok(w+" tap gate shows first",await until(p,GATE),await st(p).catch(()=>null));
 await until(p,()=>__v256.state().artReady&&__v256.state().snd.buf,null,15000);await p.waitForTimeout(1200);
 let s=await st(p);await p.screenshot({path:out+"/"+w+"_0gate.jpg",type:"jpeg",quality:82});
 ok(w+" gate holds: intro not started, no sting playing, no menu music",s.phase==="gate"&&s.t===0&&s.jingle===0&&s.musicMode!=="menu",{ph:s.phase,t:s.t,j:s.jingle,mm:s.musicMode});
 ok(w+" preloads behind the gate: game art (horde, world strip; heroes only before v27) + sting decoded",ARTOK(s.art)&&s.snd.buf&&s.snd.dur>4,{art:s.art,snd:s.snd});
 const Lg=await luma(p);ok(w+" gate is a dark screen",Lg<20,Lg);
 await p.touchscreen.tap(w/2,h/2);
 await until(p,()=>__v256.state().t>0.05);s=await st(p);
 ok(w+" tap starts picture + sting together (audio clock, |start diff| <= 50 ms)",s.phase==="intro"&&s.jingle===1&&s.how==="sync"&&s.clk==="audio"&&Math.abs(s.sync.startDiff)<=50,{sync:s.sync,how:s.how,clk:s.clk});
 ok(w+" no menu music under the intro",s.musicMode!=="menu",s.musicMode);
 await until(p,()=>__v256.state().t>=1.25);await p.screenshot({path:out+"/"+w+"_1dark.jpg",type:"jpeg",quality:82});
 const L0=await luma(p);const g0=await gold(p);
 ok(w+" pre-hit stage is dark (silhouettes, logo unlit)",L0<30&&g0.frac<0.05,{luma:L0,gold:g0.frac});
 await until(p,()=>__v256.state().t>=__v256.T.snap+0.55);const L1=await luma(p);const g1=await gold(p);await p.screenshot({path:out+"/"+w+"_2lit.jpg",type:"jpeg",quality:82});
 ok(w+" scene lights up all at once on the hit (luma jump >= 3x)",L1>=L0*3&&L1>45,{pre:L0,post:L1});
 ok(w+" Bombo_Goat lettering lit (gold pixels in logo box)",g1.frac>0.07,g1);
 const rq=reqs.map(u=>u.replace(/^https?:\/\/[^/]+\//,""));
 ok(w+" background is real game art: world strip + hero + zombie sprites requested, no intro_bg.webp / old logo image",!rq.some(u=>/intro_bg|bombo_goat_logo/.test(u))&&rq.some(u=>/intro_worlds\.webp/.test(u))&&(rq.some(u=>/classic_f_hd/.test(u))||rq.some(u=>/w6_astronauta_f/.test(u)))&&rq.some(u=>/z_tank_f/.test(u)),rq.filter(u=>/ui\/|spr\//.test(u)).slice(0,6));
 s=await st(p);ok(w+" no audio/picture drift while running (max |picture - audio| <= 50 ms)",s.sync.driftMax<=50&&s.sync.n>30,s.sync);
 const shs0=await p.evaluate(()=>__sh.slice());
 ok(w+" preload reached 100%",await until(p,()=>__v256.state().shown>=1&&__v256.state().pre>=1,null,14000));
 ok(w+" transitions to ready-to-enter",await until(p,()=>__v256.state().phase==="ready",null,14000),(await st(p)).phase);
 await p.waitForTimeout(500);await p.screenshot({path:out+"/"+w+"_3ready.jpg",type:"jpeg",quality:82});
 const shs=await p.evaluate(()=>__sh.slice());const full=(shs.find(q=>q[1]>=1)||[99])[0];
 ok(w+" loading bar climbs monotonically to 100%",shs.every((q,i)=>!i||q[1]>=shs[i-1][1])&&full<12,{full,n:shs.length});
 s=await st(p);ok(w+" logo + heroes + bar + pill unclipped (0 overflow)",s.ovf===0,s.ovfL);
 const G=await p.evaluate(()=>__v256.geo());ok(w+" logo box fully on screen",G.cx-G.lw/2>=0&&G.cx+G.lw/2<=w&&G.cy-G.lh*0.56>=0,G);
 ok(w+" bar hit 100% with the ¡LISTO! burst",s.fullT>0);
 const tx=await p.evaluate(()=>__txt.slice());
 ok(w+" no font-drawn logo text and no clapper text (TOMA/ESCENA/ACCIÓN/CLACK)",!tx.some(q=>/\|Bombo_Goat$/.test(q))&&!tx.some(q=>/TOMA|ESCENA|ACCI[OÓ]N|CLACK/i.test(q))&&tx.some(q=>/gate\|Toca para empezar/.test(q))&&tx.some(q=>/LISTO/.test(q)),[...new Set(tx)].slice(0,10));
 ok(w+" ready: title state, splash still up",s.splash===1&&(await p.evaluate(()=>__game().state))==="title");
 await p.touchscreen.tap(w/2,h*0.6);await p.waitForTimeout(900);
 s=await st(p);const m=await p.evaluate(()=>({gs:__game().state,sp:titleSplash,hits:(MENU.hits||[]).map(x=>x.id)}));
 ok(w+" tap enters the main menu",s.phase==="done"&&m.sp===0&&m.gs==="title"&&m.hits.length>3,{phase:s.phase});
 ok(w+" menu music starts after entering",await until(p,()=>__audio.musicMode==="menu",null,3000));
 await p.screenshot({path:out+"/"+w+"_4menu.jpg",type:"jpeg",quality:82});
 const hb=await p.evaluate(()=>{const H=MENU.hits||[];const x=H.find(q=>q.data==="heroes")||H.find(q=>q.id==="heroes")||H.find(q=>/tile|nav|side/.test(q.id)&&String(q.data).indexOf("hero")>=0);return x?{x:x.x+x.w/2,y:x.y+x.h/2,id:x.id}:null;});
 if(hb){await p.touchscreen.tap(hb.x,hb.y);await p.waitForTimeout(700);}
 ok(w+" first menu tap works after entering (Héroes opens)",hb&&(await p.evaluate(()=>__game().state))==="heroes",hb);
 await p.evaluate(()=>{PROF.coins=4321;PROF.gems=77;profSave();});
 const before=await p.evaluate(()=>localStorage.getItem("bz_profile"));
 await p.reload();ok(w+" reload: tap gate again",await until(p,GATE));
 const mid=await p.evaluate(()=>({c:PROF.coins,g:PROF.gems,ls:localStorage.getItem("bz_profile")}));
 ok(w+" save data preserved (reload with the gate, profile untouched)",mid.c===4321&&mid.g===77&&mid.ls===before,{c:mid.c,g:mid.g});
 await until(p,()=>__v256.state().snd.buf);await p.touchscreen.tap(w/2,h/2);
 await until(p,()=>__v256.state().t>=2.0&&__v256.state().pre>=1);await p.waitForTimeout(500);await p.touchscreen.tap(w/2,h/2);await p.waitForTimeout(700);
 s=await st(p);ok(w+" tap during intro skips once preloading is ready",s.phase==="done"&&s.skipped===1&&(await p.evaluate(()=>titleSplash))===0,{phase:s.phase,how2:s.how2});
 await p.context().close();
}
/* B1: browser blocks audio until a gesture: gate tap unlocks it and both start together */
{const w=915,h=412;let p=await page(b,w,h,errs);await p.addInitScript(BLOCK);await p.goto(URL0+"?t="+Date.now());
 await until(p,GATE);await until(p,()=>__v256.state().snd.buf);await p.waitForTimeout(800);let s=await st(p);
 ok("blocked: gate waits, audio suspended, nothing animating",s.phase==="gate"&&s.actx!=="running"&&s.t===0,{a:s.actx,ph:s.phase});
 await p.touchscreen.tap(w/2,h/2);await until(p,()=>__v256.state().t>0.05,null,4000);s=await st(p);
 ok("blocked: the gate tap unlocks audio and starts sting + picture in sync",s.actx==="running"&&s.jingle===1&&s.clk==="audio"&&Math.abs(s.sync.startDiff)<=50,{a:s.actx,how:s.how,sync:s.sync});
 ok("blocked: no menu music under the sting",s.musicMode!=="menu",s.musicMode);
 ok("blocked: reaches ready",await until(p,()=>__v256.state().phase==="ready",null,15000));
 await p.touchscreen.tap(w/2,h*0.6);await p.waitForTimeout(500);
 ok("blocked: enters the menu, menu music follows",(await p.evaluate(()=>titleSplash))===0&&await until(p,()=>__audio.musicMode==="menu",null,3000));
 await p.context().close();}
/* B2: decode still running at the tap: spinner, then both start together */
{const w=915,h=412;let p=await page(b,w,h,errs);await p.addInitScript(SLOWDEC);await p.goto(URL0+"?t="+Date.now());
 await until(p,GATE);await p.touchscreen.tap(w/2,h/2);await p.waitForTimeout(150);let s=await st(p);
 const w0=s.phase==="wait"&&!s.snd.buf;await p.screenshot({path:out+"/spinner.jpg",type:"jpeg",quality:82});
 await until(p,()=>__v256.state().t>0.05,null,6000);s=await st(p);
 ok("slow decode: spinner while decoding, then sting + picture start together",w0&&s.spin&&s.jingle===1&&s.how==="sync"&&Math.abs(s.sync.startDiff)<=50,{w0,spin:s.spin,sync:s.sync});
 await p.context().close();}
/* B3: audio never comes up: the intro plays silently instead of hanging */
{const w=740,h=360;let p=await page(b,w,h,errs);await p.addInitScript(DEAD);await p.goto(URL0+"?t="+Date.now());
 await until(p,GATE);await p.waitForTimeout(600);await p.touchscreen.tap(w/2,h/2);
 const st1=await until(p,()=>__v256.state().phase==="intro",null,5000);let s=await st(p);
 ok("dead audio: silent intro starts after a short wait (no hang)",st1&&s.jingle===0&&/^silent/.test(s.how),{how:s.how,ph:s.phase});
 ok("dead audio: reaches ready and enters the menu",await until(p,()=>__v256.state().phase==="ready",null,15000)&&(await p.touchscreen.tap(w/2,h*0.6),await p.waitForTimeout(500),await p.evaluate(()=>titleSplash===0)));
 await p.context().close();}
await b.close();
/* C: offline cold start from the service-worker cache */
b=await launch();
{const w=740,h=360;const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();const oe=[];
 p.on("pageerror",e=>oe.push("pe:"+e.message));p.on("console",m=>{if(m.type()==="error")oe.push("c:"+m.text().slice(0,160));});
 await p.goto(URL0+"?sw");
 const sw=await until(p,async(CACHE)=>{if(!navigator.serviceWorker.controller)return false;const k=await caches.keys();if(!k.includes(CACHE))return false;const c=await caches.open(CACHE);for(const u of ["js/68_v254.js","assets/ui/intro_worlds.webp","assets/mus2/intro_bombo_goat.mp3","assets/spr/classic_f_hd.webp","assets/spr/pf_f.webp","assets/spr/wajallo_f.webp"])if(!(await c.match(u)))return false;return true;},CACHE,30000);
 const keys=await p.evaluate(()=>caches.keys());ok("SW active, cache "+CACHE+" holds js/68_v254.js + intro_worlds + sting + hero sprites",sw,keys);
 const noOld=await p.evaluate(async(CACHE)=>{const c=await caches.open(CACHE);return !(await c.match("assets/ui/intro_bg.webp"));},CACHE);ok("SW cache has no intro_bg.webp",noOld);
 await p.waitForTimeout(1500);
 await ctx.setOffline(true);await p.reload();
 const g=await until(p,GATE,null,20000);await until(p,()=>__v256.state().snd.buf&&__v256.state().artReady,null,10000);
 await p.touchscreen.tap(w/2,h/2);await until(p,()=>__v256.state().t>0.05,null,5000);let s=await p.evaluate(()=>__v256.state());
 ok("offline: gate, then intro in sync with the cached sting",g&&ARTOK(s.art)&&s.jingle===1&&Math.abs(s.sync.startDiff)<=50,s&&{art:s.art,sync:s.sync,how:s.how});
 const rd=await until(p,()=>__v256.state().phase==="ready",null,20000);
 await p.touchscreen.tap(w/2,h*0.6);await p.waitForTimeout(800);
 ok("offline: reaches ready, tap enters the menu",rd&&await p.evaluate(()=>titleSplash===0&&__game().state==="title"));
 await p.screenshot({path:out+"/offline_menu.jpg",type:"jpeg",quality:80});
 const realErr=oe.filter(e=>!/net::ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e));
 ok("offline: 0 page errors",realErr.length===0,oe.slice(0,5));
 await ctx.close();}
await b.close();
ok("0 console/page errors",errs.length===0,errs.slice(0,8));
const pass=R.filter(r=>r.ok).length;console.log("\n"+pass+"/"+R.length+" passed");fs.writeFileSync(out+"/results.json",JSON.stringify(R,null,1));process.exit(pass===R.length?0:1);})();
