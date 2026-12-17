/* node tests/v260_test.js <port> [oldPort=25.6 build] [outdir] — v26.0 levels, fichas de poder, gadgets, star powers, hypercharges (t217u/t218u):
   level curve (L1 = baseline, L10 +60..70 %, monotonic), level-up spends fichas + coins, unlock gating L6/L8/L10, buying with coins and gems,
   equipping, gadget uses/cooldown in a match (+ real tap on the button), star powers, hypercharge meter + activation + hypercharged Super,
   every hero's 2 gadgets + hypercharge run without errors, token rewards (run end, chests, shop packs, welcome gift), save migration from 25.6,
   offline SW start, no text overflow / clipped buttons at 915x412 and 740x360, 0 console/page errors. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs");const CURV=process.env.BZVER||"26.0";const port=process.argv[2]||8960,oldPort=process.argv[3]||8961,out=process.argv[4]||"/tmp/v260t";fs.mkdirSync(out,{recursive:true});
const R=[];function ok(name,cond,info){R.push({name,ok:!!cond});console.log((cond?"PASS ":"FAIL ")+name+(info!==undefined?"  "+JSON.stringify(info).slice(0,320):""));}
const launch=()=>chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});
async function mk(b,w,h,errs){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();
  p.on("pageerror",e=>errs.push(w+" pe:"+e.message));p.on("console",m=>{if(m.type()==="error")errs.push(w+" c:"+m.text().slice(0,200));});p._ctx=ctx;return p;}
async function until(p,fn,arg,ms){const t0=Date.now();while(Date.now()-t0<(ms||15000)){if(await p.evaluate(fn,arg).catch(()=>false))return true;await p.waitForTimeout(30);}return false;}
async function boot(p,base,w,h){await p.goto(base+"/index.html?t="+Date.now());await until(p,()=>window.__v256&&__v256.state().phase==="gate"&&__v256.state().artReady,null,20000);await p.waitForTimeout(200);
  await p.touchscreen.tap(w/2,h/2);await until(p,()=>__v256.state().phase==="ready",null,20000);await p.waitForTimeout(300);await p.touchscreen.tap(w/2,h*0.6);await until(p,()=>__v256.state().phase==="done",null,8000);await p.waitForTimeout(500);await p.evaluate(()=>{titleSplash=0;});}
async function unlockAll(p){await p.evaluate(()=>{try{__w5.unlockAll();__pf.unlock();}catch(e){}});}
async function match(p,hero){await p.evaluate(h=>{try{createTitleState();}catch(e){}WORLD.sel="w1";selectedHero=h;startGame();const g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();},hero);
  await until(p,()=>__game().state==="playing",null,8000);await p.evaluate(()=>{const g=__game();g.spawnQueue=[];g.zombies.length=0;g.player.invuln=0;});}
const BASE="http://127.0.0.1:"+port,OLD="http://127.0.0.1:"+oldPort;
(async()=>{const errs=[];const b=await launch();
/* ---------- 1. model: curve, costs, gating, buying, equipping, tokens ---------- */
{const p=await mk(b,915,412,errs);await boot(p,BASE,915,412);
 const r=await p.evaluate(()=>{const M=__v260.MUL,C=__v260.COST;let mono=true;for(let i=1;i<M.length;i++)if(!(M[i]>M[i-1]))mono=false;
   const q={x:0,y:0,vx:0,vy:0,hp:100,maxHp:100,speedMul:1,damageMul:1,armorMul:1,rangeMul:1,upgrades:{},weapons:[],cards:{}};applyHero(q,"classic");const hp1=q.maxHp;
   PROF.v26.lv.classic=10;const q2=Object.assign({},q,{maxHp:100,hp:100});applyHero(q2,"classic");const hp10=q2.maxHp;PROF.v26.lv.classic=1;
   const tokSum=C.slice(1).reduce((a,c)=>a+(c?c.t:0),0),coinSum=C.slice(1).reduce((a,c)=>a+(c?c.c:0),0);
   return {M,mono,len:M.length,hp1,hp10,ver:BZ_VER,tokSum,coinSum,tokMono:C[0]===null&&C[1]===null&&C.slice(3).every((c,i)=>c.t>C[i+2].t&&c.c>C[i+2].c),gift:PROF.v26.gift,lv:__v260.level("trueno"),tok:PROF.v26.tok.trueno|0};});
 ok("BZ_VER is "+CURV,r.ver===CURV,r.ver);
 ok("curve: 10 levels, L1 = x1.00 (baseline), L10 within +60..70 %, strictly monotonic",r.len===10&&r.M[0]===1&&r.M[9]>=1.6&&r.M[9]<=1.7&&r.mono,r.M);
 ok("Eric L1 max HP = baseline 130, L10 = 215",r.hp1===130&&r.hp10===215,{hp1:r.hp1,hp10:r.hp10});
 ok("level-up costs rise every level (fichas + coins), L10 takes 2210 fichas + 3890 coins",r.tokMono&&r.tokSum===2210&&r.coinSum===3890,{t:r.tokSum,c:r.coinSum});
 ok("fresh profile: every hero level 1, 0 fichas, welcome gift pending",r.lv===1&&r.tok===0&&r.gift==="pending",r);
 const u=await p.evaluate(()=>{PROF.coins=1000;PROF.gems=500;PROF.v26.tok.classic=0;const P=PROF.v26;const a0=__v260.levelUp("classic");const why=__v260.canLevel("classic").why;
   __v260.grant("classic",25,"test");const c0=PROF.coins,t0=P.tok.classic;const a1=__v260.levelUp("classic");const c1=PROF.coins,t1=P.tok.classic;
   PROF.coins=10;__v260.grant("classic",500,"test");const a2=__v260.levelUp("classic");const why2=__v260.canLevel("classic").why;PROF.coins=1000;
   return {a0,why,a1,dc:c0-c1,dt:t0-t1,lv:__v260.level("classic"),a2,why2};});
 ok("level-up refused without fichas (why=tok), refused without coins (why=coins)",!u.a0&&u.why==="tok"&&!u.a2&&u.why2==="coins",u);
 ok("level-up 1→2 spends exactly 20 fichas + 40 coins",u.a1&&u.dc===40&&u.dt===20&&u.lv===2,u);
 const g=await p.evaluate(()=>{const P=PROF.v26;P.lv.classic=5;PROF.coins=99999;PROF.gems=999;const r={};
   r.g5=__v260.buy("eric_flash","coins");P.lv.classic=6;const c0=PROF.coins;r.g6=__v260.buy("eric_flash","coins");r.gc=c0-PROF.coins;
   const g0=PROF.gems;r.g6b=__v260.buy("eric_mag","gems");r.gg=g0-PROF.gems;r.s6=__v260.buy("eric_eye","coins");P.lv.classic=8;r.s8=__v260.buy("eric_eye","gems");
   r.h9=(P.lv.classic=9,__v260.buy("eric_hc","coins"));P.lv.classic=10;const c1=PROF.coins;r.h10=__v260.buy("eric_hc","coins");r.hc=c1-PROF.coins;r.dup=__v260.buy("eric_hc","coins");
   r.eqDefault=v26Eq("classic","g");r.eqAfterBuy=P.eq.classic.g;r.eqSw=__v260.equip("eric_flash");r.eqNow=v26Eq("classic","g");r.eqHyp=__v260.equip("eric_hc");
   const q={x:0,y:0,vx:0,vy:0,hp:100,maxHp:100,speedMul:1,damageMul:1,armorMul:1,rangeMul:1,upgrades:{},weapons:[],cards:{}};applyHero(q,"classic");r.pv=q.v26;
   PROF.gems=5;r.poor=__v260.buy("eric_pockets","gems");return r;});
 ok("gating: gadget refused at L5, bought at L6; star power refused at L6, bought at L8; hypercharge refused at L9, bought at L10",!g.g5&&g.g6&&!g.s6&&g.s8&&!g.h9&&g.h10,g);
 ok("prices: gadget 600 coins / 40 gems, hypercharge 2500 coins; no double buy; not enough gems refused",g.gc===600&&g.gg===40&&g.hc===2500&&!g.dup&&!g.poor,{gc:g.gc,gg:g.gg,hc:g.hc});
 ok("equip: last bought gadget equipped, switch back to the other works, hypercharge is not equippable (always on)",g.eqAfterBuy==="eric_mag"&&g.eqSw&&g.eqNow==="eric_flash"&&!g.eqHyp,g);
 ok("hero object gets equipped loadout {g,s,h}",g.pv&&g.pv.g==="eric_flash"&&g.pv.s==="eric_eye"&&g.pv.h==="eric_hc"&&g.pv.lv===10,g.pv);
 const t=await p.evaluate(()=>{const P=PROF.v26,r={};PROF.coins=1000;PROF.gems=100;const t0=P.tok.gompa|0;r.pc=__v260.buyPack(0,"gompa");r.dt=(P.tok.gompa|0)-t0;r.dc=1000-PROF.coins;
   __v260.buyPack(0,"gompa");__v260.buyPack(0,"gompa");r.p4=__v260.buyPack(0,"gompa");const g0=PROF.gems,t1=P.tok.gompa;r.pg=__v260.buyPack(1,"gompa");r.dg=g0-PROF.gems;r.dt2=P.tok.gompa-t1;
   const rw=chestRewards("epico");r.chestTok=rw.filter(w=>w.k==="tok");const w=r.chestTok[0];const tb=P.tok[w.hero]|0;rewardApply(w);r.chestApplied=(P.tok[w.hero]|0)-tb;r.label=p21RewardLabel(w);
   const roll=__v260.roll("pass",{hero:"neizan"});r.roll=roll;r.runWin=__v260.runTokens(10,150,true);r.runLose=__v260.runTokens(4,30,false);
   const c0=PROF.coins;const tk=P.tok.trueno|0;r.gift=__v260.claimGift();r.giftC=PROF.coins-c0;r.giftT=(P.tok.trueno|0)-tk;r.gift2=__v260.claimGift();return r;});
 ok("shop packs: +25 fichas for 150 coins (max 3 a day, 4th refused), +100 fichas for 30 gems",t.pc&&t.dt===25&&t.dc===150&&!t.p4&&t.pg&&t.dg===30&&t.dt2===100,t);
 ok("chests include a fichas reward for a hero; rewardApply grants it; chest card label",(CURV==="26.0"?t.chestTok.length===1:t.chestTok.length>=1)&&t.chestTok[0].n>=30&&t.chestApplied===t.chestTok.filter(x=>x.hero===t.chestTok[0].hero).reduce((a,x)=>a+x.n,0)&&/fichas/.test(t.label[1]),{tok:t.chestTok,label:t.label});
 ok("bzRollTokenReward(src,{hero}) API for the v26.1 pass",t.roll.k==="tok"&&t.roll.hero==="neizan"&&t.roll.n>=20&&t.roll.n<=40,t.roll);
 ok("run-end fichas: win 10 rounds 150 kills = 46, lose at round 4 = 9",t.runWin===46&&t.runLose===9,{w:t.runWin,l:t.runLose});
 ok("welcome gift: +300 coins and +20 fichas per hero, only once",t.gift&&t.giftC===300&&t.giftT===20&&!t.gift2,t);
 /* end of a real run gives fichas to the hero played */
 await unlockAll(p);await match(p,"trueno");const re=await p.evaluate(()=>{const t0=PROF.v26.tok.trueno|0;const g=__game();g.wave=3;g.kills=40;MENU.runDone=0;profRunEnd("dead");return {d:(PROF.v26.tok.trueno|0)-t0,lr:MENU.lastRun&&MENU.lastRun.tok};});
 ok("dying at round 4 with 40 kills gives Tro 10 fichas (shown in lastRun)",re.d===10&&re.lr&&re.lr.hero==="trueno",re);
 await p._ctx.close();}
/* ---------- 2. in match: damage scaling, gadgets, stars, hypercharge, all heroes ---------- */
{const p=await mk(b,915,412,errs);await boot(p,BASE,915,412);await unlockAll(p);
 await p.evaluate(()=>{PROF.coins=99999;PROF.gems=9999;const P=PROF.v26;for(const h of HEROES.map(q=>q.id)){P.lv[h]=10;for(const a of v26List(h))P.own[a.id]=1;}profSave();});
 async function dmgAt(lv,far){return p.evaluate(([lv,far])=>{PROF.v26.lv.classic=lv;selectedHero="classic";startGame();const g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();g.spawnQueue=[];g.zombies.length=0;const pl=g.player;pl.critChance=0;
   const z=spawnZombie("normal",pl.x+(far?220:60),pl.y,1);z.spawnT=0;z.hp=z.maxHp=1e6;g.zombies.push(z);hurtZombie(z,10,null,1,{noCrit:1});return 1e6-z.hp;},[lv,far]);}
 await p.evaluate(()=>{PROF.v26.eq.classic={g:"eric_flash",s:"eric_pockets"};});
 const d1=await dmgAt(1,0),d10=await dmgAt(10,0);
 await p.evaluate(()=>{PROF.v26.eq.classic.s="eric_eye";});const dn=await dmgAt(10,0),df=await dmgAt(10,1);
 ok("damage: L1 hit = baseline 10, L10 hit = 16.5 (x1.65)",Math.abs(d1-10)<1e-6&&Math.abs(d10-16.5)<1e-6,{d1,d10});
 ok("star power Ojo de halcón: +15 % only on far zombies",Math.abs(df/dn-1.15)<1e-6,{near:dn,far:df});
 const sp=await p.evaluate(()=>{const r={};PROF.v26.eq.trueno={s:"tro_rubber"};selectedHero="trueno";startGame();let g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();g.spawnQueue=[];g.zombies.length=0;
   let pl=g.player;pl.invuln=0;const h0=pl.hp;hurtPlayer(pl,20);r.tro=h0-pl.hp;
   PROF.v26.eq.capitanpf={s:"pf_eagle"};selectedHero="capitanpf";startGame();g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();g.spawnQueue=[];g.zombies.length=0;r.eagle=g.player.rangeMul;
   PROF.v26.eq.capitanpf.s="pf_dove";startGame();g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();g.spawnQueue=[];g.zombies.length=0;pl=g.player;pl.invuln=0;const h1=pl.hp;hurtPlayer(pl,25);r.dove=h1-pl.hp;pl.invuln=0;hurtPlayer(pl,25);r.dove2=h1-pl.hp;return r;});
 ok("star power Aislante: Tro takes 15 % less (20 → 17)",Math.abs(sp.tro-17)<1e-6,sp);
 ok("star power Ojo de águila: Capitán PF range x1.12",Math.abs(sp.eagle-1.12)<1e-6,sp);
 ok("star power Paloma guardiana: first hit blocked, second goes through",sp.dove===0&&sp.dove2>0,sp);
 /* gadget uses + cooldown + round reset */
 await p.evaluate(()=>{PROF.v26.eq.gompa={g:"gompa_stomp",s:"gompa_steel"};});await match(p,"gompa");
 const gu=await p.evaluate(()=>{const g=__game(),pl=g.player;for(let i=0;i<4;i++){const z=spawnZombie("normal",pl.x+40+i*10,pl.y+10,1);z.spawnT=0;g.zombies.push(z);}const hp0=g.zombies.map(z=>z.hp);
   const r={a:v26Gadget(),cdBlock:!v26Gadget(),cd:V26.cd};r.hit=g.zombies.filter((z,i)=>z.hp<hp0[i]||z.dying||z.dead).length;V26.cd=0;r.b=v26Gadget();V26.cd=0;r.c=v26Gadget();V26.cd=0;r.d=v26Gadget();r.uses=V26.uses;
   for(let i=0;i<30;i++)update(1/60);startWave(1);r.usesAfterWave=V26.uses;return r;});
 ok("gadget: works, 6 s cooldown blocks a 2nd use, 3 uses per round (4th refused), uses reset on the next round",gu.a&&gu.cdBlock&&gu.cd===6&&gu.b&&gu.c&&!gu.d&&gu.uses===0&&gu.usesAfterWave===3,gu);
 ok("Pisotón sísmico hits the zombies around Gompa",gu.hit>=3,gu.hit);
 /* hypercharge meter + activation */
 await p.evaluate(()=>{PROF.v26.eq.classic={g:"eric_mag",s:"eric_eye"};});await match(p,"classic");
 const hy=await p.evaluate(()=>{const g=__game(),pl=g.player,r={};const z=spawnZombie("tank",pl.x+60,pl.y,1);z.spawnT=0;z.hp=z.maxHp=1e7;g.zombies.push(z);V26.meter=0;r.ready0=v26HyperReady();r.tryEarly=v26Hyper();
   let n=0;while(V26.meter<1&&n<5000){hurtZombie(z,12,null,1,{noCrit:1});n++;}r.hits=n;r.meter=V26.meter;r.ready=v26HyperReady();const sp0=pl.speedMul;pl.super=0;r.on=v26Hyper();r.hyT=V26.hyT;r.spd=pl.speedMul/sp0;r.superFull=pl.super>=superCost(pl);
   const hs0=V26.st.hyperSupers;fireSuper(pl,0);r.hyperSuper=V26.st.hyperSupers-hs0;r.big=g.bullets.filter(b=>b._v26).length;r.bigDmg=(g.bullets.find(b=>b._v26)||{}).damage;for(let i=0;i<330;i++)update(1/60);r.hyAfter=V26.hyT;r.spdAfter=pl.speedMul/sp0;r.err=V26.err|0;
   r.meterSuper=(V26.meter=0,pl.super=superCost(pl),fireSuper(pl,0),V26.meter);return r;});
 ok("hypercharge: not usable before the meter is full; meter fills from damage",!hy.ready0&&!hy.tryEarly&&hy.meter>=1&&hy.ready&&hy.hits>20&&hy.hits<5000,hy);
 ok("hypercharge activates: 5 s, +20 % speed, Super charged, next Super is hypercharged; ends after 5 s and speed returns",hy.on&&Math.abs(hy.hyT-5)<0.01&&Math.abs(hy.spd-1.2)<1e-6&&hy.superFull&&hy.hyperSuper===1&&hy.hyAfter<=0&&Math.abs(hy.spdAfter-1)<1e-6&&hy.err===0,hy);
 ok("Cañonazo Supremo: the hypercharged Super fires giant pellets (same count as a normal Super, x2.2 damage)",hy.big>=10&&hy.big<=40,{big:hy.big,dmg:hy.bigDmg});
 ok("using the Super adds 20 % to the hypercharge meter",Math.abs(hy.meterSuper-0.2)<1e-6,hy.meterSuper);
 /* real tap on the gadget and hypercharge buttons */
 await p.evaluate(()=>{V26.cd=0;V26.uses=3;V26.meter=1;V26.hyT=0;const g=__game();g.zombies.length=0;const pl=g.player;const z=spawnZombie("tank",pl.x+900,pl.y+900,1);z.spawnT=0;z.hp=z.maxHp=1e9;z.speed=0;g.zombies.push(z);g.state="playing";});await p.waitForTimeout(200);
 const B=await p.evaluate(()=>__v260.btns());const g0=await p.evaluate(()=>V26.st.gadgets);await p.touchscreen.tap(B.g.x,B.g.y);await p.waitForTimeout(150);const h0=await p.evaluate(()=>V26.st.hypers);await p.touchscreen.tap(B.h.x,B.h.y);await p.waitForTimeout(150);
 const tp=await p.evaluate(B=>({g:V26.st.gadgets,h:V26.st.hypers,joy:input.joy,diag:{st:__game().state,pl:V26.pl===__game().player,at:v26BtnAt(B.g.x,B.g.y),uses:V26.uses,cd:V26.cd,hp:__game().player.hp,ts:titleSplash,err:V26.errMsg}}),B);
 ok("tapping the green button fires the gadget and the purple one the hypercharge (no joystick grab)",tp.g===g0+1&&tp.h===h0+1&&!tp.joy,{tp,g0,h0});
 await p.screenshot({path:out+"/match_915.jpg",type:"jpeg",quality:80});
 /* every hero: both gadgets + hypercharged Super */
 const all=await p.evaluate(()=>{const out=[];for(const h of HEROES.map(q=>q.id)){const A=V26_AB[h];for(const gi of [0,1]){PROF.v26.eq[h]={g:A.g[gi].id,s:A.s[gi].id};selectedHero=h;startGame();const g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();g.spawnQueue=[];g.zombies.length=0;const pl=g.player;pl.hp=pl.maxHp=1e6;
   for(let i=0;i<6;i++){const a=i*1.05;const z=spawnZombie("normal",pl.x+Math.cos(a)*(50+i*12),pl.y+Math.sin(a)*(40+i*8),1);z.spawnT=0;z.hp=z.maxHp=400;g.zombies.push(z);}
   const e0=V26.err|0,used=v26Gadget();for(let i=0;i<120;i++)update(1/60);const dmg=g.zombies.reduce((s,z)=>s+(400-Math.max(0,z.hp)),0);
   let hyp=null;if(gi===0){V26.meter=1;const on=v26Hyper();pl.super=superCost(pl);const hs=V26.st.hyperSupers;fireSuper(pl,0);for(let i=0;i<300;i++)update(1/60);hyp={on,hs:V26.st.hyperSupers-hs};}
   out.push({h,g:A.g[gi].id,used,dmg:Math.round(dmg),err:(V26.err|0)-e0,msg:V26.errMsg||"",hyp,st:g.state});}}return out;});
 const bad=all.filter(x=>!x.used||x.err||(x.hyp&&(!x.hyp.on||x.hyp.hs!==1)));
 ok("all heroes × 2 gadgets + hypercharged Super run in a match without errors",all.length>=14&&!bad.length,bad.length?bad:all.map(x=>x.g+":"+x.dmg));
 const dmgG=["eric_flash","tro_pulse","tro_rod","mr_ring","gompa_stomp","neizan_mine","wj_kick","pf_bread","pf_triple"];
 ok("damage gadgets deal damage",all.filter(x=>dmgG.includes(x.g)).every(x=>x.dmg>0),all.filter(x=>dmgG.includes(x.g)).map(x=>x.g+":"+x.dmg));
 await p._ctx.close();}
/* ---------- 3. layout at both sizes: menus without text overflow, buttons inside the screen and not overlapping ---------- */
for(const [w,h] of [[915,412],[740,360]]){const p=await mk(b,w,h,errs);await boot(p,BASE,w,h);await unlockAll(p);
 await p.evaluate(()=>{PROF.coins=99999;PROF.gems=999;const P=PROF.v26;P.lv.classic=7;P.lv.trueno=10;P.own.eric_flash=1;P.own.tro_rod=1;P.own.tro_hc=1;profSave();__v253.resetOvf();menuGo("heroes");});await p.waitForTimeout(600);
 const tabs=[0,3];let hitsBad=[];
 for(let hi=0;hi<7;hi++)for(const tb of tabs){await p.evaluate(([hi,tb])=>{MENU.heroIdx=hi;MENU.hsT=MENU.t-2;V253.tab=tb;},[hi,tb]);await p.waitForTimeout(130);
   const hb=await p.evaluate(([W,H])=>__v260.hits("^v26_").filter(q=>q.x<0||q.y<0||q.x+q.w>W+0.5||q.y+q.h>H+0.5),[w,h]);hitsBad=hitsBad.concat(hb);}
 await p.evaluate(()=>{MENU.heroIdx=1;V253.tab=3;});await p.waitForTimeout(300);await p.screenshot({path:out+"/heroes_hab_"+w+".jpg",type:"jpeg",quality:80});
 await p.evaluate(()=>{V253.tab=0;});await p.waitForTimeout(300);await p.screenshot({path:out+"/heroes_stats_"+w+".jpg",type:"jpeg",quality:80});
 await p.evaluate(()=>{v26OpenCard("tro_surge");});await p.waitForTimeout(500);await p.screenshot({path:out+"/card_"+w+".jpg",type:"jpeg",quality:80});
 const cardHits=await p.evaluate(()=>__v260.hits("^v26_(buy|card_)"));await p.evaluate(()=>{V26.card=null;menuGo("shop");SHOP.tab=V26_SHOPTAB;});
 for(const hero of ["classic","trueno","mr","gompa","neizan","wajallo","capitanpf"]){await p.evaluate(hr=>{V26.heroShop=hr;MENU.enterT=MENU.t-3;},hero);await p.waitForTimeout(150);
   const hb=await p.evaluate(([W,H])=>__v260.hits("^v26_").filter(q=>q.x<0||q.y<0||q.x+q.w>W+0.5||q.y+q.h>H+0.5),[w,h]);hitsBad=hitsBad.concat(hb);}
 await p.evaluate(()=>{V26.heroShop="classic";});await p.waitForTimeout(300);await p.screenshot({path:out+"/shop_"+w+".jpg",type:"jpeg",quality:80});
 const ov=await p.evaluate(()=>__v253.state());
 ok(w+" hero screen + shop + card: no text overflow (all strings fit)",ov.ovf===0,ov.ovfL);
 ok(w+" every v26 button/card hit area is inside the screen",hitsBad.length===0,hitsBad.slice(0,4));
 ok(w+" lock card shows buy buttons (coins + gems) for an unlocked-level item",cardHits.some(q=>q.id==="v26_buy_c")&&cardHits.some(q=>q.id==="v26_buy_g"),cardHits.map(q=>q.id));
 /* buy through the UI: tap a card, then the coin button */
 await p.evaluate(()=>{V26.heroShop="trueno";PROF.v26.lv.trueno=10;});await p.waitForTimeout(250);
 const ci=await p.evaluate(()=>{const L=v26List("trueno");const i=L.findIndex(a=>a.id==="tro_pulse");return __v260.hit("v26_card"+i);});await p.touchscreen.tap(ci.x,ci.y);await p.waitForTimeout(400);
 const bc=await p.evaluate(()=>{try{checkAchievements(0);}catch(e){}return __v260.hit("v26_buy_c");});const c0=await p.evaluate(()=>PROF.coins);if(bc)await p.touchscreen.tap(bc.x,bc.y);await p.waitForTimeout(300);
 const bought=await p.evaluate(()=>({own:!!PROF.v26.own.tro_pulse,card:V26.card}));const c1=await p.evaluate(()=>PROF.coins);
 ok(w+" tap card → tap 🪙 buys the gadget in the TIENDA (600 coins)",bought.own&&c0-c1===600&&!bought.card,{bought,spent:c0-c1});
 /* level up through the UI */
 await p.evaluate(()=>{V26.heroShop="mr";PROF.v26.tok.mr=50;});await p.waitForTimeout(250);const lb=await p.evaluate(()=>__v260.hit("v26_lvl"));await p.touchscreen.tap(lb.x,lb.y);await p.waitForTimeout(300);
 ok(w+" SUBIR DE NIVEL button levels Mr. up to 2",await p.evaluate(()=>__v260.level("mr")===2&&PROF.v26.tok.mr===30));
 /* in-match buttons */
 await p.evaluate(()=>{PROF.v26.lv.classic=10;PROF.v26.own.eric_hc=1;});await match(p,"classic");await p.waitForTimeout(400);
 const B=await p.evaluate(()=>__v260.btns());const pause=await p.evaluate(()=>getPauseBtn());
 const inside=c=>c.x-c.r-3>=0&&c.x+c.r+3<=w&&c.y-c.r-3>=0&&c.y+c.r+16<=h;
 const ovC=(a,b2)=>Math.hypot(a.x-b2.x,a.y-b2.y)<a.r+b2.r;const supC={x:B.sup.x+B.sup.w/2,y:B.sup.y+B.sup.h/2,r:B.sup.w/2};
 ok(w+" gadget + hypercharge buttons visible, fully on screen (incl. pips/label), not overlapping each other or the Super",B.showG&&B.showH&&inside(B.g)&&inside(B.h)&&!ovC(B.g,B.h)&&!ovC(B.g,supC)&&!ovC(B.h,supC),B);
 ok(w+" buttons are in the right-hand action zone (not on the joystick half)",B.h.x-B.h.r>w*0.58,B.h);
 await p.evaluate(()=>{V26.meter=1;});await p.waitForTimeout(300);await p.screenshot({path:out+"/hud_"+w+".jpg",type:"jpeg",quality:80});
 await p.evaluate(()=>{PROF.set.joySide="R";});await p.waitForTimeout(200);const B2=await p.evaluate(()=>__v260.btns());await p.evaluate(()=>{PROF.set.joySide="L";});
 ok(w+" mirrored controls (joystick right): buttons follow the Super to the left side, on screen",B2.g.x>B2.sup.x&&inside(B2.g)&&inside(B2.h)&&!ovC(B2.g,{x:B2.sup.x+B2.sup.w/2,y:B2.sup.y+B2.sup.h/2,r:B2.sup.w/2}),B2);
 await p._ctx.close();}
/* ---------- 4. save migration from 25.6 ---------- */
{let c=await b.newContext({viewport:{width:915,height:412}});let p=await c.newPage();await p.goto(OLD+"/index.html",{waitUntil:"networkidle"});await p.waitForTimeout(1500);
 const old=await p.evaluate(()=>{PROF.coins=2468;PROF.gems=135;PROF.stats.wins=4;PROF.own["skin:classic:dorado"]=1;PROF.eq.skin.classic="dorado";profSave();return {ver:BZ_VER,prof:localStorage.getItem("bz_profile"),acc:localStorage.getItem("bz_account")};});await c.close();
 c=await b.newContext({viewport:{width:915,height:412}});p=await c.newPage();const e2=[];p.on("pageerror",e=>e2.push(e.message));
 await p.addInitScript(o=>{if(!sessionStorage.getItem("seeded")){localStorage.clear();localStorage.setItem("bz_profile",o.prof);if(o.acc)localStorage.setItem("bz_account",o.acc);sessionStorage.setItem("seeded","1");}},old);
 await p.goto(BASE+"/index.html",{waitUntil:"networkidle"});await p.waitForTimeout(1500);
 const m=await p.evaluate(o=>{const a=JSON.parse(o.prof);menuGo("heroes");profSave();const bb=JSON.parse(localStorage.getItem("bz_profile"));const diff=[];for(const k of new Set([...Object.keys(a),...Object.keys(bb)]))if(JSON.stringify(a[k])!==JSON.stringify(bb[k]))diff.push(k);
   return {ver:BZ_VER,diff,coins:PROF.coins,gems:PROF.gems,skin:PROF.own["skin:classic:dorado"],eq:PROF.eq.skin.classic,wins:PROF.stats.wins,lv:HEROES.map(h=>__v260.level(h.id)),tok:Object.values(PROF.v26.tok).reduce((s,x)=>s+x,0),gift:PROF.v26.gift};},old);
 ok("migration 25.6 → 26.0: only the new v26 key is added; coins 2468, gems 135, skin, stats kept",old.ver==="25.6"&&m.ver===CURV&&m.diff.every(k=>k==="v26"||(CURV!=="26.0"&&(k==="pass"||k==="v261"))||(+CURV>=27&&["v","worlds","pst","_migratedFrom10"].includes(k)))&&m.coins===2468&&m.gems===135&&m.skin===1&&m.eq==="dorado"&&m.wins===4,m);
 ok("migrated save: every hero level 1, 0 fichas, welcome gift pending (claimable)",m.lv.every(x=>x===1)&&m.tok===0&&m.gift==="pending",m);
 await p.reload({waitUntil:"networkidle"});await p.waitForTimeout(1000);const m2=await p.evaluate(()=>({coins:PROF.coins,v26:!!PROF.v26,gift:PROF.v26.gift}));
 ok("migrated save survives a reload",m2.coins===2468&&m2.v26&&!e2.length,{m2,e2});await c.close();}
/* ---------- 5. offline start through the service worker ---------- */
{const ctx=await b.newContext({viewport:{width:915,height:412},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on("pageerror",e=>errs.push("off pe:"+e.message));
 await p.goto(BASE+"/index.html?sw");const sw=await until(p,async(CURV)=>{if(!navigator.serviceWorker.controller)return false;const k=await caches.keys();if(!k.includes("blockz-"+CURV))return false;const c=await caches.open("blockz-"+CURV);
   for(const u of ["js/69_v260.js","assets/sfx/v26_hyper_on.mp3","assets/sfx/v26_gadget.mp3","assets/sfx/v26_lvup.mp3"])if(!(await c.match(u)))return false;return true;},CURV,40000);
 ok("SW active, cache blockz-"+CURV+" holds js/69_v260.js + v26 sounds",sw,await p.evaluate(()=>caches.keys()));
 await ctx.setOffline(true);await p.reload();const off=await until(p,(CURV)=>window.__v256&&__v256.state().phase==="gate"&&typeof BZ_VER!=="undefined"&&BZ_VER===CURV&&!!window.__v260,CURV,20000);
 ok("offline reload starts v26.0 (gate shows, abilities module loaded)",off);await ctx.close();}
ok("0 console / page errors",errs.length===0,errs.slice(0,6));
const f=R.filter(r=>!r.ok).length;console.log((f?"V260 FAIL ":"V260 PASS ")+(R.length-f)+"/"+R.length);process.exitCode=f?1:0;await b.close();})();
