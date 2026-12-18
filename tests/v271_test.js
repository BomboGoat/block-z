/* node tests/v271_test.js <port> — v27.1 verification:
   1. Cinematic W6 Moon arrival: audio-clock synced, establishing shot + capsule descent + touchdown + hero exit + ??? transmission,
      no TOMA/ESCENA, not skippable on 1st view, tap-skippable on 2nd view.
   2. Mystery voice before round 10: every pre-reveal monster line shows «???», static silhouette (no spr), eerie w6_unk SFX (no roar),
      camera never focuses on monster; Troe & pre-reveal strings never mention Selenox; text wraps <=3 lines without cutoff.
   3. Round 10 unmasking: «???» speaks one last time, then boss_intro reveals SELENOX, EL TITÁN LUNAR.
   4. Troe unlock unchanged, no Continuará/próximamente, SW blockz-27.1 offline start, 0 console/page errors. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs"),path=require("path");
const BZV=process.env.BZVER||"27.1";const port=process.argv[2]||8971,ROOT=path.join(__dirname,"..");
const R=[];function ok(name,cond,info){R.push({name,ok:!!cond});console.log((cond?"PASS ":"FAIL ")+name+(info!==undefined?"  "+JSON.stringify(info).slice(0,300):""));}
const launch=()=>chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});
async function until(p,fn,arg,ms){const t0=Date.now();while(Date.now()-t0<(ms||15000)){if(await p.evaluate(fn,arg).catch(()=>false))return true;await p.waitForTimeout(40);}return false;}

(async()=>{
  const errs=[];const b=await launch();
  const ctx=await b.newContext({viewport:{width:915,height:412},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  p.on("pageerror",e=>errs.push("pe:"+e.message));
  p.on("console",m=>{if(m.type()==="error")errs.push("c:"+m.text().slice(0,200));});

  // Static checks: no TOMA/ESCENA in 75_v271.js, no Continuará/próximamente, SW 27.1
  const s75=fs.readFileSync(path.join(ROOT,"js/75_v271.js"),"utf8");
  const sw=fs.readFileSync(path.join(ROOT,"sw.js"),"utf8");
  ok("no TOMA/ESCENA in 75_v271.js",!/\b(TOMA|ESCENA)\b/i.test(s75));
  ok("SW 27.1 + new assets in PRE",sw.includes("blockz-"+BZV)&&sw.includes("assets/env/w6_establish.webp")&&sw.includes("assets/mus2/w6intro.mp3")&&sw.includes("js/75_v271.js"));

  await p.goto("http://127.0.0.1:"+port+"/index.html?t="+Date.now());
  await until(p,()=>window.__v256&&__v256.state().phase==="gate"&&__v256.state().artReady,null,20000);
  await p.touchscreen.tap(457,206);
  await until(p,()=>__v256.state().phase==="ready",null,20000);
  await p.touchscreen.tap(457,250);
  await until(p,()=>__v256.state().phase==="done",null,8000);
  await p.evaluate(()=>{titleSplash=0;__w6.unlockAll();__w6.load();});
  await until(p,()=>__w6.ready()&&__v271.state().est&&__v271.state().buf,null,25000);

  const ver=await p.evaluate(()=>({v:BZ_VER,pv:window.BZ_PAGE_V}));
  ok("version "+BZV,ver.v===BZV&&ver.pv===BZV,ver);

  // Pre-reveal mystery voice text & speaker audit
  const audit=await p.evaluate(()=>{
    const pre=[...W6_LINES.intro,W6_LINES.troeSelf,...W6_LINES.troe.map(x=>x.txt),...W6_LINES.troeAgain.map(x=>x.txt),...W6_LINES.reveal.map(x=>x.txt),...Object.values(__v271.tx)];
    const bad=pre.filter(s=>/selenox/i.test(s));
    const cont=pre.filter(s=>/continuar[aá]|pr[oó]ximamente/i.test(s));
    const unkLine=w6Line({who:"unk",txt:__v271.tx.troe});
    return {bad,cont,unkLine};
  });
  ok("zero Selenox mentions before round 10",audit.bad.length===0,audit.bad);
  ok("zero Continuará/próximamente in W6 lines",audit.cont.length===0,audit.cont);
  ok("mystery speaker resolves to ??? + unk + no spr + w6_unk",audit.unkLine.name==="???"&&audit.unkLine.unk===1&&!audit.unkLine.spr&&audit.unkLine.sfx==="w6_unk",audit.unkLine);

  // 1. First view of cinematic arrival: plays in full, audio clock synced, tap does NOT skip
  await p.evaluate(()=>{createTitleState();PROF.cine=PROF.cine||{};PROF.cine.w6int=0;WORLD.sel=6;selectedHero="classic";startGame();});
  await until(p,()=>__game().state==="w6_cine",null,12000);
  await until(p,()=>{const s=__v271.state();return s.cine&&s.cine.t>=1.0;},null,8000);
  await p.touchscreen.tap(457,206); // attempt skip on 1st view
  await p.waitForTimeout(300);
  const st1=await p.evaluate(()=>({st:game.state,v:__v271.state()}));
  ok("1st view not skippable + audio clock active",st1.st==="w6_cine"&&!st1.v.cine.skip&&st1.v.cine.clock==="audio"&&st1.v.audio===1,st1.v.cine);

  // Wait for touchdown, hero exit, and ??? radio transmission
  await until(p,()=>{const s=__v271.state();return !s.cine||s.cine.t>=9.6;},null,15000);
  const stRad=await p.evaluate(()=>__v271.state());
  ok("touchdown + hero exit + ??? radio shown & fits <=3 lines",stRad.cine&&stRad.cine.landed===1&&stRad.cine.out===1&&stRad.radio&&stRad.radio.lines<=3,stRad);

  // Let cinematic finish naturally
  await until(p,()=>__game().state==="countdown"||__game().state==="playing",null,10000);
  const seenCount=await p.evaluate(()=>PROF.cine&&PROF.cine.w6int);
  ok("cinematic finishes naturally & records view",seenCount>=1,{seenCount});

  // 2. Second view: tap DOES skip cleanly
  await p.evaluate(()=>{createTitleState();WORLD.sel=6;selectedHero="classic";startGame();});
  await until(p,()=>__game().state==="w6_cine",null,10000);
  await until(p,()=>{const s=__v271.state();return s.cine&&s.cine.t>=0.6;},null,6000);
  await p.touchscreen.tap(457,206);
  await until(p,()=>__game().state==="countdown"||__game().state==="playing",null,5000);
  const sk=await p.evaluate(()=>({st:game.state,sk:__v271.state().skipped}));
  ok("2nd view tap skips cleanly",sk.sk===1&&(sk.st==="countdown"||sk.st==="playing"),sk);

  // 3. Troe unlock + mystery radio in rounds 3 & 8 + round 10 unmasking
  await p.evaluate(()=>{if(game.state==="countdown")game.countdown=0;});
  await until(p,()=>__game().state==="playing",null,5000);
  await p.evaluate(()=>{game.player.hp=game.player.maxHp=1e6;game.graceT=1e9;__v271.radio("r3");});
  await p.waitForTimeout(250);
  const r3=await p.evaluate(()=>__v271.state());
  ok("in-game ??? radio plays w6_unk & fits <=3 lines",r3.radio&&r3.radio.lines<=3&&r3.unk>=1,r3);

  // Troe crystal rescue (first-time lines) — dialog must contain the ??? interruption, never a Selenox name/portrait/camera
  await p.evaluate(()=>{window.__tu=troeUnlocked;troeUnlocked=function(){return false;};game.state="playing";W6B.cell=null;w6CellSpawn();w6CellBreak();});
  const gotDlg=await until(p,()=>__game().state==="td_dlg",null,6000);
  const dlgInfo=gotDlg?await p.evaluate(()=>({lines:TDLG.lines.map(l=>({name:l.name,unk:!!l.unk,spr:l.spr||null,txt:l.txt})),cam:TDLG.cam,boss:W6_DATA.boss})):null;
  ok("Troe rescue dialog: ??? interruption, no Selenox name/portrait, camera on the crystal",!!dlgInfo&&dlgInfo.lines.some(l=>l.name==="???"&&l.unk&&!l.spr)&&!dlgInfo.lines.some(l=>/selenox/i.test(l.name+" "+l.txt))&&!(dlgInfo.cam.x===dlgInfo.boss.x&&dlgInfo.cam.y===dlgInfo.boss.y),dlgInfo&&dlgInfo.lines.map(l=>l.name));
  // every dialog line fits in <=3 lines at the drawn size on a small phone width
  const fit=await p.evaluate(()=>{const s=layout.safe,bw=Math.min(620,SW-s.l-s.r-24),ph=Math.min(92,SH*0.24),tw=bw-ph-40;let worst=0;
    for(const L of TDLG.lines){let fs=Math.round(Math.min(17,ph*0.2));ctx.font="600 "+fs+"px system-ui";while(fs>10&&tdWrap(L.txt,tw).length>3){fs--;ctx.font="600 "+fs+"px system-ui";}worst=Math.max(worst,tdWrap(L.txt,tw).length);}return worst;});
  ok("dialog text never cut off (<=3 wrapped lines)",fit<=3,{fit});
  await p.evaluate(()=>tdDlgEnd());await p.waitForTimeout(500);await p.evaluate(()=>{troeUnlocked=window.__tu;});
  const troeUnl=await p.evaluate(()=>__troe.state().unl);
  ok("Troe unlock unchanged",!!troeUnl,{troeUnl});

  // Round 10 unmasking reveal
  await p.evaluate(()=>{game.state="playing";game.wave=9;w6BossStart();});
  await until(p,()=>__game().state==="td_dlg",null,6000);
  const r10pre=await p.evaluate(()=>({first:TDLG.lines[0].name,unk:!!TDLG.lines[0].unk,rev:__v271.state().revealed}));
  ok("round 10 starts with ??? pre-reveal dialog",r10pre.first==="???"&&r10pre.unk&&r10pre.rev===0,r10pre);
  await p.evaluate(()=>tdDlgEnd());
  await until(p,()=>__game().state==="boss_intro",null,6000);
  const r10rev=await p.evaluate(()=>({st:game.state,name:game.boss&&game.boss.bName,rev:__v271.state().revealed}));
  ok("round 10 unveils SELENOX in boss_intro",r10rev.st==="boss_intro"&&/SELENOX/.test(r10rev.name)&&r10rev.rev===1,r10rev);

  // Offline start via SW blockz-27.1
  const q=await ctx.newPage();
  await q.goto("http://127.0.0.1:"+port+"/index.html?sw");
  const swOk=await until(q,async(BZV)=>{if(!navigator.serviceWorker.controller)return false;const ks=await caches.keys();if(!ks.includes("blockz-"+BZV))return false;const c=await caches.open("blockz-"+BZV);
    for(const u of ["js/75_v271.js","assets/env/w6_establish.webp","assets/mus2/w6intro.mp3"])if(!(await c.match(u)))return false;return true;},BZV,45000);
  ok("SW blockz-27.1 active & caches v27.1 assets",swOk);
  await ctx.setOffline(true);
  await q.reload();
  const offOk=await until(q,v=>window.__v256&&__v256.state().phase==="gate"&&typeof BZ_VER!=="undefined"&&BZ_VER===v&&!!window.__v271,BZV,20000);
  ok("offline start under blockz-27.1",offOk);
  await ctx.setOffline(false);await q.close();

  ok("0 console/page errors",errs.length===0,errs.slice(0,5));
  await b.close();
  const fail=R.filter(x=>!x.ok).length;
  console.log("SUMMARY",R.length-fail+"/"+R.length,"PASS");
  process.exit(fail?1:0);
})();
