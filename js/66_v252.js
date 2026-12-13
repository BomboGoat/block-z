/* v25.2 (t210u + t212u) — Block Z
   1) BOSS MUSIC: every boss in W1–W5 now has its own track. New ORIGINAL synth themes (assets/mus2/, rendered by
      report_v252/tools/make_music_v252.py, no samples): Ymir (W2, was sharing W1's "final"), Celestia (W4, was sharing W2
      Reina's theme), Nimbor (W4, was sharing W3 Behemot's), Liana and Gran Caimán (W5, were sharing the Gorila's theme).
   2) BOSS ANIMATION layer on top of the banim rig (all bosses W1–W5): attack telegraph (pulsing ground ring + "!" cue),
      strike shock ring + dust, roar sound-wave pulses, ENRAGE below 50 % HP (red aura + embers + "¡FURIA!" burst once),
      death burst. A few cached draws per frame, no allocations in the hot path except rate-limited particles.
   3) RESCUED ALLIES fight with you: Wajallo (freed in W4 after Celestia) and Capitán PF (freed in W5 after Liana) stay
      for the rest of that run as AI teammates: follow you, pick targets (boss first), keep their range (Wajallo boxes
      up close with hit-and-run, PF throws spears from range), dodge projectiles / telegraphs / boss wind-ups, use their
      real attack code (credited to them), use a reduced Superataque, can be K.O.'d and get back up (faster if you stand
      next to them). Name tag + HP bar. They never read the joystick / buttons. Kills give YOU the XP.
   4) DIALOGUES: new portrait dialogue box (auto-fitted height, real word wrap, never more text than fits — font shrinks
      a step for long lines instead of cutting them, name badge, portrait, safe-area margins) and a smooth SPEAKER CAMERA:
      every line pans/zooms gently to whoever talks (hero, ally, boss, NPC) framed above the box, then eases back to the
      player. Story cinematics with speech bubbles bias their camera toward the current speaker too.
   5) TREASURE CHEST (t212u): painted 3D chest sprite (assets/ui/world_chest.webp) at ~0.6× the v25.1 size. */
var V252={err:0};
/* ======================= 1) boss music ======================= */
var V252_MUS={b_ymir:{f:"ymir",len:30.0,w:2,r:10},b_celestia:{f:"celestia",len:25.71429,w:4,r:6},b_nimbor:{f:"nimbor",len:21.81819,w:4,r:8},
  b_liana:{f:"liana",len:24.8276,w:5,r:6},b_caiman:{f:"caiman",len:24.0,w:5,r:8}};
(function(){
  try{if(typeof V231M!=="undefined")for(var k in V252_MUS)V231M.tr[k]=V252_MUS[k];}catch(e){}
  try{CAB_BOSS.ymir.mus="b_ymir";}catch(e){}
  try{W4_BOSS.reina.mus="b_celestia";W4_BOSS.nimbor.mus="b_nimbor";}catch(e){}
  try{W5_BOSS.reina.mus="b_liana";W5_BOSS.caiman.mus="b_caiman";}catch(e){}
  /* Ymir's fight calls startMusic("final") directly (W1's final-boss track): route it to his own theme in World 2 */
  if(typeof startMusic==="function"){var _sm=startMusic;startMusic=function(mode){
    if(mode==="final"&&typeof WORLD!=="undefined"&&WORLD.cur===2)mode="b_ymir";
    if(V252_MUS[mode]){try{if(audio.ctx){ensureMusicBeds();v231EnsureBeds();}v231Fetch(mode);}catch(e){}}
    V252.lastMus=mode;return _sm.call(this,mode);};}
})();
/* every boss and the theme it plays (used by the tests and the release notes) */
function v252BossMusic(){
  var L=[["W1","Coloso","colo"],["W1","Ícaro","home"],["W1","Gorgona","gorgon"],["W1","Jefe final","final"],["W1","Vorgath","thanos"]];
  function add(w,T,nameK){for(var k in T){if(k==="rey")continue;var m=T[k].mus;if(w==="W2"&&k==="ymir")m="b_ymir";if(w==="W3"&&k==="yoshi")m="b_allies";L.push([w,T[k].name||k,m,k]);}}
  try{add("W2",CAB_BOSS);}catch(e){}try{add("W3",W3_BOSS);}catch(e){}try{add("W4",W4_BOSS);}catch(e){}try{add("W5",W5_BOSS);}catch(e){}
  return L.map(function(r){var m=r[2],f=null;try{if(V231M.tr[m])f="assets/mus2/"+V231M.tr[m].f+".mp3";else if(audio.musUrls&&audio.musUrls[m])f=audio.musUrls[m];}catch(e){}
    if(!f){var W1F={colo:"assets/mus/colo.mp3",home:"assets/mus/home.mp3",gorgon:"assets/mus/gorgon.mp3",final:"assets/mus/final.mp3",thanos:"assets/mus/abismo.mp3"};f=W1F[m]||null;}
    return {world:r[0],boss:r[1],key:r[3]||null,mus:m,file:f};});
}
/* ======================= 2) boss animation layer ======================= */
var V252B={stat:{}};
function v252BossStat(z){var k=z.w5b||z.w4b||z.w3b||z.cab||(z.isColossus?"colossus":z.isHome?"icaro":z.isGorgon?"gorgon":z.isThanos?"vorgath":"final");
  var w=typeof WORLD!=="undefined"?WORLD.cur:1,id="w"+w+":"+k,S=V252B.stat[id];if(!S)S=V252B.stat[id]={modes:{},frames:0,tele:0,strike:0,roar:0,enrage:0,die:0,hit:0};return S;}
function v252BossPre(z,H){
  if(!z||!z.isBoss&&!(z.w3b||z.w4b||z.w5b||z.cab))return;
  var A=z._ba,t=(game&&game.time)||0,a0=ctx.globalAlpha,R=Math.max(22,H*0.36);
  /* enrage aura under 50 % */
  if(z.maxHp&&z.hp<z.maxHp*0.5&&!z.dying&&!z.dead){
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a0*(0.2+0.1*Math.sin(t*7));
    ctx.drawImage(glowSpr("#ff3d00"),-H*0.5,-H*1.0,H*1.0,H*1.05);ctx.restore();}
  if(!A)return;
  if(A.m==="wind"&&!z.dying){var u=Math.min(1,A.p),pl=0.5+0.5*Math.sin(t*18);
    ctx.save();ctx.globalAlpha=a0*(0.18+0.22*u);ctx.fillStyle="#ff1744";ctx.beginPath();ctx.ellipse(0,0,R*(0.55+0.45*u),R*0.42*(0.55+0.45*u),0,0,6.283);ctx.fill();
    ctx.globalAlpha=a0*(0.55+0.35*pl);ctx.strokeStyle="#ff8a80";ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(0,0,R,R*0.42,0,0,6.283);ctx.stroke();ctx.restore();}
  else if(A.m==="atk"&&A.p<0.35&&!z.dying){var q=A.p/0.35;
    ctx.save();ctx.globalAlpha=a0*(1-q)*0.8;ctx.strokeStyle="#fff3e0";ctx.lineWidth=3.2*(1-q)+0.8;ctx.beginPath();ctx.ellipse(0,0,R*(0.7+q*1.6),R*0.42*(0.7+q*1.6),0,0,6.283);ctx.stroke();ctx.restore();}
}
function v252BossPost(z,H){
  if(!z||!z.isBoss&&!(z.w3b||z.w4b||z.w5b||z.cab))return;
  var A=z._ba,t=(game&&game.time)||0,a0=ctx.globalAlpha,S=v252BossStat(z);S.frames++;if(A){S.modes[A.m]=(S.modes[A.m]||0)+1;if(A.hu>0.5)S.hit++;}
  var st=z._v252||(z._v252={k0:-1,die:0,enr:0,pt:0,emb:0});
  if(A&&A.m==="wind"&&!z.dying){S.tele++;var pop=Math.min(1,A.p*4);ctx.save();ctx.globalAlpha=a0*pop*(0.75+0.25*Math.sin(t*20));
    ctx.font="900 "+Math.round(Math.max(14,H*0.16))+"px system-ui";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="rgba(60,0,0,0.9)";ctx.fillStyle="#ffeb3b";
    var yy=-H*1.02-4*Math.sin(t*10);ctx.strokeText("!",0,yy);ctx.fillText("!",0,yy);ctx.restore();}
  if(A&&A.m==="atk"&&st.k0!==A.k0&&!z.dying){st.k0=A.k0;S.strike++;
    if(game.particles&&game.particles.length<150)for(var i=0;i<6;i++){var pa=i*1.047+Math.random()*0.5,d=addParticle(z.x+Math.cos(pa)*z.r*0.8,z.y+Math.sin(pa)*z.r*0.4,i%2?"#d7ccc8":"#bcaaa4",0.45,Math.cos(pa)*rand(60,140),Math.sin(pa)*rand(30,70),rand(4,7),8);if(d)d.lift=2;}}
  if(A&&A.m==="roar"&&!z.dying){S.roar++;ctx.save();ctx.globalCompositeOperation="lighter";
    for(var k=0;k<2;k++){var u2=((t*2.2)+k*0.5)%1;ctx.globalAlpha=a0*(1-u2)*0.45;ctx.strokeStyle="#ffe0b2";ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,-H*0.62,H*(0.2+u2*0.55),H*(0.14+u2*0.38),0,0,6.283);ctx.stroke();}ctx.restore();}
  /* enrage: once per boss, below half HP */
  if(z.maxHp&&z.hp<z.maxHp*0.5&&!z.dying&&!z.dead){S.enrage++;
    if(!st.enr){st.enr=1;try{floatText(z.x,z.y-50,"¡FURIA!","#ff5252");shake(5);sfx("sting",0.5);}catch(e){}}
    st.emb-=0.016;if(st.emb<=0&&game.particles&&game.particles.length<140){st.emb=0.11;var e=addParticle(z.x+rand(-z.r,z.r),z.y+rand(-4,4),Math.random()<0.5?"#ff6e40":"#ffab40",0.8,rand(-15,15),rand(-30,-10),rand(2,4),3);if(e)e.lift=rand(10,H/(layout.scale||1)*0.8);}}
  if(z.dying&&!st.die){st.die=1;S.die++;try{shake(7);if(game.particles&&game.particles.length<170)for(var j=0;j<14;j++){var ang=j*0.449,p2=addParticle(z.x,z.y,j%3?"#ffffff":"#ffd54f",0.7,Math.cos(ang)*rand(120,260),Math.sin(ang)*rand(80,180),rand(3,7),3);if(p2)p2.lift=H/(layout.scale||1)*0.5;}}catch(e){}}
  if(z.dying&&A&&A.m==="die"&&A.p<0.5){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a0*(1-A.p*2)*0.7;ctx.drawImage(glowSpr("#fff8e1"),-H*0.6,-H*1.0,H*1.2,H*1.1);ctx.restore();}
}
(function(){
  if(typeof banimDraw!=="function")return;var _bd=banimDraw;
  banimDraw=function(base,z,H,flash,tint){try{v252BossPre(z,H);}catch(e){V252.err++;}var r=_bd.apply(this,arguments);try{v252BossPost(z,H);}catch(e){V252.err++;}return r;};
})();
/* ======================= 3) rescued allies ======================= */
var RA={list:[],real:null,spawned:{},stats:null};
var RA_DEF={wajallo:{pref:30,melee:1,col:"#eeeeee",tag:"WAJALLO"},capitanpf:{pref:150,melee:0,col:"#c5e1a5",tag:"CAPITÁN PF"},
  classic:{pref:140,melee:0,col:"#ffd54f"},trueno:{pref:140,melee:0,col:"#82b1ff"},neizan:{pref:125,melee:0,col:"#ff8a65"},gompa:{pref:105,melee:0,col:"#a5d6a7"},mr:{pref:44,melee:1,col:"#ce93d8"}};
function raReset(){RA.list=[];RA.spawned={};RA.stats={shots:0,hits:0,dmg:0,kills:0,downs:0,revives:0,supers:0,moveT:0,dodges:0,tele:0,frames:0,hurt:0};}
raReset();
function raWith(a,fn){var sp=game.player;if(sp&&!sp.raAlly)RA.real=sp;game.player=a;try{return fn();}finally{game.player=sp;}}
function raHeroName(id){var h=HEROES.filter(function(o){return o.id===id;})[0];return (h&&h.name)||id;}
function raSpot(x,y,r){for(var i=0;i<12;i++){var a=i*0.9,d=i?24+i*5:0,xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d;if(sampleSDF(xx,yy)>=r+3)return {x:xx,y:yy};}return {x:x,y:y};}
function raMake(id,x,y){
  var a=createPlayer();applyHero(a,id);a.raAlly=1;a.hero=id;a.name=raHeroName(id);a.def=RA_DEF[id]||RA_DEF.classic;
  var w=(game.wave|0);a.maxHp=Math.round(a.maxHp*(2+0.15*w));a.hp=a.maxHp;a.damageMul*=1+0.1*w;
  var s=raSpot(x,y,a.r);a.x=s.x;a.y=s.y;a.vx=a.vy=0;a.invuln=1.5;a.super=0;a.superCd=rand(6,9);a.fireTimer=rand(0.3,0.7);
  a.anim=0;a.legPh=0;a.faceAng=1.57;a.bodyAng=1.57;a.aimAng=1.57;a.spawnT=0.45;a.down=0;a.orbit=(RA.list.length%2?1:-1)*rand(0.25,0.4);a.orbT=rand(3,5);a.slot=rand(0,6.28);
  a.st={stuckT:0,unT:0,retreatT:0,cT:0,bossK0:-1,hitRun:0};
  if(id==="wajallo"&&typeof wjLoad==="function")wjLoad();if(id==="capitanpf"&&typeof pfLoad==="function")pfLoad();
  return a;
}
function raSpawn(id,x,y,quiet){
  var p=game&&game.player;if(!p||p.hero===id||RA.spawned[id])return null;
  RA.spawned[id]=1;var a=raMake(id,x==null?p.x+40:x,y==null?p.y:y);RA.list.push(a);
  if(!quiet){try{floatText(a.x,a.y-40,"¡"+a.name.toUpperCase()+" SE UNE!",a.def.col);sfx("level",0.6);game.message="🤝 ¡"+a.name+" pelea a tu lado el resto del mundo!";game.messageTimer=3;}catch(e){}
    for(var q=0;q<12;q++)addParticle(a.x,a.y-12,q%2?"#ffffff":a.def.col,0.7,rand(-90,90),rand(-140,-30),rand(3,6),3);}
  return a;
}
function raAlive(a){return a&&!a.down&&a.hp>0;}
function raTimers(a,dt){
  if(a.meleeSwing>0)a.meleeSwing-=dt;if(a.muzzle>0)a.muzzle-=dt;if(a.atkT>0)a.atkT=Math.max(0,a.atkT-dt);if(a.recoil>0)a.recoil-=dt*5;if(a.flash>0)a.flash-=dt;if(a.invuln>0)a.invuln-=dt;if(a.spawnT>0)a.spawnT-=dt;
  if(a.boltFlash>0)a.boltFlash-=dt;if(a.nzKick>0)a.nzKick=Math.max(0,a.nzKick-dt*6);if(a.backT>0)a.backT=Math.max(0,a.backT-dt);if(a.gRoarT>0)a.gRoarT=Math.max(0,a.gRoarT-dt);
}
function raSteer(a,tx,ty,av,dt,spdK){
  var spd=CFG.PLAYER_SPEED*(CFG.MOVE||1)*(a.speedMul||1)*(spdK||1),dx=tx-a.x,dy=ty-a.y,d=Math.sqrt(dx*dx+dy*dy)||1,vx=0,vy=0;
  if(d>6){var k=Math.min(1,d/40);vx=dx/d*spd*k;vy=dy/d*spd*k;}
  if(av){vx+=av.x*spd;vy+=av.y*spd;var m=Math.sqrt(vx*vx+vy*vy);if(m>spd*1.2){vx*=spd*1.2/m;vy*=spd*1.2/m;}}
  var f=Math.min(1,dt*9);a.vx+=(vx-a.vx)*f;a.vy+=(vy-a.vy)*f;
  var ox=a.x,oy=a.y;moveWithSlide(a,a.vx*dt,a.vy*dt);
  var mv=Math.sqrt((a.x-ox)*(a.x-ox)+(a.y-oy)*(a.y-oy)),sp=Math.sqrt(a.vx*a.vx+a.vy*a.vy);
  a.legPh=(a.legPh||0)+mv*0.18;a.anim=(a.anim||0)+dt*(sp>20?8:2);if(sp>25&&RA.stats)RA.stats.moveT+=dt;
  if(sp>25){var fa=Math.atan2(a.vy,a.vx),cur=a.bodyAng==null?fa:a.bodyAng,df=Math.atan2(Math.sin(fa-cur),Math.cos(fa-cur));a.bodyAng=cur+df*Math.min(1,dt*10);a.faceAng=a.bodyAng;a.facing=a.bodyAng;}
  return {mv:mv,want:Math.sqrt(vx*vx+vy*vy)*dt};
}
function raSegPush(a,o,vx){/* beams / cones / lines: push sideways out of the strip */
  var ca=Math.cos(o.a),sa=Math.sin(o.a),rx=a.x-o.x,ry=a.y-o.y,al=rx*ca+ry*sa,pp=-rx*sa+ry*ca,w=(o.w||20)*0.5+a.r+10;
  if(al<-a.r||al>(o.len||200)+a.r||Math.abs(pp)>w)return null;var s=pp>=0?1:-1;return {x:-sa*s*1.6,y:ca*s*1.6};}
function raAvoid(a,z){
  var vx=0,vy=0,i,o,d,dodge=0,L=[];
  try{if(typeof W4B!=="undefined"&&WORLD.cur===4)L=L.concat(W4B.fx,W4.fx||[]);if(typeof W5B!=="undefined"&&WORLD.cur===5)L=L.concat(W5B.fx,W5.fx||[]);if(typeof W3B!=="undefined"&&WORLD.cur===3)L=L.concat(W3B.fx);}catch(e){}
  for(i=0;i<L.length;i++){o=L[i];if(!o)continue;
    if((o.k==="tele"||o.k==="met"||o.k==="pil")&&!o.done&&o.r){d=dist(a.x,a.y,o.x,o.y);var R=o.r+a.r+12;if(d<R){var k=(R-d)/R+0.6;vx+=(a.x-o.x)/(d||1)*k*1.6;vy+=(a.y-o.y)/(d||1)*k*1.6;dodge=1;}}
    else if((o.k==="beam"||o.k==="cone"||o.k==="line")&&o.a!=null){var sp=raSegPush(a,o);if(sp){vx+=sp.x;vy+=sp.y;dodge=1;}}}
  for(i=0;i<game.projectiles.length;i++){o=game.projectiles[i];var rx=a.x-o.x,ry=a.y-o.y,spd=Math.sqrt(o.vx*o.vx+o.vy*o.vy)||1,along=(rx*o.vx+ry*o.vy)/spd;if(along<0||along>130)continue;
    var perp=(rx*o.vy-ry*o.vx)/spd;if(Math.abs(perp)<a.r+16){var s=perp>=0?1:-1;vx+=o.vy/spd*s*1.3;vy+=-o.vx/spd*s*1.3;dodge=1;}}
  if(z&&!z.dying&&z.isBoss){var zd=dist(a.x,a.y,z.x,z.y),A=z._ba;
    if(A&&(A.m==="wind"||A.m==="roar")&&zd<z.r+110){vx+=(a.x-z.x)/(zd||1)*1.5;vy+=(a.y-z.y)/(zd||1)*1.5;dodge=1;}
    var minD=z.r+a.r+(a.def.melee?4:40);if(zd<minD){vx+=(a.x-z.x)/(zd||1)*1.2;vy+=(a.y-z.y)/(zd||1)*1.2;}}
  var p=RA.real||game.player;if(p){d=dist(a.x,a.y,p.x,p.y);if(d<40&&d>0.01){var k2=(40-d)/40;vx+=(a.x-p.x)/d*k2*1.4;vy+=(a.y-p.y)/d*k2*1.4;}}
  for(i=0;i<RA.list.length;i++){o=RA.list[i];if(o===a||o.down)continue;d=dist(a.x,a.y,o.x,o.y);if(d<46&&d>0.01){var k3=(46-d)/46;vx+=(a.x-o.x)/d*k3*1.4;vy+=(a.y-o.y)/d*k3*1.4;}}
  var sd=sampleSDF(a.x,a.y);if(sd<a.r+10){var gx=sampleSDF(a.x+4,a.y)-sampleSDF(a.x-4,a.y),gy=sampleSDF(a.x,a.y+4)-sampleSDF(a.x,a.y-4),gm=Math.sqrt(gx*gx+gy*gy)||1;vx+=gx/gm*0.6;vy+=gy/gm*0.6;}
  if(dodge&&!a._dodging&&RA.stats)RA.stats.dodges++;a._dodging=dodge;
  return (vx||vy)?{x:vx,y:vy}:null;
}
function raHurt(a,dmg){
  if(!a||a.down||a.invuln>0||!(dmg>0))return;
  dmg*=(a.armorMul||1);a.hp-=dmg;a.flash=0.12;a.invuln=0.5;if(RA.stats)RA.stats.hurt+=dmg;floatText(a.x,a.y-26,""+Math.round(dmg),"#ff8a80");
  if(a.hp<=0){a.hp=0;a.down=1;a.downT=7;a.vx=a.vy=0;if(RA.stats)RA.stats.downs++;floatText(a.x,a.y-36,"¡K.O.!","#ff5252");try{sfx("hurt",0.5);}catch(e){}}
}
function raTarget(a){
  var b=game.boss;if(b&&!b.dead&&!b.dying&&b.hp>0&&!b.ghost&&dist(a.x,a.y,b.x,b.y)<460&&game.zombies.indexOf(b)>=0)return b;
  return findNearestZombie(a,Math.max(260,heroRange(a)+60));
}
function raSuper(a,z){
  a.super=0;a.superCd=rand(14,19);if(RA.stats)RA.stats.supers++;floatText(a.x,a.y-38,"¡SUPERATAQUE!",a.def.col);try{sfx("sting",0.5);}catch(e){}a.invuln=Math.max(a.invuln,0.8);
  var dmg=(60+(game.wave|0)*8)*a.damageMul;
  raWith(a,function(){
    if(a.hero==="capitanpf"&&typeof pfMiniFlock==="function"&&!PF.flock){pfMiniFlock(a,10,4,z.isBoss?z:null);if(typeof pfCoo==="function")pfCoo(0.5);}
    else if(a.hero==="wajallo"){/* "Ráfaga de morteros": 4 explosions walk onto the target (radio call, no full-screen nuke) */
      RA.mortar=RA.mortar||[];for(var i=0;i<4;i++)RA.mortar.push({a:a,x:z.x+rand(-30,30),y:z.y+rand(-20,20),t:-0.25-i*0.22,dmg:dmg*0.45});try{sfx("whoosh",0.6);}catch(e){}}
    else{explodeAt(z.x,z.y,90,dmg,{friendly:1,knock:180});try{sfx("explode",0.7);}catch(e){}shake(5);}
  });
}
function raMortarTick(dt){var M=RA.mortar;if(!M||!M.length)return;for(var i=M.length-1;i>=0;i--){var m=M[i];m.t+=dt;if(m.t>=0){var a=m.a;raWith(a,function(){explodeAt(m.x,m.y,62,m.dmg,{friendly:1,knock:160});});try{sfx("explode",0.55);}catch(e){}shake(4);M.splice(i,1);}}}
function raUpdate(a,dt){
  var p=RA.real=game.player,S=RA.stats,st=a.st;raTimers(a,dt);
  if(a.down){a.downT-=dt*(dist(a.x,a.y,p.x,p.y)<48?3:1);a.vx*=0.8;a.vy*=0.8;
    if(a.downT<=0){a.down=0;a.hp=Math.round(a.maxHp*0.6);a.invuln=1.8;if(S)S.revives++;floatText(a.x,a.y-30,"¡DE VUELTA!",a.def.col);try{sfx("level",0.4);}catch(e){}for(var q=0;q<10;q++)addParticle(a.x,a.y-10,"#b9f6ca",0.6,rand(-80,80),rand(-120,-30),rand(3,5),3);}return;}
  var dp=dist(a.x,a.y,p.x,p.y);
  /* left behind (arena wipe, warp, river): pop back next to the hero */
  if(dp>380){var ang=Math.atan2(a.y-p.y,a.x-p.x),s=raSpot(p.x+Math.cos(ang)*46,p.y+Math.sin(ang)*30,a.r);a.x=s.x;a.y=s.y;a.vx=a.vy=0;a.spawnT=0.35;dp=46;for(var q2=0;q2<8;q2++)addParticle(a.x,a.y-10,"#ffffff",0.5,rand(-70,70),rand(-100,-20),rand(3,5),3);}
  var z=raTarget(a),tx,ty,pref=a.def.pref,spdK=1;
  a.orbT-=dt;if(a.orbT<=0){a.orbT=rand(3,5);if(Math.random()<0.5)a.orbit=-a.orbit;}a.slot+=a.orbit*dt;
  if(z&&dp<300){
    var zd=dist(a.x,a.y,z.x,z.y);
    if(a.def.melee){var A=z._ba,wind=A&&(A.m==="wind"||A.m==="roar");
      if(st.retreatT>0){st.retreatT-=dt;pref=z.r+80;}else if(wind)pref=z.r+95;else pref=z.r+a.r+(a.hero==="wajallo"?14:20);
      if(a.wjPose==="kick"&&!st.hitRun&&z.isBoss){st.hitRun=1;st.retreatT=0.55;}if(!a.wjPose)st.hitRun=0;
      var ang2=Math.atan2(a.y-z.y,a.x-z.x)+a.orbit*0.3;tx=z.x+Math.cos(ang2)*pref;ty=z.y+Math.sin(ang2)*pref*0.85;}
    else{tx=z.x+Math.cos(a.slot)*pref;ty=z.y+Math.sin(a.slot)*pref*0.8;
      /* stay on the hero's side of the fight */
      tx=tx*0.7+(p.x+Math.cos(a.slot)*60)*0.3;ty=ty*0.7+(p.y+Math.sin(a.slot)*40)*0.3;}
    if(sampleSDF(tx,ty)<a.r+6){a.slot+=0.8*dt*(a.orbit>0?1:-1);tx=(tx+p.x)/2;ty=(ty+p.y)/2;}
  }else{/* follow: a step behind and to the side */
    var mx=p.lastMoveX||1,my=p.lastMoveY||0,ml=Math.sqrt(mx*mx+my*my)||1;mx/=ml;my/=ml;var side=RA.list.indexOf(a)%2?1:-1;
    tx=p.x-mx*38+(-my)*26*side;ty=p.y-my*30+mx*20*side;if(dp>140)spdK=1.35;if(dist(a.x,a.y,tx,ty)<14){tx=a.x;ty=a.y;}}
  if(st.unT>0){st.unT-=dt;tx=p.x;ty=p.y;}
  var av=raAvoid(a,z),r=raSteer(a,tx,ty,av,dt,spdK);
  if(r.want>0.6&&r.mv<r.want*0.25){st.stuckT+=dt;if(st.stuckT>0.6){st.stuckT=0;st.unT=0.6;a.slot+=1.2;}}else st.stuckT=Math.max(0,st.stuckT-dt*2);
  /* attack with the real hero weapon (credited to the ally) */
  if(a.hero==="wajallo"&&typeof wjTick==="function")raWith(a,function(){wjTick(a,dt);});
  if(a.hero==="capitanpf"&&typeof pfTick==="function"){var n0=PF.spears.length;raWith(a,function(){pfTick(a,dt);});for(var si=n0;si<PF.spears.length;si++){PF.spears[si].raA=a;if(S)S.shots++;}}
  var n=z&&dist(a.x,a.y,z.x,z.y)<=heroRange(a)+z.r?z:findNearestZombie(a,heroRange(a));
  if(n){a.aimAng=Math.atan2(n.y-a.y,n.x-a.x);}
  a.fireTimer-=dt;
  if(n&&a.fireTimer<=0&&!(a.giantLeapT>0)){var b0=game.bullets.length;raWith(a,function(){fireWeapon(a);});for(var bi=b0;bi<game.bullets.length;bi++){game.bullets[bi].raA=a;if(S)S.shots++;}
    if(a.hero==="wajallo"&&S)S.shots++;if(a.fireTimer<=0)a.fireTimer=Math.max(0.15,a.fireCooldown||0.4);}
  if((a.hasMelee||a.weapon==="knife"||a.weapon==="fist")&&a.hero!=="wajallo"&&a.meleeSwing>0&&!a.swingDone&&a.meleeSwing<=0.2){a.swingDone=1;
    raWith(a,function(){var mr=(a.meleeRange||86)*(a.rangeMul||1);for(var mi=0;mi<game.zombies.length;mi++){var mz=game.zombies[mi];if(mz.dead||mz.dying)continue;if(dist(a.x,a.y,mz.x,mz.y)>mr+mz.r)continue;hurtZombie(mz,a.meleeDmg*a.damageMul,a.x);}});}
  if(a.superCd>0)a.superCd-=dt;
  if(z&&a.superCd<=0&&(a.super||0)>=superCost(a)*0.55&&dist(a.x,a.y,z.x,z.y)<(a.def.melee?130:280)&&(z.isBoss||game.zombies.length>=4))raSuper(a,z);
  /* damage taken: projectiles, contact, boss strikes */
  for(var i=0;i<game.projectiles.length;i++){var o=game.projectiles[i];if(o.life<=0)continue;if(dist(a.x,a.y,o.x,o.y)<(o.r||5)+a.r){raHurt(a,(o.dmg||8)*0.8);o.life=-1;break;}}
  st.cT-=dt;if(st.cT<=0){for(var j=0;j<game.zombies.length;j++){var c=game.zombies[j];if(c.dead||c.dying||c.ghost||c.spawnT>0)continue;if(dist(a.x,a.y,c.x,c.y)<c.r+a.r+3){st.cT=0.75;raHurt(a,(c.dmg||8)*(c.isBoss?0.7:0.5));break;}}}
  var B=game.boss;if(B&&B._ba&&B._ba.m==="atk"&&B._ba.p<0.3&&st.bossK0!==B._ba.k0&&!B.dying&&dist(a.x,a.y,B.x,B.y)<B.r+a.r+38){st.bossK0=B._ba.k0;raHurt(a,(B.dmg||12)*1.2);}
}
function raDraw(a){
  var sc=layout.scale,k=a.spawnT>0?clamp(1-a.spawnT/0.45,0,1):1,s=toScreen(a.x,a.y);
  ctx.save();ctx.fillStyle="rgba(0,0,0,0.28)";fillEllipse(ctx,s.x,s.y+1*sc,11*sc,4.5*sc);
  ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.35;ctx.strokeStyle=a.def.col;ctx.lineWidth=1.6*sc;ctx.beginPath();ctx.ellipse(s.x,s.y+1*sc,14*sc,6*sc,0,0,6.283);ctx.stroke();ctx.restore();
  ctx.save();if(a.down)ctx.globalAlpha=0.5;else if(k<1)ctx.globalAlpha=k;
  if(k<1){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1-k;ctx.drawImage(glowSpr("#ffffff"),s.x-30*sc,s.y-50*sc,60*sc,60*sc);ctx.restore();}
  var ga=ctx.globalAlpha;try{raWith(a,function(){drawHero();});}catch(e){V252.err++;}ctx.globalAlpha=ga;ctx.restore();
  var hh=34*sc*(CFG.CHAR||1)*1.15,w=28*sc,h=3.6*sc,y=s.y-hh-4*sc,f=clamp(a.hp/a.maxHp,0,1);
  ctx.save();ctx.fillStyle="rgba(0,0,0,0.6)";ctx.fillRect(s.x-w/2-1,y-1,w+2,h+2);ctx.fillStyle=f>0.5?"#69f0ae":f>0.25?"#ffd740":"#ff5252";ctx.fillRect(s.x-w/2,y,w*f,h);
  var fs=Math.round(8.5*Math.min(1.3,Math.max(0.9,sc)));ctx.font="800 "+fs+"px system-ui";ctx.textAlign="center";var nm=a.def.tag||a.name.toUpperCase(),tw=ctx.measureText(nm).width+10;
  ctx.fillStyle="rgba(10,20,10,0.72)";roundRect(ctx,s.x-tw/2,y-fs-6,tw,fs+4,4);ctx.fill();ctx.fillStyle=a.def.col;ctx.fillText(nm,s.x,y-5);
  if(a.down){var u=1-a.downT/7;ctx.strokeStyle="#b9f6ca";ctx.lineWidth=2.5*sc;ctx.beginPath();ctx.arc(s.x,s.y-14*sc,9*sc,-1.57,-1.57+u*6.283);ctx.stroke();ctx.fillStyle="#fff";ctx.fillText("K.O.",s.x,s.y-11*sc);}
  else if((a.super||0)>=superCost(a)*0.55){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5;ctx.drawImage(glowSpr(a.def.col),s.x-14*sc,s.y-8*sc,28*sc,14*sc);}
  ctx.restore();
}
function raVisible(a){/* the W5 ending walks in its own PF NPC: hide the ally PF meanwhile */
  if(a.hero==="capitanpf"&&typeof W5B!=="undefined"&&W5B.pfn&&W5B.pfn.walk)return 0;return 1;}
(function(){
  var _sg=startGame;startGame=function(){raReset();return _sg.apply(this,arguments);};
  var _ct=createTitleState;createTitleState=function(){raReset();return _ct.apply(this,arguments);};
  var _up=update;update=function(dt){var r=_up.apply(this,arguments);
    try{if(game&&game.player&&!game.player.raAlly){
      var w=typeof WORLD!=="undefined"?WORLD.cur:1,p=game.player;
      /* rescue → ally (W4: Wajallo out of Celestia's cage; W5: Capitán PF out of Liana's cocoon) */
      if(w===4&&typeof W4B!=="undefined"&&W4B.cage&&W4B.cage.gone&&!RA.spawned.wajallo&&p.hero!=="wajallo"&&game.state==="playing")raSpawn("wajallo",W4B.cage.x,W4B.cage.y+14);
      if(w===5&&typeof W5B!=="undefined"&&W5B.cocoon&&W5B.cocoon.gone&&!RA.spawned.capitanpf&&p.hero!=="capitanpf"&&game.state==="playing")raSpawn("capitanpf",W5B.cocoon.x,W5B.cocoon.y+10);
      if(RA.list.length){
        if(w===5&&typeof W5B!=="undefined"&&W5B.pfn&&!W5B.pfn.walk){var pa=RA.list.filter(function(o){return o.hero==="capitanpf";})[0];if(pa){W5B.pfn.a=0;W5B.pfn.x=pa.x;W5B.pfn.y=pa.y;}}
        if(game.state==="playing"){dt=Math.min(dt||0.016,0.05);if(RA.stats)RA.stats.frames++;for(var i=0;i<RA.list.length;i++)raUpdate(RA.list[i],dt);raMortarTick(dt);}
      }}}catch(e){V252.err++;V252.lastErr=String(e&&e.stack||e).slice(0,300);}
    return r;};
  var _hp=hurtPlayer;hurtPlayer=function(p,dmg){if(p&&typeof p==="object"&&p.raAlly){raHurt(p,dmg);return;}return _hp.apply(this,arguments);};
  var _gx=grantRunXP;grantRunXP=function(p,n){if(p&&p.raAlly&&RA.real){if(RA.stats)RA.stats.kills++;p=RA.real;}return _gx.call(this,p,n);};
  var _hz=hurtZombie;hurtZombie=function(z,dmg){var p=game&&game.player;if(p&&p.raAlly&&z&&!z.dying&&!z.dead&&RA.stats){RA.stats.hits++;RA.stats.dmg+=(dmg>0&&dmg<1e5)?dmg:0;}return _hz.apply(this,arguments);};
  /* ally bullets / spears resolve with the ally as "the player" (crits, Superataque charge go to the ally, never to you) */
  var _ub=updateBullets;updateBullets=function(dt){
    if(!RA.list.length)return _ub.apply(this,arguments);var all=game.bullets,mine=[],groups=new Map(),i,b;
    for(i=0;i<all.length;i++){b=all[i];if(b.raA){var g=groups.get(b.raA);if(!g){g=[];groups.set(b.raA,g);}g.push(b);}else mine.push(b);}
    if(!groups.size)return _ub.apply(this,arguments);
    game.bullets=mine;try{_ub.apply(this,arguments);}finally{mine=game.bullets;}
    var out=mine;groups.forEach(function(g,a){game.bullets=g;raWith(a,function(){_ub(dt);});out=out.concat(game.bullets);});game.bullets=out;};
  if(typeof pfSpearTick==="function"){var _pst=pfSpearTick;pfSpearTick=function(dt){
    if(!RA.list.length)return _pst.apply(this,arguments);var all=PF.spears,mine=[],groups=new Map(),i,s;
    for(i=0;i<all.length;i++){s=all[i];if(s.raA){var g=groups.get(s.raA);if(!g){g=[];groups.set(s.raA,g);}g.push(s);}else mine.push(s);}
    if(!groups.size)return _pst.apply(this,arguments);
    PF.spears=mine;_pst.apply(this,arguments);var out=PF.spears;
    groups.forEach(function(g,a){var stk=PF.stuck,fx=PF.fx,no=PF.notes;PF.stuck=[];PF.fx=[];PF.notes=[];PF.spears=g;try{raWith(a,function(){_pst(dt);});}finally{out=out.concat(PF.spears);PF.stuck=stk.concat(PF.stuck).slice(-10);PF.fx=fx.concat(PF.fx).slice(-14);PF.notes=no.concat(PF.notes);}});
    PF.spears=out;};}
  var _fs=fireSortItems;fireSortItems=function(list){var r=_fs.apply(this,arguments);if(RA.list.length&&game&&game.player)for(var i=0;i<RA.list.length;i++){var a=RA.list[i];if(raVisible(a))list.push(ysItem(a.y+a.r,"z",a));}return r;};
  var _dz=drawZ;drawZ=function(z){if(z&&z.raAlly){raDraw(z);return;}return _dz.apply(this,arguments);};
  var _mm=drawMinimap;drawMinimap=function(){var r=_mm.apply(this,arguments);try{if(RA.list.length&&game.state==="playing"&&typeof cabMinimapRect==="function"){var R=cabMinimapRect();for(var i=0;i<RA.list.length;i++){var a=RA.list[i];ctx.fillStyle=a.down?"#9e9e9e":a.def.col;ctx.beginPath();ctx.arc(R.x+a.x*R.w/CFG.MAP_W,R.y+a.y*R.h/CFG.MAP_H,2.6,0,7);ctx.fill();}}}catch(e){}return r;};
})();
/* ======================= 4) dialogue box + speaker camera ======================= */
var DC={ret:null,bub:null,lay:null,spk:null};
function v252Wrap(txt,maxW){var w=String(txt).split(" "),out=[],cur="",i;
  for(i=0;i<w.length;i++){var word=w[i];
    while(ctx.measureText(word).width>maxW&&word.length>1){var c=word.length-1;while(c>1&&ctx.measureText(word.slice(0,c)+"-").width>maxW)c--;if(cur){out.push(cur);cur="";}out.push(word.slice(0,c)+"-");word=word.slice(c);}
    var t=cur?cur+" "+word:word;if(ctx.measureText(t).width>maxW&&cur){out.push(cur);cur=word;}else cur=t;}
  if(cur)out.push(cur);return out;}
function v252DlgLayout(L){
  var s=layout.safe||{l:0,r:0,t:0,b:0},bw=Math.min(680,SW-s.l-s.r-20),ph=Math.round(clamp(SH*0.2,56,84)),fs=Math.round(clamp(SH*0.043,12,16)),lines,tw=bw-ph-46;
  for(;;){ctx.font="600 "+fs+"px system-ui";lines=v252Wrap(L.txt,tw);if(lines.length<=3||fs<=11)break;fs--;}
  var lh=Math.round(fs*1.34),nameFs=Math.round(clamp(fs*0.82,10,13)),textH=lines.length*lh,bh=Math.max(ph+14,textH+30),bx=(SW-bw)/2,by=SH-s.b-bh-6;
  var mw=0;for(var i=0;i<lines.length;i++)mw=Math.max(mw,ctx.measureText(lines[i]).width);
  return {bx:bx,by:by,bw:bw,bh:bh,ph:ph,fs:fs,lh:lh,nameFs:nameFs,lines:lines,tw:tw,mw:mw,top:by-nameFs*0.9};
}
function v252Spk(L){
  if(!L||!game)return null;var p=game.player,sh=31*layout.scale*(CFG.CHAR||1);
  if(L.who==="hero"&&L.hero&&!(p&&p.hero===L.hero)){for(var i=0;i<RA.list.length;i++)if(RA.list[i].hero===L.hero)return {x:RA.list[i].x,y:RA.list[i].y,h:sh*1.1};}
  var P=typeof bzbSpeaker==="function"?bzbSpeaker(L):null;if(P)return P;
  if(L.who==="korv"||L.who==="yoshi"){var b=game.boss;if(b)return {x:b.x,y:b.y,h:sh*1.6,lift:b.lift||0};}
  return null;}
tdDlgDraw=function(){
  var D=TDLG;if(!D)return;var L=D.lines[Math.min(D.i,D.lines.length-1)],s=layout.safe,a=D.a,hero=L.who==="hero";
  hellLetterbox(a*0.45);
  var Y=v252DlgLayout(L),bx=Y.bx,by=Y.by+(1-a)*24,bw=Y.bw,bh=Y.bh,ph=Y.ph,col=L.col||(hero?"#4fc3ff":"#ff9e40");DC.lay=Y;
  ctx.save();ctx.globalAlpha=a;
  ctx.save();ctx.shadowColor="rgba(0,0,0,0.5)";ctx.shadowBlur=12;ctx.shadowOffsetY=3;var bg=ctx.createLinearGradient(0,by,0,by+bh);bg.addColorStop(0,"rgba(28,22,34,0.94)");bg.addColorStop(1,"rgba(10,8,14,0.94)");ctx.fillStyle=bg;roundRect(ctx,bx,by,bw,bh,14);ctx.fill();ctx.restore();
  ctx.strokeStyle=col;ctx.globalAlpha=a*0.9;ctx.lineWidth=2;roundRect(ctx,bx,by,bw,bh,14);ctx.stroke();ctx.globalAlpha=a;
  ctx.fillStyle="rgba(255,255,255,0.05)";roundRect(ctx,bx+3,by+3,bw-6,Math.min(18,bh*0.3),11);ctx.fill();
  var px=hero?bx+bw-ph-9:bx+9,py=by+(bh-ph)/2;tdPortrait(L,px,py,ph,ph);
  var tx=hero?bx+16:bx+ph+24;
  /* name badge on the top edge */
  var nm=(L.name||"").toUpperCase();ctx.font="900 "+Y.nameFs+"px system-ui";var nw=ctx.measureText(nm).width+18,nh=Y.nameFs+8,ny=by-nh*0.55;
  if(nm){ctx.fillStyle=col;roundRect(ctx,tx-6,ny,nw,nh,nh/2);ctx.fill();ctx.strokeStyle="rgba(255,255,255,0.85)";ctx.lineWidth=1.5;roundRect(ctx,tx-6,ny,nw,nh,nh/2);ctx.stroke();
    ctx.fillStyle="#140c08";ctx.textAlign="left";ctx.textBaseline="middle";ctx.fillText(nm,tx+3,ny+nh/2+0.5);}
  /* text: wrapped from the FULL line so it never re-flows while typing; all lines fit (font shrinks a step instead of cutting) */
  ctx.font="600 "+Y.fs+"px system-ui";ctx.fillStyle="#fff8ee";ctx.textAlign="left";ctx.textBaseline="alphabetic";
  var left=Math.floor(D.ch),ty0=by+(bh-Y.lines.length*Y.lh)/2+Y.fs*0.98+3,drawn=0;
  for(var i=0;i<Y.lines.length;i++){var ln=Y.lines[i],part=ln.slice(0,Math.max(0,left));left-=ln.length+1;if(part){ctx.fillText(part,tx,ty0+i*Y.lh);}drawn++;}
  Y.drawn=drawn;
  if(D.ch>=L.txt.length){var bl=0.5+0.5*Math.sin(D.t*6);ctx.globalAlpha=a*(0.5+0.5*bl);ctx.fillStyle="#ffd180";ctx.beginPath();var ax=hero?bx+bw-ph-24:bx+bw-18,ay=by+bh-12;ctx.moveTo(ax-6,ay-4);ctx.lineTo(ax+6,ay-4);ctx.lineTo(ax,ay+3);ctx.closePath();ctx.fill();ctx.globalAlpha=a;}
  var R=tdDlgSkipRect();ctx.fillStyle="rgba(0,0,0,0.55)";roundRect(ctx,R.x,R.y,R.w,R.h,8);ctx.fill();ctx.strokeStyle="rgba(255,255,255,0.35)";ctx.lineWidth=1;roundRect(ctx,R.x,R.y,R.w,R.h,8);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="800 12px system-ui";ctx.textAlign="center";ctx.textBaseline="alphabetic";ctx.fillText("SALTAR ▸▸",R.x+R.w/2,R.y+R.h/2+4);
  ctx.globalAlpha=a*0.5;ctx.font="11px system-ui";ctx.fillText("Toca para continuar",SW/2,Math.max(s.t+12,ny-6));
  ctx.restore();
  /* marker over whoever is talking (or an edge arrow if they are off screen) */
  try{var P=v252Spk(L);if(P){var sc2=Math.max(0.8,Math.min(1.3,layout.scale*0.9)),A=bzbHead(P.x,P.y,P.h,P.lift),bob=Math.sin(D.t*6)*3*sc2,boxTop=ny-4;DC.spk={x:A.x,y:A.y,boxTop:boxTop};
    if(A.x<s.l+8||A.x>SW-s.r-8||A.y<s.t+8||A.y>boxTop){bzbEdge(A.x,A.y,clamp(A.x,s.l+24,SW-s.r-24),clamp(A.y,s.t+24,boxTop-16),col,sc2);}
    else{ctx.save();ctx.globalAlpha=D.a;ctx.translate(A.x,A.y-8*sc2+bob);ctx.fillStyle=col;ctx.strokeStyle="#fff";ctx.lineWidth=2*sc2;ctx.beginPath();ctx.moveTo(-9*sc2,-12*sc2);ctx.lineTo(9*sc2,-12*sc2);ctx.lineTo(0,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}}else DC.spk=null;}catch(e){}
};
tdDlgUpdate=function(dt){
  var D=TDLG;if(!D){game.state="playing";return;}
  D.t+=dt;D.a=Math.min(1,D.a+dt*4);
  if(D.out){D.outT+=dt;D.a=Math.max(0,1-D.outT*4);if(D.outT>=0.25){TDLG=null;game.state="playing";DC.ret={t:0,from:layout.viewW,cx:game.camX,cy:game.camY};if(D.onEnd)D.onEnd();}return;}
  var L=D.lines[D.i];D.ch=Math.min(L.txt.length,D.ch+dt*46);
  /* speaker camera: frame whoever talks above the box, with a gentle zoom */
  var base=layout.baseViewW||380,zw=base*0.86;hellSetView(layout.viewW+(zw-layout.viewW)*(1-Math.exp(-3*dt)));
  var P=v252Spk(L),tgt=P?{x:P.x,y:P.y}:(D.cam?{x:D.cam.x,y:D.cam.y}:{x:game.player.x,y:game.player.y}),k=1-Math.exp(-3.2*dt);
  var Y=DC.lay||{top:SH*0.7},s=layout.safe,hs=P?(P.h||40)+(P.lift||0)*layout.scale:30;
  var want=(s.t+Y.top)/2+hs*0.5; /* screen y of the speaker's feet */
  var cy=tgt.y-(want-layout.gameY-layout.gameDrawH/2)/(CFG.YSCALE*layout.scale);
  cabCam(tgt.x,cy,k);D.camT={x:tgt.x,y:cy};
  if(typeof updateFX==="function")updateFX(dt);
};
(function(){
  /* after a dialogue: ease the zoom back instead of snapping */
  if(typeof updateCam==="function"){var _uc=updateCam;updateCam=function(dt){var r=_uc.apply(this,arguments);
    var R=DC.ret;if(R&&game&&game.state==="playing"){R.t+=dt;var u=smooth01(R.t/0.7),want=layout.viewW;if(u<1)hellSetView(R.from+(want-R.from)*u);else DC.ret=null;}else if(R&&game&&game.state!=="td_dlg"&&game.state!=="pause")DC.ret=null;return r;};}
  /* cinematic speech bubbles: remember who speaks (world point) so the cinematic camera can lean toward them */
  if(typeof cabBubble==="function"){var _cb=cabBubble;cabBubble=function(ax,ay,txt){
    try{var st=game&&game.state;if(txt&&st&&st!=="playing"&&st!=="td_dlg"&&st!=="boss_intro"){var wx=game.camX+(ax-layout.gameX-layout.gameDrawW/2)/layout.scale,wy=game.camY+(ay-layout.gameY-layout.gameDrawH/2)/(CFG.YSCALE*layout.scale);DC.bub={x:wx,y:wy,t:performance.now(),st:st};}}catch(e){}
    return _cb.apply(this,arguments);};}
  function lean(tx,ty){var B=DC.bub;if(!B||performance.now()-B.t>250||!game||B.st!==game.state)return null;
    var vw=worldW(),vh=worldH(),bx=B.x,by=B.y+vh*0.18,dx=clamp((bx-tx)*0.45,-vw*0.22,vw*0.22),dy=clamp((by-ty)*0.45,-vh*0.22,vh*0.22);DC.lean={dx:dx,dy:dy};return {x:tx+dx,y:ty+dy};}
  ["w3Cam","w4Cam","w5Cam"].forEach(function(fn){var o=window[fn];if(typeof o!=="function")return;window[fn]=function(tx,ty,k){var L=lean(tx,ty);if(L){tx=L.x;ty=L.y;}return o.call(this,tx,ty,k);};});
  var _cc=cabCam;cabCam=function(tx,ty,k){var st=game&&game.state;if(st&&st!=="td_dlg"&&st!=="playing"){var L=lean(tx,ty);if(L){tx=L.x;ty=L.y;}}return _cc.apply(this,[tx,ty,k]);};
})();
/* ======================= 5) treasure chest: painted 3D sprite, ~0.6x ======================= */
var TR3={img:null,ok:0};
(function(){var tries=0;function go(){var im=new Image();im.onload=function(){TR3.img=im;TR3.ok=1;};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src="assets/ui/world_chest.webp?v=25.2";}go();})();
var TR3_W=38; /* world draw width (v25.1 chest was ~62) */
trDrawGround=function(ev){
  var s=toScreen(ev.x,ev.y),sc=layout.scale,ys=CFG.YSCALE,t=game.time||0;
  ctx.save();
  ctx.fillStyle="rgba(0,0,0,0.22)";fillEllipse(ctx,s.x+1*sc,s.y+1.5*sc,17*sc,6.5*sc);
  ctx.fillStyle="rgba(0,0,0,0.3)";fillEllipse(ctx,s.x+1*sc,s.y+1*sc,12*sc,4.2*sc);
  ctx.globalCompositeOperation="lighter";
  var a=0.2+0.08*Math.sin(t*3),gr=ctx.createRadialGradient(s.x,s.y,1,s.x,s.y,22*sc);gr.addColorStop(0,"rgba(255,214,90,"+a+")");gr.addColorStop(1,"rgba(255,214,90,0)");ctx.fillStyle=gr;fillEllipse(ctx,s.x,s.y,22*sc,10*sc);
  for(var i=0;i<TR.fx.length;i++){var f=TR.fx[i];if(f.k!=="ping")continue;var u=f.t/f.dur,fs=toScreen(f.x,f.y);
    for(var r=0;r<2;r++){var uu=u*1.5-r*0.25;if(uu<=0||uu>=1)continue;ctx.globalAlpha=(1-uu)*0.6;ctx.strokeStyle=r?"#b9ffd9":"#ffe082";ctx.lineWidth=(2.2-1.4*uu)*sc;ctx.beginPath();ctx.ellipse(fs.x,fs.y,(9+uu*44)*sc,(9+uu*44)*ys*sc,0,0,7);ctx.stroke();}
    var ba=(u<0.1?u/0.1:1-Math.max(0,(u-0.25)/0.75))*0.28,bh=80*sc;ctx.globalAlpha=1;
    if(ba>0){var vg=ctx.createLinearGradient(0,fs.y-bh,0,fs.y);vg.addColorStop(0,"rgba(255,236,150,0)");vg.addColorStop(1,"rgba(255,226,120,"+ba+")");ctx.fillStyle=vg;ctx.beginPath();ctx.moveTo(fs.x-8*sc,fs.y);ctx.lineTo(fs.x-4*sc,fs.y-bh);ctx.lineTo(fs.x+4*sc,fs.y-bh);ctx.lineTo(fs.x+8*sc,fs.y);ctx.closePath();ctx.fill();}}
  ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";ctx.strokeStyle="rgba(255,224,130,0.55)";ctx.lineWidth=1.2*sc;ctx.setLineDash([4*sc,4*sc]);ctx.lineDashOffset=-t*14*sc;
  ctx.beginPath();ctx.ellipse(s.x,s.y,16*sc,7*sc,0,0,7);ctx.stroke();ctx.setLineDash([]);
  ctx.restore();
};
trDrawSorted=function(ev){
  var sc=layout.scale,t=game.time||0,s=toScreen(ev.x,ev.y);
  var age=ev._trAge||9,drop=age<0.6?(1-age/0.6):0;drop=drop*drop*80*sc;var bob=Math.sin(t*2.2)*1.0*sc;
  ctx.save();ctx.translate(s.x,s.y-bob-drop);if(age<0.6)ctx.globalAlpha=Math.min(1,age/0.25);
  var sq=age>=0.6&&age<0.8?0.08*Math.sin((age-0.6)/0.2*Math.PI):0;ctx.scale(1+sq*0.6,1-sq);
  var W=TR3_W*sc,H;
  if(TR3.img){H=W*TR3.img.height/TR3.img.width;
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha*=0.22+0.1*Math.sin(t*3);ctx.drawImage(glowSpr("#ffd54f"),-W*0.75,-H*1.05,W*1.5,H*1.2);ctx.restore();
    ctx.drawImage(TR3.img,-W/2,-H+2*sc,W,H);
    var sw=(t*0.5)%2.4;if(sw<1){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.3*Math.sin(sw*Math.PI);ctx.beginPath();ctx.rect(-W/2,-H,W,H);ctx.clip();ctx.transform(1,0,-0.5,1,0,0);
      var x=-W*0.6+sw*W*1.4,sg=ctx.createLinearGradient(x-4*sc,0,x+4*sc,0);sg.addColorStop(0,"rgba(255,255,255,0)");sg.addColorStop(0.5,"rgba(255,250,220,0.9)");sg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=sg;ctx.fillRect(x-5*sc,-H*1.1,10*sc,H*1.3);ctx.restore();}}
  else{var S=trChestSpr(),k=sc*0.47;H=S.h*k;ctx.drawImage(S.c,-S.ax*k,-S.ay*k,S.w*k,S.h*k);}
  ctx.restore();
  for(var i=0;i<2;i++){var ph=(t*0.8+i*0.5)%1,sx=s.x+[-14,15][i]*sc,sy=s.y-bob-drop-[22,30][i]*sc-ph*6*sc;trSparkle(sx,sy,(1.5+2.2*Math.sin(ph*Math.PI))*sc,Math.sin(ph*Math.PI)*0.85);}
  var my=s.y-bob-drop-(H||36*sc)-10*sc+Math.sin(t*4)*2*sc;
  ctx.save();ctx.globalAlpha=0.92;ctx.fillStyle="#ffe082";ctx.strokeStyle="rgba(70,40,0,0.85)";ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(s.x-4*sc,my-6*sc);ctx.lineTo(s.x+4*sc,my-6*sc);ctx.lineTo(s.x,my);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
};
/* ======================= test hooks ======================= */
window.__v252={err:function(){return {n:V252.err,last:V252.lastErr||null};},bossMusic:v252BossMusic,bossAnim:function(){return V252B.stat;},lastMus:function(){return V252.lastMus;},
  allies:function(){return {list:RA.list.map(function(a){return {h:a.hero,hp:Math.round(a.hp),max:a.maxHp,x:Math.round(a.x),y:Math.round(a.y),down:a.down,sup:Math.round(a.super||0),pose:a.wjPose||a.pfPose||null};}),stats:RA.stats,spawned:RA.spawned};},
  spawnAlly:function(id,x,y){RA.spawned[id]=0;return !!raSpawn(id,x,y);},
  dlg:function(){var D=TDLG;if(!D)return null;var L=D.lines[Math.min(D.i,D.lines.length-1)],Y=DC.lay,s=layout.safe;return {i:D.i,who:L.who,name:L.name,txt:L.txt,ch:Math.floor(D.ch),lay:Y?{bx:Y.bx,by:Y.by,bw:Y.bw,bh:Y.bh,fs:Y.fs,n:Y.lines.length,drawn:Y.drawn,tw:Y.tw,mw:Math.round(Y.mw),top:Y.top}:null,spk:DC.spk,SW:SW,SH:SH,safe:s,viewW:layout.viewW,base:layout.baseViewW};},
  chest:function(){return {img:TR3.ok,w:TR3_W};},lean:function(){return DC.lean||null;}};
