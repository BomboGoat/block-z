/* node tests/walk_test.js <port> [worlds=1,2,3] — v23.1 walkability sweep.
   Uses the game's own moveWithSlide on a test entity. For every bridge it drives parallel lanes across the deck from one end
   to the other; for every W3 gap (between the temple spikes, the forge furnaces, the bone piles…) it drives a path through it.
   Radii: hero 10.7 (must pass every bridge on >=3 lanes and every gap), W3 enemy terrain cap 12, giant skin 13.9 and grown
   Gompa 17.7 as the player (feet footprint). On every step the entity's centre must be on walkable floor (typemap 0, never lava
   or water) — no walking on lava. Fails on any blocked bridge/gap for the hero or any centre on lava. */
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs=require("fs"),path=require("path");const MASK64=fs.readFileSync(path.join(__dirname,"w3_floor_mask.png")).toString("base64");
const port=process.argv[2]||8897,WORLDS=(process.argv[3]||"1,2,3").split(",").map(Number);
const W3_BRIDGES=[["NW bridge",[340,207],[447,246]],["NE bridge",[663,247],[771,209]],["W bridge",[320,390],[442,335]],["E bridge",[690,338],[805,384]],
 ["S bridge (Puente de Ceniza)",[553,372],[553,465]],["Forja-Obsidiana bridge",[228,215],[228,345]],["Osario-Agujas bridge",[881,218],[881,358]]];
/* W1/W2 bridges: centrelines read from the painted decks (map.bridges are axis-aligned boxes, not crossing directions) */
const W12_BRIDGES={1:[["Puente de piedra",[555,455],[555,535]],["Puente oeste",[335,285],[352,378]],["Puente sureste",[650,455],[730,400]]],2:[["Puente helado",[575,448],[575,586]]]};
const W3_GAPS=[["temple: left spikes gap",[438,321],[497,289]],["temple: right spikes gap (behind the crystal bodies)",[612,300],[668,285]],["temple: west of left spikes",[433,250],[433,330]],
 ["temple: east of right spikes",[672,250],[672,330]],["temple: front walkway W-E",[440,262],[665,262]],["temple: between spikes and centre circle L",[500,270],[500,345]],
 ["temple: between spikes and centre circle R",[605,270],[605,345]],["temple: south spike sides",[515,352],[590,352]],
 ["forja: between furnaces",[242,175],[242,215]],["osario: between bone piles",[840,150],[880,200]],["agujas: around spires",[800,440],[900,440]],
 ["obsidiana: between clusters",[230,400],[230,470]],["ceniza: between south spikes",[470,520],[640,520]],
 ["S bridge mouth -> west walkway (round the front crystal)",[553,382],[512,348]],["S bridge mouth -> east walkway (round the front crystal)",[553,382],[594,348]]];
(async()=>{const b=await chromium.launch({headless:true,executablePath:"/usr/bin/google-chrome",args:["--no-sandbox"]});let fails=0,lines=[];
for(const W of WORLDS){
 const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto(`http://127.0.0.1:${port}/index.html?t=${Date.now()}`,{waitUntil:"networkidle"});await p.waitForTimeout(1500);
 await p.evaluate((W)=>{titleSplash=0;PROF.worlds.w1done=1;PROF.worlds.w2.wins=1;PROF.worlds.w2done=1;PROF.cine=PROF.cine||{};PROF.cine.w3kid=1;profSave();if(W===2)__w2.load();if(W===3)__w3.load();},W);
 for(let i=0;i<80;i++){const ok=await p.evaluate(W=>W===1||(W===2?__w2.state().img&&__w2z.ready():__w3.state().ready),W);if(ok)break;await p.waitForTimeout(250);}
 await p.evaluate((W)=>{if(W===2)__w2.select(2);if(W===3){menuGo("levels");menuAction({id:"l3"});}selectedHero="classic";startGame();if(W===3&&window.__w3b)__w3b.skip();const g=__game();g.zombies=[];g.spawnQueue=[];},W);
 await p.waitForTimeout(500);
 if(W===3)await p.evaluate(async(b64)=>{const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height).data;const M=new Uint8Array(c.width*c.height);for(let i=0;i<M.length;i++)M[i]=d[i*4]>127?1:0;window.__floor={w:c.width,h:c.height,M};},MASK64);
 const res=await p.evaluate(([W,B3,G3,W12])=>{
   const out=[];const g=__game();
   const F=window.__floor;function onLava(x,y){if(F){/* 1 px tolerance: the centre may touch the traced edge */for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const xi=Math.round(x)+ox,yi=Math.round(y)+oy;if(xi>=0&&yi>=0&&xi<F.w&&yi<F.h&&F.M[yi*F.w+xi])return false;}return true;}return sampleType(x,y)===1;}
   function drive(ax,ay,bx,by,r,asPlayer){
     const e=asPlayer?g.player:{x:ax,y:ay,r:r,type:"normal",hp:1};
     const save=asPlayer?{x:e.x,y:e.y,r:e.r}:null;e.x=ax;e.y=ay;e.r=r;e._gx=ax;e._gy=ay;
     if(sampleSDF(ax,ay)<terrR(e,r)-0.3){if(save){e.x=save.x;e.y=save.y;e.r=save.r;}return {start:0};}
     let lava=0,best=Math.hypot(bx-ax,by-ay),stall=0,steps=0;
     while(steps<900){steps++;const dx=bx-e.x,dy=by-e.y,d=Math.hypot(dx,dy);if(d<6)break;
       moveWithSlide(e,dx/d*3,dy/d*3);if(onLava(e.x,e.y))lava++;
       const nd=Math.hypot(bx-e.x,by-e.y);if(nd<best-0.5){best=nd;stall=0;}else if(++stall>40)break;}
     const ok=Math.hypot(bx-e.x,by-e.y)<8;if(save){e.x=save.x;e.y=save.y;e.r=save.r;}
     return {start:1,ok:ok,lava:lava,left:Math.round(Math.hypot(bx-e.x,by-e.y))};
   }
   let bridges=[];
   if(W===3)bridges=B3.map(a=>({n:a[0],a:a[1],b:a[2]}));
   else bridges=(W12[W]||[]).map(a=>({n:a[0],a:a[1],b:a[2]}));
   const R=[["hero",10.7,1],["enemy12",12,0],["giant",13.9,1],["gompaBig",17.7,1]];
   for(const br of bridges){
     const dx=br.b[0]-br.a[0],dy=br.b[1]-br.a[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,row={n:br.n,kind:"bridge"};
     for(const [nm,r,pl] of R){let pass=0,tried=0,lava=0;
       for(let o=-16;o<=16;o+=2){const s=drive(br.a[0]+nx*o,br.a[1]+ny*o,br.b[0]+nx*o,br.b[1]+ny*o,r,pl);if(!s.start)continue;tried++;if(s.ok)pass++;lava+=s.lava;}
       /* centre lane from the deck middle (exact centreline) */
       const c=drive(br.a[0],br.a[1],br.b[0],br.b[1],r,pl);
       row[nm]={lanes:pass,tried:tried,centre:!!c.ok,lava:lava+(c.lava||0)};}
     out.push(row);}
   if(W===3)for(const gp of G3){const row={n:gp[0],kind:"gap"};for(const [nm,r,pl] of R){const s=drive(gp[1][0],gp[1][1],gp[2][0],gp[2][1],r,pl),t=drive(gp[2][0],gp[2][1],gp[1][0],gp[1][1],r,pl);row[nm]={ok:!!(s.ok&&t.ok),start:s.start&&t.start,lava:(s.lava||0)+(t.lava||0),left:[s.left,t.left]};}out.push(row);}
   return out;},[W,W3_BRIDGES,W3_GAPS,W12_BRIDGES]);
 for(const r of res){
   let bad=[];
   if(r.kind==="bridge"){if(!(r.hero.centre&&r.hero.lanes>=3))bad.push("hero blocked");if(r.hero.lava)bad.push("hero on lava/water x"+r.hero.lava);}
   else{if(!r.hero.ok)bad.push(r.hero.start?"hero blocked":"hero start invalid");if(r.hero.lava)bad.push("hero on lava x"+r.hero.lava);}
   for(const k of ["enemy12","giant","gompaBig"])if(r[k]&&r[k].lava)bad.push(k+" on lava x"+r[k].lava);
   if(bad.length)fails++;
   const f=k=>r.kind==="bridge"?`${k} ${r[k].lanes}/${r[k].tried}${r[k].centre?"c":"-"}`:`${k} ${r[k].ok?"ok":(r[k].start?"BLOCK":"nostart")}`;
   const ln=`W${W} ${(bad.length?"FAIL":"ok  ")} ${r.kind.padEnd(6)} ${r.n.padEnd(42)} ${["hero","enemy12","giant","gompaBig"].map(f).join("  ")}${bad.length?"  <- "+bad.join(", "):""}`;
   console.log(ln);lines.push(ln);}
 if(errs.length){fails++;console.log("W"+W+" errs",errs.slice(0,3));}
 await p.close();}
console.log(fails?"WALK FAIL "+fails:"WALK PASS");process.exitCode=fails?1:0;await b.close();})();
