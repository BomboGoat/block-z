/* node tests/card_rarity_audit.js <port> [outdir] — v23.2 (CVBZ-12) rarity audit:
   1) every card at a higher rarity is STRICTLY stronger (no stat worse, at least one better),
   2) the card text shows exactly the numbers that are applied (text == effect),
   3) no NaN / Infinity / overflow, also after stacking 60 random cards on every hero. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs");
const port=process.argv[2]||8897,out=process.argv[3]||"/tmp/cra";fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox"]});
 const pg=await b.newPage();const errs=[];pg.on("pageerror",e=>errs.push(e.message));
 await pg.goto(`http://127.0.0.1:${port}/index.html?t=${Date.now()}`,{waitUntil:"networkidle"});await pg.waitForTimeout(1500);
 const R=await pg.evaluate(()=>{
  const LOW={fireCooldown:1,cdMul:1,armorMul:1};const HEROES=["classic","trueno","mr","gompa","neizan","wajallo"];
  const rows=[],fails=[];
  function fresh(h){const p=createPlayer();applyHero(p,h);p.hp=p.maxHp*0.5;game.player=p;return p;}
  function snap(p){const o={};for(const k in p){const v=p[k];if(typeof v==="number")o[k]=v;}return o;}
  function heroFor(d){if(d.hero)return d.hero;for(const h of HEROES)if(upgAllowed(d,h))return h;return "classic";}
  function valid(d){const r=[];for(let ri=0;ri<6;ri++){if(d.fixedR!=null&&ri!==d.fixedR)continue;if(d.minR!=null&&ri<d.minR)continue;if(d.exclusive&&ri<4)continue;r.push(ri);}return r;}
  const EXP={dmgP:["damageMul","mul"],cdP:["fireCooldown","cd"],spdP:["speedMul","mul"],rngP:["rangeMul","mul"],xpP:["xpMul","mul"],hp:["maxHp","add"],heal:["hp","add"],regen:["regen","add"],crit:["critChance","add"],critMul:["critMul","add"],ls:["lifesteal","add"],luck:["luck","add"],shots:["extraShots","add"]};
  for(const d of UPGRADE_DEFS){
   const h=heroFor(d),rs=valid(d),per=[];
   for(const ri of rs){
    let p=fresh(h);const s0=snap(p);const card=buildUpgradeCard(d,ri);
    try{card.apply(p);}catch(e){fails.push(d.id+"@"+ri+" apply error "+e.message);continue;}
    const s1=snap(p),delta={};for(const k in s1){if(!isFinite(s1[k]))fails.push(d.id+"@"+ri+" NaN/Inf "+k);delta[k]=s1[k]-(s0[k]||0);}
    for(const k in s0)if(!(k in s1))delta[k]=-s0[k];
    /* text == effect: base apply without the rarity effects, then compare the difference with card.fx */
    const text=(card.desc+" "+(card.bonus||[]).join(" "));
    if(card.fx&&card.fx.length){
      C232.fxOff=1;let q=fresh(h);buildUpgradeCard(d,ri).apply(q);C232.fxOff=0;
      const agg={};for(const f of card.fx){if(f.core){if(Math.abs((p[f.core.f]||0)-f.v)>1e-9)fails.push(d.id+"@"+ri+" core "+f.core.f+" "+p[f.core.f]+"!="+f.v);
          if(text.indexOf(String(Math.round(f.v*100))+"%")<0)fails.push(d.id+"@"+ri+" core value not in text");continue;}
        const e=EXP[f.k];agg[e[0]]=agg[e[0]]||{t:e[1],v:e[1]==="add"?0:1};if(e[1]==="add")agg[e[0]].v+=f.v;else if(e[1]==="mul")agg[e[0]].v*=(1+f.v);else agg[e[0]].v*=(1-f.v);
        const fs=C232_FMT[f.k](f.v);if(text.indexOf(fs)<0&&!(f.k==="heal"&&text.indexOf(String(f.v))>=0))fails.push(d.id+"@"+ri+" text missing '"+fs+"' in '"+text+"'");}
      for(const k in agg){const a=agg[k];let got;
        if(a.t==="add")got=p[k]-q[k];else got=p[k]/q[k];
        const capped=(k==="critChance"&&p[k]>=0.9-1e-9)||(k==="lifesteal"&&p[k]>=0.5-1e-9)||(k==="speedMul"&&p[k]>=2.6-1e-9)||(k==="fireCooldown"&&p[k]<=0.08+1e-9)||(k==="hp"&&p.hp>=p.maxHp-1e-9);
        if(!capped&&Math.abs(got-a.v)>1e-6*Math.max(1,Math.abs(a.v)))fails.push(d.id+"@"+ri+" effect "+k+" got "+got+" expected "+a.v);}
    }
    per.push({ri,delta,desc:card.desc,bonus:card.bonus||[],name:card.name});
   }
   /* strictly stronger */
   let mono="fixed";
   if(per.length>1){mono="ok";
    for(let i=1;i<per.length;i++){const A=per[i-1].delta,B=per[i].delta;let better=0,worse=[];
      const keys=new Set(Object.keys(A).concat(Object.keys(B)));
      for(const k of keys){if(k==="x"||k==="y"||k==="hp"&&d.id!=="heal")continue;const a=A[k]||0,bb=B[k]||0,dir=LOW[k]?-1:1,df=(bb-a)*dir;if(df>1e-9)better++;else if(df<-1e-9)worse.push(k+" "+a.toFixed(3)+"→"+bb.toFixed(3));}
      if(!better||worse.length){mono="FAIL";fails.push(d.id+" "+RARITIES[per[i-1].ri].name+"→"+RARITIES[per[i].ri].name+(better?"":" not stronger")+(worse.length?" worse: "+worse.join(","):""));}}
   }
   rows.push({id:d.id,name:d.name,hero:d.hero||"",mono,tiers:per.map(x=>({r:RARITIES[x.ri].name,desc:x.desc,bonus:x.bonus}))});
  }
  /* stacking overflow */
  for(const h of HEROES){for(let run=0;run<5;run++){let p=fresh(h);for(let n=0;n<60;n++){const pool=UPGRADE_DEFS.filter(d=>upgAllowed(d,h)&&!(d.weapon&&h!=="classic"));const d=pool[(Math.random()*pool.length)|0];const rr=valid(d);if(!rr.length)continue;try{buildUpgradeCard(d,rr[(Math.random()*rr.length)|0]).apply(p);}catch(e){fails.push("stack "+h+" "+d.id+" "+e.message);}}
    for(const k in p){const v=p[k];if(typeof v==="number"&&(!isFinite(v)||Math.abs(v)>1e6))fails.push("stack "+h+" "+k+"="+v);}
    if(p.maxHp<=0||p.damageMul<=0||p.fireCooldown<0.05)fails.push("stack "+h+" bad maxHp/dmg/cd "+p.maxHp+"/"+p.damageMul+"/"+p.fireCooldown);}}
  return {rows,fails};
 });
 fs.writeFileSync(out+"/card_rarity.json",JSON.stringify(R.rows,null,1));
 const multi=R.rows.filter(r=>r.mono!=="fixed").length;
 console.log("cards",R.rows.length,"multi-rarity",multi,"monotonic ok",R.rows.filter(r=>r.mono==="ok").length);
 R.fails.slice(0,60).forEach(f=>console.log("FAIL",f));console.log("FAILS",R.fails.length,"pageErrors",errs.length,errs.slice(0,3));
 await b.close();process.exit(R.fails.length||errs.length?1:0);
})();
