/* node tests/shop245_test.js <port> — v24.5 shop: seeded daily/weekly rotation, unlock gating, no free gems from packs, billing hook grants only verified purchases once */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const port=process.argv[2]||8897;
(async()=>{const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox"]});
const ctx=await b.newContext({viewport:{width:844,height:390}});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
const go=async()=>{await p.goto(`http://127.0.0.1:${port}/index.html?t=${Date.now()}`,{waitUntil:"networkidle"});await p.waitForTimeout(1200);};
await go();let fails=[];const chk=(c,m)=>{if(!c)fails.push(m);};
const r1=await p.evaluate(()=>{titleSplash=0;const d=JSON.stringify(__shop5.daily()),w=JSON.stringify(__shop5.weekly());
  const a=JSON.stringify(__shop5.pick("bzd2027-1-5",4,SHOP5_DW)),a2=JSON.stringify(__shop5.pick("bzd2027-1-5",4,SHOP5_DW)),c=JSON.stringify(__shop5.pick("bzd2027-1-6",4,SHOP5_DW));
  const wjL=wjUnlocked(),poolL=gemSkins().length,inPoolL=__shop5.pick("x",99,{comun:1,rara:1,epica:1,mitica:1,legendaria:1}).some(q=>q.hero==="wajallo");
  return {d,w,a,a2,c,wjL,inPoolL,days:[1,2,3,4,5,6,7].map(i=>JSON.stringify(__shop5.pick("bzd2027-2-"+i,4,SHOP5_DW)))};});
chk(r1.a===r1.a2,"same seed differs");chk(r1.a!==r1.c,"next day identical");chk(!r1.wjL&&!r1.inPoolL,"wajallo skins offered while locked");
chk(new Set(r1.days).size>=6,"daily rotation barely changes");
await go();const r2=await p.evaluate(()=>({d:JSON.stringify(__shop5.daily()),w:JSON.stringify(__shop5.weekly())}));
chk(r2.d===r1.d&&r2.w===r1.w,"reload changed the rotation");
const r3=await p.evaluate(async()=>{const g0=PROF.gems;menuGo("shop");
  /* not in rotation -> no buy dialog */
  const all=gemSkins().filter(q=>q.hero!=="wajallo"&&!__shop5.where(q.hero,q.s.id)&&!PROF.own["skin:"+q.hero+":"+q.s.id]);let blocked=true;
  if(all.length){SHOP.buy=null;menuAction({id:"sh5_c0",data:{hero:all[0].hero,id:all[0].s.id}});blocked=!SHOP.buy;}
  const inRot=__shop5.daily()[0];SHOP.buy=null;menuAction({id:"sh5_d0",data:inRot});const dlg=!!SHOP.buy;SHOP.buy=null;
  for(const pk of __shop5.packs){SHOP5.gem=null;await __shop5.billing.purchase(pk.id);}const web=SHOP5.gem&&SHOP5.gem.st;SHOP5.gem=null;const g1=PROF.gems;
  __shop5.billing.provider={ready:()=>true,purchase:()=>Promise.resolve({ok:true,verified:false,token:"t1"})};const u=await __shop5.billing.purchase("gems_80");const g2=PROF.gems;
  __shop5.billing.provider={ready:()=>true,purchase:()=>Promise.resolve({ok:true,verified:true,token:"t2"})};const v=await __shop5.billing.purchase("gems_500");const g3=PROF.gems;const v2=await __shop5.billing.purchase("gems_500");const g4=PROF.gems;
  __shop5.billing.provider=null;SHOP5.gem=null;
  return {g0,g1,g2,g3,g4,web,u:u.ok,v:v.ok,v2:v2.ok,blocked,dlg};});
chk(r3.g1===r3.g0,"web pack tap granted gems");chk(r3.web==="web","no Google Play dialog");chk(r3.g2===r3.g0&&!r3.u,"unverified purchase granted");
chk(r3.g3===r3.g0+550&&r3.v,"verified purchase not granted");chk(r3.g4===r3.g3&&!r3.v2,"same token granted twice");
chk(r3.blocked,"skin outside rotation buyable");chk(r3.dlg,"rotation skin not buyable");
const r4=await p.evaluate(()=>{__wj.unlock();return __shop5.pick("x",99,{comun:1,rara:1,epica:1,mitica:1,legendaria:1}).some(q=>q.hero==="wajallo");});
chk(r4,"wajallo skins missing after unlock");chk(!errs.length,"page errors "+errs.join("|"));
console.log(JSON.stringify({r1:{d:r1.d,w:r1.w},r3,r4}));console.log(fails.length?"FAIL "+fails.join("; "):"PASS");await b.close();process.exit(fails.length?1:0);})();
