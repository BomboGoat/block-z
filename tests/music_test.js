/* node tests/music_test.js <port> — v23.1 music routing: world themes, per-boss themes, crossfade, memory cap. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const port=process.argv[2]||8897;
(async()=>{const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});let fails=0;const say=(ok,m)=>{if(!ok)fails++;console.log((ok?"ok   ":"FAIL ")+m);};
for(const W of [1,2,3]){
 const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto(`http://127.0.0.1:${port}/index.html?t=${Date.now()}`,{waitUntil:"networkidle"});await p.waitForTimeout(1200);
 await p.mouse.click(400,200);await p.waitForTimeout(300);
 await p.evaluate((W)=>{titleSplash=0;audio.mutedMus=false;ensureAudio();PROF.worlds.w1done=1;PROF.worlds.w2.wins=1;PROF.worlds.w2done=1;PROF.cine=PROF.cine||{};PROF.cine.w3kid=1;profSave();if(W===2)__w2.load();if(W===3)__w3.load();},W);
 for(let i=0;i<80;i++){const ok=await p.evaluate(W=>W===1||(W===2?__w2.state().img&&__w2z.ready():__w3.state().ready),W);if(ok)break;await p.waitForTimeout(250);}
 await p.evaluate((W)=>{if(W===2)__w2.select(2);if(W===3){menuGo("levels");menuAction({id:"l3"});}selectedHero="classic";startGame();if(W===3&&window.__w3b)__w3b.skip();const g=__game();g.zombies=[];g.spawnQueue=[];},W);
 await p.waitForTimeout(500);await p.evaluate(()=>startMusic("play"));await p.waitForTimeout(3000);
 let s=await p.evaluate(()=>__v231m.state());const bed="w"+W+"bed";
 say(s.mode===bed&&s.tr[bed].playing&&s.tr[bed].g>0.5,`W${W} in-run theme ${bed}: mode=${s.mode} playing=${s.tr[bed].playing} gain=${s.tr[bed].g}`);
 const bosses=W===2?[["sugar","CAB_BOSS.sugar.mus",3],["reina","CAB_BOSS.reina.mus",6],["mamut","CAB_BOSS.mamut.mus",8]]:W===3?[["cerbero","W3_BOSS.cerbero.mus",3],["carcelera","W3_BOSS.carcelera.mus",6],["behemot","W3_BOSS.behemot.mus",8],["yoshi","'final'",10]]:[];
 if(W>1){/* predictive decode: round before the first boss */
   await p.evaluate(()=>{__game().wave=1;});await p.waitForTimeout(2600);s=await p.evaluate(()=>__v231m.state());
   const nb="b_"+bosses[0][0];say(s.next===nb&&s.tr[nb].buf,`W${W} next boss ${nb} decoded one round early: next=${s.next} buf=${s.tr[nb].buf}`);}
 for(const [bn,expr,rd] of bosses){
   await p.evaluate((rd)=>{__game().wave=rd-2;},rd);await p.waitForTimeout(2200); /* round before the boss: its theme is decoded ahead */
   await p.evaluate((rd)=>{__game().wave=rd-1;},rd);
   const mode=await p.evaluate((expr)=>{const m=eval(expr);startMusic(m);return audio.musicMode;},expr);await p.waitForTimeout(2200);
   s=await p.evaluate(()=>__v231m.state());const k="b_"+bn;
   const others=Object.keys(s.tr).filter(q=>q!==k&&s.tr[q].playing);
   const dec=Object.keys(s.tr).filter(q=>s.tr[q].buf).length;
   say(mode===k&&s.tr[k].playing&&s.tr[k].g>0.5&&others.length===0&&dec<=2,`W${W} boss ${bn}: mode=${mode} playing=${s.tr[k].playing} gain=${s.tr[k].g} others=[${others}] decoded=${dec}`);
   const back=await p.evaluate(async()=>{startMusic("play");await new Promise(r=>setTimeout(r,2500));const s=__v231m.state();return s.mode+" "+s.tr[s.mode].playing;});say(back===bed+" true",`W${W} back to ${bed} after ${bn}: ${back}`);}
 if(W===1){const m=await p.evaluate(()=>{startMusic("colo");return audio.musicMode;});await p.waitForTimeout(1200);s=await p.evaluate(()=>__v231m.state());
   say(m==="colo"&&!Object.keys(s.tr).some(q=>s.tr[q].playing),`W1 Colossus keeps its own theme (colo), new beds silent`);}
 if(W===2){const m=await p.evaluate(()=>{startMusic("final");return audio.musicMode;});say(m==="final",`W2 Ymir keeps "final" (The Final Battle)`);}
 say(errs.length===0,`W${W} no page errors ${errs.join("|")}`);
}
console.log(fails?`MUSIC FAIL ${fails}`:"MUSIC PASS");await b.close();process.exit(fails?1:0);})();
