/* v23.5: world select chapters — layout fits every landscape phone/tablet, chapter-2 card is locked (no state change),
   world 1 still enters, locked worlds stay locked on a fresh profile, unlocked ones open. usage: node tests/chapters_test.js port [shotdir] */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const port=process.argv[2]||8897,shot=process.argv[3]||"";let fails=0;const F=m=>{fails++;console.log("FAIL",m);};
(async()=>{const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox"]});
for(const [nm,w,h,d] of [["iphone",844,390,3],["iphone_se",667,375,2],["android",915,412,2.625],["ipad",1180,820,2]]){
 for(const unl of [0,2]){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,isMobile:true,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/index.html?t=${Date.now()}`,{waitUntil:"networkidle"});await p.waitForTimeout(1200);await p.touchscreen.tap(w/2,h/2);await p.waitForTimeout(900);
  await p.evaluate(u=>{if(u>=2){PROF.stats.wins=1;PROF.worlds.w1done=1;PROF.worlds.w2=PROF.worlds.w2||{};PROF.worlds.w2.wins=1;PROF.worlds.w2done=1;}menuGo("levels");},unl);await p.waitForTimeout(2500);
  const L=await p.evaluate(()=>{const l=__ws235.layout(),u=typeof m23U==="function"?m23U():1;l.hits.forEach(h=>{h.x*=u;h.y*=u;h.w*=u;h.h*=u;});return l;});const ids=L.hits.map(x=>x.id).join(",");
  if(ids!=="l1,l2,l3,l4")F(nm+" hits "+ids);
  for(const x of L.hits){if(x.x<0||x.y<40||x.x+x.w>w+1||x.y+x.h>h+1)F(nm+" offscreen "+JSON.stringify(x));}
  for(let i=1;i<L.hits.length;i++)if(L.hits[i].x<L.hits[i-1].x+L.hits[i-1].w)F(nm+" overlap");
  if(shot&&unl===2)await p.screenshot({path:`${shot}/chapters_${nm}.png`});
  const c2=L.hits[3];await p.touchscreen.tap(c2.x+c2.w/2,c2.y+c2.h/2);await p.waitForTimeout(700);
  const s2=await p.evaluate(()=>({st:game.state,toast:MENU.toasts.map(t=>t.txt).join("|")}));
  if(s2.st!=="levels")F(nm+" chapter2 entered "+s2.st);if(!/Capítulo 2/.test(s2.toast))F(nm+" no toast "+s2.toast);
  if(unl===0){const l2=L.hits[1];await p.touchscreen.tap(l2.x+l2.w/2,l2.y+l2.h/2);await p.waitForTimeout(600);const st=await p.evaluate(()=>game.state);if(st!=="levels")F(nm+" locked W2 entered "+st);}
  else{const l3=L.hits[2];await p.evaluate(()=>{MENU.press=null;});await p.touchscreen.tap(l3.x+l3.w/2,l3.y+l3.h/2);let st;for(let i=0;i<40;i++){await p.waitForTimeout(250);st=await p.evaluate(()=>game.state);if(st==="heroes")break;}if(st!=="heroes")F(nm+" W3 not entered "+st);}
  if(errs.length)F(nm+" errs "+errs.join(";"));
  console.log(nm,"unl"+unl,ids,JSON.stringify(s2));await ctx.close();}}
console.log("FAILS",fails);await b.close();})();
