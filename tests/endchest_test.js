/* node tests/endchest_test.js <port> [outdir] — v22.1.1 regression: the end-of-game chest reveal must render for every rarity
   (poco / epico / asombroso / slots full) in World 1 (Vorgath ending), World 2 (real Ymir victory -> level_done) and
   World 3 (v23.0: Yoshi Infernal victory -> purification -> CONTINUARÁ card -> level_done).
   Stays on the level_done screen 3.5 s (the reveal starts 0.35 s after it opens; the old QA left too early) and fails on any page error. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs");const port=process.argv[2]||8897,out=process.argv[3]||"/tmp/endchest";fs.mkdirSync(out,{recursive:true});
const RAR=(process.argv[4]||"poco,epico,asombroso,full").split(","),WORLDS=(process.argv[5]||"1,2,3").split(",").map(Number);
(async()=>{const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});
let fails=0;
for(const W of WORLDS)for(const R of RAR){
 const ctx=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();
 const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource/.test(m.text()))errs.push(m.text());});
 const shot=async n=>{const d=await p.evaluate(()=>document.getElementById("gameCanvas").toDataURL("image/jpeg",0.9));fs.writeFileSync(out+"/"+n+".jpg",Buffer.from(d.split(",")[1],"base64"));};
 await p.goto(`http://127.0.0.1:${port}/index.html?t=${Date.now()}`,{waitUntil:"networkidle"});await p.waitForTimeout(1500);
 await p.evaluate(([R,W])=>{titleSplash=0;PROF.stats.wins=1;PROF.worlds.w1done=1;
   PROF.chests=R==="full"?[{r:"poco"},{r:"poco"},{r:"epico"},{r:"poco"}].map((c,i)=>Object.assign({},PROF.chests&&PROF.chests[i]||{},c)):[null,null,null,null];
   if(R==="full"){/* fill through the game's own grant so slot objects have the real shape */PROF.chests=[null,null,null,null];for(let i=0;i<4;i++)chestGrant(i===2?"epico":"poco");}
   const rr=R==="full"?"poco":R;window.chestRoll=function(){return rr;};
   if(W===2&&PROF.worlds.w2){PROF.worlds.w2.ymir=0;}if(W===3){PROF.worlds.w2done=1;PROF.worlds.w3.yoshi=1;}profSave();if(W===2){__w2.load();__cab.load();}if(W===3)__w3.load();},[R,W]);
 let end="?";
 if(W===3){
  for(let i=0;i<80;i++){if(await p.evaluate(()=>__w3.state().ready))break;await p.waitForTimeout(250);}
  await p.evaluate(()=>{menuGo("levels");menuAction({id:"l3"});selectedHero="classic";startGame();});await p.waitForTimeout(500);await p.evaluate(()=>__w3b.skip());await p.waitForTimeout(300);
  await p.evaluate(()=>{const g=__game();g.player.hp=g.player.maxHp=1e9;g.zombies=[];g.spawnQueue=[];g.wave=9;g.state="countdown";g.countdown=0;beginCombat();});await p.waitForTimeout(600);
  /* v23.2: round 10 = earthquake -> cave -> transformation -> dialogue -> portal allies; drive it to the fight */
  for(let i=0;i<200;i++){const s=await p.evaluate(()=>{const g=__game();if(g.state==="td_dlg")__td.skip();if(g.state==="w3_cine")__w3b.skip();if(g.state==="boss_intro")g.state="playing";const b=g.boss;return {st:g.state,b:!!(b&&b.w3b==="yoshi"),f:window.__yc?__yc.state().fight:1};});if(s.b&&s.f&&s.st==="playing")break;await p.waitForTimeout(150);}
  await p.waitForTimeout(500);
  await p.evaluate(()=>{const b=__game().boss;b.hp=1;hurtZombie(b,50,b.x,1);});await p.waitForTimeout(1500);await p.evaluate(()=>__w3b.skip());await p.waitForTimeout(600);await p.evaluate(()=>__w3b.storyEnd());
  for(let i=0;i<40;i++){const st=await p.evaluate(()=>__game().state);if(st==="level_done")break;await p.waitForTimeout(250);}
 }else if(W===2){
  for(let i=0;i<80;i++){if(await p.evaluate(()=>__w2.state().img&&__w2z.ready()&&__cab.state().ready))break;await p.waitForTimeout(250);}
  await p.evaluate(()=>{__w2.select(2);selectedHero="classic";startGame();const g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();g.zombies=[];g.spawnQueue=[];startWave(9);});
  await p.waitForTimeout(400);
  await p.evaluate(()=>{const g=__game();g.zombies=[];g.spawnQueue=[];const d=__cab.target();g.player.x=d.x;g.player.y=d.y+40;g.player.invuln=99;input.joy=1;input.jx=0;input.jy=-1;});
  for(let i=0;i<80;i++){await p.waitForTimeout(100);const st=await p.evaluate(()=>__cab.state());if(st.st==="cab_trans")await p.evaluate(()=>{input.joy=0;input.jy=0;});if(st.st==="cab_cine")break;}
  await p.evaluate(()=>{input.joy=0;input.jy=0;});
  for(let i=0;i<60;i++){const s=await p.evaluate(()=>__ymir.state());if(s.st==="ymir_pick")break;await p.waitForTimeout(250);}
  await p.waitForTimeout(1300);await p.evaluate(()=>__ymir.choose("boreal"));
  for(let i=0;i<30;i++){const s=await p.evaluate(()=>__ymir.state());if(s.st==="playing")break;await p.waitForTimeout(150);}
  await p.evaluate(()=>{const g=__game();g.player.hp=g.player.maxHp=1e6;g.boss.ymInv=0;g.boss.frz=0;g.boss.hp=1;hurtZombie(g.boss,50,g.boss.x,1);});
  for(let i=0;i<80;i++){const st=await p.evaluate(()=>__game().state);if(st==="level_done")break;await p.waitForTimeout(250);}
 }else{
  await p.evaluate(()=>{selectedHero="classic";startGame();const g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();g.player.hp=g.player.maxHp=1e9;g.zombies=[];g.spawnQueue=[];});
  await p.evaluate(()=>window.__hell.enter());await p.waitForTimeout(2500);await p.evaluate(()=>window.__hell.cineEnd());await p.waitForTimeout(1500);
  await p.evaluate(()=>megaCardPick("hammer"));await p.waitForTimeout(2500);
  await p.evaluate(()=>{__game().player.hp=__game().player.maxHp=1e9;window.__hell.kill();});for(let i=0;i<60;i++){await p.waitForTimeout(250);if(await p.evaluate(()=>!!window.__hell.glove()))break;}
  await p.evaluate(()=>window.__hell.final());for(let i=0;i<160;i++){await p.waitForTimeout(250);if(await p.evaluate(()=>__game().state)==="level_done")break;}
 }
 end=await p.evaluate(()=>__game().state);
 await p.waitForTimeout(1200);await shot(`w${W}_${R}_mid`);await p.waitForTimeout(2300);await shot(`w${W}_${R}_end`);
 /* v22.2: the redesigned end screen is screenshotted at every viewport in VPS (WxH or WxH@inset for notch safe areas)
    and its layout is checked for overlaps: cards vs cards, ribbon, hint, buttons, and everything inside the screen */
 const VPS=(process.env.VPS||"").split(",").filter(Boolean);
 for(const v of VPS){const m=v.match(/^(\d+)x(\d+)(?:@(\d+))?$/);if(!m)continue;const vw=+m[1],vh=+m[2],ins=+(m[3]||0);
  await p.setViewportSize({width:vw,height:vh});
  await p.evaluate(([ins,por])=>{const d=document.documentElement.style;d.setProperty("--sal",(por?0:ins)+"px");d.setProperty("--sar",(por?0:ins)+"px");d.setProperty("--sab",(ins?21:0)+"px");d.setProperty("--sat",(por&&ins?ins:0)+"px");window.dispatchEvent(new Event("resize"));},[ins,vh>vw]);
  await p.waitForTimeout(900);await shot(`w${W}_${R}_vp${vw}x${vh}${ins?"_notch":""}`);
  const ov=await p.evaluate(()=>{if(typeof v22EndGeom!=="function")return "n/a";const G=v22EndGeom(),bad=[],R=[];
    G.cards.forEach((c,i)=>R.push(["card"+i,c.x,c.y,c.w,c.h]));R.push(["ribbon",G.L,G.ribY-G.ribH/2,G.cw,G.ribH]);
    menuBtns.forEach(b=>R.push(["btn_"+b.id,b.x,b.y,b.w,b.h]));R.push(["title",G.L,G.titleY-14,G.cw,28]);
    const s=layout.safe;for(const r of R){if(r[1]<s.l-13||r[2]<0||r[1]+r[3]>SW-s.r+13||r[2]+r[4]>SH)bad.push(r[0]+" off-screen");if(r[4]<(r[0].startsWith("card")?90:10))bad.push(r[0]+" too small "+Math.round(r[4]));}
    for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(a[1]<b[1]+b[3]-0.5&&b[1]<a[1]+a[3]-0.5&&a[2]<b[2]+b[4]-0.5&&b[2]<a[2]+a[4]-0.5)bad.push(a[0]+" x "+b[0]);}
    return bad.length?bad.join("; "):"ok";});
  if(ov!=="ok"&&ov!=="n/a"){fails++;console.log("LAYOUT FAIL",v,ov);}else console.log("layout",v,ov);
 }
 const lr=await p.evaluate(()=>{const r=MENU.lastRun||{};return {chest:r.chest||null,full:!!r.chestFull,slot:r.slot,revS:r.revS,ymir:PROF.worlds&&PROF.worlds.w2&&PROF.worlds.w2.ymir,overlay:!!document.querySelector("#bzErr,.bz-err,#errOverlay")&&getComputedStyle(document.querySelector("#bzErr,.bz-err,#errOverlay")).display!=="none"};});
 const want=R==="full"?lr.full:lr.chest===R;
 const ok=end==="level_done"&&want&&!errs.length&&!lr.overlay;if(!ok)fails++;
 console.log(ok?"PASS":"FAIL",`W${W}`,R,"end",end,JSON.stringify(lr),"errs",JSON.stringify(errs.slice(0,3)));
 await ctx.close();}
console.log(fails?`ENDCHEST FAIL ${fails}`:"ENDCHEST PASS "+WORLDS.length*RAR.length+"/"+WORLDS.length*RAR.length);process.exitCode=fails?1:0;await b.close();})();
