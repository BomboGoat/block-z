/* node tests/chesttap_test.js <port> [outdir] — v24.5 regression: the epic chest must NOT open after one tap
   (no timer auto-burst, no pointer/touch double count, a held finger counts once); it opens only after all
   N taps (poco 2 / epico 3 / asombroso 4) made with real touch input on the canvas. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs");const port=process.argv[2]||8897,out=process.argv[3]||"/tmp/chesttap";fs.mkdirSync(out,{recursive:true});
const NEED={poco:2,epico:3,asombroso:4};
(async()=>{const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});
let fails=0;const res=[];
for(const R of Object.keys(NEED)){
 const ctx=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();
 const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto(`http://127.0.0.1:${port}/index.html?t=${Date.now()}`,{waitUntil:"networkidle"});await p.waitForTimeout(1500);
 await p.evaluate(()=>{titleSplash=0;if(typeof menuGo==="function")menuGo("title");});await p.waitForTimeout(400);
 await p.evaluate(R=>{chestOpenStart(R);},R);await p.waitForTimeout(900);
 const st=()=>p.evaluate(()=>__cx2.state());const tap=()=>p.touchscreen.tap(422,200);
 const r={R,need:NEED[R]};
 await tap();await p.waitForTimeout(3000);
 const s1=await st();r.after1=s1;
 if(s1.ph!=="charge"||s1.taps!==1){fails++;r.fail="1 tap + 3 s wait: "+s1.ph+" taps "+s1.taps;}
 /* held finger: press and hold 1.2 s = exactly one more tap */
 await p.mouse.move(422,200);await p.mouse.down();await p.waitForTimeout(1200);await p.mouse.up();await p.waitForTimeout(150);
 const sH=await st();r.hold=sH.taps;if(sH.taps!==2){fails++;r.fail=(r.fail||"")+" hold counted "+(sH.taps-1);}
 if(NEED[R]>2&&sH.ph!=="charge"){fails++;r.fail=(r.fail||"")+" opened after 2 taps";}
 const used=sH.taps;
 for(let i=used;i<NEED[R];i++){const sb=await st();if(sb.ph!=="charge"){fails++;r.fail="opened early at tap "+i;break;}await tap();await p.waitForTimeout(260);}
 await p.waitForTimeout(600);const s2=await st();r.final=s2;
 if(s2.ph!=="open"){fails++;r.fail=(r.fail||"")+" did not open after N taps";}
 if(errs.length){fails++;r.errs=errs;}
 const d=await p.evaluate(()=>document.getElementById("gameCanvas").toDataURL("image/jpeg",0.85));fs.writeFileSync(out+"/"+R+".jpg",Buffer.from(d.split(",")[1],"base64"));
 res.push(r);await ctx.close();}
console.log(JSON.stringify(res));console.log(fails?"FAIL "+fails:"PASS");await b.close();process.exit(fails?1:0);})();
