/* v25.0 — CAPÍTULO 2 · NIVEL 2 · MUNDO 5 "LA JUNGLA TROPICAL".
   A fifth painted map (assets/env/jungle.webp + W5_DATA, same 1104x624 grid, traced collision): one wide jungle floor
   around the Plaza del Sol (start), a turquoise river crossed by two rope suspension bridges (the only crossings),
   ancient ruins and four tribal TOTEMS (red, green, blue, gold) that open the boss mega arenas (62_w5story.js).
   Six jungle creatures (W5Z) with their own behaviours and synth death voices, fireflies / falling leaves / river
   glints, synth jungle music (assets/mus2/w5*.mp3, original, rendered by report_v250/tools/make_music_w5.py).
   Everything returns to the old code unless WORLD.cur===5. Profile v10 adds PROF.worlds.w5 + PROF.pst.w5 with a
   byte-identical v9 backup (bz_profile_v9_backup). */
var W5={img:null,imgLoading:0,want:0,spr:{},nspr:0,sprLoading:0,fx:[],mini:null,motes:null,leaves:null,glints:null};
var W5_META={"w5_mono_f":{"file":"assets/spr/w5_mono_f.webp","w":240,"h":260,"fx":0.55,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.6,"ey":0.35},"w5_explorador_f":{"file":"assets/spr/w5_explorador_f.webp","w":212,"h":320,"fx":0.377,"fy":0.992,"hx":0.9,"hy":0.55,"ex":0.55,"ey":0.25},"w5_jabali_f":{"file":"assets/spr/w5_jabali_f.webp","w":330,"h":340,"fx":0.545,"fy":0.992,"hx":0.95,"hy":0.7,"ex":0.7,"ey":0.35},"w5_rana_f":{"file":"assets/spr/w5_rana_f.webp","w":258,"h":300,"fx":0.411,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.55,"ey":0.25},"w5_seta_f":{"file":"assets/spr/w5_seta_f.webp","w":259,"h":300,"fx":0.485,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.5,"ey":0.5},"w5_jaguar_f":{"file":"assets/spr/w5_jaguar_f.webp","w":319,"h":300,"fx":0.466,"fy":0.992,"hx":0.95,"hy":0.6,"ex":0.7,"ey":0.3},"w5_gorila_f":{"file":"assets/spr/w5_gorila_f.webp","w":412,"h":446,"fx":0.513,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.6,"ey":0.2},"w5_reina_f":{"file":"assets/spr/w5_reina_f.webp","w":336,"h":446,"fx":0.499,"fy":0.992,"hx":0.85,"hy":0.5,"ex":0.55,"ey":0.2},"w5_caiman_f":{"file":"assets/spr/w5_caiman_f.webp","w":432,"h":446,"fx":0.427,"fy":0.992,"hx":0.9,"hy":0.5,"ex":0.75,"ey":0.22},"w5_emperador_f":{"file":"assets/spr/w5_emperador_f.webp","w":430,"h":446,"fx":0.407,"fy":0.992,"hx":0.9,"hy":0.5,"ex":0.55,"ey":0.2}};
function w5LoadSpr(){
  if(W5.sprLoading)return;W5.sprLoading=1;
  if(typeof w3LoadSpr==="function")w3LoadSpr(); /* Yoshi's sprites (story) */
  Object.keys(W5_META).forEach(function(k){var tries=0;function go(){var im=new Image();im.onload=function(){if(!W5.spr[k]){W5.spr[k]=im;W5.nspr++;
    if(typeof W3!=="undefined"&&!W3_META[k]){W3_META[k]=W5_META[k];W3.spr[k]=im;W3.nspr++;}}};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src=W5_META[k].file+"?v=25.4"+(tries?"&r="+tries:"");}go();});
}
function w5LoadImg(){
  w5LoadSpr();if(typeof pfLoad==="function")pfLoad();
  if(W5.img||W5.imgLoading)return;W5.imgLoading=1;
  var tries=0;function go(){try{var im=new Image();im.onload=function(){W5.img=im;W5.imgLoading=0;};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);else W5.imgLoading=0;};im.src="assets/env/jungle.webp?v=25.4"+(tries?"&r="+tries:"");}catch(e){W5.imgLoading=0;}}go();
}
function w5Ready(){return !!(W5.img&&W5.nspr>=Object.keys(W5_META).length&&typeof W5_DATA!=="undefined");}
/* ---------- save: profile v10 (Mundo 5), versioned with a backup ---------- */
PROF_DEF.v=10;
function profMigrate10(p){
  if(!p)return p;
  if((p.v|0)<10){
    try{var raw=typeof BZ_PROF_RAW!=="undefined"&&BZ_PROF_RAW?JSON.parse(BZ_PROF_RAW):null;if(!localStorage.getItem("bz_profile_v9_backup"))lsSet("bz_profile_v9_backup",raw&&(raw.v|0)===9?raw:JSON.parse(JSON.stringify(p)));}catch(e){}
    p.v=10;p._migratedFrom9=Date.now();
  }
  if(!p.worlds||typeof p.worlds!=="object")p.worlds={w1done:0};
  var w5=p.worlds.w5;if(!w5||typeof w5!=="object")w5=p.worlds.w5={runs:0,wins:0,best:0,heroWins:{},bosses:{},clues:0,yoshi:0};
  if(!w5.heroWins||typeof w5.heroWins!=="object")w5.heroWins={};if(!w5.bosses||typeof w5.bosses!=="object")w5.bosses={};
  if(typeof w5.clues!=="number")w5.clues=0;if(typeof w5.yoshi!=="number")w5.yoshi=0;
  if(p.pst&&typeof p.pst==="object"&&typeof w3PstWorld==="function"){var o=p.pst.w5,d=w3PstWorld(),f;if(!o||typeof o!=="object")o=p.pst.w5=d;for(f in d)if(o[f]==null||typeof o[f]!==typeof d[f])o[f]=d[f];}
  if(!p.unl||typeof p.unl!=="object")p.unl={};
  if(!p.cine||typeof p.cine!=="object")p.cine={};
  return p;
}
PROF=profMigrate10(PROF);profSave();
(function(){var _pl=profLoad;profLoad=function(){_pl();PROF=profMigrate10(PROF);return PROF;};})();
function w5Unlocked(){var w=PROF&&PROF.worlds,w4=w&&w.w4;return !!(w4&&((w4.wins|0)>0||(w4.yoshi|0)>0))||!!(PROF&&PROF._dev);}
if(w5Unlocked())setTimeout(w5LoadImg,4200);
function w5On(){return typeof WORLD!=="undefined"&&(WORLD.cur===5||W5.want)&&!(typeof HELL!=="undefined"&&HELL.active);}
/* ---------- map swap (same trick as Worlds 3/4: for one buildMap call W5_DATA plays the part of the island) ---------- */
(function(){
  var _bm=buildMap;
  buildMap=function(seed){
    if(typeof HELL!=="undefined"&&HELL.building)return _bm.apply(this,arguments);
    if(typeof ART!=="undefined"&&W5.img&&ART.arena===W5.img){ART.arena=(typeof WF!=="undefined"&&WF.w1Img)||W3.w1Img||WORLD.w1Img||ART.arena;}
    if(!(W5.want||WORLD.cur===5)||typeof W5_DATA==="undefined"||!W5.img)return _bm.apply(this,arguments);
    if(!WORLD.w1&&MAP_DATA!==W5_DATA&&MAP_DATA!==(typeof W3_DATA!=="undefined"&&W3_DATA)&&MAP_DATA!==(typeof W4_DATA!=="undefined"&&W4_DATA))WORLD.w1=(typeof HELL!=="undefined"&&HELL.island)||MAP_DATA;
    var sv=WORLD.w1,svI=WORLD.w1Img,sw3=W3.want,sw4=typeof W4!=="undefined"?W4.want:0;W3.want=0;if(typeof W4!=="undefined")W4.want=0;
    WORLD.w1=W5_DATA;WORLD.w1Img=W5.img;ART.arena=W5.img;
    try{var r=_bm.apply(this,arguments);}finally{WORLD.w1=sv;WORLD.w1Img=svI;W3.want=sw3;if(typeof W4!=="undefined")W4.want=sw4;}
    MAP_DATA=W5_DATA;ART.arena=W5.img;if(map){map.world=5;map.chunks={};map.dirty=1;}
    return r;
  };
  var _sg=startGame;
  startGame=function(){
    var go5=WORLD.sel===5&&w5Unlocked()&&w5Ready();
    if(!go5){W5.want=0;return _sg.apply(this,arguments);}
    W5.want=1;W5.fx=[];
    if(typeof EVENT_DEFS!=="undefined"&&EVENT_DEFS.tesoro)EVENT_DEFS.tesoro.banner="¡Tesoro en la jungla!";
    try{var r=_sg.apply(this,arguments);}finally{W5.want=0;}
    WORLD.cur=5;if(map)map.world=5;
    return r;
  };
  var _roi=ruinOccItems;ruinOccItems=function(list){if(WORLD.cur===5)return;return _roi.apply(this,arguments);};
  var _hop=hellOpenPortal;hellOpenPortal=function(){if(w5On()&&typeof _hellStartWave==="function")return _hellStartWave(9);return _hop.apply(this,arguments);};
  var _tr=terrR;terrR=function(ent,rad){var r=_tr.apply(this,arguments);if(WORLD.cur===5&&ent&&ent.type&&(!ent.isBoss||ent.w5b)&&game&&ent!==game.player&&r>12)return 12;return r;};
  /* World 5 is not the hell arena: the graphics layer gets its own world id (6) for grade, decals and dust */
  if(typeof g24W==="function"){var _gw=g24W;g24W=function(){if(typeof WORLD!=="undefined"&&WORLD.cur===5&&!(typeof HELL!=="undefined"&&HELL.active))return 6;return _gw.apply(this,arguments);};}
  if(typeof G24_GRADE!=="undefined")G24_GRADE[6]={top:"rgba(255,236,160,0.07)",bot:"rgba(6,48,24,0.16)",vig:0.26,beam:"rgba(255,244,190,0.085)",tint:"rgba(10,40,10,0.04)"};
  if(typeof G24_ASH!=="undefined")G24_ASH[6]=["#7cb342","#33691e","#a1887f"];
  if(typeof G24_DEC!=="undefined")G24_DEC[6]=["#3d5a1e","#5e1414","#2e4a14"];
  if(typeof TX!=="undefined"&&TX.acc)TX.acc[6]="#8bc34a";
})();
/* ---------- area names ---------- */
var W5_ZN={S:"Plaza del Sol",R:"Claro del Tótem Rojo",V:"Claro del Tótem Verde",A:"Claro del Tótem Azul",D:"Claro del Tótem Dorado"};
function w5Zone(x,y){var I=(typeof W5_DATA!=="undefined"&&W5_DATA.islands)||{},k;for(k in W5_ZN)if(I[k]&&w3InPoly(x,y,I[k]))return k;return null;}
(function(){
  var _za=zoneAt;
  zoneAt=function(x,y){
    if(WORLD.cur!==5||(typeof HELL!=="undefined"&&HELL.active))return _za.apply(this,arguments);
    var k=w5Zone(x,y);if(k)return {k:"path",name:W5_ZN[k]};
    var t=sampleType(x,y);if(t===1)return {k:"pond",name:"Río Esmeralda"};
    if(x>560)return {k:"path",name:"Orilla Este"};return {k:"path",name:"Selva de las Ruinas"};
  };
})();
/* ---------- progress: W5 runs tracked apart ---------- */
(function(){
  var _re=profRunEnd;
  profRunEnd=function(kind){
    var g=game,p=g&&g.player;
    if(WORLD.cur!==5||!p)return _re.apply(this,arguments);
    var win=kind==="victory"||kind==="hell",first=!g._pstRec,r;
    var st=PROF.stats,keep={wins:st.wins,bestRound:st.bestRound,hell:st.hell,hw:JSON.parse(JSON.stringify(st.heroWins||{}))},round=(g.wave|0)+1,tm=Math.max(0,(g.time||0)-(MENU.runT0||0));
    if(first)g._pstRec={w:5,hero:p.hero,kills:0,round:0,time:0,bosses:0,win:1,coins:0,xp:0,_ph:1};
    var counted=!MENU.runDone;
    r=_re.call(this,win?"victory":kind);
    st.wins=keep.wins;st.bestRound=keep.bestRound;st.hell=keep.hell;st.heroWins=keep.hw;
    if(counted){var w=PROF.worlds.w5;w.runs=(w.runs|0)+1;w.best=Math.max(w.best|0,win?10:round);if(win){w.wins=(w.wins|0)+1;w.heroWins[p.hero]=(w.heroWins[p.hero]|0)+1;}}
    if(g._pstRec._ph){var L=MENU.lastRun||{};g._pstRec={w:5,hero:p.hero,kills:g.kills|0,round:win?10:round,time:tm,bosses:g._bossK|0,win:win?1:0,coins:L.coins|0,xp:L.xp|0};try{w3PstAdd(g._pstRec);}catch(e){}}
    profSave();return r;
  };
})();
/* ---------- the six jungle creatures ---------- */
var W5Z={
  map:{normal:"w5_explorador",fast:"w5_mono",tank:"w5_jabali",spitter:"w5_rana",exploder:"w5_seta",jumper:"w5_jaguar",mini:"w5_mono",crawler:"w5_mono",armored:"w5_jabali",screamer:"w5_explorador",splitter:"w5_seta"},
  names:{normal:"Explorador perdido",fast:"Mono podrido",tank:"Jabalí de musgo",spitter:"Rana venenosa",exploder:"Seta de esporas",jumper:"Jaguar sombrío"},
  banner:{fast:1,tank:1,spitter:1,exploder:1,jumper:1},
  H:{w5_explorador:1.0,w5_mono:0.82,w5_jabali:1.22,w5_rana:0.98,w5_seta:0.95,w5_jaguar:1.02},
  unlocks:[["fast"],["spitter"],[],["exploder"],["tank"],[],["jumper"],[],[],["boss"]],
  fx:0
};
function w5zDress(z){
  if(!w5On()||!z||!z.look||z.look.kind!=="zombie"||!w5Ready())return 0;
  var k=W5Z.map[z.type];if(!k)return 0;
  z.look.w5=k;z.w5=k;z.look.tint=null;z.look.w3=null;z.w3=null;z.look.w4=null;z.w4=null;
  if(k==="w5_mono"){z.lpCd=rand(1.4,2.6);z.lpW=0;z.lpT=0;}
  else if(k==="w5_jabali"){z.hp=Math.round(z.hp*1.1);z.maxHp=z.hp;z.chCd=rand(2.5,4);z.chW=0;z.chT=0;}
  else if(k==="w5_rana"){z.spitCd=1e9;z.gCd=rand(1.8,2.8);z.keep=120;}
  else if(k==="w5_jaguar"){z.leapCd=1e9;z.pwCd=rand(1.6,2.8);z.pwW=0;z.pwT=0;}
  return 1;
}
(function(){
  var _sz=spawnZombie;spawnZombie=function(){var z=_sz.apply(this,arguments);w5zDress(z);return z;};
  var _ae=artEntry;
  artEntry=function(look,dir,pose){
    if(look&&look.w5&&ART.ready){var nm=look.w5+"_f",img=W5.spr[nm],meta=W5_META[nm];
      if(img&&img.width){var fl=(dir<=1||dir===7)?1:(dir>=3&&dir<=5)?-1:1;return{img:img,meta:meta,flip:fl<0,key:look.w5,name:nm};}}
    return _ae.apply(this,arguments);
  };
  var _pw=poolForWave;
  poolForWave=function(idx){
    if(!w5On()||!w5Ready())return _pw.apply(this,arguments);
    var pool=["normal"],w,i,u;for(w=0;w<=idx&&w<W5Z.unlocks.length;w++){u=W5Z.unlocks[w];for(i=0;i<u.length;i++)if(u[i]!=="boss"&&pool.indexOf(u[i])<0)pool.push(u[i]);}
    return pool;
  };
  var _sw=startWave;
  startWave=function(idx){
    if(!w5On()||!w5Ready())return _sw.apply(this,arguments);
    var keep=WAVE_UNLOCKS;WAVE_UNLOCKS=W5Z.unlocks;
    try{return _sw.apply(this,arguments);}finally{WAVE_UNLOCKS=keep;}
  };
  var _an=announceNewZombie;
  announceNewZombie=function(type,elite){
    if(!w5On()||elite||!W5Z.names[type])return _an.apply(this,arguments);
    if(!game)return;if(!game.seenTypes)game.seenTypes={};if(game.seenTypes[type])return;game.seenTypes[type]=1;
    if(!W5Z.banner[type])return;game.banner="NUEVA CRIATURA: "+W5Z.names[type].toUpperCase();game.bannerT=2.8;
  };
  var _zw=zLegWarm;zLegWarm=function(){if(WORLD.cur===5)return;return _zw.apply(this,arguments);};
  var _ath=artTargetH;artTargetH=function(look,sc){if(look&&look.w5)return 31*sc*(CFG.CHAR||1)*(W5Z.H[look.w5]||1)*(look.elite?1.08:1);return _ath.apply(this,arguments);};
  var _tsm=terrainSpeedMul;terrainSpeedMul=function(x,y){var m=_tsm.apply(this,arguments),p=game&&game.player;if(p&&WORLD.cur===5&&x===p.x&&y===p.y&&p.w5slow>(game.time||0))m*=0.55;return m;};
})();
/* ---------- shared fx: telegraphed impacts (boulders, geysers), rings, poison pools, roots ---------- */
function w5Strike(x,y,r,delay,dmg,o){o=o||{};var f={k:"strike",x:x,y:y,r:r||24,t:0,max:delay||1.0,dmg:dmg||10,kind:o.kind||"rock",boss:o.boss?1:0,hz:o.hz?1:0,snd:o.snd==null?1:o.snd};W5.fx.push(f);return f;}
function w5Ring(x,y,vr,maxR,dmg,col,push){W5.fx.push({k:"ring",x:x,y:y,r:8,vr:vr,maxR:maxR,dmg:dmg,col:col||"#c5e1a5",t:0,push:push||0});}
function w5Pool(x,y,r,life,col){W5.fx.push({k:"pool",x:x,y:y,r:r,t:0,max:life,tick:0,col:col||"#9ccc65"});var n=0,i;for(i=0;i<W5.fx.length;i++)if(W5.fx[i].k==="pool")n++;if(n>7){for(i=0;i<W5.fx.length;i++)if(W5.fx[i].k==="pool"){W5.fx.splice(i,1);break;}}}
function w5Tele(x,y,r,max,col){W5.fx.push({k:"tele",x:x,y:y,r:r,t:0,max:max,col:col||"#ff7043"});}
function w5FxTick(dt){
  var p=game.player,i,o,j,z,t=game.time||0;if(!p)return;
  for(i=W5.fx.length-1;i>=0;i--){o=W5.fx[i];o.t+=dt;
    if(o.k==="strike"){
      if(!o.done&&o.t>=o.max){o.done=1;o.t2=0;
        if(!p.dead&&dist(p.x,p.y,o.x,o.y)<o.r+p.r*0.5&&!o.safe){hurtPlayer(p,o.dmg);floatText(p.x,p.y-26,o.kind==="geyser"?"¡SPLASH!":o.kind==="root"?"¡ATRAPADO!":"¡PUM!",o.kind==="geyser"?"#80deea":o.kind==="root"?"#c5e1a5":"#ffcc80");if(o.kind==="geyser"){p.w5slow=t+0.8;}else if(o.kind==="root"){p.w5slow=t+1.3;}}
        if(o.hz)for(j=0;j<game.zombies.length;j++){z=game.zombies[j];if(z.dead||z.dying||z.isBoss)continue;if(dist(z.x,z.y,o.x,o.y)<o.r+z.r*0.5)hurtZombie(z,Math.round(60+(game.wave|0)*14),o.x,1);}
        if(o.snd&&onScreen(o.x,o.y,60))w5Sfx(o.kind==="geyser"?"w5_geyser":o.kind==="root"?"w5_snap":"w5_thud",o.boss?0.6:0.45);shake(o.boss?4:2.5);
        if((game.particles||[]).length<150)for(j=0;j<7;j++)addParticle(o.x,o.y,o.kind==="geyser"?(j%2?"#e0f7fa":"#4dd0e1"):o.kind==="root"?(j%2?"#33691e":"#9ccc65"):(j%2?"#8d6e63":"#bcaaa4"),0.5,rand(-120,120),rand(-160,-30),rand(3,6),3);}
      if(o.done){o.t2+=dt;if(o.t2>0.4)W5.fx.splice(i,1);}}
    else if(o.k==="ring"){var pr=o.r;o.r+=o.vr*dt;var dp=dist(p.x,p.y,o.x,o.y);
      if(!o.hit&&o.dmg>0&&dp>pr-p.r-6&&dp<o.r+p.r){o.hit=1;hurtPlayer(p,o.dmg);if(o.push&&dp>1){var pa=Math.atan2(p.y-o.y,p.x-o.x);moveWithSlide(p,Math.cos(pa)*o.push,Math.sin(pa)*o.push);}}
      if(o.r>=o.maxR)W5.fx.splice(i,1);}
    else if(o.k==="pool"){o.tick-=dt;
      if(!p.dead&&dist(p.x,p.y,o.x,o.y)<o.r){p.w5slow=t+0.35;if(o.tick<=0){o.tick=0.6;var inv=p.invuln;p.invuln=0;hurtPlayer(p,Math.max(2,Math.round(2+(game.wave|0)*0.3)));p.invuln=Math.max(p.invuln||0,inv||0);}}
      if(o.t>=o.max)W5.fx.splice(i,1);}
    else if(o.t>=(o.max||0.6))W5.fx.splice(i,1);
  }
}
/* ---------- enemy behaviours ---------- */
(function(){
  var _uz=updateZombies;
  updateZombies=function(dt){
    if(!w5On())return _uz.apply(this,arguments);
    var zs=game.zombies,p=game.player,i,z,d,a,parts=(game.particles||[]).length;
    for(i=0;i<zs.length;i++){z=zs[i];if(z.dead||z.dying||!z.w5||!p||z.spawnT>0)continue;
      d=dist(z.x,z.y,p.x,p.y);if(z._sp0==null)z._sp0=z.speed;
      if(z.w5==="w5_mono"){
        /* monkey: crouches, then a quick hop at the hero */
        if(z.lpT>0){z.lpT-=dt;var u=1-z.lpT/0.4;moveWithSlide(z,Math.cos(z.lpA)*330*CFG.SPD*dt,Math.sin(z.lpA)*330*CFG.SPD*dt);z.lift=Math.sin(u*Math.PI)*16;
          if(!z.lpBit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+4){z.lpBit=1;hurtPlayer(p,Math.max(3,Math.round(z.damage*0.9)));}
          if(z.lpT<=0){z.lift=0;z.speed=z._sp0;}}
        else if(z.lpW>0){z.lpW-=dt;z.speed=0.0001;if(z.lpW<=0){z.lpT=0.4;z.lpBit=0;z.lpA=Math.atan2(p.y-z.y,p.x-z.x);if(Math.random()<0.5)w5Sfx("w5d_mono",0.25,1.3);}}
        else{z.lpCd-=dt;if(z.lpCd<=0&&d<130&&d>40&&!(z.stun>0)){z.lpW=0.3;z.lpCd=rand(2.2,3.4);}}
      }else if(z.w5==="w5_jabali"){
        /* boar: paws the ground (telegraph line), then charges in a straight line */
        if(z.chT>0){z.chT-=dt;var ox=z.x,oy=z.y;moveWithSlide(z,Math.cos(z.chA)*400*CFG.SPD*dt,Math.sin(z.chA)*400*CFG.SPD*dt);
          if(!z.chBit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+5){z.chBit=1;hurtPlayer(p,Math.round(z.damage*1.3));var pa2=z.chA;moveWithSlide(p,Math.cos(pa2)*30,Math.sin(pa2)*30);shake(3);}
          if(parts<150&&Math.random()<0.5)addParticle(z.x,z.y,"#a1887f",0.4,rand(-20,20),rand(-30,-5),rand(3,5),3);
          if(z.chT<=0||dist(ox,oy,z.x,z.y)<0.5){z.chT=0;z.speed=z._sp0;}}
        else if(z.chW>0){z.chW-=dt;z.speed=0.0001;if(z.chW<=0){z.chT=0.55;z.chBit=0;w5Sfx("w5d_jabali",0.35,1.2);}}
        else{z.chCd-=dt;if(z.chCd<=0&&d<200&&d>60){z.chW=0.55;z.chCd=rand(3.4,4.8);z.chA=Math.atan2(p.y-z.y,p.x-z.x);W5.fx.push({k:"line",x:z.x,y:z.y,a:z.chA,len:200,w:12,t:0,max:0.55,col:"#ffab91"});}}
      }else if(z.w5==="w5_rana"){
        /* poison frog: keeps its distance and lobs venom globs that leave a toxic puddle */
        z.spitCd=1e9;
        if(d<z.keep-20){a=Math.atan2(z.y-p.y,z.x-p.x);moveWithSlide(z,Math.cos(a)*z._sp0*0.8*dt,Math.sin(a)*z._sp0*0.8*dt);z.speed=0.0001;}else z.speed=d>z.keep+30?z._sp0:0.0001;
        z.gCd-=dt;if(z.gCd<=0&&d<280){z.gCd=rand(2.4,3.4);z.cast=0.35;w5Glob(z.x,z.y-10,p.x+p.vx*0.3,p.y+p.vy*0.3,Math.max(5,Math.round(z.damage*0.8)));w5Sfx("w5_spit",0.35);}
        if(z.cast>0)z.cast-=dt;
      }else if(z.w5==="w5_jaguar"){
        z.leapCd=1e9;
        if(z.pwT>0){z.pwT-=dt;var ox2=z.x,oy2=z.y;moveWithSlide(z,Math.cos(z.pwA)*470*CFG.SPD*dt,Math.sin(z.pwA)*470*CFG.SPD*dt);z.lift=Math.sin((1-z.pwT/0.36)*Math.PI)*12;
          if(!z.pwBit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+5){z.pwBit=1;hurtPlayer(p,Math.round(z.damage*1.3));}
          if(z.pwT<=0||dist(ox2,oy2,z.x,z.y)<0.5){z.pwT=0;z.lift=0;}}
        else if(z.pwW>0){z.pwW-=dt;z.speed=0.0001;if(z.pwW<=0){z.pwT=0.36;z.pwBit=0;z.pwA=Math.atan2(p.y-z.y,p.x-z.x);z.speed=z._sp0;w5Sfx("w5d_jaguar",0.3,1.25);}}
        else{z.pwCd-=dt;if(z.pwCd<=0&&d<190&&d>60){z.pwW=0.36;z.pwCd=rand(2.4,3.6);}}
      }
    }
    for(i=0;i<zs.length;i++){z=zs[i];if(z.w5==="w5_jabali"&&z.chT>0&&!z.dead)z.attackCd=Math.max(z.attackCd||0,0.1);}
    return _uz.apply(this,arguments);
  };
  var _hz=hurtZombie;
  hurtZombie=function(z,dmg){
    if(!w5On()||!z||!z.w5)return _hz.apply(this,arguments);
    W5Z.fx=1;try{return _hz.apply(this,arguments);}finally{W5Z.fx=0;}
  };
  var _kz=killZombie;
  killZombie=function(z){
    if(!w5On()||!z||!z.w5)return _kz.apply(this,arguments);
    if(z.dying||z.dead)return;
    W5Z.fx=1;try{var r=_kz.apply(this,arguments);}finally{W5Z.fx=0;}
    if(z.w5==="w5_seta"){w5Pool(z.x,z.y,40,3.6,"#ce93d8");w5Sfx("w5d_seta",0.5);for(var q=0;q<10&&(game.particles||[]).length<150;q++)addParticle(z.x+rand(-10,10),z.y-rand(4,30),q%2?"#e1bee7":"#ffb74d",0.9,rand(-90,90),rand(-120,-20),rand(3,6),3);}
    var n=(game.particles||[]).length<110?5:2,c=z.w5==="w5_jabali"?"#8d6e63":z.w5==="w5_rana"?"#4fc3f7":z.w5==="w5_jaguar"?"#ffca28":"#9ccc65";
    for(var k=0;k<n;k++)addParticle(z.x+rand(-8,8),z.y-rand(4,26),c,0.7,rand(-60,60),rand(-90,-20),rand(4,8),3);
    for(k=0;k<2;k++){var lf=addParticle(z.x+rand(-6,6),z.y-rand(10,26),k%2?"#66bb6a":"#aed581",1.2,rand(-40,40),rand(-50,-10),rand(3,5),3);if(lf)lf.lift=10;}
    return r;
  };
  /* jungle blood: dark green sap and leaves */
  var JG={"#8bc34a":"#9ccc65","#a5d6a7":"#c5e1a5","#7a1f1a":"#558b2f","#8b0000":"#33691e"};
  var _ap=addParticle;addParticle=function(x,y,color){if(W5Z.fx&&JG[color])arguments[2]=JG[color];return _ap.apply(this,arguments);};
})();
/* venom globs (ranas, Reina, Caimán) + thorns (Reina) + obsidian shards (Emperador) + rocks (Gorila) */
function w5Glob(x,y,tx,ty,dmg){var a=Math.atan2(ty-y,tx-x),d=Math.min(260,dist(x,y,tx,ty)),T=Math.max(0.45,d/240);game.projectiles.push({x:x,y:y,vx:Math.cos(a)*d/T,vy:Math.sin(a)*d/T,life:T,T:T,r:6,dmg:dmg,col:"#9ccc65",w5p:"glob",lift:18,a:a});}
function w5Thorn(x,y,a,spd,dmg,kind){game.projectiles.push({x:x,y:y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,life:2.2,r:kind==="shard"?7:6,dmg:dmg,col:"#fff",w5p:kind||"thorn",lift:18,a:a});}
(function(){
  var _up=updateProjectiles;
  updateProjectiles=function(dt){
    if(!w5On()||!game.projectiles)return _up.apply(this,arguments);
    var i,q,p=game.player,a=game.projectiles;
    for(i=a.length-1;i>=0;i--){q=a[i];
      if(q.acid&&!q.w5p){a.splice(i,1);continue;}
      if(!q.w5p)continue;
      q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
      if(q.w5p==="glob"){var u=1-q.life/q.T;q.lift=18+Math.sin(u*Math.PI)*40;
        if(q.life<=0){w5Pool(q.x,q.y,26,2.6,"#9ccc65");if(p&&!p.dead&&dist(q.x,q.y,p.x,p.y)<p.r+18)hurtPlayer(p,q.dmg||6);w5Sfx("w5_splat",0.3);a.splice(i,1);}continue;}
      var hitP=p&&!p.dead&&dist(q.x,q.y,p.x,p.y)<p.r+q.r;
      if(q.life<=0||hitP||circleHitSolid(q.x,q.y,q.r||5,"proj")){
        if(hitP)hurtPlayer(p,q.dmg||8);
        if((game.particles||[]).length<150)for(var k=0;k<3;k++)addParticle(q.x,q.y,q.w5p==="shard"?"#b39ddb":"#aed581",0.3,rand(-60,60),rand(-60,10),rand(2,4),3);
        a.splice(i,1);
      }
    }
    return _up.apply(this,arguments);
  };
  var _pd=plDrawEnemyProj;
  plDrawEnemyProj=function(q){
    if(!q||!q.w5p)return _pd.apply(this,arguments);
    var s=toScreen(q.x,q.y),sc=layout.scale,lift=(q.lift||16)*sc;
    if(typeof softShadowSpr==="function"){ctx.globalAlpha=0.25;ctx.drawImage(softShadowSpr(),s.x-5*sc,s.y-2*sc,10*sc,4*sc);ctx.globalAlpha=1;}
    ctx.save();ctx.translate(s.x,s.y-lift);
    if(q.w5p==="glob"){ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr("#c6ff00"),-10*sc,-10*sc,20*sc,20*sc);ctx.globalCompositeOperation="source-over";ctx.drawImage(w5GlobSpr(),-7*sc,-7*sc,14*sc,14*sc);}
    else{ctx.rotate(Math.atan2(q.vy*CFG.YSCALE,q.vx));if(q.w5p==="shard"){ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr("#b388ff"),-12*sc,-12*sc,24*sc,24*sc);ctx.globalCompositeOperation="source-over";ctx.drawImage(w5ShardSpr(),-10*sc,-4*sc,20*sc,8*sc);}
      else ctx.drawImage(w5ThornSpr(),-10*sc,-4*sc,20*sc,8*sc);}
    ctx.restore();
  };
})();
var _w5Spr={};
function w5Stamp(k,w,h,fn){if(_w5Spr[k])return _w5Spr[k];var c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);_w5Spr[k]=c;return c;}
function w5ThornSpr(){return w5Stamp("th",40,16,function(g){var gr=g.createLinearGradient(0,0,40,0);gr.addColorStop(0,"#33691e");gr.addColorStop(1,"#c5e1a5");g.fillStyle=gr;g.beginPath();g.moveTo(0,6);g.lineTo(28,4);g.lineTo(40,8);g.lineTo(28,12);g.lineTo(0,10);g.closePath();g.fill();g.fillStyle="#1b5e20";g.beginPath();g.moveTo(10,6);g.lineTo(14,1);g.lineTo(16,6);g.fill();g.beginPath();g.moveTo(18,10);g.lineTo(22,15);g.lineTo(24,10);g.fill();});}
function w5ShardSpr(){return w5Stamp("sh",36,16,function(g){var gr=g.createLinearGradient(0,0,36,0);gr.addColorStop(0,"rgba(80,40,120,0.3)");gr.addColorStop(1,"#1a1027");g.fillStyle=gr;g.beginPath();g.moveTo(0,8);g.lineTo(24,1);g.lineTo(36,8);g.lineTo(24,15);g.closePath();g.fill();g.strokeStyle="#b388ff";g.lineWidth=1.2;g.stroke();});}
function w5GlobSpr(){return w5Stamp("gl",32,32,function(g){var gr=g.createRadialGradient(12,11,2,16,16,15);gr.addColorStop(0,"#f4ff81");gr.addColorStop(0.5,"#9ccc65");gr.addColorStop(1,"#33691e");g.fillStyle=gr;g.beginPath();g.arc(16,16,14,0,7);g.fill();g.fillStyle="rgba(255,255,255,0.7)";g.beginPath();g.arc(11,10,4,0,7);g.fill();});}
function w5PoolSpr(col){return w5Stamp("po"+col,128,128,function(g){var gr=g.createRadialGradient(64,64,6,64,64,62);gr.addColorStop(0,col);gr.addColorStop(0.6,col);gr.addColorStop(1,"rgba(0,0,0,0)");g.globalAlpha=0.75;g.fillStyle=gr;g.beginPath();g.arc(64,64,62,0,7);g.fill();g.globalAlpha=0.5;g.fillStyle="#fff";for(var i=0;i<7;i++){g.beginPath();g.arc(30+((i*37)%70),34+((i*53)%60),3+(i%3),0,7);g.fill();}});}
function w5RockSpr(){return w5Stamp("rk",40,34,function(g){var gr=g.createRadialGradient(15,12,3,20,17,19);gr.addColorStop(0,"#bcaaa4");gr.addColorStop(0.7,"#6d4c41");gr.addColorStop(1,"#3e2723");g.fillStyle=gr;g.beginPath();g.moveTo(4,20);g.lineTo(10,5);g.lineTo(26,2);g.lineTo(37,14);g.lineTo(32,30);g.lineTo(12,32);g.closePath();g.fill();g.fillStyle="#7cb342";g.beginPath();g.ellipse(18,7,8,3,0.2,0,7);g.fill();});}
function w5MoteSpr(){return w5Stamp("mo",16,16,function(g){var gr=g.createRadialGradient(8,8,0,8,8,8);gr.addColorStop(0,"rgba(255,255,220,1)");gr.addColorStop(0.4,"rgba(220,255,120,0.8)");gr.addColorStop(1,"rgba(180,255,80,0)");g.fillStyle=gr;g.fillRect(0,0,16,16);});}
function w5LeafSpr(i){return w5Stamp("lf"+i,24,14,function(g){g.fillStyle=["#66bb6a","#9ccc65","#43a047","#c0ca33"][i%4];g.beginPath();g.moveTo(1,7);g.quadraticCurveTo(12,-2,23,7);g.quadraticCurveTo(12,16,1,7);g.fill();g.strokeStyle="rgba(20,60,20,0.6)";g.lineWidth=1;g.beginPath();g.moveTo(2,7);g.lineTo(22,7);g.stroke();});}
/* ---------- custom-drawn creatures: one painting each, gait bob / squash / tilt ---------- */
function w5DrawZ(z){
  var key=z.w5+"_f",im=W5.spr[key],M=W5_META[key];if(!im||!M)return 0;
  var sc=layout.scale,t=game.time||0,s=toScreen(z.x,z.y),base=31*sc*(CFG.CHAR||1)*(W5Z.H[z.w5]||1)*(z.elite?1.08:1);
  var a=z.dying?clamp(z.deathT*2,0,1):1,sp=z.spawnT>0?clamp(1-z.spawnT/0.65,0,1):1,face=Math.cos(z.aimAng||0)<0?-1:1,lift=(z.lift||0),sx=1,sy=1,rot=0,an=z.anim||0,mv=Math.min(1,Math.hypot(z.vx||0,z.vy||0)/20+0.4);
  if(z.w5==="w5_explorador"){var g1=Math.sin(an*1.5);rot=g1*0.07*mv;sy=1+0.03*Math.abs(g1);lift+=Math.abs(g1)*1.5*mv;}
  else if(z.w5==="w5_mono"){var g2=Math.sin(an*2.4);lift+=Math.abs(g2)*4*mv;rot=g2*0.1;sx=1+0.05*g2;if(z.lpW>0){sy=0.82;sx=1.12;}}
  else if(z.w5==="w5_jabali"){var g3=Math.sin(an*1.8);sy=1+0.03*g3;rot=g3*0.035;lift+=Math.abs(g3)*1.2;if(z.chW>0){rot=-0.08+Math.sin(t*30)*0.03;sy=0.92;}else if(z.chT>0){rot=0.1;}}
  else if(z.w5==="w5_rana"){var g4=Math.sin(an*1.2);sy=1+0.05*g4;sx=1-0.03*g4;if(z.cast>0){sx=1.12;sy=0.9;}}
  else if(z.w5==="w5_seta"){var pu=Math.sin(t*5+z.x);sx=1+0.06*pu;sy=1-0.05*pu;lift+=Math.abs(Math.sin(an*1.6))*2;
    if(game.player){var dd=dist(z.x,z.y,game.player.x,game.player.y);if(dd<110){var k=1-dd/110;sx=sy=1+0.1*k*Math.abs(Math.sin(t*(10+16*k)));}}}
  else if(z.w5==="w5_jaguar"){var g6=Math.sin(an*2);rot=g6*0.05;lift+=Math.abs(g6)*2*mv;if(z.pwW>0){sy=0.85;sx=1.1;rot=-0.1;}else if(z.pwT>0){rot=0.16;}}
  var h=base*sp,w=h*M.w/M.h;
  if(z.dying){sy*=1-0.3*(1-a);rot+=(1-a)*0.5;}
  if(typeof softShadowSpr==="function"&&a>0.05){var rw=z.r*1.25*sc,k2=1/(1+lift/40);ctx.globalAlpha=0.4*a*k2;ctx.drawImage(softShadowSpr(),s.x-rw*k2,s.y-rw*0.34*k2,rw*2*k2,rw*0.68*k2);}
  if(z.elite||(z.w5==="w5_rana"&&z.cast>0)){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.24*a;var gs=h*0.55;ctx.drawImage(glowSpr(z.elite?"#ffeb3b":"#c6ff00"),s.x-gs,s.y-h*0.62-lift*sc,gs*2,gs*1.3);ctx.globalCompositeOperation="source-over";}
  if(sp<1){ctx.globalAlpha=(1-sp)*0.8;for(var lfi=0;lfi<4;lfi++){var la=lfi*1.57+t*3;ctx.drawImage(w5LeafSpr(lfi),s.x+Math.cos(la)*h*0.35-6*sc,s.y-h*0.2+Math.sin(la)*h*0.15,12*sc,7*sc);}}
  ctx.globalAlpha=a*(sp<1?sp:1);
  ctx.save();ctx.translate(s.x,s.y-lift*sc);if(rot)ctx.rotate(rot*face);if(face<0)ctx.scale(-1,1);ctx.scale(sx,sy);
  ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);
  if(z.hitFlash>0&&!z.dying){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*0.55;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);}
  ctx.restore();ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  return 1;
}
(function(){
  var _dz=drawZ;
  drawZ=function(z){if(z&&z.w5&&w5On()&&w5DrawZ(z))return;return _dz.apply(this,arguments);};
})();
function w5DrawGround(){
  var sc=layout.scale,ys=CFG.YSCALE,t=game.time||0,i,s,o;
  for(i=0;i<W5.fx.length;i++){o=W5.fx[i];
    if(o.k==="pool"){if(!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var fa=clamp(Math.min(o.t/0.3,(o.max-o.t)/0.6),0,1),R=o.r*sc*(1+0.05*Math.sin(t*3+i));
      ctx.globalAlpha=0.8*fa;ctx.drawImage(w5PoolSpr(o.col),s.x-R,s.y-R*ys,R*2,R*2*ys);
      if((i+((t*4)|0))%3===0&&Math.random()<0.3&&(game.particles||[]).length<140)addParticle(o.x+rand(-o.r*0.6,o.r*0.6),o.y+rand(-o.r*0.3,o.r*0.3),o.col,0.6,0,rand(-40,-15),rand(2,4),3);}
    else if(o.k==="strike"&&!o.done){if(!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var u=clamp(o.t/o.max,0,1),Rr=o.r*sc,col=o.kind==="geyser"?"77,208,225":o.kind==="root"?"124,179,66":"255,112,67";
      ctx.save();ctx.globalAlpha=0.25+0.35*u;ctx.fillStyle="rgba("+col+","+(0.25+0.3*Math.sin(t*(10+24*u))*0.5+0.15)+")";ctx.beginPath();ctx.ellipse(s.x,s.y,Rr*u,Rr*u*ys,0,0,7);ctx.fill();
      ctx.globalAlpha=0.9;ctx.strokeStyle="rgb("+col+")";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,Rr,Rr*ys,0,0,7);ctx.stroke();ctx.restore();
      if(o.kind==="rock"){var fall=(1-u)*SH*0.6;ctx.drawImage(w5RockSpr(),s.x-12*sc,s.y-fall-24*sc,24*sc,20*sc);}}
    else if(o.k==="tele"){if(!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var u2=clamp(o.t/o.max,0,1);ctx.save();ctx.globalAlpha=0.3+0.5*u2;ctx.strokeStyle=o.col;ctx.lineWidth=2*sc;ctx.setLineDash([5*sc,4*sc]);ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc,o.r*sc*ys,0,0,7);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=0.15+0.25*u2;ctx.fillStyle=o.col;ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc*u2,o.r*sc*u2*ys,0,0,7);ctx.fill();ctx.restore();}
    else if(o.k==="line"){s=toScreen(o.x,o.y);var ul=clamp(o.t/o.max,0,1),ex=s.x+Math.cos(o.a)*o.len*sc,ey=s.y+Math.sin(o.a)*o.len*sc*ys;ctx.save();ctx.globalAlpha=0.25+0.45*ul;ctx.strokeStyle=o.col;ctx.lineWidth=o.w*2*sc*(0.4+0.6*ul);ctx.lineCap="round";ctx.setLineDash([8*sc,6*sc]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.setLineDash([]);ctx.restore();}
  }
  ctx.globalAlpha=1;
  var p=game.player;if(p&&p.w5slow>t&&!p.dead){s=toScreen(p.x,p.y);ctx.globalAlpha=0.4;ctx.drawImage(w5PoolSpr("#9ccc65"),s.x-14*sc,s.y-6*sc,28*sc,12*sc);ctx.globalAlpha=1;}
}
function w5DrawOver(){
  var sc=layout.scale,ys=CFG.YSCALE,i,o,s;
  for(i=0;i<W5.fx.length;i++){o=W5.fx[i];
    if(o.k==="strike"&&o.done){if(!onScreen(o.x,o.y,120))continue;s=toScreen(o.x,o.y);var u=1-o.t2/0.4;ctx.save();ctx.globalAlpha=u;
      if(o.kind==="geyser"){var gh=(40+50*Math.sin(Math.min(1,o.t2/0.2)*1.57))*sc;var gg=ctx.createLinearGradient(0,s.y-gh,0,s.y);gg.addColorStop(0,"rgba(224,247,250,0)");gg.addColorStop(0.3,"rgba(178,235,242,0.85)");gg.addColorStop(1,"rgba(77,208,225,0.9)");ctx.fillStyle=gg;ctx.beginPath();ctx.ellipse(s.x,s.y-gh/2,o.r*0.5*sc,gh/2,0,0,7);ctx.fill();}
      else if(o.kind==="root"){var rh=(10+26*Math.sin(Math.min(1,o.t2/0.12)*1.57))*sc;ctx.fillStyle="#33691e";ctx.strokeStyle="#9ccc65";ctx.lineWidth=1.5*sc;for(var rk=0;rk<6;rk++){var ra=rk/6*6.283,rx=s.x+Math.cos(ra)*o.r*0.55*sc,ryy=s.y+Math.sin(ra)*o.r*0.55*sc*ys,hh=rh*(0.7+0.3*((rk*7)%3)/2);ctx.beginPath();ctx.moveTo(rx-3*sc,ryy);ctx.quadraticCurveTo(rx+4*sc*Math.cos(ra),ryy-hh*0.6,rx+2*sc*Math.cos(ra),ryy-hh);ctx.lineTo(rx+3*sc,ryy);ctx.closePath();ctx.fill();ctx.stroke();}}
      else{ctx.strokeStyle="#d7ccc8";ctx.lineWidth=(3+5*u)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc*(1.3-0.3*u),o.r*sc*(1.3-0.3*u)*ys,0,0,7);ctx.stroke();ctx.drawImage(w5RockSpr(),s.x-12*sc,s.y-18*sc,24*sc,20*sc);}
      ctx.restore();}
    else if(o.k==="ring"){if(!onScreen(o.x,o.y,o.maxR+40))continue;s=toScreen(o.x,o.y);var ua=1-o.r/o.maxR;ctx.save();ctx.globalAlpha=0.85*ua+0.1;ctx.strokeStyle=o.col;ctx.lineWidth=(4+5*ua)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc,o.r*sc*ys,0,0,7);ctx.stroke();ctx.strokeStyle="rgba(255,255,255,0.6)";ctx.lineWidth=1.5*sc;ctx.stroke();ctx.restore();}
  }
}
/* ---------- ambient: fireflies, drifting leaves (parallax), river glints ---------- */
function w5AmbInit(){var a=[],i;for(i=0;i<34;i++)a.push({x:Math.random(),y:Math.random(),s:0.5+Math.random()*1.1,ph:Math.random()*6.283,d:i%3});W5.motes=a;
  W5.leaves=[];for(i=0;i<9;i++)W5.leaves.push({x:Math.random(),y:Math.random(),s:0.6+Math.random()*0.8,r:Math.random()*6,v:i%4});
  W5.glints=[];if(typeof W5_DATA!=="undefined"&&typeof sampleType==="function"){var tries=0;while(W5.glints.length<70&&tries<4000){tries++;var x=60+Math.random()*990,y=50+Math.random()*520;if(sampleType(x,y)===1)W5.glints.push({x:x,y:y,ph:Math.random()*6.283,sp:0.6+Math.random()});}}
  return a;}
function w5DrawRiver(){
  if(!W5.glints||MAP_DATA!==W5_DATA)return;var t=game.time||0,sc=layout.scale,i,n=0;if(typeof GFX!=="undefined"&&GFX.q===0)return;
  ctx.save();ctx.globalCompositeOperation="lighter";var gs=w5MoteSpr();
  for(i=0;i<W5.glints.length&&n<40;i++){var q=W5.glints[i];if(!onScreen(q.x,q.y,10))continue;var a=Math.sin(t*q.sp*2.2+q.ph);a=a>0?a*a*a:0;if(a<0.05)continue;n++;var s=toScreen(q.x,q.y),z=(3+4*a)*sc;ctx.globalAlpha=0.55*a;ctx.drawImage(gs,s.x-z,s.y-z*0.6,z*2,z*1.2);}
  ctx.restore();
}
function w5DrawAmbient(dt){
  if(!game||!game.player)return;
  var A=W5.motes||w5AmbInit(),sc=layout.scale,busy=game.zombies&&game.zombies.length>26,n=busy?18:A.length,i,o,spr=w5MoteSpr();
  if(typeof GFX!=="undefined"&&GFX.q===0)n=Math.min(n,14);
  var cx=(game.camX||0)*sc,cy=(game.camY||0)*sc;
  ctx.save();ctx.globalCompositeOperation="lighter";
  for(i=0;i<n;i++){o=A[i];var par=0.12+o.d*0.08;
    o.y-=dt*0.01*o.s;o.x+=dt*0.008*Math.sin(o.ph*0.3);o.ph+=dt*(1.2+o.s);if(o.y<-0.05)o.y+=1.1;if(o.x>1.05)o.x-=1.1;if(o.x<-0.05)o.x+=1.1;
    var lx=((o.x*SW-cx*par)%SW+SW)%SW+Math.sin(o.ph)*9*sc,ly=((o.y*SH-cy*par)%SH+SH)%SH+Math.cos(o.ph*0.7)*5*sc;
    var r=(0.7+o.s*0.7+o.d*0.4)*sc,bl=Math.sin(o.ph*1.9);bl=bl>0?bl:0;ctx.globalAlpha=(0.15+0.65*bl)*(0.6+0.2*o.d);ctx.drawImage(spr,lx-r*2,ly-r*2,r*4,r*4);}
  ctx.restore();
  if(!(typeof GFX!=="undefined"&&GFX.q===0)){for(i=0;i<W5.leaves.length;i++){o=W5.leaves[i];o.y+=dt*0.035*o.s;o.x+=dt*0.012*Math.sin(o.r);o.r+=dt*(1+o.s);if(o.y>1.08){o.y=-0.06;o.x=Math.random();}
    var wx=((o.x*SW-cx*0.4)%SW+SW)%SW,wy=((o.y*SH-cy*0.4)%(SH*1.1)+SH*1.1)%(SH*1.1)-SH*0.05;ctx.save();ctx.globalAlpha=0.7;ctx.translate(wx,wy);ctx.rotate(Math.sin(o.r)*0.9);ctx.scale(1,0.6+0.4*Math.cos(o.r*1.3));ctx.drawImage(w5LeafSpr(o.v),-9*sc,-5*sc,18*sc,10*sc);ctx.restore();}}
  ctx.globalAlpha=1;
}
(function(){
  var _pa=plDrawAmbient;
  plDrawAmbient=function(dt){if(w5On()){if(game&&(game.state==="pause"||game.state==="upgrade"))dt=0;return w5DrawAmbient(dt);}return _pa.apply(this,arguments);};
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(w5On()&&game&&game.player){w5DrawRiver();w5DrawGround();}return r;};
  var _hds=hellDrawScreen;hellDrawScreen=function(){if(w5On()&&game&&game.player&&(game.state==="playing"||game.state==="pause"||game.state==="dead"))w5DrawOver();return _hds.apply(this,arguments);};
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){
    if(w5On()&&game&&game.player&&game.state==="playing"){w5FxTick(dt);
      if(p5JungleT(dt));}
    return _pre.apply(this,arguments);
  };
  var _vk=plVigKey;plVigKey=function(){if(WORLD.cur===5&&!(typeof HELL!=="undefined"&&HELL.active))return"w5";return _vk.apply(this,arguments);};
  if(typeof PL_VIG_PAL!=="undefined")PL_VIG_PAL.w5=["20,70,30","6,30,12",0.06,0.3];
  var _sg=startGame;startGame=function(){var r=_sg.apply(this,arguments);if(WORLD.cur===5){W5.fx=[];W5.motes=null;W5.glints=null;}return r;};
  var _ct=createTitleState;createTitleState=function(){W5.fx=[];W5.want=0;return _ct.apply(this,arguments);};
})();
/* jungle ambience: a random bird call / distant drum every few seconds (very quiet) */
var W5AMB={t:4};
function p5JungleT(dt){W5AMB.t-=dt;if(W5AMB.t<=0){W5AMB.t=rand(5,9);if(!game.boss)w5Sfx(Math.random()<0.6?"w5_bird":"w5_drum",0.16+Math.random()*0.08,0.9+Math.random()*0.25);}return 0;}
/* ---------- sounds: synthesized once on first use (no downloads) ---------- */
var W5_SFX={w5_thud:0.8,w5_geyser:1.0,w5_vine:0.5,w5_spit:0.4,w5_splat:0.5,w5_drum:1.2,w5_bird:0.9,w5_roar:1.5,w5_chant:2.2,w5_totem:1.6,w5_portal:1.6,w5_whoosh:0.5,w5_snap:0.6,w5_chest:1.4,w5_growl:1.2,w5_bark_far:1.4,w5_harp:1.6,w5_wipe:1.1,
  w5d_explorador:0.8,w5d_mono:0.6,w5d_jabali:0.8,w5d_rana:0.6,w5d_seta:0.7,w5d_jaguar:0.8,
  w5b_gorila:2.2,w5b_reina:2.2,w5b_caiman:2.4,w5b_emperador:2.8};
function w5Synth(name,vr){
  var A=audio.ctx;if(!A)return null;vr=vr||1;
  var sr=A.sampleRate,dur=W5_SFX[name]||0.5,n=Math.floor(sr*dur),buf=A.createBuffer(1,n,sr),d=buf.getChannelData(0);
  var i,t,v,f,e,ph=0,ph2=0,ph3=0,lp=0,lp2=0,bp=0,bp2=0,TAU=6.283185307,seed=5151+vr*977+name.length*31;
  var pv=1+(vr-2)*0.07;
  function nz(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/1073741824-1;}
  function harm(ph,f,nH,F1,F2,w1,w2){var s=0,k,fk,a;for(k=1;k<=nH;k++){fk=f*k;if(fk>sr/2)break;a=Math.exp(-((fk-F1)*(fk-F1))/(w1*w1))+0.7*Math.exp(-((fk-F2)*(fk-F2))/(w2*w2))+0.1/k;s+=a*Math.sin(ph*k);}return s;}
  function drum(tt,f0,dec){if(tt<0)return 0;return Math.sin(TAU*f0*tt*(1+0.6*Math.exp(-tt*30)))*Math.exp(-tt*dec);}
  for(i=0;i<n;i++){t=i/sr;v=0;var u=t/dur,w0=nz();
    if(name==="w5_thud"){lp+=0.08*(w0-lp);v=drum(t,58,7)*1.2+lp*2.4*Math.exp(-t*9)+(nz()>0.985?w0*0.6*Math.exp(-t*6):0);}
    else if(name==="w5_geyser"){bp+=(0.08+0.3*(1-u))*(w0-bp);bp2+=0.4*(bp-bp2);e=Math.min(1,t/0.03)*Math.exp(-t*2.8);v=(bp-bp2)*3.2*e+Math.sin(TAU*(140-80*u)*t)*0.3*Math.exp(-t*5)+(nz()>0.97?w0*0.5*Math.exp(-t*3):0);}
    else if(name==="w5_vine"||name==="w5_snap"){var cr=t<0.012?w0*(1-t/0.012):0;lp+=0.6*(cr-lp);bp+=0.25*(w0-bp);v=lp*3+bp*0.6*Math.exp(-t*(name==="w5_snap"?14:9))+Math.sin(TAU*(2200-1800*Math.min(1,t/0.15))*t)*0.15*Math.exp(-t*18);}
    else if(name==="w5_spit"){f=500-300*u;ph+=TAU*f/sr;bp+=0.3*(w0-bp);v=(Math.sin(ph)*0.5+bp*0.6)*Math.min(1,t/0.01)*Math.exp(-t*8);}
    else if(name==="w5_splat"){lp+=0.25*(w0-lp);v=(lp*2+(nz()>0.9?w0*0.4:0))*Math.exp(-t*10)+Math.sin(TAU*(180-120*u)*t)*0.4*Math.exp(-t*12);}
    else if(name==="w5_drum"){v=drum(t,96,9)+drum(t-0.18,96,9)*0.8+drum(t-0.36,72,7)*1.1+drum(t-0.54,128,12)*0.6;lp+=0.3*(w0-lp);v+=lp*0.2*Math.exp(-t*20);}
    else if(name==="w5_bird"){var ch=Math.floor(t/0.16),ct=t-ch*0.16;if(ch<4&&ct<0.11){f=(2600+ch*300)*(1+0.25*Math.sin(TAU*28*ct))-900*(ct/0.11);ph+=TAU*f/sr;v=Math.sin(ph)*0.5*Math.sin(Math.PI*ct/0.11);}}
    else if(name==="w5_roar"||name==="w5_growl"||name==="w5b_gorila"){var big=name!=="w5_growl";f=(big?95:140)*pv*(1+0.25*Math.sin(TAU*3*t))*(1-0.3*u);ph+=TAU*f/sr;v=harm(ph,f,20,big?700:900,big?1500:1800,300,500)*0.4;lp+=0.2*(w0-lp);v+=lp*0.45;e=Math.min(1,t/0.06)*Math.exp(-Math.max(0,t-(big?0.7:0.3))/(big?0.6:0.4));v*=e*(1+0.5*Math.sin(TAU*32*t));
      if(name==="w5b_gorila"){var beat=t%0.14;v+=t<1.0?drum(beat,70,16)*0.9:0;}}
    else if(name==="w5_chant"){var fs=[146.8,174.6,220,261.6],s2=0,k2;for(k2=0;k2<4;k2++)s2+=harm(TAU*fs[k2]*t,fs[k2],8,600,1100,250,400)*(0.25/(k2+1));e=Math.min(1,t/0.3)*Math.exp(-Math.max(0,t-1.4)/0.5);v=s2*e+drum(t%0.5,80,10)*0.5*(t<1.8?1:0);}
    else if(name==="w5_totem"||name==="w5_harp"){var notes=name==="w5_harp"?[523,659,784,1047,1319]:[392,523,659,784],step=name==="w5_harp"?0.12:0.1,s3=0,k3;for(k3=0;k3<notes.length;k3++){var tt=t-k3*step;if(tt>0)s3+=Math.sin(TAU*notes[k3]*tt)*Math.exp(-tt*3.2)*(1+0.5*Math.sin(TAU*notes[k3]*3*tt)*Math.exp(-tt*10));}v=s3*0.4+(name==="w5_totem"?drum(t,60,4)*0.5:0);}
    else if(name==="w5_portal"||name==="w5_wipe"){ph+=TAU*(110+70*Math.sin(TAU*0.7*t))/sr;ph2+=TAU*(166+50*Math.sin(TAU*0.9*t))/sr;bp+=(0.05+0.2*Math.sin(Math.PI*u))*(w0-bp);bp2+=0.5*(bp-bp2);v=(Math.sin(ph)*0.3+Math.sin(ph2)*0.2+(bp-bp2)*2)*Math.sin(Math.PI*u);}
    else if(name==="w5_whoosh"){bp+=(0.12+0.3*Math.sin(Math.PI*u))*(w0-bp);bp2+=0.5*(bp-bp2);v=(bp-bp2)*3*Math.sin(Math.PI*u);}
    else if(name==="w5_chest"){v=drum(t,120,6)*0.7;var nt=[523,784,1047,1568],k4;for(k4=0;k4<4;k4++){var t4=t-0.15-k4*0.08;if(t4>0)v+=Math.sin(TAU*nt[k4]*t4)*Math.exp(-t4*4)*0.3;}}
    else if(name==="w5_bark_far"){var bt=t%0.55,bk=t<1.2?1:0;f=bt<0.025?640+340*(bt/0.025):980-480*Math.min(1,(bt-0.025)/0.13);ph+=TAU*f/sr;var bv=harm(ph,f,8,1500,3000,500,800)*0.3*Math.min(1,bt/0.004)*Math.exp(-Math.max(0,bt-0.02)/0.06)*bk;lp+=0.08*(bv-lp);v=lp*1.6+bv*0.2;}
    else if(name==="w5d_explorador"){f=(150*pv)*(1+0.08*Math.sin(TAU*6*t))*(1-0.35*u);ph+=TAU*f/sr;v=harm(ph,f,14,600,1100,250,400)*0.4*Math.min(1,t/0.03)*Math.exp(-Math.max(0,t-0.3)/0.25);lp+=0.15*(w0-lp);v+=lp*0.25*Math.exp(-t*4);}
    else if(name==="w5d_mono"){var sy=Math.floor(t/0.09),st=t-sy*0.09;f=(1100*pv+sy*90)*(1-0.3*st/0.09);ph+=TAU*f/sr;v=sy<5&&st<0.07?harm(ph,f,6,2000,3200,500,700)*0.4*Math.sin(Math.PI*st/0.07):0;}
    else if(name==="w5d_jabali"){f=(220*pv)*(1+0.5*Math.sin(TAU*9*t))*(t<0.25?1:1.8-1.2*u);ph+=TAU*f/sr;lp+=0.3*(w0-lp);v=(harm(ph,f,14,900,1800,350,500)*0.35+lp*0.4)*Math.min(1,t/0.02)*Math.exp(-t*2.6);}
    else if(name==="w5d_rana"){var cs2=Math.floor(t/0.12),ct2=t-cs2*0.12;f=(180*pv)*(1-0.4*ct2/0.12);ph+=TAU*f/sr;v=cs2<3&&ct2<0.09?(Math.sin(ph)>0?0.4:-0.4)*Math.sin(Math.PI*ct2/0.09)*(0.6+0.4*Math.sin(TAU*30*ct2)):0;lp+=0.2*(v-lp);v=lp*1.5;}
    else if(name==="w5d_seta"){if(t<0.03)v=w0*1.6*(1-t/0.03);bp+=0.4*(w0-bp);v+=bp*0.5*Math.exp(-t*4)*(t>0.02?1:0);f=(700*pv)*(1-0.7*u);ph+=TAU*f/sr;v+=Math.sin(ph)*0.2*(t>0.08?Math.exp(-(t-0.08)*4):0);}
    else if(name==="w5d_jaguar"){f=(260*pv)*(1+0.2*Math.sin(TAU*14*t))*(1-0.25*u);ph+=TAU*f/sr;lp+=0.25*(w0-lp);v=(harm(ph,f,16,1100,2200,400,600)*0.35+lp*0.35)*Math.min(1,t/0.02)*Math.exp(-Math.max(0,t-0.25)/0.3);}
    else if(name==="w5b_reina"){f=(330*pv)*(1+0.3*Math.sin(TAU*5*t))*(1-0.25*u);ph+=TAU*f/sr;ph2+=TAU*f*1.5/sr;v=(harm(ph,f,10,1800,2900,600,800)*0.3+Math.sin(ph2)*0.15)*Math.min(1,t/0.05)*Math.exp(-Math.max(0,t-0.9)/0.6);bp+=0.2*(w0-bp);v+=bp*0.25*Math.sin(Math.PI*u)*(0.5+0.5*Math.sin(TAU*12*t));}
    else if(name==="w5b_caiman"){lp+=0.03*(w0-lp);f=62*(1-0.25*u);ph+=TAU*f/sr;v=lp*5*Math.exp(-t*1.1)+harm(ph,f,24,350,800,180,300)*0.45*Math.min(1,t/0.1)*Math.exp(-t*1.0)*(1+0.6*Math.sin(TAU*18*t));if(t>1.2){bp+=0.3*(w0-bp);v+=bp*0.4*Math.exp(-(t-1.2)*3);}}
    else if(name==="w5b_emperador"){f=(120*pv)*(1+0.2*Math.sin(TAU*4*t))*(1-0.35*u);ph+=TAU*f/sr;var gr2=harm(ph,f,22,800,1700,300,500)*0.4;lp+=0.2*(w0-lp);v=(gr2+lp*0.4)*Math.min(1,t/0.05)*Math.exp(-Math.max(0,t-1.0)/0.7);ph3+=TAU*(f*0.5)/sr;v+=Math.sin(ph3)*0.25*Math.exp(-t*1.2);v+=drum(t%0.35,55,9)*0.5*(t<1.4?1:0);}
    d[i]=v;}
  var mx=0;for(i=0;i<n;i++){v=Math.abs(d[i]);if(v>mx)mx=v;}
  if(mx>0){var g=0.9/mx;for(i=0;i<n;i++)d[i]*=g;}
  return buf;
}
function w5Sfx(name,vol,rate){
  try{
    if(!ensureAudio()||!audio.ctx)return;
    if(!audio._baked&&typeof bakeSfxSync==="function")bakeSfxSync();
    if(!audio.sfxBuf)audio.sfxBuf={};
    if(!audio.sfxBuf[name])audio.sfxBuf[name]=w5Synth(name);
    if(rate)playSfxBuf(name,vol==null?0.9:vol,rate);else sfx(name,vol==null?0.9:vol);
  }catch(e){}
}
var W5_BAKE=null;function w5BakeOne(){try{if(!audio.ctx)return 0;if(!audio.sfxBuf)audio.sfxBuf={};if(!W5_BAKE)W5_BAKE=Object.keys(W5_SFX);while(W5_BAKE.length){var k=W5_BAKE.shift();if(!audio.sfxBuf[k]){audio.sfxBuf[k]=w5Synth(k);return 1;}}}catch(e){}return 0;}
var W5DS={act:[],last:{},lastV:{},n:0,by:{}};
function w5DeathVoice(z){
  if(!audio||!audio.ctx||audio.mutedSfx||!audio.sfxG)return 0;
  var fam=z.w5,nm="w5d_"+fam.slice(3),now=audio.ctx.currentTime;
  if(!W5_SFX[nm])return 0;
  if(W5DS.last[fam]&&now-W5DS.last[fam]<0.11)return 0;
  W5DS.act=W5DS.act.filter(function(a){return a.end>now;});if(W5DS.act.length>=4)return 0;
  var v=(W5DS.lastV[fam]|0);v=(v%3)+1;W5DS.lastV[fam]=v;var key=nm+"_"+v;
  if(!audio.sfxBuf)audio.sfxBuf={};if(!audio.sfxBuf[key])audio.sfxBuf[key]=w5Synth(nm,v);
  var vol=0.75*(typeof dsDistVol==="function"?dsDistVol(z):1);playSfxBuf(key,vol,1+(Math.random()-0.5)*0.12);
  W5DS.last[fam]=now;W5DS.act.push({end:now+W5_SFX[nm]});W5DS.n++;W5DS.by[nm]=(W5DS.by[nm]|0)+1;W5DS.lastKey=key;return 1;
}
(function(){
  for(var k in W5_SFX)SFX_BOSS[k]=1;
  var _sa=sfxAllowed;
  sfxAllowed=function(name){if(W5_SFX[name]&&typeof game!=="undefined"&&game&&(game.state==="w5_cine"||game.state==="w5_story"||game.state==="w5_warp"||game.state==="boss_intro"||game.state==="countdown"||game.state==="td_dlg"))return 1;return _sa.apply(this,arguments);};
  var _mt=menuGameTick;menuGameTick=function(dt){_mt.apply(this,arguments);if(WORLD.cur===5&&game&&(game.state==="countdown"||game.state==="upgrade"))w5BakeOne();};
  if(typeof w3Sfx==="function"){var _w3s=w3Sfx;w3Sfx=function(name,vol){if(name&&name.indexOf("w5")===0)return w5Sfx(name,vol);return _w3s.apply(this,arguments);};}
  if(typeof dsDeath==="function"){var _dd=dsDeath;dsDeath=function(z){if(z&&z.w5&&WORLD.cur===5)return w5DeathVoice(z);return _dd.apply(this,arguments);};}
  if(typeof dsCat==="function"){var _dc=dsCat;dsCat=function(z){if(z&&z.w5&&WORLD.cur===5)return "jungla_"+z.w5.slice(3);return _dc.apply(this,arguments);};}
})();
/* ---------- music: original synth jungle themes (assets/mus2/w5.mp3, w5boss.mp3, w5final.mp3) ---------- */
var W5_MUS_LEN={w5:32.0,w5boss:24.0,w5final:24.0};
(function(){
  if(typeof V231M==="undefined")return;
  V231M.tr.w5bed={f:"w5",len:W5_MUS_LEN.w5,w:5};
  V231M.tr.b_jungla={f:"w5boss",len:W5_MUS_LEN.w5boss,w:5,r:3};
  V231M.tr.b_jaguar={f:"w5final",len:W5_MUS_LEN.w5final,w:5,r:10};
  var _vw=v231World;v231World=function(){if(typeof WORLD!=="undefined"&&WORLD.cur===5)return 5;return _vw.apply(this,arguments);};
  var _sm=startMusic;startMusic=function(mode){if(typeof WORLD!=="undefined"&&WORLD.cur===5&&mode==="play")mode="w5bed";return _sm.call(this,mode);};
})();
/* ---------- level select: Capítulo 2 now holds two worlds (Reino de las Nubes + Jungla Tropical) ---------- */
if(typeof WS231_W!=="undefined")WS231_W[4]={id:"l5",n:5,name:"Mundo 5",sub:"Jungla Tropical",tag:"Lianas y tótems",c1:"#d4ff8a",c2:"#1f7a3a",btn:["#9be86a","#3aa84a","#1d5e2a"],mote:"leaf",lock:"Completa el Mundo 4"};
(function(){
  if(typeof ws231Img==="function"){var _wi=ws231Img;ws231Img=function(i){if(i===4){var im=W5.mini;if(!im){im=W5.mini=new Image();im.src="assets/env/jungle_mini.webp?v=25.4";}if(im.complete&&im.naturalWidth)return im;return W5.img||null;}return _wi.apply(this,arguments);};}
  if(typeof ws231State==="function"){var _ws=ws231State;ws231State=function(i){if(i===4){var a=w5Unlocked(),s=PROF.worlds.w5||{};return {ok:a?1:0,won:(s.wins|0)>0?1:0,wins:s.wins|0,best:s.best|0,isNew:!!PROF.worlds._w4doneNew};}return _ws.apply(this,arguments);};}
})();
drawLevels=function(){
  menuBg(0.42);mBack();mTitle("Elige mundo");drawTopBar();
  var s=layout.safe,gap=SW<700?8:12,sep=gap*2.2,hdr=22,top=s.t+50+hdr,bot=SH-s.b-10,c2k=0.92;
  var cw=Math.min(206,(SW-s.l-s.r-24-gap*3-sep)/(3+2*c2k)),c2w=cw*c2k,ch=Math.min(bot-top,cw*1.8);
  var tot=cw*3+gap*3+sep+c2w*2,x0=Math.max(s.l+12,(SW-tot)/2),y=top+Math.max(0,(bot-top-ch)/2);
  var t=MENU.t,fs=Math.max(0.7,Math.min(1.1,cw/190));
  if(typeof w2LoadImg==="function"&&!ws231ImgMap(1)&&typeof w2Unlocked==="function"&&w2Unlocked())w2LoadImg();
  if(typeof w3LoadImg==="function"&&!ws231ImgMap(2)&&typeof w3Unlocked==="function"&&w3Unlocked())w3LoadImg();
  if(typeof w4Unlocked==="function"&&w4Unlocked()&&!W4.img)w4LoadImg();
  if(w5Unlocked()&&!W5.img)w5LoadImg();
  var done=0;for(var i=0;i<3;i++)if(ws231State(i).won)done++;
  var he=enterK(0),hy=y-hdr*0.55;ctx.save();ctx.globalAlpha=he;
  ws235Header(x0,cw*3+gap*2,hy,"CAPÍTULO 1",done+"/3 COMPLETADOS","#ffe08a","rgba(255,214,120,0.75)",fs,0);
  var x2=x0+cw*3+gap*2+sep,ok4=typeof w4Unlocked==="function"&&w4Unlocked(),d2=(ws231State(3).won?1:0)+(ws231State(4).won?1:0);
  ws235Header(x2,c2w*2+gap,hy,"CAPÍTULO 2",ok4?d2+"/2 · MÁS MUNDOS PRONTO":null,ok4?"#bfe6ff":"#a9a6b4",ok4?"rgba(160,215,255,0.7)":"rgba(190,190,205,0.55)",fs,ok4?0:1);
  var dx=x2-sep/2,dg=ctx.createLinearGradient(0,y,0,y+ch);dg.addColorStop(0,"rgba(255,255,255,0)");dg.addColorStop(0.5,"rgba(255,255,255,0.22)");dg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=dg;ctx.fillRect(dx-0.75,y+10,1.5,ch-20);
  ctx.restore();
  for(i=0;i<3;i++)ws231Card(i,x0+i*(cw+gap),y,cw,ch,fs,t);
  var shk=function(k){var T=k===5?(W5.shakeT||-9):WS235.shakeT;return t-T<0.45?Math.sin((t-T)*60)*6*(1-(t-T)/0.45):0;};
  ws231Card(3,x2+(W5.shk4?shk(4):shk(4)),y,c2w,ch,fs,t);
  ws231Card(4,x2+c2w+gap+shk(5),y,c2w,ch,fs,t);
};
(function(){
  var _ma=menuAction;
  menuAction=function(h){
    var st=game&&game.state,id=h&&h.id;
    if(st==="levels"&&id==="l5"){
      if(!w5Unlocked()){W5.shakeT=MENU.t;try{if(typeof v232Snd==="function")v232Snd("ui_error");else sfx("hurt");}catch(e){}menuToast("🔒 Mundo 5: completa antes el Mundo 4 (vence al Serafín Caído)","#ffd54f");return;}
      if(!w5Ready()){w5LoadImg();try{sfx("click");}catch(e){}menuToast("Cargando la Jungla Tropical…","#c5e1a5");var n=0;(function wait(){if(w5Ready()){if(game&&game.state==="levels"&&!W5._autoGo){W5._autoGo=1;menuAction(h);W5._autoGo=0;}return;}if(++n<60)setTimeout(wait,200);})();return;}
      WORLD.sel=5;if(PROF.worlds._w4doneNew){delete PROF.worlds._w4doneNew;profSave();}try{sfx("click");sfx("card");}catch(e){}menuGo("heroes");MENU.heroMode="play";return;
    }
    if(st==="levels"&&(id==="l1"||id==="l2"||id==="l3"||id==="l4"))W5.want=0;
    return _ma.apply(this,arguments);
  };
})();
/* World 4 won for the first time: the Mundo 5 card says ¡NUEVO! */
(function(){var _re=profRunEnd;profRunEnd=function(kind){var was=!w5Unlocked();var r=_re.apply(this,arguments);try{if(was&&w5Unlocked()){PROF.worlds._w4doneNew=1;profSave();setTimeout(w5LoadImg,300);}}catch(e){}return r;};})();
/* the W4 story grants the Serafín win through w4GrantReward (yoshi counter): unlock W5 right there too */
(function(){if(typeof w4GrantReward==="function"){var _g=w4GrantReward;w4GrantReward=function(){var was=!w5Unlocked();var r=_g.apply(this,arguments);try{if(was&&w5Unlocked()){PROF.worlds._w4doneNew=1;profSave();setTimeout(w5LoadImg,300);}}catch(e){}return r;};}})();
/* test hooks */
window.__w5={state:function(){return{sel:WORLD.sel,cur:WORLD.cur,ready:w5Ready(),unlocked:w5Unlocked(),map:map&&map.world,data:MAP_DATA===(typeof W5_DATA!=="undefined"&&W5_DATA)?5:0,fx:W5.fx.length,spr:W5.nspr,img:!!W5.img,v:PROF.v,w5:PROF.worlds.w5,voices:W5DS.n,by:W5DS.by,art:typeof ART!=="undefined"&&ART.arena?String(ART.arena.src).split("/").pop().split("?")[0]:null};},
  ready:w5Ready,load:w5LoadImg,select:function(n){WORLD.sel=n;if(n===5)w5LoadImg();if(n===4&&typeof w4LoadImg==="function")w4LoadImg();},
  unlockAll:function(){if(typeof __w4!=="undefined")__w4.unlockAll();PROF.worlds.w4.wins=Math.max(1,PROF.worlds.w4.wins|0);PROF.worlds.w4.yoshi=Math.max(1,PROF.worlds.w4.yoshi|0);profSave();w5LoadImg();},
  voice:w5DeathVoice,sfx:w5Sfx,reset:function(){W5DS.n=0;W5DS.by={};W5DS.last={};W5DS.act=[];}};
