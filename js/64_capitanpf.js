/* v25.0 — CAPITÁN PF (7th hero, Capítulo 2 · Mundo 5).
   Tall, slim, hair swept forward, Tarzan outfit (leopard loincloth, leaf bands, quiver of spears). Raised in the
   jungle by wild pigeons after his plane crashed there as a kid.
   ATTACK "LANZAS": a painted throw pose (pf_throw_f) with wind-up + follow-through; long-range spears that pierce
   2 enemies, stick into walls/ground, whoosh on release and thunk on impact. Every 3rd throw is a double spear.
   ULTI "SILBIDO DE PALOMAS" (8 s): painted whistle pose (pf_whistle_f), a synth finger-whistle with sound-wave rings
   and music notes, then a big flock of procedurally animated pigeons (4 cached wing frames + dive frame) circles in,
   homes on enemies, dives and pecks them — bosses included (boss damage capped per ulti) — with feather bursts,
   flutter + coo + peck SFX. All pooled / cached, no shadowBlur, one draw per bird + one shadow.
   Unlocked by freeing him after Reina Liana (Mundo 5, round 6): PROF.unl.capitanpf. Skins: Original, Explorador
   Nocturno (level 10) and Capitán Dorado (reward for finishing Mundo 5). */
var PF={spr:{},sprN:0,loading:0,spears:[],stuck:[],flock:null,celeb:null,fx:[],cache:{},notes:[],sndT:{}};
var PF_META={
 pf_f:{file:"assets/spr/pf_f.webp",w:170,h:372,fx:0.412,fy:0.992,hx:0.82,hy:0.42,ex:0.5,ey:0.12},
 pf_throw_f:{file:"assets/spr/pf_throw_f.webp",w:293,h:372,fx:0.333,fy:0.992,hx:0.97,hy:0.25,ex:0.4,ey:0.12},
 pf_whistle_f:{file:"assets/spr/pf_whistle_f.webp",w:198,h:372,fx:0.379,fy:0.992,hx:0.8,hy:0.2,ex:0.45,ey:0.12}};
function pfLoad(){
  if(PF.loading)return;PF.loading=1;
  Object.keys(PF_META).forEach(function(k){var tries=0;function go(){var im=new Image();im.onload=function(){if(!PF.spr[k]){PF.spr[k]=im;PF.sprN++;if(typeof ART!=="undefined"){ART.imgs[k]=im;if(ART.meta)ART.meta[k]=PF_META[k];}}};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src=PF_META[k].file+"?v=25.5"+(tries?"&r="+tries:"");}go();});
}
function pfUnlocked(){try{return !!(PROF&&((PROF.unl&&PROF.unl.capitanpf)||PROF._dev));}catch(e){return false;}}
function pfUnlock(){try{PROF.unl=PROF.unl||{};if(!PROF.unl.capitanpf){PROF.unl.capitanpf=Date.now();PROF._pfNew=1;profSave();pfLoad();return 1;}}catch(e){}return 0;}
function pfW5Done(){try{return !!(PROF&&PROF.worlds&&PROF.worlds.w5&&(PROF.worlds.w5.yoshi|0)>0);}catch(e){return false;}}
function pfGrantGold(){var key="skin:capitanpf:capdorado";try{if(!PROF||PROF.own[key]||!pfW5Done())return 0;PROF.own[key]=1;PROF.newSkin=PROF.newSkin||{};PROF.newSkin.capitanpf=1;profSave();try{menuToast("🕊 ¡Nuevo aspecto: Capitán Dorado para el Capitán PF!","#ffd54f");}catch(e){}return 1;}catch(e){return 0;}}
/* ---------- registration in every per-hero table ---------- */
HEROES.push({id:"capitanpf",name:"Capitán PF",desc:"Rey de la jungla criado por palomas. Lanzas que atraviesan. Superataque: Silbido de palomas.",hp:150,spd:110,dmg:100,wpn:"Lanzas",col:"#7cb342"});
ART_MAP.capitanpf={f:"pf_f",throw:"pf_throw_f",whistle:"pf_whistle_f"};
if(typeof HSEL!=="undefined")HSEL.capitanpf={role:"LANCERO",rar:"LEGENDARIO",rc:"#8bc34a",ulti:"Silbido de palomas",uDesc:"Silba con fuerza y una bandada gigante de palomas baja en picado durante 8 s: persiguen y picotean a todos los enemigos, también a los jefes.",wDesc:"Lanza lanzas de largo alcance que atraviesan a 2 enemigos y se clavan en el suelo.",pas:"Hijo de la selva",pDesc:"Corre un 8% más rápido y cada 3.ª lanza es doble.",st:[0.66,0.84,0.86,0.92,0.55,0.9]};
if(typeof HS_PAL!=="undefined")HS_PAL.capitanpf="#8bc34a";
if(typeof HS_WI!=="undefined")HS_WI.capitanpf="🔱";
if(typeof PL_HIT!=="undefined")PL_HIT.capitanpf="205,255,160";
if(typeof REAL_SKINS!=="undefined"){["nocturno","capdorado"].forEach(function(id){var R=REAL_SKINS[id]||(REAL_SKINS[id]={});["pf_f","pf_throw_f","pf_whistle_f"].forEach(function(n){R[n]=1;});});}
if(typeof SKINS!=="undefined")SKINS.capitanpf=[{id:"orig",name:"Original"},{id:"nocturno",name:"Explorador Nocturno",real:1,rar:"rara",lv:10,pc:10,nw:1},{id:"capdorado",name:"Capitán Dorado",real:1,rar:"legendaria",w5:1,pc:30,nw:1}];
if(typeof UPG_HERO!=="undefined")UPG_HERO.capitanpf={tanky:1,fortress:1,berserk:1,thorns:1,frenzy:1,bloodlust:1,lifesteal:1,shieldRegen:1};
if(typeof V22_HERO_SND!=="undefined")V22_HERO_SND.capitanpf={hurt:1.08,step:1.06,pw:1.0,lay:"sx_swish"};
if(typeof YC_ROLE!=="undefined")YC_ROLE.capitanpf={pref:110,melee:0,col:"#aed581"};
if(typeof HERO_WPN!=="undefined")HERO_WPN.capitanpf=null;
if(typeof HERO_SPR!=="undefined")HERO_SPR.capitanpf=["pf_f"];
/* hero cards (44_cards24 pool + rarity rules) */
var PF_CARDS=[
 {id:"pf_sharp",hero:"capitanpf",name:"Punta de obsidiana",icon:"🗡️",flag:"pfSharp",once:1,minR:0,desc:"Tus lanzas hacen un 25% más de daño",plus:["Daño"],minus:[]},
 {id:"pf_pierce",hero:"capitanpf",name:"Atraviesa-todo",icon:"🎯",flag:"pfPierce",once:1,minR:1,desc:"Las lanzas atraviesan 2 enemigos más",plus:["Perforación"],minus:[]},
 {id:"pf_quick",hero:"capitanpf",name:"Brazo de liana",icon:"💪",flag:"pfQuick",once:1,minR:1,desc:"Lanzas un 18% más rápido",plus:["Cadencia"],minus:[]},
 {id:"pf_triple",hero:"capitanpf",name:"Lanza triple",icon:"🔱",flag:"pfTriple",once:1,minR:2,desc:"Cada 3.ª lanza sale en abanico de tres",plus:["Lanzas","Área"],minus:[]},
 {id:"pf_flock",hero:"capitanpf",name:"Bandada mayor",icon:"🕊️",flag:"pfBigFlock",once:1,minR:2,desc:"El silbido llama a un 40% más de palomas",plus:["Súper"],minus:[]},
 {id:"pf_call",hero:"capitanpf",name:"Silbido rápido",icon:"🎵",flag:"pfFastCall",once:1,minR:2,desc:"El silbido de palomas se carga un 20% más rápido",plus:["Súper"],minus:[]},
 {id:"hc_capitanpf_e",hero:"capitanpf",fixedR:3,once:1,minR:3,icon:"🐦",name:"Paloma mensajera",desc:"Cada 4 s una paloma baja en picado sobre el zombi más cercano",plus:["Paloma","Daño"],minus:[]},
 {id:"hc_capitanpf_m",hero:"capitanpf",fixedR:4,once:1,minR:4,icon:"🌧️",name:"Lluvia de lanzas",desc:"Cada 7 s caen 6 lanzas del cielo sobre los zombis cercanos",plus:["Lluvia","Área"],minus:[]},
 {id:"hc_capitanpf_l",hero:"capitanpf",fixedR:5,once:1,minR:5,icon:"👑",name:"Rey de la selva",desc:"Cada 9 s una mini bandada de 6 palomas ataca durante 2,5 s",plus:["Bandada","Daño"],minus:[]}];
(function(){
  if(typeof UPGRADE_DEFS==="undefined")return;
  PF_CARDS.forEach(function(d){if(d.id.indexOf("hc_")===0)d.flag=d.id;UPGRADE_DEFS.push(d);if(typeof C24_DEFS!=="undefined")C24_DEFS.push(d);});
  if(typeof applyUpgrade==="function"){var _au=applyUpgrade;applyUpgrade=function(p,def,ri){var r=_au.apply(this,arguments);
    if(def&&p){if(def.id==="hc_capitanpf_e")p.pfMsgT=1.5;else if(def.id==="hc_capitanpf_m")p.pfRainT=2;else if(def.id==="hc_capitanpf_l")p.pfMiniT=2.5;else if(def.id==="pf_quick"&&p.hero==="capitanpf"){}}
    return r;};}
})();
(function(){
  var _mhl=makeHeroLook;
  makeHeroLook=function(id){if(id==="capitanpf")return{kind:"player",hero:"capitanpf",skin:"#d9945e",skinShadow:"#a86a3c",skinLight:"#efb689",hair:"#3a2414",brow:"#3a2414",eye:"#3e2723",eyeWhite:"#f5f0e8",hoodie:"#c98a2e",hoodieDark:"#7a4f16",hoodieLight:"#e8b45a",pants:"#c98a2e",pantsDark:"#7a4f16",shoe:"#5d4037"};return _mhl.apply(this,arguments);};
  var _ah=applyHero;
  applyHero=function(p,id){
    if(id!=="capitanpf")return _ah.apply(this,arguments);
    _ah.call(this,p,"classic");p.hero="capitanpf";p.look=makeHeroLook("capitanpf");
    p.weapon="pfspear";p.fireCooldown=0.56;p.maxHp=150;p.hp=150;p.speedMul=1.08;p.armorMul=1.0;p.damageMul=1.0;p.twoHand=0;p.hasMelee=0;
    p.pfN=0;p.pfPose=null;p.pfPoseT=0;p.pfDmg=27;p.pfThrowAt=0;p.pfPend=null;
    try{var sk=equippedSkin("capitanpf");if(sk!=="orig")skinWarm("capitanpf",sk);}catch(e){}
    pfLoad();
  };
  var _hr=heroRange;heroRange=function(p){if(p&&p.hero==="capitanpf")return 182*(p.rangeMul||1);return _hr.apply(this,arguments);};
  var _sk=superKind;superKind=function(p){if(p&&p.hero==="capitanpf")return "pigeons";return _sk.apply(this,arguments);};
  var _sp=superPreview;superPreview=function(p,ang){if(p&&p.hero==="capitanpf")return{kind:"cannon",ang:ang,len:150,n:1,spread:0};return _sp.apply(this,arguments);};
  var _sc=superCost;superCost=function(p){var c=_sc.apply(this,arguments);if(p&&p.hero==="capitanpf")c*=p.pfFastCall?1.36:1.7;return c;};
  var _hhl=heroHandLiftPx;heroHandLiftPx=function(p){if(p&&p.hero==="capitanpf"){var sc=layout.scale||1;return Math.max(12,0.62*artTargetH(p.look,sc)*(p.scale||1));}return _hhl.apply(this,arguments);};
  var _fw=fireWeapon;
  fireWeapon=function(p){
    if(!p||p.hero!=="capitanpf")return _fw.apply(this,arguments);
    if(typeof game!=="undefined"&&game&&game.state!=="playing")return;
    if(p.pfPose==="whistle"&&p.pfPoseT>0)return;
    var n=findNearestZombie(p,heroRange(p));if(!n)return;
    pfThrow(p,n);
  };
  var _fs=fireSuper;
  fireSuper=function(p,ang){
    if(!p||p.hero!=="capitanpf")return _fs.apply(this,arguments);
    if(p.grabbed||PF.flock||(p.super||0)<superCost(p))return;
    if(typeof game!=="undefined"&&game&&game.state!=="playing")return;
    p.super=0;pfWhistle(p);
  };
  var _ae=artEntry;
  artEntry=function(look,dir,pose){
    if(look&&look.hero==="capitanpf"&&look.kind==="player"&&ART.ready){
      var nm=look._pfPose?("pf_"+look._pfPose+"_f"):"pf_f",img=PF.spr[nm]||PF.spr.pf_f,real=img===PF.spr[nm],name=real?nm:"pf_f";
      if(!img){pfLoad();return null;}
      if(look.tint&&typeof REAL_SKINS!=="undefined"&&REAL_SKINS[look.tint]&&REAL_SKINS[look.tint][name]&&typeof artTint==="function"){var ti=artTint(name,img,look.tint);if(ti)img=ti;}
      var fl=(dir<=1||dir===7)?1:(dir>=3&&dir<=5)?-1:1;
      return{img:img,meta:PF_META[name],flip:fl<0,key:"capitanpf",name:name};
    }
    return _ae.apply(this,arguments);
  };
  var _dh=drawHero;
  drawHero=function(){
    var p=game&&game.player;
    if(!p||p.hero!=="capitanpf")return _dh.apply(this,arguments);
    p.look._pfPose=p.pfPoseT>0?p.pfPose:null;
    var m0=p.muzzle;p.muzzle=0;
    try{return _dh.apply(this,arguments);}finally{p.muzzle=m0;}
  };
  var _dc=drawChar34;
  drawChar34=function(x,y,look,ang,anim,opts){if(look&&look.hero==="capitanpf"&&opts){opts.wpn=null;opts.twoHand=0;if(look._pfPose){opts.aim=PF.faceA!=null&&look._pfPose==="throw"?PF.faceA:opts.aim;opts.pose="atk";opts.noRig=1;}}return _dc.apply(this,arguments);};
  var _up=update;
  update=function(dt){
    var r=_up.apply(this,arguments);
    try{if(game&&game.state==="playing"){var p=game.player;dt=dt||0.016;if(p&&p.hero==="capitanpf")pfTick(p,dt);pfSpearTick(dt);pfFlockTick(dt);pfCardTick(p,dt);}
      if(game&&PF.celeb)pfCelebTick(dt||0.016);}catch(e){}
    return r;
  };
  var _dw=drawWorld;
  drawWorld=function(){var r=_dw.apply(this,arguments);try{if(game)pfDraw();}catch(e){}return r;};
  var _sg=startGame;startGame=function(){PF.spears=[];PF.stuck=[];PF.flock=null;PF.celeb=null;PF.fx=[];PF.notes=[];return _sg.apply(this,arguments);};
  var _ct=createTitleState;createTitleState=function(){PF.spears=[];PF.stuck=[];PF.flock=null;PF.celeb=null;PF.fx=[];return _ct.apply(this,arguments);};
  /* allies / Yoshi-cave helpers never borrow PF before he is free */
})();
/* ---------- the spear throw ---------- */
function pfThrow(p,n){
  var a=Math.atan2(n.y-p.y,n.x-p.x);p.aimAng=a;p.facing=a;if(p.faceAng!=null)p.faceAng=a;PF.faceA=a;
  p.pfPose="throw";p.pfPoseT=p.pfPoseMax=0.3;p.pfThrowAt=0.22;p.pfPend={a:a,tx:n.x,ty:n.y,z:n};
  if(typeof markAttack==="function")markAttack(p,"throw",0.3);
  var cd=0.56*(p.cdMul||1)*(p.pfQuick?0.82:1);p.fireTimer=cd;p.fireCooldown=Math.max(0.18,cd);
}
function pfRelease(p){
  var P=p.pfPend;p.pfPend=null;if(!P)return;
  var z=P.z,a=(z&&!z.dead&&!z.dying)?Math.atan2(z.y+(z.vy||0)*0.12-p.y,z.x+(z.vx||0)*0.12-p.x):P.a;PF.faceA=a;
  p.pfN=(p.pfN|0)+1;var third=p.pfN%3===0,angs=[a];
  if(third)angs=p.pfTriple?[a-0.14,a,a+0.14]:[a-0.06,a+0.06];
  var face=Math.cos(a)<0?-1:1,hx=p.x+Math.cos(a)*10,hy=p.y+Math.sin(a)*6;
  for(var i=0;i<angs.length;i++)pfSpear(p,hx,hy,angs[i],third&&angs.length>1&&i!==((angs.length-1)/2|0)?0.85:1);
  pfSnd("pf_whoosh",0.55,0.95+Math.random()*0.15);
  for(i=0;i<3;i++){var d=addParticle(hx,hy,"#e8f5e9",0.25,Math.cos(a)*rand(60,120)+rand(-20,20),Math.sin(a)*rand(60,120)+rand(-20,20),rand(2,4),6);if(d)d.lift=26;}
}
function pfSpear(p,x,y,a,k){
  var spd=430,dm=(p.pfDmg||27)*(p.damageMul||1)*(p.pfSharp?1.25:1)*(k||1);
  if(p.berserk&&p.hp/p.maxHp<0.4)dm*=1.5;if(p.bloodlust)dm*=(1+0.04*(p.bloodStacks||0));
  PF.spears.push({x:x,y:y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,a:a,life:heroRange(p)*1.15/spd+0.12,dmg:dm,pierce:2+(p.pfPierce?2:0),hit:[],t:0,lift:24});
  if(PF.spears.length>24)PF.spears.shift();
}
function pfTick(p,dt){
  if(p.pfPoseT>0){p.pfPoseT-=dt;
    if(p.pfPose==="throw"&&p.pfPend&&p.pfPoseT<=p.pfThrowAt)pfRelease(p);
    if(p.pfPoseT<=0){p.pfPoseT=0;p.pfPose=null;}}
}
function pfSpearTick(dt){
  var i,j,s,z,p=game.player,zs=game.zombies;
  for(i=PF.spears.length-1;i>=0;i--){s=PF.spears[i];s.t+=dt;s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
    var done=0;
    for(j=0;j<zs.length;j++){z=zs[j];if(z.dead||z.dying||z.ghost||z.spawnT>0.3||s.hit.indexOf(z)>=0)continue;
      var r=z.r+5;if((z.x-s.x)*(z.x-s.x)+(z.y-s.y)*(z.y-s.y)>r*r)continue;
      s.hit.push(z);var crit=Math.random()<(p&&p.critChance||0),dmg=s.dmg*(crit?(p.critMul||2):1);
      hurtZombie(z,dmg,s.x-s.vx*0.05,0,{fromY:s.y-s.vy*0.05,crit:crit});
      if(typeof zKnock==="function"&&!z.isBoss)zKnock(z,{knock:120,vx:Math.cos(s.a),vy:Math.sin(s.a)});
      if(p&&p.lifesteal&&p.hp<p.maxHp)p.hp=Math.min(p.maxHp,p.hp+dmg*p.lifesteal*0.5);
      pfImpact(s.x,s.y,s.a,1);s.pierce--;if(s.pierce<0){done=1;break;}}
    if(!done&&(s.life<=0||(typeof circleHitSolid==="function"&&circleHitSolid(s.x,s.y,3,"proj")))){pfImpact(s.x,s.y,s.a,0);PF.stuck.push({x:s.x,y:s.y,a:s.a,t:0});if(PF.stuck.length>10)PF.stuck.shift();done=1;}
    if(done)PF.spears.splice(i,1);}
  for(i=PF.stuck.length-1;i>=0;i--){PF.stuck[i].t+=dt;if(PF.stuck[i].t>1.6)PF.stuck.splice(i,1);}
  for(i=PF.fx.length-1;i>=0;i--){PF.fx[i].t+=dt;if(PF.fx[i].t>=PF.fx[i].max)PF.fx.splice(i,1);}
  for(i=PF.notes.length-1;i>=0;i--){var n=PF.notes[i];n.t+=dt;n.x+=n.vx*dt;n.y+=n.vy*dt;if(n.t>=n.max)PF.notes.splice(i,1);}
}
function pfImpact(x,y,a,hitZ){
  PF.fx.push({k:hitZ?"hit":"dust",x:x,y:y,a:a,t:0,max:hitZ?0.22:0.3});if(PF.fx.length>14)PF.fx.shift();
  var np=(game.particles||[]).length<100?(hitZ?4:3):1;
  for(var i=0;i<np;i++){var pa=a+Math.PI+rand(-0.9,0.9),d=addParticle(x,y,hitZ?(i%2?"#fff3e0":"#c5e1a5"):"#bcaaa4",0.3,Math.cos(pa)*rand(60,160),Math.sin(pa)*rand(50,120),rand(2,4),6);if(d)d.lift=hitZ?22:2;}
  pfSnd(hitZ?"pf_thunk":"pf_stick",hitZ?0.5:0.35,0.9+Math.random()*0.2);
}
/* ---------- the ulti: whistle + pigeon flock ---------- */
function pfWhistle(p){
  p.pfPose="whistle";p.pfPoseT=p.pfPoseMax=0.95;p.pfPend=null;
  var n=Math.round(24*(p.pfBigFlock?1.4:1)),B=[],i,a,R;
  for(i=0;i<n;i++){a=Math.random()*6.283;R=rand(380,520);B.push({x:p.x+Math.cos(a)*R,y:p.y+Math.sin(a)*R*0.7,h:rand(90,150),vx:0,vy:0,st:"in",t:-rand(0.25,1.1),tgt:null,ph:Math.random()*6.283,orb:rand(55,120),oa:a,ow:(Math.random()<0.5?-1:1)*rand(1.2,2.2),pk:0,face:1,sz:rand(0.85,1.15),pd:0});}
  PF.flock={t:0,T:8,b:B,bossDmg:{},pecks:0,hits:0,dmg:(14+(game.wave|0)*3.2)*(p.damageMul||1)};
  PF.waves=[];for(i=0;i<4;i++)PF.waves.push({t:-i*0.18});
  pfSnd("pf_whistle",0.9);setTimeout(function(){pfSnd("pf_flutter",0.55);},420);setTimeout(function(){pfCoo(0.5);},900);
  try{if(typeof gfxHitStop==="function")gfxHitStop(0.04,"big");}catch(e){}
  game.banner="🕊 ¡SILBIDO DE PALOMAS!";game.bannerT=1.6;
}
function pfFlockTick(dt){
  var F=PF.flock,p=game.player;if(PF.waves)for(var w=PF.waves.length-1;w>=0;w--){PF.waves[w].t+=dt;if(PF.waves[w].t>0.9)PF.waves.splice(w,1);}
  if(p&&p.pfPose==="whistle"&&p.pfPoseT>0&&Math.random()<dt*9&&PF.notes.length<14)PF.notes.push({x:p.x+rand(-6,12),y:p.y-rand(0,4),vx:rand(-18,18),vy:rand(-10,6),t:0,max:1.2,c:["#fff59d","#c6ff00","#ffffff"][(Math.random()*3)|0],g:Math.random()<0.5?"♪":"♫"});
  if(!F)return;F.t+=dt;var zs=game.zombies,i,b,z,leaving=F.t>F.T;
  if(F.t>F.T+1.6){PF.flock=null;return;}
  if(!leaving&&((F.t*1000)|0)%1400<dt*1000&&Math.random()<0.7)pfCoo(0.28);
  if(!leaving&&((F.t*1000)|0)%900<dt*1000)pfSnd("pf_flutter",0.25,0.9+Math.random()*0.3);
  /* target distribution: fewer birds on the same zombie, bosses attract a few more */
  var claim={};for(i=0;i<F.b.length;i++){b=F.b[i];if(b.tgt&&!b.tgt.dead&&!b.tgt.dying)claim[b.tgt.uid||(b.tgt.uid=Math.random())]=(claim[b.tgt.uid]|0)+1;}
  for(i=0;i<F.b.length;i++){b=F.b[i];b.t+=dt;b.ph+=dt*(b.st==="dive"?26:b.st==="peck"?30:18);if(b.t<0)continue;
    if(leaving&&b.st!=="out"){b.st="out";b.vx=(b.x-p.x)||rand(-1,1);b.vy=(b.y-p.y)||rand(-1,1);var m=Math.hypot(b.vx,b.vy)||1;b.vx=b.vx/m*260;b.vy=b.vy/m*180;}
    if(b.st==="out"){b.x+=b.vx*dt;b.y+=b.vy*dt;b.h+=110*dt;b.face=b.vx<0?-1:1;continue;}
    if(b.tgt&&(b.tgt.dead||b.tgt.dying))b.tgt=null;
    if(b.st==="in"||b.st==="orbit"){
      b.oa+=b.ow*dt;var ox=p.x+Math.cos(b.oa)*b.orb,oy=p.y+Math.sin(b.oa)*b.orb*0.6,dx=ox-b.x,dy=oy-b.y,d=Math.hypot(dx,dy)||1,sp=b.st==="in"?340:240;
      var k=Math.min(1,sp*dt/d);b.x+=dx*k;b.y+=dy*k;b.h+=((b.st==="in"?70:62)+Math.sin(b.ph*0.2)*8-b.h)*Math.min(1,dt*2.5);b.face=dx<0?-1:1;
      if(b.st==="in"&&d<30)b.st="orbit";
      if(b.st==="orbit"){b.pd-=dt;if(b.pd<=0){var best=null,bs=1e9;for(var j=0;j<zs.length;j++){z=zs[j];if(z.dead||z.dying||z.ghost||z.spawnT>0.2)continue;var dz=dist(z.x,z.y,p.x,p.y);if(dz>300)continue;var c=claim[z.uid]|0,sc=dist(z.x,z.y,b.x,b.y)+c*(z.isBoss?28:70);if(sc<bs){bs=sc;best=z;}}
        if(best){b.tgt=best;b.st="dive";claim[best.uid||(best.uid=Math.random())]=(claim[best.uid]|0)+1;}else b.pd=0.3;}}}
    else if(b.st==="dive"){z=b.tgt;if(!z){b.st="rise";b.t2=0;continue;}
      var tx=z.x+Math.sin(b.ph*0.13)*z.r*0.6,ty=z.y-2,dx2=tx-b.x,dy2=ty-b.y,d2=Math.hypot(dx2,dy2)||1,k2=Math.min(1,420*dt/d2);b.x+=dx2*k2;b.y+=dy2*k2;
      var th=(z.h||30)*0.55+(z.lift||0);b.h+=(th-b.h)*Math.min(1,dt*(d2<60?10:4));b.face=dx2<0?-1:1;
      if(d2<10&&Math.abs(b.h-th)<14){b.st="peck";b.pk=0;b.t2=0;}}
    else if(b.st==="peck"){z=b.tgt;b.t2+=dt;if(!z){b.st="rise";b.t2=0;continue;}b.x+=(z.x+b.face*-z.r*0.5-b.x)*Math.min(1,dt*12);b.y+=(z.y-2-b.y)*Math.min(1,dt*12);b.h=(z.h||30)*0.55+(z.lift||0)+Math.abs(Math.sin(b.t2*22))*4;
      if(b.t2>=0.11*(b.pk+1)){b.pk++;pfPeck(F,b,z);}
      if(b.pk>=3||!b.tgt){b.st="rise";b.t2=0;}}
    else if(b.st==="rise"){b.t2+=dt;b.h+=150*dt;b.x+=b.face*-60*dt;if(b.t2>0.4||b.h>80){b.st="orbit";b.pd=rand(0.05,0.35);b.oa=Math.atan2(b.y-p.y,b.x-p.x);}}
  }
}
function pfPeck(F,b,z){
  if(!z||z.dead||z.dying){b.tgt=null;return;}
  var dmg=F.dmg;F.pecks++;
  if(z.isBoss){var id=z.uid||(z.uid=Math.random()),cap=z.maxHp*0.22,got=F.bossDmg[id]||0;dmg=Math.min(dmg*0.55,Math.max(0,cap-got));F.bossDmg[id]=got+dmg;if(dmg<=0)return;}
  hurtZombie(z,dmg,b.x,1,{fromY:b.y});F.hits++;
  if(!z.isBoss&&z.stun!=null)z.stun=Math.max(z.stun||0,0.08);
  if((game.particles||[]).length<140){var f=addParticle(z.x+rand(-6,6),z.y-rand(6,20),Math.random()<0.6?"#eceff1":"#90a4ae",0.7,rand(-50,50),rand(-60,-10),rand(3,5),3);if(f)f.lift=b.h*0.6;}
  if(Math.random()<0.25)PF.fx.push({k:"feather",x:z.x,y:z.y,h:b.h,a:Math.random()*6.283,vx:rand(-30,30),t:0,max:1.1});
  var now=game.time||0;if(!PF.sndT.peck||now-PF.sndT.peck>0.05){PF.sndT.peck=now;pfSnd("pf_peck",0.32,0.85+Math.random()*0.4);}
}
/* mini flocks / messenger pigeon / spear rain (hero cards) */
function pfCardTick(p,dt){
  if(!p||p.dead||p.hero!=="capitanpf")return;var n;
  if(p.hc_capitanpf_e){p.pfMsgT-=dt;if(p.pfMsgT<=0){p.pfMsgT=4;n=typeof c24Nearest==="function"?c24Nearest(p.x,p.y,220):null;if(n){pfMiniFlock(p,1,1.6,n);}}}
  if(p.hc_capitanpf_m){p.pfRainT-=dt;if(p.pfRainT<=0){p.pfRainT=7;var zs=game.zombies,list=[],i;for(i=0;i<zs.length;i++){var z=zs[i];if(!z.dead&&!z.dying&&dist(z.x,z.y,p.x,p.y)<220)list.push(z);}
    for(i=0;i<6;i++){var t=list.length?list[i%list.length]:null,x=t?t.x+rand(-8,8):p.x+rand(-120,120),y=t?t.y+rand(-6,6):p.y+rand(-80,80);PF.fx.push({k:"rain",x:x,y:y,t:-i*0.09,max:0.55,dmg:(p.pfDmg||27)*1.2*(p.damageMul||1),done:0});}pfSnd("pf_whoosh",0.5,0.7);}}
  if(p.hc_capitanpf_l){p.pfMiniT-=dt;if(p.pfMiniT<=0){p.pfMiniT=9;pfMiniFlock(p,6,2.5,null);}}
  for(var j=0;j<PF.fx.length;j++){var o=PF.fx[j];if(o.k==="rain"&&!o.done&&o.t>=0.42){o.done=1;var k,zz;for(k=0;k<game.zombies.length;k++){zz=game.zombies[k];if(zz.dead||zz.dying)continue;if(dist(zz.x,zz.y,o.x,o.y)<zz.r+14)hurtZombie(zz,o.dmg,o.x,1,{fromY:o.y-10});}pfImpact(o.x,o.y,1.57,0);}}
}
function pfMiniFlock(p,n,T,tgt){
  if(PF.flock)return;var B=[],i;for(i=0;i<n;i++){var a=Math.random()*6.283;B.push({x:p.x+Math.cos(a)*200,y:p.y+Math.sin(a)*140,h:120,vx:0,vy:0,st:tgt?"dive":"in",t:-i*0.08,tgt:tgt,ph:Math.random()*6.283,orb:rand(50,90),oa:a,ow:1.6,pk:0,face:1,sz:1,pd:0});}
  PF.flock={t:0,T:T,b:B,bossDmg:{},pecks:0,hits:0,mini:1,dmg:(10+(game.wave|0)*2.4)*(p.damageMul||1)};pfSnd("pf_flutter",0.4);pfCoo(0.3);
}
/* celebration (unlock): a burst of pigeons + feathers that flies off (visual only) */
function pfCelebrate(x,y){var B=[],i;for(i=0;i<14;i++){var a=-1.57+rand(-1.2,1.2);B.push({x:x+rand(-10,10),y:y+rand(-6,6),h:rand(10,40),vx:Math.cos(a)*rand(80,160),vy:Math.sin(a)*rand(30,80),vh:rand(60,140),ph:Math.random()*6,face:Math.cos(a)<0?-1:1,sz:rand(0.8,1.1),t:0});}
  PF.celeb={t:0,b:B,x:x,y:y};for(i=0;i<26;i++)addParticle(x+rand(-14,14),y-rand(0,40),["#fff59d","#c6ff00","#ffffff","#80deea"][i%4],1.2,rand(-160,160),rand(-220,-60),rand(3,6),3);pfSnd("pf_flutter",0.8);pfCoo(0.6);}
function pfCelebTick(dt){var C=PF.celeb;C.t+=dt;for(var i=0;i<C.b.length;i++){var b=C.b[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.h+=b.vh*dt;b.ph+=dt*20;}if(C.t>2.6)PF.celeb=null;}
/* ---------- art: cached pigeon frames, spear, feather ---------- */
function pfPigeonFrame(f,dive,gold){
  var k="pg"+f+(dive?"d":"")+(gold?"g":""),c=PF.cache[k];if(c)return c;c=document.createElement("canvas");c.width=64;c.height=48;var g=c.getContext("2d");
  var body=gold?"#ffe082":"#b0bec5",dark=gold?"#c79100":"#607d8b",wing=gold?"#ffd54f":"#cfd8dc",neck1=gold?"#fff59d":"#26a69a",neck2=gold?"#ffca28":"#8e24aa";
  g.translate(32,26);if(dive)g.rotate(0.55);
  var wa=[-0.9,-0.3,0.35,0.0][f]; /* wing angle per frame: up, mid, down, glide */
  /* far wing */
  g.save();g.translate(-2,-4);g.rotate(wa-0.15);g.fillStyle=dark;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-10,-16,-4,-24);g.quadraticCurveTo(6,-14,8,0);g.closePath();g.fill();g.restore();
  /* tail */
  g.fillStyle=dark;g.beginPath();g.moveTo(-12,0);g.lineTo(-24,-3);g.lineTo(-25,4);g.lineTo(-12,5);g.closePath();g.fill();g.fillStyle="#37474f";g.fillRect(-25,-2.5,3,6);
  /* body */
  var bg=g.createLinearGradient(0,-8,0,10);bg.addColorStop(0,body);bg.addColorStop(1,dark);g.fillStyle=bg;g.beginPath();g.ellipse(-2,2,14,8,0,0,7);g.fill();
  /* neck + head */
  var ng=g.createLinearGradient(6,-8,14,4);ng.addColorStop(0,neck1);ng.addColorStop(1,neck2);g.fillStyle=ng;g.beginPath();g.ellipse(9,-2,6,7,0.3,0,7);g.fill();
  g.fillStyle=gold?"#fff8e1":"#90a4ae";g.beginPath();g.arc(14,-8,5,0,7);g.fill();
  g.fillStyle="#ff7043";g.beginPath();g.arc(15.5,-9,1.6,0,7);g.fill();g.fillStyle="#111";g.beginPath();g.arc(15.8,-9,0.8,0,7);g.fill();
  g.fillStyle="#ffcc80";g.beginPath();g.moveTo(18.5,-8);g.lineTo(23,-6.5);g.lineTo(18.5,-5.5);g.closePath();g.fill();g.fillStyle="#fff";g.beginPath();g.arc(18.4,-8.4,1.1,0,7);g.fill();
  /* feet (tucked unless pecking) */
  g.strokeStyle="#ff8a65";g.lineWidth=1.6;g.beginPath();g.moveTo(-1,9);g.lineTo(-3,13);g.moveTo(3,9);g.lineTo(2,13);g.stroke();
  /* near wing with white bars */
  g.save();g.translate(0,-2);g.rotate(wa);var wg=g.createLinearGradient(0,-26,0,2);wg.addColorStop(0,"#eceff1");wg.addColorStop(1,wing);g.fillStyle=wg;g.beginPath();g.moveTo(-8,2);g.quadraticCurveTo(-16,-18,-6,-28);g.quadraticCurveTo(8,-18,10,2);g.closePath();g.fill();
  g.strokeStyle=dark;g.lineWidth=1.4;g.beginPath();g.moveTo(-9,-8);g.lineTo(5,-8);g.moveTo(-8,-14);g.lineTo(3,-14);g.stroke();
  g.fillStyle="#455a64";for(var i=0;i<4;i++){g.beginPath();g.ellipse(-8+i*2.4,-25+i*1.5,1.6,4,0.4,0,7);g.fill();}
  g.restore();
  PF.cache[k]=c;return c;
}
function pfSpearSpr(gold){var k="sp"+(gold?"g":""),c=PF.cache[k];if(c)return c;c=document.createElement("canvas");c.width=80;c.height=14;var g=c.getContext("2d");
  var sg=g.createLinearGradient(0,4,0,10);sg.addColorStop(0,gold?"#ffe082":"#a1887f");sg.addColorStop(1,gold?"#c79100":"#5d4037");g.fillStyle=sg;g.fillRect(4,5,58,4);
  g.fillStyle=gold?"#fff59d":"#eceff1";g.beginPath();g.moveTo(60,1);g.lineTo(79,7);g.lineTo(60,13);g.lineTo(63,7);g.closePath();g.fill();g.strokeStyle=gold?"#c79100":"#78909c";g.lineWidth=1;g.stroke();
  g.fillStyle="#6d4c41";g.fillRect(57,4,4,6);g.fillStyle="#7cb342";g.beginPath();g.moveTo(56,7);g.quadraticCurveTo(50,0,46,3);g.quadraticCurveTo(50,6,56,7);g.fill();
  g.fillStyle="#eceff1";g.beginPath();g.moveTo(0,2);g.lineTo(10,6);g.lineTo(0,7);g.closePath();g.fill();g.beginPath();g.moveTo(0,12);g.lineTo(10,8);g.lineTo(0,7);g.closePath();g.fill();
  PF.cache[k]=c;return c;}
function pfFeatherSpr(){var c=PF.cache.ft;if(c)return c;c=document.createElement("canvas");c.width=24;c.height=10;var g=c.getContext("2d");g.fillStyle="#eceff1";g.beginPath();g.moveTo(1,5);g.quadraticCurveTo(12,-2,23,5);g.quadraticCurveTo(12,12,1,5);g.fill();g.strokeStyle="#90a4ae";g.lineWidth=1;g.beginPath();g.moveTo(1,5);g.lineTo(23,5);g.stroke();PF.cache.ft=c;return c;}
function pfGold(){var p=game&&game.player;return !!(p&&p.hero==="capitanpf"&&p.look&&p.look.tint==="capdorado");}
function pfDrawBird(b,sc,ys,gold,a){
  var s=toScreen(b.x,b.y),f=b.st==="dive"?3:b.st==="peck"?((b.t2*30)|0)%2+1:((b.ph/1.6)|0)%4,dive=b.st==="dive",sz=22*sc*(b.sz||1);
  if(typeof softShadowSpr==="function"){var k=1/(1+b.h/60);ctx.globalAlpha=0.28*k*a;ctx.drawImage(softShadowSpr(),s.x-sz*0.5*k,s.y-sz*0.16*k,sz*k,sz*0.32*k);}
  ctx.globalAlpha=a;ctx.save();ctx.translate(s.x,s.y-b.h*sc);if(b.face<0)ctx.scale(-1,1);ctx.drawImage(pfPigeonFrame(f,dive,gold),-sz*0.5,-sz*0.38,sz,sz*0.75);ctx.restore();
}
function pfDraw(){
  var sc=layout.scale,ys=CFG.YSCALE,t=game.time||0,i,s,o,gold=pfGold(),p=game.player;
  /* stuck spears */
  for(i=0;i<PF.stuck.length;i++){o=PF.stuck[i];if(!onScreen(o.x,o.y,30))continue;s=toScreen(o.x,o.y);var fa=clamp((1.6-o.t)/0.4,0,1);ctx.save();ctx.globalAlpha=fa;ctx.translate(s.x,s.y-4*sc);ctx.rotate(Math.atan2(Math.sin(o.a)*ys,Math.cos(o.a))*0.35-(Math.cos(o.a)<0?-0.9:0.9)*0.5);if(Math.cos(o.a)<0)ctx.scale(-1,1);ctx.drawImage(pfSpearSpr(gold),-30*sc,-3*sc,30*sc,5.5*sc);ctx.restore();}
  /* flying spears */
  for(i=0;i<PF.spears.length;i++){o=PF.spears[i];if(!onScreen(o.x,o.y,40))continue;s=toScreen(o.x,o.y);var lift=o.lift*sc*(1-Math.min(1,o.t*0.6)*0.3);
    if(typeof softShadowSpr==="function"){ctx.globalAlpha=0.25;ctx.drawImage(softShadowSpr(),s.x-9*sc,s.y-2*sc,18*sc,4*sc);}
    ctx.globalAlpha=1;ctx.save();ctx.translate(s.x,s.y-lift);ctx.rotate(Math.atan2(o.vy*ys,o.vx));
    ctx.globalAlpha=0.35;ctx.strokeStyle="#f1f8e9";ctx.lineWidth=2*sc;ctx.beginPath();ctx.moveTo(-34*sc,0);ctx.lineTo(-70*sc,0);ctx.stroke();ctx.globalAlpha=1;
    ctx.drawImage(pfSpearSpr(gold),-36*sc,-3.2*sc,40*sc,7*sc);ctx.restore();}
  /* impacts, feathers, spear rain */
  for(i=0;i<PF.fx.length;i++){o=PF.fx[i];if(o.t<0||!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var u=o.t/o.max;
    if(o.k==="hit"){ctx.save();ctx.translate(s.x,s.y-22*sc);ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1-u;var R=(10+12*u)*sc;ctx.drawImage(glowSpr(gold?"#ffd54f":"#c6ff00"),-R,-R,R*2,R*2);ctx.globalCompositeOperation="source-over";ctx.strokeStyle="#ffffff";ctx.lineWidth=2*sc;ctx.beginPath();for(var k=0;k<6;k++){var aa=k/6*6.283+o.a,r0=R*0.3,r1=R*(k%2?0.7:1.05);ctx.moveTo(Math.cos(aa)*r0,Math.sin(aa)*r0*0.8);ctx.lineTo(Math.cos(aa)*r1,Math.sin(aa)*r1*0.8);}ctx.stroke();ctx.restore();}
    else if(o.k==="dust"){ctx.save();ctx.globalAlpha=0.5*(1-u);ctx.strokeStyle="#d7ccc8";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,(4+10*u)*sc,(2+5*u)*sc,0,0,7);ctx.stroke();ctx.restore();}
    else if(o.k==="feather"){var fh=o.h*(1-u)*sc,fx2=s.x+o.vx*o.t*sc+Math.sin(o.t*5+o.a)*6*sc;ctx.save();ctx.globalAlpha=1-u*u;ctx.translate(fx2,s.y-fh);ctx.rotate(Math.sin(o.t*6+o.a)*0.9);ctx.drawImage(pfFeatherSpr(),-6*sc,-2.5*sc,12*sc,5*sc);ctx.restore();}
    else if(o.k==="rain"){var ur=clamp(o.t/0.42,0,1);if(!o.done){ctx.save();ctx.globalAlpha=0.5*ur;ctx.strokeStyle="#c6ff00";ctx.lineWidth=1.5*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,12*sc,12*sc*ys,0,0,7);ctx.stroke();ctx.translate(s.x,s.y-(1-ur)*SH*0.5-6*sc);ctx.rotate(1.45);ctx.globalAlpha=1;ctx.drawImage(pfSpearSpr(gold),-36*sc,-3*sc,40*sc,7*sc);ctx.restore();}}
  }
  ctx.globalAlpha=1;
  /* whistle: sound-wave rings + notes from the mouth */
  if(p&&p.hero==="capitanpf"&&PF.waves&&PF.waves.length){var hs=toScreen(p.x,p.y),hy=hs.y-artTargetH(p.look,sc)*(p.scale||1)*0.86,hx=hs.x+(Math.cos(p.aimAng||0)<0?-6:6)*sc;
    for(i=0;i<PF.waves.length;i++){var wv=PF.waves[i];if(wv.t<0)continue;var uw=wv.t/0.9,Rw=(8+70*uw)*sc;ctx.save();ctx.globalAlpha=0.85*(1-uw);ctx.strokeStyle=i%2?"#c6ff00":"#ffffff";ctx.lineWidth=(3*(1-uw)+1)*sc;ctx.beginPath();ctx.ellipse(hx,hy,Rw,Rw*0.7,0,-1.2,1.2);ctx.stroke();ctx.beginPath();ctx.ellipse(hx,hy,Rw,Rw*0.7,0,Math.PI-1.2,Math.PI+1.2);ctx.stroke();ctx.restore();}}
  for(i=0;i<PF.notes.length;i++){o=PF.notes[i];s=toScreen(o.x,o.y);var un=o.t/o.max,ny=s.y-(artTargetH({kind:"player",hero:"capitanpf"},sc)*0.9+o.t*34*sc);ctx.save();ctx.globalAlpha=1-un;ctx.font="900 "+Math.round(13*sc)+"px system-ui";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="rgba(0,0,0,0.6)";ctx.strokeText(o.g,s.x+Math.sin(o.t*5)*6*sc,ny);ctx.fillStyle=o.c;ctx.fillText(o.g,s.x+Math.sin(o.t*5)*6*sc,ny);ctx.restore();}
  /* the flock (sorted by height: low birds first) */
  var F=PF.flock;if(F){var L=F.b.slice().sort(function(a,b){return b.h-a.h;}),fa2=F.t>F.T?clamp(1-(F.t-F.T)/1.6,0,1):1;
    for(i=0;i<L.length;i++){var b=L[i];if(b.t<0)continue;if(!onScreen(b.x,b.y-b.h,40))continue;pfDrawBird(b,sc,ys,gold,fa2*clamp(b.t*3,0,1));}
    ctx.globalAlpha=1;}
  var C=PF.celeb;if(C){var ca=clamp(1-(C.t-1.8)/0.8,0,1);for(i=0;i<C.b.length;i++){var cb=C.b[i];pfDrawBird({x:cb.x,y:cb.y,h:cb.h,st:"fly",ph:cb.ph,face:cb.face,sz:cb.sz},sc,ys,false,ca);}ctx.globalAlpha=1;}
}
/* NPC drawing for the W5 cinematics (cocoon drop, ending walk-in) + story portrait */
function pfDrawNPC(x,y,lift,face,pose,alpha){
  pfLoad();var look=PF._npc||(PF._npc=makeHeroLook("capitanpf"));look._pfPose=null;
  ctx.save();ctx.globalAlpha=alpha==null?1:alpha;
  try{tryDrawArt(x,y,look,face<0?Math.PI:0,pose==="walk"?(game.time||0)*1.6:0,{lift:lift||0,scale:1,pose:pose==="hurt"?"hurt":pose==="walk"?"walk":"idle",moving:pose==="walk"});}catch(e){}
  ctx.restore();
}
function pfDrawPortrait(x,y,h,a){
  pfLoad();var im=PF.spr.pf_whistle_f,M=PF_META.pf_whistle_f;if(!im)return;var w=h*M.w/M.h,t=(game&&game.time)||0;
  ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr("#c6ff00"),x-h*0.7,y-h*1.1,h*1.4,h*1.2);ctx.globalCompositeOperation="source-over";
  ctx.drawImage(im,x-w*M.fx,y-h*M.fy,w,h);
  for(var i=0;i<5;i++){var an=t*1.4+i*1.26,bx=x+Math.cos(an)*h*0.55,by=y-h*0.75+Math.sin(an)*h*0.18;ctx.save();ctx.translate(bx,by);if(Math.sin(an)<0)ctx.scale(-1,1);var f=((t*10+i)|0)%4;ctx.drawImage(pfPigeonFrame(f,false,false),-14,-10,28,21);ctx.restore();}
  ctx.restore();
}
/* ---------- synth SFX ---------- */
var PF_SFX={pf_whistle:1.05,pf_flutter:0.75,pf_coo:0.75,pf_peck:0.12,pf_whoosh:0.32,pf_thunk:0.22,pf_stick:0.2};
function pfSynth(name,vr){
  var A=audio.ctx;if(!A)return null;vr=vr||1;var sr=A.sampleRate,dur=PF_SFX[name],n=Math.floor(sr*dur),buf=A.createBuffer(1,n,sr),d=buf.getChannelData(0),i,t,ph=0,ph2=0,lp=0,bp=0,bp2=0,seed=2550+vr*311;
  var TAU=6.283185307;function nz(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/1073741824-1;}
  for(i=0;i<n;i++){t=i/sr;var v=0,u=t/dur,w=nz();
    if(name==="pf_whistle"){/* two-finger whistle: rising swoop, short trill, long falling note */var f=t<0.22?1500+1500*(t/0.22):t<0.5?3000+180*Math.sin(TAU*22*t):3000-900*((t-0.5)/0.55);ph+=TAU*f/sr;bp+=0.5*(w-bp);var e=Math.min(1,t/0.03)*(t>0.85?Math.max(0,1-(t-0.85)/0.2):1);v=(Math.sin(ph)*0.75+Math.sin(ph*2)*0.08+bp*0.06)*e;}
    else if(name==="pf_flutter"){bp+=0.35*(w-bp);bp2+=0.6*(bp-bp2);var am=0.5+0.5*Math.sin(TAU*(16+4*Math.sin(TAU*1.3*t))*t);v=(bp-bp2)*2.4*am*am*Math.sin(Math.PI*u);}
    else if(name==="pf_coo"){/* "rruu-ku-kuu" */var segs=[[0,0.22,1],[0.28,0.14,1.1],[0.46,0.26,0.95]],k;for(k=0;k<3;k++){var tt=t-segs[k][0];if(tt>0&&tt<segs[k][1]){var f2=(260+40*vr)*segs[k][2]*(1+0.06*Math.sin(TAU*28*tt))*(1-0.12*tt/segs[k][1]);ph+=TAU*f2/sr;v=(Math.sin(ph)*0.6+Math.sin(ph*2)*0.25+Math.sin(ph*3)*0.08)*Math.sin(Math.PI*tt/segs[k][1]);}}lp+=0.2*(v-lp);v=lp*1.6;}
    else if(name==="pf_peck"){v=(w*0.8*Math.exp(-t*90)+Math.sin(TAU*1800*t)*0.5*Math.exp(-t*70));}
    else if(name==="pf_whoosh"){bp+=(0.1+0.35*Math.sin(Math.PI*u))*(w-bp);bp2+=0.5*(bp-bp2);v=(bp-bp2)*3*Math.sin(Math.PI*u)*(1-u*0.4);}
    else if(name==="pf_thunk"){lp+=0.3*(w-lp);v=Math.sin(TAU*(210-90*u)*t)*0.9*Math.exp(-t*28)+lp*1.2*Math.exp(-t*40)+Math.sin(TAU*95*t)*0.4*Math.exp(-t*18);}
    else if(name==="pf_stick"){lp+=0.15*(w-lp);v=lp*2*Math.exp(-t*30)+Math.sin(TAU*(420-200*u)*t)*0.35*Math.exp(-t*25);}
    d[i]=v;}
  var mx=0;for(i=0;i<n;i++){var a=Math.abs(d[i]);if(a>mx)mx=a;}if(mx>0){var g=0.9/mx;for(i=0;i<n;i++)d[i]*=g;}
  return buf;
}
function pfSnd(name,vol,rate){try{if(!audio||!audio.ctx||audio.mutedSfx)return;audio.sfxBuf=audio.sfxBuf||{};if(!audio.sfxBuf[name])audio.sfxBuf[name]=pfSynth(name);playSfxBuf(name,vol==null?0.8:vol,rate||1);}catch(e){}}
var PF_COO=0;function pfCoo(vol){try{if(!audio||!audio.ctx||audio.mutedSfx)return;PF_COO=(PF_COO%3)+1;var k="pf_coo_"+PF_COO;audio.sfxBuf=audio.sfxBuf||{};if(!audio.sfxBuf[k])audio.sfxBuf[k]=pfSynth("pf_coo",PF_COO);playSfxBuf(k,vol||0.4,0.92+Math.random()*0.18);}catch(e){}}
(function(){if(typeof SFX_BOSS!=="undefined"){for(var k in PF_SFX)SFX_BOSS[k]=1;SFX_BOSS.pf_coo_1=SFX_BOSS.pf_coo_2=SFX_BOSS.pf_coo_3=1;}})();
/* ---------- skins: Capitán Dorado = Mundo 5 reward; locked hero hides his outfits ---------- */
(function(){
  if(typeof unlockedReq==="function"){var _ur=unlockedReq;unlockedReq=function(it,key){if(it&&it.w5){if(key&&PROF&&PROF.own&&PROF.own[key])return 1;return pfW5Done()?1:0;}return _ur.apply(this,arguments);};}
  if(typeof lockedRealSkins==="function"){var _lr=lockedRealSkins;lockedRealSkins=function(){return _lr.apply(this,arguments).filter(function(s){if(s.hero!=="capitanpf")return true;var d=skinDef(s.hero,s.id);return pfUnlocked()&&!(d&&d.w5);});};}
  if(typeof gemSkins==="function"){var _gs=gemSkins;gemSkins=function(){return _gs.apply(this,arguments).filter(function(q){return q.hero!=="capitanpf"||pfUnlocked();});};}
  if(typeof w5EndEnd==="function"){var _we=w5EndEnd;w5EndEnd=function(){var r=_we.apply(this,arguments);try{pfGrantGold();}catch(e){}return r;};}
})();
/* ---------- hero select: locked until freed in Mundo 5 ---------- */
(function(){
  var _ma=menuAction;
  menuAction=function(h){
    var st=game&&game.state,id=h&&h.id;
    if(st==="heroes"&&(id==="hs_play"||id==="pickhero")&&!MENU.hsInfo&&HEROES[MENU.heroIdx]&&HEROES[MENU.heroIdx].id==="capitanpf"&&!pfUnlocked()){
      try{if(typeof v232Snd==="function")v232Snd("ui_error");else sfx("hurt");}catch(e){}
      menuToast("🔒 Libera al Capitán PF en el Mundo 5 · Jungla Tropical","#c6ff00");return;}
    if(st==="heroes"&&id&&id.indexOf("skin")===0&&!/^skin_/.test(id)&&HEROES[MENU.heroIdx]&&HEROES[MENU.heroIdx].id==="capitanpf"){
      var sk=SKINS.capitanpf[h.data];if(sk&&sk.real)skinWarm("capitanpf",sk.id);
      if(sk&&sk.w5&&!skinOk("capitanpf",sk)){MENU.previewSkin={hero:"capitanpf",id:sk.id};menuToast("🏆 Completa el Mundo 5 para conseguirlo (vista previa)","#ffd54f");return;}}
    return _ma.apply(this,arguments);
  };
  var _dhs=drawHeroes;
  drawHeroes=function(){var r=_dhs.apply(this,arguments);
    try{var h=HEROES[MENU.heroIdx];if(h&&h.id==="capitanpf"){pfLoad();if(!pfUnlocked()&&!MENU.hsInfo){var s=layout.safe,w=Math.min(300,SW*0.42),x=s.l+20+w*0.08,y=SH*0.2;
      ctx.save();ctx.fillStyle="rgba(6,14,6,0.8)";roundRect(ctx,x,y,w,46,12);ctx.fill();ctx.strokeStyle="#c6ff00";ctx.lineWidth=1.6;roundRect(ctx,x,y,w,46,12);ctx.stroke();
      mText("🔒 BLOQUEADO",x+w/2,y+15,12,"#c6ff00","center","900",2.5);mText("Libéralo en el Mundo 5 · Jungla Tropical",x+w/2,y+33,9.5,"#e8f5e9","center","700",2);ctx.restore();}}}catch(e){}
    return r;};
  var _lhc=loadHeroChoice;loadHeroChoice=function(){_lhc.apply(this,arguments);if(selectedHero==="capitanpf"&&!pfUnlocked())selectedHero="classic";};
})();
setTimeout(function(){try{if(pfUnlocked())pfLoad();}catch(e){}},2800);
window.__pf={state:function(){var p=game&&game.player,F=PF.flock;return{unl:pfUnlocked(),spr:PF.sprN,hero:p&&p.hero,pose:p&&p.pfPose,n:p&&p.pfN,spears:PF.spears.length,stuck:PF.stuck.length,flock:F?{t:+F.t.toFixed(2),n:F.b.length,pecks:F.pecks,hits:F.hits,dive:F.b.filter(function(b){return b.st==="dive"||b.st==="peck";}).length,boss:Object.keys(F.bossDmg).length}:null,cost:p?Math.round(superCost(p)):0,sup:p?Math.round(p.super||0):0,gold:pfGold()};},
  unlock:function(){PROF.unl=PROF.unl||{};PROF.unl.capitanpf=Date.now();profSave();pfLoad();},fill:function(){var p=game.player;p.super=superCost(p);},load:pfLoad,
  skins:function(){return SKINS.capitanpf.map(function(s){return{id:s.id,name:s.name,ok:skinOk("capitanpf",s)};});},equip:function(id){PROF.own["skin:capitanpf:"+id]=1;PROF.eq.skin.capitanpf=id;profSave();}};
