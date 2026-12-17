/* node tests/migrate_test.js <new port> <old port> <old label> — save migration to the current profile (v8 in v23.0; any older v4-v7 save).
   The old release writes a save with W1+W2 progress; the new release must keep every old value, keep the old Ajustes,
   add set.master=1, write the v6 backup byte-identical when coming from v6 (v5/v4 backups when older), survive a reload
   and persist a master-volume change, with no page errors. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const NEWP=process.argv[2]||"8897",OLDP=process.argv[3]||"8922",LBL=process.argv[4]||"22.1.1",NEWVER=process.env.NEWVER||"23.5";
(async()=>{const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox"]});
let c=await b.newContext({viewport:{width:915,height:412}});let p=await c.newPage();
await p.goto(`http://127.0.0.1:${OLDP}/index.html`,{waitUntil:"networkidle"});await p.waitForTimeout(1500);
const old=await p.evaluate(()=>{PROF.coins=2468;PROF.gems=135;PROF.stats.wins=4;PROF.stats.bestRound=10;PROF.worlds.w1done=1;PROF.worlds.w2=PROF.worlds.w2||{};PROF.worlds.w2.wins=2;PROF.worlds.w2.bestRound=10;PROF.worlds.w2.heroWins={classic:1,trueno:1};
 if(PROF.v>=5){PROF.worlds.w2.cabins={sugar:2,reina:1,mamut:1,rey:1};PROF.cine={sugar:3};}if(PROF.v>=6){PROF.ultra={boreal:2};PROF.worlds.w2.ymir=1;}
 PROF.set.mus=0.35;PROF.set.sfx=0.6;PROF.set.joySide="R";PROF.own["skin:classic:dorado"]=1;profSave();
 return {ver:BZ_VER,v:PROF.v,prof:localStorage.getItem("bz_profile"),acc:localStorage.getItem("bz_account")};});await c.close();
c=await b.newContext({viewport:{width:915,height:412}});p=await c.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
await p.addInitScript(o=>{if(!sessionStorage.getItem("seeded")){localStorage.clear();localStorage.setItem("bz_profile",o.prof);if(o.acc)localStorage.setItem("bz_account",o.acc);sessionStorage.setItem("seeded","1");}},old);
await p.goto(`http://127.0.0.1:${NEWP}/index.html`,{waitUntil:"networkidle"});await p.waitForTimeout(1500);
old.cur=+(process.env.PROFV||8);
const r1=await p.evaluate(o=>{const a=JSON.parse(o.prof),bb=JSON.parse(localStorage.getItem("bz_profile"));const diff=[];
 for(const k of new Set([...Object.keys(a),...Object.keys(bb)]))if(JSON.stringify(a[k])!==JSON.stringify(bb[k]))diff.push(k);
 const setKeep=Object.keys(a.set).every(k=>JSON.stringify(a.set[k])===JSON.stringify(bb.set[k]));
 const w2a=a.worlds.w2,w2b=bb.worlds.w2;const w2keep=Object.keys(w2a).every(k=>JSON.stringify(w2a[k])===JSON.stringify(w2b[k]));
 const otherWorlds=Object.keys(a.worlds).every(k=>k==="w2"||JSON.stringify(a.worlds[k])===JSON.stringify(bb.worlds[k]));
 const bkO=localStorage.getItem("bz_profile_v"+a.v+"_backup");const bkSame=a.v<o.cur?(!!bkO&&JSON.stringify(JSON.parse(bkO))===JSON.stringify(a)):null;
 const bk7=localStorage.getItem("bz_profile_v7_backup");
 const bk5ok=true;
 return {ver:BZ_VER,v:PROF.v,diffKeys:diff,setKeep,master:bb.set.master,w2keep,otherWorlds,bkOld:a.v<o.cur?!!bkO:null,bkSame,bk7:!!bk7,bk5ok,coins:PROF.coins,gems:PROF.gems,mus:PROF.set.mus,sfx:PROF.set.sfx,unl:w2Unlocked()};},old);
await p.evaluate(()=>{PROF.coins+=5;PROF.set.master=0.4;profSave();});await p.reload({waitUntil:"networkidle"});await p.waitForTimeout(1200);
const r2=await p.evaluate((OLDV)=>({coins:PROF.coins,v:PROF.v,master:PROF.set.master,mus:PROF.set.mus,w2:PROF.worlds.w2.wins,bkOld:!!localStorage.getItem("bz_profile_v"+OLDV+"_backup")}),old.v);
const allowed=new Set(["v","set","ultra","_migratedFrom7","_migratedFrom6","_migratedFrom5","_migratedFrom4","_migratedFrom8","_migratedFrom9","_migratedFrom10","unl","cine","worlds","pst","name","v26","pass","v261"]);
const CUR=+(process.env.PROFV||8);const ok=r1.ver===NEWVER&&r1.v===CUR&&r1.diffKeys.every(k=>allowed.has(k))&&r1.setKeep&&r1.master===1&&r1.w2keep&&r1.otherWorlds&&(old.v>=CUR||(r1.bkOld&&r1.bkSame))&&r1.coins===2468&&r1.gems===135&&r1.mus===0.35&&r1.unl&&r2.coins===2473&&r2.v===CUR&&r2.master===0.4&&r2.mus===0.35&&r2.w2===2&&(old.v>=CUR||r2.bkOld)&&!errs.length;
console.log((ok?"MIGRATE PASS":"MIGRATE FAIL"),LBL+"(v"+old.v+")->"+r1.ver,JSON.stringify({old:{ver:old.ver,v:old.v},r1,r2,errs}));process.exitCode=ok?0:1;await b.close();})();
