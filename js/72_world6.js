/* v27.0 — CAPÍTULO 2 · NIVEL 3 · MUNDO 6 «LA LUNA REMOTA».
   The Portal del Sol did not lead to the Templo de Jade: it flings the hero to a distant moon. A sixth painted map
   (assets/env/moon.webp + W6_DATA, same 1104x624 grid, traced collision): a cyan portal plaza in the middle, six impact
   craters (impassable), a fallen comm tower, a broken antenna and four crystal fields. Five lunar zombies (W6Z) with
   their own behaviours, procedural animation (low-gravity bob, hop arcs, windup squash, hit flash, crystal shatter) and
   synth death voices; ambient moon dust + shooting stars; original synth music (assets/mus2/w6.mp3 + w6boss.mp3, made
   by report_v270/tools/make_music_w6.py). Round 6: free TROE from a crystal prison. Round 10: SELENOX, EL TITÁN LUNAR
   (3 phases, telegraphed slams / meteors / crystal orbs / gravity well / laser sweep, own song + SFX). Finishing the
   world frees Yoshi: a clean victory screen, never a "to be continued".
   Everything returns to the old code unless WORLD.cur===6. Profile v11 adds PROF.worlds.w6 + PROF.pst.w6 with a
   byte-identical v10 backup (bz_profile_v10_backup). */
var W6={img:null,imgLoading:0,want:0,spr:{},nspr:0,sprLoading:0,fx:[],mini:null,motes:null,stars:null};
var W6_META={"w6_astronauta_f":{"file":"assets/spr/w6_astronauta_f.webp","w":215,"h":320,"fx":0.381,"fy":0.992,"hx":0.9,"hy":0.55,"ex":0.55,"ey":0.3},"w6_saltador_f":{"file":"assets/spr/w6_saltador_f.webp","w":220,"h":300,"fx":0.398,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.65,"ey":0.35},"w6_coloso_f":{"file":"assets/spr/w6_coloso_f.webp","w":321,"h":360,"fx":0.492,"fy":0.992,"hx":0.9,"hy":0.6,"ex":0.6,"ey":0.2},"w6_lanzador_f":{"file":"assets/spr/w6_lanzador_f.webp","w":223,"h":320,"fx":0.419,"fy":0.992,"hx":0.2,"hy":0.2,"ex":0.6,"ey":0.25},"w6_cristal_f":{"file":"assets/spr/w6_cristal_f.webp","w":198,"h":310,"fx":0.402,"fy":0.992,"hx":0.9,"hy":0.55,"ex":0.55,"ey":0.3},"w6_selenox_f":{"file":"assets/spr/w6_selenox_f.webp","w":431,"h":446,"fx":0.41,"fy":0.992,"hx":0.9,"hy":0.5,"ex":0.62,"ey":0.22},"w6_selenox_atk_f":{"file":"assets/spr/w6_selenox_atk_f.webp","w":447,"h":446,"fx":0.43,"fy":0.992,"hx":0.9,"hy":0.2,"ex":0.6,"ey":0.22},"w6_selenox_roar_f":{"file":"assets/spr/w6_selenox_roar_f.webp","w":443,"h":446,"fx":0.428,"fy":0.992,"hx":0.9,"hy":0.4,"ex":0.6,"ey":0.2}};
function w6LoadSpr(){
  if(W6.sprLoading)return;W6.sprLoading=1;
  if(typeof w3LoadSpr==="function")w3LoadSpr(); /* Yoshi (story) */
  Object.keys(W6_META).forEach(function(k){var tries=0;function go(){var im=new Image();im.onload=function(){if(!W6.spr[k]){W6.spr[k]=im;W6.nspr++;
    if(typeof W3!=="undefined"&&!W3_META[k]){W3_META[k]=W6_META[k];W3.spr[k]=im;W3.nspr++;}}};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src=W6_META[k].file+"?v=27.0"+(tries?"&r="+tries:"");}go();});
}
function w6LoadImg(){
  w6LoadSpr();if(typeof troeLoad==="function")troeLoad();
  if(W6.img||W6.imgLoading)return;W6.imgLoading=1;
  var tries=0;function go(){try{var im=new Image();im.onload=function(){W6.img=im;W6.imgLoading=0;};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);else W6.imgLoading=0;};im.src="assets/env/moon.webp?v=27.0"+(tries?"&r="+tries:"");}catch(e){W6.imgLoading=0;}}go();
}
function w6Ready(){return !!(W6.img&&W6.nspr>=Object.keys(W6_META).length&&typeof W6_DATA!=="undefined");}
/* ---------- save: profile v11 (Mundo 6), versioned with a backup ---------- */
PROF_DEF.v=11;
function profMigrate11(p){
  if(!p)return p;
  if((p.v|0)<11){
    try{var raw=typeof BZ_PROF_RAW!=="undefined"&&BZ_PROF_RAW?JSON.parse(BZ_PROF_RAW):null;if(!localStorage.getItem("bz_profile_v10_backup"))lsSet("bz_profile_v10_backup",raw&&(raw.v|0)===10?raw:JSON.parse(JSON.stringify(p)));}catch(e){}
    p.v=11;p._migratedFrom10=Date.now();
  }
  if(!p.worlds||typeof p.worlds!=="object")p.worlds={w1done:0};
  var w6=p.worlds.w6;if(!w6||typeof w6!=="object")w6=p.worlds.w6={runs:0,wins:0,best:0,heroWins:{},bosses:{},yoshi:0};
  if(!w6.heroWins||typeof w6.heroWins!=="object")w6.heroWins={};if(!w6.bosses||typeof w6.bosses!=="object")w6.bosses={};
  if(typeof w6.yoshi!=="number")w6.yoshi=0;
  if(p.pst&&typeof p.pst==="object"&&typeof w3PstWorld==="function"){var o=p.pst.w6,d=w3PstWorld(),f;if(!o||typeof o!=="object")o=p.pst.w6=d;for(f in d)if(o[f]==null||typeof o[f]!==typeof d[f])o[f]=d[f];}
  if(!p.unl||typeof p.unl!=="object")p.unl={};
  if(!p.cine||typeof p.cine!=="object")p.cine={};
  return p;
}
PROF=profMigrate11(PROF);profSave();
(function(){var _pl=profLoad;profLoad=function(){_pl();PROF=profMigrate11(PROF);return PROF;};})();
function w6Unlocked(){var w=PROF&&PROF.worlds,w5=w&&w.w5;return !!(w5&&((w5.wins|0)>0||(w5.yoshi|0)>0))||!!(PROF&&PROF._dev);}
if(w6Unlocked())setTimeout(w6LoadImg,4600);
function w6On(){return typeof WORLD!=="undefined"&&(WORLD.cur===6||W6.want)&&!(typeof HELL!=="undefined"&&HELL.active);}
/* ---------- map swap (same trick as Worlds 3-5) ---------- */
(function(){
  var _bm=buildMap;
  buildMap=function(seed){
    if(typeof HELL!=="undefined"&&HELL.building)return _bm.apply(this,arguments);
    if(typeof ART!=="undefined"&&W6.img&&ART.arena===W6.img){ART.arena=(typeof WF!=="undefined"&&WF.w1Img)||W3.w1Img||WORLD.w1Img||ART.arena;}
    if(!(W6.want||WORLD.cur===6)||typeof W6_DATA==="undefined"||!W6.img){if(MAP_DATA===(typeof W6_DATA!=="undefined"&&W6_DATA)&&WORLD.w1===W6_DATA)WORLD.w1=null;return _bm.apply(this,arguments);}
    if(!WORLD.w1&&MAP_DATA!==W6_DATA&&MAP_DATA!==(typeof W5_DATA!=="undefined"&&W5_DATA)&&MAP_DATA!==(typeof W3_DATA!=="undefined"&&W3_DATA)&&MAP_DATA!==(typeof W4_DATA!=="undefined"&&W4_DATA))WORLD.w1=(typeof HELL!=="undefined"&&HELL.island)||MAP_DATA;
    var sv=WORLD.w1,svI=WORLD.w1Img,sw3=W3.want,sw4=typeof W4!=="undefined"?W4.want:0,sw5=typeof W5!=="undefined"?W5.want:0;W3.want=0;if(typeof W4!=="undefined")W4.want=0;if(typeof W5!=="undefined")W5.want=0;
    WORLD.w1=W6_DATA;WORLD.w1Img=W6.img;ART.arena=W6.img;
    try{var r=_bm.apply(this,arguments);}finally{WORLD.w1=sv;WORLD.w1Img=svI;W3.want=sw3;if(typeof W4!=="undefined")W4.want=sw4;if(typeof W5!=="undefined")W5.want=sw5;}
    MAP_DATA=W6_DATA;ART.arena=W6.img;if(map){map.world=6;map.chunks={};map.dirty=1;}
    return r;
  };
  var _sg=startGame;
  startGame=function(){
    var go6=WORLD.sel===6&&w6Unlocked()&&w6Ready();
    if(!go6){W6.want=0;return _sg.apply(this,arguments);}
    W6.want=1;W6.fx=[];
    if(typeof EVENT_DEFS!=="undefined"&&EVENT_DEFS.tesoro)EVENT_DEFS.tesoro.banner="¡Tesoro en los cráteres!";
    try{var r=_sg.apply(this,arguments);}finally{W6.want=0;}
    WORLD.cur=6;if(map)map.world=6;
    return r;
  };
  var _roi=ruinOccItems;ruinOccItems=function(list){if(WORLD.cur===6||W6.want)return;return _roi.apply(this,arguments);};
  var _hop=hellOpenPortal;hellOpenPortal=function(){if(w6On()&&typeof _hellStartWave==="function")return _hellStartWave(9);return _hop.apply(this,arguments);};
  var _tr=terrR;terrR=function(ent,rad){var r=_tr.apply(this,arguments);if(WORLD.cur===6&&ent&&ent.type&&(!ent.isBoss||ent.w6b)&&game&&ent!==game.player&&r>12)return 12;return r;};
  /* graphics layer: World 6 gets its own grade id (7: id 6 is the jungle) */
  if(typeof g24W==="function"){var _gw=g24W;g24W=function(){if(typeof WORLD!=="undefined"&&WORLD.cur===6&&!(typeof HELL!=="undefined"&&HELL.active))return 7;return _gw.apply(this,arguments);};}
  if(typeof G24_GRADE!=="undefined")G24_GRADE[7]={top:"rgba(180,210,255,0.08)",bot:"rgba(14,8,40,0.2)",vig:0.3,beam:"rgba(200,230,255,0.08)",tint:"rgba(20,16,60,0.05)"};
  if(typeof G24_ASH!=="undefined")G24_ASH[7]=["#b0bec5","#78909c","#d1c4e9"];
  if(typeof G24_DEC!=="undefined")G24_DEC[7]=["#3a3550","#2a2440","#4b4466"];
  if(typeof TX!=="undefined"&&TX.acc)TX.acc[7]="#80deea";
  if(typeof wfWorldImg==="function"){var _wfw=wfWorldImg;wfWorldImg=function(){var c=(typeof WORLD!=="undefined"&&WORLD.cur)|0;if((c===6||W6.want)&&!(typeof HELL!=="undefined"&&HELL.active))return W6.img||null;return _wfw.apply(this,arguments);};}
})();
/* ---------- area names ---------- */
var W6_ZN={S:"Plaza del Portal",R:"Torre Caída",V:"Antena Rota",A:"Campo de Cristales",D:"Mar de la Tranquilidad"};
function w6Zone(x,y){var I=(typeof W6_DATA!=="undefined"&&W6_DATA.islands)||{},k;for(k in W6_ZN)if(I[k]&&w3InPoly(x,y,I[k]))return k;return null;}
(function(){
  var _za=zoneAt;
  zoneAt=function(x,y){
    if(WORLD.cur!==6||(typeof HELL!=="undefined"&&HELL.active))return _za.apply(this,arguments);
    var k=w6Zone(x,y);if(k)return {k:"path",name:W6_ZN[k]};
    var t=sampleType(x,y);if(t===1)return {k:"pond",name:"Cráter"};
    return {k:"path",name:x>552?"Ladera Este":"Ladera Oeste"};
  };
})();
/* ---------- progress: W6 runs tracked apart ---------- */
(function(){
  var _re=profRunEnd;
  profRunEnd=function(kind){
    var g=game,p=g&&g.player;
    if(WORLD.cur!==6||!p)return _re.apply(this,arguments);
    var win=kind==="victory"||kind==="hell",first=!g._pstRec,r;
    var st=PROF.stats,keep={wins:st.wins,bestRound:st.bestRound,hell:st.hell,hw:JSON.parse(JSON.stringify(st.heroWins||{}))},round=(g.wave|0)+1,tm=Math.max(0,(g.time||0)-(MENU.runT0||0));
    if(first)g._pstRec={w:6,hero:p.hero,kills:0,round:0,time:0,bosses:0,win:1,coins:0,xp:0,_ph:1};
    var counted=!MENU.runDone;
    r=_re.call(this,win?"victory":kind);
    st.wins=keep.wins;st.bestRound=keep.bestRound;st.hell=keep.hell;st.heroWins=keep.hw;
    if(counted){var w=PROF.worlds.w6;w.runs=(w.runs|0)+1;w.best=Math.max(w.best|0,win?10:round);if(win){w.wins=(w.wins|0)+1;w.heroWins[p.hero]=(w.heroWins[p.hero]|0)+1;}}
    if(g._pstRec._ph){var L=MENU.lastRun||{};g._pstRec={w:6,hero:p.hero,kills:g.kills|0,round:win?10:round,time:tm,bosses:g._bossK|0,win:win?1:0,coins:L.coins|0,xp:L.xp|0};try{w3PstAdd(g._pstRec);}catch(e){}}
    profSave();return r;
  };
})();
/* ---------- the five lunar zombies ---------- */
var W6Z={
  map:{normal:"w6_astronauta",fast:"w6_saltador",tank:"w6_coloso",spitter:"w6_lanzador",exploder:"w6_cristal",jumper:"w6_saltador",mini:"w6_saltador",crawler:"w6_astronauta",armored:"w6_coloso",screamer:"w6_astronauta",splitter:"w6_cristal"},
  names:{normal:"Astronauta zombi",fast:"Saltador lunar",tank:"Coloso de cráter",spitter:"Lanzador cósmico",exploder:"Zombi cristalino"},
  banner:{fast:1,tank:1,spitter:1,exploder:1},
  H:{w6_astronauta:1.02,w6_saltador:0.92,w6_coloso:1.3,w6_lanzador:1.0,w6_cristal:0.98},
  unlocks:[["fast"],["spitter"],[],["exploder"],["tank"],[],[],[],[],["boss"]],
  fx:0
};
function w6zDress(z){
  if(!w6On()||!z||!z.look||z.look.kind!=="zombie"||!w6Ready())return 0;
  var k=W6Z.map[z.type];if(!k)return 0;
  z.look.w6=k;z.w6=k;z.look.tint=null;z.look.w3=null;z.w3=null;z.look.w4=null;z.w4=null;z.look.w5=null;z.w5=null;z.ph6=Math.random()*6.283;
  if(k==="w6_saltador"){z.hpCd=rand(1.2,2.4);z.hpW=0;z.hpT=0;z.leapCd=1e9;}
  else if(k==="w6_coloso"){z.hp=Math.round(z.hp*1.12);z.maxHp=z.hp;z.slCd=rand(2.6,4);z.slW=0;z.slT=0;}
  else if(k==="w6_lanzador"){z.spitCd=1e9;z.gCd=rand(1.8,2.8);z.keep=125;}
  else if(k==="w6_astronauta"){z.jetCd=rand(3,6);}
  return 1;
}
(function(){
  var _sz=spawnZombie;spawnZombie=function(){var z=_sz.apply(this,arguments);w6zDress(z);return z;};
  var _ae=artEntry;
  artEntry=function(look,dir,pose){
    if(look&&look.w6&&ART.ready){var nm=look.w6+"_f",img=W6.spr[nm],meta=W6_META[nm];
      if(img&&img.width){var fl=(dir<=1||dir===7)?1:(dir>=3&&dir<=5)?-1:1;return{img:img,meta:meta,flip:fl<0,key:look.w6,name:nm};}}
    return _ae.apply(this,arguments);
  };
  var _pw=poolForWave;
  poolForWave=function(idx){
    if(!w6On()||!w6Ready())return _pw.apply(this,arguments);
    var pool=["normal"],w,i,u;for(w=0;w<=idx&&w<W6Z.unlocks.length;w++){u=W6Z.unlocks[w];for(i=0;i<u.length;i++)if(u[i]!=="boss"&&pool.indexOf(u[i])<0)pool.push(u[i]);}
    return pool;
  };
  var _sw=startWave;
  startWave=function(idx){
    if(!w6On()||!w6Ready())return _sw.apply(this,arguments);
    var keep=WAVE_UNLOCKS;WAVE_UNLOCKS=W6Z.unlocks;
    try{return _sw.apply(this,arguments);}finally{WAVE_UNLOCKS=keep;}
  };
  var _an=announceNewZombie;
  announceNewZombie=function(type,elite){
    if(!w6On()||elite||!W6Z.names[type])return _an.apply(this,arguments);
    if(!game)return;if(!game.seenTypes)game.seenTypes={};if(game.seenTypes[type])return;game.seenTypes[type]=1;
    if(!W6Z.banner[type])return;game.banner="NUEVO ZOMBI LUNAR: "+W6Z.names[type].toUpperCase();game.bannerT=2.8;
  };
  var _zw=zLegWarm;zLegWarm=function(){if(WORLD.cur===6)return;return _zw.apply(this,arguments);};
  var _ath=artTargetH;artTargetH=function(look,sc){if(look&&look.w6)return 31*sc*(CFG.CHAR||1)*(W6Z.H[look.w6]||1)*(look.elite?1.08:1);return _ath.apply(this,arguments);};
  var _tsm=terrainSpeedMul;terrainSpeedMul=function(x,y){var m=_tsm.apply(this,arguments),p=game&&game.player;if(p&&WORLD.cur===6&&x===p.x&&y===p.y&&p.w6slow>(game.time||0))m*=0.55;return m;};
})();
/* ---------- shared fx: meteors, shock rings, gravity wells, telegraphs, lines, laser ---------- */
function w6Strike(x,y,r,delay,dmg,o){o=o||{};var f={k:"strike",x:x,y:y,r:r||26,t:0,max:delay||1.1,dmg:dmg||10,boss:o.boss?1:0,hz:o.hz?1:0,snd:o.snd==null?1:o.snd,rot:Math.random()*6.283};W6.fx.push(f);return f;}
function w6Ring(x,y,vr,maxR,dmg,col,push){W6.fx.push({k:"ring",x:x,y:y,r:8,vr:vr,maxR:maxR,dmg:dmg,col:col||"#b388ff",t:0,push:push||0});}
function w6Well(x,y,r,life,pull){W6.fx.push({k:"well",x:x,y:y,r:r,t:0,max:life,tick:0,pull:pull||40});var n=0,i;for(i=0;i<W6.fx.length;i++)if(W6.fx[i].k==="well")n++;if(n>6){for(i=0;i<W6.fx.length;i++)if(W6.fx[i].k==="well"){W6.fx.splice(i,1);break;}}}
function w6Tele(x,y,r,max,col){W6.fx.push({k:"tele",x:x,y:y,r:r,t:0,max:max,col:col||"#80deea"});}
function w6LineFx(x,y,a,len,w,max,col){W6.fx.push({k:"line",x:x,y:y,a:a,len:len,w:w,t:0,max:max,col:col||"#b388ff"});}
function w6FxTick(dt){
  var p=game.player,i,o,j,z,t=game.time||0;if(!p)return;
  for(i=W6.fx.length-1;i>=0;i--){o=W6.fx[i];o.t+=dt;
    if(o.k==="strike"){
      if(!o.done&&o.t>=o.max){o.done=1;o.t2=0;
        if(!p.dead&&dist(p.x,p.y,o.x,o.y)<o.r+p.r*0.5){hurtPlayer(p,o.dmg);floatText(p.x,p.y-26,"¡METEORITO!","#ffab91");}
        for(j=0;j<TR.turs.length;j++){var T=TR.turs[j];if(!T.dead&&dist(T.x,T.y,o.x,o.y)<o.r+10)troeTurretHurt(T,o.dmg*1.5,null);}
        if(o.hz)for(j=0;j<game.zombies.length;j++){z=game.zombies[j];if(z.dead||z.dying||z.isBoss)continue;if(dist(z.x,z.y,o.x,o.y)<o.r+z.r*0.5)hurtZombie(z,Math.round(60+(game.wave|0)*14),o.x,1);}
        if(o.snd&&onScreen(o.x,o.y,60))w6Sfx("w6_meteor",o.boss?0.6:0.45,0.9+Math.random()*0.2);shake(o.boss?4:2.5);
        if((game.particles||[]).length<150)for(j=0;j<8;j++)addParticle(o.x,o.y,j%3===0?"#ffab91":j%2?"#b0bec5":"#d1c4e9",0.6,rand(-130,130),rand(-170,-30),rand(3,6),3);}
      if(o.done){o.t2+=dt;if(o.t2>0.45)W6.fx.splice(i,1);}}
    else if(o.k==="ring"){var pr=o.r;o.r+=o.vr*dt;var dp=dist(p.x,p.y,o.x,o.y);
      if(!o.hit&&o.dmg>0&&dp>pr-p.r-6&&dp<o.r+p.r&&!(p.lift>12)){o.hit=1;hurtPlayer(p,o.dmg);if(o.push&&dp>1){var pa=Math.atan2(p.y-o.y,p.x-o.x);moveWithSlide(p,Math.cos(pa)*o.push,Math.sin(pa)*o.push);}}
      if(o.r>=o.maxR)W6.fx.splice(i,1);}
    else if(o.k==="well"){o.tick-=dt;var dw=dist(p.x,p.y,o.x,o.y);
      if(!p.dead&&dw<o.r*1.6&&dw>4&&o.t>0.25){var pa2=Math.atan2(o.y-p.y,o.x-p.x),k=(1-dw/(o.r*1.6));moveWithSlide(p,Math.cos(pa2)*o.pull*k*dt,Math.sin(pa2)*o.pull*k*dt);}
      if(!p.dead&&dw<o.r){p.w6slow=t+0.3;if(o.tick<=0){o.tick=0.6;var inv=p.invuln;p.invuln=0;hurtPlayer(p,Math.max(2,Math.round(2+(game.wave|0)*0.3)));p.invuln=Math.max(p.invuln||0,inv||0);}}
      if(o.t>=o.max)W6.fx.splice(i,1);}
    else if(o.k==="vortex"){var b=game.boss;if(b&&!b.dying){o.x=b.x;o.y=b.y;}var dv=dist(p.x,p.y,o.x,o.y);
      if(!p.dead&&dv>30&&dv<330){var va=Math.atan2(o.y-p.y,o.x-p.x),ku=clamp(o.t/0.4,0,1);moveWithSlide(p,Math.cos(va)*o.pull*ku*dt,Math.sin(va)*o.pull*ku*dt);}
      if((game.particles||[]).length<140&&Math.random()<0.6){var ra=Math.random()*6.283,rr=rand(90,200),pp=addParticle(o.x+Math.cos(ra)*rr,o.y+Math.sin(ra)*rr*0.6,Math.random()<0.5?"#b388ff":"#80deea",0.5,-Math.cos(ra)*rr*1.6,-Math.sin(ra)*rr,rand(2,4),2);if(pp)pp.lift=10;}
      if(o.t>=o.max)W6.fx.splice(i,1);}
    else if(o.k==="laser"){var u=clamp(o.t/o.max,0,1),a=o.a0+(o.a1-o.a0)*smooth01(u);o.a=a;o.cd-=dt;
      var dx=p.x-o.x,dy=p.y-o.y,al=dx*Math.cos(a)+dy*Math.sin(a),pe=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));
      if(o.cd<=0&&al>0&&al<o.len&&pe<o.w+p.r*0.6&&!p.dead){o.cd=0.45;hurtPlayer(p,o.dmg);floatText(p.x,p.y-26,"¡LÁSER!","#80deea");}
      for(j=0;j<TR.turs.length;j++){var T2=TR.turs[j];if(T2.dead)continue;var tx=T2.x-o.x,ty=T2.y-o.y,tal=tx*Math.cos(a)+ty*Math.sin(a),tpe=Math.abs(-tx*Math.sin(a)+ty*Math.cos(a));if(tal>0&&tal<o.len&&tpe<o.w+10)troeTurretHurt(T2,o.dmg*2*dt*3,null);}
      if(o.t>=o.max)W6.fx.splice(i,1);}
    else if(o.t>=(o.max||0.6))W6.fx.splice(i,1);
  }
}
/* ---------- enemy behaviours ---------- */
(function(){
  var _uz=updateZombies;
  updateZombies=function(dt){
    if(!w6On())return _uz.apply(this,arguments);
    var zs=game.zombies,p=game.player,i,z,d,a,parts=(game.particles||[]).length;
    for(i=0;i<zs.length;i++){z=zs[i];if(z.dead||z.dying||!z.w6||!p||z.spawnT>0)continue;
      d=dist(z.x,z.y,p.x,p.y);if(z._sp0==null)z._sp0=z.speed;
      if(z.w6==="w6_saltador"){
        /* lunar hopper: crouches, then a long low-gravity leap at the hero, lands with a dust puff */
        if(z.hpT>0){z.hpT-=dt;var u=1-z.hpT/0.62;moveWithSlide(z,Math.cos(z.hpA)*260*CFG.SPD*dt,Math.sin(z.hpA)*260*CFG.SPD*dt);z.lift=Math.sin(u*Math.PI)*34;
          if(parts<140&&Math.random()<0.4){var jp=addParticle(z.x+rand(-4,4),z.y,"#80deea",0.35,rand(-20,20),rand(10,40),rand(2,4),2);if(jp)jp.lift=z.lift*0.8;}
          if(z.hpT<=0){z.lift=0;z.speed=z._sp0;w6Ring(z.x,z.y,170,34,0,"#cfd8dc",0);if(!z.hpBit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+10){z.hpBit=1;hurtPlayer(p,Math.max(3,Math.round(z.damage*0.9)));}if(onScreen(z.x,z.y,30)&&Math.random()<0.5)w6Sfx("w6_land",0.22,1.2);}}
        else if(z.hpW>0){z.hpW-=dt;z.speed=0.0001;if(z.hpW<=0){z.hpT=0.62;z.hpBit=0;z.hpA=Math.atan2(p.y+(p.vy||0)*0.3-z.y,p.x+(p.vx||0)*0.3-z.x);if(onScreen(z.x,z.y,30)&&Math.random()<0.6)w6Sfx("w6_hop",0.25,1+Math.random()*0.2);}}
        else{z.hpCd-=dt;if(z.hpCd<=0&&d<170&&d>45&&!(z.stun>0)){z.hpW=0.32;z.hpCd=rand(2.0,3.2);}}
      }else if(z.w6==="w6_coloso"){
        /* crater colossus: raises both fists (telegraph ring), then slams the ground: a shockwave ring */
        if(z.slT>0){z.slT-=dt;if(z.slT<=0){z.speed=z._sp0;}}
        else if(z.slW>0){z.slW-=dt;z.speed=0.0001;if(z.slW<=0){z.slT=0.35;w6Ring(z.x,z.y,230,95,Math.round(z.damage*1.1),"#d1c4e9",22);shake(4);if(onScreen(z.x,z.y,40))w6Sfx("w6_slam",0.45,1.15);
          if(parts<140)for(var q=0;q<8;q++)addParticle(z.x+rand(-14,14),z.y,q%2?"#b0bec5":"#9575cd",0.5,rand(-110,110),rand(-80,-10),rand(3,6),3);}}
        else{z.slCd-=dt;if(z.slCd<=0&&d<105){z.slW=0.72;z.slCd=rand(3.6,5);w6Tele(z.x,z.y,95,0.72,"#b39ddb");}}
      }else if(z.w6==="w6_lanzador"){
        /* cosmic lobber: keeps its distance and lobs violet orbs that open a small gravity well */
        z.spitCd=1e9;
        if(d<z.keep-20){a=Math.atan2(z.y-p.y,z.x-p.x);moveWithSlide(z,Math.cos(a)*z._sp0*0.8*dt,Math.sin(a)*z._sp0*0.8*dt);z.speed=0.0001;}else z.speed=d>z.keep+30?z._sp0:0.0001;
        z.gCd-=dt;if(z.gCd<=0&&d<290){z.gCd=rand(2.6,3.6);z.cast=0.4;w6Orb(z.x,z.y-12,p.x+(p.vx||0)*0.3,p.y+(p.vy||0)*0.3,Math.max(5,Math.round(z.damage*0.8)));w6Sfx("w6_orb",0.32,0.95+Math.random()*0.1);}
        if(z.cast>0)z.cast-=dt;
      }else if(z.w6==="w6_astronauta"){
        /* stranded astronaut: every few seconds a short jetpack burst forward */
        z.jetCd-=dt;if(z.jetT>0){z.jetT-=dt;a=Math.atan2(p.y-z.y,p.x-z.x);moveWithSlide(z,Math.cos(a)*120*CFG.SPD*dt,Math.sin(a)*120*CFG.SPD*dt);z.lift=Math.sin((1-z.jetT/0.45)*Math.PI)*8;
          if(parts<140&&Math.random()<0.5){var jq=addParticle(z.x-Math.cos(a)*6,z.y,"#ffcc80",0.3,-Math.cos(a)*40,20,rand(2,3),2);if(jq)jq.lift=z.lift+10;}if(z.jetT<=0)z.lift=0;}
        else if(z.jetCd<=0&&d<220&&d>60){z.jetCd=rand(4,7);z.jetT=0.45;}
      }
    }
    return _uz.apply(this,arguments);
  };
  var _hz=hurtZombie;
  hurtZombie=function(z,dmg){
    if(!w6On()||!z||!z.w6)return _hz.apply(this,arguments);
    W6Z.fx=1;try{return _hz.apply(this,arguments);}finally{W6Z.fx=0;}
  };
  var _kz=killZombie;
  killZombie=function(z){
    if(!w6On()||!z||!z.w6)return _kz.apply(this,arguments);
    if(z.dying||z.dead)return;
    W6Z.fx=1;try{var r=_kz.apply(this,arguments);}finally{W6Z.fx=0;}
    if(z.w6==="w6_cristal"){var n0=7,o0=Math.random()*6.283;for(var s=0;s<n0;s++)w6Shard(z.x,z.y-10,o0+s/n0*6.283,150,Math.max(4,Math.round(z.damage*0.55)));w6Sfx("w6d_cristal",0.5);
      for(var q=0;q<10&&(game.particles||[]).length<150;q++)addParticle(z.x+rand(-10,10),z.y-rand(4,30),q%2?"#b388ff":"#e1bee7",0.9,rand(-120,120),rand(-140,-20),rand(3,6),3);}
    var n=(game.particles||[]).length<110?5:2,c=z.w6==="w6_coloso"?"#9575cd":z.w6==="w6_lanzador"?"#ce93d8":z.w6==="w6_saltador"?"#80deea":"#b0bec5";
    for(var k=0;k<n;k++)addParticle(z.x+rand(-8,8),z.y-rand(4,26),c,0.8,rand(-60,60),rand(-80,-20),rand(4,8),3);
    z.w6dust=1;
    return r;
  };
  /* lunar blood: violet ichor and moon dust */
  var LB={"#8bc34a":"#b39ddb","#a5d6a7":"#d1c4e9","#7a1f1a":"#5e35b1","#8b0000":"#4527a0"};
  var _ap=addParticle;addParticle=function(x,y,color){if(W6Z.fx&&LB[color])arguments[2]=LB[color];return _ap.apply(this,arguments);};
})();
/* violet orbs (lanzador), crystal shards (cristal + Selenox), boss orbs */
function w6Orb(x,y,tx,ty,dmg){var a=Math.atan2(ty-y,tx-x),d=Math.min(270,dist(x,y,tx,ty)),T=Math.max(0.55,d/220);game.projectiles.push({x:x,y:y,vx:Math.cos(a)*d/T,vy:Math.sin(a)*d/T,life:T,T:T,r:6,dmg:dmg,col:"#b388ff",w6p:"orb",lift:18,a:a});}
function w6Shard(x,y,a,spd,dmg){game.projectiles.push({x:x,y:y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,life:1.3,r:6,dmg:dmg,col:"#fff",w6p:"shard",lift:16,a:a});}
function w6BOrb(x,y,a,spd,dmg){game.projectiles.push({x:x,y:y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,life:2.6,r:8,dmg:dmg,col:"#fff",w6p:"borb",lift:20,a:a});}
(function(){
  var _up=updateProjectiles;
  updateProjectiles=function(dt){
    if(!w6On()||!game.projectiles)return _up.apply(this,arguments);
    var i,q,p=game.player,a=game.projectiles;
    for(i=a.length-1;i>=0;i--){q=a[i];
      if(q.acid&&!q.w6p){a.splice(i,1);continue;}
      if(!q.w6p)continue;
      q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
      if(q.w6p==="orb"){var u=1-q.life/q.T;q.lift=18+Math.sin(u*Math.PI)*46;
        if(q.life<=0){w6Well(q.x,q.y,30,2.6,46);if(p&&!p.dead&&dist(q.x,q.y,p.x,p.y)<p.r+18)hurtPlayer(p,q.dmg||6);w6Sfx("w6_pool",0.28);a.splice(i,1);}continue;}
      var hitP=p&&!p.dead&&dist(q.x,q.y,p.x,p.y)<p.r+q.r;
      if(q.life<=0||hitP||circleHitSolid(q.x,q.y,q.r||5,"proj")){
        if(hitP)hurtPlayer(p,q.dmg||8);
        if((game.particles||[]).length<150)for(var k=0;k<3;k++)addParticle(q.x,q.y,q.w6p==="borb"?"#80deea":"#b388ff",0.3,rand(-60,60),rand(-60,10),rand(2,4),3);
        a.splice(i,1);
      }
    }
    return _up.apply(this,arguments);
  };
  var _pd=plDrawEnemyProj;
  plDrawEnemyProj=function(q){
    if(!q||!q.w6p)return _pd.apply(this,arguments);
    var s=toScreen(q.x,q.y),sc=layout.scale,lift=(q.lift||16)*sc,t=game.time||0;
    if(typeof softShadowSpr==="function"){ctx.globalAlpha=0.25;ctx.drawImage(softShadowSpr(),s.x-5*sc,s.y-2*sc,10*sc,4*sc);ctx.globalAlpha=1;}
    ctx.save();ctx.translate(s.x,s.y-lift);
    if(q.w6p==="orb"||q.w6p==="borb"){var R=(q.w6p==="borb"?13:10)*sc*(1+0.12*Math.sin(t*14+q.a*5));ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr(q.w6p==="borb"?"#80deea":"#b388ff"),-R*1.5,-R*1.5,R*3,R*3);ctx.globalCompositeOperation="source-over";ctx.drawImage(w6OrbSpr(q.w6p==="borb"),-R*0.65,-R*0.65,R*1.3,R*1.3);}
    else{ctx.rotate(Math.atan2(q.vy*CFG.YSCALE,q.vx));ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr("#b388ff"),-12*sc,-12*sc,24*sc,24*sc);ctx.globalCompositeOperation="source-over";ctx.drawImage(w6ShardSpr(),-10*sc,-4*sc,20*sc,8*sc);}
    ctx.restore();
  };
})();
var _w6Spr={};
function w6Stamp(k,w,h,fn){if(_w6Spr[k])return _w6Spr[k];var c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);_w6Spr[k]=c;return c;}
function w6ShardSpr(){return w6Stamp("sh",36,16,function(g){var gr=g.createLinearGradient(0,0,36,0);gr.addColorStop(0,"rgba(120,80,220,0.3)");gr.addColorStop(0.6,"#b388ff");gr.addColorStop(1,"#ffffff");g.fillStyle=gr;g.beginPath();g.moveTo(0,8);g.lineTo(24,1);g.lineTo(36,8);g.lineTo(24,15);g.closePath();g.fill();g.strokeStyle="rgba(255,255,255,0.7)";g.lineWidth=1;g.beginPath();g.moveTo(6,8);g.lineTo(32,8);g.stroke();});}
function w6OrbSpr(cy){return w6Stamp("orb"+(cy?1:0),32,32,function(g){var gr=g.createRadialGradient(12,11,2,16,16,15);gr.addColorStop(0,"#ffffff");gr.addColorStop(0.45,cy?"#80deea":"#ce93d8");gr.addColorStop(1,cy?"#006064":"#4a148c");g.fillStyle=gr;g.beginPath();g.arc(16,16,14,0,7);g.fill();g.strokeStyle="rgba(255,255,255,0.6)";g.lineWidth=1.5;g.beginPath();g.arc(16,16,9,-2.4,-0.6);g.stroke();});}
function w6WellSpr(){return w6Stamp("well",128,128,function(g){var gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,"rgba(30,0,60,0.95)");gr.addColorStop(0.35,"rgba(124,77,255,0.7)");gr.addColorStop(0.75,"rgba(179,136,255,0.35)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.beginPath();g.arc(64,64,62,0,7);g.fill();
  g.strokeStyle="rgba(225,190,255,0.7)";g.lineWidth=2;for(var k=0;k<3;k++){g.beginPath();g.arc(64,64,20+k*13,k*2,k*2+3.4);g.stroke();}});}
function w6RockSpr(){return w6Stamp("rk",40,34,function(g){var gr=g.createRadialGradient(15,12,3,20,17,19);gr.addColorStop(0,"#ffe0b2");gr.addColorStop(0.4,"#ff7043");gr.addColorStop(0.75,"#5d4037");gr.addColorStop(1,"#263238");g.fillStyle=gr;g.beginPath();g.moveTo(4,20);g.lineTo(10,5);g.lineTo(26,2);g.lineTo(37,14);g.lineTo(33,30);g.lineTo(12,32);g.closePath();g.fill();});}
function w6MoteSpr(){return w6Stamp("mo",16,16,function(g){var gr=g.createRadialGradient(8,8,0,8,8,8);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(0.4,"rgba(200,240,255,0.8)");gr.addColorStop(1,"rgba(150,200,255,0)");g.fillStyle=gr;g.fillRect(0,0,16,16);});}
function w6StreakSpr(){return w6Stamp("st",96,8,function(g){var gr=g.createLinearGradient(0,0,96,0);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(0.8,"rgba(200,240,255,0.7)");gr.addColorStop(1,"#ffffff");g.fillStyle=gr;g.beginPath();g.moveTo(0,4);g.lineTo(92,1.5);g.quadraticCurveTo(96,4,92,6.5);g.closePath();g.fill();});}
/* ---------- custom-drawn creatures: one painting each + low-gravity gait / squash / tilt ---------- */
function w6DrawZ(z){
  var key=z.w6+"_f",im=W6.spr[key],M=W6_META[key];if(!im||!M)return 0;
  var sc=layout.scale,t=game.time||0,s=toScreen(z.x,z.y),base=31*sc*(CFG.CHAR||1)*(W6Z.H[z.w6]||1)*(z.w6elite?1.4:z.elite?1.08:1);
  var a=z.dying?clamp(z.deathT*2,0,1):1,sp=z.spawnT>0?clamp(1-z.spawnT/0.65,0,1):1,face=Math.cos(z.aimAng||0)<0?-1:1,lift=(z.lift||0),sx=1,sy=1,rot=0,an=z.anim||0,mv=Math.min(1,Math.hypot(z.vx||0,z.vy||0)/20+0.4),ph=z.ph6||0;
  if(z.w6==="w6_astronauta"){var g1=Math.sin(an*1.1+ph);rot=g1*0.06*mv;lift+=(0.5+0.5*Math.sin(an*1.1+ph))*4*mv;sy=1+0.025*Math.abs(g1);}
  else if(z.w6==="w6_saltador"){var g2=Math.sin(an*2.2+ph);lift+=Math.abs(g2)*3*mv;rot=g2*0.08;if(z.hpW>0){sy=0.78;sx=1.14;}else if(z.hpT>0){sy=1.1;sx=0.92;rot=0.18;}}
  else if(z.w6==="w6_coloso"){var g3=Math.sin(an*1.5+ph);sy=1+0.03*g3;rot=g3*0.03;lift+=Math.abs(g3)*1.4;if(z.slW>0){var u3=1-z.slW/0.72;sy=1+0.08*u3;sx=1-0.04*u3;rot=Math.sin(t*34)*0.02;lift+=u3*5;}else if(z.slT>0){sy=0.86;sx=1.12;}}
  else if(z.w6==="w6_lanzador"){var g4=Math.sin(an*1.2+ph);sy=1+0.04*g4;lift+=2+Math.sin(t*2+ph)*2;if(z.cast>0){sx=1.1;sy=0.92;rot=-0.08;}}
  else if(z.w6==="w6_cristal"){var pu=Math.sin(t*5+z.x);sx=1+0.05*pu;sy=1-0.04*pu;lift+=Math.abs(Math.sin(an*1.6))*2;
    if(game.player){var dd=dist(z.x,z.y,game.player.x,game.player.y);if(dd<110){var k=1-dd/110;sx=sy=1+0.1*k*Math.abs(Math.sin(t*(10+16*k)));}}}
  var h=base*sp,w=h*M.w/M.h;
  if(z.dying){sy*=1-0.35*(1-a);rot+=(1-a)*0.4;}
  if(typeof softShadowSpr==="function"&&a>0.05){var rw=z.r*1.25*sc,k2=1/(1+lift/40);ctx.globalAlpha=0.4*a*k2;ctx.drawImage(softShadowSpr(),s.x-rw*k2,s.y-rw*0.34*k2,rw*2*k2,rw*0.68*k2);}
  if(z.elite||(z.w6==="w6_lanzador"&&z.cast>0)||z.w6==="w6_cristal"){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(z.w6==="w6_cristal"&&!z.elite?0.14+0.08*Math.sin(t*4+ph):0.24)*a;var gs=h*0.55;ctx.drawImage(glowSpr(z.elite?"#ffeb3b":"#b388ff"),s.x-gs,s.y-h*0.62-lift*sc,gs*2,gs*1.3);ctx.globalCompositeOperation="source-over";}
  if(sp<1){ctx.globalAlpha=(1-sp)*0.8;ctx.globalCompositeOperation="lighter";var R0=h*0.5*(1.2-sp*0.6);ctx.drawImage(glowSpr("#80deea"),s.x-R0,s.y-R0*1.2,R0*2,R0*1.6);ctx.globalCompositeOperation="source-over";}
  ctx.globalAlpha=a*(sp<1?sp:1);
  ctx.save();ctx.translate(s.x,s.y-lift*sc);if(rot)ctx.rotate(rot*face);if(face<0)ctx.scale(-1,1);ctx.scale(sx,sy);
  ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);
  if(z.hitFlash>0&&!z.dying){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*0.55;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);}
  if(z.dying&&z.w6==="w6_cristal"){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*0.8;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);}
  ctx.restore();ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  return 1;
}
(function(){
  var _dz=drawZ;
  drawZ=function(z){if(z&&z.w6&&w6On()&&w6DrawZ(z))return;return _dz.apply(this,arguments);};
})();
function w6DrawGround(){
  var sc=layout.scale,ys=CFG.YSCALE,t=game.time||0,i,s,o;
  for(i=0;i<W6.fx.length;i++){o=W6.fx[i];
    if(o.k==="well"){if(!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var fa=clamp(Math.min(o.t/0.3,(o.max-o.t)/0.6),0,1),R=o.r*sc*(1+0.06*Math.sin(t*4+i));
      ctx.save();ctx.globalAlpha=0.85*fa;ctx.translate(s.x,s.y);ctx.scale(1,ys);ctx.rotate(t*1.8);ctx.drawImage(w6WellSpr(),-R,-R,R*2,R*2);ctx.restore();}
    else if(o.k==="strike"&&!o.done){if(!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var u=clamp(o.t/o.max,0,1),Rr=o.r*sc;
      ctx.save();ctx.globalAlpha=0.25+0.35*u;ctx.fillStyle="rgba(255,112,67,"+(0.25+0.2*Math.sin(t*(10+24*u)))+")";ctx.beginPath();ctx.ellipse(s.x,s.y,Rr*u,Rr*u*ys,0,0,7);ctx.fill();
      ctx.globalAlpha=0.9;ctx.strokeStyle="#ffab91";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,Rr,Rr*ys,0,0,7);ctx.stroke();ctx.restore();
      var fall=(1-u)*SH*0.7,dx=(1-u)*SH*0.25;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.7;ctx.translate(s.x+dx,s.y-fall-14*sc);ctx.rotate(Math.atan2(1,-0.36));ctx.drawImage(w6StreakSpr(),-80*sc,-5*sc,84*sc,10*sc);ctx.restore();
      ctx.save();ctx.translate(s.x+dx,s.y-fall-14*sc);ctx.rotate(o.rot+t*4);ctx.drawImage(w6RockSpr(),-12*sc,-10*sc,24*sc,20*sc);ctx.restore();}
    else if(o.k==="tele"){if(!onScreen(o.x,o.y,90))continue;s=toScreen(o.x,o.y);var u2=clamp(o.t/o.max,0,1);ctx.save();ctx.globalAlpha=0.3+0.5*u2;ctx.strokeStyle=o.col;ctx.lineWidth=2*sc;ctx.setLineDash([5*sc,4*sc]);ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc,o.r*sc*ys,0,0,7);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=0.18*u2;ctx.fillStyle=o.col;ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc*u2,o.r*sc*ys*u2,0,0,7);ctx.fill();ctx.restore();}
    else if(o.k==="line"){s=toScreen(o.x,o.y);var ul=clamp(o.t/o.max,0,1),ex=s.x+Math.cos(o.a)*o.len*sc,ey=s.y+Math.sin(o.a)*o.len*sc*ys;ctx.save();ctx.globalAlpha=0.25+0.45*ul;ctx.strokeStyle=o.col;ctx.lineWidth=o.w*2*sc*(0.4+0.6*ul);ctx.lineCap="round";ctx.setLineDash([8*sc,6*sc]);ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.restore();}
  }
  ctx.globalAlpha=1;
  var p=game.player;if(p&&p.w6slow>t&&!p.dead){s=toScreen(p.x,p.y);ctx.globalAlpha=0.4;ctx.drawImage(w6WellSpr(),s.x-14*sc,s.y-6*sc,28*sc,12*sc);ctx.globalAlpha=1;}
}
function w6DrawOver(){
  var sc=layout.scale,ys=CFG.YSCALE,i,o,s,t=game.time||0;
  for(i=0;i<W6.fx.length;i++){o=W6.fx[i];
    if(o.k==="strike"&&o.done){if(!onScreen(o.x,o.y,120))continue;s=toScreen(o.x,o.y);var u=1-o.t2/0.45;ctx.save();ctx.globalAlpha=u;
      ctx.globalCompositeOperation="lighter";var R=(o.r*1.6)*sc*(1.2-0.2*u);ctx.drawImage(glowSpr("#ff7043"),s.x-R,s.y-R*0.8,R*2,R*1.2);ctx.globalCompositeOperation="source-over";
      ctx.strokeStyle="#ffccbc";ctx.lineWidth=(3+5*u)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc*(1.3-0.3*u),o.r*sc*(1.3-0.3*u)*ys,0,0,7);ctx.stroke();ctx.drawImage(w6RockSpr(),s.x-12*sc,s.y-16*sc,24*sc,20*sc);ctx.restore();}
    else if(o.k==="ring"){if(!onScreen(o.x,o.y,o.maxR+40))continue;s=toScreen(o.x,o.y);var ua=1-o.r/o.maxR;ctx.save();ctx.globalAlpha=0.85*ua+0.1;ctx.strokeStyle=o.col;ctx.lineWidth=(4+5*ua)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc,o.r*sc*ys,0,0,7);ctx.stroke();ctx.globalAlpha=0.4*ua;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.5*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc*0.92,o.r*sc*ys*0.92,0,0,7);ctx.stroke();ctx.restore();}
    else if(o.k==="vortex"){s=toScreen(o.x,o.y);var fa=clamp(Math.min(o.t/0.3,(o.max-o.t)/0.3),0,1);ctx.save();ctx.globalAlpha=0.55*fa;ctx.translate(s.x,s.y);ctx.scale(1,ys);ctx.rotate(-t*3);var RV=150*sc;ctx.drawImage(w6WellSpr(),-RV,-RV,RV*2,RV*2);ctx.restore();}
    else if(o.k==="laser"){s=toScreen(o.x,o.y);var a=o.a||o.a0,ex=s.x+Math.cos(a)*o.len*sc,ey=s.y+Math.sin(a)*o.len*sc*ys,hy=-o.h*sc,fl=0.75+0.25*Math.sin(t*50);
      ctx.save();ctx.globalCompositeOperation="lighter";ctx.lineCap="round";ctx.globalAlpha=0.45*fl;ctx.strokeStyle="#00e5ff";ctx.lineWidth=o.w*2.6*sc;ctx.beginPath();ctx.moveTo(s.x,s.y+hy);ctx.lineTo(ex,ey);ctx.stroke();
      ctx.globalAlpha=0.9;ctx.strokeStyle="#e0f7fa";ctx.lineWidth=o.w*0.9*sc;ctx.beginPath();ctx.moveTo(s.x,s.y+hy);ctx.lineTo(ex,ey);ctx.stroke();ctx.drawImage(glowSpr("#80deea"),ex-24*sc,ey-16*sc,48*sc,32*sc);ctx.restore();
      if((game.particles||[]).length<150&&Math.random()<0.5){var pe=addParticle(o.x+Math.cos(a)*o.len,o.y+Math.sin(a)*o.len,"#80deea",0.4,rand(-60,60),rand(-90,-20),rand(2,4),2);}}
  }
}
/* ---------- ambient: moon dust, slow stars, a shooting star now and then ---------- */
function w6AmbInit(){var a=[],i;for(i=0;i<30;i++)a.push({x:Math.random(),y:Math.random(),s:0.5+Math.random()*1.1,ph:Math.random()*6.283,d:i%3});W6.motes=a;W6.stars={t:rand(3,7),list:[]};return a;}
function w6DrawAmbient(dt){
  if(!game||!game.player)return;
  var A=W6.motes||w6AmbInit(),sc=layout.scale,busy=game.zombies&&game.zombies.length>26,n=busy?16:A.length,i,o,spr=w6MoteSpr();
  if(typeof GFX!=="undefined"&&GFX.q===0)n=Math.min(n,12);
  var cx=(game.camX||0)*sc,cy=(game.camY||0)*sc;
  ctx.save();ctx.globalCompositeOperation="lighter";
  for(i=0;i<n;i++){o=A[i];var par=0.12+o.d*0.08;
    o.y-=dt*0.006*o.s;o.x+=dt*0.006*Math.sin(o.ph*0.3);o.ph+=dt*(0.8+o.s*0.6);if(o.y<-0.05)o.y+=1.1;if(o.x>1.05)o.x-=1.1;if(o.x<-0.05)o.x+=1.1;
    var lx=((o.x*SW-cx*par)%SW+SW)%SW+Math.sin(o.ph)*7*sc,ly=((o.y*SH-cy*par)%SH+SH)%SH+Math.cos(o.ph*0.7)*4*sc;
    var r=(0.6+o.s*0.6+o.d*0.4)*sc,bl=Math.sin(o.ph*1.5);bl=bl>0?bl:0;ctx.globalAlpha=(0.12+0.5*bl)*(0.6+0.2*o.d);ctx.drawImage(spr,lx-r*2,ly-r*2,r*4,r*4);}
  var S=W6.stars;S.t-=dt;if(S.t<=0&&!(typeof GFX!=="undefined"&&GFX.q===0)){S.t=rand(4,9);S.list.push({x:rand(0.1,0.9)*SW,y:rand(0.02,0.25)*SH,a:rand(0.25,0.55)*(Math.random()<0.5?1:-1)+(Math.random()<0.5?0:Math.PI),t:0});}
  for(i=S.list.length-1;i>=0;i--){var q=S.list[i];q.t+=dt;if(q.t>0.9){S.list.splice(i,1);continue;}var uu=q.t/0.9,px=q.x+Math.cos(q.a)*uu*SW*0.35,py=q.y+Math.abs(Math.sin(q.a))*uu*SH*0.2;ctx.save();ctx.globalAlpha=Math.sin(uu*Math.PI)*0.8;ctx.translate(px,py);ctx.rotate(Math.cos(q.a)<0?Math.PI-Math.abs(Math.sin(q.a))*0.6:Math.abs(Math.sin(q.a))*0.6);ctx.drawImage(w6StreakSpr(),-90*sc,-3*sc,96*sc,6*sc);ctx.restore();}
  ctx.restore();ctx.globalAlpha=1;
}
(function(){
  var _pa=plDrawAmbient;
  plDrawAmbient=function(dt){if(w6On()){if(game&&(game.state==="pause"||game.state==="upgrade"))dt=0;return w6DrawAmbient(dt);}return _pa.apply(this,arguments);};
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(w6On()&&game&&game.player)w6DrawGround();return r;};
  var _hds=hellDrawScreen;hellDrawScreen=function(){if(w6On()&&game&&game.player&&(game.state==="playing"||game.state==="pause"||game.state==="dead"))w6DrawOver();return _hds.apply(this,arguments);};
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){
    if(w6On()&&game&&game.player&&game.state==="playing"){w6FxTick(dt);w6AmbT(dt);}
    return _pre.apply(this,arguments);
  };
  var _vk=plVigKey;plVigKey=function(){if(WORLD.cur===6&&!(typeof HELL!=="undefined"&&HELL.active))return"w6";return _vk.apply(this,arguments);};
  if(typeof PL_VIG_PAL!=="undefined")PL_VIG_PAL.w6=["40,30,90","8,6,30",0.06,0.32];
  var _sg=startGame;startGame=function(){var r=_sg.apply(this,arguments);if(WORLD.cur===6){W6.fx=[];W6.motes=null;}return r;};
  var _ct=createTitleState;createTitleState=function(){W6.fx=[];W6.want=0;return _ct.apply(this,arguments);};
})();
/* moon ambience: distant radio blips / a low crystal hum every few seconds (very quiet) */
var W6AMB={t:5};
function w6AmbT(dt){W6AMB.t-=dt;if(W6AMB.t<=0){W6AMB.t=rand(6,10);if(!game.boss)w6Sfx(Math.random()<0.55?"w6_beep":"w6_chime",0.12+Math.random()*0.06,0.9+Math.random()*0.2);}}
/* ---------- sounds: synthesized once on first use (layered, no downloads) ---------- */
var W6_SFX={w6_meteor:0.9,w6_slam:0.9,w6_orb:0.45,w6_pool:0.6,w6_hop:0.35,w6_land:0.35,w6_beep:0.7,w6_chime:1.4,w6_portal:1.6,w6_crack:0.6,w6_free:1.4,w6_roar:1.6,w6_laser_c:0.9,w6_laser:1.6,w6_grav:1.8,w6_chest:1.4,w6_whoosh:0.5,
  w6d_astronauta:0.8,w6d_saltador:0.5,w6d_coloso:0.9,w6d_lanzador:0.7,w6d_cristal:0.8,w6b_selenox:2.8};
function w6Synth(name,vr){
  var A=audio.ctx;if(!A)return null;vr=vr||1;
  var sr=A.sampleRate,dur=W6_SFX[name]||0.5,n=Math.floor(sr*dur),buf=A.createBuffer(1,n,sr),d=buf.getChannelData(0);
  var i,t,v,f,e,ph=0,ph2=0,ph3=0,lp=0,lp2=0,bp=0,bp2=0,hp=0,prev=0,TAU=6.283185307,seed=6161+vr*977+name.length*31;
  var pv=1+(vr-2)*0.07;
  function nz(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/1073741824-1;}
  function harm(ph,f,nH,F1,F2,w1,w2){var s=0,k,fk,a;for(k=1;k<=nH;k++){fk=f*k;if(fk>sr/2)break;a=Math.exp(-((fk-F1)*(fk-F1))/(w1*w1))+0.7*Math.exp(-((fk-F2)*(fk-F2))/(w2*w2))+0.1/k;s+=a*Math.sin(ph*k);}return s;}
  function drum(tt,f0,dec){if(tt<0)return 0;return Math.sin(TAU*f0*tt*(1+0.6*Math.exp(-tt*30)))*Math.exp(-tt*dec);}
  function bell(tt,f0,dec){if(tt<0)return 0;return (Math.sin(TAU*f0*tt+2.2*Math.exp(-tt*6)*Math.sin(TAU*f0*1.41*tt))*0.6+Math.sin(TAU*f0*2.76*tt)*0.2*Math.exp(-tt*dec*2))*Math.exp(-tt*dec);}
  for(i=0;i<n;i++){t=i/sr;v=0;var u=t/dur,w0=nz();
    if(name==="w6_meteor"){/* falling whistle, then a deep impact + gravel */var tw=0.32;if(t<tw){f=2400-1800*(t/tw);ph+=TAU*f/sr;bp+=0.2*(w0-bp);v=(Math.sin(ph)*0.25+bp*0.3)*(t/tw);}else{var ti=t-tw;lp+=0.08*(w0-lp);v=drum(ti,52,6)*1.2+lp*2.6*Math.exp(-ti*7)+(nz()>0.97?w0*0.5*Math.exp(-ti*5):0);}}
    else if(name==="w6_slam"){lp+=0.06*(w0-lp);v=drum(t,44,5)*1.3+lp*2.4*Math.exp(-t*6)+bell(t-0.02,620,5)*0.35+bell(t-0.04,930,7)*0.2;}
    else if(name==="w6_orb"){f=300+600*u;ph+=TAU*f/sr;ph2+=TAU*f*1.5/sr;v=(Math.sin(ph)*0.5+Math.sin(ph2)*0.25)*Math.sin(Math.PI*u)+(bp+=0.2*(w0-bp))*0.2*Math.sin(Math.PI*u);}
    else if(name==="w6_pool"||name==="w6_grav"){var gl=name==="w6_grav";f=(gl?70:110)+(gl?40:60)*Math.sin(TAU*(gl?3:5)*t);ph+=TAU*f/sr;ph2+=TAU*f*2.02/sr;bp+=(0.04+0.1*Math.sin(Math.PI*u))*(w0-bp);bp2+=0.4*(bp-bp2);e=Math.min(1,t/0.05)*Math.sin(Math.PI*u);v=(Math.sin(ph)*0.5+Math.sin(ph2)*0.2+(bp-bp2)*2)*e;}
    else if(name==="w6_hop"){/* jetpack puff */bp+=(0.15+0.3*(1-u))*(w0-bp);bp2+=0.5*(bp-bp2);v=(bp-bp2)*3*Math.exp(-t*8)+Math.sin(TAU*(180+300*u)*t)*0.2*Math.exp(-t*10);}
    else if(name==="w6_land"){lp+=0.12*(w0-lp);v=drum(t,70,14)*0.8+lp*1.5*Math.exp(-t*14);}
    else if(name==="w6_beep"){var bi=Math.floor(t/0.16),bt=t-bi*0.16;if(bi<3&&bt<0.08){ph+=TAU*(1320+bi*220)/sr;v=Math.sin(ph)*0.4*Math.sin(Math.PI*bt/0.08);}hp=w0-prev;prev=w0;v+=hp*0.04*Math.sin(Math.PI*u);}
    else if(name==="w6_chime"){v=bell(t,784,2.6)*0.5+bell(t-0.22,1175,3)*0.35+bell(t-0.44,988,3.4)*0.3;}
    else if(name==="w6_portal"){ph+=TAU*(140+90*Math.sin(TAU*0.6*t))/sr;ph2+=TAU*(211+60*Math.sin(TAU*0.8*t))/sr;bp+=(0.05+0.2*Math.sin(Math.PI*u))*(w0-bp);bp2+=0.5*(bp-bp2);v=(Math.sin(ph)*0.3+Math.sin(ph2)*0.2+(bp-bp2)*2)*Math.sin(Math.PI*u)+bell(t-0.2,1568,3)*0.15;}
    else if(name==="w6_crack"||name==="w6d_cristal"){/* glass: bright inharmonic partials + crack noise */hp=w0-prev;prev=w0;var cr=hp*1.2*Math.exp(-t*30),gls=0,ff=[2100,3170,4430,5890],k6;for(k6=0;k6<4;k6++)gls+=Math.sin(TAU*ff[k6]*pv*t)*Math.exp(-t*(9+k6*4))*0.25;v=cr+gls;if(name==="w6d_cristal")v+=bell(t-0.05,1400*pv,6)*0.3;}
    else if(name==="w6_free"){var nt=[523,659,784,1047,1319],k7;for(k7=0;k7<5;k7++){var t7=t-k7*0.09;if(t7>0)v+=bell(t7,nt[k7],3)*0.3;}hp=w0-prev;prev=w0;v+=hp*0.5*Math.exp(-t*20);}
    else if(name==="w6_chest"){v=drum(t,120,6)*0.7;var nt2=[523,784,1047,1568],k4;for(k4=0;k4<4;k4++){var t4=t-0.15-k4*0.08;if(t4>0)v+=bell(t4,nt2[k4],4)*0.35;}}
    else if(name==="w6_whoosh"){bp+=(0.12+0.3*Math.sin(Math.PI*u))*(w0-bp);bp2+=0.5*(bp-bp2);v=(bp-bp2)*3*Math.sin(Math.PI*u);}
    else if(name==="w6_laser_c"){f=200+1400*u*u;ph+=TAU*f/sr;ph2+=TAU*f*1.01/sr;v=(Math.sin(ph)+Math.sin(ph2))*0.25*u+(bp+=0.3*(w0-bp))*0.1*u;}
    else if(name==="w6_laser"){f=180+8*Math.sin(TAU*30*t);ph+=TAU*f/sr;ph2+=TAU*f*3.01/sr;ph3+=TAU*f*5.02/sr;e=Math.min(1,t/0.04)*Math.min(1,(dur-t)/0.2);hp=w0-prev;prev=w0;v=(Math.sin(ph)*0.4+Math.sin(ph2)*0.25+Math.sin(ph3)*0.12+hp*0.08)*e;}
    else if(name==="w6_roar"||name==="w6b_selenox"){var big=name==="w6b_selenox";f=(big?78:92)*pv*(1+0.22*Math.sin(TAU*3*t))*(1-0.3*u);ph+=TAU*f/sr;v=harm(ph,f,22,650,1400,280,480)*0.4;lp+=0.2*(w0-lp);v+=lp*0.4;
      /* metallic ring modulation = the crystal in its chest */ph2+=TAU*(f*4.73)/sr;v+=Math.sin(ph2)*0.12*Math.sin(TAU*7*t);
      e=Math.min(1,t/0.06)*Math.exp(-Math.max(0,t-(big?1.6:0.9))/0.5);v*=e;if(big)v+=bell(t-1.4,880,2)*0.25+bell(t-1.6,1320,2.5)*0.2;}
    else if(name==="w6d_astronauta"){/* helmet-muffled groan + suit hiss */f=(140*pv)*(1+0.06*Math.sin(TAU*5*t))*(1-0.3*u);ph+=TAU*f/sr;var gr=harm(ph,f,12,500,900,220,350)*0.4;lp+=0.12*(gr-lp);bp+=0.35*(w0-bp);v=(lp*1.6+bp*0.15*Math.exp(-t*3))*Math.min(1,t/0.03)*Math.exp(-Math.max(0,t-0.35)/0.25);}
    else if(name==="w6d_saltador"){f=(900*pv)*(1-0.5*u);ph+=TAU*f/sr;v=harm(ph,f,6,1800,3000,500,700)*0.4*Math.sin(Math.PI*Math.min(1,u*1.2));}
    else if(name==="w6d_coloso"){lp+=0.04*(w0-lp);f=55*(1-0.3*u);ph+=TAU*f/sr;v=lp*4*Math.exp(-t*2)+harm(ph,f,20,320,700,160,260)*0.4*Math.min(1,t/0.05)*Math.exp(-t*1.8)+bell(t-0.1,410,6)*0.15;}
    else if(name==="w6d_lanzador"){var cs=Math.floor(t/0.1),ct=t-cs*0.1;f=(260*pv)*(1-0.35*ct/0.1);ph+=TAU*f/sr;v=cs<4&&ct<0.08?Math.sin(ph)*0.4*Math.sin(Math.PI*ct/0.08)*(0.6+0.4*Math.sin(TAU*40*ct)):0;lp+=0.2*(v-lp);v=lp*1.5+Math.sin(TAU*(1200-800*u)*t)*0.1*Math.exp(-t*6);}
    d[i]=v;}
  var mx=0;for(i=0;i<n;i++){v=Math.abs(d[i]);if(v>mx)mx=v;}
  if(mx>0){var g=0.9/mx;for(i=0;i<n;i++)d[i]*=g;}
  return buf;
}
function w6Sfx(name,vol,rate){
  try{
    if(!ensureAudio()||!audio.ctx)return;
    if(!audio._baked&&typeof bakeSfxSync==="function")bakeSfxSync();
    if(!audio.sfxBuf)audio.sfxBuf={};
    if(!audio.sfxBuf[name])audio.sfxBuf[name]=w6Synth(name);
    playSfxBuf(name,vol==null?0.9:vol,rate||1);W6.sndN=(W6.sndN|0)+1;
  }catch(e){}
}
var W6_BAKE=null;function w6BakeOne(){try{if(!audio.ctx)return 0;if(!audio.sfxBuf)audio.sfxBuf={};if(!W6_BAKE)W6_BAKE=Object.keys(W6_SFX);while(W6_BAKE.length){var k=W6_BAKE.shift();if(!audio.sfxBuf[k]){audio.sfxBuf[k]=w6Synth(k);return 1;}}}catch(e){}return 0;}
var W6DS={act:[],last:{},lastV:{},n:0,by:{}};
function w6DeathVoice(z){
  if(!audio||!audio.ctx||audio.mutedSfx||!audio.sfxG)return 0;
  var fam=z.w6,nm="w6d_"+fam.slice(3),now=audio.ctx.currentTime;
  if(!W6_SFX[nm])return 0;
  if(W6DS.last[fam]&&now-W6DS.last[fam]<0.11)return 0;
  W6DS.act=W6DS.act.filter(function(a){return a.end>now;});if(W6DS.act.length>=4)return 0;
  var v=(W6DS.lastV[fam]|0);v=(v%3)+1;W6DS.lastV[fam]=v;var key=nm+"_"+v;
  if(!audio.sfxBuf)audio.sfxBuf={};if(!audio.sfxBuf[key])audio.sfxBuf[key]=w6Synth(nm,v);
  var vol=0.75*(typeof dsDistVol==="function"?dsDistVol(z):1);playSfxBuf(key,vol,1+(Math.random()-0.5)*0.12);
  W6DS.last[fam]=now;W6DS.act.push({end:now+W6_SFX[nm]});W6DS.n++;W6DS.by[nm]=(W6DS.by[nm]|0)+1;return 1;
}
(function(){
  for(var k in W6_SFX)SFX_BOSS[k]=1;
  var _sa=sfxAllowed;
  sfxAllowed=function(name){if(typeof game!=="undefined"&&game&&(game.state==="w6_cine"||game.state==="w6_story"))return 1;if(W6_SFX[name]&&typeof game!=="undefined"&&game&&(game.state==="boss_intro"||game.state==="countdown"||game.state==="td_dlg"))return 1;return _sa.apply(this,arguments);};
  var _mt=menuGameTick;menuGameTick=function(dt){_mt.apply(this,arguments);if(WORLD.cur===6&&game&&(game.state==="countdown"||game.state==="upgrade"))w6BakeOne();};
  if(typeof w3Sfx==="function"){var _w3s=w3Sfx;w3Sfx=function(name,vol){if(name&&name.indexOf("w6")===0)return w6Sfx(name,vol);return _w3s.apply(this,arguments);};}
  if(typeof dsDeath==="function"){var _dd=dsDeath;dsDeath=function(z){if(z&&z.w6&&WORLD.cur===6)return w6DeathVoice(z);return _dd.apply(this,arguments);};}
  if(typeof dsCat==="function"){var _dc=dsCat;dsCat=function(z){if(z&&z.w6&&WORLD.cur===6)return "luna_"+z.w6.slice(3);return _dc.apply(this,arguments);};}
})();
/* ---------- music: original synth moon themes (assets/mus2/w6.mp3 bed, w6boss.mp3 = Selenox) ---------- */
var W6_MUS_LEN={w6:32.0,w6boss:24.0};
(function(){
  if(typeof V231M==="undefined")return;
  V231M.tr.w6bed={f:"w6",len:W6_MUS_LEN.w6,w:6};
  V231M.tr.b_selenox={f:"w6boss",len:W6_MUS_LEN.w6boss,w:6,r:10};
  var _vw=v231World;v231World=function(){if(typeof WORLD!=="undefined"&&WORLD.cur===6)return 6;return _vw.apply(this,arguments);};
  var _sm=startMusic;startMusic=function(mode){if(typeof WORLD!=="undefined"&&WORLD.cur===6&&mode==="play")mode="w6bed";return _sm.call(this,mode);};
})();
/* ---------- level select: Capítulo 2 now holds three worlds ---------- */
if(typeof WS231_W!=="undefined")WS231_W[5]={id:"l6",n:6,name:"Mundo 6",sub:"Luna Remota",tag:"Cráteres y cristales",c1:"#c9f2ff",c2:"#3b2f8f",btn:["#9ad8ff","#5b6cf0","#2c2a86"],mote:"star",lock:"Completa el Mundo 5"};
(function(){
  if(typeof ws231Img==="function"){var _wi=ws231Img;ws231Img=function(i){if(i===5){var im=W6.mini;if(!im){im=W6.mini=new Image();im.src="assets/env/moon_mini.webp?v=27.0";}if(im.complete&&im.naturalWidth)return im;return W6.img||null;}return _wi.apply(this,arguments);};}
  if(typeof ws231State==="function"){var _ws=ws231State;ws231State=function(i){if(i===5){var a=w6Unlocked(),s=PROF.worlds.w6||{};return {ok:a?1:0,won:(s.wins|0)>0?1:0,wins:s.wins|0,best:s.best|0,isNew:!!PROF.worlds._w5doneNew};}return _ws.apply(this,arguments);};}
})();
drawLevels=function(){
  menuBg(0.42);mBack();mTitle("Elige mundo");drawTopBar();
  var s=layout.safe,gap=SW<700?7:11,sep=gap*2.2,hdr=22,top=s.t+50+hdr,bot=SH-s.b-10,c2k=0.9;
  var cw=Math.min(196,(SW-s.l-s.r-24-gap*4-sep)/(3+3*c2k)),c2w=cw*c2k,ch=Math.min(bot-top,cw*1.8);
  var tot=cw*3+gap*4+sep+c2w*3,x0=Math.max(s.l+12,(SW-tot)/2),y=top+Math.max(0,(bot-top-ch)/2);
  var t=MENU.t,fs=Math.max(0.64,Math.min(1.08,cw/190));
  if(typeof w2LoadImg==="function"&&!ws231ImgMap(1)&&typeof w2Unlocked==="function"&&w2Unlocked())w2LoadImg();
  if(typeof w3LoadImg==="function"&&!ws231ImgMap(2)&&typeof w3Unlocked==="function"&&w3Unlocked())w3LoadImg();
  if(typeof w4Unlocked==="function"&&w4Unlocked()&&!W4.img)w4LoadImg();
  if(typeof w5Unlocked==="function"&&w5Unlocked()&&!W5.img)w5LoadImg();
  if(w6Unlocked()&&!W6.img)w6LoadImg();
  var done=0;for(var i=0;i<3;i++)if(ws231State(i).won)done++;
  var he=enterK(0),hy=y-hdr*0.55;ctx.save();ctx.globalAlpha=he;
  ws235Header(x0,cw*3+gap*2,hy,"CAPÍTULO 1",done+"/3 COMPLETADOS","#ffe08a","rgba(255,214,120,0.75)",fs,0);
  var x2=x0+cw*3+gap*2+sep,ok4=typeof w4Unlocked==="function"&&w4Unlocked(),d2=(ws231State(3).won?1:0)+(ws231State(4).won?1:0)+(ws231State(5).won?1:0);
  ws235Header(x2,c2w*3+gap*2,hy,"CAPÍTULO 2",ok4?d2+"/3 COMPLETADOS":null,ok4?"#bfe6ff":"#a9a6b4",ok4?"rgba(160,215,255,0.7)":"rgba(190,190,205,0.55)",fs,ok4?0:1);
  var dx=x2-sep/2,dg=ctx.createLinearGradient(0,y,0,y+ch);dg.addColorStop(0,"rgba(255,255,255,0)");dg.addColorStop(0.5,"rgba(255,255,255,0.22)");dg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=dg;ctx.fillRect(dx-0.75,y+10,1.5,ch-20);
  ctx.restore();
  for(i=0;i<3;i++)ws231Card(i,x0+i*(cw+gap),y,cw,ch,fs,t);
  var shk=function(k){var T=k===6?(W6.shakeT||-9):k===5?(W5.shakeT||-9):WS235.shakeT;return t-T<0.45?Math.sin((t-T)*60)*6*(1-(t-T)/0.45):0;};
  ws231Card(3,x2+shk(4),y,c2w,ch,fs,t);
  ws231Card(4,x2+c2w+gap+shk(5),y,c2w,ch,fs,t);
  ws231Card(5,x2+(c2w+gap)*2+shk(6),y,c2w,ch,fs,t);
};
(function(){
  var _ma=menuAction;
  menuAction=function(h){
    var st=game&&game.state,id=h&&h.id;
    if(st==="levels"&&id==="l6"){
      if(!w6Unlocked()){W6.shakeT=MENU.t;try{if(typeof v232Snd==="function")v232Snd("ui_error");else sfx("hurt");}catch(e){}menuToast("🔒 Mundo 6: completa antes el Mundo 5 (vence al Emperador Jaguar)","#ffd54f");return;}
      if(!w6Ready()){w6LoadImg();try{sfx("click");}catch(e){}menuToast("Cargando la Luna Remota…","#b3e5fc");var n=0;(function wait(){if(w6Ready()){if(game&&game.state==="levels"&&!W6._autoGo){W6._autoGo=1;menuAction(h);W6._autoGo=0;}return;}if(++n<60)setTimeout(wait,200);})();return;}
      WORLD.sel=6;W5.want=0;if(PROF.worlds._w5doneNew){delete PROF.worlds._w5doneNew;profSave();}try{sfx("click");sfx("card");}catch(e){}menuGo("heroes");MENU.heroMode="play";return;
    }
    if(st==="levels"&&/^l[1-5]$/.test(id||""))W6.want=0;
    return _ma.apply(this,arguments);
  };
})();
/* World 5 won for the first time: the Mundo 6 card says ¡NUEVO! */
(function(){var _re=profRunEnd;profRunEnd=function(kind){var was=!w6Unlocked();var r=_re.apply(this,arguments);try{if(was&&w6Unlocked()){PROF.worlds._w5doneNew=1;profSave();setTimeout(w6LoadImg,300);}}catch(e){}return r;};})();
(function(){if(typeof w5GrantReward==="function"){var _g=w5GrantReward;w5GrantReward=function(){var was=!w6Unlocked();var r=_g.apply(this,arguments);try{if(was&&w6Unlocked()){PROF.worlds._w5doneNew=1;profSave();setTimeout(w6LoadImg,300);}}catch(e){}return r;};}})();

/* =================== STORY: intro, Troe's crystal prison (round 6), SELENOX (round 10), Yoshi ending =================== */
var W6B={cine:null,story:null,reward:null,cell:null,doneTime:0,yo:null,post:null,dec:0,adds:0};
var W6_BOSS={name:"SELENOX, EL TITÁN LUNAR",tag:"Señor del Trono de Cristal.",hp:4200,r:24,h:70,speed:58,dmg:15,H:2.95,spr:"w6_selenox_f",line:"¿Otro terrícola en MI luna? Tu perro brilla bonito… en mi corona.",bab:"Otro terricola en mi luna",pitch:52,mus:"b_selenox",scream:"w6b_selenox"};
var W6_LINES={
  intro:["¿La LUNA? El Portal del Sol no iba al Templo de Jade… ¡me ha lanzado al espacio!","Bienvenido a mi luna, terrícola. Tu perro dorado ya brilla en mi Trono de Cristal."],
  troe:[{who:"troe",txt:"¡Por fin! Llevaba días congelado en ese cristal. Me llamo Troe."},{who:"hero",txt:"¿Troe? ¿Y qué hace un tipo con dos pistolas en la Luna?"},
    {who:"troe",txt:"Seguía una señal de socorro… y un titán de cristal, Selenox, me encerró aquí. Tiene a un perrito dorado en su trono."},
    {who:"hero",txt:"¡Es Yoshi! Lo busco desde hace cinco mundos."},{who:"troe",txt:"Entonces vamos juntos. Mis pistolas no fallan… y mi torreta tampoco."}],
  troeAgain:[{who:"troe",txt:"¡Otra vez tú, amigo! Selenox sigue con tu perro en el Trono de Cristal. ¡Torreta lista!"}],
  troeSelf:"«Aquí me tuvo encerrado Selenox… ahora me toca a mí.»",
  defeat:[{who:"boss",txt:"Mi cristal… se rompe… La luna… vuelve a estar… en silencio…"},{who:"hero",txt:"¡Se acabó, Selenox! Devuélveme a Yoshi."}],
  end:["¡Guau! ¡Guau!","¡YOSHI! ¡Por fin te encuentro!","Buen trabajo, compañero. Mi nave está lista: ¡nos vamos a casa!"]
};
function w6SprH(m){return 31*layout.scale*(CFG.CHAR||1)*m;}
function w6Base(){return layout.baseViewW||380;}
function w6Cam(tx,ty,k){if(typeof cabCam==="function")return cabCam(tx,ty,k);game.camX+=(tx-game.camX)*k;game.camY+=(ty-game.camY)*k;}
function w6Bub(C,txt,who){C.bub=txt;C.bubT=0;C.who=who;}
function w6CineGo(C){var p=game.player;W6B.cine=C;game.state="w6_cine";if(p){p.vx=p.vy=0;p.muzzle=0;}if(typeof stopCombatLoops==="function")stopCombatLoops();if(typeof WJ!=="undefined")WJ.nuke=null;if(typeof PF!=="undefined")PF.flock=null;}
function w6Line(L){
  var o={txt:L.txt,sfx:L.sfx};
  if(L.who==="hero"){o.who="hero";o.name=(HEROES.filter(function(h){return h.id===(game.player&&game.player.hero);})[0]||{}).name||"Eric";}
  else if(L.who==="troe"){o.who="hero";o.hero="troe";o.name="Troe";o.col="#80deea";o.sfx="w6_beep";var C=W6B.cell;if(C)o.at={x:C.x,y:C.y+4,h:w6SprH(1.1)};}
  else{o.who="boss";o.name="Selenox";o.spr="w6_selenox_roar_f";o.col="#b388ff";o.sfx="w6_roar";}
  return o;
}
/* ---- intro ---- */
function w6IntroStart(){
  var p=game.player;
  w6CineGo({k:"int",t:0,skip:!!(PROF.cine&&PROF.cine.w6int),bub:"",bubT:0,who:0,flash:0,fall:1});
  p.aimAng=p.facing=-1.57;try{startMusic("w6bed");}catch(e){}
}
function w6CineSkip(){
  var C=W6B.cine;if(!C||C.t<0.4)return;
  if(C.k==="int"&&C.skip&&C.t<8.6){C.t=8.6;C.bub="";C.fall=0;C.landed=1;}
  else if(C.k==="end"&&C.skip&&C.t<9.2){C.t=9.2;C.bub="";}
}
function w6CineUpdate(dt){
  var C=W6B.cine,p=game.player;if(!C){game.state="playing";return;}
  if(p){p.muzzle=0;p.recoil=0;p.vx=p.vy=0;}
  C.t+=dt;if(C.bub)C.bubT+=dt;if(C.flash>0)C.flash-=dt*2;
  if(C.k==="int")w6IntUpdate(C,dt,p);else if(C.k==="end")w6EndUpdate(C,dt,p);
  if(typeof updateFX==="function")updateFX(dt);
}
function w6IntUpdate(C,dt,p){
  var t=C.t,base=w6Base(),S=W6_DATA.start;
  hellSetView(base*(t<2.8?1.0:t<8.4?0.8:0.8+0.2*smooth01((t-8.4)/0.8)));
  w6Cam(S.x,(t<2.8?S.y-40:t<5.6?p.y-30:t<8.4?S.y-60:p.y-20),1-Math.exp(-3*dt));
  p.aimAng=p.facing=-1.57;if(p.faceAng!=null)p.faceAng=-1.57;
  C.rp=t<3.6?clamp(t/0.6,0,1):clamp(1-(t-3.6)/0.8,0,1);
  /* low gravity: a slow, floaty fall out of the portal */
  if(t<2.8)C.fall=1;else if(!C.landed){var u=clamp((t-2.8)/1.6,0,1);C.fall=1-smooth01(u);if(u>=1){C.landed=1;C.fall=0;shake(7);w6Sfx("w6_land",0.8,0.7);w6Ring(p.x,p.y,160,70,0,"#e0f7fa",0);for(var i=0;i<16;i++){var d0=addParticle(p.x+rand(-12,12),p.y,i%2?"#cfd8dc":"#9fa8da",1.1,rand(-90,90),rand(-60,-8),rand(4,8),3);}}}
  if(t>0.3&&!C.ws){C.ws=1;w6Sfx("w6_portal",0.7);}
  if(t>4.7&&!C.h1){C.h1=1;w6Bub(C,W6_LINES.intro[0],0);}
  C.sa=clamp((t-6.2)/0.6,0,1)*(t>8.2?clamp((8.8-t)/0.6,0,1):1);
  if(t>6.4&&!C.s1){C.s1=1;w6Sfx("w6_roar",0.7);w6Bub(C,W6_LINES.intro[1],2);}
  if(t>8.4&&C.bub)C.bub="";
  if(t>=11.2)w6IntEnd();
}
function w6IntEnd(){
  var p=game.player;W6B.cine=null;hellSetView(w6Base());
  try{PROF.cine=PROF.cine||{};PROF.cine.w6int=(PROF.cine.w6int|0)+1;profSave();}catch(e){}
  game.state="countdown";game.countdown=3.2;game.countShown=4;game.camX=p.x;game.camY=p.y;
  try{startMusic("play");}catch(e){}
}
/* ---- round 6: Troe sealed in a crystal ---- */

/* lunar elites (rounds 3 and 8): a bigger, tougher version of a W6 zombie with a warning banner */
function w6EliteSpawn(types){var p=game.player,n=0;
  types.forEach(function(t,i){var a=Math.random()*6.283,s=w3SpotNear(p.x+Math.cos(a)*190,p.y+Math.sin(a)*140,0,90,16)||w3SpotNear(p.x,p.y,120,260,16);if(!s)return;
    var z=spawnZombie(t,s.x,s.y,game.wave);z.hp=z.maxHp=Math.round(z.maxHp*(t==="tank"?4.2:3.2));z.r=Math.round((z.r||14)*1.25);z.h=(z.h||40)*1.35;z.w6elite=1;z.damage=Math.round((z.damage||10)*1.3);
    game.zombies.push(z);n++;w6Ring(s.x,s.y,160,70,0,"#ce93d8",0);});
  if(n){game.banner=n>1?"⚠️ ¡ÉLITES LUNARES!":"⚠️ ¡UN COLOSO ALFA SE ACERCA!";game.bannerT=2.2;w6Sfx("w6_roar",0.55,1.15);shake(4);}
}
function w6CellSpawn(){
  var p=game.player;if(W6B.cell)return;
  if(p&&p.hero==="troe"){game.message=W6_LINES.troeSelf;game.messageTimer=3;return;}
  var s=w3SpotNear(318,322,0,90,16)||w3SpotNear(W6_DATA.start.x-140,W6_DATA.start.y,0,120,16)||{x:W6_DATA.start.x-120,y:W6_DATA.start.y};
  W6B.cell={x:s.x,y:s.y,t:0,hold:0,broke:0,bt:0};
  game.message="💎 ¡Hay alguien atrapado en un cristal! Acércate y quédate a su lado para liberarlo.";game.messageTimer=4;
  if(typeof troeLoad==="function")troeLoad();w6Sfx("w6_chime",0.5);
}
function w6CellTick(dt){
  var C=W6B.cell,p=game.player;if(!C||!p)return;C.t+=dt;
  if(C.broke){C.bt+=dt;return;}
  var d=dist(p.x,p.y,C.x,C.y);
  if(d<46&&!p.dead){C.hold+=dt;if(Math.random()<dt*8)addParticle(C.x+rand(-12,12),C.y-rand(10,40),"#b3e5fc",0.5,rand(-30,30),rand(-60,-20),rand(2,4),2);if(((C.hold*6)|0)!==((C.hold*6-dt*6)|0))w6Sfx("w6_crack",0.25,1+C.hold*0.3);}
  else C.hold=Math.max(0,C.hold-dt*0.7);
  if(C.hold>=1.2)w6CellBreak();
}
function w6CellBreak(){
  var C=W6B.cell,p=game.player;C.broke=1;C.bt=0;
  w6Sfx("w6_crack",0.9,0.8);w6Sfx("w6_free",0.8);shake(6);w6Ring(C.x,C.y,240,90,0,"#b3e5fc",0);
  for(var i=0;i<22;i++){var q=addParticle(C.x+rand(-14,14),C.y-rand(6,50),i%3?"#b3e5fc":"#ffffff",0.9,rand(-170,170),rand(-220,-30),rand(3,7),3);}
  var again=typeof troeUnlocked==="function"&&troeUnlocked();
  var lines=(again?W6_LINES.troeAgain:W6_LINES.troe).map(w6Line);
  setTimeout(function(){
    if(!game||game.state!=="playing")return w6CellDone();
    if(typeof tdDialog==="function")tdDialog(lines,w6CellDone,{cam:{x:C.x,y:C.y}});else w6CellDone();
  },650);
}
function w6CellDone(){
  var C=W6B.cell;if(!C||C.done)return;C.done=1;
  var isNew=typeof troeUnlock==="function"?troeUnlock():0;
  if(isNew){game.banner="🔫 ¡TROE DESBLOQUEADO!";game.bannerT=2.6;try{sfx("level",0.8);}catch(e){}}
  try{if(typeof raSpawn==="function"&&game.player&&game.player.hero!=="troe"&&!(typeof RA!=="undefined"&&RA.spawned&&RA.spawned.troe))raSpawn("troe",C.x,C.y+8);}catch(e){}
  game.message="Troe se une a la lucha. ¡A por esa voz desconocida!";game.messageTimer=2.6;
}
/* ---- round 10: SELENOX ---- */
function w6BossStart(){
  var p=game.player,S=W6_BOSS,B=W6_DATA.boss,wd=typeof waveDifficulty==="function"?waveDifficulty(game.wave):null,bs=wd?wd.bossHp:1.2;
  game.spawnQueue=[];game.state="playing";game.spawnTimer=0.5;game.graceT=0;
  var z=spawnZombie("boss",B.x,B.y,game.wave);
  z.isBoss=1;z.w6b="selenox";z.w6=null;z.w5=null;z.w4=null;z.w3=null;z.look={kind:"w6b",type:"boss",w6b:"selenox"};z.spawnT=0;z.elite=0;
  z.hp=z.maxHp=Math.round(S.hp*bs);z.r=S.r;z.h=S.h;z.speed=S.speed*CFG.SPD;z.damage=Math.round(S.dmg*(wd&&wd.dmg?wd.dmg:1));
  z.bName=S.name;z.bTag=S.tag;z.score=4000;z.xp=520;z.st="idle";z.stT=0;z.cd=1.8;z.face=-1;z.touchCd=0;z.anim=0;z.lift=0;z.sumCd=12;z.ph=1;z._drop=1;
  if(typeof placeOnGround==="function")placeOnGround(z);
  startBoss(z,S.line,S.bab,S.pitch);
  try{startMusic(S.mus);}catch(e){}
  p.invuln=Math.max(p.invuln||0,4.4);
}
function w6bAdd(type,x,y){var s=w3SpotNear(x,y,10,70,12)||{x:x,y:y},z=spawnZombie(type,s.x,s.y,game.wave);z.w6bAdd=1;z.spawnT=0.5;if(typeof placeOnGround==="function")placeOnGround(z);game.zombies.push(z);return z;}
function w6bAlive(){var n=0,i,z;for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(z.w6bAdd&&!z.dead&&!z.dying)n++;}return n;}
function w6bUpdate(z,dt){
  var p=game.player,dx=p.x-z.x,dy=p.y-z.y,d=Math.sqrt(dx*dx+dy*dy)||1;
  z.anim=(z.anim||0)+dt*5;z.touchCd-=dt;z.stT-=dt;if(z.w6inv>0){z.w6inv-=dt;if(z.w6inv<=0)z.w6inv=0;}z.sumCd-=dt;
  if(z.dying||z.st==="cine")return;
  if(z.stun>0){z.anim-=dt*4;return;}
  var f=z.hp/z.maxHp,ph=f>0.6?1:f>0.25?2:3,sp=z.speed*(ph===3?1.22:ph===2?1.08:1),K=ph===3?1.45:ph===2?1.2:1;
  if(ph>z.ph){z.ph=ph;z.st="phase";z.stT=1.4;z.w6inv=1.4;w6Sfx("w6_roar",0.9,ph===3?0.85:0.95);shake(10);w6Ring(z.x,z.y,280,170,Math.round(z.damage*0.6),"#b388ff",34);
    floatText(z.x,z.y-z.h,ph===2?"¡FASE 2!":"¡FASE FINAL!","#80deea");game.message=ph===2?"«¡La gravedad de la luna me obedece!»":"«¡Mi cristal arde! ¡ARRODÍLLATE!»";game.messageTimer=2.2;
    for(var q0=0;q0<16;q0++)addParticle(z.x+rand(-20,20),z.y-rand(10,60),q0%2?"#b388ff":"#80deea",0.8,rand(-160,160),rand(-200,-40),rand(3,7),3);}
  if(z.st==="phase"){if(z.stT<=0){z.st="idle";z.cd=0.5;}return;}
  if(z.st==="idle"){w3bFace(z,Math.atan2(dy,dx));
    if(d>80)w3bChase(z,sp,dt,dx,dy,d);
    z.cd-=dt*K;
    if(z.cd<=0){var r=Math.random();
      if(ph>=2&&z.sumCd<=0&&w6bAlive()<3){z.st="call";z.stT=0.8;w6Sfx("w6_roar",0.5,1.25);}
      else if(d<120&&r<0.34){z.st="slam_w";z.stT=ph===3?0.55:0.7;w6Tele(z.x,z.y,120,z.stT,"#b388ff");w6Sfx("w6_whoosh",0.4,0.7);}
      else if(ph>=2&&r<0.5&&!z.lastGrav){z.st="grav_w";z.stT=0.55;z.lastGrav=1;w6Sfx("w6_grav",0.6);}
      else if(ph===3&&r<0.66){z.st="laser_w";z.stT=0.9;z.la=Math.atan2(dy,dx);var sw=(Math.random()<0.5?1:-1)*1.0;z.la0=z.la-sw;z.la1=z.la+sw;w6LineFx(z.x,z.y,z.la0,420,16,0.9,"#80deea");w6Sfx("w6_laser_c",0.7);z.lastGrav=0;}
      else if(r<0.72){z.st="meteor_w";z.stT=0.6;w6Sfx("w6_roar",0.45,1.15);z.lastGrav=0;}
      else{z.st="orb_w";z.stT=0.6;z.lastGrav=0;}}}
  else if(z.st==="slam_w"){if(z.stT<=0){w6Ring(z.x,z.y,300,150,Math.round(z.damage*1.15),"#b388ff",30);if(d<70+p.r)hurtPlayer(p,Math.round(z.damage*1.25));w6Sfx("w6_slam",0.8);shake(9);
      for(var q=0;q<12;q++)addParticle(z.x+rand(-24,24),z.y,q%2?"#b0bec5":"#7e57c2",0.6,rand(-150,150),rand(-110,-10),rand(4,7),3);
      for(var tq=0;tq<TR.turs.length;tq++){var T=TR.turs[tq];if(!T.dead&&dist(T.x,T.y,z.x,z.y)<150)troeTurretHurt(T,z.damage*2.5,z);}
      if(ph===3&&!z.c3){z.c3=1;z.st="slam_w";z.stT=0.45;w6Tele(z.x,z.y,120,0.45,"#b388ff");}else{z.c3=0;z.st="rec";z.stT=0.6;}}}
  else if(z.st==="meteor_w"){if(z.stT<=0){var nM=ph===3?7:ph===2?6:4,j;for(j=0;j<nM;j++){var ra=Math.random()*6.283,rr=j===0?0:rand(30,130),mx=p.x+Math.cos(ra)*rr,my=p.y+Math.sin(ra)*rr*0.7,ms=w3SpotNear(mx,my,0,40,10)||{x:mx,y:my};w6Strike(ms.x,ms.y,30,1.05+j*0.12,Math.round(z.damage*1.0),{boss:1,snd:j%2===0?1:0});}z.st="rec";z.stT=0.5;}}
  else if(z.st==="orb_w"){if(z.stT<=0){var nO=ph===3?16:ph===2?12:9,o=Math.random()*6.283,k;for(k=0;k<nO;k++)w6BOrb(z.x,z.y-16,o+k/nO*6.283,ph===3?150:125,Math.max(5,Math.round(z.damage*0.6)));
      if(ph>=2)setTimeout(function(){if(z.dying||!game||game.state!=="playing")return;for(var k2=0;k2<nO;k2++)w6BOrb(z.x,z.y-16,o+(k2+0.5)/nO*6.283,125,Math.max(5,Math.round(z.damage*0.6)));w6Sfx("w6_orb",0.5,0.8);},450);
      w6Sfx("w6_orb",0.6,0.7);w6Sfx("w6_chime",0.3,1.4);z.st="rec";z.stT=0.6;}}
  else if(z.st==="grav_w"){if(z.stT<=0){W6.fx.push({k:"vortex",x:z.x,y:z.y,t:0,max:1.9,pull:ph===3?95:78});z.st="grav";z.stT=1.9;game.message="«¡Ven a mí!»";game.messageTimer=1.4;}}
  else if(z.st==="grav"){if(z.stT<=0.6&&!z.gs){z.gs=1;w6Tele(z.x,z.y,120,0.6,"#b388ff");}if(z.stT<=0){z.gs=0;z.st="slam_w";z.stT=0.05;}}
  else if(z.st==="laser_w"){w3bFace(z,z.la0);if(z.stT<=0){W6.fx.push({k:"laser",x:z.x,y:z.y,a0:z.la0,a1:z.la1,len:420,w:14,h:w6SprH(W6_BOSS.H)*0.62/layout.scale,t:0,max:1.6,dmg:Math.round(z.damage*1.1),cd:0});w6Sfx("w6_laser",0.8);z.st="laser";z.stT=1.6;}}
  else if(z.st==="laser"){var u=clamp(1-z.stT/1.6,0,1);w3bFace(z,z.la0+(z.la1-z.la0)*smooth01(u));if(z.stT<=0){z.st="rec";z.stT=0.6;}}
  else if(z.st==="call"){if(z.stT<=0){for(var c=0;c<2;c++)w6bAdd(Math.random()<0.5?"fast":"exploder",z.x+rand(-60,60),z.y+rand(-30,40));z.sumCd=13;z.st="rec";z.stT=0.35;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(0.7,1.2);}}
  w3bSafe(z);
  if(z.touchCd<=0&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+2){hurtPlayer(p,Math.round(z.damage*0.8));z.touchCd=0.9;}
}
function w6bFrame(z){var s=z.st||"";if(/^(slam|orb|laser)/.test(s))return "w6_selenox_atk_f";if(/^(meteor|grav|phase|call)/.test(s)||(game.state==="boss_intro"&&z.introT<2.6&&z.introT>1.2))return "w6_selenox_roar_f";return "w6_selenox_f";}
function w6bDraw(z){
  var sc=layout.scale,t=game.time||0,key=w6bFrame(z),im=W6.spr[key]||W6.spr.w6_selenox_f,M=W6_META[key]||W6_META.w6_selenox_f;if(!im)return;
  var h=w6SprH(W6_BOSS.H),w=h*M.w/M.h,face=z.face||(Math.cos(z.aimAng||0)<0?-1:1),a=z.dying?clamp(1-(z.w6fadeT||0)/2.2,0,1):1;
  var lift=z.lift||0,sx=1,sy=1,rot=0,g=Math.sin(z.anim*1.1);
  if(game.state==="boss_intro"&&z._drop){var di=clamp((z.introT-3.0)/1.2,0,1);lift+=di*di*260;}
  if(z.st==="idle"){sy=1+0.025*g;rot=g*0.025;lift+=Math.abs(g)*2;}
  else if(/_w$/.test(z.st||"")){var wu=clamp(1-z.stT/0.7,0,1);sy=1+0.06*wu;sx=1-0.03*wu;lift+=wu*6;rot=Math.sin(t*36)*0.012;}
  else if(z.st==="rec"){sy=0.94;sx=1.05;}
  else if(z.st==="grav"){rot=Math.sin(t*8)*0.04;lift+=4+Math.sin(t*6)*3;}
  else if(z.st==="phase"){sy=1+0.05*Math.sin(t*30);}
  if(z.dying){sy*=1-0.25*(1-a);rot+=(1-a)*0.2*face;lift-=(1-a)*12;}
  var s=toScreen(z.x,z.y),k=1/(1+Math.max(0,lift)/60);
  if(typeof softShadowSpr==="function"){var rw=(z.r*1.35+8)*sc*k;ctx.globalAlpha=0.5*k*a;ctx.drawImage(softShadowSpr(),s.x-rw,s.y-rw*0.36,rw*2,rw*0.72);ctx.globalAlpha=1;}
  if(z.ph>=2&&!z.dying){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(z.ph===3?0.36:0.2)+0.1*Math.sin(t*5);var g2=h*0.62;ctx.drawImage(glowSpr(z.ph===3?"#00e5ff":"#b388ff"),s.x-g2,s.y-h*0.8-lift*sc,g2*2,g2*1.6);ctx.restore();}
  if(z.w6inv){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.45+0.3*Math.sin(t*20);var g3=h*0.72;ctx.drawImage(glowSpr("#e1bee7"),s.x-g3,s.y-h*0.86-lift*sc,g3*2,g3*1.8);ctx.restore();}
  ctx.save();ctx.globalAlpha=a;ctx.translate(s.x,s.y-lift*sc);if(rot)ctx.rotate(rot);if(face<0)ctx.scale(-1,1);ctx.scale(sx,sy);
  ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);
  if((z.hitFlash>0||(z.stun>0&&Math.sin(t*20)>0))&&!z.dying){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*0.5;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);}
  if(z.dying){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-a)*0.9;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);}
  ctx.restore();ctx.globalAlpha=1;
  if(/_w$/.test(z.st||"")&&!z.dying){var ts=toScreen(z.x,z.y);ctx.save();ctx.font="900 "+Math.round(20*sc)+"px system-ui";ctx.textAlign="center";ctx.lineWidth=4;ctx.strokeStyle="rgba(0,0,0,0.7)";var ty=ts.y-h*1.02-lift*sc+Math.sin(t*20)*2;ctx.strokeText("!",ts.x,ty);ctx.fillStyle="#ff5252";ctx.fillText("!",ts.x,ty);ctx.restore();}
}
function w6bDefeated(z){
  z.deathT=99;W6.fx=[];game.message=null;game.messageTimer=0;
  game.zombies=game.zombies.filter(function(o){return o===z;});game.projectiles.length=0;
  var p=game.player;p.vx=p.vy=0;W6B.doneTime=game.time||0;
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopCombatLoops==="function")stopCombatLoops();
  try{var w=PROF.worlds.w6;w.bosses.selenox=(w.bosses.selenox|0)+1;profSave();}catch(e){}
  w6Sfx("w6b_selenox",1);shake(14);
  var B=W6_DATA.boss;W6B.yo={x:z.x+(z.x<B.x?40:-40),y:z.y-34,t:0,a:0,free:0};
  setTimeout(function(){
    if(!game||!game.boss||game.boss!==z)return;
    var lines=W6_LINES.defeat.map(w6Line);
    var go=function(){w6CineGo({k:"end",t:0,skip:!!(PROF.cine&&PROF.cine.w6end),bub:"",bubT:0,who:0,flash:0});try{startMusic("menu");}catch(e){}};
    if(typeof tdDialog==="function")tdDialog(lines,go,{cam:{x:z.x,y:z.y}});else go();
  },900);
}
function w6GrantReward(){
  try{var w=PROF.worlds.w6;var first=!(w.yoshi|0);w.yoshi=(w.yoshi|0)+1;
    var R={first:first,gems:0,chest:null,full:0,troe:0};
    if(first){var ci=chestGrant("asombroso");if(ci>=0)R.chest="asombroso";else R.full=1;R.gems=gemsAdd(R.full?120:100,"luna");}
    else R.gems=gemsAdd(18,"luna");
    if(typeof troeUnlock==="function")R.troe=troeUnlock();
    W6B.reward=R;profSave();}catch(e){}
}
function w6EndUpdate(C,dt,p){
  var t=C.t,z=game.boss,Y=W6B.yo,base=w6Base();
  hellSetView(base*(t<1.8?1-0.2*smooth01(t/1.8):0.8));
  w6Cam(z&&t<2.4?z.x:(p.x+Y.x)/2,z&&t<2.4?z.y-30:(p.y+Y.y)/2-10,1-Math.exp(-3*dt));
  if(z&&t<2.2){z.w6fadeT=t;if(Math.random()<0.7)addParticle(z.x+rand(-18,18),z.y-rand(0,60),Math.random()<0.5?"#b388ff":"#e0f7fa",0.8,rand(-60,60),rand(-160,-40),rand(2,6),3);}
  if(t>=2.2&&z&&!C.zgone){C.zgone=1;z.dead=1;var i0=game.zombies.indexOf(z);if(i0>=0)game.zombies.splice(i0,1);game.boss=null;game.bossFight=0;C.flash=0.9;w6Sfx("w6_crack",1,0.7);w6Sfx("w6_free",0.9);
    for(var q=0;q<26;q++)addParticle(Y.x+rand(-16,16),Y.y-rand(0,40),q%2?"#b3e5fc":"#e1bee7",1,rand(-200,200),rand(-240,-40),rand(3,7),3);}
  Y.a=clamp((t-2.3)/0.4,0,1);
  if(t>2.8&&!C.y1){C.y1=1;w3Sfx("w3_bark",0.9);w6Bub(C,W6_LINES.end[0],1);}
  if(t>3.0&&t<5.2){var tx=p.x+(Y.x<p.x?-26:26),ty=p.y+4;if(dist(Y.x,Y.y,tx,ty)>6){var a=Math.atan2(ty-Y.y,tx-Y.x);Y.x+=Math.cos(a)*150*dt;Y.y+=Math.sin(a)*150*dt;Y.mv=1;}else Y.mv=0;}else Y.mv=0;
  if(t>4.2&&!C.h1){C.h1=1;w6Bub(C,W6_LINES.end[1],0);p.aimAng=p.facing=Math.atan2(Y.y-p.y,Y.x-p.x);}
  if(t>6.4&&!C.k1){C.k1=1;var me=p.hero==="troe";w6Bub(C,me?"Buen trabajo, Yoshi. Mi nave está lista: ¡nos vamos a casa!":W6_LINES.end[2],me?0:3);w6Sfx("w6_beep",0.5);}
  if(t>9.0&&C.bub)C.bub="";
  if(t>=9.6)w6EndEnd();
}
function w6EndEnd(){
  W6B.cine=null;hellSetView(w6Base());
  try{PROF.cine=PROF.cine||{};PROF.cine.w6end=(PROF.cine.w6end|0)+1;profSave();}catch(e){}
  w6GrantReward();
  W6B.story={t:0};game.state="w6_story";w6Sfx("w6_chest",0.7);
}
function w6StoryEnd(){
  if(game.state!=="w6_story")return;
  game.boss=null;game.bossFight=0;W6B.story=null;W6B.yo=null;
  try{grantAccountXP(((game.player.runXP*0.25)|0)+80);}catch(e){}
  game.state="level_done";game.hell={t:0,doneTime:W6B.doneTime||game.time,w6:1};
  try{startMusic("menu");}catch(e){}try{sfx("level",1);}catch(e){}layoutMenuButtons();
}
(function(){
  var _ed=v22EndData;
  v22EndData=function(kind){
    var d=_ed.apply(this,arguments),h=game.hell;
    if(kind==="victory"||!(h&&h.w6))return d;
    var p=game.player||{},hero=(HEROES.filter(function(x){return x.id===p.hero;})[0]||{}).name||"—",tt=(h&&h.doneTime)||game.time||0,mm=Math.floor(tt/60),ss=Math.floor(tt%60),r=d.r;
    d.w2=0;d.w3=1;d.title="¡MUNDO 6 COMPLETADO!";d.sub="Selenox ha caído y Yoshi vuelve a casa contigo… y con Troe.";
    d.acc="#80deea";d.g=["#ffffff","#80deea"];d.stroke="#0a0f2a";
    d.rows=[["💀","Bajas",""+(game.kills||0)],["⏱","Tiempo",mm+":"+(ss<10?"0":"")+ss],["🦸","Héroe",hero],["🌙","Mundo","Luna Remota"]];
    if(r){if(r.xp)d.rows.push(["✨","XP de cuenta","+"+fmtN(r.xp)]);if(r.coins)d.rows.push(["🪙","Monedas","+"+fmtN(r.coins)]);}
    d.hint="¡Victoria! Puedes volver a jugar cualquier mundo cuando quieras.";
    var R=W6B.reward;d.rib=R?"🌙 BOTÍN LUNAR   "+(R.chest?"🌈 Cofre Asombroso   ":R.full?"(ranuras llenas)   ":"")+"💎 +"+R.gems+" gemas"+(R.troe?"   🔫 Troe desbloqueado":""):(r&&r.lvUp?"⭐ ¡Cuenta nivel "+r.lvUp+"!":"");
    d.rainbow=!!(R&&R.chest);
    return d;
  };
})();
/* ---------- hooks ---------- */
(function(){
  var _bc=beginCombat;
  beginCombat=function(){
    if(w6On()&&w6Ready()&&(game.wave|0)===9){w6BossStart();return;}
    /* the W1 mid-bosses (Coloso / Ícaro / Gorgona) never come to the Moon: rounds 3 and 8 bring lunar elites, round 6 the crystal prison */
    if(w6On()&&w6Ready()&&((game.wave|0)===2||(game.wave|0)===5||(game.wave|0)===7)){var p=game.player,w=game.wave|0;
      p.invuln=Math.max(p.invuln||0,0.9);game.state="playing";game.spawnTimer=0.5;game.graceT=1.4;game.bossSpawned=1;
      if(w===5)w6CellSpawn();else w6EliteSpawn(w===2?["tank"]:["tank","spitter"]);
      return;}
    return _bc.apply(this,arguments);
  };
  var _umb=updateMiniBoss;updateMiniBoss=function(z,dt){if(z&&z.w6b)return w6bUpdate(z,dt);return _umb.apply(this,arguments);};
  var _ath=artTargetH;artTargetH=function(look,sc){if(look&&look.kind==="w6b")return 31*sc*(CFG.CHAR||1)*W6_BOSS.H;return _ath.apply(this,arguments);};
  var _hz=hurtZombie;hurtZombie=function(z,dmg){if(z&&z.w6b&&(z.w6inv||(game.state==="boss_intro")))return;return _hz.apply(this,arguments);};
  var _kz=killZombie;
  killZombie=function(z){
    var was=z&&!z.dying&&!z.dead&&z.w6b;
    var r=_kz.apply(this,arguments);
    if(was&&z.dying)w6bDefeated(z);
    return r;
  };
  var _dz=drawZ;drawZ=function(z){if(z&&z.w6b&&W6.spr.w6_selenox_f){w6bDraw(z);return;}return _dz.apply(this,arguments);};
  if(typeof dsBoss==="function"){var _db=dsBoss;dsBoss=function(z){if(z&&z.w6b){if(z._dsBoss)return 0;z._dsBoss=1;return 1;}return _db.apply(this,arguments);};}
  if(typeof dsBossKey==="function"){var _dbk=dsBossKey;dsBossKey=function(z){if(z&&z.w6b)return "w6_selenox";return _dbk.apply(this,arguments);};}
  if(typeof bzbSpeaker==="function"){var _bs=bzbSpeaker;bzbSpeaker=function(L){var b=game&&game.boss;if(L&&L.who==="boss"&&!L.at&&b&&b.w6b&&!(b.dead)){return{x:b.x,y:b.y,h:w6SprH(W6_BOSS.H)*0.92,lift:b.lift||0};}return _bs.apply(this,arguments);};}
  var _wc=onWaveCleared;onWaveCleared=function(){if(w6On()&&((game.wave|0)===9)&&(W6B.cine||W6B.story||W6B.yo||game.state==="td_dlg"||game.state==="w6_cine"||game.state==="w6_story"))return;return _wc.apply(this,arguments);};
  var _sg=startGame;
  startGame=function(){
    var r=_sg.apply(this,arguments);
    W6B.cine=null;W6B.story=null;W6B.reward=null;W6B.cell=null;W6B.yo=null;W6B.dec=0;
    if(WORLD.cur===6&&game&&game.state==="countdown"&&w6Ready()){w6IntroStart();try{if(typeof v231Fetch==="function"){v231Fetch("b_selenox");v231Fetch("w6bed");}}catch(e){}}
    return r;
  };
  var _ct=createTitleState;createTitleState=function(){W6B.cine=null;W6B.story=null;W6B.cell=null;W6B.yo=null;return _ct.apply(this,arguments);};
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){
    if(WORLD.cur===6&&game&&game.player&&!(typeof HELL!=="undefined"&&HELL.active)){
      var st=game.state;
      if(st==="w6_cine"){w6CineUpdate(dt);return 1;}
      if(st==="w6_story"){W6B.story.t+=dt;if(typeof updateFX==="function")updateFX(dt);if(W6B.story.t>16)w6StoryEnd();return 1;}
      if(st==="playing"){w6CellTick(dt);
        if(!W6B.dec&&(game.wave|0)>=8&&typeof v231Decode==="function"){try{if(V231M.ab.b_selenox){v231Decode("b_selenox");W6B.dec=1;}else v231Fetch("b_selenox");}catch(e){}}}
      if(st==="boss_intro"){var b=game.boss;if(b&&b.w6b&&b._drop&&b.introT<=3.0){b._drop=0;shake(12);w6Sfx("w6_slam",0.9,0.8);w6Sfx("w6_roar",0.8);w6Ring(b.x,b.y,260,140,0,"#b388ff",0);for(var i=0;i<18;i++)addParticle(b.x+rand(-30,30),b.y,i%2?"#cfd8dc":"#7e57c2",0.8,rand(-200,200),rand(-120,-10),rand(4,8),3);}}
    }
    return _pre.apply(this,arguments);
  };
  var _hds=hellDrawScreen;
  hellDrawScreen=function(){
    if(WORLD.cur===6&&game&&!(typeof HELL!=="undefined"&&HELL.active)){var st=game.state;
      if(st==="w6_cine"){w6DrawOver();w6DrawCine();return 1;}
      if(st==="w6_story"){w6DrawStory();return 1;}
    }
    return _hds.apply(this,arguments);
  };
  var _dw=drawWorld;drawWorld=function(){var r=_dw.apply(this,arguments);try{if(WORLD.cur===6&&game&&game.player){w6CellDraw();w6YoshiDraw();}}catch(e){W6.err=(W6.err|0)+1;W6.errMsg=String(e&&e.message);}return r;};
  window.addEventListener("pointerdown",function(e){
    if(!game||WORLD.cur!==6)return;
    if(game.state==="w6_cine"){w6CineSkip();e.stopPropagation();e.preventDefault();}
    else if(game.state==="w6_story"){if(W6B.story&&W6B.story.t>1.6)w6StoryEnd();e.stopPropagation();e.preventDefault();}
  },true);
})();
/* ---------- drawing: crystal prison, Yoshi, cinematics, victory card ---------- */
function w6CellDraw(){
  var C=W6B.cell;if(!C||(C.broke&&C.bt>0.7))return;if(!onScreen(C.x,C.y,90))return;
  var sc=layout.scale,s=toScreen(C.x,C.y),t=game.time||0,h=w6SprH(1.25),a=C.broke?clamp(1-C.bt/0.7,0,1):1;
  if(!C.broke&&typeof troeDrawNPC==="function"){ctx.save();ctx.globalAlpha=0.9;troeDrawNPC(C.x,C.y,0,1,"idle",0.85);ctx.restore();}
  ctx.save();ctx.globalAlpha=a;ctx.translate(s.x,s.y);
  var w=h*0.55,shk=C.hold>0?Math.sin(t*60)*C.hold*2:0;ctx.translate(shk,0);
  var gr=ctx.createLinearGradient(0,-h,0,0);gr.addColorStop(0,"rgba(225,245,255,0.55)");gr.addColorStop(0.5,"rgba(128,222,234,0.32)");gr.addColorStop(1,"rgba(124,77,255,0.45)");
  ctx.fillStyle=gr;ctx.strokeStyle="rgba(255,255,255,0.85)";ctx.lineWidth=1.6*sc;ctx.beginPath();ctx.moveTo(-w*0.5,0);ctx.lineTo(-w*0.62,-h*0.55);ctx.lineTo(-w*0.2,-h*1.08);ctx.lineTo(w*0.25,-h*1.0);ctx.lineTo(w*0.6,-h*0.5);ctx.lineTo(w*0.48,0);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.globalAlpha=a*0.6;ctx.beginPath();ctx.moveTo(-w*0.2,-h*1.08);ctx.lineTo(-w*0.05,-h*0.4);ctx.lineTo(w*0.25,-h*1.0);ctx.moveTo(-w*0.05,-h*0.4);ctx.lineTo(-w*0.5,0);ctx.moveTo(-w*0.05,-h*0.4);ctx.lineTo(w*0.48,0);ctx.stroke();
  if(C.hold>0){ctx.globalAlpha=a;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.2*sc;ctx.beginPath();var n=Math.ceil(C.hold*8);for(var k=0;k<n;k++){var ax=Math.sin(k*2.3)*w*0.4,ay=-h*(0.2+((k*0.37)%0.7));ctx.moveTo(ax,ay);ctx.lineTo(ax+Math.cos(k*1.7)*w*0.25,ay+Math.sin(k*1.7)*h*0.12);}ctx.stroke();}
  ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*(0.25+0.12*Math.sin(t*3));ctx.drawImage(glowSpr("#80deea"),-w,-h*1.1,w*2,h*1.2);ctx.restore();
  if(!C.broke){var R=22*sc,cy=s.y-h-14*sc,u=clamp(C.hold/1.2,0,1);ctx.save();ctx.fillStyle="rgba(4,14,24,0.75)";ctx.beginPath();ctx.arc(s.x,cy,R*0.62,0,7);ctx.fill();ctx.strokeStyle="#80deea";ctx.lineWidth=3*sc;ctx.beginPath();ctx.arc(s.x,cy,R*0.5,-Math.PI/2,-Math.PI/2+6.283*u);ctx.stroke();ctx.font="900 "+Math.round(11*sc)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff";ctx.fillText("💎",s.x,cy+0.5);ctx.restore();}
  /* off-screen pointer is handled by the base objective arrow when present; a soft beacon otherwise */
}
function w6YoshiDraw(){
  var Y=W6B.yo;if(!Y||Y.a<=0)return;var t=game.time||0,hop=Y.mv?Math.abs(Math.sin(t*14))*6:Math.abs(Math.sin(t*5))*2;
  if(typeof w5DrawSpr==="function"&&typeof W3!=="undefined"&&W3.spr.yoshi_cute_f){var s=toScreen(Y.x,Y.y);ctx.save();ctx.globalAlpha=0.35*Y.a;if(typeof softShadowSpr==="function")ctx.drawImage(softShadowSpr(),s.x-12*layout.scale,s.y-3*layout.scale,24*layout.scale,7*layout.scale);ctx.restore();
    w5DrawSpr("yoshi_cute_f",Y.x,Y.y,w6SprH(0.78),Y.x<game.player.x?1:-1,{alpha:Y.a,lift:hop});
    if(Y.a<1){var s2=toScreen(Y.x,Y.y);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-Y.a)*0.9;ctx.drawImage(glowSpr("#ffe082"),s2.x-30*layout.scale,s2.y-40*layout.scale,60*layout.scale,50*layout.scale);ctx.restore();}}
}
function w6DrawCine(){
  var C=W6B.cine;if(!C)return;var t=C.t,sc=layout.scale,p=game.player;
  var end=C.k==="int"?11.2:9.6;
  var a=clamp(t/0.5,0,1)*(t>end-0.4?clamp((end-t)/0.4,0,1):1),hb=hellLetterbox(a),bsc=Math.min(1.5,Math.max(0.9,sc*0.9));
  if(C.k==="int"&&C.rp>0){var S0=W6_DATA.start,rs=toScreen(S0.x,S0.y),R=46*sc*C.rp,ry=rs.y-SH*0.62;ctx.save();
    for(var k=0;k<4;k++){ctx.globalAlpha=0.75*C.rp*(1-k*0.18);ctx.strokeStyle=k%2?"#80deea":"#ffd54f";ctx.lineWidth=(4-k*0.6)*sc;ctx.beginPath();ctx.ellipse(rs.x,ry,R*(1-k*0.14)*(1+0.05*Math.sin(t*6+k)),R*0.42*(1-k*0.14),0,0,7);ctx.stroke();}
    ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.55*C.rp;ctx.drawImage(glowSpr("#e0f7fa"),rs.x-R,ry-R*0.6,R*2,R*1.2);ctx.restore();}
  if(C.k==="int"&&C.fall>0){var ps=toScreen(p.x,p.y),fl=C.fall*SH*0.62;ctx.save();ctx.globalAlpha=0.45;ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr("#b3e5fc"),ps.x-30*sc,ps.y-fl-60*sc,60*sc,80*sc);ctx.restore();
    try{tryDrawArt(p.x,p.y,p.look,-1.57,t*0.4,{noShadow:1,lift:fl/sc,scale:p.scale||1,pose:"hurt"});}catch(e){}}
  if(C.k==="int"&&C.sa>0){var S1=W6_DATA.start,sx=S1.x,sy=S1.y-95;var im=W6.spr.w6_selenox_roar_f,M=W6_META.w6_selenox_roar_f;if(im){var ss=toScreen(sx,sy),hh=w6SprH(2.4),ww=hh*M.w/M.h;ctx.save();ctx.globalAlpha=C.sa*0.85;ctx.translate(ss.x,ss.y-(20+Math.sin(t*2)*3)*sc);ctx.scale(-1,1);ctx.drawImage(im,-ww*M.fx,-hh*M.fy,ww,hh);
      ctx.globalCompositeOperation="source-atop";ctx.globalAlpha=0.55*C.sa;ctx.fillStyle="#0d0a24";ctx.fillRect(-ww*M.fx,-hh*M.fy,ww,hh);ctx.restore();
      ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.3*C.sa;var gs=w6SprH(1.6);ctx.drawImage(glowSpr("#b388ff"),ss.x-gs,ss.y-gs*1.3,gs*2,gs*1.4);ctx.restore();}}
  if(C.bub){var x,y,col,fy=null;
    if(C.who===0){var hs=toScreen(p.x,p.y);x=hs.x;y=hs.y-w6SprH(1.05)-6*sc-(C.k==="int"&&C.fall>0?C.fall*SH*0.62:0);col="#283593";}
    else if(C.who===1){var Y=W6B.yo,yp=Y?toScreen(Y.x,Y.y):toScreen(p.x+30,p.y);x=yp.x;y=yp.y-w6SprH(0.8)-6*sc;col="#5d4037";}
    else if(C.who===2){var b=game.boss,bs=b?toScreen(b.x,b.y):toScreen(W6_DATA.start.x,W6_DATA.start.y-95);x=bs.x;y=bs.y-(b?w6SprH(W6_BOSS.H)*0.95:w6SprH(2.4)*1.05)-(b?0:20)*sc;fy=bs.y;col="#4527a0";}
    else{var T=null;try{if(typeof RA!=="undefined"&&RA.list)T=RA.list.filter(function(o){return o.hero==="troe";})[0];}catch(e){}var tp=T?toScreen(T.x,T.y):toScreen(p.x-30,p.y);x=tp.x;y=tp.y-w6SprH(1.1)-6*sc;col="#006064";}
    var pop=C.bubT<0.15?0.6+0.4*(C.bubT/0.15):1;cabBubble(x,y,C.bub,bsc*0.95,pop,col,{top:hb+6,bot:SH-hb-6,fy:fy});}
  if(C.flash>0){ctx.fillStyle="rgba(235,245,255,"+clamp(C.flash,0,1)+")";ctx.fillRect(0,0,SW,SH);}
  if(C.k==="int"){
    if(t<2.9){var ta=clamp(t/0.4,0,1)*clamp((2.9-t)/0.4,0,1);ctx.save();ctx.fillStyle="rgba(6,6,24,"+(0.55*ta)+")";ctx.fillRect(0,hb,SW,SH-hb*2);ctx.restore();
      w3NameCard("CAPÍTULO 2 · NIVEL 3","LA LUNA REMOTA",ta,SH*0.4,["#ffffff","#b3e5fc","#7c4dff"]);
      ctx.save();ctx.globalAlpha=ta*clamp((t-0.6)/0.5,0,1);var fz=Math.round(Math.min(15,SH*0.04));ctx.font="italic 600 "+fz+"px system-ui";ctx.textAlign="center";ctx.fillStyle="#e3f2fd";ctx.strokeStyle="rgba(0,0,0,0.8)";ctx.lineWidth=4;
      var l1="Seguiste a Yoshi por el Portal del Sol… y el portal te lanzó a una luna lejana.";if(ctx.measureText(l1).width>SW*0.92){ctx.font="italic 600 "+Math.round(fz*SW*0.92/ctx.measureText(l1).width)+"px system-ui";}ctx.strokeText(l1,SW/2,SH*0.62);ctx.fillText(l1,SW/2,SH*0.62);ctx.restore();}
    if(t>8.6){var tb=clamp((t-8.6)/0.4,0,1)*(t>10.8?clamp((11.2-t)/0.4,0,1):1);ctx.save();ctx.fillStyle="rgba(6,6,24,"+(0.4*tb)+")";ctx.fillRect(0,hb,SW,SH-hb*2);ctx.restore();
      w3NameCard("OBJETIVO: RESCATA A YOSHI","SELENOX LO TIENE EN SU TRONO DE CRISTAL",tb,SH*0.36,["#ffffff","#b3e5fc","#00b8d4"]);}
  }
  var canSkip=(C.k==="int"&&C.skip&&t>0.4&&t<8.6)||(C.k==="end"&&C.skip&&t>0.4&&t<9.2);
  if(canSkip){ctx.save();ctx.globalAlpha=0.6;ctx.font="12px system-ui";ctx.fillStyle="#fff";ctx.textAlign="right";ctx.fillText("Toca para saltar",SW-layout.safe.r-14,SH-8);ctx.restore();}
}
function w6FitFont(txt,px,maxW,style){ctx.font=style+" "+px+"px system-ui";var w=ctx.measureText(txt).width;if(w>maxW){px=Math.max(9,Math.floor(px*maxW/w));ctx.font=style+" "+px+"px system-ui";}return px;}
function w6DrawStory(){
  var S=W6B.story;if(!S)return;var t=S.t,i,sc=Math.min(SW/844,SH/390);
  var a=clamp(t/0.6,0,1);
  var bg=ctx.createLinearGradient(0,0,0,SH);bg.addColorStop(0,"rgba(10,8,40,"+(0.6+0.36*a)+")");bg.addColorStop(1,"rgba(2,2,12,"+(0.6+0.36*a)+")");ctx.fillStyle=bg;ctx.fillRect(0,0,SW,SH);
  var spr=w6MoteSpr();ctx.save();ctx.globalCompositeOperation="lighter";for(i=0;i<46;i++){var sx=((i*97.3)%SW),sy=((i*53.7)%SH),r=(1+i%3)*sc,tw=0.3+0.7*Math.abs(Math.sin(t*(1+i%4)+i));ctx.globalAlpha=a*0.6*tw;ctx.drawImage(spr,sx-r*2,sy-r*2,r*4,r*4);}
  for(i=0;i<14;i++){var u=((t*0.25+i*0.071)%1),cx=SW/2+Math.cos(i*0.9+t*0.3)*SW*0.3*u,cy=SH*0.48+Math.sin(i*0.9+t*0.3)*SH*0.2*u;ctx.globalAlpha=a*0.5*(1-u);ctx.drawImage(glowSpr(i%2?"#80deea":"#ffd54f"),cx-8*sc,cy-8*sc,16*sc,16*sc);}ctx.restore();
  ctx.globalAlpha=1;ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
  var t1=clamp((t-0.3)/0.5,0,1);if(t1>0){var fs1=w6FitFont("¡LUNA REMOTA COMPLETADA!",Math.round(Math.min(30,SW*0.04)),SW*0.9,"900");ctx.globalAlpha=t1;ctx.strokeStyle="#060420";ctx.lineWidth=6;ctx.strokeText("¡LUNA REMOTA COMPLETADA!",SW/2,SH*0.2);
    var g1=ctx.createLinearGradient(0,SH*0.2-fs1/2,0,SH*0.2+fs1/2);g1.addColorStop(0,"#ffffff");g1.addColorStop(1,"#80deea");ctx.fillStyle=g1;ctx.fillText("¡LUNA REMOTA COMPLETADA!",SW/2,SH*0.2);}
  var word="¡YOSHI RESCATADO!",t2=t-1.4;
  if(t2>0){var fs2=Math.round(Math.min(78,SH*0.2,SW*0.09)),pu=t2<0.4?1.25-0.25*(t2/0.4):1+0.015*Math.sin(t*2.5);
    ctx.save();ctx.translate(SW/2,SH*0.47);ctx.scale(pu,pu);ctx.font="italic 900 "+fs2+"px Georgia,serif";var full=ctx.measureText(word).width;if(full>SW*0.9){fs2=Math.floor(fs2*SW*0.9/full);ctx.font="italic 900 "+fs2+"px Georgia,serif";}
    ctx.globalAlpha=clamp(t2/0.3,0,1);
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha*=0.45;ctx.drawImage(glowSpr("#ffd54f"),-fs2*3.6,-fs2*1.1,fs2*7.2,fs2*2.2);ctx.restore();
    ctx.strokeStyle="rgba(6,4,32,0.95)";ctx.lineWidth=12;ctx.strokeText(word,0,0);var g2=ctx.createLinearGradient(0,-fs2*0.6,0,fs2*0.4);g2.addColorStop(0,"#ffffff");g2.addColorStop(0.5,"#ffe082");g2.addColorStop(1,"#80deea");ctx.fillStyle=g2;ctx.fillText(word,0,0);
    ctx.restore();}
  var t3=clamp((t-2.8)/0.6,0,1);if(t3>0){ctx.globalAlpha=t3;var l1="Selenox ha caído y su cristal se ha roto en mil pedazos.",l2="Yoshi vuelve a casa contigo… y Troe pilota la nave.";var fz=Math.round(Math.min(16,SH*0.042));w6FitFont(l1,fz,SW*0.86,"italic 600");ctx.fillStyle="#e3f2fd";ctx.strokeStyle="rgba(0,0,0,0.85)";ctx.lineWidth=4;
    ctx.strokeText(l1,SW/2,SH*0.68);ctx.fillText(l1,SW/2,SH*0.68);w6FitFont(l2,fz,SW*0.86,"italic 600");ctx.strokeText(l2,SW/2,SH*0.68+22);ctx.fillText(l2,SW/2,SH*0.68+22);}
  if(t>4.0){ctx.globalAlpha=0.55+0.35*Math.sin(t*3);ctx.font="700 12px system-ui";ctx.fillStyle="#fff";ctx.fillText("Toca para continuar",SW/2,SH-layout.safe.b-16);}
  ctx.restore();
  if(t>2.8){var ca=clamp((t-2.8)/0.5,0,1);
    if(typeof W3!=="undefined"&&W3.spr.yoshi_cute_f){var im=W3.spr.yoshi_cute_f,M=W3_META.yoshi_cute_f,hh=70*sc,ww=hh*M.w/M.h,bx=layout.safe.l+70*sc,by=SH-layout.safe.b-20-Math.abs(Math.sin(t*6))*6*sc;ctx.save();ctx.globalAlpha=ca;ctx.drawImage(im,bx-ww*M.fx,by-hh*M.fy,ww,hh);ctx.restore();}
    if(typeof TR!=="undefined"&&TR.spr.troe_f){var im2=TR.spr.troe_f,M2=TR_META.troe_f,h2=100*sc,w2=h2*M2.w/M2.h,tx=SW-layout.safe.r-70*sc,ty=SH-layout.safe.b-14;ctx.save();ctx.globalAlpha=ca;ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr("#80deea"),tx-h2*0.6,ty-h2*1.05,h2*1.2,h2*1.1);ctx.globalCompositeOperation="source-over";ctx.drawImage(im2,tx-w2*M2.fx,ty-h2*M2.fy,w2,h2);ctx.restore();}}
}
/* test hooks */
window.__w6={state:function(){var b=game&&game.boss;return{sel:WORLD.sel,cur:WORLD.cur,ready:w6Ready(),unlocked:w6Unlocked(),map:map&&map.world,data:MAP_DATA===(typeof W6_DATA!=="undefined"&&W6_DATA)?6:0,fx:W6.fx.length,spr:W6.nspr,img:!!W6.img,v:PROF.v,w6:PROF.worlds.w6,voices:W6DS.n,by:W6DS.by,snd:W6.sndN|0,art:typeof ART!=="undefined"&&ART.arena?String(ART.arena.src||"").split("/").pop().split("?")[0]:"",
    st:game&&game.state,cine:W6B.cine&&W6B.cine.k,story:!!W6B.story,cell:W6B.cell?{x:Math.round(W6B.cell.x),y:Math.round(W6B.cell.y),hold:+W6B.cell.hold.toFixed(2),broke:W6B.cell.broke,done:!!W6B.cell.done}:null,
    boss:b&&b.w6b?{hp:Math.round(b.hp),max:b.maxHp,ph:b.ph,st:b.st,dying:!!b.dying,x:Math.round(b.x),y:Math.round(b.y)}:null,reward:W6B.reward,err:W6.err|0,errMsg:W6.errMsg||"",
    zt:(game&&game.zombies||[]).reduce(function(o,z){if(z.w6)o[z.w6]=(o[z.w6]|0)+1;return o;},{})};},
  ready:w6Ready,load:w6LoadImg,select:function(n){WORLD.sel=n;if(n===6)w6LoadImg();},
  unlockAll:function(){if(typeof __w5!=="undefined")__w5.unlockAll();PROF.worlds.w5.wins=Math.max(1,PROF.worlds.w5.wins|0);PROF.worlds.w5.yoshi=Math.max(1,PROF.worlds.w5.yoshi|0);profSave();w6LoadImg();},
  skip:function(){var C=W6B.cine;if(!C)return;if(C.k==="int")w6IntEnd();else if(C.k==="end")w6EndEnd();},
  storyEnd:function(){if(W6B.story){W6B.story.t=2;w6StoryEnd();}},setHp:function(f){var b=game.boss;if(b&&b.w6b)b.hp=b.maxHp*f;},
  boss:function(){var g=game;g.zombies=[];g.spawnQueue=[];g.wave=9;g.state="countdown";g.countdown=0;beginCombat();},
  cellRound:function(){var g=game;g.zombies=[];g.spawnQueue=[];g.wave=5;g.state="countdown";g.countdown=0;beginCombat();},
  cellHere:function(){var c=W6B.cell,p=game.player;if(c){p.x=c.x+10;p.y=c.y+6;}},
  spawn:function(type,n){var p=game.player;for(var i=0;i<(n||1);i++){var a=Math.random()*6.283,s=w3SpotNear(p.x+Math.cos(a)*120,p.y+Math.sin(a)*90,0,60,10);if(!s)continue;var z=spawnZombie(type,s.x,s.y,game.wave);game.zombies.push(z);}return game.zombies.length;},
  voice:w6DeathVoice,sfx:w6Sfx,reset:function(){W6DS.n=0;W6DS.by={};W6DS.last={};W6DS.act=[];W6.sndN=0;}};
