/* v23.0 — WORLD 3 "EL INFIERNO".
   A third painted map (assets/env/inferno.webp + W3_DATA, same 1104x624 grid) with a different shape: six islands of
   rock over a lava sea joined by narrow obsidian bridges (chokepoints), a dark temple with a ritual circle in the
   middle. New mechanics (no full-screen events): lava vents that erupt after a glowing telegraph (they burn zombies
   too, so you can lure hordes onto them) and three ritual altars you charge by standing on them to release a hellfire
   nova. Six new demons replace the zombies (see W3Z). Everything here returns to the old code unless WORLD.cur===3,
   so World 1 and World 2 stay exactly as they were. Profile v8 adds PROF.worlds.w3, PROF.pst (per-world / per-hero
   statistics) and PROF.name, with a byte-identical v7 backup. */
var W3={img:null,imgLoading:0,want:0,w1Img:null,spr:{},nspr:0,sprLoading:0,embers:null,fx:[],vents:null,altars:null};
var W3_META={"w3_damned_f":{"file":"assets/spr/w3_damned_f.webp","w":205,"h":360,"fx":0.478,"fy":0.992,"hx":0.98,"hy":0.668,"ex":0.485,"ey":0.243},
 "w3_hound_f":{"file":"assets/spr/w3_hound_f.webp","w":384,"h":300,"fx":0.538,"fy":0.992,"hx":0.99,"hy":0.46,"ex":0.551,"ey":0.243},
 "w3_golem_f":{"file":"assets/spr/w3_golem_f.webp","w":328,"h":360,"fx":0.49,"fy":0.992,"hx":0.988,"hy":0.599,"ex":0.59,"ey":0.356},
 "w3_imp_f":{"file":"assets/spr/w3_imp_f.webp","w":304,"h":360,"fx":0.48,"fy":0.992,"hx":0.987,"hy":0.582,"ex":0.319,"ey":0.238},
 "w3_beetle_f":{"file":"assets/spr/w3_beetle_f.webp","w":315,"h":280,"fx":0.477,"fy":0.992,"hx":0.987,"hy":0.793,"ex":0.38,"ey":0.303},
 "w3_wraith_f":{"file":"assets/spr/w3_wraith_f.webp","w":284,"h":360,"fx":0.491,"fy":0.992,"hx":0.982,"hy":0.475,"ex":0.609,"ey":0.263},
 "yoshi_cute_f":{"file":"assets/spr/yoshi_cute_f.webp","w":235,"h":306,"fx":0.516,"fy":0.992,"hx":0.885,"hy":0.523,"ex":0.653,"ey":0.382},
 "yoshi_demon_f":{"file":"assets/spr/yoshi_demon_f.webp","w":355,"h":400,"fx":0.527,"fy":0.992,"hx":0.963,"hy":0.712,"ex":0.496,"ey":0.267},
 "w3_cerbero_f":{"file":"assets/spr/w3_cerbero_f.webp","w":420,"h":426,"fx":0.516,"fy":0.992,"hx":0.929,"hy":0.448,"ex":0.582,"ey":0.23},
 "w3_carcelera_f":{"file":"assets/spr/w3_carcelera_f.webp","w":314,"h":426,"fx":0.497,"fy":0.992,"hx":0.987,"hy":0.789,"ex":0.5,"ey":0.2},
 "w3_behemot_f":{"file":"assets/spr/w3_behemot_f.webp","w":438,"h":446,"fx":0.478,"fy":0.992,"hx":0.991,"hy":0.706,"ex":0.52,"ey":0.35},
 "w3_korvath_f":{"file":"assets/spr/w3_korvath_f.webp","w":333,"h":446,"fx":0.49,"fy":0.992,"hx":0.988,"hy":0.77,"ex":0.423,"ey":0.222}};
function w3LoadSpr(){
  if(W3.sprLoading)return;W3.sprLoading=1;
  Object.keys(W3_META).forEach(function(k){var tries=0;function go(){var im=new Image();im.onload=function(){if(!W3.spr[k]){W3.spr[k]=im;W3.nspr++;}};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src=W3_META[k].file+"?v=27.0"+(tries?"&r="+tries:"");}go();});
}
function w3LoadImg(){
  w3LoadSpr();
  if(W3.img||W3.imgLoading)return;W3.imgLoading=1;
  var tries=0;function go(){try{var im=new Image();im.onload=function(){W3.img=im;W3.imgLoading=0;};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);else W3.imgLoading=0;};im.src="assets/env/inferno.webp?v=27.0"+(tries?"&r="+tries:"");}catch(e){W3.imgLoading=0;}}go();
}
function w3Ready(){return !!(W3.img&&W3.nspr>=Object.keys(W3_META).length&&typeof W3_DATA!=="undefined");}
/* ---------- save: profile v8 (World 3, full statistics, player name), versioned with a backup ---------- */
PROF_DEF.v=8;PROF_DEF.name="";
function w3PstWorld(){return{games:0,wins:0,kills:0,bestRound:0,bestTime:0,bosses:0,time:0,coins:0,xp:0,heroes:{}};}
function profMigrate8(p){
  if(!p)return p;
  if((p.v|0)<8){
    /* backup = the v7 save exactly as stored before this page loaded (falls back to the loaded copy) */
    try{var raw=typeof BZ_PROF_RAW!=="undefined"&&BZ_PROF_RAW?JSON.parse(BZ_PROF_RAW):null;if(!localStorage.getItem("bz_profile_v7_backup"))lsSet("bz_profile_v7_backup",raw&&(raw.v|0)===7?raw:JSON.parse(JSON.stringify(p)));}catch(e){}
    p.worlds=p.worlds&&typeof p.worlds==="object"?p.worlds:{w1done:0};
    var w2=p.worlds.w2||{};
    /* the statistics screen starts from what the old save knew: totals that were never split by world stay in "legacy" */
    if(!p.pst||typeof p.pst!=="object"){
      var st=p.stats||{},P={w1:w3PstWorld(),w2:w3PstWorld(),w3:w3PstWorld(),legacy:{kills:st.kills|0,time:+st.time||0,bosses:st.bosses|0},chests:0,gems:0,coins:0};
      P.w2.games=w2.runs|0;P.w2.wins=w2.wins|0;P.w2.bestRound=w2.best|0;
      P.w1.games=Math.max(0,(st.runs|0)-(w2.runs|0));P.w1.wins=st.wins|0;P.w1.bestRound=st.bestRound|0;
      var h;for(h in (st.heroWins||{}))P.w1.heroes[h]={games:0,wins:st.heroWins[h]|0,kills:0,bestRound:0,bosses:0,time:0};
      for(h in (w2.heroWins||{}))P.w2.heroes[h]={games:0,wins:w2.heroWins[h]|0,kills:0,bestRound:0,bosses:0,time:0};
      p.pst=P;
    }
    if(typeof p.name!=="string")p.name="";
    if(w2&&((w2.wins|0)>0||(w2.ymir|0)>0))p.worlds.w2done=1;
    p.v=8;p._migratedFrom7=Date.now();
  }
  if(!p.worlds||typeof p.worlds!=="object")p.worlds={w1done:0};
  var w3=p.worlds.w3;if(!w3||typeof w3!=="object")w3=p.worlds.w3={runs:0,wins:0,best:0,heroWins:{},bosses:{},yoshi:0};
  if(!w3.heroWins||typeof w3.heroWins!=="object")w3.heroWins={};if(!w3.bosses||typeof w3.bosses!=="object")w3.bosses={};
  if(!p.pst||typeof p.pst!=="object")p.pst={w1:w3PstWorld(),w2:w3PstWorld(),w3:w3PstWorld(),legacy:{kills:0,time:0,bosses:0},chests:0,gems:0,coins:0};
  ["w1","w2","w3"].forEach(function(k){var o=p.pst[k];if(!o||typeof o!=="object")o=p.pst[k]=w3PstWorld();var d=w3PstWorld(),f;for(f in d)if(o[f]==null||typeof o[f]!==typeof d[f])o[f]=d[f];});
  if(!p.pst.legacy)p.pst.legacy={kills:0,time:0,bosses:0};
  if(typeof p.name!=="string")p.name="";
  if(!p.cine||typeof p.cine!=="object")p.cine={};
  return p;
}
PROF=profMigrate8(PROF);profSave();
(function(){var _pl=profLoad;profLoad=function(){_pl();PROF=profMigrate8(PROF);return PROF;};})();
function w3Unlocked(){var w=PROF&&PROF.worlds;return !!(w&&(w.w2done||(w.w2&&((w.w2.wins|0)>0||(w.w2.ymir|0)>0))));}
if(w3Unlocked())setTimeout(w3LoadImg,3200);
function w3On(){return typeof WORLD!=="undefined"&&(WORLD.cur===3||W3.want)&&!(typeof HELL!=="undefined"&&HELL.active);}
/* ---------- map swap (rides on the World 2 swap: for one call W3_DATA plays the part of "the island") ---------- */
(function(){
  var _bm=buildMap;
  buildMap=function(seed){
    if(typeof HELL!=="undefined"&&HELL.building)return _bm.apply(this,arguments);
    /* remember the island's own art whenever it is the current arena (it may finish loading after the first build) */
    var A0=typeof ART!=="undefined"?ART.arena:null;
    if(A0&&A0!==W3.img&&A0!==WORLD.img&&!(typeof HELL!=="undefined"&&HELL.img&&A0===HELL.img)&&!(typeof CAB!=="undefined"&&CAB.img&&CAB.img.indexOf(A0)>=0))W3.w1Img=A0;
    /* never let the inferno art be mistaken for the island's art */
    if(typeof ART!=="undefined"&&W3.img&&ART.arena===W3.img){ART.arena=W3.w1Img||WORLD.w1Img||ART.arena;if(WORLD.w1Img===W3.img)WORLD.w1Img=W3.w1Img;}
    if(!(W3.want||WORLD.cur===3)||typeof W3_DATA==="undefined"||!W3.img)return _bm.apply(this,arguments);
    if(!WORLD.w1&&MAP_DATA!==W3_DATA)WORLD.w1=(typeof HELL!=="undefined"&&HELL.island)||MAP_DATA;
    if(WORLD.w1Img&&WORLD.w1Img!==W3.img)W3.w1Img=WORLD.w1Img;
    var sv=WORLD.w1,svI=W3.w1Img||WORLD.w1Img;
    WORLD.w1=W3_DATA;WORLD.w1Img=W3.img;ART.arena=W3.img;
    try{var r=_bm.apply(this,arguments);}finally{WORLD.w1=sv;WORLD.w1Img=svI;}
    MAP_DATA=W3_DATA;ART.arena=W3.img;if(map){map.world=3;map.chunks={};map.dirty=1;}
    return r;
  };
  var _sg=startGame;
  startGame=function(){
    var go3=WORLD.sel===3&&w3Unlocked()&&w3Ready();
    if(!go3){W3.want=0;return _sg.apply(this,arguments);}
    W3.want=1;W3.fx=[];w3HazInit();
    if(typeof EVENT_DEFS!=="undefined"&&EVENT_DEFS.tesoro)EVENT_DEFS.tesoro.banner="¡Tesoro entre las brasas!";
    try{var r=_sg.apply(this,arguments);}finally{W3.want=0;}
    WORLD.cur=3;if(map)map.world=3;
    return r;
  };
  var _roi=ruinOccItems;ruinOccItems=function(list){if(WORLD.cur===3)return;return _roi.apply(this,arguments);};
  /* round 10 in hell: no abyss portal, Yoshi waits at the temple */
  var _hop=hellOpenPortal;hellOpenPortal=function(){if(w3On()&&typeof _hellStartWave==="function")return _hellStartWave(9);return _hop.apply(this,arguments);};
  /* the demons are big: on the narrow bridges their terrain radius is capped (bosses already use their own cap) */
  var _tr=terrR;terrR=function(ent,rad){var r=_tr.apply(this,arguments);if(WORLD.cur===3&&ent&&ent.type&&(!ent.isBoss||ent.w3b)&&game&&ent!==game.player&&r>12)return 12;return r;};
})();
/* ---------- area names ---------- */
function w3InPoly(x,y,P){var c=0,i,j;for(i=0,j=P.length-1;i<P.length;j=i++){var xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c;}return c;}
var W3_ZN={C:"Templo del Abismo",NW:"La Forja",NE:"El Osario",W:"Campo de Obsidiana",E:"Agujas Ardientes",S:"Puerta de Ceniza"};
(function(){
  var _za=zoneAt;
  zoneAt=function(x,y){
    if(WORLD.cur!==3||(typeof HELL!=="undefined"&&HELL.active))return _za.apply(this,arguments);
    var I=W3_DATA.islands||{},k;
    for(k in W3_ZN)if(I[k]&&w3InPoly(x,y,I[k]))return {k:"path",name:W3_ZN[k]};
    var t=sampleType(x,y);if(t===1)return {k:"pond",name:"Mar de lava"};
    return {k:"bridge",name:"Puente de obsidiana"};
  };
})();
/* ---------- progress: W3 runs tracked apart; every run also feeds the per-world / per-hero statistics ---------- */
function w3PstAdd(rec){
  try{
    var P=PROF.pst,W=P["w"+rec.w]||(P["w"+rec.w]=w3PstWorld()),H=W.heroes[rec.hero]||(W.heroes[rec.hero]={games:0,wins:0,kills:0,bestRound:0,bosses:0,time:0});
    W.games++;H.games++;W.kills+=rec.kills;H.kills+=rec.kills;W.time+=rec.time;H.time+=rec.time;W.bosses+=rec.bosses;H.bosses+=rec.bosses;
    W.bestRound=Math.max(W.bestRound,rec.round);H.bestRound=Math.max(H.bestRound,rec.round);W.coins+=rec.coins|0;W.xp+=rec.xp|0;P.coins=(P.coins|0)+(rec.coins|0);
    if(rec.win){W.wins++;H.wins++;if(rec.time>0&&(!W.bestTime||rec.time<W.bestTime))W.bestTime=Math.round(rec.time);}
  }catch(e){}
}
(function(){
  var _kz=killZombie;
  killZombie=function(z){var was=z&&!z.dying&&!z.dead&&z.isBoss&&game;var r=_kz.apply(this,arguments);if(was&&z.dying&&!z._bk){z._bk=1;game._bossK=(game._bossK|0)+1;}return r;};
  var _re=profRunEnd;
  profRunEnd=function(kind){
    var g=game,p=g&&g.player,wld=WORLD.cur===3?3:WORLD.cur===2?2:1,first=!(g&&g._pstRec),r;
    var win=kind==="victory"||kind==="hell";
    if(wld===3&&p&&!(MENU.runDone&&kind!=="hell")&&!MENU.runDone){
      var st=PROF.stats,keep={wins:st.wins,bestRound:st.bestRound,hell:st.hell,hw:JSON.parse(JSON.stringify(st.heroWins||{}))},round=(g.wave|0)+1;
      r=_re.call(this,win?"victory":kind);
      st.wins=keep.wins;st.bestRound=keep.bestRound;st.hell=keep.hell;st.heroWins=keep.hw;
      var w=PROF.worlds.w3;w.runs=(w.runs|0)+1;w.best=Math.max(w.best|0,win?10:round);
      if(win){w.wins=(w.wins|0)+1;w.heroWins[p.hero]=(w.heroWins[p.hero]|0)+1;}
      profSave();
    }else{
      var wasW2Win=wld===2&&win&&PROF.worlds&&!PROF.worlds.w2done;
      r=_re.apply(this,arguments);
      if(wasW2Win&&PROF.worlds.w2&&(PROF.worlds.w2.wins|0)>0){PROF.worlds.w2done=1;PROF.worlds._w2doneNew=1;profSave();setTimeout(w3LoadImg,200);}
    }
    /* statistics: one record per run (a later "hell" end on the island upgrades it to a win) */
    if(g&&p){
      var L=MENU.lastRun||{},tm=Math.max(0,(g.time||0)-(MENU.runT0||0));
      if(first){g._pstRec={w:wld,hero:p.hero,kills:g.kills|0,round:win?10:(g.wave|0)+1,time:tm,bosses:g._bossK|0,win:win?1:0,coins:L.coins|0,xp:L.xp|0};w3PstAdd(g._pstRec);profSave();}
      else if(win&&!g._pstRec.win){var R=g._pstRec,W=PROF.pst["w"+R.w],H=W&&W.heroes[R.hero];if(W){W.wins++;if(H)H.wins++;W.bestRound=Math.max(W.bestRound,10);if(H)H.bestRound=Math.max(H.bestRound,10);
        var b=Math.max(0,(g._bossK|0)-R.bosses);W.bosses+=b;if(H)H.bosses+=b;if(tm>0&&(!W.bestTime||tm<W.bestTime))W.bestTime=Math.round(tm);}R.win=1;profSave();}
    }
    return r;
  };
})();
/* ---------- the six demons ---------- */
var W3Z={
  map:{normal:"w3_damned",fast:"w3_hound",tank:"w3_golem",spitter:"w3_imp",exploder:"w3_beetle",jumper:"w3_wraith",mini:"w3_hound"},
  names:{normal:"Condenado",fast:"Can infernal",tank:"Gólem de magma",spitter:"Diablillo",exploder:"Escarabajo de ceniza",jumper:"Espectro de ceniza"},
  banner:{fast:1,tank:1,spitter:1,exploder:1,jumper:1},
  /* rig: the two walkers use the shared leg-cut rig; the rest have their own cheap animation */
  rig:{w3_damned:1,w3_golem:1},
  H:{w3_hound:0.92,w3_imp:0.95,w3_beetle:0.66,w3_wraith:1.12},
  unlocks:[["fast"],["spitter"],[],["tank"],["jumper"],[],["exploder"],[],[],["boss"]],
  fire:0
};
function w3zDress(z){
  if(!w3On()||!z||!z.look||z.look.kind!=="zombie"||!w3Ready())return 0;
  var k=W3Z.map[z.type];if(!k)return 0;
  z.look.w3=k;z.w3=k;z.look.tint=null;
  if(k==="w3_hound"){z.lgCd=rand(1.0,2.2);z.lgT=0;z.lgW=0;}
  else if(k==="w3_golem"){z.trailT=0;z.hp=Math.round(z.hp*1.1);z.maxHp=z.hp;}
  else if(k==="w3_imp"){z.spitCd=rand(1.1,1.8);z.lift=12;}
  else if(k==="w3_wraith"){z.leapCd=1e9;z.bkCd=rand(1.6,2.8);z.bk=0;z.bkA=1;}
  return 1;
}
(function(){
  var _sz=spawnZombie;spawnZombie=function(){var z=_sz.apply(this,arguments);w3zDress(z);return z;};
  var _ae=artEntry;
  artEntry=function(look,dir,pose){
    if(look&&look.w3&&ART.ready){var nm=look.w3+"_f",img=W3.spr[nm],meta=W3_META[nm];
      if(img&&img.width){var fl=(dir<=1||dir===7)?1:(dir>=3&&dir<=5)?-1:1;return{img:img,meta:meta,flip:fl<0,key:look.w3,name:nm};}}
    return _ae.apply(this,arguments);
  };
  var _pw=poolForWave;
  poolForWave=function(idx){
    if(!w3On()||!w3Ready())return _pw.apply(this,arguments);
    var pool=["normal"],w,i,u;for(w=0;w<=idx&&w<W3Z.unlocks.length;w++){u=W3Z.unlocks[w];for(i=0;i<u.length;i++)if(u[i]!=="boss"&&pool.indexOf(u[i])<0)pool.push(u[i]);}
    return pool;
  };
  var _sw=startWave;
  startWave=function(idx){
    if(!w3On()||!w3Ready())return _sw.apply(this,arguments);
    var keep=WAVE_UNLOCKS;WAVE_UNLOCKS=W3Z.unlocks;
    try{return _sw.apply(this,arguments);}finally{WAVE_UNLOCKS=keep;}
  };
  var _an=announceNewZombie;
  announceNewZombie=function(type,elite){
    if(!w3On()||elite||!W3Z.names[type])return _an.apply(this,arguments);
    if(!game)return;if(!game.seenTypes)game.seenTypes={};if(game.seenTypes[type])return;game.seenTypes[type]=1;
    if(!W3Z.banner[type])return;game.banner="NUEVO DEMONIO: "+W3Z.names[type].toUpperCase();game.bannerT=2.8;
  };
  /* pre-cut the walkers' legs during the 3-2-1 / cards / boss intro */
  var _zw=zLegWarm,LF={};
  zLegWarm=function(){
    if(WORLD.cur!==3)return _zw.apply(this,arguments);
    if(!game||!ART.ready||!w3Ready())return;
    var ks=["normal","tank"],i,t;
    for(i=0;i<ks.length;i++){t=ks[i];if(!LF[t]){LF[t]=makeZombieLook(t,1);LF[t].w3=W3Z.map[t];}if(zLegWarmLook(LF[t]))return;}
  };
  var _ath=artTargetH;artTargetH=function(look,sc){var h=_ath.apply(this,arguments);if(look&&look.w3==="w3_golem")h*=1.08;return h;};
})();
/* burning: the damned, fire pools and fireballs set the hero alight for a moment (small damage ticks) */
function w3Burn(p,sec){
  if(!p||p.dead)return;var t=game.time||0,was=(p.w3burn||0)>t;p.w3burn=Math.max(p.w3burn||0,t+sec);
  if(!was){if(p.w3burnTick==null||p.w3burnTick<t)p.w3burnTick=t+0.45;if(!p._w3bt||t-p._w3bt>1.5){p._w3bt=t;floatText(p.x,p.y-26,"¡ARDIENDO!","#ffab40");}}
}
function w3FirePool(x,y,r,life,dmg){if(!game.w3fire)game.w3fire=[];game.w3fire.push({x:x,y:y,r:r,life:life,maxLife:life,dmg:dmg||5,tick:0,seed:Math.random()*9});if(game.w3fire.length>14)game.w3fire.shift();}
function w3SpotNear(x,y,rmin,rmax,rad){return (typeof hellSpot==="function"&&hellSpot(x,y,rmin,rmax,rad))||null;}
(function(){
  var _uz=updateZombies;
  updateZombies=function(dt){
    if(!w3On())return _uz.apply(this,arguments);
    var zs=game.zombies,p=game.player,i,z,d,hp0=p?p.hp:0,t=game.time||0,parts=(game.particles||[]).length;
    for(i=0;i<zs.length;i++){z=zs[i];if(z.dead||z.dying||!z.w3||!p)continue;
      if(z.w3==="w3_hound"){
        if(z._sp0==null)z._sp0=z.speed;
        if(z.lgT>0){z.lgT-=dt;var ox=z.x,oy=z.y;moveWithSlide(z,Math.cos(z.lgA)*430*CFG.SPD*dt,Math.sin(z.lgA)*430*CFG.SPD*dt);
          if(parts<150&&Math.random()<0.7)addParticle(z.x+rand(-5,5),z.y+rand(-2,2),Math.random()<0.5?"#ff6d00":"#ffcc80",0.35,rand(-25,25),rand(-40,-5),rand(2,4),3);
          if(!z.lgBit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+5){z.lgBit=1;hurtPlayer(p,Math.round(z.damage*1.35));sfx("bite",0.6);}
          if(z.lgT<=0||dist(ox,oy,z.x,z.y)<1)z.lgT=0;}
        else if(z.lgW>0){z.lgW-=dt;if(z.lgW<=0){z.lgT=0.34;z.lgBit=0;z.lgA=Math.atan2(p.y-z.y,p.x-z.x);w3Sfx("w3_bark",0.4);}}
        else{z.lgCd-=dt;d=dist(z.x,z.y,p.x,p.y);if(z.lgCd<=0&&d<170&&d>55&&z.spawnT<=0&&!(z.stun>0)){z.lgW=0.32;z.lgCd=rand(2.2,3.4);}}
        /* pack: hounds near other hounds run a little faster (checked twice a second) */
        z.pkT=(z.pkT||0)-dt;if(z.pkT<=0){z.pkT=0.5;var n=0,j;for(j=0;j<zs.length&&n<2;j++){var o=zs[j];if(o!==z&&o.w3==="w3_hound"&&!o.dead&&Math.abs(o.x-z.x)<80&&Math.abs(o.y-z.y)<80)n++;}z.pk=n>=1?1.15:1;}
        z.speed=z._sp0*(z.pk||1)*(z.lgW>0||z.lgT>0?0.12:1);
      }else if(z.w3==="w3_golem"){
        z.trailT-=dt;if(z.trailT<=0){z.trailT=1.15;w3FirePool(z.x,z.y+2,13,2.8,Math.max(3,Math.round(z.damage*0.25)));}
        if(z.hp<z.maxHp*0.5&&!z.molten){z.molten=1;z.speed*=1.15;}
      }else if(z.w3==="w3_wraith"){
        if(z.bk===1){z.bkA-=dt*4;if(z.bkA<=0){var s=w3SpotNear(p.x,p.y,42,70,12);if(s){z.x=s.x;z.y=s.y;}z.bk=2;z.bkA=0;w3Sfx("w3_blink",0.35);}}
        else if(z.bk===2){z.bkA+=dt*4;if(z.bkA>=1){z.bkA=1;z.bk=0;}}
        else{z.bkCd-=dt;d=dist(z.x,z.y,p.x,p.y);if(z.bkCd<=0&&d>80&&d<280&&z.spawnT<=0){z.bk=1;z.bkCd=rand(2.6,4);}}
        z.leapCd=1e9;
      }
    }
    var near=[];for(i=0;i<zs.length;i++){z=zs[i];if(z.w3==="w3_damned"&&!z.dead&&!z.dying&&(z.attackCd||0)<=0&&dist(z.x,z.y,p.x,p.y)<p.r+z.r+4)near.push(z);}
    /* wraiths between blinks can't hit */
    for(i=0;i<zs.length;i++){z=zs[i];if(z.bk&&!z.dead)z.attackCd=Math.max(z.attackCd||0,0.1);}
    var r=_uz.apply(this,arguments);
    if(p&&near.length&&p.hp<hp0)w3Burn(p,1.6);
    return r;
  };
  var _hz=hurtZombie;
  hurtZombie=function(z,dmg){
    if(!w3On()||!z||!z.w3)return _hz.apply(this,arguments);
    if(z.bk===1||z.bk===2){if(z.bkA<0.35)return;}
    W3Z.fire=1;try{return _hz.apply(this,arguments);}finally{W3Z.fire=0;}
  };
  var _kz=killZombie;
  killZombie=function(z){
    if(!w3On()||!z||!z.w3)return _kz.apply(this,arguments);
    if(z.dying||z.dead)return;
    W3Z.fire=1;try{var r=_kz.apply(this,arguments);}finally{W3Z.fire=0;}
    if(z.w3==="w3_beetle"){w3FirePool(z.x,z.y,34,4.2,Math.max(4,Math.round(6+game.wave*0.8)));w3Sfx("w3_whoosh",0.5);}
    else if(z.w3==="w3_golem"){w3FirePool(z.x,z.y,22,2.6,4);}
    return r;
  };
  var ASH={"#8bc34a":"#ff9100","#a5d6a7":"#ffcc80","#6d4c41":"#5d4037","#7a1f1a":"#bf360c","#8b0000":"#ff6d00","#cfd8dc":"#ffe0b2"};
  var _ap=addParticle;
  addParticle=function(x,y,color){if(W3Z.fire&&ASH[color])arguments[2]=ASH[color];return _ap.apply(this,arguments);};
  var _ab=addBlood;addBlood=function(){if(W3Z.fire)return;return _ab.apply(this,arguments);};
})();
/* fireballs (the imp's projectiles), fire pools, burning ticks */
(function(){
  var _up=updateProjectiles;
  updateProjectiles=function(dt){
    if(!w3On()||!game.projectiles)return _up.apply(this,arguments);
    var i,q,p=game.player,a=game.projectiles,t=game.time||0;
    for(i=a.length-1;i>=0;i--){q=a[i];
      if(q.acid&&!q.w3f){q.acid=0;q.w3f=1;q.col="#ff6d00";q.vx*=0.92;q.vy*=0.92;q.life=1.5;}
      if(!q.w3f)continue;
      q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
      if(Math.random()<0.5&&(game.particles||[]).length<150)addParticle(q.x,q.y,Math.random()<0.5?"#ff9100":"#ffd180",0.3,rand(-15,15),rand(-30,-5),rand(2,4),3);
      var hitP=p&&!p.dead&&dist(q.x,q.y,p.x,p.y)<p.r+q.r;
      if(q.life<=0||hitP||circleHitSolid(q.x,q.y,q.r||5,"proj")){
        if(hitP){var hp0=p.hp;hurtPlayer(p,q.dmg||10);if(p.hp<hp0)w3Burn(p,1.4);}
        else if(sampleType(q.x,q.y)!==1&&!q.big)w3FirePool(q.x,q.y,14,1.8,3);
        var k;for(k=0;k<6;k++)addParticle(q.x,q.y,k%2?"#ffab40":"#ff3d00",0.35,rand(-90,90),rand(-90,30),rand(2,5),3);
        a.splice(i,1);
      }
    }
    var r=_up.apply(this,arguments);
    if(game.w3fire){for(i=game.w3fire.length-1;i>=0;i--){var f=game.w3fire[i];f.life-=dt;f.tick-=dt;
      if(p&&!p.dead&&f.life>0.3&&dist(f.x,f.y,p.x,p.y)<f.r+p.r*0.4){w3Burn(p,0.6);}
      if(f.life<=0)game.w3fire.splice(i,1);}}
    if(p&&!p.dead&&p.w3burn>t){if(t>=(p.w3burnTick||0)){p.w3burnTick=t+0.5;var bd=Math.max(2,Math.round(2+game.wave*0.35));var inv=p.invuln;p.invuln=0;hurtPlayer(p,bd);p.invuln=Math.max(p.invuln||0,inv||0);}
      if(Math.random()<0.35&&(game.particles||[]).length<150)addParticle(p.x+rand(-6,6),p.y-rand(4,20),Math.random()<0.5?"#ff6d00":"#ffd180",0.4,rand(-10,10),rand(-50,-20),rand(2,4),3);}
    return r;
  };
  var _pd=plDrawEnemyProj;
  plDrawEnemyProj=function(q){
    if(!q||!q.w3f)return _pd.apply(this,arguments);
    var s=toScreen(q.x,q.y),sc=layout.scale,lift=(q.lift||16)*sc,R=(q.big?13:8)*sc;
    if(typeof softShadowSpr==="function"){ctx.globalAlpha=0.3;ctx.drawImage(softShadowSpr(),s.x-6*sc,s.y-2*sc,12*sc,5*sc);ctx.globalAlpha=1;}
    ctx.drawImage(w3FireballSpr(),s.x-R*1.6,s.y-lift-R*1.6,R*3.2,R*3.2);
  };
})();
var _w3Spr={};
function w3Stamp(k,w,h,fn){if(_w3Spr[k])return _w3Spr[k];var c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);_w3Spr[k]=c;return c;}
function w3FireballSpr(){return w3Stamp("fb",64,64,function(g){var gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"rgba(255,255,230,1)");gr.addColorStop(0.22,"rgba(255,220,120,1)");gr.addColorStop(0.5,"rgba(255,120,20,0.85)");gr.addColorStop(0.8,"rgba(200,30,0,0.35)");gr.addColorStop(1,"rgba(120,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,64,64);});}
function w3PoolSpr(){return w3Stamp("pool",128,128,function(g){var gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,"rgba(255,236,150,0.95)");gr.addColorStop(0.35,"rgba(255,140,30,0.85)");gr.addColorStop(0.7,"rgba(200,40,0,0.55)");gr.addColorStop(1,"rgba(80,0,0,0)");
  g.fillStyle=gr;g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle="rgba(40,8,0,0.55)";g.lineWidth=2;for(var i=0;i<7;i++){var a=i*0.9+0.4,l=18+((i*31)%22);g.beginPath();g.moveTo(64+Math.cos(a)*10,64+Math.sin(a)*10);g.lineTo(64+Math.cos(a+0.2)*l,64+Math.sin(a+0.2)*l);g.lineTo(64+Math.cos(a-0.1)*(l+12),64+Math.sin(a-0.1)*(l+12));g.stroke();}});}
function w3FlameSpr(){return w3Stamp("flame",32,48,function(g){var gr=g.createLinearGradient(0,48,0,0);gr.addColorStop(0,"rgba(255,90,0,0.95)");gr.addColorStop(0.5,"rgba(255,180,40,0.9)");gr.addColorStop(1,"rgba(255,240,180,0)");g.fillStyle=gr;g.beginPath();g.moveTo(16,0);g.quadraticCurveTo(30,26,24,40);g.quadraticCurveTo(16,50,8,40);g.quadraticCurveTo(2,26,16,0);g.fill();});}
function w3EmberSpr(){return w3Stamp("ember",16,16,function(g){var gr=g.createRadialGradient(8,8,0,8,8,8);gr.addColorStop(0,"rgba(255,250,210,1)");gr.addColorStop(0.35,"rgba(255,170,60,0.9)");gr.addColorStop(1,"rgba(255,60,0,0)");g.fillStyle=gr;g.fillRect(0,0,16,16);});}
/* ---------- custom-drawn demons (hound, imp, beetle, wraith): one fused painting, cheap squash / bob / tilt ---------- */
function w3DrawZ(z){
  var key=z.w3+"_f",im=W3.spr[key],M=W3_META[key];if(!im||!M)return 0;
  var sc=layout.scale,t=game.time||0,s=toScreen(z.x,z.y),base=31*sc*(CFG.CHAR||1)*(W3Z.H[z.w3]||1)*(z.elite?1.08:1);
  var a=z.dying?clamp(z.deathT*2,0,1):1,sp=z.spawnT>0?clamp(1-z.spawnT/0.65,0,1):1,face=Math.cos(z.aimAng||0)<0?-1:1,lift=0,sx=1,sy=1,rot=0,dx=0,an=z.anim||0;
  if(z.w3==="w3_hound"){var g2=Math.sin(an*2.2);sy=1+0.045*g2;sx=1-0.03*g2;rot=g2*0.05;lift=Math.abs(g2)*2.5;
    if(z.lgW>0){sy=0.9;sx=1.08;rot=-0.08;}else if(z.lgT>0){sx=1.12;sy=0.92;rot=0.1;lift=6;}}
  else if(z.w3==="w3_imp"){lift=13+Math.sin(t*5+z.x*0.1)*4;sx=1+0.05*Math.sin(t*16+z.y);rot=Math.sin(t*3+z.x)*0.06;}
  else if(z.w3==="w3_beetle"){sy=1+0.035*Math.sin(an*5);dx=Math.sin(an*7)*0.8*sc;rot=Math.sin(an*3.5)*0.03;
    if(game.player){var dd=dist(z.x,z.y,game.player.x,game.player.y);if(dd<110){var k=1-dd/110;sx=sy=1+0.06*k*Math.abs(Math.sin(t*(12+18*k)));}}}
  else if(z.w3==="w3_wraith"){lift=7+Math.sin(t*2.6+z.x*0.1)*3;rot=Math.sin(t*1.7+z.y)*0.05;a*=(z.bk?clamp(z.bkA,0,1):1)*0.92;}
  var h=base*sp,w=h*M.w/M.h;
  if(z.dying){sy*=1-0.25*(1-a);lift-=4*(1-a);}
  if(typeof softShadowSpr==="function"&&a>0.05){var rw=(z.w3==="w3_hound"||z.w3==="w3_beetle"?z.r*1.6:z.r*1.15)*sc,k2=1/(1+lift/40);ctx.globalAlpha=0.42*a*k2;ctx.drawImage(softShadowSpr(),s.x-rw*k2,s.y-rw*0.34*k2,rw*2*k2,rw*0.68*k2);}
  if(z.w3==="w3_imp"||z.w3==="w3_beetle"||z.w3==="w3_hound"){if(z.elite||z.w3==="w3_beetle"){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(z.w3==="w3_beetle"?0.18:0.22)*a;var gs=h*0.55;ctx.drawImage(glowSpr(z.elite?"#ffeb3b":"#ff6d00"),s.x-gs,s.y-h*0.62-lift*sc,gs*2,gs*1.3);ctx.globalCompositeOperation="source-over";}}
  ctx.globalAlpha=a;
  ctx.save();ctx.translate(s.x+dx,s.y-lift*sc);if(rot)ctx.rotate(rot*face);if(face<0)ctx.scale(-1,1);ctx.scale(sx,sy);
  ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);
  if(z.hitFlash>0){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*0.55;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);}
  ctx.restore();ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  return 1;
}
(function(){
  var _dz=drawZ;
  drawZ=function(z){
    if(z&&z.w3&&!W3Z.rig[z.w3]&&w3On()&&w3DrawZ(z))return;
    var r=_dz.apply(this,arguments);
    if(z&&z.w3==="w3_golem"&&!z.dying&&w3On()){var s=toScreen(z.x,z.y),sc=layout.scale,pl=0.5+0.5*Math.sin((game.time||0)*4+z.x);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.16+0.12*pl+(z.molten?0.12:0);var gs=26*sc;ctx.drawImage(glowSpr("#ff6d00"),s.x-gs,s.y-gs*1.9,gs*2,gs*2);ctx.restore();}
    return r;
  };
})();
/* ---------- hazards: lava vents (telegraphed eruptions) and ritual altars (charge -> hellfire nova) ---------- */
var W3_VENTS=[[495,322],[610,322],[505,522],[600,525],[245,185],[160,450],[905,435]];
var W3_ALTARS=[[552,298,"Círculo ritual"],[850,175,"Altar del Osario"],[230,380,"Altar de Obsidiana"]];
function w3HazInit(){
  W3.vents=W3_VENTS.map(function(v,i){return{x:v[0],y:v[1],st:0,t:4+i*1.7+Math.random()*3,r:28};});
  W3.altars=W3_ALTARS.map(function(v){return{x:v[0],y:v[1],n:v[2],ch:0,cd:0,r:v[0]===552?36:24,flash:0};});
  game&&(game.w3fire=[]);
}
function w3HazTick(dt){
  if(!W3.vents)w3HazInit();
  var p=game.player,i,v,j,z,wv=game.wave|0,t=game.time||0;
  var calm=game.state!=="playing";
  for(i=0;i<W3.vents.length;i++){v=W3.vents[i];v.t-=dt;
    if(v.st===0){if(v.t<=0&&!calm){v.st=1;v.t=1.5;if(onScreen(v.x,v.y,40))w3Sfx("w3_rumble",0.45);}}
    else if(v.st===1){if(v.t<=0){v.st=2;v.t=1.0;v.hitP=0;v.hz={};if(onScreen(v.x,v.y,80)){w3Sfx("w3_erupt",0.7);shake(3);}
        for(j=0;j<10;j++)addParticle(v.x+rand(-6,6),v.y,j%2?"#ffab40":"#ff3d00",0.8,rand(-60,60),rand(-260,-120),rand(3,6),3);}}
    else if(v.st===2){
      if(Math.random()<0.6&&(game.particles||[]).length<170)addParticle(v.x+rand(-8,8),v.y-rand(0,30),Math.random()<0.5?"#ffd180":"#ff6d00",0.6,rand(-40,40),rand(-220,-90),rand(3,6),3);
      if(p&&!p.dead&&!v.hitP&&dist(v.x,v.y,p.x,p.y)<v.r+p.r*0.5){v.hitP=1;hurtPlayer(p,Math.round(12+wv*1.6));w3Burn(p,1.2);}
      for(j=0;j<game.zombies.length;j++){z=game.zombies[j];if(z.dead||z.dying||v.hz[j]||z.isBoss)continue;if(Math.abs(z.x-v.x)<v.r+z.r&&dist(z.x,z.y,v.x,v.y)<v.r+z.r*0.5){v.hz[j]=1;hurtZombie(z,Math.round(70+wv*16),v.x,1);}}
      if(v.t<=0){v.st=0;v.t=rand(6.5,10.5);}
    }
  }
  for(i=0;i<W3.altars.length;i++){var A=W3.altars[i];A.flash=Math.max(0,A.flash-dt*1.6);
    if(A.cd>0){A.cd-=dt;if(A.cd<=0){A.cd=0;A.ch=0;}continue;}
    var inside=p&&!p.dead&&!calm&&dist(A.x,A.y,p.x,p.y)<A.r+4;
    A.ch=clamp(A.ch+(inside?dt/1.8:-dt/1.2),0,1);
    if(inside&&Math.random()<0.4)addParticle(A.x+rand(-A.r,A.r),A.y+rand(-A.r,A.r)*0.6,"#ff5252",0.6,0,rand(-60,-30),rand(2,4),3);
    if(A.ch>=1){A.ch=1;A.cd=25;A.flash=1;w3Nova(A.x,A.y);}
  }
}
function w3Nova(x,y){
  var R=135,wv=game.wave|0,i,z,d;
  w3Sfx("w3_nova",0.9);shake(10);
  W3.fx.push({k:"nova",x:x,y:y,t:0,max:0.7,R:R});
  for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(z.dead||z.dying)continue;d=dist(z.x,z.y,x,y);if(d>R+z.r)continue;
    var dmg=Math.round((95+wv*26)*(z.isBoss?0.35:1));hurtZombie(z,dmg,x,1);
    if(!z.isBoss&&d>1){var k=(1-d/(R+z.r))*34;moveWithSlide(z,(z.x-x)/d*k,(z.y-y)/d*k);}}
  for(i=0;i<22;i++){var a=Math.random()*6.283;addParticle(x+Math.cos(a)*20,y+Math.sin(a)*12,i%2?"#ff1744":"#ffab40",0.7,Math.cos(a)*260,Math.sin(a)*170-40,rand(4,7),3);}
  game.message="¡Fuego infernal!";game.messageTimer=1.4;
}
function w3DrawGround(){
  var sc=layout.scale,ys=CFG.YSCALE,t=game.time||0,i,s,o;
  if(game.w3fire)for(i=0;i<game.w3fire.length;i++){o=game.w3fire[i];if(!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var fa=clamp(o.life/o.maxLife*1.8,0,1),fl=0.85+0.15*Math.sin(t*9+o.seed);
    ctx.globalAlpha=0.72*fa*fl;ctx.drawImage(w3PoolSpr(),s.x-o.r*sc,s.y-o.r*sc*ys,o.r*2*sc,o.r*2*sc*ys);
    if(o.r>20){ctx.globalAlpha=0.6*fa;var fh=o.r*0.9*sc*fl;ctx.drawImage(w3FlameSpr(),s.x-fh*0.35,s.y-fh*1.1,fh*0.7,fh);}}
  ctx.globalAlpha=1;
  if(W3.altars)for(i=0;i<W3.altars.length;i++){o=W3.altars[i];if(!onScreen(o.x,o.y,80))continue;s=toScreen(o.x,o.y);var R=o.r*sc,ready=o.cd<=0,pu=0.5+0.5*Math.sin(t*3+i);
    ctx.save();ctx.strokeStyle=ready?"rgba(255,82,82,"+(0.45+0.3*pu)+")":"rgba(120,60,60,0.35)";ctx.lineWidth=2*sc;ctx.setLineDash([5*sc,4*sc]);ctx.lineDashOffset=-t*12;ctx.beginPath();ctx.ellipse(s.x,s.y,R,R*ys,0,0,7);ctx.stroke();ctx.setLineDash([]);
    if(ready&&o.ch>0){ctx.strokeStyle="#ffd740";ctx.lineWidth=3.5*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,R,R*ys,0,-Math.PI/2,-Math.PI/2+o.ch*6.283);ctx.stroke();
      ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.25+0.5*o.ch;var gs=R*1.4;ctx.drawImage(glowSpr("#ff1744"),s.x-gs,s.y-gs*0.8,gs*2,gs*1.6);}
    if(!ready){var cdu=1-o.cd/25;ctx.strokeStyle="rgba(255,171,64,0.6)";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,R*0.6,R*0.6*ys,0,-Math.PI/2,-Math.PI/2+cdu*6.283);ctx.stroke();}
    ctx.restore();}
  if(W3.vents)for(i=0;i<W3.vents.length;i++){o=W3.vents[i];if(!onScreen(o.x,o.y,80))continue;s=toScreen(o.x,o.y);var Rv=o.r*sc;
    if(o.st===0){ctx.globalAlpha=0.35;ctx.drawImage(w3PoolSpr(),s.x-Rv*0.45,s.y-Rv*0.45*ys,Rv*0.9,Rv*0.9*ys);}
    else if(o.st===1){var u=1-o.t/1.5,bl=0.5+0.5*Math.sin(t*(10+20*u));ctx.save();ctx.globalAlpha=0.3+0.4*u;ctx.fillStyle="rgba(255,61,0,"+(0.25+0.3*bl)+")";ctx.beginPath();ctx.ellipse(s.x,s.y,Rv*u,Rv*u*ys,0,0,7);ctx.fill();
      ctx.globalAlpha=0.85;ctx.strokeStyle="#ff3d00";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,Rv,Rv*ys,0,0,7);ctx.stroke();ctx.restore();ctx.globalAlpha=0.6+0.4*bl;ctx.drawImage(w3PoolSpr(),s.x-Rv*0.6,s.y-Rv*0.6*ys,Rv*1.2,Rv*1.2*ys);}
    else if(o.st===2){ctx.globalAlpha=0.9;ctx.drawImage(w3PoolSpr(),s.x-Rv,s.y-Rv*ys,Rv*2,Rv*2*ys);}
  }
  ctx.globalAlpha=1;
  var p=game.player;if(p&&p.w3burn>t&&!p.dead){s=toScreen(p.x,p.y);var k=clamp((p.w3burn-t)*2,0,1),fh2=(16+3*Math.sin(t*14))*sc;ctx.globalAlpha=0.7*k;ctx.drawImage(w3FlameSpr(),s.x-fh2*0.6,s.y-fh2*1.25,fh2*0.55,fh2);ctx.drawImage(w3FlameSpr(),s.x+fh2*0.05,s.y-fh2*1.05,fh2*0.45,fh2*0.85);ctx.globalAlpha=1;}
}
/* eruption columns + nova rings draw above the characters */
function w3DrawOver(){
  var sc=layout.scale,ys=CFG.YSCALE,t=game.time||0,i,o,s;
  if(W3.vents)for(i=0;i<W3.vents.length;i++){o=W3.vents[i];if(o.st!==2||!onScreen(o.x,o.y,120))continue;s=toScreen(o.x,o.y);var u=1-o.t,hh=(70+30*Math.sin(t*20))*sc*(u<0.15?u/0.15:o.t<0.25?o.t/0.25:1),ww=o.r*0.9*sc;
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.9;ctx.drawImage(w3FlameSpr(),s.x-ww,s.y-hh,ww*2,hh);ctx.globalAlpha=0.5;ctx.drawImage(glowSpr("#ff6d00"),s.x-ww*2,s.y-hh*0.9,ww*4,hh);ctx.restore();}
  for(i=W3.fx.length-1;i>=0;i--){o=W3.fx[i];if(o.k!=="nova")continue;s=toScreen(o.x,o.y);var u2=clamp(o.t/o.max,0,1),R=o.R*sc*(0.15+0.85*Math.sqrt(u2));
    ctx.save();ctx.globalAlpha=(1-u2)*0.9;ctx.strokeStyle="#ff1744";ctx.lineWidth=(10*(1-u2)+2)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,R,R*ys,0,0,7);ctx.stroke();ctx.strokeStyle="#ffd740";ctx.lineWidth=3*sc;ctx.stroke();
    ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-u2)*0.6;ctx.drawImage(glowSpr("#ff3d00"),s.x-R,s.y-R*0.9,R*2,R*1.4);ctx.restore();}
}
/* ---------- rising embers (replace leaves / pollen / snow; same sprite budget) ---------- */
function w3EmbersInit(){var a=[],i;for(i=0;i<46;i++)a.push({x:Math.random(),y:Math.random(),s:0.5+Math.random()*1.1,ph:Math.random()*6.283,d:i%3});W3.embers=a;return a;}
function w3DrawEmbers(dt){
  if(!game||!game.player)return;
  var A=W3.embers||w3EmbersInit(),sc=layout.scale,t=game.time||0,busy=game.zombies&&game.zombies.length>26,n=busy?26:A.length,i,o,spr=w3EmberSpr();
  if(typeof GFX!=="undefined"&&GFX.q===0)n=Math.min(n,22);
  var cx=(game.camX||0)*sc,cy=(game.camY||0)*sc;
  for(i=0;i<n;i++){o=A[i];var par=0.12+o.d*0.08;
    o.y-=dt*0.045*o.s;o.x+=dt*0.006*o.s;o.ph+=dt*(1.2+o.s);if(o.y<-0.05)o.y+=1.1;
    var lx=((o.x*SW-cx*par)%SW+SW)%SW+Math.sin(o.ph)*7*sc,ly=((o.y*SH-cy*par)%SH+SH)%SH;
    var r=(0.7+o.s*0.8+o.d*0.4)*sc;ctx.globalAlpha=(0.35+0.35*Math.abs(Math.sin(o.ph*1.7)))*(0.6+0.2*o.d);ctx.drawImage(spr,lx-r*2,ly-r*2,r*4,r*4);}
  ctx.globalAlpha=1;
}
(function(){
  var _pa=plDrawAmbient;
  plDrawAmbient=function(dt){if(w3On()){if(game&&(game.state==="pause"||game.state==="upgrade"))dt=0;return w3DrawEmbers(dt);}return _pa.apply(this,arguments);};
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(w3On()&&game&&game.player)w3DrawGround();return r;};
  var _hds=hellDrawScreen;hellDrawScreen=function(){if(w3On()&&game&&game.player&&(game.state==="playing"||game.state==="pause"||game.state==="dead"))w3DrawOver();return _hds.apply(this,arguments);};
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){
    if(w3On()&&game&&game.player&&game.state==="playing"){w3HazTick(dt);for(var i=W3.fx.length-1;i>=0;i--){W3.fx[i].t+=dt;if(W3.fx[i].t>=W3.fx[i].max)W3.fx.splice(i,1);}}
    return _pre.apply(this,arguments);
  };
  var _vk=plVigKey;plVigKey=function(){if(WORLD.cur===3&&!(typeof HELL!=="undefined"&&HELL.active))return"w3";return _vk.apply(this,arguments);};
  if(typeof PL_VIG_PAL!=="undefined")PL_VIG_PAL.w3=["44,6,0","22,2,0",0.10,0.44];
  /* the minimap: inferno thumbnail when available */
  var _sg=startGame;startGame=function(){var r=_sg.apply(this,arguments);if(WORLD.cur===3){W3.fx=[];if(!W3.vents)w3HazInit();}return r;};
})();
/* ---------- sounds: synthesized once on first use (no downloads) ---------- */
var W3_SFX={w3_bark:0.32,w3_bark2:0.5,w3_rumble:1.4,w3_erupt:1.2,w3_nova:1.5,w3_whoosh:0.7,w3_blink:0.45,w3_howl:1.4,w3_roar:1.8,w3_chain:0.7,w3_meteor:1.1,w3_laugh:2.2,w3_portal:1.6,w3_whimper:0.6,w3_yip:0.25,w3_trans:3.2,w3_win:3.4,w3_breath:1.3,w3_quake:1.6,w3_pant:0.9};
function w3Synth(name){
  var A=audio.ctx;if(!A)return null;
  var sr=A.sampleRate,dur=W3_SFX[name]||0.5,n=Math.floor(sr*dur),buf=A.createBuffer(1,n,sr),d=buf.getChannelData(0);
  var i,k,t,v,f,e,ph=0,ph2=0,lp=0,lp2=0,hp=0,pk=0,TAU=6.283185307,seed=12345;
  function nz(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/1073741824-1;}
  function harm(ph,f,nH,F1,F2,w1,w2){var s=0,k,fk,a;for(k=1;k<=nH;k++){fk=f*k;if(fk>sr/2)break;a=Math.exp(-((fk-F1)*(fk-F1))/(w1*w1))+0.7*Math.exp(-((fk-F2)*(fk-F2))/(w2*w2))+0.1/k;s+=a*Math.sin(ph*k);}return s;}
  for(i=0;i<n;i++){t=i/sr;v=0;
    if(name==="w3_bark"||name==="w3_bark2"||name==="w3_yip"){
      /* a small terrier's bark: bright, short pitch drop, nasal formants */
      var big=name==="w3_bark2",yip=name==="w3_yip",fa=big?380:yip?900:640,fb=big?720:yip?1250:980,fc=big?300:yip?700:480,td=big?0.22:yip?0.1:0.13;
      f=t<0.025?fa+(fb-fa)*(t/0.025):fb+(fc-fb)*Math.min(1,(t-0.025)/td);ph+=TAU*f/sr;
      v=harm(ph,f,9,big?1100:1500,big?2400:3000,500,800)*0.3*(1+0.35*Math.sin(TAU*(big?50:75)*t));
      e=Math.min(1,t/0.004)*Math.exp(-Math.max(0,t-(big?0.05:0.02))/(big?0.11:0.055));
      v=v*e+nz()*0.25*Math.exp(-t/0.01);
    }else if(name==="w3_howl"){
      f=(t<0.3?520+300*(t/0.3):820-260*Math.min(1,(t-0.3)/0.9))*(1+0.03*Math.sin(TAU*6*t));ph+=TAU*f/sr;
      e=Math.min(1,t/0.08)*Math.min(1,(dur-t)/0.3);v=(Math.sin(ph)+0.4*Math.sin(2*ph)+0.15*Math.sin(3*ph))*0.45*e+nz()*0.04*e;
    }else if(name==="w3_rumble"){
      lp+=0.012*(nz()-lp);lp2+=0.04*(nz()-lp2);e=Math.min(1,t/0.4)*Math.min(1,(dur-t)/0.2);
      v=(lp*5+lp2*1.2+Math.sin(TAU*38*t)*0.25*(t/dur))*e;
    }else if(name==="w3_erupt"){
      lp+=0.08*(nz()-lp);e=Math.exp(-t/0.45);hp=nz()-lp;
      v=(lp*1.6*e+hp*0.45*Math.exp(-t/0.25)+Math.sin(TAU*(60-30*t)*t)*0.9*Math.exp(-t/0.18));
      if(Math.random()<0.002)pk=0.8;v+=nz()*pk;pk*=0.994;
    }else if(name==="w3_nova"){
      var u=t/dur;lp+=(0.03+0.3*(1-u))*(nz()-lp);f=90+400*Math.exp(-t*3);ph+=TAU*f/sr;
      v=lp*1.3*Math.exp(-t/0.6)+Math.sin(ph)*0.7*Math.exp(-t/0.35)+Math.sin(TAU*55*t)*0.5*Math.exp(-t/0.8);
      for(k=0;k<4;k++)v+=Math.sin(TAU*(330*(k+1)*1.5)*t+k)*0.06*Math.exp(-t/(0.3+k*0.15));
    }else if(name==="w3_whoosh"||name==="w3_breath"){
      var bw=name==="w3_breath";lp+=(bw?0.15:0.08+0.2*Math.sin(Math.PI*t/dur))*(nz()-lp);e=Math.sin(Math.PI*Math.min(1,t/dur));
      v=lp*(bw?2.6:2.2)*e;if(bw)v+=(nz()-lp)*0.25*e+Math.sin(TAU*(110+40*Math.sin(TAU*5*t))*t)*0.15*e;
    }else if(name==="w3_blink"){
      f=1600-1200*t/dur;ph+=TAU*f/sr;e=Math.sin(Math.PI*t/dur);v=(Math.sin(ph)*0.4+nz()*0.25)*e;
    }else if(name==="w3_roar"){
      f=(110-30*t/dur)*(1+0.04*Math.sin(TAU*6*t))+nz()*7;ph+=TAU*f/sr;lp+=0.09*(nz()-lp);
      e=Math.min(1,t/0.1)*Math.min(1,(dur-t)/0.5);
      v=(harm(ph,f,18,480,1300,280,560)*0.22*(1+0.6*Math.sin(TAU*29*t+Math.sin(TAU*3*t)*4))+lp*1.8)*e;
    }else if(name==="w3_chain"){
      for(k=0;k<6;k++){var tk=k*0.09+0.02;if(t>tk)v+=Math.sin(TAU*(2400+k*370)*(t-tk))*0.25*Math.exp(-(t-tk)/0.05)+Math.sin(TAU*(3900+k*210)*(t-tk))*0.12*Math.exp(-(t-tk)/0.03);}
      v+=nz()*0.1*Math.exp(-t/0.3);
    }else if(name==="w3_meteor"){
      lp+=(0.02+0.25*Math.min(1,t/0.7))*(nz()-lp);
      v=t<0.7?lp*2*(t/0.7):0;if(t>=0.7){var tt=t-0.7;v=Math.sin(TAU*(55-25*tt)*tt)*Math.exp(-tt/0.15)+nz()*0.6*Math.exp(-tt/0.08)+lp*Math.exp(-tt/0.3);}
    }else if(name==="w3_quake"){
      lp+=0.02*(nz()-lp);v=lp*4*Math.exp(-t/0.9)+Math.sin(TAU*32*t)*0.6*Math.exp(-t/0.5);if(Math.random()<0.003)pk=0.6;v+=nz()*pk;pk*=0.992;
    }else if(name==="w3_laugh"){
      /* a deep demonic "ha… ha… HA" */
      var syl=Math.floor(t/0.32),st2=t-syl*0.32,en=st2<0.22?Math.sin(Math.PI*st2/0.22):0;
      f=(95+syl*6)*(1+0.03*Math.sin(TAU*5*t));ph+=TAU*f/sr;lp+=0.1*(nz()-lp);
      v=(harm(ph,f,20,600,1200,260,400)*0.3+lp*0.5)*en*Math.min(1,(dur-t)/0.3);
    }else if(name==="w3_portal"){
      f=60+120*Math.sin(Math.PI*t/dur);ph+=TAU*f/sr;ph2+=TAU*f*1.5/sr;lp+=0.03*(nz()-lp);e=Math.sin(Math.PI*t/dur);
      v=(Math.sin(ph)*0.5+Math.sin(ph2)*0.3+lp*2)*e*(1+0.3*Math.sin(TAU*8*t));
    }else if(name==="w3_whimper"){
      f=1100-350*t/dur+60*Math.sin(TAU*10*t);ph+=TAU*f/sr;e=Math.sin(Math.PI*t/dur);v=(Math.sin(ph)+0.3*Math.sin(2*ph))*0.45*e;
    }else if(name==="w3_pant"){
      var cyc=(t*7)%1;lp+=0.25*(nz()-lp);v=(nz()-lp)*0.6*Math.sin(Math.PI*Math.min(1,cyc/0.5))*(cyc<0.5?1:0.4);
    }else if(name==="w3_trans"){
      var u2=t/dur;f=120+600*u2*u2;ph+=TAU*f/sr;var saw=0;for(k=1;k<=8;k++)saw+=Math.sin(ph*k)/k;
      lp+=0.02*(nz()-lp);lp2+=(0.05+0.5*u2)*(nz()-lp2);e=Math.min(1,t/0.3)*Math.min(1,(dur-t)/0.3);
      v=(saw*0.2*u2*(1+0.8*Math.sin(TAU*(5+30*u2)*t))+Math.sin(TAU*48*t)*0.4*(1-u2*0.4)+lp*2.4+lp2*0.5*u2)*e;
      if(t>0.4&&t<1.2){var bt=(t-0.4)%0.27;v+=harm(TAU*700*bt,700,8,1500,3000,500,800)*0.25*Math.exp(-bt/0.06);}
    }else if(name==="w3_win"){
      /* bright fanfare: major arpeggio + shimmer */
      var notes=[523.25,659.25,783.99,1046.5],nn=Math.min(3,Math.floor(t/0.18));
      for(k=0;k<=nn;k++){var tk2=t-k*0.18;f=notes[k];v+=(Math.sin(TAU*f*tk2)+0.4*Math.sin(TAU*2*f*tk2)+0.2*Math.sin(TAU*3*f*tk2))*0.22*Math.exp(-tk2/1.4);}
      v+=Math.sin(TAU*1568*t)*0.04*Math.sin(Math.PI*t/dur)*(0.5+0.5*Math.sin(TAU*9*t));
    }
    d[i]=v;
  }
  var mx=0;for(i=0;i<n;i++){v=Math.abs(d[i]);if(v>mx)mx=v;}
  if(mx>0){var g=0.9/mx;for(i=0;i<n;i++)d[i]*=g;}
  return buf;
}
function w3Sfx(name,vol){
  try{
    if(!ensureAudio()||!audio.ctx)return;
    if(!audio._baked&&typeof bakeSfxSync==="function")bakeSfxSync();
    if(!audio.sfxBuf)audio.sfxBuf={};
    if(!audio.sfxBuf[name])audio.sfxBuf[name]=w3Synth(name);
    sfx(name,vol==null?0.9:vol);
  }catch(e){}
}
var W3_BAKE=null;function w3BakeOne(){try{if(!audio.ctx)return 0;if(!audio.sfxBuf)audio.sfxBuf={};if(!W3_BAKE)W3_BAKE=Object.keys(W3_SFX);while(W3_BAKE.length){var k=W3_BAKE.shift();if(!audio.sfxBuf[k]){audio.sfxBuf[k]=w3Synth(k);return 1;}}}catch(e){}return 0;}
(function(){
  for(var k in W3_SFX)SFX_BOSS[k]=1;
  var _sa=sfxAllowed;
  sfxAllowed=function(name){if(W3_SFX[name]&&typeof game!=="undefined"&&game&&(game.state==="w3_cine"||game.state==="boss_intro"||game.state==="countdown"))return 1;return _sa.apply(this,arguments);};
  /* bake the hell sounds one per frame during the 3-2-1 */
  var _mt=menuGameTick;menuGameTick=function(dt){_mt.apply(this,arguments);if(WORLD.cur===3&&game&&(game.state==="countdown"||game.state==="upgrade"))w3BakeOne();};
})();
/* ---------- level select: World 3 card + "Mundo 4 bloqueado" ---------- */
(function(){
  var _ma=menuAction;
  menuAction=function(h){
    var st=game&&game.state,id=h&&h.id;
    if(st==="levels"&&id==="l3"){
      if(!w3Unlocked()){try{sfx("hurt");}catch(e){}menuToast("🔒 Completa el Mundo 2","#ff8a65");return;}
      if(!w3Ready()){w3LoadImg();try{sfx("click");}catch(e){}menuToast("Cargando El Infierno…","#ff8a65");var n=0;(function wait(){if(w3Ready()){if(game&&game.state==="levels"&&!W3._autoGo){W3._autoGo=1;menuAction(h);W3._autoGo=0;}return;}if(++n<50)setTimeout(wait,200);})();return;}
      WORLD.sel=3;if(PROF.worlds._w2doneNew){delete PROF.worlds._w2doneNew;profSave();}try{sfx("click");sfx("card");}catch(e){}menuGo("heroes");MENU.heroMode="play";return;
    }
    if(st==="levels"&&id==="l4"){try{sfx("hurt");}catch(e){}menuToast("🔒 Completa antes el Mundo 3","#ffd54f");return;}
    if(st==="levels"&&(id==="l1"||id==="l2"))W3.want=0;
    return _ma.apply(this,arguments);
  };
})();
function drawLevels(){
  menuBg(0.3);mBack();mTitle("Elige mundo");drawTopBar();
  var s=layout.safe,n=4,gap=12,cw=Math.min(200,(SW-s.l-s.r-36-gap*(n-1))/n),ch=Math.min(250,SH-s.t-s.b-92),x0=(SW-(cw*n+gap*(n-1)))/2,y=s.t+56,i;
  var w2ok=typeof w2Unlocked==="function"&&w2Unlocked(),w3ok=w3Unlocked();
  var L=[{id:"l1",name:"Mundo 1",sub:"La Isla",ok:1,img:(typeof WORLD!=="undefined"&&WORLD.w1Img)||W3.w1Img||ART.arena||GFX.arena,acc:"#b9f6ca",tag:"#ff6d00"},
    {id:"l2",name:"Mundo 2",sub:"El Lugar del Hielo",ok:w2ok?1:0,img:typeof WORLD!=="undefined"?WORLD.img:null,acc:"#b3e5fc",tag:"#0288d1",lock:"Completa el Mundo 1",isNew:PROF.worlds&&PROF.worlds._w1doneNew},
    {id:"l3",name:"Mundo 3",sub:"El Infierno",ok:w3ok?1:0,img:W3.img,acc:"#ffab91",tag:"#d50000",lock:"Completa el Mundo 2",isNew:PROF.worlds&&PROF.worlds._w2doneNew},
    {id:"l4",name:"Mundo 4",sub:"Reino de las Nubes",ok:0,img:null,soon:1}];
  if(typeof w2LoadImg==="function"&&!L[1].img&&w2ok)w2LoadImg();
  if(!W3.img&&w3ok)w3LoadImg();
  var fs=cw<150?0.85:1;
  for(i=0;i<n;i++){
    var l=L[i],x=x0+i*(cw+gap),ent=enterK(i*0.5),k=mPressK(l.id),yy=y+(1-ent)*40;
    ctx.save();ctx.globalAlpha=ent;ctx.translate(x+cw/2,yy+ch/2);ctx.scale(k,k);ctx.translate(-cw/2,-ch/2);
    mPanel(0,0,cw,ch,16,0.94);
    ctx.save();roundRect(ctx,6,6,cw-12,ch*0.6,12);ctx.clip();
    var ar=l.img;if(!LV_THUMB||LV_THUMB.length==null)LV_THUMB=[];
    if(ar&&ar.width){
      var tk=(cw-12)*(dpr||1)/(ar.width*0.62),TH=LV_THUMB[i]&&LV_THUMB[i].k===tk&&LV_THUMB[i].src===ar?LV_THUMB[i]:null;
      if(!TH){var tc=document.createElement("canvas");tc.width=Math.ceil(ar.width*0.72*tk);tc.height=Math.ceil(ar.height*0.62*tk);var tg=tc.getContext("2d");tg.imageSmoothingQuality="high";
        tg.drawImage(ar,ar.width*0.14,ar.height*0.16,ar.width*0.72,ar.height*0.62,0,0,tc.width,tc.height);TH=LV_THUMB[i]={k:tk,src:ar,c:tc};}
      var sw=ar.width*0.62*tk,sh=ar.height*0.62*tk,ox=(ar.width*0.05+Math.sin(MENU.t*0.2+i)*ar.width*0.05)*tk;ctx.drawImage(TH.c,ox,0,sw,sh*0.97,6,6,cw-12,ch*0.6);
      if(!l.ok){ctx.fillStyle="rgba(6,8,18,0.62)";ctx.fillRect(6,6,cw-12,ch*0.6);mText("🔒",cw/2,ch*0.3,32*fs,"#fff","center","700",0);}
      else{var gl=ctx.createLinearGradient(0,ch*0.3,0,ch*0.6);gl.addColorStop(0,"rgba(0,0,0,0)");gl.addColorStop(1,"rgba(10,6,16,0.7)");ctx.fillStyle=gl;ctx.fillRect(6,6,cw-12,ch*0.6);}
    }else{
      var g=ctx.createLinearGradient(0,0,0,ch*0.6);
      g.addColorStop(0,l.soon?"rgba(40,20,70,0.9)":"rgba(70,10,20,0.9)");g.addColorStop(1,"rgba(8,6,14,0.95)");
      ctx.fillStyle=g;ctx.fillRect(6,6,cw-12,ch*0.6);
      ctx.fillStyle=l.soon?"rgba(180,140,255,0.2)":"rgba(255,90,60,0.22)";
      for(var b=0;b<9;b++){var bh2=(18+((b*37)%40))*(ch/260),bw2=(cw-12)/9;ctx.fillRect(6+b*bw2,6+ch*0.6-bh2,bw2-2,bh2);}
      mText(l.soon?"❔":"🔒",cw/2,ch*0.3,32*fs,"#fff","center","700",0);
    }
    ctx.restore();
    mText(l.name,cw/2,ch*0.69,19*fs,l.ok?"#ffe08a":"#9a92a8","center","900",4);
    mText(l.sub,cw/2,ch*0.775,12.5*fs,l.ok?"#fff":"#8a8398","center","700",3);
    if(l.ok){
      var WS=l.id==="l2"?PROF.worlds&&PROF.worlds.w2:l.id==="l3"?PROF.worlds&&PROF.worlds.w3:null,best=WS?WS.best|0:PROF.stats.bestRound,wins=WS?WS.wins|0:PROF.stats.wins;
      mText(wins>0?"✔ Completado · "+wins+(cw<150?"":wins===1?" victoria":" victorias"):"Mejor ronda: "+(best||"—")+" / 10",cw/2,ch*0.86,10*fs,l.acc,"center","700",3);
      if(l.isNew){var nb=0.75+0.25*Math.sin(MENU.t*5);ctx.globalAlpha=ent*nb;ctx.fillStyle=l.tag;roundRect(ctx,cw-58,12,48,18,9);ctx.fill();mText("¡NUEVO!",cw-34,21,10,"#fff","center","900",0);ctx.globalAlpha=ent;}
      var tagW=74;ctx.fillStyle=l.tag;roundRect(ctx,cw/2-tagW/2,ch*0.915,tagW,16,8);ctx.fill();mText("JUGAR ▶",cw/2,ch*0.915+8,10,"#fff","center","900",0);
    }else{
      var lockTxt=l.soon?"Bloqueado":l.lock,lw=Math.min(cw-12,l.soon?100:128);
      ctx.fillStyle="rgba(255,255,255,0.12)";roundRect(ctx,cw/2-lw/2,ch*0.85,lw,22,11);ctx.fill();
      mText(lockTxt,cw/2,ch*0.85+11,(l.soon?11.5:10.5)*Math.min(1,lw/128+0.15),l.soon?"#ffd54f":"#ffccbc","center","800",3);
    }
    ctx.restore();ctx.globalAlpha=1;
    mHit(l.id,x,y,cw,ch);
  }
}
/* test hooks */
window.__w3={state:function(){return{sel:WORLD.sel,cur:WORLD.cur,ready:w3Ready(),unlocked:w3Unlocked(),map:map&&map.world,data:MAP_DATA===(typeof W3_DATA!=="undefined"&&W3_DATA)?3:0,vents:W3.vents&&W3.vents.map(function(v){return v.st;}),altars:W3.altars&&W3.altars.map(function(a){return[a.ch,a.cd];}),fire:(game&&game.w3fire||[]).length};},
  select:function(n){WORLD.sel=n;if(n===3)w3LoadImg();},load:w3LoadImg,nova:function(){var p=game.player;w3Nova(p.x,p.y);},
  erupt:function(i){var v=W3.vents&&W3.vents[i||0];if(v){v.st=1;v.t=0.01;}}};
