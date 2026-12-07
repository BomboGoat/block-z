/* v24.2 — W4 WARP PIPES + MEGA ARENAS.
   Each boss island has a magic cloud-kingdom warp pipe (grifo RED, Celestia PINK, Nimbor BLUE, Serafín YELLOW).
   The pipe of the current boss round lights up and pulses (rainbow bridge still leads there); the others stay dim/locked.
   Walk in -> the hero is sucked in (shrink + spin + colour flash + synth whoosh) -> pops out of the matching pipe in that
   boss's MEGA ARENA (W4A_DATA, own painted map 1104x624 like the main map, traced hitboxes). After the boss falls the
   arena pipe opens as the exit -> back to the island pipe on the main map, and the round continues as before
   (bridge closes when you're back on the main islands, Wajallo's cage after Celestia, upgrade cards).
   Same map-swap technique as the W3 temple doors (HELL.building + MAP_DATA + ART.arena + buildMap). No save changes. */
var ARN={in:null,wait:null,trans:null,exitOpen:0,img:{},loading:0,pp:{},placed:0,orig:null,park:null,beat:{},sp:[],shrink:1,spin:0,lift:0,alpha:1};
var ARN_COL={grifo:"#ff2b3d",reina:"#ff6fd2",nimbor:"#3aa2ff",serafin:"#ffcc1f"};
var ARN_LIT={grifo:"#ff9aa4",reina:"#ffd8f4",nimbor:"#c9e8ff",serafin:"#fff4b8"};
var ARN_DK={grifo:"#7a0f24",reina:"#7a1c63",nimbor:"#0d3a7a",serafin:"#8a5a00"};
var ARN_T={grifo:["NIDO DEL GRIFO","Mega arena · Tubería roja"],reina:["PÉRGOLA DE CELESTIA","Mega arena · Tubería rosa"],nimbor:["OJO DE LA TORMENTA","Mega arena · Tubería azul"],serafin:["TRONO DE LUZ","Mega arena · Tubería amarilla"]};
function arnOn(){return typeof WORLD!=="undefined"&&WORLD.cur===4&&typeof W4A_DATA!=="undefined"&&typeof W4_DATA!=="undefined"&&!(typeof HELL!=="undefined"&&HELL.active);}
function arnLoad(){if(ARN.loading||typeof W4A_DATA==="undefined")return;ARN.loading=1;Object.keys(W4A_DATA).forEach(function(k){var tries=0;function go(){var im=new Image();im.onload=function(){ARN.img[k]=im;};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src="assets/env/w4a_"+k+".webp?v=24.5.1";}go();});}
function arnSaveOrig(){if(ARN.orig)return;ARN.orig={tx:W4P.tx,ty:W4P.ty};for(var k in W4_BOSS)ARN.orig[k]={cx:W4_BOSS[k].cx,cy:W4_BOSS[k].cy};}
function arnRestoreOrig(){var O=ARN.orig;if(!O)return;W4P.tx=O.tx;W4P.ty=O.ty;for(var k in W4_BOSS)if(O[k]){W4_BOSS[k].cx=O[k].cx;W4_BOSS[k].cy=O[k].cy;}}
/* main-map pipe spots: just in front of where the boss used to wait on its island */
function arnPlace(){if(ARN.placed||MAP_DATA!==W4_DATA||typeof sampleSDF!=="function")return;arnSaveOrig();
  for(var k in W4_BOSS){var O=ARN.orig[k],best=null,bd=1e9,dx,dy;for(dy=-10;dy<=40;dy+=2)for(dx=-40;dx<=40;dx+=2){var x=O.cx+dx,y=O.cy+8+dy;if(sampleSDF(x,y)>=18){var d=dx*dx+dy*dy;if(d<bd){bd=d;best={x:x,y:y};}}}ARN.pp[k]=best||{x:O.cx,y:O.cy+8};}
  ARN.placed=1;}
function arnReset(){
  if(ARN.in&&typeof W4_DATA!=="undefined"){MAP_DATA=W4_DATA;if(W4.img&&typeof ART!=="undefined")ART.arena=W4.img;}
  if(ARN.park){W4.runes=ARN.park.runes;ARN.park=null;}
  arnRestoreOrig();ARN.in=null;ARN.wait=null;ARN.trans=null;ARN.exitOpen=0;ARN.beat={};ARN.sp=[];ARN.placed=0;ARN.shrink=1;ARN.spin=0;ARN.lift=0;ARN.alpha=1;}
/* ---------- synth sfx ---------- */
function arnWhoosh(){if(typeof gxTone!=="function")return;gxTone(1200,90,0.75,0.18,"sawtooth");gxTone(600,60,0.8,0.22,"sine");gxNoise(0.7,0.3,2600);gxTone(1800,2600,0.25,0.05,"triangle",0.55);}
function arnPop(){if(typeof gxTone!=="function")return;gxTone(260,1300,0.16,0.28,"triangle");gxNoise(0.12,0.2,4000);var s=[1047,1319,1568,2093];for(var i=0;i<s.length;i++)gxTone(s[i],s[i],0.25,0.06,"triangle",0.06+i*0.05);}
function arnOpenSfx(){if(typeof gxTone!=="function")return;var s=[523,659,784,1047,1319];for(var i=0;i<s.length;i++)gxTone(s[i],s[i]*1.01,0.4,0.07,"triangle",i*0.08);}
/* ---------- pipe art (runtime, cheap: a few gradients + one swirl) ---------- */
function arnPipe(x,y,k,lit,lock,t,scaleK){
  if(!onScreen(x,y,80))return;var s=toScreen(x,y),sc=layout.scale*(scaleK||1),R=17*sc,Hh=20*sc,ry=R*0.42,col=ARN_COL[k],lt=ARN_LIT[k],dk=ARN_DK[k],pu=0.5+0.5*Math.sin(t*5);
  ctx.save();
  /* light pillar + glow when lit */
  if(lit){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.35+0.25*pu;var gs=R*3.2;ctx.drawImage(glowSpr(col),s.x-gs,s.y-Hh-gs*0.8,gs*2,gs*1.6);
    var bh=SH*0.5,bg=ctx.createLinearGradient(0,s.y-Hh-bh,0,s.y-Hh);bg.addColorStop(0,"rgba(255,255,255,0)");bg.addColorStop(1,col);ctx.globalAlpha=0.22+0.12*pu;ctx.fillStyle=bg;ctx.fillRect(s.x-R*0.6,s.y-Hh-bh,R*1.2,bh);ctx.globalCompositeOperation="source-over";}
  ctx.globalAlpha=lit?1:0.78;
  /* shadow + cloud collar at the base */
  ctx.fillStyle="rgba(20,20,60,0.25)";ctx.beginPath();ctx.ellipse(s.x+3*sc,s.y+3*sc,R*1.5,R*0.55,0,0,7);ctx.fill();
  /* body: glossy cylinder */
  var bgd=ctx.createLinearGradient(s.x-R,0,s.x+R,0);bgd.addColorStop(0,dk);bgd.addColorStop(0.28,col);bgd.addColorStop(0.42,lt);bgd.addColorStop(0.55,col);bgd.addColorStop(1,dk);
  ctx.fillStyle=bgd;ctx.beginPath();ctx.moveTo(s.x-R*0.86,s.y-Hh);ctx.lineTo(s.x-R*0.86,s.y);ctx.ellipse(s.x,s.y,R*0.86,ry*0.86,0,Math.PI,0,true);ctx.lineTo(s.x+R*0.86,s.y-Hh);ctx.closePath();ctx.fill();
  /* golden cloud bands */
  ctx.strokeStyle="rgba(255,236,170,0.9)";ctx.lineWidth=1.6*sc;ctx.beginPath();ctx.ellipse(s.x,s.y-Hh*0.42,R*0.86,ry*0.86,0,0,Math.PI);ctx.stroke();
  /* lip */
  var lg=ctx.createLinearGradient(s.x-R,0,s.x+R,0);lg.addColorStop(0,dk);lg.addColorStop(0.35,lt);lg.addColorStop(0.6,col);lg.addColorStop(1,dk);
  ctx.fillStyle=lg;ctx.beginPath();ctx.ellipse(s.x,s.y-Hh+2*sc,R,ry+3*sc,0,0,7);ctx.fill();
  ctx.fillStyle=lg;ctx.beginPath();ctx.ellipse(s.x,s.y-Hh,R,ry,0,0,7);ctx.fill();
  ctx.strokeStyle=lit?"#ffffff":"rgba(255,255,255,0.5)";ctx.lineWidth=(lit?2.2:1.2)*sc;ctx.stroke();
  /* mouth with swirling energy */
  ctx.save();ctx.beginPath();ctx.ellipse(s.x,s.y-Hh,R*0.72,ry*0.68,0,0,7);ctx.clip();ctx.fillStyle="#120826";ctx.fill();
  ctx.translate(s.x,s.y-Hh);ctx.scale(1,ry/R);ctx.globalCompositeOperation="lighter";ctx.globalAlpha=lit?0.95:0.35;
  for(var a=0;a<3;a++){ctx.rotate(2.094);ctx.strokeStyle=a===1?"#ffffff":col;ctx.lineWidth=(a===1?1.6:2.6)*sc;ctx.beginPath();for(var i=0;i<14;i++){var u=i/13,rr=R*0.72*u,an=u*4.2+t*(lit?5:1.2);if(i)ctx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr);else ctx.moveTo(0,0);}ctx.stroke();}
  if(lit){ctx.globalAlpha=0.6+0.4*pu;ctx.drawImage(glowSpr("#ffffff"),-R*0.5,-R*0.5,R,R);}
  ctx.restore();
  /* cloud puffs around the base */
  var cs=w4CloudSpr();ctx.globalAlpha=lit?0.95:0.8;ctx.drawImage(cs,s.x-R*1.55,s.y-R*0.55,R*1.5,R*0.85);ctx.drawImage(cs,s.x+R*0.05,s.y-R*0.5,R*1.5,R*0.85);ctx.drawImage(cs,s.x-R*0.7,s.y-R*0.15,R*1.4,R*0.7);
  /* gloss highlight */
  ctx.globalAlpha=0.55;ctx.fillStyle="#ffffff";ctx.beginPath();ctx.ellipse(s.x-R*0.42,s.y-Hh*0.55,R*0.1,Hh*0.3,0,0,7);ctx.fill();
  ctx.restore();
  if(lock){mText("🔒",s.x,s.y-Hh-ry-8*sc,Math.max(10,11*sc),"#fff","center","700",0);}
  else if(lit&&Math.random()<0.5&&ARN.sp.length<70){ARN.sp.push({x:x+rand(-14,14),y:y-rand(10,30),vx:rand(-12,12),vy:rand(-40,-12),t:0,m:rand(0.5,1.0),c:Math.random()<0.4?"#ffffff":col});}
}
function arnSparks(dt){var sc=layout.scale,i,o,s;if(!ARN.sp.length)return;ctx.save();ctx.globalCompositeOperation="lighter";
  for(i=ARN.sp.length-1;i>=0;i--){o=ARN.sp[i];o.t+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.t>=o.m){ARN.sp.splice(i,1);continue;}s=toScreen(o.x,o.y);var a=1-o.t/o.m;ctx.globalAlpha=a;ctx.fillStyle=o.c;ctx.beginPath();ctx.arc(s.x,s.y,(1.2+1.6*a)*sc,0,7);ctx.fill();}ctx.restore();}
function arnDrawGround(){
  var t=game.time||0,k,cur=W4RB&&W4RB.pend?W4RB.pend.key:ARN.wait;
  if(ARN.in){var D=W4A_DATA[ARN.in];var lit=ARN.exitOpen||(ARN.trans&&ARN.trans.swapped&&ARN.trans.kind==="in");arnPipe(D.pipe.x,D.pipe.y,ARN.in,lit,!lit,t);}
  else{arnPlace();for(k in ARN.pp){var P=ARN.pp[k],lt=k===cur||(ARN.trans&&ARN.trans.key===k);arnPipe(P.x,P.y,k,lt,!lt&&!ARN.beat[k],t);}}
}
/* ---------- warp transition ---------- */
function arnStart(kind,key){var p=game.player,P=kind==="in"?ARN.pp[key]:W4A_DATA[key].pipe;
  ARN.trans={kind:kind,key:key,t:0,swapped:0,px:P.x,py:P.y,sx:p.x,sy:p.y};game.state="w4_warp";p.vx=p.vy=0;p.dashT=0;p.knockT=0;
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopCombatLoops==="function")stopCombatLoops();arnWhoosh();try{chVib&&chVib(30);}catch(e){}}
function arnClear(){var p=game.player;game.projectiles.length=0;if(game.particles)game.particles.length=0;W4.fx=[];if(typeof W4B!=="undefined")W4B.fx=[];
  game.zombies=game.zombies.filter(function(z){return z.isBoss&&!z.dead&&!z.dying&&ARN.in;});if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);}
function arnEnter(key){
  var D=W4A_DATA[key],p=game.player,S=W4_BOSS[key];arnSaveOrig();
  arnClear();game.zombies=[];ARN.park={runes:W4.runes};W4.runes=[];
  HELL.building=1;MAP_DATA=D;ART.arena=ARN.img[key];try{buildMap(51+Object.keys(W4A_DATA).indexOf(key));}finally{HELL.building=0;}
  map.isCabin=1;map.world=4;map.chunks={};map.dirty=1;ARN.in=key;ARN.exitOpen=0;ARN.wait=null;
  S.cx=D.center.x;S.cy=D.center.y;if(key==="serafin"){W4P.tx=D.throne.x;W4P.ty=D.throne.y;}
  p.x=D.pipe.x;p.y=D.pipe.y;if(p.dog){p.dog.x=p.x+10;p.dog.y=p.y+8;}game.camX=p.x;game.camY=p.y-20;updateFlow(p.x,p.y);
}
function arnLeave(key){
  var p=game.player,P=ARN.pp[key];arnClear();game.zombies=[];
  MAP_DATA=W4_DATA;ART.arena=W4.img;ARN.in=null;arnRestoreOrig();if(ARN.park){W4.runes=ARN.park.runes;ARN.park=null;}
  buildMap(((Math.random()*1e9)|0)^Date.now());
  /* buildMap closed every rainbow bridge: re-open the one back to the main islands */
  try{w4rbSet(key,1);W4RB.st[key]={mode:"open",u:1,t:0,f:0,go:1};}catch(e){}
  p.x=P.x;p.y=P.y;if(p.dog){p.dog.x=p.x+10;p.dog.y=p.y+8;}game.camX=p.x;game.camY=p.y;updateFlow(p.x,p.y);
  if(W4.arena){var I=W4_DATA.islands[W4_BOSS[key].isle];W4.arena.P=I;W4.arena.cx=W4_BOSS[key].cx;W4.arena.cy=W4_BOSS[key].cy;}
}
function arnTransUpdate(dt){
  var T=ARN.trans,p=game.player,base=w4Base(),k=1-Math.exp(-7*dt);T.t+=dt;
  if(!T.swapped){var u=clamp(T.t/0.95,0,1),pull=smooth01(clamp(T.t/0.45,0,1));
    p.x=T.sx+(T.px-T.sx)*pull;p.y=T.sy+(T.py-T.sy)*pull;p.anim=(p.anim||0)+dt*10;
    ARN.lift=20*smooth01(clamp((T.t-0.15)/0.35,0,1));ARN.shrink=1-smooth01(clamp((T.t-0.4)/0.5,0,1));ARN.spin+=dt*(4+18*u);ARN.alpha=1;
    hellSetView(base*(1-0.25*smooth01(u)));w4Cam(T.px,T.py-20,k);
    if(Math.random()<0.8&&ARN.sp.length<90)ARN.sp.push({x:T.px+rand(-26,26),y:T.py-rand(0,40),vx:(T.px-p.x)*0,vy:rand(-60,-20),t:0,m:0.6,c:Math.random()<0.5?"#ffffff":ARN_COL[T.key]});
    if(T.t>=0.95){T.swapped=1;T.t0=T.t;if(T.kind==="in")arnEnter(T.key);else arnLeave(T.key);var P=game.player;T.ex=P.x;T.ey=P.y+(T.kind==="in"?-30:26);if(T.kind==="in"){var D=W4A_DATA[T.key];T.ex=D.start.x;T.ey=D.start.y;}
      game.camX=P.x;game.camY=P.y-20;arnPop();shake(4);
      for(var i=0;i<26;i++)addParticle(P.x+rand(-10,10),P.y-20,i%2?"#ffffff":ARN_COL[T.key],0.8,rand(-160,160),rand(-220,-40),rand(3,6),3);}}
  else{var v=clamp((T.t-T.t0)/0.75,0,1),e=v<1?1+Math.sin(v*Math.PI)*0.25*(1-v):1;
    ARN.shrink=Math.min(1,smooth01(clamp(v/0.5,0,1))*e);ARN.lift=Math.sin(v*Math.PI)*28;ARN.spin=ARN.spin*0.85;
    var pv=smooth01(v);p.x=T.px+(T.ex-T.px)*pv;if(T.kind==="in"){var D2=W4A_DATA[T.key];p.x=D2.pipe.x+(T.ex-D2.pipe.x)*pv;p.y=D2.pipe.y+(T.ey-D2.pipe.y)*pv;}else{var P2=ARN.pp[T.key];p.x=P2.x+(T.ex-P2.x)*pv;p.y=P2.y+(T.ey-P2.y)*pv;}
    hellSetView(base*(0.75+0.25*smooth01(v)));w4Cam(p.x,p.y-20,1-Math.exp(-8*dt));
    if(v>=1){hellSetView(base);ARN.shrink=1;ARN.lift=0;ARN.spin=0;ARN.trans=null;game.state="playing";try{resolveCircle(p);}catch(e){}
      if(T.kind==="in")arnBossStart(T.key);else arnFinishOut(T.key);}}
  if(typeof updateFX==="function")updateFX(dt);
}
var _arnArrive=null;
function arnBossStart(key){var D=W4A_DATA[key];_arnArrive(key);
  if(W4.arena){W4.arena.P=D.poly;W4.arena.cx=D.center.x;W4.arena.cy=D.center.y;}}
function arnFinishOut(key){ARN.beat[key]=1;ARN.exitOpen=0;try{w4ArenaEnd();}catch(e){}try{if(W4RB.st[key])W4RB.st[key].done=1;}catch(e){}if(key==="reina")try{w4WajStart();}catch(e){}}
function arnDrawTrans(){
  var T=ARN.trans;if(!T)return;var col=ARN_COL[T.key];
  /* colour flash around the swap */
  var f=T.swapped?1-clamp((T.t-T.t0)/0.45,0,1):clamp((T.t-0.7)/0.25,0,1);
  if(f>0){ctx.save();ctx.globalAlpha=f*0.85;ctx.fillStyle=col;ctx.fillRect(0,0,SW,SH);ctx.globalCompositeOperation="lighter";ctx.globalAlpha=f*0.7;var R=Math.max(SW,SH)*0.8;ctx.drawImage(glowSpr("#ffffff"),SW/2-R,SH/2-R,R*2,R*2);ctx.restore();}
  if(T.kind==="in"&&T.swapped){var a=clamp(1-(T.t-T.t0-0.3)/0.9,0,1);if(typeof cabTitleCard==="function")cabTitleCard(ARN_T[T.key][0],ARN_T[T.key][1],Math.min(1,a*1.6));}
}
/* ---------- per-frame: pipe triggers, exit, HUD marker ---------- */
function arnTick(dt){
  var p=game.player;if(!p||p.dead)return;
  if(!ARN.in&&ARN.wait&&ARN.pp[ARN.wait]){var P=ARN.pp[ARN.wait];if(dist(p.x,p.y,P.x,P.y)<15)arnStart("in",ARN.wait);}
  else if(ARN.in&&ARN.exitOpen){var D=W4A_DATA[ARN.in];if(dist(p.x,p.y,D.pipe.x,D.pipe.y)<15)arnStart("out",ARN.in);}
}
function arnDrawHUD(){
  var tgt=null,lab="";if(!ARN.in&&ARN.wait&&ARN.pp[ARN.wait]){tgt=ARN.pp[ARN.wait];lab="¡ENTRA!";}else if(ARN.in&&ARN.exitOpen){tgt=W4A_DATA[ARN.in].pipe;lab="SALIDA";}
  if(!tgt)return;var t=game.time||0,p=game.player,L=layout.safe;
  if(onScreen(tgt.x,tgt.y,-30)){var q=toScreen(tgt.x,tgt.y);mText("▼",q.x,q.y-46*layout.scale+Math.sin(t*6)*4,16,"#fff59d","center","900",3);mText(lab,q.x,q.y-62*layout.scale+Math.sin(t*6)*4,12,"#ffffff","center","900",3);return;}
  var a=Math.atan2((tgt.y-p.y)*CFG.YSCALE,tgt.x-p.x),cx=SW/2,cy=SH/2,R=Math.min(SW,SH)*0.42,x=clamp(cx+Math.cos(a)*R*1.4,L.l+34,SW-L.r-34),y=clamp(cy+Math.sin(a)*R,L.t+44,SH-L.b-44);
  var col=ARN_COL[ARN.in||ARN.wait];ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=0.8+0.2*Math.sin(t*6);ctx.fillStyle=col;ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-7,-10);ctx.lineTo(-2,0);ctx.lineTo(-7,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
/* ---------- hooks ---------- */
(function(){
  if(typeof w4rbArrive!=="function")return;
  _arnArrive=w4rbArrive;
  w4rbArrive=function(key){if(arnOn()&&W4A_DATA[key]&&ARN.img[key]&&ARN.pp[key]){ARN.wait=key;game.message="✨ ¡Entra en la tubería "+(ARN_T[key][1].split("Tubería ")[1]||"")+"!";game.messageTimer=2.5;arnOpenSfx();return;}return _arnArrive.apply(this,arguments);};
  var _bd=w4BossDialog;w4BossDialog=function(k){
    if(ARN.in===k&&k!=="serafin"){var lines=(W4_LINES.defeat[k]||[]).map(w4Line),D=W4A_DATA[k];
      var done=function(){ARN.exitOpen=1;game.banner="¡LA TUBERÍA DE SALIDA SE HA ABIERTO!";game.bannerT=2.2;arnOpenSfx();};
      if(lines.length&&typeof tdDialog==="function")tdDialog(lines,done,{cam:{x:D.center.x,y:D.center.y}});else done();return;}
    return _bd.apply(this,arguments);};
  var _wc=onWaveCleared;onWaveCleared=function(){if(arnOn()&&((ARN.in&&ARN.in!=="serafin")||ARN.trans))return;return _wc.apply(this,arguments);};
  var _pre=hellPreUpdate;hellPreUpdate=function(dt){
    if(game&&game.player&&arnOn()){var st=game.state;if(st==="w4_warp"){arnTransUpdate(dt);return 1;}if(st==="playing")arnTick(dt);}
    return _pre.apply(this,arguments);};
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(arnOn()&&game&&game.player)arnDrawGround();return r;};
  var _hds=hellDrawScreen;hellDrawScreen=function(){if(arnOn()&&game){arnSparks(Math.min(0.05,game.dt||0.016));if(game.state==="w4_warp"){arnDrawTrans();return 1;}}return _hds.apply(this,arguments);};
  var _hx=hellDrawHUDExtra;hellDrawHUDExtra=function(){var r=_hx.apply(this,arguments);if(arnOn()&&game&&game.player&&game.state==="playing")arnDrawHUD();return r;};
  var _dh=drawHero;drawHero=function(){var p=game&&game.player;if(p&&arnOn()&&(ARN.shrink<0.999||ARN.lift>0.1)){var s=toScreen(p.x,p.y),k=Math.max(0.001,ARN.shrink);ctx.save();ctx.translate(s.x,s.y-ARN.lift*layout.scale);ctx.rotate(Math.sin(ARN.spin)*0.6*(1-k));ctx.scale(k,k);ctx.translate(-s.x,-s.y);try{return _dh.apply(this,arguments);}finally{ctx.restore();}}return _dh.apply(this,arguments);};
  var _za=zoneAt;zoneAt=function(x,y){if(arnOn()&&ARN.in)return {k:"path",name:ARN_T[ARN.in][0]};return _za.apply(this,arguments);};
  if(typeof drawMinimap==="function"){var _mm=drawMinimap;drawMinimap=function(){if(arnOn()&&ARN.in)return;return _mm.apply(this,arguments);};}
  var _sg=startGame;startGame=function(){arnReset();var r=_sg.apply(this,arguments);if(arnOn())arnLoad();return r;};
  var _ct=createTitleState;createTitleState=function(){arnReset();return _ct.apply(this,arguments);};
  window.addEventListener("pointerdown",function(e){if(game&&game.state==="w4_warp"){e.stopPropagation();e.preventDefault();}},true);
})();
window.__arn={state:function(){return{in:ARN.in,wait:ARN.wait,trans:ARN.trans&&{k:ARN.trans.kind,key:ARN.trans.key,t:+ARN.trans.t.toFixed(2)},exit:ARN.exitOpen,img:Object.keys(ARN.img),pp:ARN.pp,beat:ARN.beat,st:game&&game.state};},
  pipe:function(k){return ARN.in?W4A_DATA[ARN.in].pipe:ARN.pp[k];},load:arnLoad};
