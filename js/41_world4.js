/* v24.0 — CAPÍTULO 2 · MUNDO 4 "REINO DE LAS NUBES".
   A fourth painted map (assets/env/sky.webp + W4_DATA, same 1104x624 grid, hand-traced collision): six floating islands
   over a sea of clouds joined by rainbow bridges — the Templo del Cielo in the middle, Jardín de Cristal (NW), Columnata
   Rota (NE), Molinos del Viento (W), Santuario de la Campana (E) and the Fuente del Arcoíris (S).
   Six new enemies (see W4Z) with their own behaviours and death voices, celestial storm strikes and three sky runes you
   charge for a "Rayo celestial" nova. Bosses, arenas and the story live in 42_w4story.js.
   Everything returns to the old code unless WORLD.cur===4. Profile v9 adds PROF.worlds.w4, PROF.pst.w4 and PROF.unl
   (hero unlocks), with a byte-identical v8 backup (bz_profile_v8_backup). */
var W4={img:null,imgLoading:0,want:0,spr:{},nspr:0,sprLoading:0,fx:[],motes:null,runes:null,stormT:6,mini:null,arena:null};
var W4_META={"w4_nubarron_f":{"file":"assets/spr/w4_nubarron_f.webp","w":261,"h":300,"fx":0.484,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.5,"ey":0.45},"w4_querubin_f":{"file":"assets/spr/w4_querubin_f.webp","w":270,"h":320,"fx":0.393,"fy":0.992,"hx":0.9,"hy":0.55,"ex":0.55,"ey":0.35},"w4_gargola_f":{"file":"assets/spr/w4_gargola_f.webp","w":346,"h":360,"fx":0.524,"fy":0.992,"hx":0.95,"hy":0.7,"ex":0.6,"ey":0.3},"w4_arpia_f":{"file":"assets/spr/w4_arpia_f.webp","w":336,"h":340,"fx":0.262,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.6,"ey":0.3},"w4_duende_f":{"file":"assets/spr/w4_duende_f.webp","w":274,"h":300,"fx":0.463,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.55,"ey":0.4},"w4_hincha_f":{"file":"assets/spr/w4_hincha_f.webp","w":317,"h":300,"fx":0.49,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.5,"ey":0.45},"w4_grifo_f":{"file":"assets/spr/w4_grifo_f.webp","w":483,"h":446,"fx":0.511,"fy":0.992,"hx":0.9,"hy":0.7,"ex":0.62,"ey":0.22},"w4_nimbor_f":{"file":"assets/spr/w4_nimbor_f.webp","w":464,"h":446,"fx":0.433,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.58,"ey":0.3},"w4_serafin_f":{"file":"assets/spr/w4_serafin_f.webp","w":412,"h":446,"fx":0.334,"fy":0.992,"hx":0.85,"hy":0.4,"ex":0.58,"ey":0.3},"w4_reina_f":{"file":"assets/spr/w4_reina_f.webp","w":423,"h":446,"fx":0.417,"fy":0.992,"hx":0.85,"hy":0.55,"ex":0.6,"ey":0.25}};
function w4LoadSpr(){
  if(W4.sprLoading)return;W4.sprLoading=1;
  if(typeof w3LoadSpr==="function")w3LoadSpr(); /* Yoshi's sprites (story) */
  Object.keys(W4_META).forEach(function(k){var tries=0;function go(){var im=new Image();im.onload=function(){if(!W4.spr[k]){W4.spr[k]=im;W4.nspr++;
    /* the shared portrait dialogue (tdDialog) reads W3.spr / W3_META: register the cloud sprites there too (keeps w3Ready's count honest) */
    if(typeof W3!=="undefined"&&!W3_META[k]){W3_META[k]=W4_META[k];W3.spr[k]=im;W3.nspr++;}}};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src=W4_META[k].file+"?v=24.0"+(tries?"&r="+tries:"");}go();});
}
function w4LoadImg(){
  w4LoadSpr();if(typeof wjLoad==="function")wjLoad();
  if(W4.img||W4.imgLoading)return;W4.imgLoading=1;
  var tries=0;function go(){try{var im=new Image();im.onload=function(){W4.img=im;W4.imgLoading=0;};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);else W4.imgLoading=0;};im.src="assets/env/sky.webp?v=24.0"+(tries?"&r="+tries:"");}catch(e){W4.imgLoading=0;}}go();
}
function w4Ready(){return !!(W4.img&&W4.nspr>=Object.keys(W4_META).length&&typeof W4_DATA!=="undefined");}
/* ---------- save: profile v9 (Capítulo 2, hero unlocks), versioned with a backup ---------- */
PROF_DEF.v=9;
function profMigrate9(p){
  if(!p)return p;
  if((p.v|0)<9){
    try{var raw=typeof BZ_PROF_RAW!=="undefined"&&BZ_PROF_RAW?JSON.parse(BZ_PROF_RAW):null;if(!localStorage.getItem("bz_profile_v8_backup"))lsSet("bz_profile_v8_backup",raw&&(raw.v|0)===8?raw:JSON.parse(JSON.stringify(p)));}catch(e){}
    p.v=9;p._migratedFrom8=Date.now();
  }
  if(!p.worlds||typeof p.worlds!=="object")p.worlds={w1done:0};
  var w4=p.worlds.w4;if(!w4||typeof w4!=="object")w4=p.worlds.w4={runs:0,wins:0,best:0,heroWins:{},bosses:{},clues:0,yoshi:0};
  if(!w4.heroWins||typeof w4.heroWins!=="object")w4.heroWins={};if(!w4.bosses||typeof w4.bosses!=="object")w4.bosses={};
  if(typeof w4.clues!=="number")w4.clues=0;
  if(p.pst&&typeof p.pst==="object"){var o=p.pst.w4,d=w3PstWorld(),f;if(!o||typeof o!=="object")o=p.pst.w4=d;for(f in d)if(o[f]==null||typeof o[f]!==typeof d[f])o[f]=d[f];}
  if(!p.unl||typeof p.unl!=="object")p.unl={};
  if(!p.cine||typeof p.cine!=="object")p.cine={};
  return p;
}
PROF=profMigrate9(PROF);profSave();
(function(){var _pl=profLoad;profLoad=function(){_pl();PROF=profMigrate9(PROF);return PROF;};})();
function w4Unlocked(){var w=PROF&&PROF.worlds,w3=w&&w.w3;return !!(w3&&((w3.wins|0)>0||(w3.yoshi|0)>0))||!!(PROF&&PROF._dev);}
if(w4Unlocked())setTimeout(w4LoadImg,3600);
function w4On(){return typeof WORLD!=="undefined"&&(WORLD.cur===4||W4.want)&&!(typeof HELL!=="undefined"&&HELL.active);}
/* ---------- map swap (same trick as World 3: for one buildMap call W4_DATA plays the part of the island) ---------- */
(function(){
  var _bm=buildMap;
  buildMap=function(seed){
    if(typeof HELL!=="undefined"&&HELL.building)return _bm.apply(this,arguments);
    if(typeof ART!=="undefined"&&W4.img&&ART.arena===W4.img){ART.arena=W3.w1Img||WORLD.w1Img||ART.arena;}
    if(!(W4.want||WORLD.cur===4)||typeof W4_DATA==="undefined"||!W4.img)return _bm.apply(this,arguments);
    if(!WORLD.w1&&MAP_DATA!==W4_DATA&&MAP_DATA!==(typeof W3_DATA!=="undefined"&&W3_DATA))WORLD.w1=(typeof HELL!=="undefined"&&HELL.island)||MAP_DATA;
    var sv=WORLD.w1,svI=WORLD.w1Img,sw3=W3.want;W3.want=0;
    WORLD.w1=W4_DATA;WORLD.w1Img=W4.img;ART.arena=W4.img;
    try{var r=_bm.apply(this,arguments);}finally{WORLD.w1=sv;WORLD.w1Img=svI;W3.want=sw3;}
    MAP_DATA=W4_DATA;ART.arena=W4.img;if(map){map.world=4;map.chunks={};map.dirty=1;}
    return r;
  };
  var _sg=startGame;
  startGame=function(){
    var go4=WORLD.sel===4&&w4Unlocked()&&w4Ready();
    if(!go4){W4.want=0;return _sg.apply(this,arguments);}
    W4.want=1;W4.fx=[];w4HazInit();
    if(typeof EVENT_DEFS!=="undefined"&&EVENT_DEFS.tesoro)EVENT_DEFS.tesoro.banner="¡Tesoro entre las nubes!";
    try{var r=_sg.apply(this,arguments);}finally{W4.want=0;}
    WORLD.cur=4;if(map)map.world=4;
    return r;
  };
  var _roi=ruinOccItems;ruinOccItems=function(list){if(WORLD.cur===4)return;return _roi.apply(this,arguments);};
  var _hop=hellOpenPortal;hellOpenPortal=function(){if(w4On()&&typeof _hellStartWave==="function")return _hellStartWave(9);return _hop.apply(this,arguments);};
  var _tr=terrR;terrR=function(ent,rad){var r=_tr.apply(this,arguments);if(WORLD.cur===4&&ent&&ent.type&&(!ent.isBoss||ent.w4b)&&game&&ent!==game.player&&r>12)return 12;return r;};
})();
/* ---------- area names ---------- */
var W4_ZN={C:"Templo del Cielo",NW:"Jardín de Cristal",NE:"Columnata Rota",W:"Molinos del Viento",E:"Santuario de la Campana",S:"Fuente del Arcoíris"};
function w4Isle(x,y){var I=(typeof W4_DATA!=="undefined"&&W4_DATA.islands)||{},k;for(k in W4_ZN)if(I[k]&&w3InPoly(x,y,I[k]))return k;return null;}
(function(){
  var _za=zoneAt;
  zoneAt=function(x,y){
    if(WORLD.cur!==4||(typeof HELL!=="undefined"&&HELL.active))return _za.apply(this,arguments);
    var k=w4Isle(x,y);if(k)return {k:"path",name:W4_ZN[k]};
    var t=sampleType(x,y);if(t===1)return {k:"pond",name:"Fuente del Arcoíris"};
    return {k:"bridge",name:"Puente Arcoíris"};
  };
})();
/* ---------- progress: W4 runs tracked apart (never counted as World 1) ---------- */
(function(){
  var _re=profRunEnd;
  profRunEnd=function(kind){
    var g=game,p=g&&g.player;
    if(WORLD.cur!==4||!p)return _re.apply(this,arguments);
    var win=kind==="victory"||kind==="hell",first=!g._pstRec,r;
    var st=PROF.stats,keep={wins:st.wins,bestRound:st.bestRound,hell:st.hell,hw:JSON.parse(JSON.stringify(st.heroWins||{}))},round=(g.wave|0)+1,tm=Math.max(0,(g.time||0)-(MENU.runT0||0));
    /* a placeholder record so the World 1-3 statistics wrapper does not book this run as World 1 */
    if(first)g._pstRec={w:4,hero:p.hero,kills:0,round:0,time:0,bosses:0,win:1,coins:0,xp:0,_ph:1};
    var counted=!MENU.runDone;
    r=_re.call(this,win?"victory":kind);
    st.wins=keep.wins;st.bestRound=keep.bestRound;st.hell=keep.hell;st.heroWins=keep.hw;
    if(counted){var w=PROF.worlds.w4;w.runs=(w.runs|0)+1;w.best=Math.max(w.best|0,win?10:round);if(win){w.wins=(w.wins|0)+1;w.heroWins[p.hero]=(w.heroWins[p.hero]|0)+1;}}
    if(g._pstRec._ph){var L=MENU.lastRun||{};g._pstRec={w:4,hero:p.hero,kills:g.kills|0,round:win?10:round,time:tm,bosses:g._bossK|0,win:win?1:0,coins:L.coins|0,xp:L.xp|0};w3PstAdd(g._pstRec);}
    else if(win&&!g._pstRec.win){var R=g._pstRec,W=PROF.pst.w4,H=W&&W.heroes[R.hero];if(W){W.wins++;if(H)H.wins++;W.bestRound=Math.max(W.bestRound,10);if(H)H.bestRound=Math.max(H.bestRound,10);if(tm>0&&(!W.bestTime||tm<W.bestTime))W.bestTime=Math.round(tm);}R.win=1;}
    profSave();return r;
  };
})();
/* ---------- the six cloud creatures ---------- */
var W4Z={
  map:{normal:"w4_querubin",fast:"w4_duende",tank:"w4_gargola",spitter:"w4_nubarron",exploder:"w4_hincha",jumper:"w4_arpia",mini:"w4_duende",crawler:"w4_duende",armored:"w4_gargola",screamer:"w4_querubin",splitter:"w4_hincha"},
  names:{normal:"Querubín caído",fast:"Duende del viento",tank:"Gárgola celeste",spitter:"Nubarrón",exploder:"Hinchanubes",jumper:"Arpía"},
  banner:{fast:1,tank:1,spitter:1,exploder:1,jumper:1},
  H:{w4_querubin:0.98,w4_duende:0.92,w4_gargola:1.3,w4_nubarron:1.05,w4_hincha:0.95,w4_arpia:1.12},
  fly:{w4_querubin:9,w4_duende:3,w4_nubarron:12,w4_hincha:6,w4_arpia:14},
  unlocks:[["fast"],["spitter"],[],["tank"],["jumper"],[],["exploder"],[],[],["boss"]],
  fx:0
};
function w4zDress(z){
  if(!w4On()||!z||!z.look||z.look.kind!=="zombie"||!w4Ready())return 0;
  var k=W4Z.map[z.type];if(!k)return 0;
  z.look.w4=k;z.w4=k;z.look.tint=null;z.look.w3=null;z.w3=null;
  if(k==="w4_duende"){z.gCd=rand(1.6,2.8);z.gW=0;}
  else if(k==="w4_gargola"){z.stone=1;z.hp=Math.round(z.hp*1.15);z.maxHp=z.hp;z.slCd=rand(2.5,4);z.slW=0;z.slT=0;}
  else if(k==="w4_nubarron"){z.spitCd=1e9;z.bCd=rand(1.8,2.8);z.keep=125;}
  else if(k==="w4_arpia"){z.leapCd=1e9;z.swCd=rand(1.8,3);z.swW=0;z.swT=0;z.fCd=rand(2.5,4);}
  return 1;
}
(function(){
  var _sz=spawnZombie;spawnZombie=function(){var z=_sz.apply(this,arguments);w4zDress(z);return z;};
  var _ae=artEntry;
  artEntry=function(look,dir,pose){
    if(look&&look.w4&&ART.ready){var nm=look.w4+"_f",img=W4.spr[nm],meta=W4_META[nm];
      if(img&&img.width){var fl=(dir<=1||dir===7)?1:(dir>=3&&dir<=5)?-1:1;return{img:img,meta:meta,flip:fl<0,key:look.w4,name:nm};}}
    return _ae.apply(this,arguments);
  };
  var _pw=poolForWave;
  poolForWave=function(idx){
    if(!w4On()||!w4Ready())return _pw.apply(this,arguments);
    var pool=["normal"],w,i,u;for(w=0;w<=idx&&w<W4Z.unlocks.length;w++){u=W4Z.unlocks[w];for(i=0;i<u.length;i++)if(u[i]!=="boss"&&pool.indexOf(u[i])<0)pool.push(u[i]);}
    return pool;
  };
  var _sw=startWave;
  startWave=function(idx){
    if(!w4On()||!w4Ready())return _sw.apply(this,arguments);
    var keep=WAVE_UNLOCKS;WAVE_UNLOCKS=W4Z.unlocks;
    try{return _sw.apply(this,arguments);}finally{WAVE_UNLOCKS=keep;}
  };
  var _an=announceNewZombie;
  announceNewZombie=function(type,elite){
    if(!w4On()||elite||!W4Z.names[type])return _an.apply(this,arguments);
    if(!game)return;if(!game.seenTypes)game.seenTypes={};if(game.seenTypes[type])return;game.seenTypes[type]=1;
    if(!W4Z.banner[type])return;game.banner="NUEVA CRIATURA: "+W4Z.names[type].toUpperCase();game.bannerT=2.8;
  };
  var _zw=zLegWarm;zLegWarm=function(){if(WORLD.cur===4)return;return _zw.apply(this,arguments);};
  var _ath=artTargetH;artTargetH=function(look,sc){if(look&&look.w4)return 31*sc*(CFG.CHAR||1)*(W4Z.H[look.w4]||1)*(look.elite?1.08:1);return _ath.apply(this,arguments);};
  var _tsm=terrainSpeedMul;terrainSpeedMul=function(x,y){var m=_tsm.apply(this,arguments),p=game&&game.player;if(p&&WORLD.cur===4&&x===p.x&&y===p.y&&p.w4slow>(game.time||0))m*=0.55;return m;};
})();
/* ---------- shared fx: strikes (telegraphed lightning), rings, fog, gusts, novas ---------- */
function w4Strike(x,y,r,delay,dmg,o){o=o||{};var f={k:"strike",x:x,y:y,r:r||24,t:0,max:delay||1.0,dmg:dmg||10,hz:o.hz?1:0,boss:o.boss?1:0,snd:o.snd==null?1:o.snd};W4.fx.push(f);return f;}
function w4Ring(x,y,vr,maxR,dmg,col,push){W4.fx.push({k:"ring",x:x,y:y,r:8,vr:vr,maxR:maxR,dmg:dmg,col:col||"#b3e5fc",t:0,push:push||0});}
function w4Fog(x,y,r,life){W4.fx.push({k:"fog",x:x,y:y,r:r,t:0,max:life,tick:0});var n=0,i;for(i=0;i<W4.fx.length;i++)if(W4.fx[i].k==="fog")n++;if(n>6){for(i=0;i<W4.fx.length;i++)if(W4.fx[i].k==="fog"){W4.fx.splice(i,1);break;}}}
function w4Gust(x,y,a){W4.fx.push({k:"gust",x:x,y:y,a:a,t:0,max:0.45});}
function w4FxTick(dt){
  var p=game.player,i,o,j,z,t=game.time||0;if(!p)return;
  for(i=W4.fx.length-1;i>=0;i--){o=W4.fx[i];o.t+=dt;
    if(o.k==="strike"){
      if(!o.done&&o.t>=o.max){o.done=1;o.t2=0;
        var nearP=!p.dead&&dist(p.x,p.y,o.x,o.y)<o.r+p.r*0.5;if(nearP&&!o.safe){if(p.c24Rod&&!o.boss){p.super=Math.min(superCost(p),(p.super||0)+superCost(p)*0.1);floatText(p.x,p.y-26,"+SÚPER","#fff59d");}else{hurtPlayer(p,o.dmg);floatText(p.x,p.y-26,"¡ZAS!","#fff59d");}}else if(p.c24Rod&&!o.boss&&!o.safe&&dist(p.x,p.y,o.x,o.y)<120)p.super=Math.min(superCost(p),(p.super||0)+superCost(p)*0.1);
        if(o.hz)for(j=0;j<game.zombies.length;j++){z=game.zombies[j];if(z.dead||z.dying||z.isBoss)continue;if(dist(z.x,z.y,o.x,o.y)<o.r+z.r*0.5)hurtZombie(z,Math.round(60+(game.wave|0)*14),o.x,1);}
        if(o.snd&&onScreen(o.x,o.y,60))w4Sfx(o.boss?"w4_thunder":"w4_zap",o.boss?0.55:0.45);shake(o.boss?4:2.5);
        if((game.particles||[]).length<150)for(j=0;j<6;j++)addParticle(o.x,o.y,j%2?"#fff59d":"#81d4fa",0.4,rand(-110,110),rand(-130,-20),rand(2,4),3);}
      if(o.done){o.t2+=dt;if(o.t2>0.32)W4.fx.splice(i,1);}}
    else if(o.k==="ring"){var pr=o.r;o.r+=o.vr*dt;var dp=dist(p.x,p.y,o.x,o.y);
      if(!o.hit&&o.dmg>0&&dp>pr-p.r-6&&dp<o.r+p.r){o.hit=1;hurtPlayer(p,o.dmg);if(o.push&&dp>1){var pa=Math.atan2(p.y-o.y,p.x-o.x);moveWithSlide(p,Math.cos(pa)*o.push,Math.sin(pa)*o.push);}}
      if(o.r>=o.maxR)W4.fx.splice(i,1);}
    else if(o.k==="fog"){o.tick-=dt;
      if(!p.dead&&dist(p.x,p.y,o.x,o.y)<o.r){p.w4slow=t+0.35;if(o.tick<=0){o.tick=0.6;var inv=p.invuln;p.invuln=0;hurtPlayer(p,Math.max(2,Math.round(2+(game.wave|0)*0.3)));p.invuln=Math.max(p.invuln||0,inv||0);}}
      if(o.t>=o.max)W4.fx.splice(i,1);}
    else if(o.t>=(o.max||0.6))W4.fx.splice(i,1);
  }
}
/* ---------- enemy behaviours ---------- */
(function(){
  var _uz=updateZombies;
  updateZombies=function(dt){
    if(!w4On())return _uz.apply(this,arguments);
    var zs=game.zombies,p=game.player,i,z,d,a,parts=(game.particles||[]).length;
    for(i=0;i<zs.length;i++){z=zs[i];if(z.dead||z.dying||!z.w4||!p||z.spawnT>0)continue;
      d=dist(z.x,z.y,p.x,p.y);if(z._sp0==null)z._sp0=z.speed;
      if(z.w4==="w4_duende"){
        /* wind gust: a short telegraph, then a cone of wind that shoves the hero back */
        if(z.gW>0){z.gW-=dt;z.speed=0.0001;if(z.gW<=0){a=Math.atan2(p.y-z.y,p.x-z.x);w4Gust(z.x,z.y,a);w4Sfx("w4_wind",0.4);
            if(d<150){p.w4push={vx:Math.cos(a)*260,vy:Math.sin(a)*260,t:0.28};hurtPlayer(p,Math.max(3,Math.round(z.damage*0.5)));}
            z.speed=z._sp0;z.gCd=rand(2.6,3.8);}}
        else{z.gCd-=dt;if(z.gCd<=0&&d<140&&d>40&&!(z.stun>0)){z.gW=0.42;}}
        if(parts<140&&Math.random()<0.25)addParticle(z.x+rand(-6,6),z.y+rand(-2,2),"#e0f7fa",0.4,rand(-30,30),rand(-20,-5),rand(2,4),3);
      }else if(z.w4==="w4_gargola"){
        if(z.slT>0){z.slT-=dt;var u=1-z.slT/0.55;z.x=z.slx0+(z.slx1-z.slx0)*u;z.y=z.sly0+(z.sly1-z.sly0)*u;z.lift=Math.sin(u*Math.PI)*34;
          if(z.slT<=0){z.lift=0;try{resolveCircle(z);}catch(e){}w4Ring(z.x,z.y,260,70,Math.round(z.damage*1.1),"#cfd8dc",16);shake(4);w4Sfx("w4_crumble",0.5);
            for(var k=0;k<8&&parts<150;k++)addParticle(z.x+rand(-10,10),z.y,"#b0bec5",0.5,rand(-90,90),rand(-120,-30),rand(3,5),3);}}
        else if(z.slW>0){z.slW-=dt;z.speed=0.0001;if(z.slW<=0){var s=w3SpotNear(p.x,p.y,0,26,z.r*0.6)||{x:p.x,y:p.y};z.slT=0.55;z.slx0=z.x;z.sly0=z.y;z.slx1=s.x;z.sly1=s.y;z.speed=z._sp0;}}
        else{z.slCd-=dt;if(z.slCd<=0&&d<170&&d>50){z.slW=0.5;z.slCd=rand(3.5,5);W4.fx.push({k:"tele",x:p.x,y:p.y,r:34,t:0,max:1.05,col:"#cfd8dc"});}}
      }else if(z.w4==="w4_nubarron"){
        /* storm cloud: keeps its distance and calls lightning where you stand (telegraphed) */
        z.spitCd=1e9;
        if(d<z.keep-20){a=Math.atan2(z.y-p.y,z.x-p.x);moveWithSlide(z,Math.cos(a)*z._sp0*0.8*dt,Math.sin(a)*z._sp0*0.8*dt);z.speed=0.0001;}else z.speed=d>z.keep+30?z._sp0:0.0001;
        z.bCd-=dt;if(z.bCd<=0&&d<300){z.bCd=rand(2.4,3.4);z.cast=0.5;w4Strike(p.x+p.vx*0.25,p.y+p.vy*0.25,22,1.0,Math.max(6,Math.round(z.damage*0.9)),{snd:1});w4Sfx("w4_charge",0.3);}
        if(z.cast>0)z.cast-=dt;
      }else if(z.w4==="w4_arpia"){
        z.leapCd=1e9;
        if(z.swT>0){z.swT-=dt;var ox=z.x,oy=z.y;moveWithSlide(z,Math.cos(z.swA)*440*CFG.SPD*dt,Math.sin(z.swA)*440*CFG.SPD*dt);
          if(!z.swBit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+5){z.swBit=1;hurtPlayer(p,Math.round(z.damage*1.3));}
          if(parts<150&&Math.random()<0.5)addParticle(z.x,z.y,"#d7ccc8",0.4,rand(-20,20),rand(-30,-5),rand(2,4),3);
          if(z.swT<=0||dist(ox,oy,z.x,z.y)<0.5)z.swT=0;}
        else if(z.swW>0){z.swW-=dt;z.speed=0.0001;if(z.swW<=0){z.swT=0.36;z.swBit=0;z.swA=Math.atan2(p.y-z.y,p.x-z.x);z.speed=z._sp0;w4Sfx("w4_screech",0.35);}}
        else{z.swCd-=dt;z.fCd-=dt;
          if(z.swCd<=0&&d<180&&d>60){z.swW=0.38;z.swCd=rand(2.6,3.8);}
          else if(z.fCd<=0&&d<260&&d>90){z.fCd=rand(3.2,4.6);a=Math.atan2(p.y-z.y,p.x-z.x);for(var f=-1;f<=1;f++)w4Feather(z.x,z.y-8,a+f*0.22,190,Math.max(4,Math.round(z.damage*0.6)));w4Sfx("w4_whoosh",0.3);}}
      }
    }
    /* the hero's wind shove (from duendes) */
    if(p&&p.w4push&&p.w4push.t>0){p.w4push.t-=dt;moveWithSlide(p,p.w4push.vx*dt,p.w4push.vy*dt);p.w4push.vx*=0.9;p.w4push.vy*=0.9;}
    for(i=0;i<zs.length;i++){z=zs[i];if(z.w4==="w4_gargola"&&z.slT>0&&!z.dead)z.attackCd=Math.max(z.attackCd||0,0.1);}
    return _uz.apply(this,arguments);
  };
  var _hz=hurtZombie;
  hurtZombie=function(z,dmg){
    if(!w4On()||!z||!z.w4)return _hz.apply(this,arguments);
    if(z.w4==="w4_gargola"&&z.stone&&!(arguments[4]&&arguments[4].nuke)){arguments[1]=dmg*0.6;}
    W4Z.fx=1;try{var r=_hz.apply(this,arguments);}finally{W4Z.fx=0;}
    if(z.w4==="w4_gargola"&&z.stone&&!z.dying&&z.hp<z.maxHp*0.55){z.stone=0;z._sp0=(z._sp0||z.speed)*1.25;z.speed=z._sp0;w4Sfx("w4_crumble",0.6);floatText(z.x,z.y-36,"¡PIEL ROTA!","#eceff1");
      for(var k=0;k<10&&(game.particles||[]).length<150;k++)addParticle(z.x+rand(-12,12),z.y-rand(6,40),k%2?"#cfd8dc":"#90a4ae",0.6,rand(-120,120),rand(-140,-20),rand(3,6),3);}
    return r;
  };
  var _kz=killZombie;
  killZombie=function(z){
    if(!w4On()||!z||!z.w4)return _kz.apply(this,arguments);
    if(z.dying||z.dead)return;
    W4Z.fx=1;try{var r=_kz.apply(this,arguments);}finally{W4Z.fx=0;}
    if(z.w4==="w4_hincha"){w4Fog(z.x,z.y,40,3.6);}
    var n=(game.particles||[]).length<110?5:2,c=z.w4==="w4_gargola"?"#b0bec5":z.w4==="w4_nubarron"?"#78909c":z.w4==="w4_hincha"?"#f8bbd0":"#fffde7";
    for(var k=0;k<n;k++)addParticle(z.x+rand(-8,8),z.y-rand(4,26),c,0.7,rand(-60,60),rand(-90,-20),rand(4,8),3);
    if(z.w4==="w4_querubin"||z.w4==="w4_arpia")for(k=0;k<3;k++){var fp=addParticle(z.x+rand(-6,6),z.y-rand(10,26),"#fafafa",1.1,rand(-40,40),rand(-50,-10),rand(3,5),3);if(fp)fp.lift=10;}
    return r;
  };
  /* no red blood up here: dust, feathers and cloud puffs instead */
  var SKY={"#8bc34a":"#fff9c4","#a5d6a7":"#e1f5fe","#6d4c41":"#90a4ae","#7a1f1a":"#b39ddb","#8b0000":"#ce93d8","#cfd8dc":"#ffffff"};
  var _ap=addParticle;addParticle=function(x,y,color){if(W4Z.fx&&SKY[color])arguments[2]=SKY[color];return _ap.apply(this,arguments);};
  var _ab=addBlood;addBlood=function(){if(W4Z.fx)return;return _ab.apply(this,arguments);};
})();
/* feathers (arpías, Celestia, Grifo) and halo shards (Serafín) */
function w4Feather(x,y,a,spd,dmg,kind){game.projectiles.push({x:x,y:y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,life:2.2,r:kind==="shard"?7:6,dmg:dmg,col:"#fff",w4p:kind||"feather",lift:18,a:a});}
(function(){
  var _up=updateProjectiles;
  updateProjectiles=function(dt){
    if(!w4On()||!game.projectiles)return _up.apply(this,arguments);
    var i,q,p=game.player,a=game.projectiles;
    for(i=a.length-1;i>=0;i--){q=a[i];
      if(q.acid&&!q.w4p){a.splice(i,1);continue;}
      if(!q.w4p)continue;
      q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
      var hitP=p&&!p.dead&&dist(q.x,q.y,p.x,p.y)<p.r+q.r;
      if(q.life<=0||hitP||circleHitSolid(q.x,q.y,q.r||5,"proj")){
        if(hitP)hurtPlayer(p,q.dmg||8);
        if((game.particles||[]).length<150)for(var k=0;k<3;k++)addParticle(q.x,q.y,q.w4p==="shard"?"#fff59d":"#eeeeee",0.3,rand(-60,60),rand(-60,10),rand(2,4),3);
        a.splice(i,1);
      }
    }
    return _up.apply(this,arguments);
  };
  var _pd=plDrawEnemyProj;
  plDrawEnemyProj=function(q){
    if(!q||!q.w4p)return _pd.apply(this,arguments);
    var s=toScreen(q.x,q.y),sc=layout.scale,lift=(q.lift||16)*sc;
    if(typeof softShadowSpr==="function"){ctx.globalAlpha=0.25;ctx.drawImage(softShadowSpr(),s.x-5*sc,s.y-2*sc,10*sc,4*sc);ctx.globalAlpha=1;}
    ctx.save();ctx.translate(s.x,s.y-lift);ctx.rotate(Math.atan2(q.vy*CFG.YSCALE,q.vx));
    if(q.w4p==="shard"){ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr("#ffd54f"),-12*sc,-12*sc,24*sc,24*sc);ctx.globalCompositeOperation="source-over";ctx.drawImage(w4ShardSpr(),-9*sc,-4*sc,18*sc,8*sc);}
    else ctx.drawImage(w4FeatherSpr(),-10*sc,-4*sc,20*sc,8*sc);
    ctx.restore();
  };
})();
var _w4Spr={};
function w4Stamp(k,w,h,fn){if(_w4Spr[k])return _w4Spr[k];var c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);_w4Spr[k]=c;return c;}
function w4FeatherSpr(){return w4Stamp("fe",40,16,function(g){var gr=g.createLinearGradient(0,0,40,0);gr.addColorStop(0,"rgba(200,190,180,0.9)");gr.addColorStop(1,"#ffffff");g.fillStyle=gr;g.beginPath();g.moveTo(2,8);g.quadraticCurveTo(18,0,38,7);g.quadraticCurveTo(18,16,2,8);g.fill();g.strokeStyle="rgba(120,100,90,0.8)";g.lineWidth=1.2;g.beginPath();g.moveTo(1,8);g.lineTo(38,7);g.stroke();});}
function w4ShardSpr(){return w4Stamp("sh",36,16,function(g){var gr=g.createLinearGradient(0,0,36,0);gr.addColorStop(0,"rgba(255,213,79,0.2)");gr.addColorStop(1,"#fffde7");g.fillStyle=gr;g.beginPath();g.moveTo(0,8);g.lineTo(26,2);g.lineTo(36,8);g.lineTo(26,14);g.closePath();g.fill();});}
function w4CloudSpr(){return w4Stamp("cl",128,72,function(g){var i,P=[[30,44,24],[56,32,28],[86,38,26],[104,48,18],[64,50,26],[40,52,18]];for(i=0;i<P.length;i++){var gr=g.createRadialGradient(P[i][0]-4,P[i][1]-6,2,P[i][0],P[i][1],P[i][2]);gr.addColorStop(0,"rgba(255,255,255,0.95)");gr.addColorStop(0.7,"rgba(240,246,255,0.75)");gr.addColorStop(1,"rgba(220,232,255,0)");g.fillStyle=gr;g.beginPath();g.arc(P[i][0],P[i][1],P[i][2],0,7);g.fill();}});}
function w4FogSpr(){return w4Stamp("fog",128,128,function(g){var gr=g.createRadialGradient(64,64,6,64,64,62);gr.addColorStop(0,"rgba(255,182,220,0.75)");gr.addColorStop(0.6,"rgba(244,143,177,0.45)");gr.addColorStop(1,"rgba(244,143,177,0)");g.fillStyle=gr;g.beginPath();g.arc(64,64,62,0,7);g.fill();});}
function w4MoteSpr(){return w4Stamp("mo",16,16,function(g){var gr=g.createRadialGradient(8,8,0,8,8,8);gr.addColorStop(0,"rgba(255,255,240,1)");gr.addColorStop(0.4,"rgba(255,236,170,0.8)");gr.addColorStop(1,"rgba(255,220,120,0)");g.fillStyle=gr;g.fillRect(0,0,16,16);});}
/* lightning bolt polyline (deterministic per seed) */
function w4Bolt(x,y,top,seed,w,col){
  var sc=layout.scale,n=7,i,sd=Math.abs(seed|0)*9301+49297;ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  var pts=[[x+((sd%37)-18)*sc,top]];for(i=1;i<n;i++){sd=(sd*9301+49297)%233280;pts.push([x+((sd/233280)-0.5)*26*sc*(1-i/n),top+(y-top)*i/n]);}pts.push([x,y]);
  ctx.globalCompositeOperation="lighter";ctx.strokeStyle=col||"rgba(129,212,250,0.55)";ctx.lineWidth=(w||6)*sc;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.stroke();
  ctx.strokeStyle="#ffffff";ctx.lineWidth=Math.max(1.5,(w||6)*0.35*sc);ctx.stroke();ctx.restore();
}
/* ---------- custom-drawn creatures: one painting each, cheap hover / squash / tilt ---------- */
function w4DrawZ(z){
  var key=z.w4+"_f",im=W4.spr[key],M=W4_META[key];if(!im||!M)return 0;
  var sc=layout.scale,t=game.time||0,s=toScreen(z.x,z.y),base=31*sc*(CFG.CHAR||1)*(W4Z.H[z.w4]||1)*(z.elite?1.08:1);
  var a=z.dying?clamp(z.deathT*2,0,1):1,sp=z.spawnT>0?clamp(1-z.spawnT/0.65,0,1):1,face=Math.cos(z.aimAng||0)<0?-1:1,lift=(W4Z.fly[z.w4]||0)+(z.lift||0),sx=1,sy=1,rot=0,an=z.anim||0;
  if(z.w4==="w4_querubin"){lift+=Math.sin(t*4+z.x*0.1)*2.5;sy=1+0.04*Math.sin(t*14+z.y);rot=Math.sin(an*1.6)*0.05;}
  else if(z.w4==="w4_duende"){lift+=Math.sin(t*6+z.x)*2;rot=Math.sin(t*9+z.y)*0.06;sx=1+0.05*Math.sin(t*18);if(z.gW>0){sx=1.12;sy=0.9;}}
  else if(z.w4==="w4_gargola"){var g2=Math.sin(an*1.4);sy=1+0.03*g2;rot=g2*0.03;if(z.slW>0){sy=0.86;sx=1.1;}}
  else if(z.w4==="w4_nubarron"){lift+=Math.sin(t*2.2+z.x*0.07)*3;sx=1+0.04*Math.sin(t*3+z.y);sy=1-0.04*Math.sin(t*3+z.y);if(z.cast>0){sx*=1.08;sy*=1.08;}}
  else if(z.w4==="w4_hincha"){var pu=Math.sin(t*5+z.x);lift+=pu*2;sx=1+0.06*pu;sy=1-0.05*pu;
    if(game.player){var dd=dist(z.x,z.y,game.player.x,game.player.y);if(dd<110){var k=1-dd/110;sx=sy=1+0.1*k*Math.abs(Math.sin(t*(10+16*k)));}}}
  else if(z.w4==="w4_arpia"){lift+=Math.sin(t*7+z.x)*3;rot=Math.sin(t*3.3+z.y)*0.06;if(z.swW>0){lift+=6;rot=-0.12;}else if(z.swT>0){rot=0.18;lift-=4;}}
  var h=base*sp,w=h*M.w/M.h;
  if(z.dying){sy*=1-0.3*(1-a);lift+=8*(1-a);}
  if(typeof softShadowSpr==="function"&&a>0.05){var rw=z.r*1.25*sc,k2=1/(1+lift/40);ctx.globalAlpha=0.4*a*k2;ctx.drawImage(softShadowSpr(),s.x-rw*k2,s.y-rw*0.34*k2,rw*2*k2,rw*0.68*k2);}
  if(z.elite||(z.w4==="w4_nubarron"&&z.cast>0)){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.24*a;var gs=h*0.55;ctx.drawImage(glowSpr(z.elite?"#ffeb3b":"#81d4fa"),s.x-gs,s.y-h*0.62-lift*sc,gs*2,gs*1.3);ctx.globalCompositeOperation="source-over";}
  if(sp<1){ctx.globalAlpha=(1-sp)*0.8;var cs=w4CloudSpr(),cw=h*1.1;ctx.drawImage(cs,s.x-cw/2,s.y-cw*0.4,cw,cw*0.56);}
  ctx.globalAlpha=a*(sp<1?sp:1);
  ctx.save();ctx.translate(s.x,s.y-lift*sc);if(rot)ctx.rotate(rot*face);if(face<0)ctx.scale(-1,1);ctx.scale(sx,sy);
  ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);
  if(z.hitFlash>0&&!z.dying){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*0.55;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);}
  ctx.restore();ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  if(z.w4==="w4_gargola"&&z.stone&&!z.dying&&a>0.5){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.12+0.05*Math.sin(t*3);var gg=h*0.45;ctx.drawImage(glowSpr("#e3f2fd"),s.x-gg,s.y-h*0.75-lift*sc,gg*2,gg*1.6);ctx.restore();}
  return 1;
}
(function(){
  var _dz=drawZ;
  drawZ=function(z){if(z&&z.w4&&w4On()&&w4DrawZ(z))return;return _dz.apply(this,arguments);};
})();
/* ---------- hazards: celestial storm strikes and three sky runes (charge -> "Rayo celestial" nova) ---------- */
var W4_RUNES=[[559,296,"Plaza de las Runas",34],[247,128,"Runa del Jardín",24],[850,170,"Runa de la Columnata",24]];
function w4HazInit(){
  W4.runes=W4_RUNES.map(function(v){return{x:v[0],y:v[1],n:v[2],r:v[3],ch:0,cd:0,flash:0};});
  W4.stormT=7;W4.fx=[];
}
function w4HazTick(dt){
  if(!W4.runes)w4HazInit();
  var p=game.player,i,wv=game.wave|0;
  /* storm: from round 4, a lightning strike is called near the hero every few seconds (it hurts creatures too) */
  if(wv>=3&&!game.boss&&!W4.arena){W4.stormT-=dt;if(W4.stormT<=0){W4.stormT=rand(5.5,8.5)-Math.min(2,wv*0.15);var s=w3SpotNear(p.x+rand(-60,60),p.y+rand(-40,40),0,40,8)||{x:p.x,y:p.y};w4Strike(s.x,s.y,28,1.3,Math.round(10+wv*1.4),{hz:1});}}
  for(i=0;i<W4.runes.length;i++){var A=W4.runes[i];A.flash=Math.max(0,A.flash-dt*1.6);
    if(A.cd>0){A.cd-=dt;if(A.cd<=0){A.cd=0;A.ch=0;}continue;}
    var inside=p&&!p.dead&&dist(A.x,A.y,p.x,p.y)<A.r+4;
    A.ch=clamp(A.ch+(inside?dt/1.8*(p.c24Rune?2:1):-dt/1.2),0,1);
    if(inside&&Math.random()<0.4)addParticle(A.x+rand(-A.r,A.r),A.y+rand(-A.r,A.r)*0.6,"#fff59d",0.6,0,rand(-60,-30),rand(2,4),3);
    if(A.ch>=1){A.ch=1;A.cd=p.c24Rune?12:25;A.flash=1;w4Nova(A.x,A.y);}
  }
}
function w4Nova(x,y){
  var R=140,wv=game.wave|0,i,z,d;
  w4Sfx("w4_holy",0.9);shake(9);
  W4.fx.push({k:"nova",x:x,y:y,t:0,max:0.75,R:R});
  for(i=0;i<5;i++){var a=i/5*6.283;W4.fx.push({k:"bolt",x:x+Math.cos(a)*R*0.6,y:y+Math.sin(a)*R*0.4,t:0,max:0.3,seed:i*7+3});}
  for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(z.dead||z.dying)continue;d=dist(z.x,z.y,x,y);if(d>R+z.r)continue;
    hurtZombie(z,Math.round((95+wv*26)*(z.isBoss?0.35:1)),x,1);
    if(!z.isBoss&&d>1){var k=(1-d/(R+z.r))*34;moveWithSlide(z,(z.x-x)/d*k,(z.y-y)/d*k);}}
  for(i=0;i<20;i++){var a2=Math.random()*6.283;addParticle(x+Math.cos(a2)*20,y+Math.sin(a2)*12,i%2?"#fff59d":"#81d4fa",0.7,Math.cos(a2)*250,Math.sin(a2)*160-40,rand(4,7),3);}
  game.message="¡Rayo celestial!";game.messageTimer=1.4;
}
function w4DrawGround(){
  var sc=layout.scale,ys=CFG.YSCALE,t=game.time||0,i,s,o;
  for(i=0;i<W4.fx.length;i++){o=W4.fx[i];
    if(o.k==="fog"){if(!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var fa=clamp(Math.min(o.t/0.3,(o.max-o.t)/0.6),0,1),R=o.r*sc*(1+0.04*Math.sin(t*3+i));
      ctx.globalAlpha=0.85*fa;ctx.drawImage(w4FogSpr(),s.x-R*1.1,s.y-R*ys*1.4,R*2.2,R*2.2*ys);ctx.globalAlpha=0.5*fa;ctx.drawImage(w4FogSpr(),s.x-R*0.7+Math.sin(t*1.7)*6*sc,s.y-R*ys*1.2-6*sc,R*1.4,R*1.4*ys);}
    else if(o.k==="strike"&&!o.done){if(!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var u=clamp(o.t/o.max,0,1),Rr=o.r*sc,bl=0.5+0.5*Math.sin(t*(10+24*u));
      ctx.save();ctx.globalAlpha=0.25+0.35*u;ctx.fillStyle="rgba(129,212,250,"+(0.25+0.3*bl)+")";ctx.beginPath();ctx.ellipse(s.x,s.y,Rr*u,Rr*u*ys,0,0,7);ctx.fill();
      ctx.globalAlpha=0.9;ctx.strokeStyle=o.boss?"#fff59d":"#81d4fa";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,Rr,Rr*ys,0,0,7);ctx.stroke();ctx.restore();}
    else if(o.k==="tele"){if(!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var u2=clamp(o.t/o.max,0,1);ctx.save();ctx.globalAlpha=0.3+0.5*u2;ctx.strokeStyle=o.col||"#ff5252";ctx.lineWidth=2*sc;ctx.setLineDash([5*sc,4*sc]);ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc,o.r*sc*ys,0,0,7);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=0.15+0.25*u2;ctx.fillStyle=o.col||"#ff5252";ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc*u2,o.r*sc*u2*ys,0,0,7);ctx.fill();ctx.restore();}
  }
  ctx.globalAlpha=1;
  if(W4.runes)for(i=0;i<W4.runes.length;i++){o=W4.runes[i];if(!onScreen(o.x,o.y,80))continue;s=toScreen(o.x,o.y);var Rn=o.r*sc,ready=o.cd<=0,pu=0.5+0.5*Math.sin(t*3+i);
    ctx.save();ctx.strokeStyle=ready?"rgba(255,241,118,"+(0.45+0.3*pu)+")":"rgba(120,140,170,0.35)";ctx.lineWidth=2*sc;ctx.setLineDash([5*sc,4*sc]);ctx.lineDashOffset=-t*12;ctx.beginPath();ctx.ellipse(s.x,s.y,Rn,Rn*ys,0,0,7);ctx.stroke();ctx.setLineDash([]);
    if(ready&&o.ch>0){ctx.strokeStyle="#81d4fa";ctx.lineWidth=3.5*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,Rn,Rn*ys,0,-Math.PI/2,-Math.PI/2+o.ch*6.283);ctx.stroke();
      ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.25+0.5*o.ch;var gs=Rn*1.4;ctx.drawImage(glowSpr("#fff176"),s.x-gs,s.y-gs*0.8,gs*2,gs*1.6);}
    if(!ready){var cdu=1-o.cd/(game.player&&game.player.c24Rune?12:25);ctx.strokeStyle="rgba(129,212,250,0.6)";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,Rn*0.6,Rn*0.6*ys,0,-Math.PI/2,-Math.PI/2+cdu*6.283);ctx.stroke();}
    ctx.restore();}
  var p=game.player;if(p&&p.w4slow>t&&!p.dead){s=toScreen(p.x,p.y);ctx.globalAlpha=0.45;ctx.drawImage(w4FogSpr(),s.x-16*sc,s.y-30*sc,32*sc,30*sc);ctx.globalAlpha=1;}
}
function w4DrawOver(){
  var sc=layout.scale,ys=CFG.YSCALE,i,o,s;
  for(i=0;i<W4.fx.length;i++){o=W4.fx[i];
    if(o.k==="strike"&&o.done){if(!onScreen(o.x,o.y,120))continue;s=toScreen(o.x,o.y);var u=1-o.t2/0.32;ctx.globalAlpha=u;w4Bolt(s.x,s.y,s.y-SH*0.7,((o.x*7+o.y*13)|0)+Math.floor(o.t2*30),o.boss?9:6);
      ctx.globalCompositeOperation="lighter";var gs=o.r*2.2*sc;ctx.drawImage(glowSpr("#b3e5fc"),s.x-gs,s.y-gs*0.6,gs*2,gs*1.2);ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;}
    else if(o.k==="bolt"){s=toScreen(o.x,o.y);ctx.globalAlpha=Math.max(0,1-o.t/o.max);w4Bolt(s.x,s.y,s.y-SH*0.6,o.seed+Math.floor(o.t*30),7,"rgba(255,241,118,0.6)");ctx.globalAlpha=1;}
    else if(o.k==="ring"){if(!onScreen(o.x,o.y,o.maxR+40))continue;s=toScreen(o.x,o.y);var ua=1-o.r/o.maxR;ctx.save();ctx.globalAlpha=0.85*ua+0.1;ctx.strokeStyle=o.col;ctx.lineWidth=(4+5*ua)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc,o.r*sc*ys,0,0,7);ctx.stroke();ctx.strokeStyle="rgba(255,255,255,0.7)";ctx.lineWidth=1.5*sc;ctx.stroke();ctx.restore();}
    else if(o.k==="gust"){s=toScreen(o.x,o.y);var ug=o.t/o.max;ctx.save();ctx.globalAlpha=(1-ug)*0.7;ctx.strokeStyle="#e0f7fa";ctx.lineWidth=2.2*sc;for(var k=-2;k<=2;k++){var aa=o.a+k*0.2,r0=(18+120*ug)*sc,r1=r0+28*sc;ctx.beginPath();ctx.moveTo(s.x+Math.cos(aa)*r0,s.y+Math.sin(aa)*r0*ys-12*sc);ctx.quadraticCurveTo(s.x+Math.cos(aa+0.1)*(r0+r1)/2,s.y+Math.sin(aa+0.1)*(r0+r1)/2*ys-16*sc,s.x+Math.cos(aa)*r1,s.y+Math.sin(aa)*r1*ys-12*sc);ctx.stroke();}ctx.restore();}
    else if(o.k==="nova"){s=toScreen(o.x,o.y);var u3=clamp(o.t/o.max,0,1),R=o.R*sc*(0.15+0.85*Math.sqrt(u3));ctx.save();ctx.globalAlpha=(1-u3)*0.9;ctx.strokeStyle="#81d4fa";ctx.lineWidth=(10*(1-u3)+2)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,R,R*ys,0,0,7);ctx.stroke();ctx.strokeStyle="#fff59d";ctx.lineWidth=3*sc;ctx.stroke();
      ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-u3)*0.6;ctx.drawImage(glowSpr("#fff176"),s.x-R,s.y-R*0.9,R*2,R*1.4);ctx.restore();}
  }
}
/* ---------- ambient: drifting cloud wisps (parallax) + golden motes ---------- */
function w4MotesInit(){var a=[],i;for(i=0;i<40;i++)a.push({x:Math.random(),y:Math.random(),s:0.5+Math.random()*1.1,ph:Math.random()*6.283,d:i%3});W4.motes=a;
  W4.wisps=[];for(i=0;i<5;i++)W4.wisps.push({x:Math.random(),y:0.1+Math.random()*0.8,s:0.6+Math.random()*0.8,w:0.22+Math.random()*0.2});return a;}
function w4DrawAmbient(dt){
  if(!game||!game.player)return;
  var A=W4.motes||w4MotesInit(),sc=layout.scale,busy=game.zombies&&game.zombies.length>26,n=busy?22:A.length,i,o,spr=w4MoteSpr();
  if(typeof GFX!=="undefined"&&GFX.q===0)n=Math.min(n,18);
  var cx=(game.camX||0)*sc,cy=(game.camY||0)*sc;
  for(i=0;i<n;i++){o=A[i];var par=0.12+o.d*0.08;
    o.y-=dt*0.02*o.s;o.x+=dt*0.012*o.s;o.ph+=dt*(1.2+o.s);if(o.y<-0.05)o.y+=1.1;if(o.x>1.05)o.x-=1.1;
    var lx=((o.x*SW-cx*par)%SW+SW)%SW+Math.sin(o.ph)*7*sc,ly=((o.y*SH-cy*par)%SH+SH)%SH;
    var r=(0.7+o.s*0.8+o.d*0.4)*sc;ctx.globalAlpha=(0.3+0.35*Math.abs(Math.sin(o.ph*1.7)))*(0.6+0.2*o.d);ctx.drawImage(spr,lx-r*2,ly-r*2,r*4,r*4);}
  if(!(typeof GFX!=="undefined"&&GFX.q===0)){var cs=w4CloudSpr();for(i=0;i<W4.wisps.length;i++){o=W4.wisps[i];o.x+=dt*0.008*o.s;if(o.x>1.3)o.x=-0.4;var ww=SW*o.w,wx=((o.x*SW*1.4-cx*0.35)%(SW*1.7)+SW*1.7)%(SW*1.7)-SW*0.35,wy=((o.y*SH-cy*0.3)%SH+SH)%SH;
    ctx.globalAlpha=0.16;ctx.drawImage(cs,wx,wy,ww,ww*0.56);}}
  ctx.globalAlpha=1;
}
(function(){
  var _pa=plDrawAmbient;
  plDrawAmbient=function(dt){if(w4On()){if(game&&(game.state==="pause"||game.state==="upgrade"))dt=0;return w4DrawAmbient(dt);}return _pa.apply(this,arguments);};
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(w4On()&&game&&game.player)w4DrawGround();return r;};
  var _hds=hellDrawScreen;hellDrawScreen=function(){if(w4On()&&game&&game.player&&(game.state==="playing"||game.state==="pause"||game.state==="dead"))w4DrawOver();return _hds.apply(this,arguments);};
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){
    if(w4On()&&game&&game.player&&game.state==="playing"){w4HazTick(dt);w4FxTick(dt);}
    return _pre.apply(this,arguments);
  };
  var _vk=plVigKey;plVigKey=function(){if(WORLD.cur===4&&!(typeof HELL!=="undefined"&&HELL.active))return"w4";return _vk.apply(this,arguments);};
  if(typeof PL_VIG_PAL!=="undefined")PL_VIG_PAL.w4=["40,70,120","20,30,70",0.06,0.3];
  var _sg=startGame;startGame=function(){var r=_sg.apply(this,arguments);if(WORLD.cur===4){W4.fx=[];w4HazInit();}return r;};
  var _ct=createTitleState;createTitleState=function(){W4.fx=[];W4.want=0;return _ct.apply(this,arguments);};
})();
/* ---------- sounds: synthesized once on first use (no downloads) ---------- */
var W4_SFX={w4_zap:0.5,w4_thunder:1.6,w4_charge:0.6,w4_wind:0.7,w4_whoosh:0.45,w4_screech:0.6,w4_crumble:0.8,w4_holy:1.6,w4_chime:0.9,w4_harp:1.6,w4_portal:1.8,w4_wipe:1.1,
  w4_roar:1.4,w4_choir:2.4,w4_bell:2.2,w4_cage:0.9,w4_laugh:2.0,w4_bark_far:1.4,
  w4d_querubin:0.7,w4d_duende:0.7,w4d_gargola:0.9,w4d_nubarron:1.0,w4d_hincha:0.8,w4d_arpia:0.7,
  w4b_grifo:2.0,w4b_reina:2.2,w4b_nimbor:2.6,w4b_serafin:3.0};
function w4Synth(name,vr){
  var A=audio.ctx;if(!A)return null;vr=vr||1;
  var sr=A.sampleRate,dur=W4_SFX[name]||0.5,n=Math.floor(sr*dur),buf=A.createBuffer(1,n,sr),d=buf.getChannelData(0);
  var i,t,v,f,e,ph=0,ph2=0,lp=0,lp2=0,bp=0,bp2=0,TAU=6.283185307,seed=4242+vr*977+name.length*31;
  var pv=1+(vr-2)*0.07; /* variant pitch */
  function nz(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/1073741824-1;}
  function harm(ph,f,nH,F1,F2,w1,w2){var s=0,k,fk,a;for(k=1;k<=nH;k++){fk=f*k;if(fk>sr/2)break;a=Math.exp(-((fk-F1)*(fk-F1))/(w1*w1))+0.7*Math.exp(-((fk-F2)*(fk-F2))/(w2*w2))+0.1/k;s+=a*Math.sin(ph*k);}return s;}
  for(i=0;i<n;i++){t=i/sr;v=0;var u=t/dur,w0=nz();
    if(name==="w4_zap"){lp+=0.6*(w0-lp);e=Math.exp(-t*9);v=(lp*0.9+(nz()>0.96?w0*2:0))*e+Math.sin(TAU*(90-60*u)*t)*0.6*Math.exp(-t*7);}
    else if(name==="w4_thunder"||name==="w4d_nubarron"){var dth=name==="w4d_nubarron";lp+=(dth?0.08:0.03)*(w0-lp);lp2+=0.4*(w0-lp2);e=Math.min(1,t/0.01)*Math.exp(-t*(dth?3.2:1.6));var cr=Math.exp(-t*14)*lp2*1.4;
      v=(lp*6+cr+Math.sin(TAU*(48-20*u)*t)*0.5*Math.exp(-t*3))*e;if(dth){ph+=TAU*(260*pv-160*u)/sr;v+=harm(ph,260*pv-160*u,8,700,1500,400,600)*0.35*Math.exp(-t*4)*Math.min(1,t/0.02);}}
    else if(name==="w4_charge"){ph+=TAU*(200+900*u)/sr;lp+=0.5*(w0-lp);v=(Math.sin(ph)*0.3+lp*0.25)*Math.min(1,t/0.05)*(1-u);}
    else if(name==="w4_wind"||name==="w4_whoosh"||name==="w4_wipe"){var c0=name==="w4_whoosh"?0.15:0.05;bp+=(c0+0.25*Math.sin(Math.PI*u))*(w0-bp);bp2+=0.5*(bp-bp2);v=(bp-bp2)*3*Math.sin(Math.PI*u);}
    else if(name==="w4_screech"||name==="w4d_arpia"||name==="w4b_reina"){
      var big=name==="w4b_reina",dth2=name==="w4d_arpia";f=(big?900:1500)*pv*(1+0.25*Math.sin(TAU*(big?6:11)*t))*(dth2?1-0.45*u:1-0.15*u)*(big&&t>1.2?0.8:1);ph+=TAU*f/sr;
      v=harm(ph,f,10,big?2200:3000,big?3600:4200,700,900)*0.35;lp+=0.3*(w0-lp);v+=lp*0.15;e=Math.min(1,t/0.02)*Math.exp(-Math.max(0,t-(big?0.6:0.08))/(big?0.7:0.18));v*=e;}
    else if(name==="w4_crumble"||name==="w4d_gargola"){lp+=0.12*(w0-lp);var gr=(nz()>1-0.08*(1-u)?w0*1.4:0);lp2+=0.5*(gr-lp2);e=Math.exp(-t*(name==="w4d_gargola"?3:5));v=(lp*2.2+lp2*2.4)*e+Math.sin(TAU*(70-30*u)*t)*0.5*Math.exp(-t*6);
      if(name==="w4d_gargola"){ph+=TAU*(130*pv-50*u)/sr;v+=harm(ph,130*pv-50*u,12,500,1100,260,400)*0.3*Math.exp(-t*3.5)*Math.min(1,t/0.03);}}
    else if(name==="w4_holy"||name==="w4_choir"){var fb=name==="w4_choir"?220:330,ch=[1,1.26,1.5,2],k,s=0;for(k=0;k<4;k++)s+=Math.sin(TAU*fb*ch[k]*t*(1+0.003*Math.sin(TAU*5*t+k)))*(0.5/(k+1));
      lp+=0.05*(w0-lp);e=Math.min(1,t/(name==="w4_choir"?0.4:0.05))*Math.exp(-Math.max(0,t-(name==="w4_choir"?1.4:0.2))/0.5);v=(s*0.7+lp*(name==="w4_holy"?3:1)*Math.exp(-t*3))*e;}
    else if(name==="w4_chime"||name==="w4_harp"){var notes=name==="w4_harp"?[523,659,784,1047,1319]:[1568,2093],step=name==="w4_harp"?0.12:0.08,s2=0,k2;for(k2=0;k2<notes.length;k2++){var tt=t-k2*step;if(tt>0)s2+=Math.sin(TAU*notes[k2]*tt)*Math.exp(-tt*(name==="w4_harp"?3:5))*(1+0.3*Math.sin(TAU*notes[k2]*2*tt));}v=s2*0.45;}
    else if(name==="w4_bell"){var bf=[220,440*1.19,660*1.05,880*1.5],s3=0,k3;for(k3=0;k3<4;k3++)s3+=Math.sin(TAU*bf[k3]*t)*Math.exp(-t*(1.2+k3*0.8))/(k3+1);v=s3*0.6*Math.min(1,t/0.004);}
    else if(name==="w4_portal"){ph+=TAU*(120+80*Math.sin(TAU*0.7*t))/sr;ph2+=TAU*(181+60*Math.sin(TAU*0.9*t))/sr;lp+=0.04*(w0-lp);v=(Math.sin(ph)*0.35+Math.sin(ph2)*0.25+lp*1.5)*Math.sin(Math.PI*u);}
    else if(name==="w4_cage"){var hit=t<0.02?w0:0;lp+=0.7*(hit-lp);v=lp*2+Math.sin(TAU*1250*t)*0.35*Math.exp(-t*6)+Math.sin(TAU*1780*t)*0.25*Math.exp(-t*8)+(t>0.3&&t<0.33?w0*0.6:0);}
    else if(name==="w4_laugh"){var syl=Math.floor(t/0.2),st=t-syl*0.2,on=st<0.13&&t<1.7?1:0;f=(110-syl*4)*(1+0.1*Math.sin(TAU*4*t));ph+=TAU*f/sr;v=harm(ph,f,14,600,1200,300,500)*0.4*on*Math.sin(Math.PI*Math.min(1,st/0.13));lp+=0.1*(w0-lp);v+=lp*0.4*Math.exp(-t*1.5);}
    else if(name==="w4_bark_far"){var bt=t%0.55,bk=t<1.2?1:0;f=bt<0.025?640+340*(bt/0.025):980-480*Math.min(1,(bt-0.025)/0.13);ph+=TAU*f/sr;var bv=harm(ph,f,8,1500,3000,500,800)*0.3*Math.min(1,bt/0.004)*Math.exp(-Math.max(0,bt-0.02)/0.06)*bk;
      lp+=0.08*(bv-lp);v=lp*1.6+bv*0.2;}
    else if(name==="w4_roar"||name==="w4b_grifo"){var gb=name==="w4b_grifo";f=(gb?240:300)*(1+0.3*Math.sin(TAU*3*t))*(1-0.4*u);ph+=TAU*f/sr;v=harm(ph,f,16,gb?1400:1800,gb?2600:3200,500,700)*0.35;lp+=0.25*(w0-lp);v+=lp*0.35;e=Math.min(1,t/0.05)*Math.exp(-Math.max(0,t-0.5)/(gb?0.6:0.4));v*=e*(1+0.4*Math.sin(TAU*28*t));}
    else if(name==="w4d_querubin"){f=(820*pv)*(1+0.18*Math.sin(TAU*9*t))*(1-0.35*u);ph+=TAU*f/sr;v=harm(ph,f,9,1700,3000,500,800)*0.35*Math.min(1,t/0.01)*Math.exp(-t*4);v+=t>0.25?Math.sin(TAU*2093*t)*0.25*Math.exp(-(t-0.25)*8):0;}
    else if(name==="w4d_duende"){bp+=(0.1+0.2*(1-u))*(w0-bp);v=bp*1.2*Math.sin(Math.PI*Math.min(1,t/0.35));var gs=Math.floor((t-0.25)/0.09),gt=(t-0.25)-gs*0.09;if(t>0.25&&gs<4&&gt<0.06){f=(700*pv)+gs*40;ph+=TAU*f/sr;v+=harm(ph,f,7,1400,2600,400,700)*0.3*Math.sin(Math.PI*gt/0.06);}}
    else if(name==="w4d_hincha"){if(t<0.03)v=w0*1.5*(1-t/0.03);bp+=0.5*(w0-bp);v+=bp*0.35*Math.exp(-t*3)*(t>0.03?1:0);f=(600*pv)*(1-0.6*u);ph+=TAU*f/sr;v+=Math.sin(ph)*(Math.sin(ph*2)>0?0.25:0.15)*(t>0.1?Math.exp(-(t-0.1)*3):0);}
    else if(name==="w4b_nimbor"){lp+=0.02*(w0-lp);f=70*(1-0.3*u);ph+=TAU*f/sr;v=lp*6*Math.exp(-t*0.9)+harm(ph,f,20,400,900,200,300)*0.4*Math.min(1,t/0.1)*Math.exp(-t*1.2);if(t>0.2&&t<0.5&&nz()>0.9)v+=w0;}
    else if(name==="w4b_serafin"){var fs=[220,277,330,440],s4=0,k4;f=1-0.5*u;for(k4=0;k4<4;k4++)s4+=Math.sin(TAU*fs[k4]*f*t)*(0.4/(k4+1));ph+=TAU*(180*f)/sr;var scr=harm(ph,180*f*(1+0.06*Math.sin(TAU*7*t)),16,1600,2800,500,700)*0.35;v=(s4+scr)*Math.min(1,t/0.05)*Math.exp(-Math.max(0,t-0.8)/0.8);}
    d[i]=v;}
  var mx=0;for(i=0;i<n;i++){v=Math.abs(d[i]);if(v>mx)mx=v;}
  if(mx>0){var g=0.9/mx;for(i=0;i<n;i++)d[i]*=g;}
  return buf;
}
function w4Sfx(name,vol,rate){
  try{
    if(!ensureAudio()||!audio.ctx)return;
    if(!audio._baked&&typeof bakeSfxSync==="function")bakeSfxSync();
    if(!audio.sfxBuf)audio.sfxBuf={};
    if(!audio.sfxBuf[name])audio.sfxBuf[name]=w4Synth(name);
    if(rate)playSfxBuf(name,vol==null?0.9:vol,rate);else sfx(name,vol==null?0.9:vol);
  }catch(e){}
}
var W4_BAKE=null;function w4BakeOne(){try{if(!audio.ctx)return 0;if(!audio.sfxBuf)audio.sfxBuf={};if(!W4_BAKE)W4_BAKE=Object.keys(W4_SFX);while(W4_BAKE.length){var k=W4_BAKE.shift();if(!audio.sfxBuf[k]){audio.sfxBuf[k]=w4Synth(k);return 1;}}}catch(e){}return 0;}
/* death voices: each creature its own synthesized voice, 3 variants (pitch / timbre), never the same twice in a row;
   horde caps like the recorded atlas (max 4 W4 voices at once, 110 ms per family) */
var W4DS={act:[],last:{},lastV:{},n:0,by:{}};
function w4DeathVoice(z){
  if(!audio||!audio.ctx||audio.mutedSfx||!audio.sfxG)return 0;
  var fam=z.w4,nm="w4d_"+fam.slice(3),now=audio.ctx.currentTime;
  if(!W4_SFX[nm])return 0;
  if(W4DS.last[fam]&&now-W4DS.last[fam]<0.11)return 0;
  W4DS.act=W4DS.act.filter(function(a){return a.end>now;});if(W4DS.act.length>=4)return 0;
  var v=(W4DS.lastV[fam]|0);v=(v%3)+1;W4DS.lastV[fam]=v;var key=nm+"_"+v;
  if(!audio.sfxBuf)audio.sfxBuf={};if(!audio.sfxBuf[key])audio.sfxBuf[key]=w4Synth(nm,v);
  var vol=0.75*(typeof dsDistVol==="function"?dsDistVol(z):1);playSfxBuf(key,vol,1+(Math.random()-0.5)*0.12);
  W4DS.last[fam]=now;W4DS.act.push({end:now+W4_SFX[nm]});W4DS.n++;W4DS.by[nm]=(W4DS.by[nm]|0)+1;W4DS.lastKey=key;return 1;
}
(function(){
  for(var k in W4_SFX)SFX_BOSS[k]=1;
  var _sa=sfxAllowed;
  sfxAllowed=function(name){if(W4_SFX[name]&&typeof game!=="undefined"&&game&&(game.state==="w4_cine"||game.state==="w4_story"||game.state==="boss_intro"||game.state==="countdown"||game.state==="td_dlg"))return 1;return _sa.apply(this,arguments);};
  var _mt=menuGameTick;menuGameTick=function(dt){_mt.apply(this,arguments);if(WORLD.cur===4&&game&&(game.state==="countdown"||game.state==="upgrade"))w4BakeOne();};
  /* the shared portrait dialogue plays W3 sounds by name: let it play the cloud ones too */
  if(typeof w3Sfx==="function"){var _w3s=w3Sfx;w3Sfx=function(name,vol){if(name&&name.indexOf("w4")===0)return w4Sfx(name,vol);return _w3s.apply(this,arguments);};}
  if(typeof dsDeath==="function"){var _dd=dsDeath;dsDeath=function(z){if(z&&z.w4&&WORLD.cur===4)return w4DeathVoice(z);return _dd.apply(this,arguments);};}
  if(typeof dsCat==="function"){var _dc=dsCat;dsCat=function(z){if(z&&z.w4&&WORLD.cur===4)return "cielo_"+z.w4.slice(3);return _dc.apply(this,arguments);};}
})();
/* ---------- music: the cloud kingdom theme + boss themes (CC0, assets/mus2; loops from report_v24/tools/make_loops_v24.py) ---------- */
var W4_MUS_LEN={w4:27.05125,cielo:76.8,serafin:48.0};
(function(){
  if(typeof V231M==="undefined")return;
  V231M.tr.w4bed={f:"w4",len:W4_MUS_LEN.w4,w:4};
  V231M.tr.b_cielo={f:"cielo",len:W4_MUS_LEN.cielo,w:4,r:3};
  V231M.tr.b_serafin={f:"serafin",len:W4_MUS_LEN.serafin,w:4,r:10};
  var _vw=v231World;v231World=function(){if(typeof WORLD!=="undefined"&&WORLD.cur===4)return 4;return _vw.apply(this,arguments);};
  var _sm=startMusic;startMusic=function(mode){if(typeof WORLD!=="undefined"&&WORLD.cur===4&&mode==="play")mode="w4bed";return _sm.call(this,mode);};
})();
/* ---------- level select: Capítulo 2 opens with the cloud kingdom ---------- */
if(typeof WS231_W!=="undefined")WS231_W[3]={id:"l4",n:4,name:"Mundo 4",sub:"Reino de las Nubes",tag:"Cielo y querubines",c1:"#fff1a8",c2:"#4a8fd8",btn:["#8fd3ff","#3f97e6","#1d5a9e"],mote:"star",lock:"Completa el Capítulo 1"};
(function(){
  if(typeof ws231Img==="function"){var _wi=ws231Img;ws231Img=function(i){if(i===3){var im=W4.mini;if(!im){im=W4.mini=new Image();im.src="assets/env/sky_mini.webp?v=24.0";}if(im.complete&&im.naturalWidth)return im;return W4.img||null;}return _wi.apply(this,arguments);};}
  if(typeof ws231State==="function"){var _ws=ws231State;ws231State=function(i){if(i===3){var a=w4Unlocked(),s=PROF.worlds.w4||{};return {ok:a?1:0,won:(s.wins|0)>0?1:0,wins:s.wins|0,best:s.best|0,isNew:!!PROF.worlds._w3doneNew};}return _ws.apply(this,arguments);};}
})();
function drawLevels(){
  menuBg(0.42);mBack();mTitle("Elige mundo");drawTopBar();
  var s=layout.safe,gap=SW<700?9:14,sep=gap*2.2,hdr=22,top=s.t+50+hdr,bot=SH-s.b-10,c2k=0.92;
  var cw=Math.min(224,(SW-s.l-s.r-24-gap*2-sep)/(3+c2k)),c2w=cw*c2k,ch=Math.min(bot-top,cw*1.8);
  var tot=cw*3+gap*2+sep+c2w,x0=Math.max(s.l+12,(SW-tot)/2),y=top+Math.max(0,(bot-top-ch)/2);
  var t=MENU.t,fs=Math.max(0.78,Math.min(1.15,cw/190));
  if(typeof w2LoadImg==="function"&&!ws231ImgMap(1)&&typeof w2Unlocked==="function"&&w2Unlocked())w2LoadImg();
  if(typeof w3LoadImg==="function"&&!ws231ImgMap(2)&&typeof w3Unlocked==="function"&&w3Unlocked())w3LoadImg();
  if(w4Unlocked()&&!W4.img)w4LoadImg();
  var done=0;for(var i=0;i<3;i++)if(ws231State(i).won)done++;
  var he=enterK(0),hy=y-hdr*0.55;ctx.save();ctx.globalAlpha=he;
  ws235Header(x0,cw*3+gap*2,hy,"CAPÍTULO 1",done+"/3 COMPLETADOS","#ffe08a","rgba(255,214,120,0.75)",fs,0);
  var x2=x0+cw*3+gap*2+sep,ok4=w4Unlocked();
  ws235Header(x2,c2w,hy,"CAPÍTULO 2",ok4?"MÁS MUNDOS PRONTO":null,ok4?"#bfe6ff":"#a9a6b4",ok4?"rgba(160,215,255,0.7)":"rgba(190,190,205,0.55)",fs,ok4?0:1);
  var dx=x2-sep/2,dg=ctx.createLinearGradient(0,y,0,y+ch);dg.addColorStop(0,"rgba(255,255,255,0)");dg.addColorStop(0.5,"rgba(255,255,255,0.22)");dg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=dg;ctx.fillRect(dx-0.75,y+10,1.5,ch-20);
  ctx.restore();
  for(i=0;i<3;i++)ws231Card(i,x0+i*(cw+gap),y,cw,ch,fs,t);
  var sh=t-WS235.shakeT<0.45?Math.sin((t-WS235.shakeT)*60)*6*(1-(t-WS235.shakeT)/0.45):0;
  ws231Card(3,x2+sh,y,c2w,ch,fs,t);
}
(function(){
  var _ma=menuAction;
  menuAction=function(h){
    var st=game&&game.state,id=h&&h.id;
    if(st==="levels"&&id==="l4"){
      if(!w4Unlocked()){WS235.shakeT=MENU.t;try{if(typeof v232Snd==="function")v232Snd("ui_error");else sfx("hurt");}catch(e){}menuToast("🔒 Capítulo 2: completa antes el Capítulo 1 (rescata a Yoshi en el Mundo 3)","#ffd54f");return;}
      if(!w4Ready()){w4LoadImg();try{sfx("click");}catch(e){}menuToast("Cargando el Reino de las Nubes…","#b3e5fc");var n=0;(function wait(){if(w4Ready()){if(game&&game.state==="levels"&&!W4._autoGo){W4._autoGo=1;menuAction(h);W4._autoGo=0;}return;}if(++n<60)setTimeout(wait,200);})();return;}
      WORLD.sel=4;if(PROF.worlds._w3doneNew){delete PROF.worlds._w3doneNew;profSave();}try{sfx("click");sfx("card");}catch(e){}menuGo("heroes");MENU.heroMode="play";return;
    }
    if(st==="levels"&&(id==="l1"||id==="l2"||id==="l3"))W4.want=0;
    return _ma.apply(this,arguments);
  };
})();
/* World 3 won for the first time: the Capítulo 2 card says ¡NUEVO! */
(function(){var _re=profRunEnd;profRunEnd=function(kind){var was=!w4Unlocked();var r=_re.apply(this,arguments);try{if(was&&w4Unlocked()){PROF.worlds._w3doneNew=1;profSave();setTimeout(w4LoadImg,300);}}catch(e){}return r;};})();
/* test hooks */
window.__w4={state:function(){return{sel:WORLD.sel,cur:WORLD.cur,ready:w4Ready(),unlocked:w4Unlocked(),map:map&&map.world,data:MAP_DATA===(typeof W4_DATA!=="undefined"&&W4_DATA)?4:0,fx:W4.fx.length,runes:W4.runes&&W4.runes.map(function(a){return[+a.ch.toFixed(2),Math.round(a.cd)];}),spr:W4.nspr,img:!!W4.img,v:PROF.v,unl:PROF.unl,w4:PROF.worlds.w4,voices:W4DS.n,by:W4DS.by,lastVoice:W4DS.lastKey||null};},
  ready:w4Ready,load:w4LoadImg,select:function(n){WORLD.sel=n;if(n===4)w4LoadImg();},
  unlockAll:function(){PROF.stats.wins=Math.max(1,PROF.stats.wins|0);PROF.worlds.w1done=1;PROF.worlds.w2=PROF.worlds.w2||{};PROF.worlds.w2.wins=Math.max(1,PROF.worlds.w2.wins|0);PROF.worlds.w2done=1;PROF.worlds.w3.wins=Math.max(1,PROF.worlds.w3.wins|0);PROF.worlds.w3.yoshi=Math.max(1,PROF.worlds.w3.yoshi|0);profSave();w4LoadImg();},
  nova:function(){var p=game.player;w4Nova(p.x,p.y);},strike:function(){var p=game.player;w4Strike(p.x,p.y,26,0.6,5);},voice:w4DeathVoice,reset:function(){W4DS.n=0;W4DS.by={};W4DS.last={};W4DS.act=[];}};
