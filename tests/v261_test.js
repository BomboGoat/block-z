/* node tests/v261_test.js <port> [oldPort=26.0 build] [outdir] — v26.1 Pase Galáctico + new chests (t218u):
   pass XP accrual (missions, run end), free vs PLUS claims (PLUS locked until bought), purchase flow through BZ_BILLING (web: no provider →
   store dialog, nothing granted; verified provider → PLUS once per token; gems alternative), fichas from the pass (more on PLUS), the 7
   exclusive outfits granted + equippable + painted sprites load in a match, bonus tiers after 60, old-pass leftovers, chest odds = 100 %
   (and empirical rolls match), chest opening grants exactly what the summary shows, odds panel + stats drawn, v26.0 fixes, migration from
   26.0 keeps everything, offline SW start, UI unclipped at 915x412 and 740x360, 0 console/page errors. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs");const port=process.argv[2]||8971,oldPort=process.argv[3]||8981,out=process.argv[4]||"/tmp/v261t";fs.mkdirSync(out,{recursive:true});
const CURV=process.env.BZVER||"26.1";const R=[];function ok(name,cond,info){R.push({name,ok:!!cond});console.log((cond?"PASS ":"FAIL ")+name+(info!==undefined?"  "+JSON.stringify(info).slice(0,360):""));}
const launch=()=>chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});
async function mk(b,w,h,errs){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();
  p.on("pageerror",e=>errs.push(w+" pe:"+e.message));p.on("console",m=>{if(m.type()==="error")errs.push(w+" c:"+m.text().slice(0,200));});p._ctx=ctx;return p;}
async function until(p,fn,arg,ms){const t0=Date.now();while(Date.now()-t0<(ms||15000)){if(await p.evaluate(fn,arg).catch(()=>false))return true;await p.waitForTimeout(30);}return false;}
async function boot(p,base,w,h){await p.goto(base+"/index.html?t="+Date.now());await until(p,()=>window.__v256&&__v256.state().phase==="gate"&&__v256.state().artReady,null,20000);await p.waitForTimeout(200);
  await p.touchscreen.tap(w/2,h/2);await until(p,()=>__v256.state().phase==="ready",null,20000);await p.waitForTimeout(300);await p.touchscreen.tap(w/2,h*0.6);await until(p,()=>__v256.state().phase==="done",null,8000);await p.waitForTimeout(500);await p.evaluate(()=>{titleSplash=0;});}
async function unlockAll(p){await p.evaluate(()=>{try{__w5.unlockAll();__pf.unlock();}catch(e){}});}
async function tapHit(p,id){const q=await p.evaluate(i=>__v261.hit(i),id);if(!q)return false;await p.touchscreen.tap(q.x,q.y);await p.waitForTimeout(250);return true;}
const BASE="http://127.0.0.1:"+port,OLD="http://127.0.0.1:"+oldPort;
(async()=>{const errs=[];const b=await launch();
/* ---------- 1. pass model, XP, claims, purchase ---------- */
{const p=await mk(b,915,412,errs);await boot(p,BASE,915,412);await unlockAll(p);
 const m=await p.evaluate(()=>{const F=__v261.FREE,P=__v261.PAID,TF=__v261.totals(F),TP=__v261.totals(P);const sk=P.filter(r=>r.k==="skin");
   return {ver:BZ_VER,nF:F.length,nP:P.length,tiers:PASS_TIERS,xp:PASS_TIER_XP,TF,TP,sk:sk.map(r=>r.hero+":"+r.id),last:P[59],heroes:[...new Set(sk.map(r=>r.hero))].length,
     rar:sk.map(r=>skinDef(r.hero,r.id).rar),plus:__v261.state().plus,freeSkin:F.filter(r=>r.k==="skinr").length};});
 ok("BZ_VER is "+CURV,m.ver===CURV,m.ver);
 ok("pass: 60 tiers × 2 tracks, 300 XP per tier",m.nF===60&&m.nP===60&&m.tiers===60&&m.xp===300,m);
 ok("PLUS track holds the 7 exclusive outfits (one per hero, Épica/Legendaria), Legendaria Eric Supernova at the final tier",m.sk.length===7&&m.heroes===7&&m.last.k==="skin"&&m.last.id==="supernova"&&m.rar.every(r=>r==="epica"||r==="legendaria")&&skinRar(m),m);
 function skinRar(m){return m.rar.filter(r=>r==="legendaria").length===2;}
 ok("PLUS gives more of everything: fichas, gems, coins, better chests",m.TP.tok>m.TF.tok*2&&m.TP.gems>m.TF.gems&&m.TP.coins>m.TF.coins&&(m.TP.chests.legendario|0)===1&&(m.TP.chests.mitico|0)>(m.TF.chests.mitico|0),{F:m.TF,P:m.TP});
 ok("free track has small chests, fichas and 1 outfit",m.TF.tok>0&&(m.TF.chests.poco|0)>0&&m.freeSkin===1,m.TF);
 /* XP accrual */
 const x=await p.evaluate(()=>{PROF.pass.xp=0;const P=v261P();P.fc={};P.pc={};P.plus=0;P.bx=0;profSave();const r={};
   passAddXP(650);r.a=[PROF.pass.xp,passTier()];
   missRefresh();const M=PROF.miss.daily[0];M.p=M.n;M.c=0;const x0=PROF.pass.xp;missClaim("d",0);r.miss=PROF.pass.xp-x0;r.missX=M.x;return r;});
 ok("passAddXP: 650 XP → tier 2 (300 XP per tier)",x.a[0]===650&&x.a[1]===2,x.a);
 ok("a claimed mission adds its pass XP",x.miss===x.missX&&x.miss>0,x);
 await p.evaluate(()=>{try{createTitleState();}catch(e){}WORLD.sel="w1";selectedHero="classic";startGame();const g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();});
 await until(p,()=>__game().state==="playing",null,8000);
 const re=await p.evaluate(()=>{const g=__game();g.wave=5;g.kills=200;const x0=PROF.pass.xp;try{profRunEnd("gameover");}catch(e){return {err:String(e)};}return {d:PROF.pass.xp-x0,exp:Math.round(6*12+200*0.15)};});
 ok("end of a match (round 6, 200 kills) adds pass XP = round×12 + kills×0.15",re.d===re.exp,re);
 await p.evaluate(()=>{try{createTitleState();}catch(e){}PROF.pass.xp=300*6+10;profSave();P21.pscroll=null;menuGo("pass");});await p.waitForTimeout(900);
 /* free vs paid */
 const c=await p.evaluate(()=>{const tok0=Object.values(PROF.v26.tok).reduce((s,v)=>s+v,0),c0=PROF.coins;const a=__v261.claim("f",1),b=__v261.claim("p",1),c2=__v261.claim("f",2),d=__v261.claim("f",9);
   return {a:a&&a.k,coins:PROF.coins-c0,b,c:c2&&c2.k,cn:c2&&c2.n,tok:Object.values(PROF.v26.tok).reduce((s,v)=>s+v,0)-tok0,d,st:__v261.state()};});
 ok("free tier 1 claims (60 coins), free tier 2 gives 20 fichas, a tier above the current one does not",c.a==="coins"&&c.coins===60&&c.c==="tok"&&c.cn===20&&c.tok===20&&c.d===null,c);
 ok("PLUS rewards are locked before buying (claim returns nothing)",c.b===null&&c.st.pc.length===0&&!c.st.plus,c.st);
 await tapHit(p,"pt3p");const md=await p.evaluate(()=>V261.modal);ok("tapping a PLUS card before buying opens the PASE PLUS sheet",md==="plus",md);
 await p.screenshot({path:out+"/modal_915.jpg",type:"jpeg",quality:80});
 /* purchase: web (no provider) */
 await tapHit(p,"p2m_buy");const web=await p.evaluate(async()=>{const r=await BZ_BILLING.purchase("pass_plus_s1");return {r,st:__v261.state()};});
 ok("web build (no billing provider): COMPRAR 4,99 € shows the Google Play notice and grants nothing",web.r.reason==="unavailable"&&web.st.buy==="web"&&!web.st.plus,web);
 const unv=await p.evaluate(async()=>{BZ_BILLING.provider={ready:()=>true,purchase:()=>Promise.resolve({ok:true,verified:false,token:"t0"})};const r=await BZ_BILLING.purchase("pass_plus_s1");return {r,plus:v261P().plus};});
 ok("an unverified purchase does not unlock PLUS",!unv.r.ok&&!unv.plus,unv);
 const gp=await p.evaluate(async()=>{const g0=PROF.gems;BZ_BILLING.provider={ready:()=>true,purchase:sku=>Promise.resolve({ok:true,verified:true,token:"tok_"+sku})};const r=await BZ_BILLING.purchase("pass_plus_s1");
   const again=await BZ_BILLING.purchase("pass_plus_s1");const dup=v261GrantVerified({ok:true,verified:true,token:"tok_bz_pass_plus_s1"});return {r,again,dup,st:__v261.state(),gems:PROF.gems-g0,gemPack:(GEM_PACKS.find(q=>q.id==="gems_80")||{}).id};});
 ok("verified purchase through BZ_BILLING.purchase('pass_plus_s1') unlocks PLUS once (token replay refused, no gems taken)",gp.r.ok&&gp.st.plus===1&&gp.st.plusSrc==="billing"&&gp.again.already===1&&gp.dup.reason==="dup"&&gp.gems===0,gp);
 await p.evaluate(()=>{BZ_BILLING.provider=null;V261.modal=null;});await p.waitForTimeout(300);
 const pc=await p.evaluate(()=>{const tok0=Object.values(PROF.v26.tok).reduce((s,v)=>s+v,0);const a=__v261.claim("p",1),b=__v261.claim("p",3),g0=PROF.gems,c2=__v261.claim("p",2);
   return {a:a&&a.k,hero:a&&a.hero,id:a&&a.id,own:!!PROF.own["skin:trueno:nebulosa"],tok:Object.values(PROF.v26.tok).reduce((s,v)=>s+v,0)-tok0,bn:b&&b.n,gems:PROF.gems-g0,ok:skinOk("trueno",skinDef("trueno","nebulosa"))};});
 ok("after buying: PLUS tier 1 grants Tro «Nebulosa» (owned, unlocked)",pc.a==="skin"&&pc.own&&pc.ok,pc);
 ok("PLUS fichas: tier 3 gives 50 (free tier 2 gave 20) and PLUS gems arrive",pc.tok===50&&pc.bn===50&&pc.gems===10,pc);
 await p.evaluate(()=>{P21.pscroll=0;});await p.waitForTimeout(400);await tapHit(p,"pt1p");
 ok("tapping the claimed outfit card equips it",await p.evaluate(()=>PROF.eq.skin.trueno==="nebulosa"));
 /* claim all + chest from pass */
 const all=await p.evaluate(()=>{const n=__v261.claimAll();return {n,open:!!P21.open,r:P21.open&&P21.open.r,st:__v261.state()};});
 ok("RECLAMAR TODO claims every reached reward (one chest opens)",all.n>0&&all.open&&all.r&&all.st.claimable<=2,all);
 await p.evaluate(()=>{P21.open=null;});
 /* painted sprite loads in a match */
 await p.evaluate(()=>{try{createTitleState();}catch(e){}WORLD.sel="w1";selectedHero="trueno";startGame();const g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();});
 await until(p,()=>__game().state==="playing",null,8000);await p.waitForTimeout(1500);
 const spr=await p.evaluate(()=>{const s=SKIN_IMG["trueno_f_nebulosa"];return {tint:__game().player.look.tint,ok:!!(s&&s.ok)};});
 ok("Tro plays with the Nebulosa outfit (painted sprite loaded)",spr.tint==="nebulosa"&&spr.ok,spr);
 await p.screenshot({path:out+"/match_nebulosa.jpg",type:"jpeg",quality:80});
 /* every exclusive outfit loads all its painted poses */
 const allS=await p.evaluate(async()=>{const L=[];for(const S of __v261.SKINS)for(const n of V261_SPR[S.hero]){skinImg(n+"_"+S.id);L.push(n+"_"+S.id);}
   for(let i=0;i<80;i++){if(L.every(k=>SKIN_IMG[k]&&SKIN_IMG[k].ok))break;await new Promise(r=>setTimeout(r,100));}return {n:L.length,bad:L.filter(k=>!(SKIN_IMG[k]&&SKIN_IMG[k].ok))};});
 ok("all 14 painted poses of the 7 outfits load",allS.n===14&&allS.bad.length===0,allS);
 /* bonus tiers + gems purchase + legacy */
 const bo=await p.evaluate(()=>{try{createTitleState();}catch(e){}const P=v261P();PROF.pass.xp=60*300;passAddXP(1300);const n=v261BonusN(),c0=PROF.coins,a=__v261.claimBonus("f"),b2=__v261.claimBonus("f"),c=__v261.claimBonus("f");
   return {bx:P.bx,n,coins:PROF.coins-c0,a:!!a,b:!!b2,c:!!c};});
 ok("after tier 60 the XP keeps counting: 1300 XP → 2 bonus rewards (100 coins each), a 3rd is refused",bo.bx===1300&&bo.n===2&&bo.coins===200&&bo.a&&bo.b&&!bo.c,bo);
 const lg=await p.evaluate(()=>{const P=v261P();P.mig.oldTier=5;PROF.pass.claimed={1:1,3:1};const L=v261Legacy().slice();const c0=PROF.coins;const n=__v261.claimLegacy();if(P21.open)P21.open=null;return {L,n,left:v261Legacy(),claimed:Object.keys(PROF.pass.claimed).length};});
 ok("old pass: reached-but-unclaimed tiers can still be collected (1 and 3 already claimed stay untouched)",JSON.stringify(lg.L)==="[2,4,5]"&&lg.left.length<=1&&lg.claimed>=4,lg);
 await p._ctx.close();}
/* gems alternative (fresh profile) */
{const p=await mk(b,740,360,errs);await boot(p,BASE,740,360);
 await p.evaluate(()=>{PROF.gems=100;profSave();menuGo("pass");V261.modal="plus";});await p.waitForTimeout(500);await tapHit(p,"p2m_gems");
 const a=await p.evaluate(()=>({plus:v261P().plus,gems:PROF.gems}));
 await p.evaluate(()=>{PROF.gems=500;V261.modal="plus";});await p.waitForTimeout(300);await tapHit(p,"p2m_gems");
 const c=await p.evaluate(()=>({plus:v261P().plus,src:v261P().plusSrc,gems:PROF.gems,modal:V261.modal}));
 ok("PLUS with 💎: refused with 100 gems, unlocked with 500 (450 spent, sheet closes)",!a.plus&&a.gems===100&&c.plus===1&&c.src==="gems"&&c.gems===50&&!c.modal,{a,c});
 await p._ctx.close();}
/* ---------- 2. chests ---------- */
{const p=await mk(b,915,412,errs);await boot(p,BASE,915,412);await unlockAll(p);
 const od=await p.evaluate(()=>{const ks=["poco","epico","asombroso","mitico","legendario"];return ks.map(k=>({k,sum:__v261.oddsSum(k),img:!!CHEST[k].img}));});
 ok("5 chest tiers, every odds table sums to exactly 100 %",od.length===5&&od.every(o=>o.sum===100),od);
 const emp=await p.evaluate(()=>{const T=V261_ODDS.epico.t,N=20000,c={};for(let i=0;i<N;i++){const q=v261Pick(T);c[q[0]]=(c[q[0]]|0)+1;}return T.map(q=>({k:q[0],exp:q[1],got:+(c[q[0]]*100/N).toFixed(2)}));});
 ok("20 000 rolls of the Épico table match the published odds (±1.2 points)",emp.every(e=>Math.abs(e.exp-e.got)<1.2),emp);
 const ex=await p.evaluate(()=>{checkAchievements=function(){};const ks=["poco","epico","asombroso","mitico","legendario"],bad=[];let n=0,seenAb=0,seenSkin=0;
   PROF.gems=0;
   for(let it=0;it<24;it++)for(const k of ks){const c0=PROF.coins,g0=PROF.gems,x0=PROF.pass.xp+v261P().bx,t0=JSON.stringify(PROF.v26.tok),own0=Object.keys(PROF.own).length,ab0=Object.keys(PROF.v26.own).length;
     chestOpenStart(k,null);const O=P21.open,rw=O.rw;n++;let ec=0,eg=0,ep=0,et={},es=0,ea=0;
     for(const w of rw){if(w.k==="coins")ec+=w.n;else if(w.k==="gems")eg+=w.n;else if(w.k==="pxp")ep+=w.n;else if(w.k==="tok")et[w.hero]=(et[w.hero]|0)+w.n;else if(w.k==="skin"){if(w.dup)ec+=500;else es++;seenSkin++;}else if(w.k==="ab"){ea++;seenAb++;}else if(w.k==="pieces"&&w.done)es++;}
     const t1=PROF.v26.tok,tt=JSON.parse(t0);let tokOk=true;for(const h in t1){if((t1[h]|0)-(tt[h]|0)!==(et[h]|0))tokOk=false;}
     const okk=PROF.coins-c0===ec&&PROF.gems-g0===eg&&Object.keys(PROF.own).length-own0===es&&Object.keys(PROF.v26.own).length-ab0===ea&&tokOk&&(PROF.pass.xp+v261P().bx-x0===ep||PROF.pass.xp>=18000);
     if(!okk&&bad.length<3)bad.push({k,rw,dc:PROF.coins-c0,ec,dg:PROF.gems-g0,eg});
     if(!rw.some(w=>w.k==="tok")||!rw.some(w=>w.k==="coins"))bad.push({k,missing:1});
     P21.open=null;}
   return {n,bad,seenAb,seenSkin};});
 ok("120 chest openings (all 5 tiers): coins, gems, fichas, pass XP, outfits and abilities granted = exactly the cards in the summary",ex.bad.length===0&&ex.n===120,ex);
 for(const [w,h] of [[915,412],[740,360]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(300);
   await p.evaluate(()=>{V261.oddsN=0;V261.statsN=0;__v253.resetOvf();menuGo("title");chestOpenStart("legendario",null);});await p.waitForTimeout(1000);
   await p.screenshot({path:out+"/chest_odds_"+w+".jpg",type:"jpeg",quality:80});
   for(let i=0;i<6;i++){await p.touchscreen.tap(w/2,h*0.45);await p.waitForTimeout(140);}await p.waitForTimeout(1800);
   for(let i=0;i<14;i++){const sum=await p.evaluate(()=>P21.open&&P21.open.cxS!=null);if(sum)break;await p.touchscreen.tap(w/2,h*0.5);await p.waitForTimeout(700);}
   await p.waitForTimeout(1500);await p.screenshot({path:out+"/chest_sum_"+w+".jpg",type:"jpeg",quality:80});
   const st=await p.evaluate(()=>({odds:V261.oddsN,stats:V261.statsN,sum:!!(P21.open&&P21.open.cxS!=null),ovf:__v253.state().ovf}));
   ok(w+" legendary chest by taps: «Probabilidades» panel shown before opening, summary with loot stats after",st.odds>5&&st.stats>3&&st.sum,st);
   await p.touchscreen.tap(w/2,h/2);await p.waitForTimeout(400);ok(w+" summary closes on tap",await p.evaluate(()=>!P21.open));}
 await p._ctx.close();}
/* ---------- 3. layout + v26.0 fixes ---------- */
for(const [w,h] of [[915,412],[740,360]]){const p=await mk(b,w,h,errs);await boot(p,BASE,w,h);await unlockAll(p);
 await p.evaluate(()=>{PROF.coins=99999;PROF.gems=999;PROF.pass.xp=300*33+50;profSave();__v253.resetOvf();P21.pscroll=null;menuGo("pass");});await p.waitForTimeout(1200);
 let bad=[];const scan=async()=>{const hb=await p.evaluate(([W,H])=>__v261.hits("^(pt\\d|p2)").filter(q=>q.x<-0.5||q.y<-0.5||q.x+q.w>W+0.5||q.y+q.h>H+0.5),[w,h]);bad=bad.concat(hb);};
 await scan();for(const sc of [400,1200,2600,9999]){await p.evaluate(s=>{P21.pscroll=s;},sc);await p.waitForTimeout(250);await scan();}
 await p.screenshot({path:out+"/pass_end_"+w+".jpg",type:"jpeg",quality:80});
 await p.evaluate(()=>{P21.pscroll=null;});await p.waitForTimeout(500);await p.screenshot({path:out+"/pass_"+w+".jpg",type:"jpeg",quality:80});
 const cards=await p.evaluate(()=>{const H=__v261.hits("^pt\\d");const f=H.filter(q=>/f$/.test(q.id)),pp=H.filter(q=>/p$/.test(q.id));return {f:f.length,p:pp.length,fy:f[0]&&f[0].y+f[0].h,py:pp[0]&&pp[0].y};});
 ok(w+" pass shows two rows (GRATIS above PLUS), not overlapping",cards.f>3&&cards.p>3&&cards.fy<=cards.py,cards);
 await p.evaluate(()=>{V261.modal="plus";});await p.waitForTimeout(400);await scan();const mh=await p.evaluate(()=>__v261.hits("^p2m_"));
 await p.screenshot({path:out+"/plus_sheet_"+w+".jpg",type:"jpeg",quality:80});
 const inPanel=mh.filter(q=>q.id!=="p2m_bg"&&q.id!=="p2m_panel").every(q=>{const P=mh.find(z=>z.id==="p2m_panel");return q.x>=P.x&&q.y>=P.y&&q.x+q.w<=P.x+P.w+0.5&&q.y+q.h<=P.y+P.h+0.5;});
 ok(w+" PASE PLUS sheet: buy (4,99 €) + gems buttons inside the panel",inPanel&&mh.some(q=>q.id==="p2m_buy")&&mh.some(q=>q.id==="p2m_gems"),mh.map(q=>q.id));
 await p.evaluate(()=>{V261.modal=null;menuGo("title");P21.info=1;});await p.waitForTimeout(500);await p.screenshot({path:out+"/chest_info_"+w+".jpg",type:"jpeg",quality:80});
 const ov=await p.evaluate(()=>__v253.state());ok(w+" pass, PLUS sheet, chest odds: no text overflow",ov.ovf===0,ov.ovfL);
 ok(w+" every pass card/button hit area is on screen",bad.length===0,bad.slice(0,4));
 /* fix 1: gift toast never over the hero tabs */
 const gt=await p.evaluate(()=>{P21.info=0;PROF.v26.gift="pending";V26.giftToast=0;MENU.toasts.length=0;menuGo("heroes");const onHeroes=MENU.toasts.filter(q=>/Regalo/.test(q.txt)).length;menuGo("title");const onTitle=MENU.toasts.filter(q=>/Regalo/.test(q.txt)).length;
   MENU.toasts.length=0;V26.giftToast=0;menuGo("title");menuGo("heroes");const carried=MENU.toasts.filter(q=>/Regalo/.test(q.txt)).length;return {onHeroes,onTitle,carried};});
 ok(w+" welcome-gift toast: not on the hero screen (also not carried over from the menu), shown on the main menu",gt.onHeroes===0&&gt.onTitle===1&&gt.carried===0,gt);
 /* fix 2: ability buttons show coin AND gem price */
 const lb=await p.evaluate(async()=>{PROF.v26.lv.classic=10;menuGo("shop");SHOP.tab=V26_SHOPTAB;V26.heroShop="classic";const L=[],mb=mButton;mButton=function(id,x,y,w,h,label){if(/^v26_cb\d/.test(id))L.push(label);return mb.apply(this,arguments);};
   await new Promise(r=>setTimeout(r,400));mButton=mb;return [...new Set(L)];});
 ok(w+" TIENDA › HABILIDADES: each unowned ability button shows 🪙 and 💎 prices",lb.length>0&&lb.filter(s=>/🪙/.test(s)).every(s=>/💎/.test(s))&&lb.some(s=>/🪙600 · 💎40/.test(s)),lb);
 await p.waitForTimeout(300);await p.screenshot({path:out+"/shop_"+w+".jpg",type:"jpeg",quality:80});
 await p._ctx.close();}
/* ---------- 4. save migration from 26.0 ---------- */
{let c=await b.newContext({viewport:{width:915,height:412}});let p=await c.newPage();await p.goto(OLD+"/index.html",{waitUntil:"networkidle"});await p.waitForTimeout(1500);
 const old=await p.evaluate(()=>{PROF.coins=3579;PROF.gems=246;PROF.own["skin:classic:dorado"]=1;PROF.own["skin:trueno:cyber"]=1;PROF.eq.skin.classic="dorado";const P=v26P();P.lv.classic=7;P.lv.mr=3;P.tok.classic=123;P.tok.gompa=45;P.own.eric_flash=1;P.own.eric_eye=1;P.eq.classic={g:"eric_flash",s:"eric_eye"};P.gift="done";
   PROF.pass.xp=15000;PROF.pass.claimed={};for(let i=1;i<=50;i++)if(i!==7&&i!==33)PROF.pass.claimed[i]=1;profSave();return {ver:BZ_VER,prof:localStorage.getItem("bz_profile"),acc:localStorage.getItem("bz_account")};});await c.close();
 c=await b.newContext({viewport:{width:915,height:412}});p=await c.newPage();const e2=[];p.on("pageerror",e=>e2.push(e.message));
 await p.addInitScript(o=>{if(!sessionStorage.getItem("seeded")){localStorage.clear();localStorage.setItem("bz_profile",o.prof);if(o.acc)localStorage.setItem("bz_account",o.acc);sessionStorage.setItem("seeded","1");}},old);
 await p.goto(BASE+"/index.html",{waitUntil:"networkidle"});await p.waitForTimeout(1500);
 const m=await p.evaluate(o=>{const a=JSON.parse(o.prof);menuGo("pass");profSave();const bb=JSON.parse(localStorage.getItem("bz_profile"));const diff=[];for(const k of new Set([...Object.keys(a),...Object.keys(bb)]))if(JSON.stringify(a[k])!==JSON.stringify(bb[k]))diff.push(k);
   return {ver:BZ_VER,diff,coins:PROF.coins,gems:PROF.gems,own:JSON.stringify(PROF.own)===JSON.stringify(a.own),eq:JSON.stringify(PROF.eq)===JSON.stringify(a.eq),v26:JSON.stringify(PROF.v26)===JSON.stringify(a.v26),claimed:JSON.stringify(PROF.pass.claimed)===JSON.stringify(a.pass.claimed),
     xp:PROF.pass.xp,mig:PROF.v261.mig,legacy:v261Legacy(),tier:passTier(),lv:__v260.level("classic"),pieces:JSON.stringify(PROF.pieces)===JSON.stringify(a.pieces),miss:JSON.stringify(PROF.miss)===JSON.stringify(a.miss)};},old);
 ok("migration 26.0 → 26.1: coins 3579, gems 246, outfits, equipped, levels/fichas/abilities (v26), old pass claims, pieces kept",old.ver==="26.0"&&m.ver===CURV&&m.coins===3579&&m.gems===246&&m.own&&m.eq&&m.v26&&m.claimed&&m.pieces&&m.lv===7,m);
 ok("only v261 is added and the pass key moves to the new season (old XP 15000 recorded, 6000 carried = tier 20)",m.diff.every(k=>k==="v261"||k==="pass"||k==="miss"||(CURV!=="26.1"&&["v","worlds","pst","_migratedFrom10"].includes(k)))&&m.mig.oldXp===15000&&m.mig.carried===6000&&m.xp===6000&&m.tier===20,{diff:m.diff,mig:m.mig,xp:m.xp});
 ok("old pass tiers 7 and 33 (reached, never claimed) are offered as leftovers",JSON.stringify(m.legacy)==="[7,33]",m.legacy);
 await p.reload({waitUntil:"networkidle"});await p.waitForTimeout(1000);const m2=await p.evaluate(()=>({coins:PROF.coins,xp:PROF.pass.xp,mig:PROF.v261.mig.oldXp}));
 ok("migrated save survives a reload (no double migration)",m2.coins===3579&&m2.xp===6000&&m2.mig===15000&&!e2.length,{m2,e2});await c.close();}
/* ---------- 5. offline start through the service worker ---------- */
{const ctx=await b.newContext({viewport:{width:915,height:412},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on("pageerror",e=>errs.push("off pe:"+e.message));
 await p.goto(BASE+"/index.html?sw");const sw=await until(p,async(CURV)=>{if(!navigator.serviceWorker.controller)return false;const k=await caches.keys();if(!k.includes("blockz-"+CURV))return false;const c=await caches.open("blockz-"+CURV);
   for(const u of ["js/70_v261.js","assets/ui/chest_m.webp","assets/ui/chest_l_open.webp","assets/spr/skins/classic_f_supernova.webp","assets/spr/skins/pf_throw_f_galaxia.webp"])if(!(await c.match(u)))return false;return true;},CURV,90000);
 ok("SW active, cache blockz-"+CURV+" holds js/70_v261.js, the new chests and outfits",sw,await p.evaluate(()=>caches.keys()));
 await ctx.setOffline(true);await p.reload();const off=await until(p,(CURV)=>window.__v256&&__v256.state().phase==="gate"&&typeof BZ_VER!=="undefined"&&BZ_VER===CURV&&!!window.__v261,CURV,20000);
 ok("offline reload starts v"+CURV+" (gate shows, pass module loaded)",off);await ctx.close();}
ok("0 console / page errors",errs.length===0,errs.slice(0,6));
const f=R.filter(r=>!r.ok).length;console.log((f?"V261 FAIL ":"V261 PASS ")+(R.length-f)+"/"+R.length);process.exitCode=f?1:0;await b.close();})();
