/* v23.2 — YOSHI FINAL BOSS REWORK (CVBZ-11).
   Round 10 of World 3 no longer happens on the temple map:
     1. EARTHQUAKE (yc_quake): the screen shakes, glowing cracks spread across the painted map (overlay only — the
        painted ground is never replaced), the floor breaks under the hero and he falls.
     2. FALL (yc_fall): he drops into the Caverna del Abismo (painted volcanic cave, traced collision, YC_DATA).
     3. YOSHI (w3_cine "ent"): the existing chained-Yoshi → Korvath → transformation cinematic, re-centred on the altar.
     4. DIALOGUE (td_dlg, portraits, skippable): Korvath taunts, the hero answers.
     5. PORTAL (yc_portal): a portal opens and ALL the other heroes (Eric, Tro, Mr., Gompa, Neizan minus the one you
        play) arrive as AI allies, on an epic CC0 theme (assets/mus2/allies.mp3).
     6. FIGHT: allies path/strafe around Yoshi in spread slots, dodge telegraphs / fireballs / fire pools, kite when
        targeted, melee heroes hit-and-run, everyone uses their real weapon (fireWeapon under a scoped game.player swap
        so damage, crits and Superataque charge are credited to the ally) and a hero-flavoured Superataque when charged.
        Yoshi picks targets among the hero and the allies; downed allies get back up after a few seconds.
        No friendly fire (allies only ever hurt zombies). Yoshi's HP is scaled by the number of allies.
     7. Purification, "¡TERCER MUNDO COMPLETADO!", the next-world card and the end screen are unchanged.
   Only runs when WORLD.cur===3. No save changes. */
var YC={img:null,loading:0,inside:0,q:null,fall:null,portal:null,fight:0,allies:[],hpMul:1,tgt:null,tgtT:0,stats:null,ent:0};
var YC_ROLE={classic:{pref:150,melee:0,col:"#ffd54f"},trueno:{pref:140,melee:0,col:"#82b1ff"},neizan:{pref:125,melee:0,col:"#ff8a65"},gompa:{pref:105,melee:0,col:"#a5d6a7"},mr:{pref:44,melee:1,col:"#ce93d8"}};
function ycOn(){return typeof WORLD!=="undefined"&&WORLD.cur===3&&typeof YC_DATA!=="undefined";}
function ycLoad(){if(YC.loading||YC.img)return;YC.loading=1;var tries=0;(function go(){var im=new Image();im.onload=function(){YC.img=im;YC.loading=0;};im.onerror=function(){if(++tries<4)setTimeout(go,1200*tries);else YC.loading=0;};im.src="assets/env/w3_cave.webp?v=27.0";})();}
function ycReady(){return !!(YC.img&&typeof w3Ready==="function"&&w3Ready());}
function ycReset(){
  if(YC.inside&&typeof W3!=="undefined"&&W3.img&&typeof ART!=="undefined"){ART.arena=W3.img;if(typeof W3_DATA!=="undefined")MAP_DATA=W3_DATA;}
  if(YC.park&&typeof W3!=="undefined"){W3.vents=YC.park.v;W3.altars=YC.park.a;}
  YC.inside=0;YC.q=null;YC.fall=null;YC.portal=null;YC.fight=0;YC.allies=[];YC.tgt=null;YC.park=null;YC.ent=0;YC.stats=null;
  if(game&&game.player){game.player.scale=game.player._ycScale||game.player.scale;game.player.airH=0;}
}
function ycHeroName(id){var h=HEROES.filter(function(o){return o.id===id;})[0];return (h&&h.name)||id;}
function ycWith(a,fn){var sp=game.player;game.player=a;try{return fn();}finally{game.player=sp;}}
/* ---------- 1. earthquake on the temple map ---------- */
function ycQuakeStart(){
  var p=game.player,i;
  YC.warm=HEROES.map(function(h){return h.id;}).filter(function(id){return id!==p.hero&&id!=="wajallo"&&id!=="capitanpf";}).slice(0,4); /* pre-cut the allies' sprites during the cinematics */
  game.spawnQueue=[];game.graceT=1e9;for(i=0;i<game.zombies.length;i++)game.zombies[i].dead=1;game.zombies=[];
  game.projectiles.length=0;game.w3fire=[];W3B.fx=[];if(typeof clearFireFx==="function")clearFireFx();
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopGigante==="function"&&p.giantT>0)stopGigante(p);if(typeof stopCombatLoops==="function")stopCombatLoops();
  p.vx=p.vy=0;p._ycScale=p.scale||1;
  /* cracks: jagged branches from under the hero, grown over 2.6 s */
  var C=[],n=9,seed=Math.random()*9;
  for(i=0;i<n;i++){var a=i*6.283/n+rand(-0.25,0.25),len=rand(150,260),pts=[[p.x,p.y]],x=p.x,y=p.y,k,segs=10;
    for(k=1;k<=segs;k++){a+=rand(-0.45,0.45);var sl=len/segs;x+=Math.cos(a)*sl;y+=Math.sin(a)*sl*0.8;pts.push([x,y]);
      if(k===4||k===7){var b=a+(Math.random()<0.5?1:-1)*rand(0.6,1.1),bx=x,by=y,bp=[[bx,by]],q;for(q=0;q<4;q++){b+=rand(-0.4,0.4);bx+=Math.cos(b)*sl*0.8;by+=Math.sin(b)*sl*0.65;bp.push([bx,by]);}C.push({pts:bp,d0:0.25+k*0.11+i*0.03,w:0.6});}}
    C.push({pts:pts,d0:0.25+i*0.04,w:1});}
  YC.q={t:0,x:p.x,y:p.y,cracks:C,hole:0,fade:0,seed:seed};
  game.state="yc_quake";game.message=null;
  try{v231Fetch("b_allies");}catch(e){}
  try{startMusic("thanos");}catch(e){}
  w3Sfx("w3_rumble",1);
}
function ycQuakeUpdate(dt){
  var Q=YC.q,p=game.player,t=(Q.t+=dt),base=w3Base();
  hellSetView(base*(1-0.14*smooth01(t/2.5)));
  w3Cam(Q.x,Q.y-10,1-Math.exp(-4*dt));
  p.vx=p.vy=0;p.anim=(p.anim||0)+dt*2;
  if(t<3.0){var u=t/3;if(Math.random()<0.25+0.5*u)shake(2+9*u);
    if(Math.random()<0.5+u){var dx=rand(-140,140),dy=rand(-90,90);addParticle(p.x+dx,p.y+dy,Math.random()<0.6?"#5d4037":"#8d6e63",0.7,rand(-15,15),rand(-30,-5),rand(2,5),3);}}
  if(t>0.15&&!Q.s1){Q.s1=1;w3Sfx("w3_quake",1);}
  if(t>0.9&&!Q.s2){Q.s2=1;w3Sfx("w3_rumble",1);Q.bub="¿¡Qué está pasando!?";Q.bubT=0;}
  if(t>1.6&&!Q.s3){Q.s3=1;w3Sfx("w3_laugh",0.8);}
  if(t>2.4&&Q.bub){Q.bub="";}
  if(t>=2.9&&!Q.brk){Q.brk=1;shake(18);sfx("explode",1);w3Sfx("w3_erupt",0.9);
    for(var i=0;i<26;i++){var a=Math.random()*6.283;addParticle(p.x+Math.cos(a)*18,p.y+Math.sin(a)*12,i%3?"#4e342e":"#ff6d00",0.9,Math.cos(a)*rand(80,200),rand(-260,-80),rand(4,9),3);}}
  if(t>2.9)Q.hole=Math.min(1,(t-2.9)/0.35);
  if(t>3.25){var f=smooth01((t-3.25)/0.8);p.airH=-46*f*f;p.scale=Q.x?p._ycScale*(1-0.55*f):p.scale;if(!Q.fs){Q.fs=1;sfx("whoosh",0.9);}}
  if(Q.bub)Q.bubT+=dt;
  Q.fade=clamp((t-3.6)/0.55,0,1);
  if(typeof updateFX==="function")updateFX(dt);
  if(t>=4.25)ycEnterCave();
}
function ycDrawCracks(){
  var Q=YC.q;if(!Q)return;var t=Q.t,sc=layout.scale,i,j,c;
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  for(i=0;i<Q.cracks.length;i++){c=Q.cracks[i];var g=clamp((t-c.d0)/1.9,0,1);if(g<=0)continue;var m=c.pts.length-1,end=g*m;
    ctx.beginPath();for(j=0;j<=m&&j<=Math.ceil(end);j++){var P=c.pts[j],x=P[0],y=P[1];if(j>end){var A=c.pts[j-1],u=end-(j-1);x=A[0]+(x-A[0])*u;y=A[1]+(y-A[1])*u;}var s=toScreen(x,y);if(j)ctx.lineTo(s.x,s.y);else ctx.moveTo(s.x,s.y);}
    ctx.strokeStyle="rgba(10,3,1,0.92)";ctx.lineWidth=(4.6*c.w+1.2)*sc;ctx.stroke();
    var gl=0.55+0.45*Math.sin(t*9+i);ctx.strokeStyle="rgba(255,"+(60+Math.round(50*gl))+",10,"+(0.5+0.4*gl)+")";ctx.lineWidth=(1.3*c.w+0.5)*sc;ctx.stroke();}
  if(Q.hole>0){var s0=toScreen(Q.x,Q.y),R=46*Q.hole*sc;
    var hg=ctx.createRadialGradient(s0.x,s0.y,R*0.15,s0.x,s0.y,R);hg.addColorStop(0,"#000");hg.addColorStop(0.75,"#140402");hg.addColorStop(0.92,"#ff6d00");hg.addColorStop(1,"rgba(255,109,0,0)");
    ctx.fillStyle=hg;ctx.beginPath();ctx.ellipse(s0.x,s0.y,R,R*CFG.YSCALE,0,0,7);ctx.fill();}
  ctx.restore();
}
function ycDrawQuakeOver(){
  var Q=YC.q;if(!Q)return;var sc=layout.scale;hellLetterbox(clamp(Q.t/0.5,0,1));
  if(Q.bub){var p=game.player,s=toScreen(p.x,p.y);cabBubble(s.x,s.y-w3SprH(1.1)-6*sc,Q.bub,Math.min(1.4,Math.max(0.9,sc*0.9)),Q.bubT<0.15?0.6+0.4*Q.bubT/0.15:1,"#1565c0");}
  if(Q.fade>0){ctx.fillStyle="rgba(0,0,0,"+Q.fade+")";ctx.fillRect(0,0,SW,SH);}
}
/* ---------- 2. the cave ---------- */
function ycEnterCave(){
  var p=game.player,D=YC_DATA;
  YC.q=null;YC.park={v:W3.vents,a:W3.altars};W3.vents=[];W3.altars=[];
  HELL.building=1;MAP_DATA=D;ART.arena=YC.img;try{buildMap(41);}finally{HELL.building=0;}
  map.isCabin=1;map.world=3;map.chunks={};map.dirty=1;YC.inside=1;
  p.scale=p._ycScale||1;p.airH=220;p.x=D.start.x;p.y=D.start.y;p.vx=p.vy=0;p.aimAng=p.facing=-1.57;if(p.faceAng!=null)p.faceAng=-1.57;if(p.bodyAng!=null)p.bodyAng=-1.57;
  if(p.dog){p.dog.x=p.x+10;p.dog.y=p.y+8;}
  game.camX=p.x;game.camY=p.y-20;cabCam(game.camX,game.camY,1);updateFlow(p.x,p.y);
  YC.fall={t:0};game.state="yc_fall";hellSetView(w3Base()*0.8);
}
function ycFallUpdate(dt){
  var F=YC.fall,p=game.player,t=(F.t+=dt);
  var u=clamp(t/0.85,0,1);p.airH=220*(1-u*u);
  cabCam(p.x,p.y-20,1-Math.exp(-6*dt));
  if(u>=1&&!F.land){F.land=1;p.airH=0;shake(16);sfx("stomp",1);sfx("explode",0.6);
    for(var i=0;i<24;i++){var a=Math.random()*6.283;addParticle(p.x+Math.cos(a)*10,p.y+Math.sin(a)*6,i%2?"#6d4c41":"#ffab40",0.7,Math.cos(a)*rand(90,190),Math.sin(a)*rand(40,90)-30,rand(4,8),3);}}
  if(t<1.4&&Math.random()<0.4)addParticle(p.x+rand(-60,60),p.y-rand(60,140),"#5d4037",0.9,0,rand(60,140),rand(2,4),3);
  if(typeof updateFX==="function")updateFX(dt);
  if(t>=1.7){YC.fall=null;ycYoshiIntro();}
}
function ycDrawFallOver(){var F=YC.fall;if(!F)return;hellLetterbox(1);var a=clamp(1-F.t/0.45,0,1);if(a>0){ctx.fillStyle="rgba(0,0,0,"+a+")";ctx.fillRect(0,0,SW,SH);}
  if(F.t>0.9&&F.t<1.7){var k=clamp((F.t-0.9)/0.25,0,1)*clamp((1.7-F.t)/0.3,0,1);cabTitleCard("CAVERNA DEL ABISMO","Bajo el Templo… algo respira",k);}}
/* ---------- 3. Yoshi's chained → transformation cinematic (30_w3bosses "ent"), re-centred on the cave altar ---------- */
function ycYoshiIntro(){
  var D=YC_DATA,p=game.player,bx=D.boss.x,by=D.boss.y;
  var z=w3bSpawn("yoshi",bx,by);z.cute=1;z.mutP=0;z.chained=1;z.face=1;z.st="cine";
  game.zombies.push(z);game.boss=z;game.bossSpawned=1;game.bossFight=0;
  W3B.korv={x:bx,y:by-32,a:0,lift:0};
  W3B.cine={k:"ent",t:0,skip:!!(PROF.cine&&PROF.cine.w3ent),bub:"",bubT:0,who:0,flash:0,iris:1};
  YC.ent=1;game.state="w3_cine";hellSetView(w3Base());
}
/* lines after the transformation */
function ycIntroLines(){
  var hn=ycHeroName(game.player.hero),K={who:"korv",name:"KORVATH",spr:"w3_korvath_f",col:"#e040fb",zoom:2.3},Y={who:"yoshi",name:"YOSHI INFERNAL",spr:"yoshi_demon_f",col:"#ff1744",zoom:2.4,sfx:"w3_roar"},H={who:"hero",name:hn,col:"#4fc3ff"};
  function L(o,t){var r={};for(var k in o)r[k]=o[k];r.txt=t;return r;}
  return [L(K,"¡Bienvenido a mi guarida, héroe! Has caído justo donde yo quería."),L(H,"¡Korvath! ¡Devuélveme a Yoshi ahora mismo!"),
    L(K,"¿Devolvértelo? Ya no es tu perro: es MI bestia. ¡Yoshi, despedázalo!"),L(Y,"¡GRRRAAAOOOOH!"),
    L(H,"Yoshi… sé que sigues ahí dentro. No pienso rendirme."),L(K,"¿Tú solo contra mi bestia infernal? ¡Ja, ja, ja! Estás perdido.")];
}
/* ---------- 5. portal + allies ---------- */
function ycPortalPos(){var p=game.player,D=YC_DATA;var x=clamp(p.x,D.w*0.3,D.w*0.7),y=Math.min(D.h-90,p.y+70);if(sampleSDF(x,y)<40){x=D.center.x;y=D.center.y+70;}return {x:x,y:y};}
function ycMakeAlly(id,i,n,P){
  var a=createPlayer();applyHero(a,id);a.isAlly=1;a.idx=i;a.name=ycHeroName(id);a.role=YC_ROLE[id]||YC_ROLE.classic;
  a.maxHp=Math.round(a.maxHp*1.5);a.hp=a.maxHp;a.damageMul*=1.2;a.superCd=rand(6,10);a.x=P.x;a.y=P.y;a.vx=a.vy=0;a.invuln=1.5;a.super=0;a.fireTimer=rand(0.3,0.9);
  a.slot=0;a.orbit=(i%2?1:-1)*rand(0.18,0.3);a.orbT=rand(3,6);a.anim=0;a.legPh=0;a.faceAng=1.57;a.bodyAng=1.57;a.aimAng=1.57;a.spawnT=0;a.down=0;
  a.ycSt={stuckT:0,lx:a.x,ly:a.y,chk:0,unT:0,lastA:null,flips:0,moveT:0,pathLen:0,retreatT:0,superN:0,dmg:0,hits:0,downs:0};
  return a;
}
function ycPortalStart(){
  var p=game.player,P=ycPortalPos(),ids=HEROES.map(function(h){return h.id;}).filter(function(id){return id!==p.hero&&id!=="wajallo"&&id!=="capitanpf";}).slice(0,4);
  YC.portal={t:0,x:P.x,y:P.y,ids:ids,n:0,open:0,banner:0};YC.allies=[];
  game.state="yc_portal";try{startMusic("b_allies");}catch(e){}
  w3Sfx("w3_portal",1);sfx("portal",0.9);shake(6);
}
function ycPortalUpdate(dt){
  var P=YC.portal,t=(P.t+=dt),z=game.boss,p=game.player,i;
  P.open=t<4.6?smooth01(t/0.8):1-smooth01((t-4.6)/0.5);
  var lead=0.95+0.42*(P.ids.length-1)+0.8;
  cabCam(t<lead?P.x:(P.x+p.x)/2,t<lead?P.y-30:(P.y+(z?z.y:p.y))/2-10,1-Math.exp(-3*dt));
  hellSetView(w3Base()*(t<lead?0.82:0.82+0.18*smooth01((t-lead)/0.8)));
  while(P.n<P.ids.length&&t>0.95+P.n*0.42){var a=ycMakeAlly(P.ids[P.n],P.n,P.ids.length,P);a.spawnT=0.35;YC.allies.push(a);P.n++;
    sfx("portal",0.5);sfx("whoosh",0.6);for(i=0;i<12;i++)addParticle(P.x+rand(-8,8),P.y-rand(0,30),i%2?"#b388ff":"#ffffff",0.6,rand(-120,120),rand(-160,-20),rand(3,6),3);}
  /* scripted walk out of the portal into the formation (same steering as the fight, no shooting) */
  var n=YC.allies.length;for(i=0;i<n;i++){var A=YC.allies[i],ang=-2.4+i*(4.8/Math.max(1,P.ids.length-1)),tx=p.x+Math.cos(ang)*54,ty=p.y+Math.sin(ang)*40+10;
    if(A.spawnT>0)A.spawnT=Math.max(0,A.spawnT-dt);ycSteer(A,tx,ty,0,dt,0.75);A.aimAng=A.faceAng=A.bodyAng=z?Math.atan2(z.y-A.y,z.x-A.x):-1.57;ycTickTimers(A,dt);}
  p.aimAng=p.facing=z?Math.atan2(z.y-p.y,z.x-p.x):-1.57;
  if(z){z.anim+=dt*6;z.face=p.x<z.x?-1:1;}
  if(t>lead&&!P.bn){P.bn=1;P.banner=0.001;sfx("sting",0.9);}
  if(P.banner>0)P.banner+=dt;
  if(t>lead+0.9&&!P.say&&YC.allies.length){P.say=1;var sp=YC.allies[0];P.bub={a:sp,txt:"¡No estás solo! ¡Todos a por él!",t:0};}
  if(P.bub)P.bub.t+=dt;
  if(typeof updateFX==="function")updateFX(dt);
  if(t>=lead+2.6)ycFightStart();
}
function ycDrawPortal(){
  var P=YC.portal;if(!P||P.open<=0)return;var s=toScreen(P.x,P.y),sc=layout.scale,o=P.open,t=P.t,R=34*o*sc;
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.6*o;ctx.drawImage(glowSpr("#b388ff"),s.x-R*2.2,s.y-R*2.4,R*4.4,R*3.6);ctx.restore();
  ctx.save();ctx.translate(s.x,s.y-R*0.9);ctx.scale(1,1.25);
  var g=ctx.createRadialGradient(0,0,R*0.1,0,0,R);g.addColorStop(0,"rgba(255,255,255,0.95)");g.addColorStop(0.35,"rgba(179,136,255,0.9)");g.addColorStop(0.8,"rgba(98,0,234,0.85)");g.addColorStop(1,"rgba(49,27,146,0)");
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,R*0.62,R,0,0,7);ctx.fill();
  ctx.strokeStyle="rgba(234,128,252,0.85)";ctx.lineWidth=2.5*sc;for(var k=0;k<3;k++){ctx.beginPath();ctx.ellipse(0,0,R*(0.62-k*0.13),R*(1-k*0.2),t*(2+k)*(k%2?-1:1),0.3,5.6);ctx.stroke();}
  ctx.restore();
}
function ycDrawPortalOver(){
  var P=YC.portal;if(!P)return;hellLetterbox(clamp(P.t/0.4,0,1)*(P.t>P.ids.length*0.42+3.6?clamp(1-(P.t-(P.ids.length*0.42+3.6))/0.6,0,1):1));
  var sc=layout.scale;
  for(var i=0;i<YC.allies.length;i++){var a=YC.allies[i],s=toScreen(a.x,a.y),k=clamp(1-a.spawnT/0.35,0,1);ctx.save();ctx.globalAlpha=k;ctx.font="900 "+Math.round(11*Math.min(1.3,sc))+"px system-ui";ctx.textAlign="center";ctx.lineJoin="round";ctx.strokeStyle="rgba(0,0,0,0.85)";ctx.lineWidth=3;var ny=s.y-w3SprH(1.15)-4*sc;ctx.strokeText(a.name.toUpperCase(),s.x,ny);ctx.fillStyle=a.role.col;ctx.fillText(a.name.toUpperCase(),s.x,ny);ctx.restore();}
  if(P.banner>0){var b=P.banner,a2=clamp(b/0.25,0,1)*clamp((2.6-b)/0.4,0,1),zoom=1+0.35*(1-smooth01(b/0.3));ctx.save();ctx.globalAlpha=a2;ctx.translate(SW/2,SH*0.3);ctx.scale(zoom,zoom);ctx.textAlign="center";ctx.lineJoin="round";
    ctx.font="900 "+Math.round(Math.min(40,SH*0.1))+"px system-ui";ctx.strokeStyle="rgba(0,0,0,0.9)";ctx.lineWidth=8;ctx.strokeText("¡LLEGAN LOS REFUERZOS!",0,0);var g=ctx.createLinearGradient(0,-34,0,0);g.addColorStop(0,"#ffffff");g.addColorStop(1,"#b388ff");ctx.fillStyle=g;ctx.fillText("¡LLEGAN LOS REFUERZOS!",0,0);
    ctx.font="italic 700 "+Math.round(Math.min(16,SH*0.042))+"px system-ui";ctx.lineWidth=4;var sub=YC.allies.map(function(a){return a.name;}).join(" · ");ctx.strokeText(sub,0,26);ctx.fillStyle="#ede7f6";ctx.fillText(sub,0,26);ctx.restore();}
  if(P.bub&&P.bub.t<2.2){var A=P.bub.a,s2=toScreen(A.x,A.y);cabBubble(s2.x,s2.y-w3SprH(1.15)-14*sc,P.bub.txt,Math.min(1.3,Math.max(0.85,sc*0.85)),P.bub.t<0.15?0.6+0.4*P.bub.t/0.15:1,"#4a148c");}
}
/* ---------- 6. the allied fight ---------- */
function ycFightStart(){
  var z=game.boss,p=game.player,n=YC.allies.length;YC.portal=null;
  YC.hpMul=1+0.6*n;
  if(z){z.hp=z.maxHp=Math.round(z.maxHp*YC.hpMul);z.st="idle";z.cd=1.2;z.phase="fight";}
  YC.fight=1;YC.tgt=p;YC.tgtT=3;game.state="playing";game.bossFight=1;p.invuln=Math.max(p.invuln,1.2);hellSetView(w3Base());
  YC.stats={t:0,frames:0,stuck:0,flips:0,moveT:0,downs:0,supers:0,allyDmg:0,ffHits:0,tgtAlly:0,tgtPlayer:0,minSep:999,dodges:0};
  for(var i=0;i<n;i++)YC.allies[i].slot=0;ycAssignSlots(1);
  try{startMusic("b_allies");}catch(e){}
}
function ycAlive(a){return a&&!a.down&&a.hp>0;}
function ycAssignSlots(force){
  var z=game.boss,p=game.player,L=YC.allies,n=L.length,i;if(!z||!n)return;
  var base=Math.atan2(p.y-z.y,p.x-z.x);
  for(i=0;i<n;i++){var a=L[i];if(force||a.slot===0)a.slot=base+(i+1)*6.283/(n+1);}
}
function ycTickTimers(a,dt){
  if(a.meleeSwing>0)a.meleeSwing-=dt;if(a.muzzle>0)a.muzzle-=dt;if(a.atkT>0)a.atkT=Math.max(0,a.atkT-dt);if(a.recoil>0)a.recoil-=dt*5;if(a.flash>0)a.flash-=dt;if(a.invuln>0)a.invuln-=dt;
  if(a.boltFlash>0)a.boltFlash-=dt;if(a.nzKick>0)a.nzKick=Math.max(0,a.nzKick-dt*6);if(a.backT>0)a.backT=Math.max(0,a.backT-dt);if(a.gRoarT>0)a.gRoarT=Math.max(0,a.gRoarT-dt);
}
/* smooth steering toward (tx,ty) + extra avoidance vector; velocity is low-pass filtered (no jitter) */
function ycSteer(a,tx,ty,av,dt,spdK){
  var spd=CFG.PLAYER_SPEED*(CFG.MOVE||1)*(a.speedMul||1)*(spdK||1),dx=tx-a.x,dy=ty-a.y,d=Math.sqrt(dx*dx+dy*dy)||1,vx=0,vy=0;
  if(d>5){var k=Math.min(1,d/40);vx=dx/d*spd*k;vy=dy/d*spd*k;}
  if(av){vx+=av.x*spd;vy+=av.y*spd;var m=Math.sqrt(vx*vx+vy*vy);if(m>spd*1.15){vx*=spd*1.15/m;vy*=spd*1.15/m;}}
  var f=Math.min(1,dt*9);a.vx+=(vx-a.vx)*f;a.vy+=(vy-a.vy)*f;
  var ox=a.x,oy=a.y;moveWithSlide(a,a.vx*dt,a.vy*dt);
  var mv=Math.sqrt((a.x-ox)*(a.x-ox)+(a.y-oy)*(a.y-oy)),sp=Math.sqrt(a.vx*a.vx+a.vy*a.vy);
  a.legPh=(a.legPh||0)+mv*0.18;a.anim=(a.anim||0)+dt*(sp>20?8:2);
  if(sp>25){var fa=Math.atan2(a.vy,a.vx),cur=a.bodyAng==null?fa:a.bodyAng,df=Math.atan2(Math.sin(fa-cur),Math.cos(fa-cur));a.bodyAng=cur+df*Math.min(1,dt*10);a.faceAng=a.bodyAng;a.facing=a.bodyAng;}
  return {mv:mv,want:Math.sqrt(vx*vx+vy*vy)*dt};
}
function ycValid(x,y,r){return sampleSDF(x,y)>=r;}
function ycFixSpot(x,y,r){var D=YC_DATA,i;for(i=0;i<8&&!ycValid(x,y,r);i++){x+=(D.center.x-x)*0.22;y+=(D.center.y-y)*0.22;}return {x:x,y:y};}
function ycAvoid(a,z,dt){
  var vx=0,vy=0,i,o,d,S=YC.stats,dodge=0;
  /* telegraphed circles (meteors, jump landing, pillars) */
  for(i=0;i<W3B.fx.length;i++){o=W3B.fx[i];if((o.k==="tele"||o.k==="met"||o.k==="pil")&&!o.done){d=dist(a.x,a.y,o.x,o.y);var R=(o.r||24)+a.r+14;if(d<R){var k=(R-d)/R+0.6;vx+=(a.x-o.x)/(d||1)*k*1.6;vy+=(a.y-o.y)/(d||1)*k*1.6;dodge=1;}}}
  /* fireballs heading this way */
  for(i=0;i<game.projectiles.length;i++){o=game.projectiles[i];var rx=a.x-o.x,ry=a.y-o.y,sp=Math.sqrt(o.vx*o.vx+o.vy*o.vy)||1,along=(rx*o.vx+ry*o.vy)/sp;if(along<0||along>120)continue;
    var perp=(rx*o.vy-ry*o.vx)/sp;if(Math.abs(perp)<a.r+16){var s=perp>=0?1:-1;vx+=o.vy/sp*s*1.3;vy+=-o.vx/sp*s*1.3;dodge=1;}}
  /* fire pools */
  if(game.w3fire)for(i=0;i<game.w3fire.length;i++){o=game.w3fire[i];d=dist(a.x,a.y,o.x,o.y);var R2=o.r+a.r+6;if(d<R2){vx+=(a.x-o.x)/(d||1)*0.9;vy+=(a.y-o.y)/(d||1)*0.9;}}
  if(z&&!z.dying){
    var zd=dist(a.x,a.y,z.x,z.y);
    /* bark / nova wind-ups: get out of the blast */
    if((z.st==="bark_w"||z.st==="nova_w")&&zd<175){vx+=(a.x-z.x)/(zd||1)*1.4;vy+=(a.y-z.y)/(zd||1)*1.4;dodge=1;}
    /* lunge / dash wind-up or flight: sidestep out of the line */
    if((z.st==="lunge_w"||z.st==="dash_w"||z.st==="lunge"||z.st==="dash")&&z.la!=null){var lx=Math.cos(z.la),ly=Math.sin(z.la),rx2=a.x-z.x,ry2=a.y-z.y,al=rx2*lx+ry2*ly,pp=rx2*-ly+ry2*lx;
      if(al>-10&&al<300&&Math.abs(pp)<a.r+z.r+22){var s2=pp>=0?1:-1;vx+=-ly*s2*1.8;vy+=lx*s2*1.8;dodge=1;}}
    /* never hug the boss (except Mr. in his hit window) */
    var minD=z.r+a.r+(a.role.melee?6:40);if(zd<minD){vx+=(a.x-z.x)/(zd||1)*1.2;vy+=(a.y-z.y)/(zd||1)*1.2;}
  }
  /* spread out: keep away from the other allies and the hero */
  var L=YC.allies,p=game.player;
  for(i=0;i<L.length+1;i++){o=i<L.length?L[i]:p;if(o===a||!o||o.down)continue;d=dist(a.x,a.y,o.x,o.y);if(d<52&&d>0.01){var k2=(52-d)/52;vx+=(a.x-o.x)/d*k2*1.5;vy+=(a.y-o.y)/d*k2*1.5;}}
  /* walls */
  var sd=sampleSDF(a.x,a.y);if(sd<a.r+12){var gx=sampleSDF(a.x+4,a.y)-sampleSDF(a.x-4,a.y),gy=sampleSDF(a.x,a.y+4)-sampleSDF(a.x,a.y-4),gm=Math.sqrt(gx*gx+gy*gy)||1;vx+=gx/gm*0.7;vy+=gy/gm*0.7;}
  if(dodge&&S&&!a._dodging)S.dodges++;a._dodging=dodge;
  return (vx||vy)?{x:vx,y:vy}:null;
}
function ycAllyUpdate(a,dt){
  var z=game.boss,S=YC.stats,st=a.ycSt;ycTickTimers(a,dt);
  if(a.down){a.downT-=dt;a.vx*=0.8;a.vy*=0.8;if(a.downT<=0){a.down=0;a.hp=Math.round(a.maxHp*0.5);a.invuln=1.6;floatText(a.x,a.y-30,"¡DE VUELTA!",a.role.col);sfx("level",0.4);for(var q=0;q<10;q++)addParticle(a.x,a.y-10,"#b9f6ca",0.6,rand(-80,80),rand(-120,-30),rand(3,5),3);}return;}
  var alive=z&&!z.dead&&!z.dying;
  /* slots orbit slowly (strafing) and flip direction now and then */
  a.orbT-=dt;if(a.orbT<=0){a.orbT=rand(3,6);if(Math.random()<0.5)a.orbit=-a.orbit;}
  a.slot+=a.orbit*dt;
  var tx=a.x,ty=a.y,pref=a.role.pref;
  if(alive){
    var targeted=YC.tgt===a,zd=dist(a.x,a.y,z.x,z.y);
    if(a.role.melee){
      var wind=/_w$/.test(z.st||"")||z.st==="lunge"||z.st==="dash"||z.st==="jump"||z.st==="phase";
      if(st.retreatT>0){st.retreatT-=dt;pref=110;}else if(wind||targeted&&zd<70)pref=105;else pref=40;
      if(a.meleeSwing>0.18&&!st.hitRun){st.hitRun=1;st.retreatT=0.7;}if(a.meleeSwing<=0)st.hitRun=0;
    }else if(targeted)pref*=1.25; /* kite */
    tx=z.x+Math.cos(a.slot)*pref;ty=z.y+Math.sin(a.slot)*pref*0.85;
    var f=ycFixSpot(tx,ty,a.r+8);tx=f.x;ty=f.y;
    /* a slot inside a wall slides around the boss instead */
    if(!ycValid(tx,ty,a.r+8))a.slot+=0.6*dt*(a.orbit>0?1:-1);
  }
  if(st.unT>0){st.unT-=dt;tx=YC_DATA.center.x;ty=YC_DATA.center.y;}
  var av=ycAvoid(a,alive?z:null,dt),r=ycSteer(a,tx,ty,av,dt,1);
  /* stuck / jitter metrics */
  var sp=Math.sqrt(a.vx*a.vx+a.vy*a.vy);
  if(r.want>0.6&&r.mv<r.want*0.25){st.stuckT+=dt;if(st.stuckT>0.55){st.stuckT=0;st.unT=0.6;a.slot+=1.1*(a.orbit>0?1:-1);if(S)S.stuck++;}}else st.stuckT=Math.max(0,st.stuckT-dt*2);
  if(sp>45){var ang=Math.atan2(a.vy,a.vx);if(st.lastA!=null){var dd=Math.abs(Math.atan2(Math.sin(ang-st.lastA),Math.cos(ang-st.lastA)));if(dd>2.1&&S)S.flips++;}st.lastA=ang;if(S)S.moveT+=dt;}else st.lastA=null;
  /* weapon: same code path as the hero, credited to the ally */
  if(!alive&&!game.zombies.length)return;
  var n=findNearestZombie(a,heroRange(a));
  if(n){a.aimAng=Math.atan2(n.y-a.y,n.x-a.x);}
  a.fireTimer-=dt;
  if(n&&a.fireTimer<=0&&!(a.giantLeapT>0)){var b0=game.bullets.length;ycWith(a,function(){fireWeapon(a);});for(var bi=b0;bi<game.bullets.length;bi++)game.bullets[bi].ycA=a;a.fireTimer=a.fireCooldown*(a.hero==="neizan"?1.1:1);}
  if((a.hasMelee||a.weapon==="knife"||a.weapon==="fist")&&a.meleeSwing>0&&!a.swingDone&&a.meleeSwing<=0.2){a.swingDone=1;
    ycWith(a,function(){var mr=(a.meleeRange||86)*(a.rangeMul||1),mi,mz,md,mang,ma;for(mi=0;mi<game.zombies.length;mi++){mz=game.zombies[mi];if(mz.dead||mz.dying)continue;md=dist(a.x,a.y,mz.x,mz.y);if(md>mr+mz.r)continue;
      if(a.weapon==="fist"){mang=Math.atan2(mz.y-a.y,mz.x-a.x);ma=Math.abs(Math.atan2(Math.sin(mang-a.aimAng),Math.cos(mang-a.aimAng)));if(ma>0.7)continue;}
      hurtZombie(mz,a.meleeDmg*a.damageMul,a.x);}});}
  /* Superataque when charged and it makes sense (boss in range, not in its invulnerable phase roar) */
  if(a.superCd>0)a.superCd-=dt;
  if(alive&&a.superCd<=0&&(a.super||0)>=superCost(a)&&!z.w3inv&&dist(a.x,a.y,z.x,z.y)<(a.role.melee?120:260)&&z.st!=="phase"){a.super=0;a.superCd=rand(13,18);ycAllySuper(a,z);if(S)S.supers++;st.superN++;}
}
function ycAllySuper(a,z){
  var col=a.role.col,i;floatText(a.x,a.y-34,"¡SUPERATAQUE!",col);sfx("sting",0.5);a.atkT=0.4;a.atkMax=0.4;a.atkKind="zap";a.invuln=Math.max(a.invuln,0.8);
  var dmg=(70+((game.wave|0)*6))*a.damageMul;
  ycWith(a,function(){
    if(a.hero==="gompa"){a.gRoarT=0.7;sfx("roar",0.8);explodeAt(a.x,a.y,130,dmg*1.1,{friendly:1,knock:300});shake(8);}
    else if(a.hero==="trueno"){for(i=0;i<5;i++){if(typeof pushBolt==="function")pushBolt({pts:zigPts(a.x,a.y-14,z.x+rand(-12,12),z.y-20+rand(-12,12),6),life:0.25,maxLife:0.25,lift:14});}hurtZombie(z,dmg*1.3,a.x);sfx("zap",0.8);shake(5);}
    else if(a.hero==="mr"){var k=12;for(i=0;i<k;i++){var an=i*6.283/k,b=newBullet();b.x=a.x;b.y=a.y;b.lift=14;b.vx=Math.cos(an)*430;b.vy=Math.sin(an)*430;b.r=5;b.damage=dmg*0.32;b.life=0.7;b.pierce=2;b.bounce=0;b.knife=1;b.hit=new Set();b.ycA=a;game.bullets.push(b);}sfx("whoosh",0.8);}
    else if(a.hero==="neizan"){a.ycMini=1.6;a.miniT=1.6;sfx("minigun_spin",0.7);}
    else{explodeAt(z.x,z.y,92,dmg*1.25,{friendly:1,knock:180});sfx("explode",0.8);shake(7);}
  });
}
/* Neizan's minigun burst runs over 1.6 s */
function ycMiniTick(a,dt){if(!(a.ycMini>0))return;a.ycMini-=dt;a.miniT=a.ycMini;a._mt=(a._mt||0)-dt;var z=game.boss;if(a._mt<=0&&z&&!z.dying){a._mt=0.07;var an=Math.atan2(z.y-a.y,z.x-a.x)+rand(-0.08,0.08);a.aimAng=an;var b=newBullet();b.x=a.x+Math.cos(an)*14;b.y=a.y+Math.sin(an)*14;b.lift=16;b.vx=Math.cos(an)*620;b.vy=Math.sin(an)*620;b.r=2.6;b.damage=9*a.damageMul;b.life=0.6;b.pierce=0;b.bounce=0;b.tracer=1;b.hit=new Set();b.ycA=a;game.bullets.push(b);a.muzzle=0.06;}if(a.ycMini<=0){a.miniT=0;}}
/* hard separation: allies never overlap each other or the hero (pushes only the ally, through the collision) */
function ycSeparate(){
  var L=YC.allies,p=game.player,i,j,a,o,d,m;
  for(i=0;i<L.length;i++){a=L[i];
    for(j=0;j<=L.length;j++){o=j<L.length?L[j]:p;if(o===a||!o)continue;if(j<L.length&&j<i)continue;
      m=a.r+o.r+2;d=dist(a.x,a.y,o.x,o.y);if(d>=m)continue;var nx,ny;if(d<0.01){nx=Math.cos(a.idx*2.1);ny=Math.sin(a.idx*2.1);d=0.01;}else{nx=(a.x-o.x)/d;ny=(a.y-o.y)/d;}
      var push=(m-d);if(o===p||o.down&&!a.down){moveWithSlide(a,nx*push,ny*push);}else{moveWithSlide(a,nx*push*0.5,ny*push*0.5);moveWithSlide(o,-nx*push*0.5,-ny*push*0.5);}}}
  if(YC.stats)for(i=0;i<L.length;i++)for(j=i+1;j<L.length;j++){d=dist(L[i].x,L[i].y,L[j].x,L[j].y);if(d<YC.stats.minSep)YC.stats.minSep=d;}
}
function ycAllyHurt(a,dmg){
  if(!a||a.down||a.invuln>0||!(dmg>0))return;
  dmg*=(a.armorMul||1);a.hp-=dmg;a.flash=0.12;a.invuln=0.55;floatText(a.x,a.y-24,""+Math.round(dmg),"#ff8a80");
  if(a.hp<=0){a.hp=0;a.down=1;a.downT=6;a.vx=a.vy=0;a.ycSt.downs++;if(YC.stats)YC.stats.downs++;floatText(a.x,a.y-34,"¡K.O.!","#ff5252");sfx("hurt_big",0.5);if(YC.tgt===a)YC.tgtT=0;}
}
/* attack fx that only checked the hero now check the allies too */
function ycFxVsAllies(dt){
  var L=YC.allies,i,j,o,a;if(!L.length)return;
  for(i=0;i<W3B.fx.length;i++){o=W3B.fx[i];
    for(j=0;j<L.length;j++){a=L[j];if(a.down)continue;var key="h"+j;
      if(o.k==="ring"&&o.dmg>0&&!o[key]){var dp=dist(a.x,a.y,o.x,o.y);if(Math.abs(dp-o.r)<a.r+8){o[key]=1;ycAllyHurt(a,o.dmg*0.85);}}
      else if((o.k==="met"||o.k==="pil")&&o.done&&!o[key]){o[key]=1;if(dist(a.x,a.y,o.x,o.y)<o.r+a.r*0.5)ycAllyHurt(a,o.dmg*0.85);}
    }}
  for(i=0;i<game.projectiles.length;i++){o=game.projectiles[i];for(j=0;j<L.length;j++){a=L[j];if(a.down)continue;if(dist(a.x,a.y,o.x,o.y)<(o.r||5)+a.r){ycAllyHurt(a,(o.dmg||8)*0.85);o.life=-1;break;}}}
  if(game.w3fire)for(i=0;i<game.w3fire.length;i++){o=game.w3fire[i];for(j=0;j<L.length;j++){a=L[j];if(a.down)continue;if(dist(a.x,a.y,o.x,o.y)<o.r+a.r*0.4){a._fireT=(a._fireT||0)-dt;if(a._fireT<=0){a._fireT=0.6;ycAllyHurt(a,(o.dmg||4));}}}}
}
/* Yoshi picks who to chase: the hero or an ally (closer = likelier), re-picked every few seconds while idle */
function ycPickTarget(z){
  var c=[game.player].concat(YC.allies.filter(ycAlive)),best=null,bw=-1,i;
  for(i=0;i<c.length;i++){var o=c[i],d=dist(o.x,o.y,z.x,z.y),w=(1/(60+d))*(o===game.player?1.35:1)*(o===YC.tgt?0.6:1)*rand(0.7,1.3);if(w>bw){bw=w;best=o;}}
  YC.tgt=best||game.player;YC.tgtT=rand(3.5,6);if(YC.stats){if(YC.tgt===game.player)YC.stats.tgtPlayer++;else YC.stats.tgtAlly++;}
}
/* ---------- drawing ---------- */
function ycDrawAlly(a){
  var sc=layout.scale,k=a.spawnT>0?clamp(1-a.spawnT/0.35,0,1):1;
  ctx.save();if(a.down)ctx.globalAlpha=0.45;else if(k<1)ctx.globalAlpha=k;
  if(k<1){var s0=toScreen(a.x,a.y);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1-k;ctx.drawImage(glowSpr("#e1bee7"),s0.x-30*sc,s0.y-50*sc,60*sc,60*sc);ctx.restore();}
  var ga=ctx.globalAlpha;ycWith(a,function(){drawHero();});ctx.globalAlpha=ga;
  ctx.restore();
  if(game.state==="playing"||a.down){var s=toScreen(a.x,a.y),w=26*sc,h=3.5*sc,y=s.y-w3SprH(1.12)-2*sc,f=clamp(a.hp/a.maxHp,0,1);
    ctx.save();ctx.fillStyle="rgba(0,0,0,0.6)";ctx.fillRect(s.x-w/2-1,y-1,w+2,h+2);ctx.fillStyle=f>0.5?"#69f0ae":f>0.25?"#ffd740":"#ff5252";ctx.fillRect(s.x-w/2,y,w*f,h);
    ctx.font="800 "+Math.round(8.5*Math.min(1.3,sc))+"px system-ui";ctx.textAlign="center";ctx.fillStyle=a.role.col;ctx.strokeStyle="rgba(0,0,0,0.8)";ctx.lineWidth=2.5;ctx.strokeText(a.name,s.x,y-3);ctx.fillText(a.name,s.x,y-3);
    if(a.down){var u=1-a.downT/6;ctx.strokeStyle="#b9f6ca";ctx.lineWidth=2.5*sc;ctx.beginPath();ctx.arc(s.x,s.y-14*sc,9*sc,-1.57,-1.57+u*6.283);ctx.stroke();ctx.fillStyle="#fff";ctx.fillText("K.O.",s.x,s.y-11*sc);}
    if(!a.down&&(a.super||0)>=superCost(a)*0.999){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5;ctx.drawImage(glowSpr(a.role.col),s.x-14*sc,s.y-8*sc,28*sc,14*sc);}
    ctx.restore();}
}
/* ---------- hooks ---------- */
(function(){
  var _sg=startGame;startGame=function(){ycReset();var r=_sg.apply(this,arguments);if(ycOn())ycLoad();return r;};
  var _ct=createTitleState;createTitleState=function(){ycReset();return _ct.apply(this,arguments);};
  var _bc=beginCombat;
  beginCombat=function(){
    if(ycOn()&&game.wave===9&&!YC.inside&&ycReady()&&typeof W3B!=="undefined")return ycQuakeStart();
    return _bc.apply(this,arguments);
  };
  /* the chained-Yoshi cinematic was written for the temple: shift its camera onto the cave altar */
  var _wc=w3Cam;w3Cam=function(tx,ty,k){if(YC.inside&&YC.ent&&W3B.cine&&W3B.cine.k==="ent"){tx+=YC_DATA.boss.x-552;ty+=YC_DATA.boss.y-300;}return _wc.call(this,tx,ty,k);};
  var _ee=w3EntEnd;
  w3EntEnd=function(){
    if(!(YC.inside&&YC.ent))return _ee.apply(this,arguments);
    YC.ent=0;YC.blockFinal=1;try{_ee.apply(this,arguments);}finally{YC.blockFinal=0;}
    var z=game.boss;game.bossFight=0;if(z){z.st="cine";z.phase="intro";}
    tdDialog(ycIntroLines(),ycPortalStart,{cam:z?{x:z.x,y:z.y-30}:null});
  };
  var _sm=startMusic;startMusic=function(mode){if(YC.blockFinal&&mode==="final")return;if(YC.fight&&YC.inside&&mode==="final")mode="b_allies";return _sm.apply(this,arguments);};
  if(typeof V231M!=="undefined")V231M.tr.b_allies={f:"allies",len:42.66667,w:3};
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){
    if(ycOn()&&game&&game.player){var st=game.state;
      if(st==="yc_quake"){ycQuakeUpdate(dt);return 1;}
      if(st==="yc_fall"){ycFallUpdate(dt);return 1;}
      if(st==="yc_portal"){ycPortalUpdate(dt);return 1;}
      if(st==="playing"&&YC.fight){var i,L=YC.allies;if(YC.stats){YC.stats.t+=dt;YC.stats.frames++;}
        for(i=0;i<L.length;i++){ycAllyUpdate(L[i],dt);ycMiniTick(L[i],dt);}
        ycSeparate();ycFxVsAllies(dt);
        if(YC.tgt&&YC.tgt!==game.player&&!ycAlive(YC.tgt))YC.tgtT=0;}
    }
    return _pre.apply(this,arguments);
  };
  var _wu=w3bUpdate;
  w3bUpdate=function(z,dt){
    if(!(YC.fight&&z&&z.w3b==="yoshi"&&YC.allies.length))return _wu.apply(this,arguments);
    YC.tgtT-=dt;if(YC.tgtT<=0&&(z.st==="idle"||!YC.tgt||!ycAlive(YC.tgt)&&YC.tgt!==game.player))ycPickTarget(z);
    var T=YC.tgt||game.player;if(T===game.player)return _wu.apply(this,arguments);
    var self=this,args=arguments;return ycWith(T,function(){return _wu.apply(self,args);});
  };
  var _hp=hurtPlayer;hurtPlayer=function(p,dmg){if(p&&typeof p==="object"&&p.isAlly){ycAllyHurt(p,dmg);return;}return _hp.apply(this,arguments);};
  /* ally bullets are resolved with the ally as "the player" (crits / Superataque charge go to the ally, never to you) */
  var _ub=updateBullets;
  updateBullets=function(dt){
    if(!(YC.fight||YC.portal)||!YC.allies.length)return _ub.apply(this,arguments);
    var all=game.bullets,mine=[],groups=new Map(),i,b;
    for(i=0;i<all.length;i++){b=all[i];if(b.ycA){var g=groups.get(b.ycA);if(!g){g=[];groups.set(b.ycA,g);}g.push(b);}else mine.push(b);}
    if(!groups.size)return _ub.apply(this,arguments);
    game.bullets=mine;try{_ub.apply(this,arguments);}finally{mine=game.bullets;}
    var out=mine;groups.forEach(function(g,a){game.bullets=g;ycWith(a,function(){_ub(dt);});out=out.concat(game.bullets);});
    game.bullets=out;
  };
  var _fs=fireSortItems;fireSortItems=function(list){var r=_fs.apply(this,arguments);if(YC.inside&&YC.allies.length){for(var i=0;i<YC.allies.length;i++){var a=YC.allies[i];list.push(ysItem(a.y+a.r,"z",a));}}return r;};
  var _dz=drawZ;drawZ=function(z){if(z&&z.isAlly){ycDrawAlly(z);return;}return _dz.apply(this,arguments);};
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(ycOn()&&YC.q)ycDrawCracks();if(YC.portal)ycDrawPortal();return r;};
  var _hds=hellDrawScreen;hellDrawScreen=function(){
    if(ycOn()&&game){var st=game.state;
      if(st==="yc_quake"){ycDrawQuakeOver();return 1;}
      if(st==="yc_fall"){ycDrawFallOver();return 1;}
      if(st==="yc_portal"){ycDrawPortalOver();return 1;}
    }
    return _hds.apply(this,arguments);
  };
  var _za=zoneAt;zoneAt=function(x,y){if(ycOn()&&YC.inside)return {k:"path",name:"Caverna del Abismo"};return _za.apply(this,arguments);};
  var _mm=drawMinimap;drawMinimap=function(){var r=_mm.apply(this,arguments);try{if(YC.inside&&YC.allies.length&&game.state==="playing"){var R=cabMinimapRect();for(var i=0;i<YC.allies.length;i++){var a=YC.allies[i];ctx.fillStyle=a.down?"#9e9e9e":a.role.col;ctx.beginPath();ctx.arc(R.x+a.x*R.w/CFG.MAP_W,R.y+a.y*R.h/CFG.MAP_H,2.4,0,7);ctx.fill();}}}catch(e){}return r;};
  var _sa=sfxAllowed;sfxAllowed=function(name){if(typeof game!=="undefined"&&game&&(game.state==="yc_quake"||game.state==="yc_fall"||game.state==="yc_portal"))return 1;return _sa.apply(this,arguments);};
  window.addEventListener("pointerdown",function(e){if(!game)return;var st=game.state;if(st==="yc_quake"||st==="yc_fall"||st==="yc_portal"){e.stopPropagation();e.preventDefault();}},true);
})();
/* test hooks */
window.__yc={state:function(){var b=game&&game.boss;return{st:game&&game.state,inside:YC.inside,fight:YC.fight,mapW:CFG.MAP_W,hpMul:YC.hpMul,
  boss:b&&b.w3b?{hp:Math.round(b.hp),max:b.maxHp,st:b.st,ph:b.ph,x:Math.round(b.x),y:Math.round(b.y),dying:!!b.dying}:null,
  allies:YC.allies.map(function(a){return{h:a.hero,hp:Math.round(a.hp),max:a.maxHp,x:Math.round(a.x),y:Math.round(a.y),down:a.down,sup:Math.round(a.super||0),sdf:+sampleSDF(a.x,a.y).toFixed(1)};}),
  tgt:YC.tgt===game.player?"player":YC.tgt?YC.tgt.hero:null,stats:YC.stats};},ready:ycReady,load:ycLoad};

/* v23.2 perf: the allies' rig sprites (8 directions × 3 poses each) used to be cut lazily during the fight (getImageData-heavy).
   Cut one per frame from the earthquake on (≥20 s of cinematics), so the allied fight starts warm. */
function ycWarmLeft(){var L=YC.warm||[],n=0,i,d,k,ps=["idle","walk","atk"];if(typeof makeHeroLook!=="function"||typeof artEntry!=="function")return 0;
  for(i=0;i<L.length;i++){var look=makeHeroLook(L[i]);for(d=0;d<8;d++)for(k=0;k<3;k++){var e=artEntry(look,d,ps[k]);if(e&&e.img&&HERO_RIG[e.name]&&(e.img.naturalWidth||e.img.width)&&!e.img["_rig_"+e.name])n++;}}return n;}
function ycWarmStep(){var L=YC.warm;if(!L||!L.length||typeof rigWarm!=="function")return;
  for(var i=0;i<L.length;i++){var before=ycWarmLeft();rigWarm(L[i]);if(ycWarmLeft()<before)return;}
  YC.warm=null;}
(function(){var _mt=menuGameTick;menuGameTick=function(dt){var r=_mt.apply(this,arguments);try{if(YC.warm&&game&&game.player){ycWarmStep();if(typeof w3BakeOne==="function")w3BakeOne();}}catch(e){YC.warm=null;}return r;};
  var _st=window.__yc.state;window.__yc.state=function(){var o=_st.apply(this,arguments);o.warm=YC.warm?ycWarmLeft():0;return o;};})();

/* ======================================================================================================
   v23.3 — EPIC PORTAL CINEMATIC (Eric t177u: "que el portal esté mejor hecho, más currado, con cinemática épica").
   Phases (t = seconds since the portal starts):
     A 0–1.6  silence (music fades), rumble, cinema bars, camera pans + zooms to the portal spot, energy cracks spread
     B 1.6–3.2 the vortex forms: cached swirl sprite grows, particles spiral in, lightning, pulsing light, rising shake
     C 3.2     FLASH + boom
     D 3.2–4.2 tense pause, slow push-in
     E 4.2+    every 1.15 s one ally bursts out (flash, pose, name card, hit sound); epic music kicks in on the first
     F         "¡LLEGAN LOS REFUERZOS!", camera pulls out to the fight framing, the portal collapses, fight starts.
   Perf: the vortex is ONE pre-rendered sprite (rotated drawImage), glows are the cached glowSpr, lightning is a few
   polylines regenerated every 80 ms, particles are a fixed pool of 48 — no gradients or per-frame canvas allocations.
   ====================================================================================================== */
var YCP={T_A:1.6,T_C:3.2,T_E:4.2,GAP:1.15,spr:null};
function ycpSprite(){
  if(YCP.spr)return YCP.spr;
  var S=256,c=document.createElement("canvas");c.width=c.height=S;var g=c.getContext("2d"),h=S/2,i,k;
  var gr=g.createRadialGradient(h,h,0,h,h,h);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(0.18,"rgba(234,200,255,0.95)");gr.addColorStop(0.45,"rgba(156,77,255,0.85)");gr.addColorStop(0.8,"rgba(74,20,140,0.6)");gr.addColorStop(1,"rgba(30,0,60,0)");
  g.fillStyle=gr;g.beginPath();g.arc(h,h,h,0,7);g.fill();
  g.globalCompositeOperation="lighter";g.lineCap="round";
  for(k=0;k<5;k++){var a0=k*6.2832/5;g.beginPath();for(i=0;i<=60;i++){var u=i/60,r=h*(0.08+0.88*u),a=a0+u*4.2;var x=h+Math.cos(a)*r,y=h+Math.sin(a)*r;if(i)g.lineTo(x,y);else g.moveTo(x,y);}
    g.strokeStyle="rgba(224,170,255,0.55)";g.lineWidth=10;g.stroke();g.strokeStyle="rgba(255,255,255,0.7)";g.lineWidth=3;g.stroke();}
  YCP.spr=c;return c;
}
function ycpAllyAt(P,i){return P.T_E+i*YCP.GAP;}
ycPortalStart=function(){
  var p=game.player,P0=ycPortalPos(),ids=HEROES.map(function(h){return h.id;}).filter(function(id){return id!==p.hero&&id!=="wajallo"&&id!=="capitanpf";}).slice(0,4),i;
  var P={t:0,x:P0.x,y:P0.y,ids:ids,n:0,open:0,banner:0,T_E:YCP.T_E,fx:[],bolts:[],boltT:0,flash:0,cards:[],cracks:[],ph:"A",cam0:{x:game.camX,y:game.camY},v0:layout.viewW||w3Base()};
  for(i=0;i<9;i++){var a=i/9*6.2832+rand(-0.25,0.25),pts=[{x:0,y:0}],r=0,aa=a;for(var k=0;k<6;k++){r+=rand(10,18);aa+=rand(-0.45,0.45);pts.push({x:Math.cos(aa)*r,y:Math.sin(aa)*r*0.6});}P.cracks.push(pts);}
  for(i=0;i<48;i++)P.fx.push({a:rand(0,6.283),r:rand(30,90),s:rand(0.6,1.4),c:i%3});
  YC.portal=P;YC.allies=[];ycpSprite();
  game.state="yc_portal";try{stopMusic();}catch(e){}
  w3Sfx("w3_rumble",0.9);shake(3);
  try{PROF.cine=PROF.cine||{};P.seen=PROF.cine.ycp|0;PROF.cine.ycp=(PROF.cine.ycp|0)+1;profSave();}catch(e){}
};
function ycpFormation(i,n){var p=game.player,ang=-2.4+i*(4.8/Math.max(1,n-1));return {x:p.x+Math.cos(ang)*54,y:p.y+Math.sin(ang)*40+10};}
function ycpSpawn(P){
  var id=P.ids[P.n],a=ycMakeAlly(id,P.n,P.ids.length,P),i;a.spawnT=0.35;a.y=P.y-4;a.aimAng=a.faceAng=a.bodyAng=1.57;a.atkT=0.45;if(id==="gompa")a.gRoarT=0.8;
  YC.allies.push(a);var H=HEROES.filter(function(h){return h.id===id;})[0]||{};
  P.cards.push({name:(a.name||id).toUpperCase(),sub:H.wpn||"",col:(a.role&&a.role.col)||"#b388ff",t:0});
  P.burst=0.32;P.n++;shake(7);
  w3Sfx("w3_blink",1);sfx("whoosh",0.8);sfx("explode",0.45);
  if(P.n===1){try{startMusic("b_allies");}catch(e){}sfx("boss",0.8);}
  for(i=0;i<16;i++)addParticle(P.x+rand(-10,10),P.y-rand(0,34),i%2?"#e1bee7":"#ffffff",0.7,rand(-170,170),rand(-190,-30),rand(3,6),3);
}
function ycpSkip(){
  var P=YC.portal;if(!P||game.state!=="yc_portal")return 0;var lead=ycpAllyAt(P,P.ids.length-1)+0.7;if(P.t>=lead)return 0;
  while(P.n<P.ids.length)ycpSpawn(P);
  for(var i=0;i<YC.allies.length;i++){var A=YC.allies[i],f=ycpFormation(i,P.ids.length);A.x=f.x;A.y=f.y;A.spawnT=0;}
  P.cards.length=0;P.t=lead;P.flash=Math.max(P.flash,0.2);try{startMusic("b_allies");}catch(e){}return 1;
}
ycPortalUpdate=function(dt){
  var P=YC.portal,t=(P.t+=dt),z=game.boss,p=game.player,i,n=P.ids.length;
  var lead=ycpAllyAt(P,n-1)+0.7,base=w3Base();
  /* portal opening */
  P.open=t<YCP.T_A?0:t<YCP.T_C?smooth01((t-YCP.T_A)/(YCP.T_C-YCP.T_A))*0.75:t<lead+1.2?0.75+0.25*smooth01((t-YCP.T_C)/0.25):1-smooth01((t-lead-1.2)/0.45);
  /* camera: pan from where we were to the portal, push in, then pull out to the fight framing */
  var cx,cy,v;
  if(t<YCP.T_A){var u=smooth01(t/YCP.T_A);cx=P.cam0.x+(P.x+18*(1-u)-P.cam0.x)*u;cy=P.cam0.y+(P.y-34-P.cam0.y)*u;v=P.v0+(base*0.74-P.v0)*u;cabCam(cx,cy,1-Math.exp(-9*dt));}
  else if(t<lead){cx=P.x;cy=P.y-34;v=base*(0.74-0.08*smooth01((t-YCP.T_A)/(YCP.T_E-YCP.T_A)));if(t>YCP.T_E)v=base*(0.66+0.1*smooth01((t-YCP.T_E)/(lead-YCP.T_E)));cabCam(cx,cy,1-Math.exp(-5*dt));}
  else{var w=smooth01((t-lead)/1.1);cx=P.x+((P.x+p.x)/2-P.x)*w;cy=P.y-34+((P.y+(z?z.y:p.y))/2-10-(P.y-34))*w;v=base*(0.76+0.24*w);cabCam(cx,cy,1-Math.exp(-6*dt));}
  hellSetView(v);
  /* rumble / shake build-up, flash at T_C */
  if(t<YCP.T_C)game.shake=Math.max(game.shake||0,1.5+4*t/YCP.T_C);
  if(t>=YCP.T_A&&!P.vx){P.vx=1;w3Sfx("w3_trans",0.85);w3Sfx("w3_portal",0.9);}
  if(t>=YCP.T_C&&!P.fl){P.fl=1;P.flash=1;shake(14);w3Sfx("w3_erupt",1);sfx("explode",0.9);sfx("portal",0.9);}
  if(P.flash>0)P.flash=Math.max(0,P.flash-dt*2.6);if(P.burst>0)P.burst=Math.max(0,P.burst-dt);
  /* swirl particles + lightning */
  for(i=0;i<P.fx.length;i++){var q=P.fx[i];q.a+=dt*(2.2+3/(q.r/30))*q.s;q.r-=dt*38*q.s;if(q.r<6){q.r=rand(60,95);q.a=rand(0,6.283);}}
  P.boltT-=dt;if(P.boltT<=0&&t>YCP.T_A&&t<lead+1.2){P.boltT=0.08;P.bolts=[];var nb=t<YCP.T_C?2:3;
    for(var b=0;b<nb;b++){var a0=rand(0,6.283),pts=[],r0=18,aa=a0;for(var k=0;k<7;k++){pts.push({x:Math.cos(aa)*r0,y:Math.sin(aa)*r0*1.25});r0+=rand(7,13);aa+=rand(-0.5,0.5);}P.bolts.push(pts);}}
  if(t>=YCP.T_E-0.25&&t<YCP.T_E&&!P.pre){P.pre=1;w3Sfx("w3_whoosh",0.7);}
  /* allies one by one */
  while(P.n<n&&t>=ycpAllyAt(P,P.n))ycpSpawn(P);
  for(i=0;i<P.cards.length;i++)P.cards[i].t+=dt;
  for(i=0;i<YC.allies.length;i++){var A=YC.allies[i],f=ycpFormation(i,n),age=t-ycpAllyAt(P,i);
    if(A.spawnT>0)A.spawnT=Math.max(0,A.spawnT-dt);
    if(age>0.55)ycSteer(A,f.x,f.y,0,dt,0.75);
    A.aimAng=A.faceAng=A.bodyAng=age<0.55?1.57:(z?Math.atan2(z.y-A.y,z.x-A.x):-1.57);ycTickTimers(A,dt);}
  p.aimAng=p.facing=z?Math.atan2(z.y-p.y,z.x-p.x):-1.57;
  if(z){z.anim+=dt*6;z.face=p.x<z.x?-1:1;}
  if(t>lead&&!P.bn){P.bn=1;P.banner=0.001;sfx("sting",0.9);}
  if(P.banner>0)P.banner+=dt;
  if(t>lead+0.9&&!P.say&&YC.allies.length){P.say=1;P.bub={a:YC.allies[0],txt:"¡No estás solo! ¡Todos a por él!",t:0};}
  if(P.bub)P.bub.t+=dt;
  if(t>=lead+1.2&&!P.cl){P.cl=1;sfx("portal",0.5);w3Sfx("w3_blink",0.7);}
  if(typeof updateFX==="function")updateFX(dt);
  if(t>=lead+2.6)ycFightStart();
};
ycDrawPortal=function(){
  var P=YC.portal;if(!P)return;var s=toScreen(P.x,P.y),sc=layout.scale,t=P.t,i,k;
  /* energy cracks on the ground */
  var cg=clamp(t/YCP.T_A,0,1)*(t<YCP.T_C?1:clamp(1-(t-YCP.T_C)/1.2,0,1));
  if(cg>0){ctx.save();ctx.globalCompositeOperation="lighter";ctx.lineCap="round";var pulse=0.6+0.4*Math.sin(t*14);
    for(k=0;k<2;k++){ctx.strokeStyle=k?"rgba(255,240,255,"+(0.7*pulse*cg)+")":"rgba(170,90,255,"+(0.35*pulse*cg)+")";ctx.lineWidth=(k?1.2:3.5)*sc;ctx.beginPath();
      for(i=0;i<P.cracks.length;i++){var C=P.cracks[i],m=Math.max(1,Math.round(clamp(t/YCP.T_A,0,1)*(C.length-1)));ctx.moveTo(s.x,s.y);for(var j=1;j<=m;j++)ctx.lineTo(s.x+C[j].x*sc,s.y+C[j].y*sc);}ctx.stroke();}
    ctx.restore();}
  var o=P.open;if(o<=0.01)return;var R=40*o*sc,cyy=s.y-R*1.05;
  /* pulsing light pool + vortex */
  ctx.save();ctx.globalCompositeOperation="lighter";var pl=0.75+0.25*Math.sin(t*9);
  ctx.globalAlpha=0.32*o*pl;ctx.drawImage(glowSpr("#b388ff"),s.x-R*2.2,s.y-R*0.6,R*4.4,R*1.2);
  ctx.globalAlpha=0.38*o;ctx.drawImage(glowSpr("#7c4dff"),s.x-R*1.8,cyy-R*1.8,R*3.6,R*3.6);ctx.restore();
  var spr=YCP.spr||ycpSprite();
  ctx.save();ctx.translate(s.x,cyy);ctx.scale(0.66,1.05);
  ctx.rotate(t*3.2);ctx.drawImage(spr,-R,-R,R*2,R*2);
  ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.55;ctx.rotate(-t*5.6);ctx.drawImage(spr,-R*0.72,-R*0.72,R*1.44,R*1.44);ctx.restore();
  /* spiralling particles */
  ctx.save();ctx.globalCompositeOperation="lighter";var gs=[glowSpr("#e1bee7"),glowSpr("#b388ff"),glowSpr("#ffffff")];
  for(i=0;i<P.fx.length;i++){var q=P.fx[i],rr=q.r*sc*Math.max(0.35,o),qx=s.x+Math.cos(q.a)*rr*0.75,qy=cyy+Math.sin(q.a)*rr*1.05,d=(5+3*q.s)*sc;ctx.globalAlpha=0.75*clamp(q.r/40,0.2,1)*Math.min(1,o*1.4);ctx.drawImage(gs[q.c],qx-d,qy-d,d*2,d*2);}
  ctx.restore();
};
ycDrawPortalOver=function(){
  var P=YC.portal;if(!P)return;var sc=layout.scale,t=P.t,n=P.ids.length,lead=ycpAllyAt(P,n-1)+0.7,i;
  /* lightning around the vortex (over the characters) */
  if(P.bolts.length&&P.open>0.05){var s=toScreen(P.x,P.y),R=40*P.open*sc,cx=s.x,cy=s.y-R*1.05;ctx.save();ctx.globalCompositeOperation="lighter";ctx.lineJoin="round";
    for(var k=0;k<2;k++){ctx.strokeStyle=k?"rgba(255,255,255,0.95)":"rgba(190,120,255,0.55)";ctx.lineWidth=(k?1.4:4.5)*sc;ctx.beginPath();
      for(i=0;i<P.bolts.length;i++){var B=P.bolts[i];ctx.moveTo(cx+B[0].x*sc*P.open,cy+B[0].y*sc*P.open);for(var j=1;j<B.length;j++)ctx.lineTo(cx+B[j].x*sc*P.open,cy+B[j].y*sc*P.open);}ctx.stroke();}ctx.restore();}
  /* purple pulse vignette while the portal charges */
  if(t<lead&&t>YCP.T_A*0.5){ctx.save();ctx.globalAlpha=0.05+0.03*Math.sin(t*9);ctx.fillStyle="#311b92";ctx.fillRect(0,0,SW,SH);ctx.restore();}
  /* cinema bars (in fast, out with the pull-back) */
  var hb=hellLetterbox(clamp(t/0.5,0,1)*(t>lead+0.6?clamp(1-(t-lead-0.6)/0.8,0,1):1))||0;
  /* small names over the allies */
  for(i=0;i<YC.allies.length;i++){var a=YC.allies[i],s1=toScreen(a.x,a.y),kk=clamp(1-a.spawnT/0.35,0,1);ctx.save();ctx.globalAlpha=kk;ctx.font="900 "+Math.round(11*Math.min(1.3,sc))+"px system-ui";ctx.textAlign="center";ctx.lineJoin="round";ctx.strokeStyle="rgba(0,0,0,0.85)";ctx.lineWidth=3;var ny=s1.y-w3SprH(1.15)-4*sc;ctx.strokeText(a.name.toUpperCase(),s1.x,ny);ctx.fillStyle=a.role.col;ctx.fillText(a.name.toUpperCase(),s1.x,ny);ctx.restore();}
  /* the name card of the ally that just arrived (slides in from the left, above the bottom bar) */
  for(i=0;i<P.cards.length;i++){var C=P.cards[i];if(C.t>1.05)continue;var ain=smooth01(C.t/0.18),aout=1-smooth01((C.t-0.85)/0.2),al=ain*aout;if(al<=0)continue;
    var fs=Math.round(Math.min(46,SH*0.11)),x0=SW*0.06-(1-ain)*SW*0.25,y0=SH-hb-SH*0.05;
    ctx.save();ctx.globalAlpha=al;ctx.fillStyle="rgba(0,0,0,0.55)";ctx.beginPath();ctx.moveTo(x0-12,y0-fs*1.25);ctx.lineTo(x0+fs*7.4,y0-fs*1.25);ctx.lineTo(x0+fs*6.8,y0+fs*0.45);ctx.lineTo(x0-12,y0+fs*0.45);ctx.closePath();ctx.fill();
    ctx.fillStyle=C.col;ctx.fillRect(x0-12,y0-fs*1.25,6,fs*1.7);
    ctx.textAlign="left";ctx.lineJoin="round";ctx.font="900 "+fs+"px system-ui";ctx.strokeStyle="rgba(0,0,0,0.9)";ctx.lineWidth=6;ctx.strokeText(C.name,x0+4,y0-fs*0.15);ctx.fillStyle="#ffffff";ctx.fillText(C.name,x0+4,y0-fs*0.15);
    ctx.font="700 "+Math.round(fs*0.36)+"px system-ui";ctx.fillStyle=C.col;ctx.fillText(C.sub.toUpperCase()+"  ·  SE UNE A LA BATALLA",x0+6,y0+fs*0.28);ctx.restore();}
  /* arrival burst + the big flash */
  if(P.burst>0){ctx.save();ctx.globalAlpha=0.18*P.burst/0.32;ctx.fillStyle="#f3e5f5";ctx.fillRect(0,0,SW,SH);ctx.restore();}
  if(P.flash>0){ctx.save();ctx.globalAlpha=Math.min(1,P.flash);ctx.fillStyle="#ffffff";ctx.fillRect(0,0,SW,SH);ctx.restore();}
  /* tense-pause caption */
  if(t>YCP.T_C+0.2&&t<YCP.T_E){var ca=smooth01((t-YCP.T_C-0.2)/0.3)*(1-smooth01((t-YCP.T_E+0.25)/0.25));ctx.save();ctx.globalAlpha=ca;ctx.textAlign="center";ctx.font="italic 700 "+Math.round(Math.min(18,SH*0.045))+"px system-ui";ctx.fillStyle="#ede7f6";ctx.strokeStyle="rgba(0,0,0,0.8)";ctx.lineWidth=4;ctx.strokeText("Algo se acerca…",SW/2,SH*0.24);ctx.fillText("Algo se acerca…",SW/2,SH*0.24);ctx.restore();}
  if(P.banner>0){var b=P.banner,a2=clamp(b/0.25,0,1)*clamp((2.6-b)/0.4,0,1),zoom=1+0.35*(1-smooth01(b/0.3));ctx.save();ctx.globalAlpha=a2;ctx.translate(SW/2,SH*0.3);ctx.scale(zoom,zoom);ctx.textAlign="center";ctx.lineJoin="round";
    ctx.font="900 "+Math.round(Math.min(40,SH*0.1))+"px system-ui";ctx.strokeStyle="rgba(0,0,0,0.9)";ctx.lineWidth=8;ctx.strokeText("¡LLEGAN LOS REFUERZOS!",0,0);ctx.fillStyle="#e1bee7";ctx.fillText("¡LLEGAN LOS REFUERZOS!",0,0);
    ctx.font="italic 700 "+Math.round(Math.min(16,SH*0.042))+"px system-ui";ctx.lineWidth=4;var sub=YC.allies.map(function(a){return a.name;}).join(" · ");ctx.strokeText(sub,0,26);ctx.fillStyle="#ede7f6";ctx.fillText(sub,0,26);ctx.restore();}
  if(P.bub&&P.bub.t<2.2){var A=P.bub.a,s2=toScreen(A.x,A.y);cabBubble(s2.x,s2.y-w3SprH(1.15)-14*sc,P.bub.txt,Math.min(1.3,Math.max(0.85,sc*0.85)),P.bub.t<0.15?0.6+0.4*P.bub.t/0.15:1,"#4a148c");}
};
/* a tap skips the portal cinematic only once it has been seen before */
window.addEventListener("pointerdown",function(){try{if(game&&game.state==="yc_portal"&&YC.portal&&YC.portal.seen>0)ycpSkip();}catch(e){}},true);
(function(){var _st=window.__yc.state;window.__yc.state=function(){var o=_st.apply(this,arguments);var P=YC.portal;o.portal=P?{t:+P.t.toFixed(2),n:P.n,open:+P.open.toFixed(2),banner:P.banner>0}:null;return o;};window.__yc.portalSkip=ycpSkip;})();
