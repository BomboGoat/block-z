/* v23.2 — WORLD 3 TEMPLE DOORS (CVBZ-10).
   The Templo del Abismo painting shows three small glowing doors. Each one is now a boss entrance, like the W2 cabins:
     left door   → round 3 → CANCERBERO  (Perrera del Cancerbero)
     right door  → round 6 → LA CARCELERA (Mazmorra de la Carcelera)
     centre door → round 8 → EL BEHEMOT  (Forja del Behemot)
   A door unlocks at its round (lighter outdoor wave keeps the pressure on), you walk in (camera push + iris), fight the boss
   in a painted volcanic arena (W3D_DATA, traced collision), and the exit stays barred until the boss falls.
   Each boss gets a short skippable dialogue (portraits) before the fight and a defeat line with a hint towards Yoshi.
   Yoshi Infernal (round 10) is untouched here. Saves: only PROF.worlds.w3.doors counters (created lazily, no schema change).
   Only runs when WORLD.cur===3. Also provides tdDialog() — a generic portrait dialogue box (used by the Yoshi cave too). */
var TD={
  doors:[{x:514,y:254,lx:514,ly:240,n:"Puerta del Cancerbero",key:"cerbero",col:"#ff7043"},
         {x:594,y:254,lx:594,ly:240,n:"Puerta de la Carcelera",key:"carcelera",col:"#ff5252"},
         {x:554,y:256,lx:554,ly:241,n:"Puerta del Behemot",key:"behemot",col:"#ffab40"}],
  rounds:{2:0,5:1,7:2},
  title:["Perrera del Cancerbero","Mazmorra de la Carcelera","Forja del Behemot"],
  sub:["Huele a azufre… y a perro","Cadenas por todas partes…","El suelo arde bajo tus pies…"],
  files:["assets/env/w3int_cerbero.webp?v=27.0","assets/env/w3int_carcelera.webp?v=27.0","assets/env/w3int_behemot.webp?v=27.0"],
  img:[],loading:0,open:-1,inside:-1,won:0,wonT:0,trans:null,beat:{},msgT:0,openT:0,park:null,winT:-1,placed:0
};
function tdOn(){return typeof WORLD!=="undefined"&&WORLD.cur===3&&typeof W3D_DATA!=="undefined"&&!(typeof HELL!=="undefined"&&HELL.active);}
function tdLoad(){
  if(TD.loading)return;TD.loading=1;
  TD.files.forEach(function(f,i){var tries=0;function go(){var im=new Image();im.onload=function(){TD.img[i]=im;};im.onerror=function(){if(++tries<4)setTimeout(go,1200*tries);};im.src=f;}go();});
}
function tdReady(){return !!(TD.img[0]&&TD.img[1]&&TD.img[2]&&typeof W3D_DATA!=="undefined");}
/* snap each door's trigger to the first walkable spot right below the painted doorway */
function tdPlaceDoors(){
  if(TD.placed||typeof sampleSDF!=="function"||!map||map.world!==3||map.isCabin)return;
  TD.doors.forEach(function(d){var y;for(y=d.ly+6;y<d.ly+40;y+=1){if(sampleSDF(d.x,y)>=9){d.y=y+3;break;}}});
  TD.placed=1;
}
function tdResetRun(){
  if(TD.inside>=0&&typeof W3!=="undefined"&&W3.img&&typeof ART!=="undefined"){ART.arena=W3.img;if(typeof W3_DATA!=="undefined")MAP_DATA=W3_DATA;}
  if(TD.park&&typeof W3!=="undefined"){W3.vents=TD.park.v;W3.altars=TD.park.a;}
  TD.open=-1;TD.inside=-1;TD.won=0;TD.trans=null;TD.beat={};TD.park=null;TD.winT=-1;TD.dlg=null;TD.placed=0;
}
/* ---------- generic portrait dialogue ----------
   lines: [{who:"boss"|"hero"|"korv"|"yoshi", name, txt, spr (W3 sprite key for boss portraits), col}]
   Tap → finish the line / next line; "SALTAR" (top right) or Esc → skip all. The world is frozen behind it. */
var TDLG=null;
function tdDialog(lines,onEnd,o){
  o=o||{};TDLG={lines:lines,i:0,t:0,ch:0,onEnd:onEnd,prev:game.state,a:0,cam:o.cam||null,out:0};
  game.state="td_dlg";
  if(game.player){game.player.vx=game.player.vy=0;}
  if(typeof stopCombatLoops==="function")stopCombatLoops();
  tdDlgSfx(lines[0]);
}
function tdDlgSfx(L){if(!L)return;try{if(L.who==="hero")sfx("click",0.5);else if(typeof w3Sfx==="function")w3Sfx(L.sfx||(L.who==="korv"?"w3_laugh":L.who==="yoshi"?"w3_bark":"w3_roar"),L.who==="korv"?0.55:0.35);}catch(e){}}
function tdDlgNext(){
  var D=TDLG;if(!D||D.out)return;var L=D.lines[D.i];
  if(D.ch<L.txt.length){D.ch=L.txt.length;return;}
  D.i++;D.t=0;D.ch=0;
  if(D.i>=D.lines.length){tdDlgEnd();return;}
  tdDlgSfx(D.lines[D.i]);
}
function tdDlgEnd(){var D=TDLG;if(!D||D.out)return;D.out=1;D.outT=0;}
function tdDlgUpdate(dt){
  var D=TDLG;if(!D){game.state="playing";return;}
  D.t+=dt;D.a=Math.min(1,D.a+dt*4);
  if(D.out){D.outT+=dt;D.a=Math.max(0,1-D.outT*4);if(D.outT>=0.25){TDLG=null;game.state="playing";if(D.onEnd)D.onEnd();}return;}
  var L=D.lines[D.i];D.ch=Math.min(L.txt.length,D.ch+dt*46);
  if(D.cam)cabCam(D.cam.x,D.cam.y,1-Math.exp(-4*dt));
  if(typeof updateFX==="function")updateFX(dt);
}
function tdDlgSkipRect(){var s=layout.safe;return{x:SW-s.r-92,y:s.t+6,w:84,h:30};}
function tdPortrait(L,x,y,w,h){
  ctx.save();roundRect(ctx,x,y,w,h,10);ctx.clip();
  var g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,L.who==="hero"?"#12325a":"#3a0b06");g.addColorStop(1,L.who==="hero"?"#081626":"#140303");ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  var ok=0;
  if(L.who==="hero"){var p=game.player;try{ok=drawSelectPortrait(makeHeroLook(L.hero||(p&&p.hero)||selectedHero||"classic"),x-w*0.35,y+2,w*1.7,h*2.1);}catch(e){}}
  else{var key=L.spr,im=key&&W3.spr[key],M=key&&W3_META[key];
    if(im&&M){var hh=h*(L.zoom||2.4),ww=hh*M.w/M.h,cx=x+w/2,hy=y+h*0.46;ctx.drawImage(im,cx-ww*M.ex,hy-hh*M.ey,ww,hh);ok=1;}}
  if(!ok){ctx.fillStyle="#fff";ctx.font="900 "+Math.round(h*0.5)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(L.who==="hero"?"★":"☠",x+w/2,y+h/2);}
  ctx.restore();
  ctx.save();ctx.strokeStyle=L.col||"#ff6d00";ctx.lineWidth=2.5;roundRect(ctx,x,y,w,h,10);ctx.stroke();ctx.restore();
}
function tdWrap(txt,maxW){var w=txt.split(" "),out=[],cur="",i;for(i=0;i<w.length;i++){var t=cur?cur+" "+w[i]:w[i];if(ctx.measureText(t).width>maxW&&cur){out.push(cur);cur=w[i];}else cur=t;}if(cur)out.push(cur);return out;}
function tdDlgDraw(){
  var D=TDLG;if(!D)return;var L=D.lines[Math.min(D.i,D.lines.length-1)],s=layout.safe,a=D.a,hero=L.who==="hero";
  hellLetterbox(a*0.55);
  var bw=Math.min(620,SW-s.l-s.r-24),ph=Math.min(92,SH*0.24),bh=ph+16,bx=(SW-bw)/2,by=SH-s.b-bh-8+(1-a)*30;
  ctx.save();ctx.globalAlpha=a;
  ctx.fillStyle="rgba(10,4,4,0.86)";roundRect(ctx,bx,by,bw,bh,14);ctx.fill();
  ctx.strokeStyle=hero?"rgba(79,195,255,0.8)":"rgba(255,109,0,0.85)";ctx.lineWidth=2;roundRect(ctx,bx,by,bw,bh,14);ctx.stroke();
  var px=hero?bx+bw-ph-8:bx+8;tdPortrait(L,px,by+8,ph,ph);
  var tx=hero?bx+16:bx+ph+22,tw=bw-ph-40;
  ctx.textAlign="left";ctx.textBaseline="alphabetic";
  ctx.font="900 "+Math.round(Math.min(15,ph*0.18))+"px system-ui";ctx.fillStyle=L.col||(hero?"#4fc3ff":"#ff9e40");ctx.fillText((L.name||"").toUpperCase(),tx,by+26);
  var fs=Math.round(Math.min(17,ph*0.2));ctx.font="600 "+fs+"px system-ui";while(fs>10&&tdWrap(L.txt,tw).length>3){fs--;ctx.font="600 "+fs+"px system-ui";}ctx.fillStyle="#fff3e0";
  var lines=tdWrap(L.txt.slice(0,Math.floor(D.ch)),tw),i;for(i=0;i<lines.length&&i<3;i++)ctx.fillText(lines[i],tx,by+28+fs*1.28*(i+1));
  if(D.ch>=L.txt.length){var bl=0.5+0.5*Math.sin(D.t*6);ctx.globalAlpha=a*(0.5+0.5*bl);ctx.fillStyle="#ffd180";ctx.beginPath();var ax=hero?bx+bw-ph-22:bx+bw-18,ay=by+bh-14;ctx.moveTo(ax-6,ay-4);ctx.lineTo(ax+6,ay-4);ctx.lineTo(ax,ay+3);ctx.closePath();ctx.fill();ctx.globalAlpha=a;}
  var R=tdDlgSkipRect();ctx.fillStyle="rgba(0,0,0,0.55)";roundRect(ctx,R.x,R.y,R.w,R.h,8);ctx.fill();ctx.strokeStyle="rgba(255,255,255,0.35)";ctx.lineWidth=1;roundRect(ctx,R.x,R.y,R.w,R.h,8);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="800 12px system-ui";ctx.textAlign="center";ctx.fillText("SALTAR ▸▸",R.x+R.w/2,R.y+R.h/2+4);
  ctx.globalAlpha=a*0.55;ctx.font="11px system-ui";ctx.textAlign="center";ctx.fillText("Toca para continuar",SW/2,by-6);
  ctx.restore();
}
/* ---------- story lines (Korvath kidnapped Yoshi; the three guards taunt the hero and drop hints) ---------- */
function tdHeroName(){var p=game.player,h=null;try{h=(typeof HEROES!=="undefined"&&HEROES.filter?HEROES.filter(function(o){return o.id===p.hero;})[0]:null);}catch(e){}return (h&&h.name)||"Tú";}
var TD_DLG={
  cerbero:{intro:[["boss","¡GRRR! Huelo a humano… Korvath dijo que vendrías a por el chucho."],["hero","¿Dónde está Yoshi? ¡Devuélvemelo ahora mismo!"],["boss","Tres cabezas, tres guardianes. Para llegar a él tendrás que pasar por todos. ¡A COMER!"]],
           win:[["boss","Grrr… el perro… ya no ladra como antes… Korvath lo está cambiando…"],["boss","La Carcelera guarda la llave de su celda… buena suerte… je…"]]},
  carcelera:{intro:[["boss","Así que tú eres quien ha callado a mi perrito de tres cabezas."],["hero","Dame la llave de la celda de Yoshi."],["boss","¿La llave? Te daré algo mejor: tus propias cadenas. De mi prisión no escapa NADIE."]],
           win:[["boss","Imposible… Llegas tarde, ingenuo. La celda ya está vacía."],["boss","Korvath se lo llevó a la Forja. El Behemot vigila el camino…"]]},
  behemot:{intro:[["boss","HRRROOOM… Pequeño héroe. El fuego de Korvath ya arde en el corazón de tu perro."],["hero","¡Aparta, montaña! Sé que Yoshi está ahí detrás."],["boss","Lo verás… si sobrevives a mi magma."]],
           win:[["boss","La montaña… cae… Tu perro te espera bajo el templo…"],["boss","…pero ya no es el Yoshi que conoces. Ronda diez. Korvath te espera."]]}
};
function tdLines(key,kind){
  var S=W3_BOSS[key],hn=tdHeroName();
  return TD_DLG[key][kind].map(function(l){return l[0]==="hero"?{who:"hero",name:hn,txt:l[1],col:"#4fc3ff"}:{who:"boss",name:S.name,txt:l[1],spr:S.spr,col:"#ff9e40",zoom:key==="behemot"?2.1:2.5};});
}
/* ---------- round flow ---------- */
(function(){
  var _sg=startGame;startGame=function(){tdResetRun();var r=_sg.apply(this,arguments);if(tdOn())tdLoad();return r;};
  var _ct=createTitleState;createTitleState=function(){tdResetRun();TDLG=null;return _ct.apply(this,arguments);};
  var _bc=beginCombat;
  beginCombat=function(){
    if(tdOn()&&TD.rounds[game.wave]!=null&&TD.inside<0&&tdReady()&&typeof w3Ready==="function"&&w3Ready())return tdUnlock(TD.rounds[game.wave]);
    return _bc.apply(this,arguments);
  };
  var _wc=onWaveCleared;
  onWaveCleared=function(){
    if(tdOn()&&TD.inside>=0)return;
    if(tdOn()&&TD.open>=0)return;
    return _wc.apply(this,arguments);
  };
  TD._waveCleared=function(){return _wc.apply(this,arguments);};
})();
function tdUnlock(i){
  var p=game.player;tdPlaceDoors();
  TD.open=i;TD.won=0;TD.openT=0;TD.winT=-1;
  p.invuln=Math.max(p.invuln,0.9);game.state="playing";game.spawnTimer=0.6;game.graceT=1.4;game.bossSpawned=0;
  if(game.spawnQueue)game.spawnQueue=game.spawnQueue.slice(0,Math.ceil(game.spawnQueue.length*0.45));
  game.message="¡La "+TD.doors[i].n+" se ha abierto! Ve al templo";game.messageTimer=4.6;
  sfx("portal",0.8);sfx("sting",0.7);shake(5);try{w3Sfx("w3_rumble",0.8);}catch(e){}
}
function tdClear(){
  var p=game.player;
  game.events=[];game.spawnQueue=[];game.zombies=[];game.bullets.length=0;game.projectiles.length=0;if(game.grenades)game.grenades.length=0;
  if(game.lasers)game.lasers.length=0;if(game.bolts)game.bolts.length=0;game.portals=[];if(game.particles)game.particles.length=0;if(game.acids)game.acids.length=0;
  if(typeof clearFireFx==="function")clearFireFx();game.w3fire=[];W3B.fx=[];
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopGigante==="function"&&p.giantT>0)stopGigante(p);if(typeof stopCombatLoops==="function")stopCombatLoops();
  game.boss=null;game.colossus=null;game.home=null;game.gorgon=null;game.bossFight=0;
}
function tdStartTrans(kind){
  var p=game.player,i=kind==="in"?TD.open:TD.inside,T={kind:kind,i:i,t:0,swapped:0};
  if(kind==="in"){var d=TD.doors[i];T.px=d.x;T.py=d.ly+2;T.fx=d.lx;T.fy=d.ly+6;}
  else{var D=W3D_DATA[i];T.px=D.exit.x;T.py=D.exit.y+6;T.fx=D.exit.x;T.fy=D.exit.y;}
  TD.trans=T;game.state="td_trans";p.vx=p.vy=0;p.dashT=0;p.knockT=0;
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopCombatLoops==="function")stopCombatLoops();
  try{w3Sfx("w3_rumble",0.7);}catch(e){}sfx("whoosh",0.7);
}
function tdEnter(i){
  var p=game.player,D=W3D_DATA[i];
  tdClear();
  TD.park={v:W3.vents,a:W3.altars};W3.vents=[];W3.altars=[];
  HELL.building=1;MAP_DATA=D;ART.arena=TD.img[i];
  try{buildMap(31+i);}finally{HELL.building=0;}
  map.isCabin=1;map.world=3;map.chunks={};map.dirty=1;
  TD.inside=i;TD.won=0;TD.wonT=0;TD.winT=-1;
  p.x=D.start.x;p.y=D.start.y+16;p.vx=p.vy=0;p.aimAng=p.facing=-1.57;if(p.faceAng!=null)p.faceAng=-1.57;if(p.bodyAng!=null)p.bodyAng=-1.57;
  if(p.dog){p.dog.x=p.x+10;p.dog.y=p.y+8;}
  game.camX=p.x;game.camY=p.y-30;cabCam(game.camX,game.camY,1);
  updateFlow(p.x,p.y);game.graceT=1e9;game.spawnTimer=99;
}
function tdLeave(i){
  var p=game.player,d=TD.doors[i];
  tdClear();
  ART.arena=W3.img;MAP_DATA=W3_DATA;TD.inside=-1;
  if(TD.park){W3.vents=TD.park.v;W3.altars=TD.park.a;TD.park=null;}
  buildMap(((Math.random()*1e9)|0)^Date.now());
  p.x=d.x;p.y=d.y+4;p.vx=p.vy=0;try{resolveCircle(p);}catch(e){}p.aimAng=p.facing=1.57;if(p.faceAng!=null)p.faceAng=1.57;if(p.bodyAng!=null)p.bodyAng=1.57;
  if(p.dog){p.dog.x=p.x+10;p.dog.y=p.y+8;}
  game.camX=p.x;game.camY=p.y;cabCam(game.camX,game.camY,1);
  updateFlow(p.x,p.y);
}
function tdTransUpdate(dt){
  var T=TD.trans,p=game.player,base=cabBase(),k=1-Math.exp(-6*dt);T.t+=dt;
  if(!T.swapped){
    p.x+=(T.px-p.x)*Math.min(1,5*dt);p.y+=(T.py-p.y)*Math.min(1,5*dt);p.anim=(p.anim||0)+dt*8;p.legPh=(p.legPh||0)+dt*8;
    var ang=T.kind==="in"?-1.57:1.57;p.aimAng=p.facing=ang;if(p.faceAng!=null)p.faceAng=ang;if(p.bodyAng!=null)p.bodyAng=ang;
    hellSetView(base*(1-0.4*smooth01(T.t/0.85)));
    cabCam(T.fx,T.fy-10,k);
    if(Math.random()<0.7)addParticle(T.fx+rand(-14,14),T.fy+rand(-6,6),Math.random()<0.5?"#ff6d00":"#ffd180",0.6,rand(-20,20),rand(-60,-20),rand(2,4),3);
    if(T.t>=1.05){T.swapped=1;T.t0=T.t;
      if(T.kind==="in")tdEnter(T.i);else tdLeave(T.i);
      hellSetView(base*0.62);T.px=p.x;T.py=T.kind==="in"?p.y-18:p.y+14;sfx("whoosh",0.6);
    }
  }else{
    var u=(T.t-T.t0)/0.8;
    p.x+=(T.px-p.x)*Math.min(1,4*dt);p.y+=(T.py-p.y)*Math.min(1,4*dt);p.anim=(p.anim||0)+dt*8;p.legPh=(p.legPh||0)+dt*8;
    hellSetView(base*(0.62+0.38*smooth01(u)));
    cabCam(p.x,p.y-(T.kind==="in"?40:0),1-Math.exp(-8*dt));
    if(u>=1){hellSetView(base);TD.trans=null;if(T.kind==="in")tdBossStart(T.i);else tdFinishRound(T.i);}
  }
  if(typeof updateFX==="function")updateFX(dt);
}
function tdBossStart(i){
  var D=W3D_DATA[i],key=TD.doors[i].key,S=W3_BOSS[key],p=game.player;
  var z=w3bSpawn(key,D.boss.x,D.boss.y);z.face=p.x<z.x?-1:1;z.aimAng=Math.atan2(p.y-z.y,p.x-z.x);
  game.graceT=1e9;game.spawnQueue=[];W3B.fx=[];
  game.zombies.push(z);game.boss=z;game.bossSpawned=1;game.bossFight=0;z.phase="intro";
  try{w3Sfx(key==="cerbero"?"w3_howl":key==="behemot"?"w3_quake":"w3_chain",0.9);}catch(e){}
  tdDialog(tdLines(key,"intro"),function(){
    var b=game.boss;if(!b||b.dead)return;game.zombies=game.zombies.filter(function(o){return o!==b;});
    startBoss(b,S.line,S.bab,S.pitch);startMusic(S.mus);
  },{cam:{x:z.x,y:z.y-(key==="behemot"?40:30)}});
}
function tdWin(){
  if(TD.won)return;var i=TD.inside,key=TD.doors[i].key;
  TD.won=1;TD.wonT=0;
  var j,z;for(j=0;j<game.zombies.length;j++){z=game.zombies[j];if(!z.dead&&!z.dying&&!z.isBoss)killZombie(z);}
  W3B.fx=[];game.projectiles.length=0;game.w3fire=[];
  if(game.bossFight){startMusic("play");game.bossFight=0;}
  sfx("clear",0.9);
  tdDialog(tdLines(key,"win"),function(){game.message="¡Jefe derrotado! Sal por la puerta";game.messageTimer=4;TD.wonT=0;});
}
function tdFinishRound(i){
  var p=game.player;TD.open=-1;TD.beat[i]=1;
  try{var w=PROF.worlds&&PROF.worlds.w3;if(w){if(!w.doors)w.doors={};w.doors[TD.doors[i].key]=(w.doors[TD.doors[i].key]|0)+1;profSave();}}catch(e){}
  game.state="playing";p.invuln=Math.max(p.invuln,1);game.graceT=0;game.bossSpawned=1;
  TD._waveCleared();
}
function tdTick(dt){
  var p=game.player,i;TD.msgT-=dt;
  if(TD.inside<0){
    TD.openT+=dt;tdPlaceDoors();
    if(TD.open>=0){var d=TD.doors[TD.open];if(dist(p.x,p.y,d.x,d.y)<17&&TD.openT>0.5&&tdReady()){tdStartTrans("in");return;}}
    for(i=0;i<3;i++){if(i===TD.open)continue;var dd=TD.doors[i];
      if(dist(p.x,p.y,dd.x,dd.y)<14&&TD.msgT<=0){game.message=TD.beat[i]?"Ya has vencido aquí":"Cerrada… aún no te toca";game.messageTimer=1.6;TD.msgT=3;sfx("click",0.5);}}
    return;
  }
  var D=W3D_DATA[TD.inside];
  if(TD.winT>=0){TD.winT-=dt;if(TD.winT<0){TD.winT=-1;tdWin();return;}}
  if(TD.won){TD.wonT+=dt;if(dist(p.x,p.y,D.exit.x,D.exit.y)<20&&TD.wonT>0.6){tdStartTrans("out");return;}}
  else if(dist(p.x,p.y,D.exit.x,D.exit.y)<20&&TD.msgT<=0){game.message="¡Cerrado! Derrota al jefe para salir";game.messageTimer=1.6;TD.msgT=2.5;sfx("click",0.5);}
}
/* ---------- drawing ---------- */
function tdDrawDoorAnim(){
  var T=TD.trans;if(!T||T.swapped||T.kind!=="in")return;var t=T.t,sc=layout.scale,d=TD.doors[T.i],s=toScreen(d.lx,d.ly),op=smooth01((t-0.1)/0.6);
  var dw=11*sc,dh=15*sc;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.4+0.6*op;
  ctx.drawImage(glowSpr(d.col),s.x-(16+20*op)*sc,s.y-dh/2-(16+20*op)*sc,(32+40*op)*sc,(32+40*op)*sc);
  var g=ctx.createLinearGradient(0,s.y-dh,0,s.y);g.addColorStop(0,"rgba(255,61,0,0)");g.addColorStop(1,"rgba(255,214,128,0.9)");ctx.fillStyle=g;ctx.fillRect(s.x-dw/2*(0.4+0.6*op),s.y-dh,dw*(0.4+0.6*op),dh);ctx.restore();
}
function tdDrawGround(){
  tdDrawDoorAnim();
  var t=game.time||0,sc=layout.scale,s,i;
  if(TD.inside<0){
    for(i=0;i<3;i++){var d=TD.doors[i],on=i===TD.open&&!TD.trans;if(!on&&!TD.beat[i])continue;if(!onScreen(d.x,d.y,60))continue;
      if(TD.beat[i]&&!on){s=toScreen(d.lx,d.ly);ctx.save();ctx.globalAlpha=0.5;ctx.fillStyle="#1b0a06";ctx.fillRect(s.x-5*sc,s.y-13*sc,10*sc,13*sc);ctx.restore();continue;}
      var pu=0.5+0.5*Math.sin(t*4);s=toScreen(d.lx,d.ly);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5+0.4*pu;var gs=(20+7*pu)*sc;ctx.drawImage(glowSpr(d.col),s.x-gs,s.y-gs*1.2,gs*2,gs*2);
      s=toScreen(d.x,d.y);ctx.globalAlpha=0.5+0.4*pu;ctx.strokeStyle=d.col;ctx.lineWidth=2.2*sc;var rr=(10+4*pu)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,rr,rr*CFG.YSCALE,0,0,7);ctx.stroke();ctx.restore();}
    return;
  }
  var D=W3D_DATA[TD.inside];
  /* exit: molten iron bars + padlock until the boss falls, then they sink and glow */
  s=toScreen(D.exit.x,D.exit.y);var bw=40*sc,bh=28*sc,up=TD.won?clamp(TD.wonT/0.6,0,1):0;
  ctx.save();
  if(up<1){ctx.globalAlpha=1-up;var by=s.y-bh+up*20*sc;
    for(i=0;i<7;i++){var bx=s.x-bw/2+i*bw/6-1.5*sc,g=ctx.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,"#3a3a3a");g.addColorStop(0.75,"#5d2a1a");g.addColorStop(1,"#ff6d00");ctx.fillStyle=g;ctx.fillRect(bx,by,3.2*sc,bh);}
    ctx.fillStyle="#2b2b2b";ctx.fillRect(s.x-bw/2-2*sc,by+bh*0.25,bw+4*sc,2.6*sc);ctx.fillRect(s.x-bw/2-2*sc,by+bh*0.7,bw+4*sc,2.6*sc);
    if(!TD.won){ctx.fillStyle="#ffb300";ctx.strokeStyle="#5d3a00";ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(s.x,by+bh*0.42,3.2*sc,Math.PI,0);ctx.stroke();roundRect(ctx,s.x-4*sc,by+bh*0.42,8*sc,7*sc,1.5*sc);ctx.fill();ctx.stroke();}}
  if(TD.won){var pg=0.5+0.5*Math.sin(t*5);ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.35+0.3*pg;var eg=26*sc;ctx.drawImage(glowSpr("#69f0ae"),s.x-eg,s.y-eg*1.2,eg*2,eg*2);}
  ctx.restore();
}
function tdDrawOver(){
  if(game.state!=="playing")return;
  if(TD.inside<0&&TD.open>=0){var d=TD.doors[TD.open];drawPortalArrow(d.x,d.y-6,"#ffd54f");}
  else if(TD.inside>=0&&TD.won&&TD.wonT>0){var D=W3D_DATA[TD.inside];drawPortalArrow(D.exit.x,D.exit.y,"#69f0ae");}
}
function tdDrawTrans(){
  var T=TD.trans;if(!T)return;var t=T.t,sc=layout.scale,maxR=Math.hypot(SW,SH)*0.6,col=T.kind==="in"?TD.doors[T.i].col:"#69f0ae";
  if(!T.swapped){var s=toScreen(T.fx,T.fy),u=clamp((t-0.71)/0.34,0,1);
    if(u>0)cabIris(s.x,s.y-10*sc,(1-smooth01(u))*maxR,col);
    if(T.kind==="in"&&u>0.5)cabTitleCard(TD.title[T.i].toUpperCase(),TD.sub[T.i],clamp((u-0.5)*2.5,0,1));}
  else{var p=game.player,ps=toScreen(p.x,p.y),u2=clamp((T.t-T.t0)/0.8,0,1);
    cabIris(ps.x,ps.y-14*sc,smooth01(u2)*maxR,col);
    if(T.kind==="in"&&u2<0.6)cabTitleCard(TD.title[T.i].toUpperCase(),TD.sub[T.i],clamp(1-u2/0.6,0,1));}
}
function tdDrawMinimap(){
  if(!game||game.state!=="playing")return;var R=cabMinimapRect(),tx,ty,col,t=game.time||0;
  if(TD.inside<0&&TD.open>=0){var d=TD.doors[TD.open];tx=d.x;ty=d.y;col="#ffd54f";}
  else if(TD.inside>=0&&TD.won){var D=W3D_DATA[TD.inside];tx=D.exit.x;ty=D.exit.y;col="#69f0ae";}else return;
  var x=R.x+tx*R.w/CFG.MAP_W,y=R.y+ty*R.h/CFG.MAP_H,pu=0.5+0.5*Math.sin(t*6);
  ctx.save();ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.globalAlpha=0.5+0.5*pu;ctx.beginPath();ctx.arc(x,y,4+3*pu,0,7);ctx.stroke();
  ctx.globalAlpha=1;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y-1);ctx.lineTo(x-3.5,y-7);ctx.lineTo(x+3.5,y-7);ctx.closePath();ctx.fill();ctx.restore();
}
/* ---------- hooks ---------- */
(function(){
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){
    if(game&&game.player){var st=game.state;
      if(st==="td_dlg"){tdDlgUpdate(dt);return 1;}
      if(tdOn()){
        if(st==="td_trans"){tdTransUpdate(dt);return 1;}
        if(st==="playing"){tdTick(dt);if(game.state!=="playing")return 1;}
      }
    }
    return _pre.apply(this,arguments);
  };
  var _kz=killZombie;
  killZombie=function(z){
    var was=z&&!z.dying&&!z.dead&&z.w3b&&TD.inside>=0&&tdOn();
    var r=_kz.apply(this,arguments);
    if(was&&z.dying&&TD.winT<0&&!TD.won)TD.winT=1.15;
    return r;
  };
  var _za=zoneAt;zoneAt=function(x,y){if(tdOn()&&TD.inside>=0)return {k:"path",name:TD.title[TD.inside]};return _za.apply(this,arguments);};
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(tdOn()&&game&&game.player&&(TD.inside>=0||TD.open>=0||TD.trans||Object.keys(TD.beat).length))tdDrawGround();return r;};
  var _hds=hellDrawScreen;hellDrawScreen=function(){
    if(game){var st=game.state;
      if(st==="td_dlg"){tdDlgDraw();return 1;}
      if(tdOn()){if(st==="td_trans"){tdDrawTrans();return 1;}if(TD.inside>=0||TD.open>=0)tdDrawOver();}
    }
    return _hds.apply(this,arguments);
  };
  var _mm=drawMinimap;drawMinimap=function(){var r=_mm.apply(this,arguments);try{if(tdOn())tdDrawMinimap();}catch(e){}return r;};
  window.addEventListener("pointerdown",function(e){
    if(!game)return;
    if(game.state==="td_dlg"){e.stopPropagation();e.preventDefault();
      var c=typeof canvas!=="undefined"&&canvas.getBoundingClientRect?canvas.getBoundingClientRect():{left:0,top:0,width:SW,height:SH},x=(e.clientX-c.left)*SW/c.width,y=(e.clientY-c.top)*SH/c.height,R=tdDlgSkipRect();
      if(x>=R.x-6&&x<=R.x+R.w+6&&y>=R.y-6&&y<=R.y+R.h+6)tdDlgEnd();else tdDlgNext();}
    else if(game.state==="td_trans"){e.stopPropagation();e.preventDefault();}
  },true);
  window.addEventListener("keydown",function(e){
    if(!game||game.state!=="td_dlg")return;
    if(e.key==="Escape"){tdDlgEnd();e.stopPropagation();e.preventDefault();}
    else if(e.key===" "||e.key==="Enter"){tdDlgNext();e.stopPropagation();e.preventDefault();}
  },true);
})();
/* test hooks */
window.__td={state:function(){var b=game&&game.boss;return{open:TD.open,inside:TD.inside,won:TD.won,trans:!!TD.trans,dlg:TDLG?{i:TDLG.i,n:TDLG.lines.length}:null,ready:tdReady(),st:game&&game.state,
  boss:b&&b.w3b?{k:b.w3b,hp:b.hp,max:b.maxHp,x:b.x,y:b.y,st:b.st,dying:!!b.dying}:null,beat:Object.keys(TD.beat).length,mapW:CFG.MAP_W};},
  target:function(){if(TD.inside<0&&TD.open>=0)return TD.doors[TD.open];if(TD.inside>=0&&TD.won)return W3D_DATA[TD.inside].exit;return null;},
  doors:TD.doors,next:tdDlgNext,skip:tdDlgEnd};
