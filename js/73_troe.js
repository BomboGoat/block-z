/* v27.0 — TROE (8th hero, Capítulo 2 · Mundo 6 «Luna Remota»). Name and look from Eric (t219u/t220u/t221u):
   slim, tight dark t-shirt with a cyan crescent, goatee, forward fringe with a taper fade, a slightly prominent natural
   aquiline nose. Stranded on the moon after the Portal del Sol; found sealed in a crystal on round 6 of Mundo 6.
   ATTACK «PISTOLAS DUALES»: alternating left / right pistol shots (painted shooting pose, recoil, per-side muzzle flash,
   layered twin-pistol SFX with a left/right pitch pair). Fast, single-target, modest damage per bullet.
   ULTI «TORRETA» (20 s): drops a sentry turret on the ground (drop-in + clank). It tracks the nearest zombie with a
   rotating head, fires VERY fast (11 shots/s, alternating twin barrels, tracers, recoil, muzzle flash) but each shot is
   light, and bosses can only lose 15 % of their life to one turret ("que no esté muy chetada"). Zombies near it attack
   it: it has HP, a hit flash, sparks, an HP bar and a 20 s ring; when destroyed or expired it blows apart.
   Unlocked by freeing him in Mundo 6 (PROF.unl.troe). Everything pooled / cached, no shadowBlur. */
var TR={spr:{},sprN:0,loading:0,bul:[],fx:[],turs:[],cache:{},sndT:{},st:{shots:0,tshots:0,turrets:0,tHits:0,tDmg:0,tTaken:0,tKilled:0,tExpired:0}};
var TR_META={"troe_f":{"file":"assets/spr/troe_f.webp","w":158,"h":372,"fx":0.43,"fy":0.992,"hx":0.85,"hy":0.55,"ex":0.55,"ey":0.12},"troe_shoot_f":{"file":"assets/spr/troe_shoot_f.webp","w":262,"h":372,"fx":0.326,"fy":0.992,"hx":0.97,"hy":0.25,"ex":0.5,"ey":0.12},"troe_plant_f":{"file":"assets/spr/troe_plant_f.webp","w":251,"h":300,"fx":0.472,"fy":0.992,"hx":0.9,"hy":0.75,"ex":0.6,"ey":0.2},"troe_f_hd":{"file":"assets/spr/troe_f_hd.webp","w":305,"h":720,"fx":0.431,"fy":0.992,"hx":0.85,"hy":0.55,"ex":0.55,"ey":0.12}};
TR_META.troe_thead={file:"assets/spr/troe_thead.webp",w:211,h:110,px:0.42,py:0.91};
TR_META.troe_tbase={file:"assets/spr/troe_tbase.webp",w:211,h:120,fx:0.42,fy:0.97};
var TR_TURRET={T:20,rate:0.09,range:235,bossCap:0.15};
function troeLoad(){
  if(TR.loading)return;TR.loading=1;
  Object.keys(TR_META).forEach(function(k){var tries=0;function go(){var im=new Image();im.onload=function(){if(!TR.spr[k]){TR.spr[k]=im;TR.sprN++;if(typeof ART!=="undefined"&&k.indexOf("troe_t")<0){ART.imgs[k]=im;if(ART.meta)ART.meta[k]=TR_META[k];}}};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src=TR_META[k].file+"?v=27.0"+(tries?"&r="+tries:"");}go();});
}
function troeUnlocked(){try{return !!(PROF&&((PROF.unl&&PROF.unl.troe)||PROF._dev));}catch(e){return false;}}
function troeUnlock(){try{PROF.unl=PROF.unl||{};if(!PROF.unl.troe){PROF.unl.troe=Date.now();PROF._troeNew=1;profSave();troeLoad();return 1;}}catch(e){}return 0;}
/* ---------- registration in every per-hero table ---------- */
HEROES.push({id:"troe",name:"Troe",desc:"Pistolero varado en la Luna Remota. Pistolas duales muy rápidas. Superataque: Torreta.",hp:130,spd:112,dmg:100,wpn:"Pistolas duales",col:"#26c6da"});
ART_MAP.troe={f:"troe_f",shoot:"troe_shoot_f",plant:"troe_plant_f"};
if(typeof HSEL!=="undefined")HSEL.troe={role:"PISTOLERO",rar:"LEGENDARIO",rc:"#26c6da",ulti:"Torreta",uDesc:"Planta una torreta que dispara muy rápido durante 20 s. Los zombis la atacan y la pueden destruir.",wDesc:"Dos pistolas que disparan alternando izquierda y derecha, muy rápido.",pas:"Sangre fría",pDesc:"Se mueve un 6 % más rápido y cada 4.º disparo sale doble.",st:[0.58,0.86,0.6,0.95,0.7,0.88]};
if(typeof HS_PAL!=="undefined")HS_PAL.troe="#26c6da";
if(typeof HS_WI!=="undefined")HS_WI.troe="🔫";
if(typeof PL_HIT!=="undefined")PL_HIT.troe="160,240,255";
if(typeof SKINS!=="undefined")SKINS.troe=[{id:"orig",name:"Original"}];
if(typeof UPG_HERO!=="undefined")UPG_HERO.troe={tanky:1,fortress:1,berserk:1,thorns:1,frenzy:1,bloodlust:1,lifesteal:1,shieldRegen:1};
if(typeof V22_HERO_SND!=="undefined")V22_HERO_SND.troe={hurt:1.04,step:1.1,pw:1.05,lay:"sx_tr_revolver"};
if(typeof YC_ROLE!=="undefined")YC_ROLE.troe={pref:135,melee:0,col:"#80deea"};
if(typeof HERO_WPN!=="undefined")HERO_WPN.troe=null;
if(typeof HERO_SPR!=="undefined")HERO_SPR.troe=["troe_f"];
/* hero cards (44_cards24 pool + rarity rules) */
var TR_CARDS=[
 {id:"tr_hollow",hero:"troe",name:"Balas de punta hueca",icon:"🔫",flag:"trHollow",once:1,minR:0,desc:"Tus pistolas hacen un 20% más de daño",plus:["Daño"],minus:[]},
 {id:"tr_quick",hero:"troe",name:"Dedos rápidos",icon:"⚡",flag:"trQuick",once:1,minR:1,desc:"Disparas un 15% más rápido",plus:["Cadencia"],minus:[]},
 {id:"tr_pierce",hero:"troe",name:"Balas perforantes",icon:"🎯",flag:"trPierce",once:1,minR:1,desc:"Cada bala atraviesa 1 enemigo más",plus:["Perforación"],minus:[]},
 {id:"tr_tough",hero:"troe",name:"Torreta robusta",icon:"🛡️",flag:"trTough",once:1,minR:2,desc:"La torreta tiene un 50% más de vida",plus:["Torreta"],minus:[]},
 {id:"tr_fast",hero:"troe",name:"Montaje rápido",icon:"🔧",flag:"trFastCall",once:1,minR:2,desc:"La torreta se carga un 20% más rápido",plus:["Súper"],minus:[]},
 {id:"hc_troe_e",hero:"troe",fixedR:3,once:1,minR:3,icon:"💥",name:"Ráfaga lunar",desc:"Cada 5 s disparas una ráfaga de 6 balas en abanico",plus:["Ráfaga","Daño"],minus:[]},
 {id:"hc_troe_m",hero:"troe",fixedR:4,once:1,minR:4,icon:"🛰️",name:"Dron de apoyo",desc:"Un dron te sigue y dispara al zombi más cercano cada 0,6 s",plus:["Dron","Daño"],minus:[]},
 {id:"hc_troe_l",hero:"troe",fixedR:5,once:1,minR:5,icon:"🌙",name:"Lluvia de casquillos",desc:"Cada 8 s caen 8 balas trazadoras sobre los zombis cercanos",plus:["Lluvia","Área"],minus:[]}];
(function(){
  if(typeof UPGRADE_DEFS==="undefined")return;
  TR_CARDS.forEach(function(d){if(d.id.indexOf("hc_")===0)d.flag=d.id;UPGRADE_DEFS.push(d);if(typeof C24_DEFS!=="undefined")C24_DEFS.push(d);});
  if(typeof applyUpgrade==="function"){var _au=applyUpgrade;applyUpgrade=function(p,def,ri){var r=_au.apply(this,arguments);
    if(def&&p){if(def.id==="hc_troe_e")p.trBurstT=2;else if(def.id==="hc_troe_m")p.trDroneT=0.6;else if(def.id==="hc_troe_l")p.trRainT=3;}
    return r;};}
})();
(function(){
  var _mhl=makeHeroLook;
  makeHeroLook=function(id){if(id==="troe")return{kind:"player",hero:"troe",skin:"#d99a6c",skinShadow:"#a8714a",skinLight:"#f0bd94",hair:"#2b1a10",brow:"#2b1a10",eye:"#3e2723",eyeWhite:"#f5f0e8",hoodie:"#23272e",hoodieDark:"#111418",hoodieLight:"#3a414b",pants:"#1c2027",pantsDark:"#0d1014",shoe:"#202326"};return _mhl.apply(this,arguments);};
  var _ah=applyHero;
  applyHero=function(p,id){
    if(id!=="troe")return _ah.apply(this,arguments);
    _ah.call(this,p,"classic");p.hero="troe";p.look=makeHeroLook("troe");
    p.weapon="troeduals";p.fireCooldown=0.17;p.maxHp=130;p.hp=130;p.speedMul=1.06;p.armorMul=1.0;p.damageMul=1.0;p.twoHand=0;p.hasMelee=0;
    p.trN=0;p.trSide=0;p.trPose=null;p.trPoseT=0;p.trDmg=8.5;p.trCharged=0;
    try{var sk=equippedSkin("troe");if(sk!=="orig")skinWarm("troe",sk);}catch(e){}
    troeLoad();
  };
  var _hr=heroRange;heroRange=function(p){if(p&&p.hero==="troe")return 178*(p.rangeMul||1);return _hr.apply(this,arguments);};
  var _sk=superKind;superKind=function(p){if(p&&p.hero==="troe")return "turret";return _sk.apply(this,arguments);};
  var _sp=superPreview;superPreview=function(p,ang){if(p&&p.hero==="troe")return{kind:"cannon",ang:ang,len:70,n:1,spread:0};return _sp.apply(this,arguments);};
  var _sc=superCost;superCost=function(p){var c=_sc.apply(this,arguments);if(p&&p.hero==="troe")c*=p.trFastCall?1.3:1.6;return c;};
  var _hhl=heroHandLiftPx;heroHandLiftPx=function(p){if(p&&p.hero==="troe"){var sc=layout.scale||1;return Math.max(12,0.6*artTargetH(p.look,sc)*(p.scale||1));}return _hhl.apply(this,arguments);};
  var _fw=fireWeapon;
  fireWeapon=function(p){
    if(!p||p.hero!=="troe")return _fw.apply(this,arguments);
    if(typeof game!=="undefined"&&game&&game.state!=="playing")return;
    if(p.trPose==="plant"&&p.trPoseT>0)return;
    var n=findNearestZombie(p,heroRange(p));if(!n)return;
    troeShoot(p,n);
  };
  var _fs=fireSuper;
  fireSuper=function(p,ang){
    if(!p||p.hero!=="troe")return _fs.apply(this,arguments);
    if(p.grabbed||(p.super||0)<superCost(p))return;
    if(typeof game!=="undefined"&&game&&game.state!=="playing")return;
    p.super=0;troePlant(p,ang);
  };
  var _ae=artEntry;
  artEntry=function(look,dir,pose){
    if(look&&look.hero==="troe"&&look.kind==="player"&&ART.ready){
      var nm=look._trPose?("troe_"+look._trPose+"_f"):"troe_f",img=TR.spr[nm]||TR.spr.troe_f,name=img===TR.spr[nm]?nm:"troe_f";
      if(!img){troeLoad();return null;}
      if(name==="troe_f"&&look._hd&&TR.spr.troe_f_hd){img=TR.spr.troe_f_hd;name="troe_f_hd";}
      if(look.tint&&typeof REAL_SKINS!=="undefined"&&REAL_SKINS[look.tint]&&REAL_SKINS[look.tint][name]&&typeof artTint==="function"){var ti=artTint(name,img,look.tint);if(ti)img=ti;}
      var fl=(dir<=1||dir===7)?1:(dir>=3&&dir<=5)?-1:1;
      return{img:img,meta:TR_META[name],flip:fl<0,key:"troe",name:name};
    }
    return _ae.apply(this,arguments);
  };
  var _dh=drawHero;
  drawHero=function(){
    var p=game&&game.player;
    if(!p||p.hero!=="troe")return _dh.apply(this,arguments);
    p.look._trPose=p.trPoseT>0?p.trPose:null;
    var m0=p.muzzle;p.muzzle=0;
    try{return _dh.apply(this,arguments);}finally{p.muzzle=m0;}
  };
  var _dc=drawChar34;
  drawChar34=function(x,y,look,ang,anim,opts){if(look&&look.hero==="troe"&&opts){opts.wpn=null;opts.twoHand=0;if(look._trPose){opts.aim=TR.faceA!=null?TR.faceA:opts.aim;opts.pose="atk";opts.noRig=1;}}return _dc.apply(this,arguments);};
  var _up=update;
  update=function(dt){
    var r=_up.apply(this,arguments);
    try{if(game&&game.state==="playing"){var p=game.player;dt=Math.min(dt||0.016,0.05);if(p&&p.hero==="troe")troeTick(p,dt);troeBulletTick(dt);troeTurretTick(dt);if(p&&p.hero==="troe")troeCardTick(p,dt);}}catch(e){TR.err=(TR.err|0)+1;TR.errMsg=String(e&&e.message);}
    return r;
  };
  var _dw=drawWorld;
  drawWorld=function(){var r=_dw.apply(this,arguments);try{if(game)troeDraw();}catch(e){TR.err=(TR.err|0)+1;TR.errMsg=String(e&&e.message);}return r;};
  var _sg=startGame;startGame=function(){troeReset();return _sg.apply(this,arguments);};
  var _ct=createTitleState;createTitleState=function(){troeReset();return _ct.apply(this,arguments);};
  /* zombies go for the turret when it is closer than the hero: they walk to it and hit it */
  var _uz=updateZombies;
  updateZombies=function(dt){
    var T=TR.turs,i,j,z,tu,zs=game&&game.zombies;
    if(!T.length||!zs)return _uz.apply(this,arguments);
    var p=game.player,held=[];
    for(i=0;i<zs.length;i++){z=zs[i];if(z.dead||z.dying||z.ghost||z.spawnT>0||z.isBoss||z.raAlly)continue;
      var best=null,bd=1e9;for(j=0;j<T.length;j++){tu=T[j];if(tu.dead||tu.drop>0)continue;var d=dist(z.x,z.y,tu.x,tu.y);if(d<bd){bd=d;best=tu;}}
      if(!best)continue;var dp=p?dist(z.x,z.y,p.x,p.y):1e9;
      if(bd<125&&bd<dp*0.95){z._trSp=z._trSp||z.speed;z.speed=0.0001;held.push(z);
        if(bd>z.r+16){var a=Math.atan2(best.y-z.y,best.x-z.x),sp=(z._trSp||40)*dt;if(typeof moveWithSlide==="function")moveWithSlide(z,Math.cos(a)*sp,Math.sin(a)*sp);else{z.x+=Math.cos(a)*sp;z.y+=Math.sin(a)*sp;}z.aimAng=a;z.anim=(z.anim||0)+dt*6;}
        else{z.trAtk=(z.trAtk||0)-dt;z.aimAng=Math.atan2(best.y-z.y,best.x-z.x);if(z.trAtk<=0){z.trAtk=0.9;troeTurretHurt(best,Math.max(4,(z.damage||8)),z);z.atkT=0.25;}}}
      else if(z._trSp){z.speed=z._trSp;z._trSp=0;}}
    try{return _uz.apply(this,arguments);}finally{for(i=0;i<held.length;i++){z=held[i];if(z._trSp&&!z.dead)z.speed=z._trSp;z._trSp=0;}}
  };
})();
function troeReset(){TR.bul=[];TR.fx=[];TR.turs=[];TR.drone=null;}
/* ---------- the dual pistols ---------- */
function troeShoot(p,n){
  var a=Math.atan2(n.y+(n.vy||0)*0.06-p.y,n.x+(n.vx||0)*0.06-p.x);p.aimAng=a;p.facing=a;if(p.faceAng!=null)p.faceAng=a;if(!p.raAlly)TR.faceA=a;
  p.trSide=p.trSide?0:1;p.trN=(p.trN|0)+1;
  p.trPose="shoot";p.trPoseT=Math.max(p.trPoseT||0,0.2);
  if(typeof markAttack==="function")markAttack(p,"shoot",0.2);
  var side=p.trSide?1:-1,px=-Math.sin(a),py=Math.cos(a),hx=p.x+Math.cos(a)*14+px*6*side,hy=p.y+Math.sin(a)*10+py*4*side;
  var dmg=(p.trDmg||8.5)*(p.damageMul||1)*(p.trHollow?1.2:1);
  if(p.trCharged>0){p.trCharged--;dmg*=1.5;}
  if(p.berserk&&p.hp/p.maxHp<0.4)dmg*=1.5;if(p.bloodlust)dmg*=(1+0.04*(p.bloodStacks||0));
  troeBullet(p,hx,hy,a+rand(-0.03,0.03),dmg,0);
  if(p.trN%4===0)troeBullet(p,hx-px*5*side,hy-py*4*side,a+0.07*side,dmg*0.8,0); /* passive: every 4th shot is a double */
  var cd=0.17*(p.cdMul||1)*(p.trQuick?0.85:1)*(p.v26&&p.v26.s==="troe_trigger"?0.88:1);p.fireTimer=cd;p.fireCooldown=Math.max(0.08,cd);
  p.recoil=1;TR.fx.push({k:"flash",x:hx,y:hy,a:a,t:0,max:0.07,side:side,lift:1});if(TR.fx.length>40)TR.fx.shift();
  TR.st.shots++;
  var now=game.time||0;if(!TR.sndT.shot||now-TR.sndT.shot>0.05){TR.sndT.shot=now;troeSnd(p.trSide?"troe_shot_r":"troe_shot_l",p.raAlly?0.3:0.5,0.96+Math.random()*0.08);}
  if((game.particles||[]).length<110&&Math.random()<0.5){var c=addParticle(hx,hy,"#ffd54f",0.35,-Math.sin(a)*side*60+rand(-20,20),-60,2,6);if(c)c.lift=22;}
}
function troeBullet(p,x,y,a,dmg,tur){var spd=tur?900:660;TR.bul.push({x:x,y:y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,a:a,life:(tur?TR_TURRET.range*1.15:heroRange(p)*1.15)/spd+0.06,dmg:dmg,pierce:(p&&p.trPierce?1:0)+(tur&&tur.hyper?0:0),hit:[],t:0,lift:tur?16:22,tur:tur||null,own:p});if(TR.bul.length>90)TR.bul.shift();}
function troeTick(p,dt){if(p.trPoseT>0){p.trPoseT-=dt;if(p.trPoseT<=0){p.trPoseT=0;p.trPose=null;}}}
function troeBulletTick(dt){
  var i,j,s,z,zs=game.zombies,p=game.player;
  for(i=TR.bul.length-1;i>=0;i--){s=TR.bul[i];s.t+=dt;s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;var done=0;
    for(j=0;j<zs.length;j++){z=zs[j];if(z.dead||z.dying||z.ghost||z.spawnT>0.3||z.raAlly||s.hit.indexOf(z)>=0)continue;
      var r=z.r+4;if((z.x-s.x)*(z.x-s.x)+(z.y-s.y)*(z.y-s.y)>r*r)continue;
      s.hit.push(z);var dm=s.dmg;
      if(s.tur&&z.isBoss){var T=s.tur,id=z.uid||(z.uid=Math.random()),cap=z.maxHp*TR_TURRET.bossCap,got=T.boss[id]||0;dm=Math.min(dm,Math.max(0,cap-got));T.boss[id]=got+dm;}
      if(dm>0){var crit=!s.tur&&Math.random()<(p&&p.critChance||0);if(crit)dm*=(p.critMul||2);
        var h0=z.hp;hurtZombie(z,dm,s.x-s.vx*0.03,s.tur?1:0,{fromY:s.y-s.vy*0.03,crit:crit,quiet:!!s.tur});
        if(s.tur){TR.st.tHits++;TR.st.tDmg+=Math.max(0,h0-Math.max(0,z.hp||0));if(z.dying||z.dead)TR.st.tKilled++;
          if(s.tur.hyper&&(game.particles||[]).length<140){var L=typeof v26Near==="function"?v26Near(s.x,s.y,34,3):[];for(var q=0;q<L.length;q++)if(L[q].z!==z)hurtZombie(L[q].z,dm*0.45,s.x,1,{quiet:1,noCrit:1});TR.fx.push({k:"pop",x:s.x,y:s.y,t:0,max:0.2});}
          if(s.tur.slow)z.slow=Math.max(z.slow||0,1);}
        else if(typeof zKnock==="function"&&!z.isBoss)zKnock(z,{knock:40,vx:Math.cos(s.a),vy:Math.sin(s.a)});
        if(p&&p.lifesteal&&!s.tur&&p.hp<p.maxHp)p.hp=Math.min(p.maxHp,p.hp+dm*p.lifesteal*0.5);}
      TR.fx.push({k:"hit",x:s.x,y:s.y,a:s.a,t:0,max:0.14,tur:!!s.tur});if(TR.fx.length>40)TR.fx.shift();
      s.pierce--;if(s.pierce<0){done=1;break;}}
    if(!done&&(s.life<=0||(typeof circleHitSolid==="function"&&circleHitSolid(s.x,s.y,2,"proj")))){if(s.life>0){TR.fx.push({k:"spark",x:s.x,y:s.y,a:s.a,t:0,max:0.15});if(TR.fx.length>40)TR.fx.shift();}done=1;}
    if(done)TR.bul.splice(i,1);}
  for(i=TR.fx.length-1;i>=0;i--){TR.fx[i].t+=dt;if(TR.fx[i].t>=TR.fx[i].max)TR.fx.splice(i,1);}
}
/* ---------- the ulti: plant a turret ---------- */
function troeTurretMake(p,x,y,o){o=o||{};var K=typeof v26WaveK==="function"?v26WaveK():1,w=(game.wave|0);
  var mul=typeof v26HeroMul==="function"?v26HeroMul("troe"):1,hp=Math.round((240+w*34)*mul*(p.trTough?1.5:1)*(p.v26&&p.v26.s==="troe_armor"?1.4:1)*(o.mini?0.5:1));
  return {x:x,y:y,hp:hp,max:hp,T:o.T||TR_TURRET.T,t:0,ang:p.aimAng||0,fireT:0.35,side:0,flash:0,recoil:0,hitT:0,drop:0.38,dead:0,dieT:0,boss:{},owner:p,
    dmg:(3.1+w*0.5)*(o.mini?0.6:1),rate:TR_TURRET.rate*(o.mini?1.25:1),mini:o.mini?1:0,scale:o.mini?0.72:1,hyper:0,slow:!!(p.v26&&p.v26.s==="troe_armor"),shots:0,tgt:null,ret:0};}
function troePlant(p,ang){
  var a=ang!=null&&isFinite(ang)?ang:(function(){var n=findNearestZombie(p,320);return n?Math.atan2(n.y-p.y,n.x-p.x):(p.aimAng||0);})();
  var x=p.x+Math.cos(a)*36,y=p.y+Math.sin(a)*26;
  if(typeof circleHitSolid==="function"&&circleHitSolid(x,y,14,"solid")){x=p.x+Math.cos(a)*14;y=p.y+Math.sin(a)*10;if(circleHitSolid(x,y,12,"solid")){x=p.x;y=p.y+2;}}
  for(var i=TR.turs.length-1;i>=0;i--)if(TR.turs[i].owner===p&&!TR.turs[i].mini&&!TR.turs[i].dead)troeTurretKill(TR.turs[i],1);
  var T=troeTurretMake(p,x,y,{});T.ang=a;TR.turs.push(T);TR.st.turrets++;
  p.trPose="plant";p.trPoseT=0.45;p.aimAng=a;p.facing=a;if(!p.raAlly)TR.faceA=a;
  troeSnd("troe_deploy",p.raAlly?0.45:0.85);setTimeout(function(){troeSnd("troe_clank",0.7,0.8);},330);
  if(!p.raAlly){game.banner="🔫 ¡TORRETA DESPLEGADA!";game.bannerT=1.4;try{if(typeof gfxHitStop==="function")gfxHitStop(0.03,"big");}catch(e){}}
  return T;
}
function troeTurretHurt(T,dmg,z){if(!T||T.dead)return;T.hp-=dmg;T.hitT=0.14;TR.st.tTaken+=dmg;
  if((game.particles||[]).length<140)for(var i=0;i<3;i++){var d=addParticle(T.x+rand(-8,8),T.y-rand(4,10),i%2?"#ffd54f":"#ffffff",0.25,rand(-90,90),rand(-120,-30),rand(2,3),6);if(d)d.lift=24*T.scale;}
  var now=game.time||0;if(!TR.sndT.clank||now-TR.sndT.clank>0.12){TR.sndT.clank=now;troeSnd("troe_clank",0.4,0.9+Math.random()*0.3);}
  if(T.hp<=0)troeTurretKill(T,0);}
function troeTurretKill(T,quiet){if(T.dead)return;T.dead=1;T.dieT=0;T.hp=Math.max(0,T.hp);if(T.t>=T.T-0.05)TR.st.tExpired++;
  TR.fx.push({k:"boom",x:T.x,y:T.y,t:0,max:0.55,s:T.scale});
  if((game.particles||[]).length<150)for(var i=0;i<12;i++){var d=addParticle(T.x+rand(-10,10),T.y-rand(2,16),["#ff7043","#ffd54f","#90a4ae","#37474f"][i%4],0.6,rand(-160,160),rand(-200,-40),rand(3,6),3);if(d)d.lift=18;}
  if(!quiet){troeSnd("troe_tdie",0.75);shake(3);}else troeSnd("troe_tdie",0.35,1.3);}
function troeTurretTick(dt){
  var i,T,zs=game.zombies;
  for(i=TR.turs.length-1;i>=0;i--){T=TR.turs[i];
    if(T.dead){T.dieT+=dt;if(T.dieT>0.6)TR.turs.splice(i,1);continue;}
    if(T.drop>0){T.drop-=dt;if(T.drop<=0){T.drop=0;T.landT=0.3;if(typeof pushNova==="function")pushNova(T.x,T.y,8,220,0.3,"#80deea");shake(2);
      if((game.particles||[]).length<140)for(var q=0;q<8;q++){var d0=addParticle(T.x+rand(-14,14),T.y+rand(-5,5),"#b0bec5",0.5,rand(-70,70),rand(-40,-5),rand(3,6),3);}}continue;}
    if(T.landT>0)T.landT-=dt;
    T.t+=dt;if(T.hitT>0)T.hitT-=dt;if(T.flash>0)T.flash-=dt;if(T.recoil>0)T.recoil=Math.max(0,T.recoil-dt*14);
    if(T.t>=T.T){troeTurretKill(T,0);continue;}
    /* target: nearest live zombie in range (keeps its target while it stays valid) */
    if(!T.tgt||T.tgt.dead||T.tgt.dying||dist(T.x,T.y,T.tgt.x,T.tgt.y)>TR_TURRET.range+20||(T.ret-=dt)<=0){T.ret=0.25;var best=null,bd=TR_TURRET.range;
      for(var j=0;j<zs.length;j++){var z=zs[j];if(z.dead||z.dying||z.ghost||z.spawnT>0.2||z.raAlly)continue;var d=dist(T.x,T.y,z.x,z.y);if(d<bd){bd=d;best=z;}}T.tgt=best;}
    var tg=T.tgt;
    if(tg){var want=Math.atan2(tg.y-T.y,tg.x-T.x),df=Math.atan2(Math.sin(want-T.ang),Math.cos(want-T.ang)),mx=9*dt;T.ang+=Math.max(-mx,Math.min(mx,df));
      T.fireT-=dt;if(T.fireT<=0&&Math.abs(df)<0.35){T.fireT+=T.rate*(T.hyper?0.67:1);if(T.fireT<0)T.fireT=0;T.side^=1;T.shots++;TR.st.tshots++;
        var sd=T.side?1:-1,pxx=-Math.sin(T.ang),pyy=Math.cos(T.ang),mx2=T.x+Math.cos(T.ang)*22*T.scale+pxx*3*sd,my2=T.y+Math.sin(T.ang)*16*T.scale+pyy*2*sd;
        troeBullet(game.player,mx2,my2,T.ang+rand(-0.04,0.04),T.dmg*(T.hyper?1.25:1),T);T.flash=0.05;T.recoil=1;
        var now=game.time||0;if(!TR.sndT.tshot||now-TR.sndT.tshot>0.085){TR.sndT.tshot=now;troeSnd(T.hyper?"troe_tshot_h":"troe_tshot",T.mini?0.18:0.26,0.95+Math.random()*0.1+(T.side?0.04:0));}
        if((game.particles||[]).length<120&&T.shots%3===0){var c=addParticle(T.x,T.y,"#ffca28",0.4,-Math.cos(T.ang)*40+rand(-30,30),-70,2,6);if(c)c.lift=20*T.scale;}}}
    else{T.ang+=Math.sin((game.time||0)*0.8+i)*dt*0.8;}
  }
}
/* ---------- hero-card perks ---------- */
function troeCardTick(p,dt){
  if(!p||p.dead||p.hero!=="troe")return;var i,n;
  if(p.hc_troe_e){p.trBurstT-=dt;if(p.trBurstT<=0){p.trBurstT=5;n=findNearestZombie(p,260);var a=n?Math.atan2(n.y-p.y,n.x-p.x):(p.aimAng||0);for(i=0;i<6;i++)troeBullet(p,p.x,p.y-2,a+(i-2.5)*0.12,(p.trDmg||8.5)*(p.damageMul||1)*1.1,0);troeSnd("troe_shot_r",0.5,0.85);}}
  if(p.hc_troe_m){if(!TR.drone)TR.drone={x:p.x,y:p.y,h:46,ph:0};var D=TR.drone;D.ph+=dt*3;var tx=p.x-18+Math.cos(D.ph*0.5)*10,ty=p.y-6+Math.sin(D.ph*0.5)*6;D.x+=(tx-D.x)*Math.min(1,dt*5);D.y+=(ty-D.y)*Math.min(1,dt*5);
    p.trDroneT-=dt;if(p.trDroneT<=0){p.trDroneT=0.6;n=findNearestZombie(p,230);if(n){var b=Math.atan2(n.y-D.y,n.x-D.x);troeBullet(p,D.x,D.y,b,(p.trDmg||8.5)*(p.damageMul||1)*0.9,0);TR.bul[TR.bul.length-1].lift=46;troeSnd("troe_tshot",0.2,1.25);}}}
  if(p.hc_troe_l){p.trRainT-=dt;if(p.trRainT<=0){p.trRainT=8;var L=typeof v26Near==="function"?v26Near(p.x,p.y,230,8):[];for(i=0;i<8;i++){var t=L.length?L[i%L.length].z:null;TR.fx.push({k:"rain",x:t?t.x+rand(-6,6):p.x+rand(-110,110),y:t?t.y+rand(-5,5):p.y+rand(-80,80),t:-i*0.07,max:0.45,dmg:(p.trDmg||8.5)*(p.damageMul||1)*1.6,done:0});}}
    for(i=0;i<TR.fx.length;i++){var f=TR.fx[i];if(f.k==="rain"&&!f.done&&f.t>=0.38){f.done=1;var Z=typeof v26Near==="function"?v26Near(f.x,f.y,22,1):[];if(Z.length)hurtZombie(Z[0].z,f.dmg,f.x,1,{noCrit:1});}}}
}
/* ---------- drawing ---------- */
function troeGlowDot(col){var k="g"+col,c=TR.cache[k];if(c)return c;c=document.createElement("canvas");c.width=c.height=32;var g=c.getContext("2d"),gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(0.25,col);gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,32,32);return (TR.cache[k]=c);}
function troeTracer(hyper){var k="tr"+(hyper?1:0),c=TR.cache[k];if(c)return c;c=document.createElement("canvas");c.width=64;c.height=8;var g=c.getContext("2d"),gr=g.createLinearGradient(0,0,64,0);
  gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(0.7,hyper?"rgba(128,222,234,0.75)":"rgba(255,213,79,0.7)");gr.addColorStop(1,"#ffffff");g.fillStyle=gr;g.beginPath();g.moveTo(0,4);g.lineTo(58,1.5);g.quadraticCurveTo(64,4,58,6.5);g.closePath();g.fill();return (TR.cache[k]=c);}
function troeDrawTurret(T,sc,ys){
  var s=toScreen(T.x,T.y),hb=TR.spr.troe_thead,bb=TR.spr.troe_tbase;if(!hb||!bb)return;
  var k=T.scale*sc*0.24,lift=0;if(T.drop>0){var u=T.drop/0.38;lift=u*u*150;}else if(T.landT>0)lift=-Math.sin(T.landT/0.3*Math.PI)*2;
  var a1=T.dead?Math.max(0,1-T.dieT/0.35):1;
  if(typeof softShadowSpr==="function"){ctx.globalAlpha=0.45*a1/(1+lift/60);ctx.drawImage(softShadowSpr(),s.x-30*k*2.2,s.y-8*k*2.2,60*k*2.2,16*k*2.2);}
  ctx.save();ctx.globalAlpha=a1;ctx.translate(s.x,s.y-lift*sc);
  if(T.dead){var ud=T.dieT/0.35;ctx.rotate(ud*0.4);ctx.scale(1+ud*0.2,1-ud*0.4);}
  var bw=TR_META.troe_tbase.w*k,bh=TR_META.troe_tbase.h*k;ctx.drawImage(bb,-bw*TR_META.troe_tbase.fx,-bh*TR_META.troe_tbase.fy,bw,bh);
  /* head: pivots on the pole top; flipped when aiming left; pitch from the screen-space angle */
  var ca=Math.cos(T.ang),sa=Math.sin(T.ang)*ys,face=ca<0?-1:1,pitch=Math.atan2(sa,Math.abs(ca))*0.55,hw=TR_META.troe_thead.w*k,hh=TR_META.troe_thead.h*k,py=-bh*0.86;
  ctx.save();ctx.translate(0,py);ctx.scale(face,1);ctx.rotate(pitch);ctx.translate(-T.recoil*3*sc,0);
  ctx.drawImage(hb,-hw*TR_META.troe_thead.px,-hh*TR_META.troe_thead.py,hw,hh);
  if(T.hitT>0||T.hyper){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a1*(T.hitT>0?0.6:0.18+0.1*Math.sin((game.time||0)*12));ctx.drawImage(hb,-hw*TR_META.troe_thead.px,-hh*TR_META.troe_thead.py,hw,hh);ctx.globalAlpha=a1;ctx.globalCompositeOperation="source-over";}
  if(T.flash>0){ctx.globalCompositeOperation="lighter";var mx=hw*(1-TR_META.troe_thead.px)-2*sc,my=-hh*0.48+(T.side?-2:2)*sc,R=(T.mini?9:13)*sc;ctx.drawImage(troeGlowDot(T.hyper?"#80deea":"#ffca28"),mx-R,my-R,R*2,R*2);
    ctx.fillStyle="#fffde7";ctx.beginPath();ctx.moveTo(mx-2*sc,my-3*sc);ctx.lineTo(mx+R*1.1,my);ctx.lineTo(mx-2*sc,my+3*sc);ctx.closePath();ctx.fill();ctx.globalCompositeOperation="source-over";}
  ctx.restore();
  if(T.hitT>0){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5*(T.hitT/0.14);ctx.drawImage(bb,-bw*TR_META.troe_tbase.fx,-bh*TR_META.troe_tbase.fy,bw,bh);ctx.globalCompositeOperation="source-over";ctx.globalAlpha=a1;}
  ctx.restore();
  if(T.dead||T.drop>0)return;
  /* HP bar + 20 s ring */
  var top=s.y-(bh+hh*0.7)-10*sc,w=34*sc*T.scale,fr=clamp(T.hp/T.max,0,1),tf=clamp(1-T.t/T.T,0,1);
  ctx.save();ctx.fillStyle="rgba(0,0,0,0.6)";ctx.fillRect(s.x-w/2-1,top-1,w+2,5*sc+2);ctx.fillStyle=fr>0.5?"#4dd0e1":fr>0.25?"#ffca28":"#ff5252";ctx.fillRect(s.x-w/2,top,w*fr,5*sc);
  var rx=s.x+w/2+9*sc,ry=top+2*sc,rr=6.5*sc;ctx.fillStyle="rgba(6,16,24,0.8)";ctx.beginPath();ctx.arc(rx,ry,rr+2*sc,0,7);ctx.fill();
  ctx.strokeStyle=tf<0.2&&Math.sin((game.time||0)*16)>0?"#ff5252":"#80deea";ctx.lineWidth=2.2*sc;ctx.beginPath();ctx.arc(rx,ry,rr,-Math.PI/2,-Math.PI/2+6.283*tf);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="900 "+Math.round(7*sc)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(Math.ceil(T.T-T.t)+"",rx,ry+0.5);ctx.restore();
}
function troeDraw(){
  var sc=layout.scale,ys=CFG.YSCALE,i,o,s;
  if(!TR.turs.length&&!TR.bul.length&&!TR.fx.length&&!TR.drone)return;
  var L=TR.turs.slice().sort(function(a,b){return a.y-b.y;});for(i=0;i<L.length;i++)if(onScreen(L[i].x,L[i].y,80))troeDrawTurret(L[i],sc,ys);
  ctx.globalAlpha=1;
  for(i=0;i<TR.bul.length;i++){o=TR.bul[i];if(!onScreen(o.x,o.y,40))continue;s=toScreen(o.x,o.y);var lift=o.lift*sc;
    ctx.save();ctx.translate(s.x,s.y-lift);ctx.rotate(Math.atan2(o.vy*ys,o.vx));ctx.globalCompositeOperation="lighter";var tl=(o.tur?22:16)*sc;ctx.drawImage(troeTracer(o.tur&&o.tur.hyper),-tl,-2*sc,tl+2*sc,4*sc);ctx.restore();}
  for(i=0;i<TR.fx.length;i++){o=TR.fx[i];if(o.t<0||!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var u=o.t/o.max;ctx.save();ctx.globalCompositeOperation="lighter";
    if(o.k==="flash"){var R=(9+5*(1-u))*sc;ctx.globalAlpha=1-u;ctx.drawImage(troeGlowDot("#ffca28"),s.x-R,s.y-22*sc-R,R*2,R*2);}
    else if(o.k==="hit"){var R2=(5+9*u)*sc;ctx.globalAlpha=1-u;ctx.drawImage(troeGlowDot(o.tur?"#80deea":"#ffe082"),s.x-R2,s.y-18*sc-R2,R2*2,R2*2);}
    else if(o.k==="spark"){ctx.globalAlpha=0.8*(1-u);ctx.strokeStyle="#ffe082";ctx.lineWidth=1.5*sc;ctx.beginPath();for(var q=0;q<4;q++){var aa=o.a+Math.PI+(q-1.5)*0.5;ctx.moveTo(s.x,s.y-6*sc);ctx.lineTo(s.x+Math.cos(aa)*8*u*sc,s.y-6*sc+Math.sin(aa)*6*u*sc);}ctx.stroke();}
    else if(o.k==="pop"){var R3=(6+16*u)*sc;ctx.globalAlpha=0.8*(1-u);ctx.drawImage(troeGlowDot("#80deea"),s.x-R3,s.y-14*sc-R3,R3*2,R3*2);}
    else if(o.k==="boom"){var R4=(20+50*u)*sc*o.s;ctx.globalAlpha=1-u;ctx.drawImage(troeGlowDot("#ff9100"),s.x-R4,s.y-16*sc-R4,R4*2,R4*2);ctx.globalCompositeOperation="source-over";ctx.strokeStyle="rgba(255,236,179,"+(1-u)+")";ctx.lineWidth=3*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,R4*0.9,R4*0.9*ys,0,0,7);ctx.stroke();}
    else if(o.k==="rain"&&!o.done){var ur=clamp(o.t/0.38,0,1);ctx.globalCompositeOperation="source-over";ctx.globalAlpha=0.5*ur;ctx.strokeStyle="#80deea";ctx.lineWidth=1.5*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,10*sc,10*sc*ys,0,0,7);ctx.stroke();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1;ctx.translate(s.x,s.y-(1-ur)*SH*0.45);ctx.rotate(1.57);ctx.drawImage(troeTracer(1),-20*sc,-2*sc,22*sc,4*sc);}
    ctx.restore();}
  var D=TR.drone,p=game.player;if(D&&p&&p.hc_troe_m){s=toScreen(D.x,D.y);var bob=Math.sin(D.ph*2)*3*sc,dy=s.y-D.h*sc+bob;ctx.save();ctx.globalAlpha=0.3;if(typeof softShadowSpr==="function")ctx.drawImage(softShadowSpr(),s.x-8*sc,s.y-3*sc,16*sc,6*sc);ctx.globalAlpha=1;
    ctx.fillStyle="#37474f";ctx.beginPath();ctx.ellipse(s.x,dy,9*sc,5*sc,0,0,7);ctx.fill();ctx.fillStyle="#ff7043";ctx.fillRect(s.x-3*sc,dy-1*sc,6*sc,2*sc);ctx.strokeStyle="rgba(207,216,220,0.8)";ctx.lineWidth=1.2*sc;ctx.beginPath();ctx.moveTo(s.x-13*sc*Math.abs(Math.sin(D.ph*20)),dy-5*sc);ctx.lineTo(s.x+13*sc*Math.abs(Math.sin(D.ph*20)),dy-5*sc);ctx.stroke();
    ctx.globalCompositeOperation="lighter";ctx.drawImage(troeGlowDot("#80deea"),s.x-5*sc,dy-1*sc,10*sc,10*sc);ctx.restore();}
  ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
}
/* story NPC + portrait (W6 rescue / ending) */
function troeDrawNPC(x,y,lift,face,pose,alpha){troeLoad();var look=TR._npc||(TR._npc=makeHeroLook("troe"));look._trPose=null;
  ctx.save();ctx.globalAlpha=alpha==null?1:alpha;try{tryDrawArt(x,y,look,face<0?Math.PI:0,pose==="walk"?(game.time||0)*1.6:0,{lift:lift||0,scale:1,pose:pose==="walk"?"walk":"idle",moving:pose==="walk"});}catch(e){}ctx.restore();}
/* ---------- synth SFX (layered, generated once) ---------- */
var TR_SFX={troe_shot_l:0.32,troe_shot_r:0.32,troe_tshot:0.16,troe_tshot_h:0.2,troe_deploy:0.75,troe_clank:0.32,troe_tdie:0.9,troe_roll:0.4,troe_reload:0.35};
function troeSynth(name){
  var A=audio.ctx;if(!A)return null;var sr=A.sampleRate,dur=TR_SFX[name],n=Math.floor(sr*dur),buf=A.createBuffer(1,n,sr),d=buf.getChannelData(0),i,t,ph=0,ph2=0,lp=0,lp2=0,bp=0,bp2=0,hp=0,prev=0,seed=2700+name.length*97+(name.charCodeAt(name.length-1)|0)*13;
  var TAU=6.283185307;function nz(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/1073741824-1;}
  for(i=0;i<n;i++){t=i/sr;var v=0,u=t/dur,w=nz();
    if(name==="troe_shot_l"||name==="troe_shot_r"){var pk=name==="troe_shot_r"?1.12:1;
      /* layers: hard transient click, bright crack (hp noise), body thump (pitch drop), short room tail */
      hp=w-prev;prev=w;bp+=0.45*(w-bp);bp2+=0.18*(bp-bp2);
      var click=(i<sr*0.0015)?(1-i/(sr*0.0015)):0,crack=hp*0.9*Math.exp(-t*85),body=Math.sin(TAU*(150*pk-90*u)*t+3*Math.exp(-t*60))*Math.exp(-t*32)*0.95,tail=(bp-bp2)*1.6*Math.exp(-t*14)*0.6;
      lp+=0.05*(w-lp);v=click*0.9+crack+body+tail+lp*2.5*Math.exp(-t*40);}
    else if(name==="troe_tshot"||name==="troe_tshot_h"){hp=w-prev;prev=w;var hy=name==="troe_tshot_h";
      v=hp*0.8*Math.exp(-t*140)+Math.sin(TAU*(hy?260:320)*t)*0.55*Math.exp(-t*60)+Math.sin(TAU*1900*t)*0.18*Math.exp(-t*90)+(hy?Math.sin(TAU*(900-500*u)*t)*0.3*Math.exp(-t*30):0);}
    else if(name==="troe_deploy"){/* servo whirr up, then latch + heavy clank at 0.33 s */var tw=Math.min(t,0.3);ph+=TAU*(180+700*tw/0.3)/sr;var wh=t<0.32?(Math.sin(ph)*0.25+Math.sin(ph*2.01)*0.12)*Math.min(1,t/0.05):0;
      var tc=t-0.33;var cl=tc>0?(Math.sin(TAU*95*tc)*Math.exp(-tc*14)*0.9+Math.sin(TAU*1250*tc)*0.35*Math.exp(-tc*28)+Math.sin(TAU*2630*tc)*0.2*Math.exp(-tc*40)+w*0.6*Math.exp(-tc*60)):0;v=wh+cl;}
    else if(name==="troe_clank"){v=Math.sin(TAU*(820)*t)*0.5*Math.exp(-t*24)+Math.sin(TAU*1370*t)*0.35*Math.exp(-t*30)+Math.sin(TAU*2210*t)*0.2*Math.exp(-t*36)+w*0.5*Math.exp(-t*90);}
    else if(name==="troe_tdie"){lp+=0.06*(w-lp);lp2+=0.02*(lp-lp2);var b2=Math.sin(TAU*(70-30*u)*t)*Math.exp(-t*5);var deb=0;for(var k=1;k<5;k++){var tk=t-k*0.09;if(tk>0)deb+=Math.sin(TAU*(1500+k*370)*tk)*0.18*Math.exp(-tk*35);}v=lp*3*Math.exp(-t*3.5)+b2*0.8+deb+w*0.4*Math.exp(-t*25);}
    else if(name==="troe_roll"){bp+=(0.08+0.3*Math.sin(Math.PI*u))*(w-bp);bp2+=0.5*(bp-bp2);v=(bp-bp2)*3*Math.sin(Math.PI*u)+(t>0.28?Math.sin(TAU*120*(t-0.28))*Math.exp(-(t-0.28)*30)*0.5:0);}
    else if(name==="troe_reload"){var c1=t<0.05?Math.sin(TAU*1600*t)*Math.exp(-t*80):0,t2=t-0.18,c2=t2>0?Math.sin(TAU*1100*t2)*Math.exp(-t2*60)+w*0.4*Math.exp(-t2*120):0;v=c1*0.7+c2*0.8;}
    d[i]=v;}
  var mx=0;for(i=0;i<n;i++){var aa=Math.abs(d[i]);if(aa>mx)mx=aa;}if(mx>0){var g=0.9/mx;for(i=0;i<n;i++)d[i]*=g;}
  return buf;
}
function troeSnd(name,vol,rate){try{if(!audio||!audio.ctx||audio.mutedSfx)return;audio.sfxBuf=audio.sfxBuf||{};if(!audio.sfxBuf[name])audio.sfxBuf[name]=troeSynth(name);playSfxBuf(name,vol==null?0.8:vol,rate||1);TR.st.snd=(TR.st.snd|0)+1;}catch(e){}}
(function(){if(typeof SFX_BOSS!=="undefined")for(var k in TR_SFX)SFX_BOSS[k]=1;})();
/* ---------- hero select: locked until freed in Mundo 6 ---------- */
(function(){
  if(typeof lockedRealSkins==="function"){var _lr=lockedRealSkins;lockedRealSkins=function(){return _lr.apply(this,arguments).filter(function(s){return s.hero!=="troe"||troeUnlocked();});};}
  if(typeof gemSkins==="function"){var _gs=gemSkins;gemSkins=function(){return _gs.apply(this,arguments).filter(function(q){return q.hero!=="troe"||troeUnlocked();});};}
  var _ma=menuAction;
  menuAction=function(h){
    var st=game&&game.state,id=h&&h.id;
    if(st==="heroes"&&(id==="hs_play"||id==="pickhero")&&!MENU.hsInfo&&HEROES[MENU.heroIdx]&&HEROES[MENU.heroIdx].id==="troe"&&!troeUnlocked()){
      try{if(typeof v232Snd==="function")v232Snd("ui_error");else sfx("hurt");}catch(e){}
      menuToast("🔒 Libera a Troe en el Mundo 6 · Luna Remota","#80deea");return;}
    return _ma.apply(this,arguments);
  };
  var _dhs=drawHeroes;
  drawHeroes=function(){var r=_dhs.apply(this,arguments);
    try{var h=HEROES[MENU.heroIdx];if(h&&h.id==="troe"){troeLoad();if(!troeUnlocked()&&!MENU.hsInfo){var s=layout.safe,w=Math.min(300,SW*0.42),x=s.l+20+w*0.08,y=SH*0.2;
      ctx.save();ctx.fillStyle="rgba(4,12,18,0.82)";roundRect(ctx,x,y,w,46,12);ctx.fill();ctx.strokeStyle="#80deea";ctx.lineWidth=1.6;roundRect(ctx,x,y,w,46,12);ctx.stroke();
      mText("🔒 BLOQUEADO",x+w/2,y+15,12,"#80deea","center","900",2.5);mText("Libéralo en el Mundo 6 · Luna Remota",x+w/2,y+33,9.5,"#e0f7fa","center","700",2);ctx.restore();}}}catch(e){}
    return r;};
  var _lhc=loadHeroChoice;loadHeroChoice=function(){_lhc.apply(this,arguments);if(selectedHero==="troe"&&!troeUnlocked())selectedHero="classic";};
})();
setTimeout(function(){try{if(troeUnlocked())troeLoad();}catch(e){}},3000);
window.__troe={state:function(){var p=game&&game.player;return{unl:troeUnlocked(),spr:TR.sprN,hero:p&&p.hero,pose:p&&p.trPose,n:p&&p.trN,bul:TR.bul.length,turs:TR.turs.map(function(T){return{hp:Math.round(T.hp),max:T.max,t:+T.t.toFixed(2),T:T.T,shots:T.shots,dead:T.dead,mini:T.mini,hyper:T.hyper,drop:T.drop>0,x:Math.round(T.x),y:Math.round(T.y)};}),st:TR.st,cost:p?Math.round(superCost(p)):0,sup:p?Math.round(p.super||0):0,err:TR.err|0,errMsg:TR.errMsg||""};},
  unlock:function(){PROF.unl=PROF.unl||{};PROF.unl.troe=Date.now();profSave();troeLoad();},fill:function(){var p=game.player;p.super=superCost(p);},load:troeLoad,plant:function(ang){return !!troePlant(game.player,ang);},
  hurtTurret:function(n){var T=TR.turs[0];if(T)troeTurretHurt(T,n);},reset:function(){for(var k in TR.st)TR.st[k]=0;}};
