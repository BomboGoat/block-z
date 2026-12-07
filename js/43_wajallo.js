/* v24.0 — WAJALLO (Capítulo 2 hero).
   Curly hair, goatee, black camo fatigues. Bare-knuckle brawler: an auto combo JAB → CROSS → KICK. Each hit has its
   own painted pose (wajallo_jab_f / wajallo_cross_f / wajallo_kick_f) with a lunge, torso twist and recovery, an impact
   flash + dust on connect, and the kick launches enemies away (strong knockback, small stun).
   ULTI "BOMBA NUCLEAR": radio call → siren → the bomb whistles down → white flash → mushroom cloud + shockwave that
   wipes every normal enemy on screen and deals heavy (capped) damage to bosses. Charges 2.6× slower than other ultis.
   The cinematic freezes the round (no hits taken), uses cached sprites only and can be skipped with a tap.
   Unlocked in Capítulo 2 (freed from Celestia's cage in the Reino de las Nubes, profile v9 flag PROF.unl.wajallo). */
var WJ={nuke:null,spr:{},sprN:0,loading:0,cache:{}};
var WJ_META={
 wajallo_f:{file:"assets/spr/wajallo_f.webp",w:170,h:372,fx:0.488,fy:0.992,hx:0.86,hy:0.45,ex:0.55,ey:0.24},
 wajallo_jab_f:{file:"assets/spr/wajallo_jab_f.webp",w:252,h:372,fx:0.393,fy:0.992,hx:0.95,hy:0.36,ex:0.5,ey:0.24},
 wajallo_cross_f:{file:"assets/spr/wajallo_cross_f.webp",w:254,h:372,fx:0.409,fy:0.992,hx:0.95,hy:0.34,ex:0.5,ey:0.24},
 wajallo_kick_f:{file:"assets/spr/wajallo_kick_f.webp",w:280,h:372,fx:0.312,fy:0.992,hx:0.95,hy:0.5,ex:0.5,ey:0.24}};
var WJ_COMBO=[
 {k:"jab",t:0.20,hitAt:0.06,dmg:1.0,arc:0.95,reach:30,knock:90,lunge:8,cd:0.30,snd:0.9},
 {k:"cross",t:0.24,hitAt:0.08,dmg:1.35,arc:1.0,reach:34,knock:140,lunge:12,cd:0.34,snd:0.8},
 {k:"kick",t:0.36,hitAt:0.12,dmg:2.1,arc:1.25,reach:44,knock:560,lunge:16,cd:0.62,snd:0.7}];
function wjLoad(){
  if(WJ.loading)return;WJ.loading=1;
  Object.keys(WJ_META).forEach(function(k){var tries=0;function go(){var im=new Image();im.onload=function(){if(!WJ.spr[k]){WJ.spr[k]=im;WJ.sprN++;ART.imgs[k]=im;if(ART.meta)ART.meta[k]=WJ_META[k];}};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src=WJ_META[k].file+"?v=24.5.1"+(tries?"&r="+tries:"");}go();});
}
function wjUnlocked(){try{return !!(PROF&&((PROF.unl&&PROF.unl.wajallo)||PROF._dev));}catch(e){return false;}}
function wjUnlock(){try{PROF.unl=PROF.unl||{};if(!PROF.unl.wajallo){PROF.unl.wajallo=Date.now();PROF._wjNew=1;profSave();return 1;}}catch(e){}return 0;}
/* ---------- registration in every per-hero table ---------- */
HEROES.push({id:"wajallo",name:"Wajallo",desc:"Soldado de élite a puño limpio. Combo puño-puño-patada. Superataque: Bomba nuclear.",hp:170,spd:104,dmg:110,wpn:"Puños",col:"#212121"});
ART_MAP.wajallo={f:"wajallo_f",jab:"wajallo_jab_f",cross:"wajallo_cross_f",kick:"wajallo_kick_f"};
if(typeof HSEL!=="undefined")HSEL.wajallo={role:"PELEADOR",rar:"LEGENDARIO",rc:"#ffb300",ulti:"Bomba nuclear",uDesc:"Pide un ataque aéreo: cae una bomba nuclear que limpia TODA la pantalla y hace muchísimo daño a los jefes. Tarda mucho en cargarse.",wDesc:"Combo cuerpo a cuerpo: puño, puño y patada. La patada lanza a los zombis lejos.",pas:"Instinto de soldado",pDesc:"Cada combo completo le cura un poco y le da 0,4 s de invulnerabilidad al patear.",st:[0.78,0.82,0.74,0.7,0.3,1.0]};
if(typeof HS_PAL!=="undefined")HS_PAL.wajallo="#9e9e9e";
if(typeof HS_WI!=="undefined")HS_WI.wajallo="👊";
if(typeof PL_HIT!=="undefined")PL_HIT.wajallo="255,214,150";
if(typeof SKINS!=="undefined")SKINS.wajallo=[{id:"orig",name:"Original"}];
if(typeof UPG_HERO!=="undefined")UPG_HERO.wajallo={tanky:1,fortress:1,berserk:1,thorns:1,frenzy:1,bloodlust:1,lifesteal:1,shieldRegen:1};
if(typeof V22_HERO_SND!=="undefined")V22_HERO_SND.wajallo={hurt:0.95,step:1.0,pw:0.9,lay:"sx_punch"};
if(typeof YC_ROLE!=="undefined")YC_ROLE.wajallo={pref:44,melee:1,col:"#bdbdbd"};
if(typeof HERO_WPN!=="undefined")HERO_WPN.wajallo=null;
if(typeof HERO_SPR!=="undefined")HERO_SPR.wajallo=["wajallo_f"];
(function(){
  var _mhl=makeHeroLook;
  makeHeroLook=function(id){if(id==="wajallo")return{kind:"player",hero:"wajallo",skin:"#c98c62",skinShadow:"#9a6340",skinLight:"#e0aa82",hair:"#1b120c",brow:"#1b120c",beardCol:"#1b120c",eye:"#3e2723",eyeWhite:"#f5f0e8",hoodie:"#2b2b2b",hoodieDark:"#141414",hoodieLight:"#4a4a4a",pants:"#262626",pantsDark:"#111",shoe:"#0d0d0d",curl:1,goatee:1};return _mhl.apply(this,arguments);};
  var _ah=applyHero;
  applyHero=function(p,id){
    if(id!=="wajallo")return _ah.apply(this,arguments);
    _ah.call(this,p,"classic");p.hero="wajallo";p.look=makeHeroLook("wajallo");
    p.weapon="wjfist";p.fireCooldown=0.30;p.maxHp=170;p.hp=170;p.speedMul=1.04;p.armorMul=0.9;p.damageMul=1.1;p.twoHand=0;p.hasMelee=0;
    p.wjStep=0;p.wjLast=-9;p.wjPose=null;p.wjPoseT=0;p.wjHitDone=1;p.wjDmg=19;
    wjLoad();
  };
  var _hr=heroRange;heroRange=function(p){if(p&&p.hero==="wajallo")return 58*(p.rangeMul||1)*(p.wjLongArm?1.25:1);return _hr.apply(this,arguments);};
  var _sk=superKind;superKind=function(p){if(p&&p.hero==="wajallo")return "nuke";return _sk.apply(this,arguments);};
  var _sp=superPreview;superPreview=function(p,ang){if(p&&p.hero==="wajallo")return{kind:"cannon",ang:ang,len:70,n:1,spread:0};return _sp.apply(this,arguments);};
  /* the slowest ulti in the game: 2.6x the normal cost (Superataque rápido still helps) */
  var _sc=superCost;superCost=function(p){var c=_sc.apply(this,arguments);if(p&&p.hero==="wajallo")c*=p.wjFastNuke?2.1:2.6;return c;};
  var _hhl=heroHandLiftPx;heroHandLiftPx=function(p){if(p&&p.hero==="wajallo"){var sc=layout.scale||1;return Math.max(12,0.55*artTargetH(p.look,sc)*(p.scale||1));}return _hhl.apply(this,arguments);};
  var _fw=fireWeapon;
  fireWeapon=function(p){
    if(!p||p.hero!=="wajallo")return _fw.apply(this,arguments);
    if(typeof game!=="undefined"&&game&&game.state!=="playing")return;
    if(WJ.nuke)return;
    var n=findNearestZombie(p,heroRange(p));if(!n)return;
    wjStrike(p,n);
  };
  var _fs=fireSuper;
  fireSuper=function(p,ang){
    if(!p||p.hero!=="wajallo")return _fs.apply(this,arguments);
    if(p.grabbed||WJ.nuke||(p.super||0)<superCost(p))return;
    if(typeof game!=="undefined"&&game&&game.state!=="playing")return;
    p.super=0;wjNukeStart(p);
  };
  /* pose sprite swap */
  var _ae=artEntry;
  artEntry=function(look,dir,pose){
    if(look&&look.hero==="wajallo"&&look.kind==="player"&&ART.ready){
      var nm=look._wjPose?("wajallo_"+look._wjPose+"_f"):"wajallo_f",img=WJ.spr[nm]||WJ.spr.wajallo_f,meta=WJ_META[img===WJ.spr[nm]?nm:"wajallo_f"];
      if(!img){wjLoad();return null;}
      var fl=(dir<=1||dir===7)?1:(dir>=3&&dir<=5)?-1:1;
      return{img:img,meta:meta,flip:fl<0,key:"wajallo",name:img===WJ.spr[nm]?nm:"wajallo_f"};
    }
    return _ae.apply(this,arguments);
  };
  var _dh=drawHero;
  drawHero=function(){
    var p=game&&game.player;
    if(!p||p.hero!=="wajallo")return _dh.apply(this,arguments);
    p.look._wjPose=p.wjPoseT>0?p.wjPose:null;
    var m0=p.muzzle;p.muzzle=0;
    try{return _dh.apply(this,arguments);}finally{p.muzzle=m0;}
  };
  var _dc=drawChar34;
  drawChar34=function(x,y,look,ang,anim,opts){if(look&&look.hero==="wajallo"&&opts){opts.wpn=null;opts.twoHand=0;if(look._wjPose){opts.aim=WJ.faceA!=null?WJ.faceA:opts.aim;opts.pose="atk";opts.noRig=1;}}return _dc.apply(this,arguments);};
  var _up=update;
  update=function(dt){
    var r=_up.apply(this,arguments);
    try{var p=game&&game.player;if(p&&p.hero==="wajallo"&&game.state==="playing"&&!WJ.nuke)wjTick(p,dt||0.016);}catch(e){}
    return r;
  };
})();
/* ---------- the combo ---------- */
function wjStrike(p,n){
  var t=game.time||0;if(t-(p.wjLast||-9)>0.95)p.wjStep=0;
  var C=WJ_COMBO[p.wjStep%3];
  var a=Math.atan2(n.y-p.y,n.x-p.x);p.aimAng=a;p.facing=a;if(p.faceAng!=null)p.faceAng=a;WJ.faceA=a;
  var d=dist(p.x,p.y,n.x,n.y);
  if(d>p.r+n.r+6){var ln=Math.min(C.lunge,d-(p.r+n.r+4));if(ln>0){moveWithSlide(p,Math.cos(a)*ln,Math.sin(a)*ln);}}
  p.wjPose=C.k;p.wjPoseT=p.wjPoseMax=C.t;p.wjHitDone=0;p.wjHitAt=C.t-C.hitAt;p.wjCur=p.wjStep%3;p.wjA=a;
  markAttack(p,"punch",C.t);
  p.fireTimer=C.cd*(p.cdMul||1)*(p.wjFastHands?0.82:1);p.fireCooldown=Math.max(0.12,p.fireTimer);
  p.wjLast=t;p.wjStep=(p.wjStep+1)%3;
  try{playSfxBuf("sx_swish",0.35,C.k==="kick"?0.8:1.15);}catch(e){}
}
function wjTick(p,dt){
  if(p.wjPoseT>0){p.wjPoseT-=dt;
    if(!p.wjHitDone&&p.wjPoseT<=p.wjHitAt){p.wjHitDone=1;wjHit(p,WJ_COMBO[p.wjCur]);}
    if(p.wjPoseT<=0){p.wjPoseT=0;p.wjPose=null;}}
  if(p.wjShield>0)p.wjShield-=dt;
}
function wjHit(p,C){
  var a=p.wjA,i,z,hits=0,sc=1,dm=(p.wjDmg||19)*C.dmg*(p.damageMul||1);
  if(p.berserk&&p.hp/p.maxHp<0.4)dm*=1.5;if(p.bloodlust)dm*=(1+0.04*(p.bloodStacks||0));
  var reach=(C.reach+(p.wjLongArm?10:0))*(p.rangeMul||1),arc=C.arc*(p.wjWide?1.3:1),kick=C.k==="kick";
  var hx=p.x+Math.cos(a)*(p.r+reach*0.55),hy=p.y+Math.sin(a)*(p.r+reach*0.55);
  for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(z.dead||z.dying||z.ghost||z.spawnT>0.3)continue;
    var dx=z.x-p.x,dy=z.y-p.y,dd=Math.sqrt(dx*dx+dy*dy);if(dd>p.r+z.r+reach)continue;
    var da=Math.atan2(dy,dx)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>arc&&dd>p.r+z.r+2)continue;
    var crit=Math.random()<(p.critChance||0),dmg=dm*(crit?(p.critMul||2):1);
    hurtZombie(z,dmg,p.x,0,{fromY:p.y,crit:crit});hits++;
    var kk=C.knock*(p.wjHeavyKick&&kick?1.45:1),ux=dx/(dd||1),uy=dy/(dd||1);
    if(typeof zKnock==="function")zKnock(z,{knock:kk,vx:ux,vy:uy});
    if(kick&&!z.isBoss){z.stun=Math.max(z.stun||0,p.wjHeavyKick?0.7:0.45);z._wjFly=0.35;}
    if(kick&&p.wjKickWave&&!z.isBoss&&z.hp>0)z._wjWave=1;
    if(p.lifesteal&&p.hp<p.maxHp)p.hp=Math.min(p.maxHp,p.hp+dmg*p.lifesteal*0.5);
  }
  /* impact: flash + dust + sparks even on a whiff the dust still puffs */
  var s=toScreen(hx,hy);
  if(hits){
    var FX=typeof wjFx==="function"?wjFx():null;
    if(typeof g24Flash==="function")g24Flash(hx,hy,kick?70:40,FX?FX.g:"#ffe0b2",kick?0.22:0.14);
    WJ.fx=WJ.fx||[];WJ.fx.push({x:hx,y:hy,t:0,max:kick?0.3:0.18,k:kick?2:1,a:a,g:FX&&FX.g,s:FX&&FX.s});if(WJ.fx.length>8)WJ.fx.shift();
    var np=(game.particles||[]).length<90?(kick?6:3):1;
    for(i=0;i<np;i++){var pa=a+rand(-0.9,0.9),sp=addParticle(hx,hy,FX?FX.p[i%2]:i%2?"#fff3e0":"#ffcc80",0.18,Math.cos(pa)*rand(200,360),Math.sin(pa)*rand(160,280),rand(5,8),11);if(sp)sp.lift=18;}
    for(i=0;i<(kick?4:2);i++){var dp=addParticle(hx+rand(-6,6),hy+rand(-3,3),"#d7ccc8",0.45,rand(-40,40),rand(-20,20),rand(5,8),8);if(dp)dp.lift=1;}
    try{playSfxBuf("sx_punch",kick?0.75:0.55,kick?0.72:(C.k==="cross"?0.95:1.12));}catch(e){}
    if(kick){shake(4);if(typeof gfxHitStop==="function")gfxHitStop(0.05,"big");p.wjShield=0.4;p.invuln=Math.max(p.invuln||0,0.4);
      if(p.wjComboHeal!==0){p.hp=Math.min(p.maxHp,p.hp+Math.max(2,Math.round(p.maxHp*(p.wjComboHealV||0.02))));}
      if(p.wjKickWave){game.novas=game.novas||[];wjKickWave(p,hx,hy,a);}}
    else shake(1.2);
  }else{
    for(i=0;i<2;i++){var dp2=addParticle(hx,hy,"#d7ccc8",0.35,rand(-30,30),rand(-15,15),rand(4,6),8);if(dp2)dp2.lift=1;}
  }
}
function wjSay(x,y,t,c){floatText(x,y-34,t,c);}
function wjKickWave(p,x,y,a){
  /* "Onda de patada" card: the kick also sends a short shock-cone that pushes everything behind the target */
  var i,z;for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(z.dead||z.dying)continue;var dx=z.x-p.x,dy=z.y-p.y,dd=Math.sqrt(dx*dx+dy*dy);if(dd>140)continue;
    var da=Math.atan2(dy,dx)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>0.6)continue;
    hurtZombie(z,(p.wjDmg||19)*0.9*(p.damageMul||1),p.x,0,{fromY:p.y});if(typeof zKnock==="function")zKnock(z,{knock:320,vx:dx/(dd||1),vy:dy/(dd||1)});}
  WJ.fx=WJ.fx||[];WJ.fx.push({x:x,y:y,t:0,max:0.35,k:3,a:a});
}
/* impact stars drawn on top of the world (cheap: two strokes + one cached glow) */
(function(){
  var _dw=drawWorld;
  drawWorld=function(){
    var r=_dw.apply(this,arguments);
    if(WJ.fx&&WJ.fx.length&&game){var sc=layout.scale,i,f,dt=0.016;
      for(i=WJ.fx.length-1;i>=0;i--){f=WJ.fx[i];f.t+=dt;var u=f.t/f.max;if(u>=1){WJ.fx.splice(i,1);continue;}
        var s=toScreen(f.x,f.y),lift=(f.k===2?16:22)*sc,R=(f.k===3?46:f.k===2?20:13)*sc*(0.6+0.6*u);
        ctx.save();ctx.translate(s.x,s.y-lift);ctx.globalAlpha=(1-u);
        if(f.k===3){ctx.strokeStyle="rgba(255,236,200,0.9)";ctx.lineWidth=3*sc*(1-u);ctx.beginPath();ctx.ellipse(0,lift,R*1.4,R*0.55,0,f.a-0.7,f.a+0.7);ctx.stroke();}
        else{ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr(f.g||"#ffe0b2"),-R*1.2,-R*1.2,R*2.4,R*2.4);ctx.globalCompositeOperation="source-over";
          ctx.strokeStyle=f.s||"#fffde7";ctx.lineWidth=2*sc;ctx.beginPath();for(var k=0;k<(f.k===2?8:6);k++){var aa=k/(f.k===2?8:6)*6.283+f.a,r0=R*0.35,r1=R*(k%2?0.8:1.15);ctx.moveTo(Math.cos(aa)*r0,Math.sin(aa)*r0*0.8);ctx.lineTo(Math.cos(aa)*r1,Math.sin(aa)*r1*0.8);}ctx.stroke();}
        ctx.restore();}
      ctx.globalAlpha=1;}
    return r;
  };
})();
/* ---------- ULTI: BOMBA NUCLEAR ---------- */
function wjBombSpr(){var c=WJ.cache.bomb;if(c)return c;c=document.createElement("canvas");c.width=48;c.height=112;var g=c.getContext("2d");
  var gb=g.createLinearGradient(6,0,42,0);gb.addColorStop(0,"#2e3a24");gb.addColorStop(0.45,"#6b7b52");gb.addColorStop(1,"#1d2416");
  g.fillStyle="#111";g.beginPath();g.moveTo(10,20);g.lineTo(2,4);g.lineTo(22,14);g.lineTo(26,14);g.lineTo(46,4);g.lineTo(38,20);g.fill();
  g.fillStyle=gb;g.beginPath();g.ellipse(24,62,16,44,0,0,7);g.fill();g.strokeStyle="#0d0f0a";g.lineWidth=2.5;g.stroke();
  g.fillStyle="#ffd600";g.fillRect(9,48,30,6);g.fillStyle="#111";for(var i=0;i<5;i++)g.fillRect(10+i*6,48,3,6);
  g.fillStyle="rgba(255,255,255,0.25)";g.beginPath();g.ellipse(18,58,3,26,0,0,7);g.fill();
  WJ.cache.bomb=c;return c;}
function wjCloudSpr(){var c=WJ.cache.cloud;if(c)return c;c=document.createElement("canvas");c.width=c.height=128;var g=c.getContext("2d");
  var gr=g.createRadialGradient(56,52,6,64,64,62);gr.addColorStop(0,"rgba(255,248,225,1)");gr.addColorStop(0.35,"rgba(255,183,77,0.95)");gr.addColorStop(0.7,"rgba(150,70,40,0.75)");gr.addColorStop(1,"rgba(60,40,40,0)");
  g.fillStyle=gr;g.beginPath();g.arc(64,64,62,0,7);g.fill();WJ.cache.cloud=c;return c;}
function wjSmokeSpr(){var c=WJ.cache.smoke;if(c)return c;c=document.createElement("canvas");c.width=c.height=96;var g=c.getContext("2d");
  var gr=g.createRadialGradient(44,40,4,48,48,46);gr.addColorStop(0,"rgba(190,180,170,0.95)");gr.addColorStop(0.6,"rgba(110,96,90,0.7)");gr.addColorStop(1,"rgba(60,50,50,0)");
  g.fillStyle=gr;g.beginPath();g.arc(48,48,46,0,7);g.fill();WJ.cache.smoke=c;return c;}
function wjNukeTarget(p){
  /* centroid of the enemies on screen, pulled toward the hero so the mushroom stays in frame */
  var sx=0,sy=0,n=0,i,z,zs=game.zombies;
  for(i=0;i<zs.length;i++){z=zs[i];if(z.dead||z.dying||!onScreen(z.x,z.y,0))continue;sx+=z.x;sy+=z.y;n++;}
  var a=p.aimAng||0,tx=n?sx/n:p.x+Math.cos(a)*110,ty=n?sy/n:p.y+Math.sin(a)*60;
  var mx=SW*0.22/layout.scale,my=SH*0.12/layout.scale;
  tx=clamp(tx,game.camX-mx,game.camX+mx);ty=clamp(ty,game.camY-my*0.4,game.camY+my*1.6);
  return{x:tx,y:ty};
}
function wjNukeStart(p){
  var T=wjNukeTarget(p);
  WJ.nuke={t:0,x:T.x,y:T.y,boom:0,skip:!!(PROF.cine&&PROF.cine.wjnuke),hit:0,lines:0};
  p.invuln=Math.max(p.invuln||0,5);p.vx=p.vy=0;
  if(typeof stopCombatLoops==="function")try{stopCombatLoops();}catch(e){}
  try{wjSnd("radio",0.8);}catch(e){}
  wjSay(p.x,p.y,WJ_LINES.nuke[(Math.random()*WJ_LINES.nuke.length)|0],"#ffecb3");
}
var WJ_LINES={nuke:["¡Cuerpo a tierra!","¡Aquí Wajallo, pido bombardeo!","¡A cubierto, que llueve fuego!","¡Esto se va a poner feo!"],
  win:["Misión cumplida.","Ni rastro de zombis.","Así se hace, chaval."]};
function wjNukeImpact(){
  var N=WJ.nuke,p=game.player,i,z,k=0;if(!N||N.hit)return;N.hit=1;N.boom=N.t;
  shake(22);if(typeof gfxHitStop==="function")gfxHitStop(0.08,"big");
  try{wjSnd("boom",1);}catch(e){}
  var sc=1;game.projectiles&&(game.projectiles.length=0);
  for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(z.dead||z.dying)continue;
    if(!onScreen(z.x,z.y,60))continue;
    if(z.isBoss||z.type==="boss"){var bd=Math.min(z.maxHp*0.22,(p.wjDmg||19)*90*(p.damageMul||1));if(p.wjBigNuke)bd*=1.25;var hp0=z.hp;hurtZombie(z,bd,N.x,0,{nuke:1});if(z.hp>hp0-1&&!z.dying)z.hp=Math.max(1,z.hp-bd);N.boss=(N.boss|0)+1;if(typeof zKnock==="function")zKnock(z,{knock:200,vx:z.x-N.x,vy:z.y-N.y});}
    else{var hp1=Math.max(1,z.hp);hurtZombie(z,hp1+1,N.x,0,{nuke:1,quiet:1});if(z.hp<0)z.hp=0;if(!z.dying&&!z.dead){z.hp=0;killZombie(z);}k++;}
  }
  N.kills=k;game.kills=game.kills||0;
  if(game.w3fire)game.w3fire.length=0;
  for(i=0;i<10&&(game.particles||[]).length<120;i++)addParticle(N.x+rand(-40,40),N.y+rand(-20,20),i%2?"#ffcc80":"#8d6e63",0.9,rand(-260,260),rand(-200,60),rand(4,9),12);
}
function wjNukeTick(dt){
  var N=WJ.nuke,p=game.player;if(!N)return;N.t+=dt;
  if(p){p.vx=p.vy=0;p.muzzle=0;p.wjPoseT=0;p.wjPose=null;}
  if(N.t>0.55&&!N.siren){N.siren=1;try{wjSnd("whistle",0.8);}catch(e){}}
  if(N.t>=1.55&&!N.hit)wjNukeImpact();
  if(N.hit){for(var i=0;i<game.zombies.length;i++){var z=game.zombies[i];if(z.dying&&!z.dead){z.deathT-=dt;if(z.deathT<=0)z.dead=1;}}}
  if(typeof updateFX==="function")updateFX(dt);
  if(typeof updateCam==="function")updateCam(dt);
  if(N.t>=3.6)wjNukeEnd();
}
function wjNukeEnd(){
  var N=WJ.nuke;if(!N)return;if(!N.hit)wjNukeImpact();WJ.nuke=null;
  try{PROF.cine=PROF.cine||{};PROF.cine.wjnuke=(PROF.cine.wjnuke|0)+1;profSave();}catch(e){}
  var p=game.player;if(p){p.super=0;p.invuln=Math.max(p.invuln||0,0.8);if(N.kills>=6)wjSay(p.x,p.y,WJ_LINES.win[(Math.random()*3)|0],"#e0e0e0");}
}
function wjNukeSkip(){var N=WJ.nuke;if(!N||!N.skip||N.t<0.3)return;if(!N.hit){N.t=1.55;wjNukeImpact();}else if(N.t<3.0)N.t=3.0;}
function wjDrawNuke(){
  var N=WJ.nuke;if(!N)return;var t=N.t,sc=layout.scale,s=toScreen(N.x,N.y),i;
  /* letterbox + darken during the call-in */
  var lb=Math.min(1,t/0.35)*(t>3.2?Math.max(0,(3.6-t)/0.4):1),bh=SH*0.085*lb;
  if(t<1.55){ctx.fillStyle="rgba(10,6,4,"+(0.32*Math.min(1,t/0.5))+")";ctx.fillRect(0,0,SW,SH);
    /* falling bomb + its growing shadow */
    if(t>0.45){var u=Math.min(1,(t-0.45)/1.1),by=bh+SH*0.1+(s.y-bh-SH*0.1)*u*u,bsz=(26+14*u)*sc;
      ctx.globalAlpha=0.25+0.45*u;ctx.fillStyle="#000";ctx.beginPath();ctx.ellipse(s.x,s.y,(10+40*u)*sc,(4+14*u)*sc,0,0,7);ctx.fill();ctx.globalAlpha=1;
      ctx.strokeStyle="rgba(255,82,82,"+(0.4+0.4*Math.sin(t*30))+")";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(s.x,s.y,70*sc,26*sc,0,0,7);ctx.stroke();
      var bs=wjBombSpr();ctx.drawImage(bs,s.x-bsz*0.43,by-bsz*2,bsz*0.86,bsz*2);}
    else{var rr=(0.4+0.6*Math.sin(t*20))*0.5;ctx.strokeStyle="rgba(255,82,82,"+rr+")";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(s.x,s.y,70*sc,26*sc,0,0,7);ctx.stroke();}
  }else{
    var e=t-1.55;
    /* shockwave ring + ground dust skirt */
    var R=(40+620*Math.min(1,e/0.9))*sc;ctx.globalAlpha=Math.max(0,1-e/0.9);var NF=typeof wjFx==="function"&&wjFx();ctx.strokeStyle=NF?NF.r:"#fff3e0";ctx.lineWidth=10*sc*(1-Math.min(1,e/0.9))+2;ctx.beginPath();ctx.ellipse(s.x,s.y,R,R*0.42,0,0,7);ctx.stroke();ctx.globalAlpha=1;
    var rise=smooth01(Math.min(1,e/1.3)),fade=e>1.55?Math.max(0,1-(e-1.55)/0.5):1,cs=typeof wjCloudSprT==="function"?wjCloudSprT():wjCloudSpr(),ss=wjSmokeSpr(),U=Math.min(SW,SH*2)/915;
    var capW=SW*0.2*(0.55+0.45*rise),capY=s.y-SH*0.42*rise-capW*0.1,heat=Math.max(0,1-e/1.6);
    ctx.globalAlpha=fade*0.85;
    var sk=SW*0.17*(0.4+0.6*rise);ctx.drawImage(ss,s.x-sk*1.4,s.y-sk*0.32,sk*2.8,sk*0.64);
    /* stem: stacked puffs that narrow upward */
    for(i=0;i<6;i++){var v=i/5,py2=s.y+(capY-s.y)*v,pw=capW*(0.42-0.2*v)*(1+0.06*Math.sin(t*6+i));ctx.drawImage(ss,s.x-pw,py2-pw*0.8,pw*2,pw*1.6);}
    /* cap: dark rolling torus + fiery core underneath */
    for(i=0;i<9;i++){var aa=i/9*6.283+t*0.9,rx=Math.cos(aa)*capW*0.62,ry=Math.sin(aa)*capW*0.2,pw2=capW*(0.42+0.06*Math.sin(aa*2));ctx.drawImage(ss,s.x+rx-pw2,capY+ry-pw2*0.75,pw2*2,pw2*1.5);}
    ctx.drawImage(ss,s.x-capW*0.9,capY-capW*0.75,capW*1.8,capW*1.2);
    ctx.globalCompositeOperation="lighter";ctx.globalAlpha=fade*(0.35+0.65*heat);
    ctx.drawImage(cs,s.x-capW*0.85,capY-capW*0.45,capW*1.7,capW*0.95);
    ctx.drawImage(cs,s.x-capW*0.3,s.y-(s.y-capY)*0.55-capW*0.3,capW*0.6,capW*0.8);
    ctx.drawImage(cs,s.x-capW*0.7,s.y-capW*0.35,capW*1.4,capW*0.5);
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
    /* white flash */
    var fl=e<0.12?1:Math.max(0,1-(e-0.12)/0.7);if(fl>0){ctx.fillStyle="rgba(255,252,240,"+fl+")";ctx.fillRect(0,0,SW,SH);}
    if(e>0.35&&e<1.8&&N.kills){var ta=Math.min(1,(e-0.35)/0.2)*Math.min(1,(1.8-e)/0.3);ctx.globalAlpha=ta;ctx.font="900 "+Math.round(Math.min(30,SH*0.07))+"px system-ui,sans-serif";ctx.textAlign="center";ctx.lineWidth=6;ctx.strokeStyle="rgba(40,10,0,0.9)";ctx.strokeText("¡"+N.kills+" ELIMINADOS!",SW/2,SH*0.3);ctx.fillStyle="#ffd54f";ctx.fillText("¡"+N.kills+" ELIMINADOS!",SW/2,SH*0.3);ctx.globalAlpha=1;}
  }
  if(bh>0){ctx.fillStyle="#000";ctx.fillRect(0,0,SW,bh);ctx.fillRect(0,SH-bh,SW,bh);}
  if(t<1.4){ctx.globalAlpha=Math.min(1,t/0.25)*(t>1.2?(1.4-t)/0.2:1);ctx.font="900 "+Math.round(Math.min(22,SH*0.05))+"px system-ui,sans-serif";ctx.textAlign="center";ctx.lineWidth=5;ctx.strokeStyle="rgba(0,0,0,0.85)";ctx.strokeText("☢ BOMBA NUCLEAR ☢",SW/2,bh+SH*0.08);ctx.fillStyle="#ffeb3b";ctx.fillText("☢ BOMBA NUCLEAR ☢",SW/2,bh+SH*0.08);ctx.globalAlpha=1;}
  if(N.skip&&t>0.3&&t<3.0){ctx.globalAlpha=0.6;ctx.font="700 11px system-ui";ctx.textAlign="right";ctx.fillStyle="#fff";ctx.fillText("Toca para saltar ▸",SW-layout.safe.r-12,SH-bh-8);ctx.globalAlpha=1;}
}
(function(){
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){if(WJ.nuke&&game&&game.player){if(game.state==="playing"){wjNukeTick(dt);return 1;}if(game.state!=="pause"){wjNukeEnd();}}return _pre.apply(this,arguments);};
  var _hds=hellDrawScreen;
  hellDrawScreen=function(){if(WJ.nuke&&game&&game.state==="playing"){wjDrawNuke();return 1;}return _hds.apply(this,arguments);};
  window.addEventListener("pointerdown",function(e){if(WJ.nuke&&game&&game.state==="playing"&&WJ.nuke.skip&&WJ.nuke.t>0.3){wjNukeSkip();e.stopPropagation();e.preventDefault();}},true);
  var _sg=startGame;startGame=function(){WJ.nuke=null;WJ.fx=[];return _sg.apply(this,arguments);};
})();
/* ---------- synthesized sounds (radio blip, bomb whistle, nuclear boom) ---------- */
var WJ_SFX={radio:0.7,whistle:1.0,boom:2.6};
function wjSynth(name){
  var A=audio.ctx;if(!A)return null;var sr=A.sampleRate,dur=WJ_SFX[name],n=Math.floor(sr*dur),buf=A.createBuffer(1,n,sr),d=buf.getChannelData(0),i,t,ph=0,lp=0,lp2=0,seed=777;
  function nz(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/1073741824-1;}
  for(i=0;i<n;i++){t=i/sr;var v=0;
    if(name==="radio"){var on=(t<0.12||(t>0.2&&t<0.32))?1:0;ph+=6.283*(t<0.16?1200:900)/sr;lp+=0.3*(nz()-lp);v=(Math.sin(ph)>0?0.25:-0.25)*on+lp*0.35*Math.min(1,t/0.05)*Math.exp(-t*2);}
    else if(name==="whistle"){var f=1800-1300*(t/dur);ph+=6.283*f/sr;v=Math.sin(ph)*0.35*Math.min(1,t/0.1)*(0.6+0.4*(t/dur));}
    else{lp+=0.02*(nz()-lp);lp2+=0.15*(nz()-lp2);var e=Math.exp(-t*1.4)*Math.min(1,t/0.01);v=(lp*7+lp2*1.2*Math.exp(-t*6)+Math.sin(6.283*(42-18*t)*t)*0.9*Math.exp(-t*2.2))*e;}
    d[i]=Math.max(-1,Math.min(1,v));}
  return buf;
}
function wjSnd(name,vol){if(!audio||!audio.ctx||audio.mutedSfx)return;audio.sfxBuf=audio.sfxBuf||{};if(!audio.sfxBuf["wj_"+name])audio.sfxBuf["wj_"+name]=wjSynth(name);playSfxBuf("wj_"+name,vol||0.8);}
/* ---------- hero select: locked until Capítulo 2 ---------- */
(function(){
  var _ma=menuAction;
  menuAction=function(h){
    var st=game&&game.state,id=h&&h.id;
    if(st==="heroes"&&(id==="hs_play"||id==="pickhero")&&!MENU.hsInfo&&HEROES[MENU.heroIdx]&&HEROES[MENU.heroIdx].id==="wajallo"&&!wjUnlocked()){
      try{if(typeof v232Snd==="function")v232Snd("ui_error");else sfx("hurt");}catch(e){}
      menuToast("🔒 Libera a Wajallo en el Capítulo 2 · Reino de las Nubes","#ffd54f");return;}
    return _ma.apply(this,arguments);
  };
  var _dhs=drawHeroes;
  drawHeroes=function(){var r=_dhs.apply(this,arguments);
    try{var h=HEROES[MENU.heroIdx];if(h&&h.id==="wajallo"&&!wjUnlocked()&&!MENU.hsInfo){wjLoad();var s=layout.safe,w=Math.min(300,SW*0.42),x=s.l+20+w*0.08,y=SH*0.2;
      ctx.save();ctx.fillStyle="rgba(8,6,14,0.78)";roundRect(ctx,x,y,w,46,12);ctx.fill();ctx.strokeStyle="#ffd54f";ctx.lineWidth=1.6;roundRect(ctx,x,y,w,46,12);ctx.stroke();
      mText("🔒 BLOQUEADO",x+w/2,y+15,12,"#ffd54f","center","900",2.5);mText("Libéralo en el Capítulo 2 · Reino de las Nubes",x+w/2,y+33,9.5,"#e8e0f0","center","700",2);ctx.restore();}}catch(e){}
    return r;};
  var _lhc=loadHeroChoice;loadHeroChoice=function(){_lhc.apply(this,arguments);if(selectedHero==="wajallo"&&!wjUnlocked())selectedHero="classic";};
})();
setTimeout(function(){try{if(wjUnlocked())wjLoad();}catch(e){}},2500);
window.__wj={state:function(){var p=game&&game.player;return{unl:wjUnlocked(),spr:WJ.sprN,nuke:WJ.nuke?{t:+WJ.nuke.t.toFixed(2),hit:WJ.nuke.hit,kills:WJ.nuke.kills|0}:null,hero:p&&p.hero,step:p&&p.wjStep,pose:p&&p.wjPose,cost:p?Math.round(superCost(p)):0,sup:p?Math.round(p.super||0):0};},
  unlock:function(){PROF.unl=PROF.unl||{};PROF.unl.wajallo=Date.now();profSave();wjLoad();},fill:function(){var p=game.player;p.super=superCost(p);},load:wjLoad};
