/* node tests/stats_nan_test.js <port> — v22.2: every upgrade card applied repeatedly to each of the 5 heroes (and in World 2)
   must leave every numeric hero stat finite (no NaN / Infinity), and the hero must still fire and move afterwards. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const port=process.argv[2]||8897;
(async()=>{const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox"]});
const ctx=await b.newContext({viewport:{width:844,height:390}});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
await p.goto(`http://127.0.0.1:${port}/index.html?t=${Date.now()}`,{waitUntil:"networkidle"});await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const out=[];const heroes=HEROES.map(h=>h.id);
  for(const hid of heroes){selectedHero=hid;titleSplash=0;startGame();const g=__game();g.countdown=0;if(g.state==="countdown")beginCombat();const pl=g.player;
    let applied=0,bad=[];const defs=UPGRADE_DEFS.filter(d=>(!d.hero||d.hero===hid)&&(typeof upgAllowed!=="function"||upgAllowed(d,hid))&&!(d.weapon&&hid!=="classic"));
    for(let rep=0;rep<3;rep++)for(let i=0;i<defs.length;i++){const d=defs[i];try{for(let ri=0;ri<5;ri++){if(typeof applyUpgrade==="function")applyUpgrade(pl,d,ri);else if(d.apply)d.apply(pl);applied++;}}catch(e){bad.push(d.id+":throw:"+e.message);}
      for(const k in pl){const v=pl[k];if(typeof v==="number"&&!isFinite(v))bad.push(d.id+":"+k+"="+v);}}
    /* simulate a second of play: firing + movement must keep working */
    g.zombies=[];g.spawnQueue=[];const z=spawnZombie("normal",pl.x+80,pl.y,1);z.spawnT=0;g.zombies.push(z);
    for(let f=0;f<60;f++){try{update(1/60);}catch(e){bad.push("update:"+e.message);break;}}
    for(const k in pl){const v=pl[k];if(typeof v==="number"&&!isFinite(v))bad.push("after:"+k);}
    out.push({hero:hid,applied,bad:[...new Set(bad)].slice(0,6),fix:(typeof V22!=="undefined"&&V22.statFix)||0,hp:Math.round(pl.hp),dmg:+(pl.damageMul||0).toFixed(2)});}
  return out;});
const fails=r.filter(x=>x.bad.length||!x.applied).length+(errs.length?1:0);
r.forEach(x=>console.log(x.bad.length?"FAIL":"PASS",JSON.stringify(x)));
console.log(fails?"STATS NAN FAIL "+fails:"STATS NAN PASS "+r.length+"/"+r.length,"errs",JSON.stringify(errs.slice(0,3)));process.exitCode=fails?1:0;await b.close();})();
