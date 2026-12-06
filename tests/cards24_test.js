/* node tests/cards24_test.js <port> — v24 new upgrade cards: every card exists with icon/name/text at every allowed
   rarity, is offered to the right heroes / worlds only, and does what its text says (direct functional checks). */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const port=process.argv[2]||8897;
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox"]});
 const pg=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];pg.on("pageerror",e=>errs.push(e.message));
 await pg.goto(`http://127.0.0.1:${port}/index.html?t=${Date.now()}`,{waitUntil:"networkidle"});await pg.waitForTimeout(1500);
 await pg.evaluate(()=>{__w4.unlockAll();__wj.unlock();window.startFireLoop=function(){};});
 for(let i=0;i<80;i++){if(await pg.evaluate(()=>__w4.ready()))break;await pg.waitForTimeout(250);}
 const R=await pg.evaluate(()=>{
  const res=[],F=(id,ok,info)=>res.push({id,ok:!!ok,info:info==null?"":String(info)});
  const HEROES=["classic","trueno","mr","gompa","neizan","wajallo"],ids=__c24.defs();
  const def=id=>UPGRADE_DEFS.find(d=>d.id===id);
  /* 1) static: icon, name, text at every rarity; pool rules */
  for(const id of ids){const d=def(id);let ok=!!(d&&d.icon&&d.name),bad=[];
    for(let ri=0;ri<6;ri++){if(d.fixedR!=null&&ri!==d.fixedR)continue;if(d.minR!=null&&ri<d.minR)continue;const c=buildUpgradeCard(d,ri);if(!c.desc||c.desc.length<8||/undefined|NaN/.test(c.desc+(c.bonus||[]).join("")))bad.push(ri);}
    WORLD.cur=1;const h1=HEROES.filter(h=>upgAllowed(d,h));WORLD.cur=4;const h4=HEROES.filter(h=>upgAllowed(d,h));WORLD.cur=1;
    const want4=d.hero?[d.hero]:HEROES,want1=d.w4only?[]:want4;
    const okPool=JSON.stringify(h1)===JSON.stringify(want1)&&JSON.stringify(h4)===JSON.stringify(want4);
    F(id+" static",ok&&!bad.length&&okPool,(bad.length?"bad rarities "+bad:"")+" w1:"+h1.join("/")+" w4:"+h4.join("/"));}
  /* 2) functional */
  function setup(hero,world){WORLD.sel=world;titleSplash=0;selectedHero=hero;startGame();const g=__game();g.countdown=0;g.state="playing";if(typeof W4B!=="undefined"){W4B.cine=null;}
    g.zombies.length=0;const p=g.player;p.invuln=0;p.hp=p.maxHp=200;p.evasion=0;return [g,p];}
  function card(p,id,ri){const d=def(id);ri=ri==null?(d.fixedR!=null?d.fixedR:(d.minR||0)):ri;buildUpgradeCard(d,ri).apply(p);}
  function zom(g,p,dx,dy,hp){const z=spawnZombie("normal",p.x+dx,p.y+dy,1,0);z.spawnT=0;if(hp){z.hp=z.maxHp=hp;}g.zombies.push(z);return z;}
  function hit(p,d){p.invuln=0;const h=p.hp;hurtPlayer(p,d);return h-p.hp;}
  let g,p,z,z2,a,b2;
  [g,p]=setup("classic",1);const base=hit(p,50);[g,p]=setup("classic",1);card(p,"c24_iron");F("c24_iron −12% damage",Math.abs(hit(p,50)-base*0.88)<0.01,base+"→"+(base*0.88));
  [g,p]=setup("classic",1);card(p,"c24_grace");z=zom(g,p,200,0,100);z.hp=15;hurtZombie(z,5,p.x,1);F("c24_grace ×2 below 20%",Math.abs(z.hp-5)<0.01,z.hp);
  [g,p]=setup("classic",1);card(p,"c24_streak");for(let i=0;i<5;i++){z=zom(g,p,200,i*3,10);z.hp=0;killZombie(z);}z=zom(g,p,220,0,500);a=z.hp;hurtZombie(z,10,p.x,1);F("c24_streak +15% after 5 kills",Math.abs((a-z.hp)-11.5)<0.01,a-z.hp);
  p.c24StreakT=0.01;c24Tick(0.05);F("c24_streak resets",!p.c24StreakN,p.c24StreakN);
  [g,p]=setup("classic",1);card(p,"c24_roundshield");startWave(g.wave+1);g.state="playing";F("c24_roundshield blocks at round start",hit(p,30)===0&&p.c24RsT>3,p.c24RsT);
  [g,p]=setup("classic",1);card(p,"c24_reflex");a=terrainSpeedMul(p.x,p.y);hit(p,10);b2=terrainSpeedMul(p.x,p.y);F("c24_reflex +35% speed after hit",Math.abs(b2/a-1.35)<0.01,(b2/a).toFixed(3));
  [g,p]=setup("classic",1);card(p,"c24_brave");p.hp=40;c24Tick(1);F("c24_brave regen 4/s under 35%",Math.abs(p.hp-44)<0.01,p.hp);p.hp=150;c24Tick(1);F("c24_brave off above 35%",p.hp===150,p.hp);
  [g,p]=setup("classic",1);card(p,"c24_overkill");z=zom(g,p,200,0,100);z2=zom(g,p,230,0,500);z.hp=0;killZombie(z);F("c24_overkill jumps to nearest",z2.hp<500,500-z2.hp);
  [g,p]=setup("classic",1);card(p,"c24_adren");a=terrainSpeedMul(p.x,p.y);z=zom(g,p,200,0,10);z.hp=0;killZombie(z);b2=terrainSpeedMul(p.x,p.y);F("c24_adren +15% speed on kill",Math.abs(b2/a-1.15)<0.01,(b2/a).toFixed(3));
  [g,p]=setup("classic",1);a=p.damageMul;card(p,"c24_train",0);F("c24_train dmg+hp",p.damageMul>a&&p.maxHp>200,p.damageMul.toFixed(2)+" "+p.maxHp);
  /* cloud cards (World 4) */
  [g,p]=setup("classic",4);F("world 4 running",WORLD.cur===4,WORLD.cur);
  a=terrainSpeedMul(p.x,p.y);p.w4slow=g.time+1;b2=terrainSpeedMul(p.x,p.y);card(p,"c24_cloudstep");const c3=terrainSpeedMul(p.x,p.y);F("c24_cloudstep ignores fog",Math.abs(b2/a-0.55)<0.01&&Math.abs(c3/a-1)<0.01,(b2/a).toFixed(2)+"→"+(c3/a).toFixed(2));
  [g,p]=setup("classic",4);card(p,"c24_rod");p.super=0;W4.fx.length=0;w4Strike(p.x,p.y,26,0.05,30);a=p.hp;w4FxTick(0.1);F("c24_rod no damage + super",p.hp===a&&p.super>0,p.hp+" super "+p.super.toFixed(1));
  [g,p]=setup("classic",4);card(p,"c24_halo");F("c24_halo blocks one hit",hit(p,30)===0,"");p.invuln=0;F("c24_halo then recharges (8 s)",hit(p,30)>0&&p.c24HaloT>7,p.c24HaloT);c24Tick(8.1);F("c24_halo ready again",p.c24HaloT<=0&&hit(p,30)===0,"");
  [g,p]=setup("classic",4);card(p,"c24_wings");F("c24_wings 12% evasion",p.evasion>=0.12,p.evasion);
  [g,p]=setup("classic",4);card(p,"c24_rune");w4HazInit();const A=W4.runes[0];p.x=A.x;p.y=A.y;for(let i=0;i<12;i++)w4HazTick(0.1);F("c24_rune charges 2×",A.cd>0&&A.cd<=12,"ch "+A.ch+" cd "+A.cd);
  [g,p]=setup("classic",4);card(p,"c24_rainbow");p.hp=100;const mr=Math.random;Math.random=()=>0.01;z=zom(g,p,200,0,10);z.hp=0;killZombie(z);Math.random=mr;F("c24_rainbow heals on kill",p.hp>100,p.hp);
  [g,p]=setup("classic",4);card(p,"c24_wrath");z=zom(g,p,120,0,5000);W4.fx.length=0;c24Tick(2.1);const st=W4.fx.find(o=>o.k==="strike");F("c24_wrath calls a safe strike",st&&st.safe,"");a=z.hp;a=p.hp;w4FxTick(0.6);F("c24_wrath hurts enemy not hero",z.hp<5000&&p.hp===a,z.hp);
  [g,p]=setup("classic",4);card(p,"c24_sacred");z=zom(g,p,60,0,5000);c24Tick(1.6);F("c24_sacred ring damages",z.hp<5000,5000-z.hp);
  /* Wajallo cards */
  const flags={wj_fast:"wjFastHands",wj_long:"wjLongArm",wj_wide:"wjWide",wj_heavy:"wjHeavyKick",wj_wave:"wjKickWave",wj_code:"wjFastNuke",wj_mega:"wjBigNuke"};
  for(const id in flags){[g,p]=setup("wajallo",1);card(p,id);F(id+" sets "+flags[id],!!p[flags[id]],"");}
  [g,p]=setup("wajallo",1);a=heroRange(p);card(p,"wj_long");F("wj_long +25% reach",Math.abs(heroRange(p)/a-1.25)<0.01,(heroRange(p)/a).toFixed(2));
  [g,p]=setup("wajallo",1);a=superCost(p);card(p,"wj_code");F("wj_code nuke 20% cheaper",superCost(p)<a*0.82,(superCost(p)/a).toFixed(2));
  [g,p]=setup("wajallo",1);card(p,"wj_breath",1);a=p.wjComboHealV;[g,p]=setup("wajallo",1);card(p,"wj_breath",4);F("wj_breath heal value scales with rarity",a>=0.04&&p.wjComboHealV>a,a+"→"+p.wjComboHealV);
  [g,p]=setup("wajallo",1);card(p,"hc_wajallo_e");z=zom(g,p,60,0,5000);c24Tick(1.6);for(let i=0;i<12;i++)c24Tick(0.05);F("hc_wajallo_e punches",z.hp<5000,5000-z.hp);
  [g,p]=setup("wajallo",1);card(p,"hc_wajallo_m");z=zom(g,p,50,0,5000);a=z.x;c24Tick(2.1);F("hc_wajallo_m spin kick",z.hp<5000,5000-z.hp);
  [g,p]=setup("wajallo",1);card(p,"hc_wajallo_l");z=zom(g,p,120,0,5000);zom(g,p,125,8,5000);c24Tick(2.6);for(let i=0;i<14;i++)c24Tick(0.1);F("hc_wajallo_l air strike",z.hp<5000,5000-z.hp);
  return res;
 });
 const fail=R.filter(r=>!r.ok);for(const r of R)console.log((r.ok?"PASS ":"FAIL ")+r.id+(r.info?"  ("+r.info+")":""));
 console.log(`cards24: ${R.length-fail.length}/${R.length} pass, errors: ${JSON.stringify(errs.slice(0,5))}`);
 await b.close();process.exit(fail.length||errs.length?1:0);
})();
