/* node tests/v272_test.js <port>  (creator code from env BZ_CREATOR_CODE or the local untracked file /workspace/report_v272/.creator_code; never stored in the repo) — v27.2 creator code in Ajustes:
   hidden entry (5 taps on «Versión»), touch numeric pad, wrong code rejected, right code enables persisted admin mode
   (all heroes incl. Wajallo / Capitán PF / Troe, W1–W6, all skins incl. Pase Galáctico, gadgets / star powers / hypercharges,
   levels 10, PASE PLUS, unlimited coins / gems / fichas), disable restores the previous normal progress, code absent in
   plaintext / reversed / base64 / hex from shipped files, version 27.2 + SW blockz-27.2, offline start, 0 errors. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs"),path=require("path");const port=process.argv[2]||8971,ROOT=path.join(__dirname,"..");
const R=[];function ok(name,cond,info){R.push({name,ok:!!cond});console.log((cond?"PASS ":"FAIL ")+name+(info!==undefined?"  "+JSON.stringify(info).slice(0,400):""));}
const launch=()=>chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});
async function until(p,fn,arg,ms){const t0=Date.now();while(Date.now()-t0<(ms||15000)){if(await p.evaluate(fn,arg).catch(()=>false))return true;await p.waitForTimeout(40);}return false;}
async function boot(p,w,h){await p.goto("http://127.0.0.1:"+port+"/index.html?t="+Date.now());await until(p,()=>window.__v256&&__v256.state().phase==="gate"&&__v256.state().artReady,null,20000);await p.waitForTimeout(200);
  await p.touchscreen.tap(w/2,h/2);await until(p,()=>__v256.state().phase==="ready",null,20000);await p.waitForTimeout(300);await p.touchscreen.tap(w/2,h*0.6);await until(p,()=>__v256.state().phase==="done",null,8000);await p.waitForTimeout(500);await p.evaluate(()=>{titleSplash=0;});}
async function openSettings(p){await p.evaluate(()=>{try{createTitleState();}catch(e){}prevSettings="title";menuGo("settings");});await p.waitForTimeout(700);}
async function fiveTaps(p){const R=await p.evaluate(()=>__v272.verRect());for(let i=0;i<5;i++){await p.touchscreen.tap(R.x+R.w/2,R.y+R.h/2);await p.waitForTimeout(110);}await p.waitForTimeout(250);}
async function typeCode(p,code){const G=await p.evaluate(()=>__v272.padGeo());const keys=["1","2","3","4","5","6","7","8","9","b","0","OK"];
  const tap=async k=>{const i=keys.indexOf(k),c=i%3,r=(i/3)|0;await p.touchscreen.tap(G.x+12+c*(G.bw+G.gap)+G.bw/2,G.y+G.top+r*(G.bh+G.gap)+G.bh/2);await p.waitForTimeout(90);};
  for(const d of code)await tap(d);await tap("OK");await until(p,()=>!__v272.state().busy,null,8000);await p.waitForTimeout(400);}
function walk(d,out){for(const f of fs.readdirSync(d)){const q=path.join(d,f);const s=fs.statSync(q);if(s.isDirectory()){if(f!=="tests"&&f!==".git"&&f!=="node_modules")walk(q,out);}else out.push(q);}return out;}

(async()=>{
  const errs=[];const b=await launch();
  /* static: version + code secrecy */
  const idx=fs.readFileSync(path.join(ROOT,"index.html"),"utf8"),core=fs.readFileSync(path.join(ROOT,"js/01_core.js"),"utf8"),sw=fs.readFileSync(path.join(ROOT,"sw.js"),"utf8");
  ok("version 27.2: BZ_VER, BZ_PAGE_V, ?v=, SW blockz-27.2 + js/76_v272.js in PRE",/var BZ_VER="27\.2"/.test(core)&&/BZ_PAGE_V="27\.2"/.test(idx)&&!/\?v=27\.1/.test(idx)&&/VER="blockz-27\.2"/.test(sw)&&/js\/76_v272\.js/.test(idx)&&/"js\/76_v272\.js"/.test(sw));
  const code=(process.env.BZ_CREATOR_CODE||(fs.existsSync("/workspace/report_v272/.creator_code")?fs.readFileSync("/workspace/report_v272/.creator_code","utf8").trim():""));if(!code){console.log("FATAL: creator code not provided (env BZ_CREATOR_CODE or local untracked file)");process.exit(2);}const forms=[code,code.split("").reverse().join(""),Buffer.from(code).toString("base64"),Buffer.from(code).toString("hex"),Buffer.from(code.split("").reverse().join("")).toString("base64")];
  const hits=[];for(const f of walk(ROOT,[])){if(!/\.(js|html|json|css|webmanifest|txt|svg|md)$/i.test(f))continue;const t=fs.readFileSync(f,"latin1");for(const fm of forms)if(t.includes(fm))hits.push(path.relative(ROOT,f)+":"+fm);}
  for(const f of walk(ROOT,[])){if(!/\.(js|html|json)$/i.test(f))continue;const t=fs.readFileSync(f,"latin1");const nums=t.match(/\b\d[\d\s,._-]{7,14}\d\b/g)||[];for(const n of nums)if(n.replace(/\D/g,"")===code)hits.push(path.relative(ROOT,f)+":sep:"+n);}
  ok("code not present in shipped text files (plain, reversed, base64, hex, separated digits)",hits.length===0,hits);
  const s76=fs.readFileSync(path.join(ROOT,"js/76_v272.js"),"utf8");
  ok("code check uses PBKDF2-SHA256 with salt + constant-ish compare",/PBKDF2/.test(s76)&&/SHA-256/.test(s76)&&/iterations/.test(s76)&&/v272Eq/.test(s76));

  for(const [W,H] of [[915,412],[740,360]]){
    const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();
    p.on("pageerror",e=>errs.push(W+" pe:"+e.message));p.on("console",m=>{if(m.type()==="error")errs.push(W+" c:"+m.text().slice(0,200));});
    await boot(p,W,H);
    const tag=W+"x"+H;
    /* normal progress baseline */
    await p.evaluate(()=>{PROF.coins=1234;PROF.gems=56;profSave();});
    const base=await p.evaluate(()=>({coins:PROF.coins,gems:PROF.gems,wj:wjUnlocked(),pf:pfUnlocked(),tr:troeUnlocked(),w2:w2Unlocked(),w6:w6Unlocked(),plus:v261P().plus,lv:v26Level("classic"),xp:PROF.pass.xp}));
    ok(tag+" fresh save: heroes/worlds/plus locked before the code",!base.wj&&!base.pf&&!base.tr&&!base.w2&&!base.w6&&!base.plus,base);
    await openSettings(p);
    /* 2 taps do nothing, 5 taps open the pad */
    const VR=await p.evaluate(()=>__v272.verRect());await p.touchscreen.tap(VR.x+VR.w/2,VR.y+VR.h/2);await p.waitForTimeout(120);await p.touchscreen.tap(VR.x+VR.w/2,VR.y+VR.h/2);await p.waitForTimeout(200);
    ok(tag+" 2 taps on the version do not open the code pad",!(await p.evaluate(()=>__v272.state().pad)));await p.waitForTimeout(2700);
    await fiveTaps(p);
    ok(tag+" 5 taps on «Versión» open the touch numeric pad",!!(await p.evaluate(()=>__v272.state().pad)));
    if(W===915)await p.screenshot({path:"/workspace/report_v272/deliver/v272_codigo.jpg",type:"jpeg",quality:90});
    await typeCode(p,"131198655");
    const wrong=await p.evaluate(()=>__v272.state());
    ok(tag+" wrong code rejected, pad stays open",!wrong.admin&&!!wrong.pad&&wrong.fail>=1,wrong);
    await typeCode(p,code);
    const on=await p.evaluate(()=>{const skins=[];for(const h in SKINS)for(const s of SKINS[h])if(s.id!=="orig")skins.push(skinOk(h,s)?1:0);
      const ab=[];v26HeroIds().forEach(h=>v26List(h).forEach(a=>ab.push(v26Owns(a.id)?1:0)));const lv=v26HeroIds().map(h=>v26Level(h));const P=v26P();
      return {admin:PROF._admin,pad:__v272.state().pad,wj:wjUnlocked(),pf:pfUnlocked(),tr:troeUnlocked(),locked253:["wajallo","capitanpf"].map(v253Locked),
        worlds:[w2Unlocked(),w3Unlocked(),w4Unlocked(),w5Unlocked(),w6Unlocked()],skins:skins.length,skinsOk:skins.reduce((a,b)=>a+b,0),pass:V261_SKINS.map(s=>!!skinOk(s.hero,SKINS[s.hero].find(q=>q.id===s.id))),
        ab:ab.length,abOk:ab.reduce((a,b)=>a+b,0),lv,plus:v261P().plus,xp:PROF.pass.xp,tier:passTier(),coins:PROF.coins,gems:PROF.gems,tok:v26HeroIds().map(h=>P.tok[h]|0),snap:__v272.state().snap};});
    ok(tag+" right code enables admin mode and closes the pad",on.admin===1&&!on.pad,on.admin);
    ok(tag+" all heroes unlocked (Wajallo, Capitán PF, Troe)",on.wj&&on.pf&&on.tr&&on.locked253.every(x=>!x),on.locked253);
    ok(tag+" all worlds W1–W6 unlocked",on.worlds.every(Boolean),on.worlds);
    ok(tag+" all skins owned incl. the 7 Pase Galáctico skins",on.skins>0&&on.skinsOk===on.skins&&on.pass.every(Boolean),{skins:on.skins,ok:on.skinsOk,pass:on.pass});
    ok(tag+" all gadgets / star powers / hypercharges owned, every hero level 10",on.ab>0&&on.abOk===on.ab&&on.lv.every(l=>l===10),{ab:on.ab,lv:on.lv});
    ok(tag+" PASE PLUS active and pass at level 60 (PLUS rewards reachable)",on.plus===1&&on.tier===60,{plus:on.plus,tier:on.tier});
    ok(tag+" unlimited coins / gems / fichas + snapshot saved",on.coins>=9999999&&on.gems>=999999&&on.tok.every(t=>t>=9999)&&on.snap,{coins:on.coins,gems:on.gems,tok:on.tok});
    /* purchases: spend and see it refilled */
    await p.evaluate(()=>{PROF.coins-=5000;PROF.gems-=1000;profSave();});await p.waitForTimeout(700);
    const re=await p.evaluate(()=>({c:PROF.coins,g:PROF.gems}));
    ok(tag+" spending is refilled automatically (never runs out)",re.c>=9999999&&re.g>=999999,re);
    /* persisted across reload */
    await p.reload();await until(p,()=>window.__v256&&__v256.state().phase==="gate",null,20000);await p.waitForTimeout(400);
    await p.touchscreen.tap(W/2,H/2);await until(p,()=>__v256.state().phase==="ready",null,20000);await p.waitForTimeout(300);await p.touchscreen.tap(W/2,H*0.6);await until(p,()=>__v256.state().phase==="done",null,8000);await p.waitForTimeout(600);
    const pers=await p.evaluate(()=>({admin:PROF._admin,tr:troeUnlocked(),w6:w6Unlocked(),coins:PROF.coins}));
    ok(tag+" admin mode persists after reload",pers.admin===1&&pers.tr&&pers.w6&&pers.coins>=9999999,pers);
    /* disable from settings restores normal progress */
    await openSettings(p);
    const OR=await p.evaluate(()=>__v272.offRect());await p.touchscreen.tap(OR.x+OR.w/2,OR.y+OR.h/2);await p.waitForTimeout(600);
    const off=await p.evaluate(()=>({admin:!!PROF._admin,dev:!!PROF._dev,coins:PROF.coins,gems:PROF.gems,wj:wjUnlocked(),tr:troeUnlocked(),w6:w6Unlocked(),plus:v261P().plus,lv:v26Level("classic"),snap:__v272.state().snap}));
    ok(tag+" «desactivar» turns admin off and restores the previous normal progress",!off.admin&&!off.dev&&off.coins===1234&&off.gems===56&&!off.wj&&!off.tr&&!off.w6&&!off.plus&&off.lv===1&&!off.snap,off);
    if(W===915){await p.evaluate(()=>{});}
    await ctx.close();
  }
  /* SW + offline */
  const ctx=await b.newContext({viewport:{width:915,height:412},deviceScaleFactor:2,isMobile:true,hasTouch:true});const q=await ctx.newPage();
  await q.goto("http://127.0.0.1:"+port+"/index.html?sw");
  const swOk=await until(q,async()=>{if(!navigator.serviceWorker.controller)return false;const ks=await caches.keys();if(!ks.includes("blockz-27.2"))return false;const c=await caches.open("blockz-27.2");return !!(await c.match("js/76_v272.js"));},null,45000);
  ok("SW blockz-27.2 active and caches js/76_v272.js",swOk);
  await ctx.setOffline(true);await q.reload();
  const offOk=await until(q,()=>window.__v256&&__v256.state().phase==="gate"&&typeof BZ_VER!=="undefined"&&BZ_VER==="27.2"&&!!window.__v272,null,20000);
  ok("offline reload starts v27.2",offOk);await ctx.setOffline(false);await ctx.close();
  ok("0 console / page errors",errs.length===0,errs.slice(0,6));
  await b.close();const fail=R.filter(x=>!x.ok).length;console.log("SUMMARY",(R.length-fail)+"/"+R.length,"PASS");process.exit(fail?1:0);
})().catch(e=>{console.log("FATAL",e);process.exit(1);});
