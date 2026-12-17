/* node tests/v270_test.js <port> [oldPort=26.1 build] [outdir] — v27.0 (t219u–t221u): World 6 «Luna Remota» (10 rounds, lunar zombies,
   elites, crystal prison → Troe, multi-phase boss Selenox, ending), hero Troe (dual pistols alternate, turret 20 s attacked by zombies, boss cap,
   2 gadgets / 2 star powers / hypercharge), no «Continuará» / «próximamente» anywhere + «Mundo N ▶» chaining W1→W6, intro without heroes,
   controls stress (exact pointerIds, cancel never fires, no stolen ids, blur/pagehide/state resets, buttons clear of the Super ring),
   save migration v10 → v11, SW 27.0 offline start, 0 console/page errors. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs"),path=require("path");const port=process.argv[2]||8971,oldPort=process.argv[3]||8981,out=process.argv[4]||"/tmp/v270t";fs.mkdirSync(out,{recursive:true});
const ROOT=path.join(__dirname,"..");
const R=[];function ok(name,cond,info){R.push({name,ok:!!cond});console.log((cond?"PASS ":"FAIL ")+name+(info!==undefined?"  "+JSON.stringify(info).slice(0,400):""));}
const launch=()=>chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});
async function mk(b,w,h,errs){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();
  p.on("pageerror",e=>errs.push(w+" pe:"+e.message));p.on("console",m=>{if(m.type()==="error")errs.push(w+" c:"+m.text().slice(0,200));});p._ctx=ctx;return p;}
async function until(p,fn,arg,ms){const t0=Date.now();while(Date.now()-t0<(ms||15000)){if(await p.evaluate(fn,arg).catch(()=>false))return true;await p.waitForTimeout(40);}return false;}
async function boot(p,base,w,h){await p.goto(base+"/index.html?t="+Date.now());await until(p,()=>window.__v256&&__v256.state().phase==="gate"&&__v256.state().artReady,null,20000);await p.waitForTimeout(200);
  await p.touchscreen.tap(w/2,h/2);await until(p,()=>__v256.state().phase==="ready",null,20000);await p.waitForTimeout(300);await p.touchscreen.tap(w/2,h*0.6);await until(p,()=>__v256.state().phase==="done",null,8000);await p.waitForTimeout(500);await p.evaluate(()=>{titleSplash=0;});}
async function loadAll(p){await p.evaluate(()=>{try{__w5.unlockAll();__pf.unlock();__w6.unlockAll();__troe.unlock();}catch(e){}try{__w2.load();__w3.load();__w4.load();}catch(e){}});
  await until(p,()=>!!WORLD.img&&w3Ready()&&w4Ready()&&__w5.ready()&&__w6.ready()&&TR.sprN>=6,null,40000);}
async function start(p,w,hero){await p.evaluate(([w,hero])=>{try{createTitleState();}catch(e){}PROF.cine=PROF.cine||{};for(const k of ["w4int","w5int","w4ser","w5emp","w4end","w5end","w6int"])PROF.cine[k]=1;
    WORLD.sel=w;selectedHero=hero;startGame();},[w,hero]);await p.waitForTimeout(1200);
  await p.evaluate(()=>{try{__w6.skip();}catch(e){}try{if(W5B.cine)w5CineSkip();}catch(e){}try{if(W4B.cine)w4CineSkip();}catch(e){}});
  await until(p,()=>{const g=__game();if(g.state==="countdown")g.countdown=0.01;return g.state==="playing";},null,15000);
  await p.evaluate(()=>{const g=__game();g.player.hp=g.player.maxHp=1e6;g.graceT=1e9;});}
/* synthetic touches on the canvas with explicit pointerIds (game coordinates) */
const PE=String.raw`window.__pe=function(type,id,x,y){var r=canvas.getBoundingClientRect(),cx=r.left+x*r.width/SW,cy=r.top+y*r.height/SH;
  canvas.dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:cx,clientY:cy,bubbles:true,cancelable:true,pointerType:"touch"}));};
 if(!window.__fireW){window.__fires=0;var _f=fireSuper;fireSuper=function(){window.__fires++;return _f.apply(this,arguments);};window.__fireW=1;}`;
const BZV=process.env.BZVER||"27.0",BZVR=BZV.replace(".","\\.");const BASE="http://127.0.0.1:"+port,OLD="http://127.0.0.1:"+oldPort;
(async()=>{const errs=[];const b=await launch();
/* ---------- 0. static: no «Continuará» / «próximamente», no "Troy", versions, precache ---------- */
{const files=fs.readdirSync(path.join(ROOT,"js")).filter(f=>f.endsWith(".js")).map(f=>"js/"+f).concat(["index.html","sw.js","CREDITS.txt"]);
 const hits=[],troy=[];for(const f of files){const s=fs.readFileSync(path.join(ROOT,f),"utf8");s.split("\n").forEach((l,i)=>{if(/continuar[áa]|pr[óo]ximamente/i.test(l))hits.push(f+":"+(i+1));if(/\btroy\b/i.test(l))troy.push(f+":"+(i+1));});}
 ok("no «Continuará» / «próximamente» left in any script, page or credits",hits.length===0,hits.slice(0,8));
 ok("the hero is Troe everywhere: no \"Troy\" in code or text",troy.length===0,troy.slice(0,8));
 const sw=fs.readFileSync(path.join(ROOT,"sw.js"),"utf8"),idx=fs.readFileSync(path.join(ROOT,"index.html"),"utf8"),core=fs.readFileSync(path.join(ROOT,"js/01_core.js"),"utf8");
 const pre=JSON.parse(sw.match(/var PRE=(\[.*?\]);/s)[1]),miss=pre.filter(u=>u!=="./"&&!fs.existsSync(path.join(ROOT,u.split("?")[0])));
 const need=["js/71_w6map_data.js","js/72_world6.js","js/73_troe.js","js/74_v270.js","assets/env/moon.webp","assets/env/moon_mini.webp","assets/mus2/w6.mp3","assets/mus2/w6boss.mp3","assets/spr/troe_f.webp","assets/spr/troe_thead.webp","assets/spr/troe_tbase.webp","assets/spr/w6_selenox_f.webp","assets/spr/w6_cristal_f.webp"];
 ok("version 27.0: BZ_VER, BZ_PAGE_V, every ?v=, SW cache blockz-27.0",new RegExp('var BZ_VER="'+BZVR+'"').test(core)&&new RegExp('BZ_PAGE_V="'+BZVR+'"').test(idx)&&!/\?v=26\./.test(idx)&&new RegExp('VER="blockz-'+BZVR+'"').test(sw)&&files.every(f=>!/\?v=26\.1/.test(fs.readFileSync(path.join(ROOT,f),"utf8"))));
 ok("SW precache lists every new W6 / Troe asset and every listed file exists",need.every(u=>pre.includes(u))&&miss.length===0,{missing:need.filter(u=>!pre.includes(u)),gone:miss.slice(0,5)});}
const p=await mk(b,844,390,errs);
/* ---------- 1. fresh profile: v11, W6 + Troe locked, intro without heroes ---------- */
{await boot(p,BASE,844,390);await p.evaluate(PE);
 const m=await p.evaluate(()=>({ver:BZ_VER,v:PROF.v,w6:!!PROF.worlds.w6,w6u:w6Unlocked(),tu:troeUnlocked(),inHeroes:HEROES.some(h=>h.id==="troe"),name:(HEROES.find(h=>h.id==="troe")||{}).name}));
 ok("fresh save: profile v11 with worlds.w6, World 6 and Troe locked, Troe listed in HEROES as «Troe»",m.ver===BZV&&m.v===11&&m.w6&&!m.w6u&&!m.tu&&m.inHeroes&&m.name==="Troe",m);
 const src=fs.readFileSync(path.join(ROOT,"js/68_v254.js"),"utf8"),H=src.match(/var HEROES=(\[[^\n]*\]);/),Z=src.match(/var ZOMBIES=\[([\s\S]*?)\];/)[1];
 const worlds=["z_","w2_","w3_","w4_","w5_","w6_"].filter(k=>Z.includes('"'+k));
 ok("entry screen shows no heroes and a horde with zombies of all 6 worlds",H&&H[1]==="[]"&&worlds.length===6&&(Z.match(/_f"/g)||[]).length>=24,{heroes:H&&H[1],worlds});
 await p.evaluate(()=>{createTitleState();menuGo("levels");});await p.waitForTimeout(600);await p.screenshot({path:out+"/levels_locked.png"});
 const lk=await p.evaluate(()=>{menuAction({id:"l6"});return {st:game.state,toast:JSON.stringify((MENU.toasts||[]).map(t=>t.txt))};});
 ok("locked World 6 card answers with a lock toast and stays on the map",lk.st==="levels"&&/Mundo|Completa|🔒/.test(lk.toast),lk);}
await loadAll(p);
/* ---------- 2. controls stress ---------- */
{await start(p,1,"classic");
 const r1=await p.evaluate(async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms));const jx=SW*0.2,jy=SH*0.7,S=getSuperBtn(),sx=S.x+S.w/2,sy=S.y+S.h/2,res={};const g=game,pl=g.player;
   __pe("pointerdown",11,jx,jy);__pe("pointermove",11,jx+40,jy);await W(60);__pe("pointerdown",12,jx+60,jy-30);__pe("pointermove",12,jx+100,jy-30);await W(60);
   res.noSteal=input.joy===1&&input.joyId===11&&input.jx>0.5;__pe("pointerup",12,jx+100,jy-30);await W(60);res.otherUp=input.joy===1&&input.joyId===11;__pe("pointerup",11,jx+40,jy);await W(60);res.release=input.joy===0&&input.jx===0;
   pl.super=superCost(pl);let f0=__fires;__pe("pointerdown",21,sx,sy);__pe("pointermove",21,sx-60,sy-10);await W(60);res.aim=input.super===1&&input.superId===21;
   __pe("pointercancel",21,sx-60,sy-10);await W(60);res.cancelNoFire=input.super===0&&__fires===f0&&pl.super>=superCost(pl);
   __pe("pointerdown",22,sx,sy);await W(40);__pe("pointerdown",23,sx+2,sy+2);await W(40);res.superNoSteal=input.superId===22;__pe("pointerup",23,sx,sy);await W(40);res.superStill=input.super===1;
   __pe("pointermove",22,sx-70,sy);await W(40);__pe("pointerup",22,sx-70,sy);await W(80);res.fire=__fires===f0+1&&input.super===0;
   pl.super=superCost(pl);f0=__fires;__pe("pointerdown",24,sx,sy);__pe("pointerdown",25,jx,jy);__pe("pointermove",25,jx,jy+50);await W(40);g.state="pause";await W(120);
   res.pauseReset=input.super===0&&input.joy===0;__pe("pointerup",24,sx,sy);__pe("pointerup",25,jx,jy+50);g.state="playing";await W(80);res.pauseNoFire=__fires===f0&&input.joy===0&&input.super===0;
   __pe("pointerdown",26,jx,jy);__pe("pointermove",26,jx,jy-50);await W(40);window.dispatchEvent(new Event("blur"));await W(40);res.blur=input.joy===0;__pe("pointerup",26,jx,jy-50);
   __pe("pointerdown",27,jx,jy);await W(40);window.dispatchEvent(new Event("pagehide"));await W(40);res.pagehide=input.joy===0;__pe("pointerup",27,jx,jy);
   __pe("pointerdown",28,jx,jy);__pe("pointermove",28,jx+50,jy);await W(40);g.state="td_dlg";await W(100);g.state="playing";await W(60);__pe("pointermove",28,jx+50,jy+1);await W(40);
   res.dialogReset=input.joy===0;__pe("pointerup",28,jx,jy);
   __pe("pointerdown",29,jx,jy);__pe("pointermove",29,jx+50,jy);await W(40);g.state="upgrade";__pe("pointerup",29,jx+50,jy);await W(60);g.state="playing";await W(60);res.roundEnd=input.joy===0&&input.jx===0;
   return res;});
 ok("joystick: a second finger never steals it, the other finger's release doesn't clear it, its own release does",r1.noSteal&&r1.otherUp&&r1.release,r1);
 ok("Super: pointercancel drops the aim WITHOUT firing (charge kept)",r1.aim&&r1.cancelNoFire,r1);
 ok("Super: a second finger can't take the stick; the owner's release fires exactly once",r1.superNoSteal&&r1.superStill&&r1.fire,r1);
 ok("pause / dialog / round end mid-press clear joystick + Super; late pointerups never fire",r1.pauseReset&&r1.pauseNoFire&&r1.dialogReset&&r1.roundEnd,r1);
 ok("window blur and pagehide release held controls",r1.blur&&r1.pagehide,r1);
 const r2=await p.evaluate(async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms));const g=game,pl=g.player;const S=getSuperBtn(),sx=S.x+S.w/2,sy=S.y+S.h/2;let bad=[],fin={},nid=100,cancelFires=0,ev=0;
   const ab=V26_AB.classic;pl.v26=Object.assign({},pl.v26||{},{g:ab.g[0].id,h:ab.h.id});V26.pl=pl;
   let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
   for(let step=0;step<400;step++){const ids=Object.keys(fin).map(Number),r=rnd();
     if(r<0.32&&ids.length<3){const id=nid++,k=rnd();let x,y;if(k<0.45){x=SW*0.08+rnd()*SW*0.45;y=SH*0.4+rnd()*SH*0.55;}else if(k<0.8){x=sx+(rnd()-0.5)*20;y=sy+(rnd()-0.5)*20;}else{const B=v26Btns();const t=rnd()<0.5?B.g:B.h;x=t.x;y=t.y;}fin[id]={x,y};pl.super=rnd()<0.6?superCost(pl):0;V26.uses=3;V26.cd=0;__pe("pointerdown",id,x,y);}
     else if(r<0.62&&ids.length){const id=ids[(rnd()*ids.length)|0];const f=fin[id];f.x+=(rnd()-0.5)*90;f.y+=(rnd()-0.5)*90;__pe("pointermove",id,f.x,f.y);}
     else if(r<0.8&&ids.length){const id=ids[(rnd()*ids.length)|0];__pe("pointerup",id,fin[id].x,fin[id].y);delete fin[id];}
     else if(r<0.9&&ids.length){const id=ids[(rnd()*ids.length)|0];const f0=__fires;__pe("pointercancel",id,fin[id].x,fin[id].y);if(__fires!==f0)cancelFires++;delete fin[id];}
     else if(r<0.95){g.state=["pause","upgrade","td_dlg"][(rnd()*3)|0];await W(40);g.state="playing";}
     ev++;await W(rnd()<0.3?20:4);
     const a=V270.act;if(input.super&&!a[input.superId])bad.push("sup:"+step);if(input.joy&&input.joyId!==-1&&!a[input.joyId]&&step%5===0){await W(25);if(input.joy&&!a[input.joyId])bad.push("joy:"+step);}
     if(input.joy&&input.super&&input.joyId===input.superId)bad.push("dup:"+step);}
   for(const id of Object.keys(fin).map(Number))__pe("pointerup",id,fin[id].x,fin[id].y);await W(80);
   return {bad:bad.slice(0,6),nb:bad.length,cancelFires,ev,end:{joy:input.joy,sup:input.super,jx:input.jx,act:Object.keys(V270.act).length},st:V270.st,err:V270.err||null};});
 ok("random 3-finger stress (400 events: downs on stick/Super/gadget/hyper, moves, ups, cancels, state flips): no orphan control, cancel never fires, everything released at the end",r2.nb===0&&r2.cancelFires===0&&r2.end.joy===0&&r2.end.sup===0&&r2.end.jx===0&&r2.end.act===0,r2);
 const r3=await p.evaluate(async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms));const pl=game.player,ab=V26_AB.classic;pl.v26=Object.assign({},pl.v26||{},{g:ab.g[0].id});V26.pl=pl;V26.uses=3;V26.cd=0;
   const jx=SW*0.2,jy=SH*0.7,B=v26Btns();__pe("pointerdown",41,jx,jy);__pe("pointermove",41,jx+50,jy);await W(40);__pe("pointerdown",42,B.g.x,B.g.y);await W(30);__pe("pointerup",42,B.g.x,B.g.y);await W(40);
   const r={joy:input.joy===1&&input.joyId===41&&input.jx>0.5,uses:V26.uses};__pe("pointerup",41,jx,jy);await W(40);return r;});
 ok("gadget tap with a second finger works while the joystick keeps steering",r3.joy&&r3.uses===2,r3);
 const lay=[];for(const [w,h] of [[844,390],[915,412],[740,360],[667,375]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(250);
   for(const side of ["L","R"]){const m=await p.evaluate((side)=>{PROF.set.joySide=side;const B=v26Btns(),S=getSuperBtn(),cx=S.x+S.w/2,cy=S.y+S.h/2,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
     return {g:d(B.g,{x:cx,y:cy})-B.g.r-8,h:d(B.h,{x:cx,y:cy})-B.h.r-8,gh:d(B.g,B.h)-(B.g.r+B.h.r+16),on:B.g.x-B.g.r>0&&B.h.x-B.h.r>0&&B.g.x+B.g.r<SW&&B.h.x+B.h.r<SW&&B.h.y-B.h.r>0&&B.g.y+B.g.r+12<SH};},side);
     lay.push(Object.assign({w,h,side},m));}}
 await p.evaluate(()=>{PROF.set.joySide="L";});await p.setViewportSize({width:844,height:390});await p.waitForTimeout(250);
 ok("gadget + hyper hit areas sit outside the 54 px Super-stick ring, don't overlap each other and stay on screen (4 sizes × both sides)",lay.every(o=>o.g>=54&&o.h>=54&&o.gh>=0&&o.on),lay.filter(o=>!(o.g>=54&&o.h>=54&&o.gh>=0&&o.on)));
 await p.evaluate(()=>{const pl=game.player;pl.v26=Object.assign({},pl.v26||{},{g:V26_AB.classic.g[0].id,h:V26_AB.classic.h.id});V26.pl=pl;V26.meter=0.6;pl.super=superCost(pl);});await p.waitForTimeout(300);await p.screenshot({path:out+"/controls.png"});}
/* ---------- 3. Troe ---------- */
{await start(p,1,"troe");
 const t1=await p.evaluate(async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms));const g=game,pl=g.player,seq=[];const _s=troeSnd;troeSnd=function(n){if(/troe_shot_[lr]/.test(n))seq.push(n.slice(-1));return _s.apply(this,arguments);};
   const z=spawnZombie("tank",pl.x+90,pl.y,0);z.hp=z.maxHp=1e5;g.zombies.push(z);await W(2500);troeSnd=_s;
   let alt=0;for(let i=1;i<seq.length;i++)if(seq[i]!==seq[i-1])alt++;
   return {n:seq.length,alt:alt/Math.max(1,seq.length-1),l:seq.filter(s=>s==="l").length,r:seq.filter(s=>s==="r").length,cd:+pl.fireCooldown.toFixed(3),hp:pl.maxHp,ab:V26_AB.troe&&[V26_AB.troe.g.map(a=>a.n),V26_AB.troe.s.map(a=>a.n),V26_AB.troe.h.n]};});
 ok("Troe fires dual pistols alternating left/right (each shot its own SFX)",t1.n>=8&&t1.alt>=0.95&&t1.l>=4&&t1.r>=4,t1);
 ok("Troe has 2 gadgets, 2 star powers and 1 hypercharge in the v26 shop",t1.ab&&t1.ab[0].length===2&&t1.ab[1].length===2&&!!t1.ab[2],t1.ab);
 const t2=await p.evaluate(async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms));const g=game,pl=g.player;g.zombies.length=0;__troe.reset();
   pl.super=superCost(pl);fireSuper(pl,0);const T=TR.turs[TR.turs.length-1];const res={T:T&&T.T,hp0:T&&T.max};
   pl.x-=0;const tx=T.x,ty=T.y;pl.x=tx-320;pl.y=ty;for(let i=0;i<3;i++){const z=spawnZombie("normal",tx+40+i*8,ty+10,3);z.hp=z.maxHp=1e5;g.zombies.push(z);}
   await W(4000);res.hp1=T.hp;res.taken=TR.st.tTaken;res.shots=T.shots;g.zombies.length=0;
   T.t=T.T-0.4;await W(900);res.gone=!TR.turs.includes(T)||T.dead;res.exp=TR.st.tExpired;
   pl.super=superCost(pl);fireSuper(pl,0);const T2=TR.turs[TR.turs.length-1];pl.x=T2.x-400;const bz=spawnZombie("tank",T2.x+90,T2.y,5);bz.isBoss=1;bz.hp=bz.maxHp=10000;g.zombies.push(bz);g.boss=bz;
   await W(9000);res.bossLoss=10000-bz.hp;g.boss=null;g.zombies.length=0;troeTurretKill(T2,1);return res;});
 ok("Ulti plants a turret that lasts 20 s, zombies walk to it and damage it, it fires fast and expires on time",t2.T===20&&t2.hp1<t2.hp0&&t2.taken>0&&t2.shots>=25&&t2.gone&&t2.exp>=1,t2);
 ok("turret is not overpowered against bosses: at most 15 % of a boss's HP per turret",t2.bossLoss>0&&t2.bossLoss<=1500+1,t2);
 const t3=await p.evaluate(async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms));const g=game,pl=g.player;V26.pl=pl;const res={};
   pl.v26=Object.assign({},pl.v26||{},{g:"troe_roll"});V26.uses=3;V26.cd=0;const x0=pl.x;res.roll=v26Gadget();res.charged=pl.trCharged;res.inv=pl.invT>0;res.moved=Math.round(Math.abs(pl.x-x0)+0);
   pl.v26.g="troe_mini";V26.cd=0;res.mini=v26Gadget();const M=TR.turs.find(T=>T.mini&&!T.dead);res.miniT=M&&M.T;res.miniHp=M&&M.max;
   pl.v26.h="troe_hc";V26.meter=1;res.hy=v26Hyper();pl.super=superCost(pl);fireSuper(pl,0.5);await W(100);const H=TR.turs.filter(T=>!T.mini&&!T.dead).pop();res.hyper=H&&H.hyper;res.rate=H&&+H.rate.toFixed(3);
   for(const T of TR.turs.slice())troeTurretKill(T,1);return res;});
 ok("gadgets: «Rodada táctica» dashes with i-frames and charges 6 shots; «Torreta de bolsillo» drops a 7 s mini turret",t3.roll&&t3.charged===6&&t3.inv&&t3.mini&&t3.miniT===7,t3);
 ok("hypercharge «Torreta Supernova»: the turret gets explosive rounds and fires 50 % faster",t3.hy&&t3.hyper===1&&t3.rate<0.07,t3);}
/* ---------- 4. World 6 ---------- */
{await start(p,6,"classic");
 const w=await p.evaluate(async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms));const g=game,res={};res.map=__w6.state().map;
   for(const t of ["normal","fast","tank","spitter","exploder"])__w6.spawn(t,1);await W(1500);res.zt=Object.keys(__w6.state().zt).sort();
   g.zombies=[];startWave(2);g.countdown=0.01;await W(1500);res.elite=g.zombies.filter(z=>z.w6elite).length;res.noIcaro=!g.boss;
   g.zombies=[];startWave(5);g.countdown=0.01;await W(1200);res.cell=!!W6B.cell;res.boss5=!!g.boss;return res;});
 ok("W6 uses its own map and 5 animated lunar zombie types",w.map===6&&w.zt.length===5,w);
 ok("W6 round 3 brings a lunar elite (no W1 mid-boss), round 6 the crystal prison",w.elite>=1&&w.noIcaro&&w.cell&&!w.boss5,w);
 await until(p,()=>{if(__game().state==="playing")__w6.cellHere();if(__game().state==="td_dlg"&&typeof TDLG!=="undefined"&&TDLG){TDLG.i=TDLG.lines.length-1;TDLG.ch=999;}return W6B.cell&&W6B.cell.broke;},null,12000);
 for(let i=0;i<30&&await p.evaluate(()=>!(W6B.cell&&W6B.cell.done));i++){await p.touchscreen.tap(422,200);await p.waitForTimeout(350);}
 const c=await p.evaluate(()=>({done:W6B.cell&&W6B.cell.done,unl:troeUnlocked(),st:game.state}));
 ok("freeing the crystal prison unlocks Troe, who joins the fight",c.done&&c.unl,c);
 await p.evaluate(()=>__w6.boss());await until(p,()=>{if(__game().state==="td_dlg"&&typeof tdDlgEnd==="function")tdDlgEnd();return __game().state==="playing"&&__w6.state().boss;},null,12000);
 const ph=[];for(const f of [1,0.55,0.2]){await p.evaluate(f=>__w6.setHp(f),f);await p.waitForTimeout(4500);ph.push(await p.evaluate(()=>{const s=__w6.state().boss;return s&&s.ph;}));}
 await p.screenshot({path:out+"/w6_boss.png"});
 ok("Selenox: 3 phases with telegraphed attacks",ph[0]===1&&ph[1]===2&&ph[2]===3,ph);
 await p.evaluate(()=>{game.graceT=0;for(const z of game.zombies)if(z.w6b)z.hp=1;});await p.evaluate(()=>{for(const z of game.zombies)if(z.w6b)try{hurtZombie(z,1e6,{});}catch(e){}});
 for(let i=0;i<60;i++){const st=await p.evaluate(()=>__game().state);if(st==="level_done")break;if(st==="td_dlg")await p.touchscreen.tap(422,200);await p.evaluate(()=>{try{__w6.skip();__w6.storyEnd();}catch(e){}});await p.waitForTimeout(400);}
 await p.waitForTimeout(1200);const e=await p.evaluate(()=>({st:game.state,btns:menuBtns.map(b=>b.id),w6:PROF.worlds.w6,rw:W6B.reward}));await p.screenshot({path:out+"/w6_end.png"});
 ok("W6 ends on a clean victory screen (replay / menu, no next world, no «Continuará»), records the win and the reward",e.st==="level_done"&&e.btns.join()==="menu,again"&&e.w6.wins>=1&&e.w6.bosses.selenox>=1&&!!e.rw,e);}
/* ---------- 5. next world chaining W1 → W6 ---------- */
for(let n=1;n<=5;n++){await start(p,n,"classic");
 await p.evaluate(n=>{const g=game;g.zombies=[];g.state="level_done";g.hell=n===1?{t:5,doneTime:g.time}:Object.assign({t:5,doneTime:g.time},{["w"+n]:1});layoutMenuButtons();},n);await p.waitForTimeout(500);
 const bt=await p.evaluate(()=>{const b=menuBtns.find(b=>b.id==="next");return b?{x:b.x+b.w/2,y:b.y+b.h/2,label:b.label,n:menuBtns.length,cs:canvas.getBoundingClientRect().width/SW}:null;});
 if(n===1)await p.screenshot({path:out+"/next_button.png"});
 if(bt)await p.touchscreen.tap(bt.x*bt.cs,bt.y*bt.cs);
 const arrived=await until(p,(n)=>{const g=__game();try{__w6.skip();}catch(e){}try{if(W5B.cine)w5CineSkip();}catch(e){}try{if(W4B.cine)w4CineSkip();}catch(e){}return WORLD.cur===n+1&&!!g.player&&["countdown","playing","boss_intro"].includes(g.state)&&g.player.hero==="classic";},n,25000);
 ok("World "+n+" end: «Mundo "+(n+1)+" ▶» goes straight into World "+(n+1)+" with the same hero",!!bt&&bt.label==="Mundo "+(n+1)+" ▶"&&arrived,{bt,arrived,st:await p.evaluate(()=>[__game().state,WORLD.cur,WORLD.sel])});}
await p._ctx.close();
/* ---------- 6. save migration 26.1 (v10) → 27.0 (v11) ---------- */
{let c=await b.newContext({viewport:{width:915,height:412}});let q=await c.newPage();await q.goto(OLD+"/index.html",{waitUntil:"networkidle"});await q.waitForTimeout(1500);
 const old=await q.evaluate(()=>{PROF.coins=4321;PROF.gems=210;PROF.worlds.w5=PROF.worlds.w5||{};PROF.worlds.w5.wins=1;profSave();return {ver:BZ_VER,v:PROF.v,prof:localStorage.getItem("bz_profile"),acc:localStorage.getItem("bz_account")};});await c.close();
 c=await b.newContext({viewport:{width:915,height:412}});q=await c.newPage();const e2=[];q.on("pageerror",e=>e2.push(e.message));
 await q.addInitScript(o=>{if(!sessionStorage.getItem("seeded")){localStorage.clear();localStorage.setItem("bz_profile",o.prof);if(o.acc)localStorage.setItem("bz_account",o.acc);sessionStorage.setItem("seeded","1");}},old);
 await q.goto(BASE+"/index.html",{waitUntil:"networkidle"});await q.waitForTimeout(1500);
 const m=await q.evaluate(o=>{const a=JSON.parse(o.prof);profSave();const bb=JSON.parse(localStorage.getItem("bz_profile"));const diff=[];for(const k of new Set([...Object.keys(a),...Object.keys(bb)]))if(JSON.stringify(a[k])!==JSON.stringify(bb[k]))diff.push(k);
   return {ver:BZ_VER,v:PROF.v,diff,coins:PROF.coins,gems:PROF.gems,w6:PROF.worlds.w6,w6u:w6Unlocked(),bk:!!localStorage.getItem("bz_profile_v10_backup"),v26:JSON.stringify(PROF.v26)===JSON.stringify(a.v26),pass:JSON.stringify(PROF.pass)===JSON.stringify(a.pass)};},old);
 ok("migration 26.1 → 27.0: v10 → v11, coins/gems/levels/pass kept, worlds.w6 added, backup written, W6 open after a W5 win",old.ver==="26.1"&&old.v===10&&m.v===11&&m.coins===4321&&m.gems===210&&m.v26&&m.pass&&!!m.w6&&m.bk&&m.w6u&&!e2.length,m);
 await q.reload({waitUntil:"networkidle"});await q.waitForTimeout(800);const m2=await q.evaluate(()=>({v:PROF.v,coins:PROF.coins}));ok("migrated save survives a reload",m2.v===11&&m2.coins===4321,m2);await c.close();}
/* ---------- 7. offline start through the service worker ---------- */
{const ctx=await b.newContext({viewport:{width:915,height:412},deviceScaleFactor:2,isMobile:true,hasTouch:true});const q=await ctx.newPage();q.on("pageerror",e=>errs.push("off pe:"+e.message));
 await q.goto(BASE+"/index.html?sw");const sw=await until(q,async(v)=>{if(!navigator.serviceWorker.controller)return false;const k=await caches.keys();if(!k.includes("blockz-"+v))return false;const c=await caches.open("blockz-"+v);
   for(const u of ["js/74_v270.js","js/72_world6.js","js/73_troe.js","assets/env/moon.webp","assets/spr/troe_f.webp","assets/spr/w6_selenox_f.webp"])if(!(await c.match(u)))return false;return true;},BZV,60000);
 ok("SW active, cache blockz-27.0 holds the W6 / Troe scripts and art",sw,await q.evaluate(()=>caches.keys()));
 await ctx.setOffline(true);await q.reload();const off=await until(q,(v)=>window.__v256&&__v256.state().phase==="gate"&&typeof BZ_VER!=="undefined"&&BZ_VER===v&&!!window.__v270&&!!window.__w6,BZV,20000);
 ok("offline reload starts v27.0",off);await ctx.close();}
ok("0 console / page errors",errs.length===0,errs.slice(0,6));
const f=R.filter(r=>!r.ok).length;console.log((f?"V270 FAIL ":"V270 PASS ")+(R.length-f)+"/"+R.length);process.exitCode=f?1:0;await b.close();})().catch(e=>{console.log("FATAL",e);process.exit(2);});
