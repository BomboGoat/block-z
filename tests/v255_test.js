/* node tests/v255_test.js <port> [outdir] — v25.5 studio intro (t214u/t215u): dark stage -> sudden illumination of the painted
   splash, custom Bombo_Goat lettering, clean clapperboard (no scene/take text), real studio sting MP3, arcade loading bar to
   100% -> ready -> menu, skip, blocked-autoplay unlock, save kept, offline via SW. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs");const port=process.argv[2]||8754,out=process.argv[3]||"/tmp/v255t";fs.mkdirSync(out,{recursive:true});
const URL0="http://127.0.0.1:"+port+"/index.html";
const R=[];function ok(name,cond,info){R.push({name,ok:!!cond,info:info===undefined?"":info});console.log((cond?"PASS ":"FAIL ")+name+(info!==undefined?"  "+JSON.stringify(info).slice(0,300):""));}
const launch=(policy)=>chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy="+policy]});
async function page(b,w,h,errs,ctxOpt){const ctx=await b.newContext(Object.assign({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true},ctxOpt||{}));const p=await ctx.newPage();
  p.on("pageerror",e=>errs.push(w+" pe:"+e.message));p.on("console",m=>{if(m.type()==="error")errs.push(w+" c:"+m.text().slice(0,200));});return p;}
const st=p=>p.evaluate(()=>__v255.state());
const TXTCAP=()=>{window.__txt=[];window.__sh=[];setInterval(()=>{try{if(window.__v255){const q=__v255.state();if(q.phase!=="done")__sh.push([q.t,q.shown]);}}catch(e){}},30);const P=CanvasRenderingContext2D.prototype;["fillText","strokeText"].forEach(k=>{const o=P[k];P[k]=function(s){try{if(window.__v255&&__v255.state().phase!=="done")__txt.push(String(s));}catch(e){}return o.apply(this,arguments);};});};
async function luma(p){return p.evaluate(()=>{const c=document.getElementById("gameCanvas"),x=c.getContext("2d"),d=x.getImageData(0,0,c.width,c.height).data;let s=0,n=0;for(let i=0;i<d.length;i+=64){s+=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];n++;}return +(s/n).toFixed(1);});}
async function until(p,fn,arg,ms){const t0=Date.now();while(Date.now()-t0<(ms||15000)){if(await p.evaluate(fn,arg))return true;await p.waitForTimeout(20);}return false;}
async function gold(p){return p.evaluate(()=>{const G=__v255.geo(),c=document.getElementById("gameCanvas"),x=c.getContext("2d"),k=c.width/SW;
  const d=x.getImageData(Math.max(0,(G.cx-G.lw/2)*k)|0,Math.max(0,(G.cy-G.lh*0.5)*k)|0,(G.lw*k)|0,(G.lh*k)|0).data;let n=0,t=0;
  for(let i=0;i<d.length;i+=16){t++;if(d[i]>200&&d[i+1]>140&&d[i+2]<130)n++;}return {frac:+(n/t).toFixed(3)};});}
async function clapWhite(p){return p.evaluate(()=>{const G=__v255.geo(),c=document.getElementById("gameCanvas"),x=c.getContext("2d"),k=c.width/SW;
  const d=x.getImageData(((G.cx-G.cw/2)*k)|0,((G.bodyTop)*k)|0,(G.cw*k)|0,(G.bh*0.2*k)|0).data;let w=0,bl=0,t=0;
  for(let i=0;i<d.length;i+=16){t++;const s=d[i]+d[i+1]+d[i+2];if(s>600)w++;else if(s<90)bl++;}return {white:+(w/t).toFixed(3),black:+(bl/t).toFixed(3)};});}
/* emulate iOS Safari / Android Chrome autoplay blocking: the AudioContext stays suspended and resume() never
   settles until the first real gesture (headless Chrome ignores --autoplay-policy for WebAudio) */
const BLOCK=()=>{const AC=window.AudioContext||window.webkitAudioContext;let gest=false;
  ["pointerup","touchend","click"].forEach(t=>window.addEventListener(t,()=>{gest=true;},true));
  class Blocked extends AC{constructor(o){super(o);super.suspend();}
    get state(){const s=super.state;return gest||s==="closed"?s:"suspended";}
    resume(){if(!gest)return new Promise(()=>{});return super.resume();}}
  window.AudioContext=Blocked;window.webkitAudioContext=Blocked;window.__blocked=1;};
async function blocked(b,w,h,errs){const p=await page(b,w,h,errs);await p.addInitScript(BLOCK);return p;}
(async()=>{const errs=[];let b=await launch("no-user-gesture-required");
for(const [w,h] of [[915,412],[740,360]]){
 /* A: full intro with autoplay allowed */
 let p=await page(b,w,h,errs);await p.addInitScript(TXTCAP);await p.goto(URL0+"?t="+Date.now());
 await until(p,()=>window.__v255&&__v255.state().t>0.05);
 ok(w+" intro starts on open (phase intro, splash up)",(await st(p)).phase==="intro"&&(await st(p)).splash===1);
 await until(p,()=>__v255.state().t>=1.25);
 let s=await st(p);await p.screenshot({path:out+"/"+w+"_a_open.jpg",type:"jpeg",quality:82});
 const L0=await luma(p);const g0=await gold(p);
 ok(w+" pre-snap stage is dark (mean luma low, logo still unlit)",L0<28&&g0.frac<0.05,{luma:L0,gold:g0.frac});
 ok(w+" intro art loaded (painted splash + Bombo_Goat logo image) and studio sting MP3 decoded",s.art.bg&&s.art.logo&&s.snd.buf&&s.snd.dur>4,{art:s.art,snd:s.snd});
 ok(w+" clapper open before the snap",s.clap<-0.35&&!s.snapped,{clap:s.clap});
 ok(w+" jingle scheduled in sync with autoplay",s.jingle===1&&/^sync/.test(s.how)&&s.actx==="running",{j:s.jingle,how:s.how,a:s.actx});
 ok(w+" no menu music under the intro",s.musicMode!=="menu",s.musicMode);
 await until(p,()=>__v255.state().t>=__v255.T.snap+0.02);await p.screenshot({path:out+"/"+w+"_b_snap.jpg",type:"jpeg",quality:82});
 await until(p,()=>__v255.state().t>=__v255.T.snap+0.3);s=await st(p);
 const cwh=await clapWhite(p);
 ok(w+" clapper snapped shut (angle 0 after snap, went past -0.5 before)",s.snapped&&Math.abs(s.clap)<0.001&&s.maxClap<=-0.5,{clap:s.clap,max:s.maxClap});
 ok(w+" clapper stripes visible (black + white)",cwh.white>0.15&&cwh.black>0.15,cwh);
 await until(p,()=>__v255.state().t>=__v255.T.snap+0.55);const L1=await luma(p);const g1=await gold(p);
 ok(w+" background lights up all at once on the hit (luma jump >= 3x)",L1>=L0*3&&L1>45,{pre:L0,post:L1});
 ok(w+" Bombo_Goat lettering lit (gold pixels in logo box)",g1.frac>0.07,g1);
 const sh0=(await st(p)).shown;
 await until(p,()=>__v255.state().t>=2.6);await p.screenshot({path:out+"/"+w+"_c_post.jpg",type:"jpeg",quality:82});
 const shs=await p.evaluate(()=>__sh.slice());const at=x=>{let v=0;for(const q of shs)if(q[0]<=x)v=q[1];return v;};const full=(shs.find(q=>q[1]>=1)||[99])[0];
 ok(w+" loading bar climbs smoothly 0 -> 100% (monotonic, ~2.5 s climb)",shs.every((q,i)=>!i||q[1]>=shs[i-1][1])&&at(0.3)<0.25&&at(1.2)>0.15&&at(1.2)<0.9&&full>1.8,{t03:at(0.3),t12:at(1.2),full});
 ok(w+" preload reached 100%",await until(p,()=>__v255.state().shown>=1&&__v255.state().pre>=1,null,14000),await st(p));
 ok(w+" transitions to ready-to-enter",await until(p,()=>__v255.state().phase==="ready",null,14000),(await st(p)).phase);
 await p.waitForTimeout(500);await p.screenshot({path:out+"/"+w+"_d_ready.jpg",type:"jpeg",quality:82});
 s=await st(p);ok(w+" zero clipped text (logo, clapper, loading bar, ready pill)",s.ovf===0,s.ovfL);
 ok(w+" bar hit 100% with the ¡LISTO! burst",s.fullT>0);
 const tx=await p.evaluate(()=>__txt.slice());const bad=tx.filter(q=>/TOMA|ESCENA|ACCI[OÓ]N|CLACK/i.test(q));
 ok(w+" zero 'TOMA 1' / 'ESCENA 1' / '¡ACCIÓN!' / 'CLACK' text drawn",bad.length===0&&tx.some(q=>/LISTO/.test(q)),{bad:bad.slice(0,4),n:tx.length});
 ok(w+" ready: title state, splash still up, intro ~3.6-5 s",s.splash===1&&(await p.evaluate(()=>__game().state))==="title"&&s.t<6,{t:s.t});
 await p.touchscreen.tap(w/2,h*0.6);await p.waitForTimeout(900);
 s=await st(p);const m=await p.evaluate(()=>({gs:__game().state,sp:titleSplash,hits:(MENU.hits||[]).map(x=>x.id)}));
 ok(w+" tap enters the main menu",s.phase==="done"&&m.sp===0&&m.gs==="title"&&m.hits.length>3,{phase:s.phase,hits:m.hits.slice(0,8)});
 ok(w+" menu music starts after entering",await until(p,()=>__audio.musicMode==="menu",null,3000));
 await p.screenshot({path:out+"/"+w+"_e_menu.jpg",type:"jpeg",quality:82});
 /* menu works: open Héroes with a real tap and come back */
 const hb=await p.evaluate(()=>{const H=MENU.hits||[];const x=H.find(q=>q.data==="heroes")||H.find(q=>q.id==="heroes")||H.find(q=>/tile|nav|side/.test(q.id)&&String(q.data).indexOf("hero")>=0);return x?{x:x.x+x.w/2,y:x.y+x.h/2,id:x.id}:null;});
 if(hb){await p.touchscreen.tap(hb.x,hb.y);await p.waitForTimeout(700);}
 ok(w+" first menu tap works after entering (Héroes opens)",hb&&(await p.evaluate(()=>__game().state))==="heroes",hb);
 /* save preserved across a reload with the intro */
 await p.evaluate(()=>{PROF.coins=4321;PROF.gems=77;profSave();});
 const before=await p.evaluate(()=>localStorage.getItem("bz_profile"));
 await p.reload();await until(p,()=>window.__v255&&__v255.state().t>0.2);
 const mid=await p.evaluate(()=>({c:PROF.coins,g:PROF.gems,ls:localStorage.getItem("bz_profile")}));
 ok(w+" save data preserved (reload replays intro, profile untouched)",mid.c===4321&&mid.g===77&&mid.ls===before,{c:mid.c,g:mid.g});
 /* skip: tap after preload done (audio already running) */
 await until(p,()=>__v255.state().t>=2.0&&__v255.state().pre>=1);await p.touchscreen.tap(w/2,h/2);await p.waitForTimeout(700);
 s=await st(p);ok(w+" tap during intro skips once preloading is ready",s.phase==="done"&&s.skipped===1&&(await p.evaluate(()=>titleSplash))===0,{phase:s.phase,how2:s.how2});
 await p.context().close();
}
await b.close();
/* B: browser blocks autoplay until a gesture */
b=await launch("no-user-gesture-required");
{const w=915,h=412;let p=await blocked(b,w,h,errs);await p.goto(URL0+"?t="+Date.now());
 await until(p,()=>window.__v255&&__v255.state().t>0.45);let s=await st(p);
 ok("blocked: audio suspended before any tap, intro keeps running",s.actx!=="running"&&s.jingle===0&&s.phase==="intro",{a:s.actx,j:s.jingle});
 await p.touchscreen.tap(w/2,h/2);await p.waitForTimeout(250);s=await st(p);
 ok("blocked: first tap unlocks audio, jingle joins in sync, no skip",s.actx==="running"&&s.jingle===1&&/^sync/.test(s.how)&&s.phase==="intro"&&s.taps===1,{a:s.actx,how:s.how,ph:s.phase,taps:s.taps});
 ok("blocked: no menu music under the jingle",s.musicMode!=="menu",s.musicMode);
 await until(p,()=>__v255.state().t>=2.2&&__v255.state().pre>=1);await p.touchscreen.tap(w/2,h/2);await p.waitForTimeout(800);s=await st(p);
 ok("blocked: second tap skips into the menu, menu music starts",s.phase==="done"&&(await p.evaluate(()=>titleSplash))===0&&await until(p,()=>__audio.musicMode==="menu",null,3000),s.how2);
 await p.context().close();
 p=await blocked(b,w,h,errs);await p.goto(URL0+"?t="+Date.now());
 await until(p,()=>__v255.state().phase==="ready",null,15000);s=await st(p);ok("blocked/no-tap: still reaches ready without audio",s.phase==="ready"&&s.jingle===0);
 await p.touchscreen.tap(w/2,h*0.6);await p.waitForTimeout(400);s=await st(p);
 ok("blocked/no-tap: first tap in ready plays the studio hit and enters",s.jingle===2&&s.phase==="done"&&/sting/.test(s.how),{how:s.how,ph:s.phase});
 ok("blocked/no-tap: menu music follows",await until(p,()=>__audio.musicMode==="menu",null,3000));
 await p.context().close();}
await b.close();
/* C: offline cold start from the service-worker cache */
b=await launch("no-user-gesture-required");
{const w=740,h=360;const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();const oe=[];
 p.on("pageerror",e=>oe.push("pe:"+e.message));p.on("console",m=>{if(m.type()==="error")oe.push("c:"+m.text().slice(0,160));});
 await p.goto(URL0+"?sw");
 const sw=await until(p,async()=>{if(!navigator.serviceWorker.controller)return false;const k=await caches.keys();if(!k.includes("blockz-25.5"))return false;const c=await caches.open("blockz-25.5");for(const u of ["js/68_v254.js","assets/ui/intro_bg.webp","assets/ui/bombo_goat_logo.webp","assets/mus2/intro_bombo_goat.mp3"])if(!(await c.match(u)))return false;return true;},null,30000);
 const keys=await p.evaluate(()=>caches.keys());ok("SW active, cache blockz-25.5 holds js/68_v254.js + intro_bg + logo + sting mp3",sw,keys);
 await p.waitForTimeout(1500);
 await ctx.setOffline(true);await p.reload();
 const rd=await until(p,()=>window.__v255&&__v255.state().phase==="ready",null,20000);let s=await p.evaluate(()=>window.__v255?__v255.state():null);
 ok("offline: intro plays (art + sting from cache) and reaches ready",rd&&s.art.bg&&s.art.logo&&s.snd.buf,s&&{ph:s.phase,pre:s.pre,t:s.t,art:s.art,snd:s.snd});
 await p.touchscreen.tap(w/2,h*0.6);await p.waitForTimeout(800);
 ok("offline: tap enters the menu",await p.evaluate(()=>titleSplash===0&&__game().state==="title"));
 await p.screenshot({path:out+"/offline_menu.jpg",type:"jpeg",quality:80});
 const realErr=oe.filter(e=>!/net::ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e));
 ok("offline: 0 page errors",realErr.length===0,oe.slice(0,5));
 await ctx.close();}
await b.close();
ok("0 console/page errors",errs.length===0,errs.slice(0,8));
const pass=R.filter(r=>r.ok).length;console.log("\n"+pass+"/"+R.length+" passed");fs.writeFileSync(out+"/results.json",JSON.stringify(R,null,1));process.exit(pass===R.length?0:1);})();
