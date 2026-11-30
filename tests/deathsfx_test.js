/* node tests/deathsfx_test.js <port> — v23.4 death voices: every enemy family in W1/W2/W3 gets its own clip set,
   every boss its own scream, horde caps hold (<=6 voices, <=2 per family), hurt grunts stay rare,
   the player's own death sound is untouched, and nothing throws. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const port=process.argv[2]||8897;
(async()=>{const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});let fails=0;const say=(ok,m)=>{if(!ok)fails++;console.log((ok?"ok   ":"FAIL ")+m);};
const EXP={1:{normal:"z_comun",fast:"z_rapido",crawler:"z_reptador",tank:"z_grande",armored:"z_grande",spitter:"z_escupidor",exploder:"z_explosivo",screamer:"z_griton",jumper:"z_rapido",splitter:"z_comun"},
 2:{normal:"hielo_congelado",fast:"hielo_patinador",tank:"hielo_bruto",spitter:"hielo_lanzaesquirlas",exploder:"hielo_bomba"},
 3:{normal:"inf_condenado",fast:"inf_can",tank:"inf_golem",spitter:"inf_diablillo",exploder:"inf_escarabajo",jumper:"inf_espectro"}};
for(const W of [1,2,3]){
 const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto(`http://127.0.0.1:${port}/index.html?t=${Date.now()}`,{waitUntil:"networkidle"});await p.waitForTimeout(1200);
 await p.mouse.click(400,200);await p.waitForTimeout(300);
 await p.evaluate((W)=>{titleSplash=0;ensureAudio();PROF.worlds.w1done=1;PROF.worlds.w2.wins=1;PROF.worlds.w2done=1;PROF.cine=PROF.cine||{};PROF.cine.w3kid=1;profSave();if(W===2)__w2.load();if(W===3)__w3.load();},W);
 for(let i=0;i<80;i++){const ok=await p.evaluate(W=>W===1||(W===2?__w2.state().img&&__w2z.ready():__w3.state().ready),W);if(ok)break;await p.waitForTimeout(250);}
 await p.evaluate((W)=>{if(W===2)__w2.select(2);if(W===3){menuGo("levels");menuAction({id:"l3"});}selectedHero="classic";startGame();if(W===3&&window.__w3b)__w3b.skip();const g=__game();g.zombies=[];g.spawnQueue=[];g.countdown=0;if(g.state==="countdown")beginCombat();g.state="playing";g.player.hp=g.player.maxHp=1e9;},W);
 for(let i=0;i<60;i++){if(await p.evaluate(()=>__dsfx.stats().ready))break;await p.waitForTimeout(200);}
 say(await p.evaluate(()=>__dsfx.stats().ready),`W${W}: death atlases decoded`);
 const got={};
 for(const [ty,cat] of Object.entries(EXP[W])){
   const r=await p.evaluate((ty)=>{const g=__game(),P=g.player;__dsfx.reset();const z=spawnZombie(ty,P.x+120,P.y,5,0);if(typeof w2zDress==="function")w2zDress(z);if(typeof w3zDress==="function")w3zDress(z);g.zombies.push(z);const c=__dsfx.cat(z);z.hp=0;killZombie(z);return {c,st:__dsfx.stats()};},ty);
   got[ty]=r.c;say(r.c===cat&&r.st.by[cat]===1,`W${W} ${ty} -> ${r.c} (played ${JSON.stringify(r.st.by)})`);
   await p.waitForTimeout(Object.values(got).filter(c=>c===cat).length>0&&ty!==Object.keys(EXP[W]).pop()?1700:160);
 }
 if(W===1){const r=await p.evaluate(()=>{const g=__game(),P=g.player;__dsfx.reset();const z=spawnZombie("crawler",P.x+100,P.y,7,0);z.demodog=1;g.zombies.push(z);z.hp=0;killZombie(z);return __dsfx.stats().by;});say(r.perro_demonio===1,"W1 Gorgon demodog -> perro_demonio "+JSON.stringify(r));}
 /* variants rotate: 8 kills of one family never repeat the same clip twice in a row */
 const rep=await p.evaluate(async()=>{const seq=[];const sl=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8;i++){const g=__game(),P=g.player;const z=spawnZombie("normal",P.x+90,P.y,5,0);if(typeof w2zDress==="function")w2zDress(z);if(typeof w3zDress==="function")w3zDress(z);g.zombies.push(z);z.hp=0;killZombie(z);seq.push(DSFX.lastV[__dsfx.cat(z)]);await sl(130);}return seq;});
 let rp=0;for(let i=1;i<rep.length;i++)if(rep[i]===rep[i-1])rp++;say(rp===0&&new Set(rep).size>=3,`W${W} variant rotation ${rep.join(",")}`);
 /* horde: 40 kills in one frame */
 const h=await p.evaluate(()=>{const g=__game(),P=g.player;__dsfx.reset();const T=["normal","fast","tank","spitter","exploder","jumper","crawler","armored"];const zs=[];for(let i=0;i<40;i++){const z=spawnZombie(T[i%T.length],P.x+Math.cos(i)*200,P.y+Math.sin(i)*120,6,0);if(typeof w2zDress==="function")w2zDress(z);if(typeof w3zDress==="function")w3zDress(z);g.zombies.push(z);zs.push(z);}for(const z of zs){z.hp=0;killZombie(z);}const s=__dsfx.stats();return s;});
 say(h.maxAct<=6&&h.act<=8&&h.plays>=3,`W${W} horde 40 kills/frame: played ${h.plays}, cooldown-skipped ${h.cd}, cap-skipped ${h.cap}, max simultaneous ${h.maxAct}`);
 /* hurt grunts: 60 small hits on 6 zombies in 3 s stay rare */
 const hu=await p.evaluate(async()=>{const g=__game(),P=g.player;g.zombies=[];__dsfx.reset();const zs=[];for(let i=0;i<6;i++){const z=spawnZombie("tank",P.x+150+i*20,P.y,6,0);z.hp=z.maxHp=1e6;g.zombies.push(z);zs.push(z);}const sl=ms=>new Promise(r=>setTimeout(r,ms));for(let k=0;k<60;k++){hurtZombie(zs[k%6],5,P.x);await sl(50);}return __dsfx.stats();});
 say(hu.hurt>=1&&hu.hurt<=12,`W${W} hurt grunts: ${hu.hurt} for 60 hits`);
 /* player death still uses the original sound */
 const pd=await p.evaluate(()=>{__game().state="playing";const t0=(audio.lastPlay&&audio.lastPlay.death)||-1;sfx("death");return (audio.lastPlay&&audio.lastPlay.death)>t0;});
 say(pd,`W${W} player death sound untouched`);
 say(errs.length===0,`W${W} page errors: ${errs.length} ${errs.slice(0,2).join(" | ")}`);
 if(W===3){
   const bs=await p.evaluate(()=>{const keys=Object.keys(__dsfx.tab().boss);__dsfx.reset();const out=[];for(const k of keys){out.push([k,__dsfx.play(k,1)]);}return {out,st:__dsfx.stats()};});
   say(bs.out.every(x=>x[1]===1)&&bs.out.length===14,`all 14 boss screams play: ${bs.out.map(x=>x[0].slice(2)).join(", ")}`);
   const mp=await p.evaluate(()=>{const C=__dsfx.cat;WORLD.cur=1;const r={colossus:C({isBoss:1,isColossus:1}),icaro:C({isBoss:1,isHome:1}),gorgon:C({isBoss:1,isGorgon:1}),vorgath:C({isBoss:1,isThanos:1}),final1:C({isBoss:1})};WORLD.cur=2;Object.assign(r,{sugar:C({isBoss:1,cab:"sugar"}),reina:C({isBoss:1,cab:"reina"}),mamut:C({isBoss:1,cab:"mamut"}),ymir:C({isBoss:1,cab:"ymir"}),final2:C({isBoss:1})});WORLD.cur=3;Object.assign(r,{cerbero:C({isBoss:1,w3b:"cerbero"}),carcelera:C({isBoss:1,w3b:"carcelera"}),behemot:C({isBoss:1,w3b:"behemot"}),yoshi:C({isBoss:1,w3b:"yoshi"})});return r;});
   const want={colossus:"b_colossus",icaro:"b_icaro",gorgon:"b_gorgon",vorgath:"b_vorgath",final1:"b_jefe_final",sugar:"b_sugar",reina:"b_reina",mamut:"b_mamut",ymir:"b_ymir",final2:"b_rey",cerbero:"b_cerbero",carcelera:"b_carcelera",behemot:"b_behemot",yoshi:"b_yoshi"};
   let okm=true;for(const k in want)if(mp[k]!==want[k])okm=false;say(okm,"boss mapping "+JSON.stringify(mp));
 }
 await p.close();
}
console.log(fails?`FAILS ${fails}`:"FAILS 0");await b.close();process.exit(fails?1:0);})();
