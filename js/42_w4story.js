/* v24.0 — CAPÍTULO 2 · BOSSES, ARENAS + STORY.
   Every boss is fought in its own island arena: a white cloud-wipe carries the hero there, a glowing wall of clouds
   closes the island (nobody gets in or out) and drops when the boss falls.
     GRIFO PUTREFACTO (3)        — Nido del Grifo (Jardín de Cristal): telegraphed dash charges, feather fans, wing gusts
     CELESTIA, LA REINA ARPÍA (6)— Santuario de la Campana: deafening screams, feather storms, dives, summons arpías.
                                   Beating her frees WAJALLO from her cage (hero unlock).
     NIMBOR, EL COLOSO (8)       — Columnata Rota: telegraphed lightning volleys, shock rings, storm slams
     SERAFÍN CAÍDO (10)          — Templo del Cielo: spears of light (beams), halo-shard rings, blinks; three phases
   Story: intro cinematic "ENCUENTRA A YOSHI" (Capítulo 2 title, the hero falls into the sky, Yoshi's far bark, glowing
   paw prints, Serafín's taunt), three clue pickups (rounds 2, 5, 7), boss dialogues, Wajallo's rescue, and the
   cliffhanger: the golden cage is empty, only Yoshi's collar remains and his paw prints lead up a rainbow portal…
   the next-world card. All cinematics are skippable once seen. Only runs when WORLD.cur===4. */
var W4B={fx:[],cine:null,story:null,reward:null,post:null,clue:null,adds:0,addT:0,cage:null,dec:{}};
var W4_BOSS={
  grifo:{name:"GRIFO PUTREFACTO",tag:"Garras de tormenta, pico de muerte.",hp:1300,r:20,h:60,speed:72,dmg:13,H:2.4,spr:"w4_grifo_f",line:"¡KRRRAAAAAH!",bab:"Krrraaah",pitch:62,isle:"G",cx:178,cy:188,arena:"NIDO DEL GRIFO",mus:"b_cielo",scream:"w4b_grifo",fly:0},
  reina:{name:"CELESTIA, LA REINA ARPÍA",tag:"Reina de las plumas negras.",hp:1550,r:16,h:62,speed:66,dmg:12,H:2.45,spr:"w4_reina_f",line:"¿Un humano en mi nido? Qué delicia…",bab:"Un humano en mi nido",pitch:150,isle:"R",cx:903,cy:200,arena:"SANTUARIO DE LA CAMPANA",mus:"b_reina",scream:"w4b_reina",fly:12},
  nimbor:{name:"NIMBOR, EL COLOSO DE TORMENTA",tag:"El cielo ruge con él.",hp:2550,r:26,h:74,speed:42,dmg:15,H:2.85,spr:"w4_nimbor_f",line:"¡EL CIELO RUGE CONMIGO!",bab:"El cielo ruge conmigo",pitch:48,isle:"N",cx:157,cy:443,arena:"COLUMNATA ROTA",mus:"b_behemot",scream:"w4b_nimbor",fly:5},
  serafin:{name:"SERAFÍN CAÍDO",tag:"La luz que olvidó el cielo.",hp:3400,r:18,h:64,speed:70,dmg:14,H:2.6,spr:"w4_serafin_f",line:"Ni la luz ni la sombra te salvarán.",bab:"Ni la luz ni la sombra te salvaran",pitch:96,isle:"T",cx:533,cy:150,arena:"TEMPLO DEL CIELO",mus:"b_serafin",scream:"w4b_serafin",fly:10}
};
var W4_BKEYS={2:"grifo",5:"reina",7:"nimbor",9:"serafin"};
var W4_LINES={
  intro:["¿Dónde… estoy? ¡Esto son NUBES!","¡Guau…!","¡Ese ladrido… es YOSHI!","El perro ahora me pertenece. Nadie escapa del Reino de las Nubes."],
  defeat:{
    grifo:[{who:"hero",txt:"¡Fuera de mi camino, pajarraco!"},{who:"boss",k:"grifo",name:"Grifo Putrefacto",txt:"Krrr… el perro… voló… hacia la campana… La Reina… lo vio pasar…",sfx:"w4_roar"}],
    reina:[{who:"boss",k:"reina",name:"Celestia",txt:"¡Mis plumas…! Da igual. El Serafín ya tiene a tu chucho en el templo.",sfx:"w4_screech"},{who:"hero",txt:"Pues iré al templo. Y le traeré de vuelta."}],
    nimbor:[{who:"boss",k:"nimbor",name:"Nimbor",txt:"La tormenta… se apaga… El Serafín… te espera… en el Templo del Cielo…",sfx:"w4_thunder"},{who:"hero",txt:"Aguanta, Yoshi. Ya casi estoy."}]},
  clue:[
    [{who:"hero",txt:"Huellas brillantes… ¡son de Yoshi! Van hacia el Jardín de Cristal."},{who:"yoshi",name:"Eco lejano",txt:"¡Guau! ¡Guau!",sfx:"w4_bark_far"}],
    [{who:"hero",txt:"Pelo dorado… y plumas de arpía. Alguien se lo llevó volando."}],
    [{who:"hero",txt:"Su chapa… «YOSHI». Está cerca del Templo del Cielo. ¡Aguanta, colega!"}]],
  waj:[{who:"waj",txt:"¡Por fin! Tres días en esta jaula de plumas…"},{who:"hero",txt:"¿Y tú quién eres?"},{who:"waj",txt:"Wajallo. Fuerzas especiales. Me encerraron por meter las narices donde no debía."},
    {who:"waj",txt:"¿Buscas a un perro? Yo lo he visto. El Serafín se lo llevó al templo."},{who:"waj",txt:"Cuando quieras repartir puñetazos, cuenta conmigo."}],
  wajAgain:[{who:"waj",txt:"¡Otra vez tú, colega! El perro sigue en el templo. ¡Dale caña!"}],
  serafin:["¡YOSHI!","¿Lo quieres? Ven a por él… si puedes.","¡Guau! ¡Guau!"],
  end:["¡YOSHI! ¡Ya estoy aquí!","¿Una ilusión…? ¡La jaula está vacía!","Su collar… ¡YOSHI!","¿De verdad creías que sería tan fácil? Te espero en el Castillo de las Tormentas."]
};
var W4_CLUE_R={1:0,4:1,6:2};
var W4_CAGE={x:958,y:192};
/* v24.1 new archipelago anchors: start plaza (Meseta del Alba) and the Throne of Light */
var W4P={sx:500,sy:385,tx:533,ty:150};
function w4SprH(m){return 31*layout.scale*(CFG.CHAR||1)*m;}
function w4DrawSpr(key,x,y,h,face,o){
  var im=W4.spr[key]||(typeof W3!=="undefined"&&W3.spr[key]),M=W4_META[key]||(typeof W3_META!=="undefined"&&W3_META[key]);if(!im||!M)return;o=o||{};var s=toScreen(x,y),w=h*M.w/M.h,sc=layout.scale;
  ctx.save();ctx.translate(s.x+(o.dx||0),s.y-(o.lift||0)*sc+(o.dy||0));if(o.rot)ctx.rotate(o.rot);if(face<0)ctx.scale(-1,1);ctx.scale(o.sx||1,o.sy||1);
  ctx.globalAlpha=o.alpha==null?1:o.alpha;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);
  if(o.flash){ctx.globalCompositeOperation="lighter";ctx.globalAlpha*=o.flash===2?0.85:0.5;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);}
  if(o.dark){ctx.globalCompositeOperation="source-atop";ctx.globalAlpha=o.dark;ctx.fillStyle="#0d0820";ctx.fillRect(-w*M.fx,-h*M.fy,w,h);}
  ctx.restore();
}
/* ---------- spawning, arenas and round flow ---------- */
function w4bSpawn(key,x,y){
  var S=W4_BOSS[key],wd=typeof waveDifficulty==="function"?waveDifficulty(game.wave):null,bs=wd?wd.bossHp:1.2;
  var z=spawnZombie("boss",x,y,game.wave);
  z.isBoss=1;z.w4b=key;z.w4=null;z.w3=null;z.look={kind:"w4b",type:"boss",w4b:key};z.spawnT=0;z.elite=0;
  z.hp=z.maxHp=Math.round(S.hp*bs);z.r=S.r;z.h=S.h;z.speed=S.speed*CFG.SPD;z.damage=Math.round(S.dmg*(wd&&wd.dmg?wd.dmg:1));
  z.bName=S.name;z.bTag=S.tag;z.score=3000;z.xp=450;
  z.st="idle";z.stT=0;z.cd=1.6;z.face=-1;z.touchCd=0;z.anim=0;z.lift=0;z.sumCd=10;z.ph=1;z.dashN=0;
  return z;
}
function w4ArenaSpot(S,dx,dy,rad){var x=S.cx+(dx||0),y=S.cy+(dy||0);return w3SpotNear(x,y,0,70,rad||12)||{x:x,y:y};}
function w4ArenaStart(key,keep){
  var S=W4_BOSS[key],p=game.player,i;
  game.spawnQueue=[];game.projectiles.length=0;W4.fx=[];W4B.fx=[];
  for(i=0;i<game.zombies.length;i++){var o=game.zombies[i];if(!o.dead){o.dead=1;}}
  game.zombies=[];
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopCombatLoops==="function")stopCombatLoops();
  if(!keep){var ps=w4ArenaSpot(S,0,key==="serafin"?40:34,p.r);p.x=ps.x;p.y=ps.y;p.vx=p.vy=0;try{resolveCircle(p);}catch(e){}if(p.dog){p.dog.x=p.x+10;p.dog.y=p.y+8;}
  game.camX=p.x;game.camY=p.y-20;}
  W4.arena={k:key,isle:S.isle,P:W4_DATA.islands[S.isle],cx:S.cx,cy:S.cy,t:0,drop:0};
  W4B.adds=0;W4B.addT=7;
}
function w4ArenaEnd(){if(!W4.arena)return;W4.arena.drop=1;W4.arena.dropT=0;game.message="La barrera de nubes se disipa…";game.messageTimer=2;w4Sfx("w4_wipe",0.6);}
function w4Confine(e){
  var A=W4.arena;if(!A||A.drop||!e)return;
  if(w3InPoly(e.x,e.y,A.P)){e._w4ax=e.x;e._w4ay=e.y;return;}
  if(e._w4ax!=null){e.x=e._w4ax;e.y=e._w4ay;}else{var a=Math.atan2(A.cy-e.y,A.cx-e.x);e.x+=Math.cos(a)*6;e.y+=Math.sin(a)*6;}
}
function w4bAdd(type,x,y){var s=w3SpotNear(x,y,10,60,12)||{x:x,y:y},z=spawnZombie(type,s.x,s.y,game.wave);z.w4bAdd=1;z.spawnT=0.5;if(typeof placeOnGround==="function")placeOnGround(z);game.zombies.push(z);return z;}
function w4bAlive(){var n=0,i,z;for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(z.w4bAdd&&!z.dead&&!z.dying)n++;}return n;}
(function(){
  var _bc=beginCombat;
  beginCombat=function(){
    if(w4On()&&w4Ready()&&W4_BKEYS[game.wave]){
      var key=W4_BKEYS[game.wave];
      if(typeof w4rbBossRound==="function"&&W4_DATA.rainbow)w4rbBossRound(key);else w4WipeStart(key);return;
    }
    var r=_bc.apply(this,arguments);
    if(w4On()&&w4Ready()&&W4_CLUE_R[game.wave]!=null)w4ClueSpawn(W4_CLUE_R[game.wave]);
    return r;
  };
  var _umb=updateMiniBoss;updateMiniBoss=function(z,dt){if(z&&z.w4b)return w4bUpdate(z,dt);return _umb.apply(this,arguments);};
  var _ath=artTargetH;artTargetH=function(look,sc){if(look&&look.kind==="w4b"&&W4_BOSS[look.w4b])return 31*sc*(CFG.CHAR||1)*W4_BOSS[look.w4b].H;return _ath.apply(this,arguments);};
  var _hz=hurtZombie;hurtZombie=function(z,dmg){if(z&&z.w4b&&z.w4inv)return;return _hz.apply(this,arguments);};
  var _kz=killZombie;
  killZombie=function(z){
    var was=z&&!z.dying&&!z.dead&&z.w4b;
    var r=_kz.apply(this,arguments);
    if(was&&z.dying){
      try{var w=PROF.worlds.w4;w.bosses[z.w4b]=(w.bosses[z.w4b]|0)+1;profSave();}catch(e){}
      if(z.w4b==="serafin"){w4SerafinDefeated(z);}
      else{z.deathT=1.2;shake(16);sfx("explode",0.9);W4B.fx=[];W4.fx=[];
        for(var i=0;i<24;i++)addParticle(z.x+rand(-22,22),z.y-rand(0,50),i%3?"#e1f5fe":"#fff59d",0.9,rand(-170,170),rand(-220,-20),rand(4,9),3);
        var j;for(j=0;j<game.zombies.length;j++){var o=game.zombies[j];if(o.w4bAdd&&!o.dead&&!o.dying)killZombie(o);}
        W4B.post={t:1.0,k:z.w4b};}
    }
    return r;
  };
  var _dz=drawZ;drawZ=function(z){if(z&&z.w4b&&W4.spr[W4_BOSS[z.w4b].spr]){w4bDraw(z);return;}return _dz.apply(this,arguments);};
  if(typeof dsBoss==="function"){var _db=dsBoss;dsBoss=function(z){if(z&&z.w4b&&W4_BOSS[z.w4b]){if(z._dsBoss)return 0;z._dsBoss=1;w4Sfx(W4_BOSS[z.w4b].scream,1);return 1;}return _db.apply(this,arguments);};}
  if(typeof dsBossKey==="function"){var _dbk=dsBossKey;dsBossKey=function(z){if(z&&z.w4b)return "w4_"+z.w4b;return _dbk.apply(this,arguments);};}
})();
/* ---------- boss fx (beams, telegraph lines) ---------- */
function w4bLine(x,y,a,len,w,max,col){W4B.fx.push({k:"line",x:x,y:y,a:a,len:len,w:w,t:0,max:max,col:col||"#ff8a80"});}
function w4bBeam(x,y,a,len,w,dmg,max){W4B.fx.push({k:"beam",x:x,y:y,a:a,len:len,w:w,dmg:dmg,t:0,max:max||0.45});w4Sfx("w4_holy",0.55);shake(4);}
function w4bCone(z,a,len,w,dmg){W4B.fx.push({k:"cone",x:z.x,y:z.y,a:a,len:len,w:w,t:0,max:0.5,dmg:dmg});}
function w4bTick(dt){
  var p=game.player,i,o;
  for(i=W4B.fx.length-1;i>=0;i--){o=W4B.fx[i];o.t+=dt;
    if(o.k==="beam"&&!o.hit){var dx=p.x-o.x,dy=p.y-o.y,al=dx*Math.cos(o.a)+dy*Math.sin(o.a),pe=Math.abs(-dx*Math.sin(o.a)+dy*Math.cos(o.a));if(al>0&&al<o.len&&pe<o.w+p.r*0.6){o.hit=1;hurtPlayer(p,o.dmg);floatText(p.x,p.y-26,"¡LUZ!","#fff59d");}}
    else if(o.k==="cone"&&!o.hit){var cd=dist(p.x,p.y,o.x,o.y),ca=Math.atan2(p.y-o.y,p.x-o.x),df=Math.abs(Math.atan2(Math.sin(ca-o.a),Math.cos(ca-o.a)));if(cd<o.len+p.r&&df<o.w){o.hit=1;hurtPlayer(p,o.dmg);p.w4slow=(game.time||0)+1.2;floatText(p.x,p.y-26,"¡ENSORDECIDO!","#f8bbd0");moveWithSlide(p,Math.cos(ca)*26,Math.sin(ca)*26);}}
    if(o.t>=o.max)W4B.fx.splice(i,1);
  }
  /* arena: confine everyone; keep a trickle of adds in the long fights */
  var A=W4.arena;
  if(A){A.t+=dt;if(A.drop){A.dropT+=dt;if(A.dropT>1.2)W4.arena=null;}
    else{w4Confine(p);for(i=0;i<game.zombies.length;i++)if(!game.zombies[i].dead)w4Confine(game.zombies[i]);
      var b=game.boss;if(b&&b.w4b&&!b.dying&&(A.k==="grifo"||A.k==="nimbor")){W4B.addT-=dt;if(W4B.addT<=0){W4B.addT=rand(6.5,9);if(w4bAlive()<3){var pt=A.P[(Math.random()*A.P.length)|0];w4bAdd(A.k==="grifo"?"fast":"spitter",(pt[0]*0.35+A.cx*0.65),(pt[1]*0.35+A.cy*0.65));}}}}}
  if(W4B.post){W4B.post.t-=dt;if(W4B.post.t<=0){var k=W4B.post.k;W4B.post=null;w4BossDialog(k);}}
}
function w4Line(L){
  /* dialogue line -> tdDialog line (portraits from the painted sprites; Wajallo uses his hero art) */
  var o={txt:L.txt,sfx:L.sfx};
  if(L.who==="hero"){o.who="hero";o.name=(HEROES.filter(function(h){return h.id===(game.player&&game.player.hero);})[0]||{}).name||"Eric";}
  else if(L.who==="waj"){o.who="hero";o.hero="wajallo";o.name="Wajallo";o.col="#cfd8dc";o.sfx="w4_whoosh";}
  else if(L.who==="yoshi"){o.who="yoshi";o.name=L.name||"Yoshi";o.spr="yoshi_cute_f";o.col="#ffcc80";o.zoom=1.9;o.sfx=L.sfx||"w3_bark";}
  else{o.who="boss";o.name=L.name;o.spr=W4_BOSS[L.k]?W4_BOSS[L.k].spr:L.k;o.col="#b3e5fc";}
  return o;
}
function w4BossDialog(k){
  var lines=(W4_LINES.defeat[k]||[]).map(w4Line);
  var done=function(){w4ArenaEnd();if(k==="reina")w4WajStart();};
  if(lines.length&&typeof tdDialog==="function")tdDialog(lines,done,{cam:W4.arena?{x:W4.arena.cx,y:W4.arena.cy}:null});else done();
}
/* ---------- boss AI ---------- */
function w4bUpdate(z,dt){
  var p=game.player,dx=p.x-z.x,dy=p.y-z.y,d=Math.sqrt(dx*dx+dy*dy)||1;
  z.anim=(z.anim||0)+dt*6;z.touchCd-=dt;z.stT-=dt;if(z.w4inv>0){z.w4inv-=dt;if(z.w4inv<=0)z.w4inv=0;}
  if(z.stun>0){z.anim-=dt*5;return;}
  var p2=z.hp<z.maxHp*0.5;
  if(z.w4b!=="serafin"&&p2&&!z.p2){z.p2=1;shake(8);w4Sfx("w4_roar",0.7);floatText(z.x,z.y-z.h,"¡FURIA!","#81d4fa");}
  if(z.w4b==="grifo")w4AiGrifo(z,dt,p,dx,dy,d,p2);
  else if(z.w4b==="reina")w4AiReina(z,dt,p,dx,dy,d,p2);
  else if(z.w4b==="nimbor")w4AiNimbor(z,dt,p,dx,dy,d,p2);
  else w4AiSerafin(z,dt,p,dx,dy,d);
  w3bSafe(z);
  if(z.st!=="phase"&&z.touchCd<=0&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+2){hurtPlayer(p,Math.round(z.damage*0.8));z.touchCd=0.9;}
}
function w4AiGrifo(z,dt,p,dx,dy,d,p2){
  var sp=z.speed*(p2?1.15:1);z.sumCd-=dt;
  if(z.st==="idle"){w3bFace(z,Math.atan2(dy,dx));if(d>46)w3bChase(z,sp,dt,dx,dy,d);
    z._fs=(z._fs||0)+sp*dt;if(z._fs>34){z._fs=0;sfx("foot_heavy",0.3);}
    z.cd-=dt*(p2?1.3:1);
    if(z.cd<=0){var r=Math.random();
      if(p2&&z.sumCd<=0&&w4bAlive()<3){z.st="call";z.stT=0.8;w4Sfx("w4_roar",0.8);}
      else if(d>70&&r<0.45){z.st="dash_w";z.stT=0.62;z.la=Math.atan2(dy,dx);w4bLine(z.x,z.y,z.la,280,16,0.62,"#ffab91");w4Sfx("w4_screech",0.4);}
      else if(d<120&&r<0.7){z.st="gust_w";z.stT=0.5;}
      else{z.st="fan_w";z.stT=0.5;}}}
  else if(z.st==="dash_w"){w3bFace(z,z.la);if(z.stT<=0){z.st="dash";z.stT=0.5;z.bit=0;w4Sfx("w4_whoosh",0.7);}}
  else if(z.st==="dash"){var ox=z.x,oy=z.y;w3bMove(z,Math.cos(z.la),Math.sin(z.la),480*CFG.SPD,dt);
    if(Math.random()<0.6)addParticle(z.x,z.y,"#eceff1",0.35,rand(-20,20),rand(-30,-5),rand(3,5),3);
    if(!z.bit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+6){z.bit=1;hurtPlayer(p,Math.round(z.damage*1.4));shake(5);sfx("melee",0.8);}
    if(z.stT<=0||dist(ox,oy,z.x,z.y)<480*CFG.SPD*dt*0.3){if(p2&&!z.dash2){z.dash2=1;z.st="dash_w";z.stT=0.4;z.la=Math.atan2(p.y-z.y,p.x-z.x);w4bLine(z.x,z.y,z.la,260,16,0.4,"#ffab91");}else{z.dash2=0;z.st="rec";z.stT=0.5;}}}
  else if(z.st==="fan_w"){w3bFace(z,Math.atan2(dy,dx));if(z.stT<=0){var n=p2?7:5,a0=Math.atan2(dy,dx),j;for(j=0;j<n;j++)w4Feather(z.x+z.face*14,z.y-8,a0+(j-(n-1)/2)*0.2,200,Math.max(5,Math.round(z.damage*0.7)));w4Sfx("w4_whoosh",0.6);z.st="rec";z.stT=0.45;}}
  else if(z.st==="gust_w"){if(z.stT<=0){w4Ring(z.x,z.y,300,125,Math.round(z.damage*0.7),"#e0f7fa",28);w4Sfx("w4_wind",0.8);shake(4);z.st="rec";z.stT=0.5;}}
  else if(z.st==="call"){if(z.stT<=0){for(var k=0;k<2;k++)w4bAdd("jumper",z.x+rand(-40,40),z.y+rand(-25,25));z.sumCd=14;z.st="rec";z.stT=0.3;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(0.8,1.4);}}
}
function w4AiReina(z,dt,p,dx,dy,d,p2){
  var sp=z.speed*(p2?1.2:1);z.sumCd-=dt;z.lift=W4_BOSS.reina.fly+Math.sin((game.time||0)*3)*4;
  if(z.st==="idle"){w3bFace(z,Math.atan2(dy,dx));
    if(d>110)w3bChase(z,sp,dt,dx,dy,d);else if(d<70){var a=Math.atan2(-dy,-dx);w3bMove(z,Math.cos(a),Math.sin(a),sp*0.8,dt);}
    z.cd-=dt*(p2?1.35:1);
    if(z.cd<=0){var r=Math.random();
      if(z.sumCd<=0&&w4bAlive()<3){z.st="call";z.stT=0.9;w4Sfx("w4_screech",0.8);}
      else if(d<160&&r<0.35){z.st="scream_w";z.stT=0.6;z.la=Math.atan2(dy,dx);}
      else if(r<0.65){z.st="storm_w";z.stT=0.7;}
      else{z.st="dive_w";z.stT=0.55;z.la=Math.atan2(dy,dx);w4bLine(z.x,z.y,z.la,240,14,0.55,"#f8bbd0");}}}
  else if(z.st==="scream_w"){z.la=Math.atan2(dy,dx)*0.3+z.la*0.7;w3bFace(z,z.la);if(z.stT<=0){w4bCone(z,z.la,165,0.62,Math.round(z.damage*0.9));w4Sfx("w4b_reina",0.6);shake(5);z.st="rec";z.stT=0.6;}}
  else if(z.st==="storm_w"){if(z.stT<=0){var n=p2?14:11,j,o=Math.random();for(j=0;j<n;j++)w4Feather(z.x,z.y-10,o+j/n*6.283,170,Math.max(5,Math.round(z.damage*0.6)));w4Sfx("w4_whoosh",0.7);if(p2){z.st="storm2";z.stT=0.45;}else{z.st="rec";z.stT=0.5;}}}
  else if(z.st==="storm2"){if(z.stT<=0){var n2=14,o2=Math.random();for(var j2=0;j2<n2;j2++)w4Feather(z.x,z.y-10,o2+j2/n2*6.283,150,Math.max(5,Math.round(z.damage*0.6)));z.st="rec";z.stT=0.5;}}
  else if(z.st==="dive_w"){w3bFace(z,z.la);z.lift+=6;if(z.stT<=0){z.st="dive";z.stT=0.42;z.bit=0;w4Sfx("w4_screech",0.6);}}
  else if(z.st==="dive"){var ox=z.x,oy=z.y;w3bMove(z,Math.cos(z.la),Math.sin(z.la),500*CFG.SPD,dt);z.lift=4;
    if(!z.bit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+6){z.bit=1;hurtPlayer(p,Math.round(z.damage*1.3));shake(4);}
    if(z.stT<=0||dist(ox,oy,z.x,z.y)<500*CFG.SPD*dt*0.3){z.st="rec";z.stT=0.45;}}
  else if(z.st==="call"){if(z.stT<=0){for(var k=0;k<2;k++)w4bAdd("jumper",z.x+rand(-40,40),z.y+rand(-25,25));z.sumCd=12;z.st="rec";z.stT=0.3;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(0.7,1.3);}}
}
function w4AiNimbor(z,dt,p,dx,dy,d,p2){
  var sp=z.speed*(p2?1.2:1);z.lift=W4_BOSS.nimbor.fly+Math.sin((game.time||0)*2)*3;
  if(z.st==="idle"){w3bFace(z,Math.atan2(dy,dx));if(d>60)w3bChase(z,sp,dt,dx,dy,d);
    z.cd-=dt*(p2?1.3:1);
    if(z.cd<=0){var r=Math.random();
      if(r<0.42){z.st="volley_w";z.stT=0.6;w4Sfx("w4_charge",0.6);}
      else if(d<150&&r<0.72){z.st="ring_w";z.stT=0.55;}
      else{z.st="slam_w";z.stT=0.75;W4.fx.push({k:"tele",x:z.x,y:z.y,r:80,t:0,max:0.75,col:"#81d4fa"});}}}
  else if(z.st==="volley_w"){if(z.stT<=0){var n=p2?6:4,j;w4Strike(p.x+p.vx*0.3,p.y+p.vy*0.3,26,1.0,Math.round(z.damage*1.0),{boss:1});
      for(j=1;j<n;j++){var s=w3SpotNear(p.x+rand(-90,90),p.y+rand(-60,60),0,30,6)||{x:p.x,y:p.y};w4Strike(s.x,s.y,24,1.0+j*0.12,Math.round(z.damage*0.9),{boss:1,snd:j%2});}
      w4Sfx("w4_thunder",0.5);z.st="rec";z.stT=0.6;}}
  else if(z.st==="ring_w"){if(z.stT<=0){w4Ring(z.x,z.y,210,160,Math.round(z.damage*0.85),"#81d4fa",18);if(p2)W4B.r2=0.45;w4Sfx("w4_zap",0.8);shake(5);z.st="rec";z.stT=0.6;}}
  else if(z.st==="slam_w"){z.lift=W4_BOSS.nimbor.fly+16*(1-z.stT/0.75);if(z.stT<=0){z.lift=0;w4Ring(z.x,z.y,260,95,Math.round(z.damage*1.1),"#e1f5fe",24);shake(9);w4Sfx("w4_thunder",0.9);
      for(var k=0;k<(p2?8:6);k++){var a=k/(p2?8:6)*6.283,sx=z.x+Math.cos(a)*78,sy=z.y+Math.sin(a)*52,s2=w3SpotNear(sx,sy,0,20,6);if(s2)w4Strike(s2.x,s2.y,22,0.55+k*0.05,Math.round(z.damage*0.8),{boss:1,snd:0});}
      if(p2&&w4bAlive()<2)w4bAdd("spitter",z.x+rand(-50,50),z.y+rand(-30,30));
      z.st="rec";z.stT=0.8;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(0.9,1.5);}}
  if(W4B.r2>0){W4B.r2-=dt;if(W4B.r2<=0)w4Ring(z.x,z.y,180,140,Math.round(z.damage*0.7),"#b3e5fc",12);}
}
function w4AiSerafin(z,dt,p,dx,dy,d){
  var f=z.hp/z.maxHp,ph=f>0.66?1:f>0.33?2:3,sp=z.speed*(ph===3?1.25:1);z.sumCd-=dt;z.lift=W4_BOSS.serafin.fly+Math.sin((game.time||0)*2.4)*4;
  if(ph>z.ph){z.ph=ph;z.st="phase";z.stT=1.3;z.w4inv=1.3;w4Sfx("w4_choir",0.9);shake(10);w4Ring(z.x,z.y,260,150,Math.round(z.damage*0.6),"#fff59d",30);floatText(z.x,z.y-z.h,ph===2?"¡FASE 2!":"¡FASE FINAL!","#fff59d");
    game.message=ph===2?"«¿Aún sigues en pie?»":"«¡Arderás con la luz del cielo!»";game.messageTimer=2;}
  if(z.st==="phase"){if(z.stT<=0){z.st="idle";z.cd=0.6;}return;}
  if(z.st==="idle"){w3bFace(z,Math.atan2(dy,dx));
    if(d>130)w3bChase(z,sp,dt,dx,dy,d);else if(d<80){var a=Math.atan2(-dy,-dx);w3bMove(z,Math.cos(a),Math.sin(a),sp*0.7,dt);}
    z.cd-=dt*(ph===3?1.4:ph===2?1.2:1);
    if(z.cd<=0){var r=Math.random();
      if(ph>=2&&z.sumCd<=0&&w4bAlive()<3){z.st="call";z.stT=0.8;w4Sfx("w4_choir",0.5);}
      else if(r<0.4){z.st="beam_w";z.stT=0.95;z.la=Math.atan2(dy,dx);z.nb=ph===3?3:1;}
      else if(r<0.7||ph===1){z.st="halo_w";z.stT=0.6;}
      else{z.st="blink";z.stT=0.35;z.bkA=1;w4Sfx("w4_whoosh",0.6);}}}
  else if(z.st==="beam_w"){if(z.stT>0.3)z.la=Math.atan2(dy,dx);w3bFace(z,z.la);
    if(!z.tl){z.tl=1;for(var q=0;q<z.nb;q++){var aa=z.la+(q-(z.nb-1)/2)*0.5;w4bLine(z.x,z.y-6,aa,380,18,0.95,"#fff59d");}}
    if(z.stT<=0){z.tl=0;for(var q2=0;q2<z.nb;q2++){var ab=z.la+(q2-(z.nb-1)/2)*0.5;w4bBeam(z.x,z.y-6,ab,380,18,Math.round(z.damage*1.25),0.45);}z.st="rec";z.stT=0.6;}}
  else if(z.st==="halo_w"){if(z.stT<=0){var n=ph===3?16:ph===2?12:10,o=Math.random(),j;for(j=0;j<n;j++)w4Feather(z.x,z.y-14,o+j/n*6.283,ph===3?175:155,Math.max(5,Math.round(z.damage*0.65)),"shard");w4Sfx("w4_chime",0.7);z.st="rec";z.stT=0.5;}}
  else if(z.st==="blink"){z.bkA=Math.max(0,z.stT/0.35);if(z.stT<=0){var s=w3SpotNear(p.x+rand(-1,1)*90,p.y+rand(-1,1)*60,40,110,z.r*0.6);if(s&&(!W4.arena||w3InPoly(s.x,s.y,W4.arena.P))){z.x=s.x;z.y=s.y;}z.bkA=1;
      var a0=Math.atan2(p.y-z.y,p.x-z.x);for(var k=0;k<5;k++)w4Feather(z.x,z.y-14,a0+(k-2)*0.22,190,Math.max(5,Math.round(z.damage*0.6)),"shard");
      for(var m=0;m<10;m++)addParticle(z.x+rand(-12,12),z.y-rand(0,40),"#fff59d",0.5,rand(-80,80),rand(-100,-20),rand(2,5),3);z.st="rec";z.stT=0.5;}}
  else if(z.st==="call"){if(z.stT<=0){for(var c=0;c<3;c++)w4bAdd("normal",z.x+rand(-50,50),z.y+rand(-30,30));z.sumCd=14;z.st="rec";z.stT=0.3;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(0.7,1.2);}}
}
/* ---------- cinematics (state "w4_cine"): cloud wipe to an arena, intro, Wajallo's rescue, Serafín, ending ---------- */
function w4Bub(C,txt,who){C.bub=txt;C.bubT=0;C.who=who;}
function w4Base(){return layout.baseViewW||380;}
function w4Cam(tx,ty,k){if(typeof cabCam==="function")return cabCam(tx,ty,k);game.camX+=(tx-game.camX)*k;game.camY+=(ty-game.camY)*k;}
function w4CineGo(C){
  var p=game.player;W4B.cine=C;game.state="w4_cine";if(p){p.vx=p.vy=0;p.muzzle=0;}
  if(typeof stopCombatLoops==="function")stopCombatLoops();if(typeof WJ!=="undefined")WJ.nuke=null;
}
function w4WipeStart(key){w4CineGo({k:"wipe",key:key,t:0,flash:0,bub:"",bubT:0,who:0});w4Sfx("w4_wipe",0.8);}
function w4IntroStart(){
  var p=game.player;
  W4B.paws=[];for(var i=0;i<7;i++)W4B.paws.push({x:W4P.sx+Math.sin(i*1.3)*8+(i%2?6:-6),y:W4P.sy-30-i*12});
  w4CineGo({k:"int",t:0,skip:!!(PROF.cine&&PROF.cine.w4int),bub:"",bubT:0,who:0,flash:0,fall:1});
  p.aimAng=p.facing=-1.57;try{startMusic("w4bed");}catch(e){}
}
function w4CineSkip(){
  var C=W4B.cine;if(!C||C.t<0.4)return;
  if(C.k==="int"&&C.skip&&C.t<9.8){C.t=9.8;C.bub="";C.fall=0;C.landed=1;}
  else if(C.k==="ser"&&C.skip&&C.t<6.6){C.t=6.6;C.bub="";}
  else if(C.k==="waj"&&C.t<3.4){C.t=3.4;}
  else if(C.k==="end"&&C.skip&&C.t<11){C.t=11;C.bub="";}
}
function w4CineUpdate(dt){
  var C=W4B.cine,p=game.player;if(!C){game.state="playing";return;}
  if(p){p.muzzle=0;p.recoil=0;p.vx=p.vy=0;}
  C.t+=dt;if(C.bub)C.bubT+=dt;if(C.flash>0)C.flash-=dt*2;
  if(C.k==="wipe")w4WipeUpdate(C,dt,p);else if(C.k==="int")w4IntUpdate(C,dt,p);else if(C.k==="waj")w4WajUpdate(C,dt,p);else if(C.k==="ser")w4SerUpdate(C,dt,p);else if(C.k==="end")w4EndUpdate(C,dt,p);
  if(typeof updateFX==="function")updateFX(dt);
}
function w4WipeUpdate(C,dt,p){
  if(C.t>=0.6&&!C.moved){C.moved=1;w4ArenaStart(C.key);}
  if(C.t>=1.25){W4B.cine=null;var key=C.key,S=W4_BOSS[key];
    if(key==="serafin"){w4SerStart();return;}
    var s=w4ArenaSpot(S,0,-34,S.r*0.6),z=w4bSpawn(key,s.x,s.y);if(typeof placeOnGround==="function")placeOnGround(z);
    game.state="playing";startBoss(z,S.line,S.bab,S.pitch);try{startMusic(S.mus);}catch(e){}w4Sfx(key==="nimbor"?"w4_thunder":"w4_roar",0.9);
    game.banner=S.arena;game.bannerT=2.4;}
}
function w4IntUpdate(C,dt,p){
  var t=C.t,base=w4Base();
  hellSetView(base*(t<2.8?1.0:t<9.6?0.82:0.82+0.18*smooth01((t-9.6)/0.8)));
  w4Cam(W4P.sx,(t<2.8?W4P.sy-40:t<5.6?p.y-30:t<9.6?W4P.sy-60:p.y-20),1-Math.exp(-3*dt));
  p.aimAng=p.facing=-1.57;if(p.faceAng!=null)p.faceAng=-1.57;
  /* the hero drops out of the sky onto the rune plaza */
  if(t<2.8)C.fall=1;else if(!C.landed){var u=clamp((t-2.8)/1.3,0,1);C.fall=1-u*u;if(u>=1){C.landed=1;C.fall=0;shake(9);w4Sfx("w4_crumble",0.7);w4Ring(p.x,p.y,220,60,0,"#ffffff",0);for(var i=0;i<14;i++)addParticle(p.x+rand(-10,10),p.y,"#ffffff",0.7,rand(-120,120),rand(-80,-10),rand(4,8),3);}}
  if(t>2.9&&!C.ws){C.ws=1;w4Sfx("w4_wipe",0.7);}
  if(t>4.6&&!C.h1){C.h1=1;w4Bub(C,W4_LINES.intro[0],0);}
  if(t>5.8&&!C.b1){C.b1=1;w4Sfx("w4_bark_far",1);w4Bub(C,W4_LINES.intro[1],1);}
  if(t>6.6&&!C.h2){C.h2=1;w4Bub(C,W4_LINES.intro[2],0);}
  C.paw=clamp((t-6.8)/2.0,0,1);
  C.sa=clamp((t-7.4)/0.6,0,1)*(t>9.4?clamp((10-t)/0.6,0,1):1);
  if(t>7.6&&!C.s1){C.s1=1;w4Sfx("w4_laugh",0.8);w4Bub(C,W4_LINES.intro[3],2);}
  if(t>9.6&&C.bub)C.bub="";
  if(t>=12.4)w4IntEnd();
}
function w4IntEnd(){
  var p=game.player;W4B.cine=null;hellSetView(w4Base());
  try{PROF.cine=PROF.cine||{};PROF.cine.w4int=(PROF.cine.w4int|0)+1;profSave();}catch(e){}
  game.state="countdown";game.countdown=3.2;game.countShown=4;game.camX=p.x;game.camY=p.y;
  try{startMusic("play");}catch(e){}
}
/* clues */
function w4ClueSpawn(i){
  var p=game.player,best=null,bd=-1,k,j;
  for(j=0;j<14;j++){var s=W4_DATA.spawns[(Math.random()*W4_DATA.spawns.length)|0];var d=dist(s.x,s.y,p.x,p.y);if(d>bd&&d<520&&sampleSDF(s.x,s.y)>10){bd=d;best=s;}}
  if(!best)best={x:p.x+120,y:p.y};
  W4B.clue={i:i,x:best.x,y:best.y,t:0};
  game.message="🐾 ¡Una pista de Yoshi brilla en el mapa!";game.messageTimer=2.4;w4Sfx("w4_chime",0.6);
}
function w4ClueTick(dt){
  var c=W4B.clue,p=game.player;if(!c)return;c.t+=dt;
  if(dist(c.x,c.y,p.x,p.y)<20){W4B.clue=null;
    try{var w=PROF.worlds.w4;w.clues=Math.max(w.clues|0,c.i+1);profSave();}catch(e){}
    game.w4clues=(game.w4clues|0)+1;w4Sfx("w4_harp",0.9);floatText(p.x,p.y-30,"🐾 PISTA DE YOSHI "+(c.i+1)+"/3","#ffe082");
    for(var k=0;k<14;k++)addParticle(c.x+rand(-8,8),c.y,"#ffe082",0.8,rand(-70,70),rand(-120,-30),rand(2,5),3);
    var lines=(W4_LINES.clue[c.i]||[]).map(w4Line);if(lines.length&&typeof tdDialog==="function")tdDialog(lines,null,{});}
}
/* Wajallo's rescue (after Celestia) */
function w4WajStart(){
  var p=game.player,me=p&&p.hero==="wajallo";
  if(me){game.message="«Aquí me tuvieron encerrado… ahora me toca a mí.»";game.messageTimer=2.6;return;}
  W4B.cage={x:W4_CAGE.x,y:W4_CAGE.y,open:0,waj:1};
  w4CineGo({k:"waj",t:0,bub:"",bubT:0,who:0,flash:0,again:!!(typeof wjUnlocked==="function"&&wjUnlocked())});
}
function w4WajUpdate(C,dt,p){
  var t=C.t,G=W4B.cage;hellSetView(w4Base()*0.8);w4Cam((G.x+p.x)/2,(G.y+p.y)/2-20,1-Math.exp(-3*dt));
  if(t>0.4&&t<2.2&&dist(p.x,p.y,G.x-26,G.y+6)>6){var a=Math.atan2(G.y+6-p.y,G.x-26-p.x);moveWithSlide(p,Math.cos(a)*120*dt,Math.sin(a)*120*dt);p.anim=(p.anim||0)+dt*8;p.aimAng=p.facing=a;}
  if(t>2.4&&!C.hit){C.hit=1;G.open=1;C.flash=0.6;w4Sfx("w4_cage",1);shake(6);for(var i=0;i<16;i++)addParticle(G.x+rand(-14,14),G.y-rand(0,40),i%2?"#ffd54f":"#bdbdbd",0.7,rand(-150,150),rand(-160,-20),rand(3,6),3);}
  if(t>2.6)G.wx=Math.min(1,(t-2.6)/0.8);
  if(t>=3.4){W4B.cine=null;game.state="playing";
    var lines=(C.again?W4_LINES.wajAgain:W4_LINES.waj).map(w4Line);
    var fin=function(){var nu=typeof wjUnlock==="function"?wjUnlock():0;W4B.cage.gone=1;
      if(nu){game.banner="🔓 ¡WAJALLO DESBLOQUEADO!";game.bannerT=3.2;w4Sfx("w4_harp",1);try{menuToast("🔓 ¡Nuevo héroe: Wajallo!","#ffd54f");}catch(e){}}};
    if(typeof tdDialog==="function")tdDialog(lines,fin,{cam:{x:G.x,y:G.y}});else fin();}
}
/* Serafín (round 10) */
function w4SerStart(){
  var p=game.player,S=W4_BOSS.serafin;
  var z=w4bSpawn("serafin",W4P.tx,W4P.ty);z.lift=120;z.st="cine";z.face=1;
  game.zombies.push(z);game.boss=z;game.bossSpawned=1;game.bossFight=0;
  W4B.gcage={x:W4P.tx,y:W4P.ty-30,lift:70,yoshi:1,a:1};
  w4CineGo({k:"ser",t:0,skip:!!(PROF.cine&&PROF.cine.w4ser),bub:"",bubT:0,who:0,flash:0});
  try{startMusic("thanos");}catch(e){}
}
function w4SerUpdate(C,dt,p){
  var t=C.t,z=game.boss;if(!z){game.state="playing";W4B.cine=null;return;}
  hellSetView(w4Base()*(t<6.6?0.84:0.84+0.16*smooth01((t-6.6)/0.6)));w4Cam(W4P.tx,t<6.6?W4P.ty-4:W4P.ty+40,1-Math.exp(-3*dt));
  p.aimAng=p.facing=Math.atan2(z.y-p.y,z.x-p.x);
  z.lift=t<2.4?120-100*smooth01(t/2.4):W4_BOSS.serafin.fly+Math.sin(t*2.4)*4;z.anim+=dt*4;
  if(t>0.6&&!C.b0){C.b0=1;w4Sfx("w4_choir",0.8);}
  if(t>2.6&&!C.h1){C.h1=1;w4Bub(C,W4_LINES.serafin[0],0);}
  if(t>3.2&&!C.y1){C.y1=1;w3Sfx("w3_bark",0.9);}
  if(t>3.7&&!C.s1){C.s1=1;w4Bub(C,W4_LINES.serafin[1],2);w4Sfx("w4_laugh",0.6);}
  if(t>5.6&&C.bub&&C.who===2)C.bub="";
  if(t>=7.4)w4SerEnd();
}
function w4SerEnd(){
  var z=game.boss,p=game.player,S=W4_BOSS.serafin;W4B.cine=null;hellSetView(w4Base());
  try{PROF.cine=PROF.cine||{};PROF.cine.w4ser=(PROF.cine.w4ser|0)+1;profSave();}catch(e){}
  if(z){z.lift=S.fly;z.st="idle";z.cd=1.2;z.phase="fight";}
  game.state="playing";startBoss(z,S.line,S.bab,S.pitch);game.zombies=game.zombies.filter(function(o,i,a){return a.indexOf(o)===i;});
  try{startMusic(S.mus);}catch(e){}p.invuln=Math.max(p.invuln,1.2);
}
function w4SerafinDefeated(z){
  z.deathT=99;W4B.fx=[];W4.fx=[];game.message=null;game.messageTimer=0;
  game.zombies=game.zombies.filter(function(o){return o===z;});game.projectiles.length=0;
  var p=game.player;p.vx=p.vy=0;W4B.doneTime=game.time||0;
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopCombatLoops==="function")stopCombatLoops();
  W4B.collar={x:W4P.tx,y:W4P.ty,a:0};W4B.paws=[];for(var i=0;i<7;i++)W4B.paws.push({x:W4P.tx+(i%2?7:-7),y:W4P.ty-8-i*8,big:1});
  w4CineGo({k:"end",t:0,skip:!!(PROF.cine&&PROF.cine.w4end),bub:"",bubT:0,who:0,flash:1,portal:0});
  try{startMusic("menu");}catch(e){}
  w4Sfx("w4b_serafin",1);shake(14);
  w4GrantReward();
}
function w4GrantReward(){
  try{var w=PROF.worlds.w4;var first=!(w.yoshi|0);w.yoshi=(w.yoshi|0)+1;
    var R={first:first,gems:0,chest:null,full:0};
    if(first){var ci=chestGrant("asombroso");if(ci>=0)R.chest="asombroso";else R.full=1;R.gems=gemsAdd(R.full?100:70,"cielo");}
    else R.gems=gemsAdd(14,"cielo");
    W4B.reward=R;profSave();}catch(e){}
}
function w4EndUpdate(C,dt,p){
  var t=C.t,z=game.boss,G=W4B.gcage,base=w4Base();
  hellSetView(base*(t<1.6?1-0.2*smooth01(t/1.6):0.8));
  w4Cam(t<2?(z?z.x:W4P.tx):W4P.tx,t<2?(z?z.y-30:W4P.ty+10):t<7.5?W4P.ty:W4P.ty-20,1-Math.exp(-3*dt));
  if(z&&t<2.2){z.w4fade=clamp(1-t/2.2,0,1);z.lift=Math.max(0,(z.lift||0)-dt*30);if(Math.random()<0.6)addParticle(z.x+rand(-14,14),z.y-rand(0,46),"#fff59d",0.7,rand(-40,40),rand(-140,-40),rand(2,5),3);}
  if(t>=2.2&&z&&!C.zgone){C.zgone=1;z.dead=1;var i0=game.zombies.indexOf(z);if(i0>=0)game.zombies.splice(i0,1);game.boss=null;game.bossFight=0;C.flash=0.8;w4Sfx("w4_holy",0.8);}
  /* the cage drifts down to the plaza steps */
  if(G){G.lift=Math.max(8,70-60*smooth01((t-0.5)/1.8));}
  if(t>2.0&&t<4.0){var tx=W4P.tx,ty=G?G.y+26:W4P.ty+30;if(dist(p.x,p.y,tx,ty)>8){var a=Math.atan2(ty-p.y,tx-p.x);moveWithSlide(p,Math.cos(a)*120*dt,Math.sin(a)*120*dt);p.anim=(p.anim||0)+dt*8;}p.aimAng=p.facing=-1.57;}
  if(t>2.3&&!C.h1){C.h1=1;w4Bub(C,W4_LINES.end[0],0);}
  if(t>3.9&&!C.il){C.il=1;if(G){G.dissolve=0.001;}w4Sfx("w4_chime",0.8);C.flash=0.5;}
  if(G&&G.dissolve>0)G.dissolve=Math.min(1,G.dissolve+dt*1.1);
  if(t>4.4&&!C.h2){C.h2=1;w4Bub(C,W4_LINES.end[1],0);}
  if(t>5.6)W4B.collar.a=Math.min(1,(t-5.6)/0.4);
  if(t>6.4&&!C.h3){C.h3=1;w4Bub(C,W4_LINES.end[2],0);w4Sfx("w3_whimper",0.6);}
  C.pawA=clamp((t-7.0)/1.4,0,1);
  C.portal=clamp((t-7.4)/0.8,0,1)*(t>11.6?clamp((12.4-t)/0.8,0,1):1);
  if(t>7.4&&!C.po){C.po=1;w4Sfx("w4_portal",1);}
  if(t>8.4&&!C.k1){C.k1=1;w4Sfx("w4_laugh",1);w4Bub(C,W4_LINES.end[3],3);}
  if(t>11.4&&C.bub)C.bub="";
  if(t>=12.6)w4EndEnd();
}
function w4EndEnd(){
  W4B.cine=null;hellSetView(w4Base());
  try{PROF.cine=PROF.cine||{};PROF.cine.w4end=(PROF.cine.w4end|0)+1;profSave();}catch(e){}
  W4B.story={t:0};game.state="w4_story";
}
function w4StoryEnd(){
  if(game.state!=="w4_story")return;
  game.boss=null;game.bossFight=0;W4B.story=null;W4B.gcage=null;
  try{grantAccountXP(((game.player.runXP*0.25)|0)+60);}catch(e){}
  game.state="level_done";game.hell={t:0,doneTime:W4B.doneTime||game.time,w4:1};
  try{startMusic("menu");}catch(e){}try{sfx("level",1);}catch(e){}layoutMenuButtons();
}
(function(){
  var _ed=v22EndData;
  v22EndData=function(kind){
    var d=_ed.apply(this,arguments),h=game.hell;
    if(kind==="victory"||!(h&&h.w4))return d;
    var p=game.player||{},hero=(HEROES.filter(function(x){return x.id===p.hero;})[0]||{}).name||"—",tt=(h&&h.doneTime)||game.time||0,mm=Math.floor(tt/60),ss=Math.floor(tt%60),r=d.r;
    d.w2=0;d.w3=1;d.title="¡REINO DE LAS NUBES COMPLETADO!";d.sub="Solo queda su collar… Yoshi está en el Castillo de las Tormentas.";
    d.acc="#81d4fa";d.g=["#ffffff","#81d4fa"];d.stroke="#06203a";
    d.rows=[["💀","Bajas",""+(game.kills||0)],["⏱","Tiempo",mm+":"+(ss<10?"0":"")+ss],["🦸","Héroe",hero],["🐾","Pistas",(game.w4clues|0)+"/3"]];
    if(r){if(r.xp)d.rows.push(["✨","XP de cuenta","+"+fmtN(r.xp)]);if(r.coins)d.rows.push(["🪙","Monedas","+"+fmtN(r.coins)]);}
    d.hint="¡Rumbo al Mundo 5: Jungla Tropical!";
    var R=W4B.reward;d.rib=R?"☁️ BOTÍN DEL CIELO   "+(R.chest?"🌈 Cofre Asombroso   ":R.full?"(ranuras llenas)   ":"")+"💎 +"+R.gems+" gemas":(r&&r.lvUp?"⭐ ¡Cuenta nivel "+r.lvUp+"!":"");
    d.rainbow=!!(R&&R.chest);
    return d;
  };
})();
/* ---------- hooks ---------- */
(function(){
  var _sg=startGame;
  startGame=function(){
    var r=_sg.apply(this,arguments);
    W4B.fx=[];W4B.cine=null;W4B.story=null;W4B.reward=null;W4B.post=null;W4B.clue=null;W4B.cage=null;W4B.gcage=null;W4B.collar=null;W4B.paws=null;W4.arena=null;
    if(WORLD.cur===4&&game&&game.state==="countdown"&&w4Ready()){game.w4clues=0;w4IntroStart();
      try{if(typeof v231Fetch==="function"){v231Fetch("b_reina");v231Fetch("b_behemot");}}catch(e){}}
    return r;
  };
  var _ct=createTitleState;createTitleState=function(){W4B.fx=[];W4B.cine=null;W4B.story=null;W4.arena=null;return _ct.apply(this,arguments);};
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){
    if(WORLD.cur===4&&game&&game.player){
      var st=game.state;
      if(st==="w4_cine"){w4CineUpdate(dt);return 1;}
      if(st==="w4_story"){W4B.story.t+=dt;if(typeof updateFX==="function")updateFX(dt);if(W4B.story.t>14)w4StoryEnd();return 1;}
      if(st==="playing"){w4bTick(dt);w4ClueTick(dt);
        /* decode the borrowed boss themes one round early */
        var nx=W4_BKEYS[(game.wave|0)+1];if(nx&&typeof v231Decode==="function"&&W4B.dec[nx]!==1){W4B.dec[nx]=1;try{var mk=W4_BOSS[nx].mus;if(V231M.ab[mk])v231Decode(mk);else{v231Fetch(mk);W4B.dec[nx]=0;}}catch(e){}}}
    }
    return _pre.apply(this,arguments);
  };
  var _hds=hellDrawScreen;
  hellDrawScreen=function(){
    if(WORLD.cur===4&&game){var st=game.state;
      if(st==="w4_cine"){w4bDrawOver();w4DrawCine();return 1;}
      if(st==="w4_story"){w4DrawStory();return 1;}
      if(st==="playing"||st==="pause"||st==="dead")w4bDrawOver();
    }
    return _hds.apply(this,arguments);
  };
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(WORLD.cur===4&&game&&game.player)w4bDrawGround();return r;};
  var _sa=sfxAllowed;sfxAllowed=function(name){if(typeof game!=="undefined"&&game&&(game.state==="w4_cine"||game.state==="w4_story"))return 1;return _sa.apply(this,arguments);};
  window.addEventListener("pointerdown",function(e){
    if(!game||WORLD.cur!==4)return;
    if(game.state==="w4_cine"){w4CineSkip();e.stopPropagation();e.preventDefault();}
    else if(game.state==="w4_story"){if(W4B.story&&W4B.story.t>1.6)w4StoryEnd();e.stopPropagation();e.preventDefault();}
  },true);
  /* the hero is drawn by the cinematic while he falls out of the sky */
  var _dh=drawHero;drawHero=function(){var C=W4B.cine;if(WORLD.cur===4&&C&&C.k==="int"&&C.fall>0)return;return _dh.apply(this,arguments);};
  /* clue counter + arrow on the HUD */
  var _hx=hellDrawHUDExtra;hellDrawHUDExtra=function(){var r=_hx.apply(this,arguments);if(WORLD.cur===4&&game&&game.player&&game.state==="playing")w4DrawHUD();return r;};
})();
/* ---------- drawing ---------- */
function w4bDraw(z){
  var S=W4_BOSS[z.w4b],sc=layout.scale,t=game.time||0,a=z.dying&&z.w4b!=="serafin"?clamp(z.deathT/(BANIM.on?0.55:1.2),0,1):(z.w4fade!=null?z.w4fade:1),lift=z.lift||0,face=z.face||1;
  var bob=Math.sin(z.anim*1.2)*0.02,h=w4SprH(S.H);
  if(z.st&&/_w$/.test(z.st))h*=1+0.035*Math.sin(t*30);
  if((z.p2||z.ph>=2)&&!z.dying){var gp=toScreen(z.x,z.y);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(z.ph===3?0.34:0.22)+0.1*Math.sin(t*5);var g2=h*0.6;ctx.drawImage(glowSpr(z.w4b==="serafin"?"#fff59d":z.w4b==="reina"?"#f48fb1":"#81d4fa"),gp.x-g2,gp.y-h*0.78-lift*sc,g2*2,g2*1.6);ctx.restore();}
  if(z.w4inv){var ip=toScreen(z.x,z.y);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.45+0.3*Math.sin(t*20);var g3=h*0.7;ctx.drawImage(glowSpr("#fff59d"),ip.x-g3,ip.y-h*0.85-lift*sc,g3*2,g3*1.8);ctx.restore();}
  var sh=toScreen(z.x,z.y),k=1/(1+lift/45);if(typeof softShadowSpr==="function"){var rw=(z.r*1.25+6)*sc*k;ctx.globalAlpha=0.45*k*a;ctx.drawImage(softShadowSpr(),sh.x-rw,sh.y-rw*0.36,rw*2,rw*0.72);ctx.globalAlpha=1;}
  var bk=z.st==="blink"?clamp(z.bkA,0.15,1):1;
  w4DrawSpr(S.spr,z.x,z.y,h,face,{alpha:a*bk,lift:lift-(z.dying?(1-a)*10:0),sy:(1+bob)*(z.dying?1-0.2*(1-a):1),sx:1-bob*0.5,flash:z.hitFlash>0||z.stun>0&&Math.sin(t*20)>0?1:0,rot:z.st==="dash"||z.st==="dive"?Math.sin(t*30)*0.04:z.dying?(1-a)*0.3*face:0,dark:z.st==="cine"&&W4B.cine&&W4B.cine.t<1.6?0.5*(1-W4B.cine.t/1.6):0});
}
function w4CageDraw(x,y,lift,alpha,open,inner){
  var s=toScreen(x,y),sc=layout.scale,w=26*sc,h=34*sc,top=s.y-lift*sc-h;
  if(typeof softShadowSpr==="function"){ctx.globalAlpha=0.35*alpha;ctx.drawImage(softShadowSpr(),s.x-w*0.8,s.y-w*0.25,w*1.6,w*0.5);}
  ctx.save();ctx.globalAlpha=alpha;
  if(inner)inner(s.x,top+h,h*0.9);
  ctx.strokeStyle="#ffca28";ctx.lineWidth=2.2*sc;ctx.beginPath();ctx.ellipse(s.x,top+h,w*0.55,w*0.18,0,0,7);ctx.stroke();
  ctx.beginPath();ctx.ellipse(s.x,top+h*0.12,w*0.5,w*0.15,0,0,7);ctx.stroke();
  for(var i=0;i<7;i++){var u=i/6-0.5,bx=s.x+u*w*1.05;if(open&&Math.abs(u)<0.2)continue;ctx.beginPath();ctx.moveTo(bx,top+h);ctx.quadraticCurveTo(bx*0.92+s.x*0.08,top+h*0.4,s.x+u*w*0.9,top+h*0.12);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(s.x,top+h*0.12-w*0.15);ctx.lineTo(s.x,top-6*sc);ctx.stroke();ctx.beginPath();ctx.arc(s.x,top-8*sc,3*sc,0,7);ctx.stroke();
  ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.22*alpha;ctx.drawImage(glowSpr("#ffca28"),s.x-w,top-w*0.2,w*2,h*1.2);
  ctx.restore();
}
function w4bDrawGround(){
  var t=game.time||0,sc=layout.scale,ys=CFG.YSCALE,i,o,s,C=W4B.cine;
  /* arena wall: dashed glow along the island rim with drifting cloud puffs */
  var A=W4.arena;
  if(A&&A.P){var al=A.drop?clamp(1-A.dropT/1.2,0,1):clamp(A.t/0.6,0,1),P=A.P,cs=w4CloudSpr();
    ctx.save();ctx.globalAlpha=0.55*al;ctx.strokeStyle="rgba(255,255,255,0.9)";ctx.lineWidth=3*sc;ctx.setLineDash([10*sc,7*sc]);ctx.lineDashOffset=-t*20;ctx.beginPath();
    for(i=0;i<P.length;i++){s=toScreen(P[i][0],P[i][1]);if(i)ctx.lineTo(s.x,s.y);else ctx.moveTo(s.x,s.y);}ctx.closePath();ctx.stroke();ctx.setLineDash([]);
    ctx.globalCompositeOperation="lighter";ctx.strokeStyle="rgba(129,212,250,0.35)";ctx.lineWidth=9*sc;ctx.stroke();ctx.globalCompositeOperation="source-over";
    for(i=0;i<P.length;i++){var q=P[i],r=P[(i+1)%P.length];for(var m=0;m<2;m++){var u=(m+0.5)/2,x=q[0]+(r[0]-q[0])*u,y=q[1]+(r[1]-q[1])*u;if(!onScreen(x,y,40))continue;s=toScreen(x,y);var cw=(30+6*Math.sin(t*1.4+i+m))*sc;ctx.globalAlpha=0.5*al;ctx.drawImage(cs,s.x-cw/2,s.y-cw*0.42,cw,cw*0.56);}}
    ctx.restore();}
  /* Yoshi's paw prints (intro: to the temple; ending: up to the portal) */
  var P2=W4B.paws,pa=C&&C.k==="int"?C.paw:C&&C.k==="end"?C.pawA:0;
  if(P2&&pa>0){var nshow=Math.ceil(pa*P2.length);for(i=0;i<nshow;i++){o=P2[i];s=toScreen(o.x,o.y);var g=(0.6+0.4*Math.sin(t*4+i))*(i===nshow-1?(pa*P2.length-i):1);ctx.save();ctx.globalAlpha=clamp(g,0,1);ctx.globalCompositeOperation="lighter";var gs=9*sc;ctx.drawImage(glowSpr("#ffe082"),s.x-gs,s.y-gs*0.6,gs*2,gs*1.2);ctx.globalCompositeOperation="source-over";ctx.font=Math.round(10*sc)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("🐾",s.x,s.y);ctx.restore();}}
  /* clue pickup */
  var c=W4B.clue;if(c&&onScreen(c.x,c.y,60)){s=toScreen(c.x,c.y);var b=Math.sin(t*3)*3*sc;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.55+0.25*Math.sin(t*5);var gr=22*sc;ctx.drawImage(glowSpr("#ffe082"),s.x-gr,s.y-gr*1.4+b,gr*2,gr*2);ctx.restore();
    ctx.save();ctx.strokeStyle="rgba(255,224,130,0.8)";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,16*sc*(1+0.15*Math.sin(t*4)),16*sc*ys,0,0,7);ctx.stroke();ctx.font=Math.round(16*sc)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("🐾",s.x,s.y-12*sc+b);ctx.restore();}
  /* Wajallo's cage (Santuario de la Campana) */
  var G=W4B.cage;if(G&&!G.gone&&onScreen(G.x,G.y,80)){w4CageDraw(G.x,G.y,0,1,G.open,function(cx,by,hh){var im=typeof WJ!=="undefined"&&WJ.spr.wajallo_f,M=typeof WJ_META!=="undefined"&&WJ_META.wajallo_f;if(im&&M){var H=hh*1.05,W=H*M.w/M.h,ox=(G.wx||0)*28*layout.scale;ctx.drawImage(im,cx-W*M.fx+ox,by-H*M.fy,W,H);}});}
  /* the golden cage (round 10) */
  var GC=W4B.gcage;if(GC){var dis=GC.dissolve||0;w4CageDraw(GC.x,GC.y,GC.lift,1,0,function(cx,by,hh){if(dis>=1)return;var im=W3.spr&&W3.spr.yoshi_cute_f,M=W3_META&&W3_META.yoshi_cute_f;if(im&&M){var H=hh*0.72,W=H*M.w/M.h;ctx.save();ctx.globalAlpha=(1-dis)*(dis>0?0.5+0.5*Math.sin(t*30):1);ctx.drawImage(im,cx-W*M.fx,by-H*M.fy,W,H);if(dis>0){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-dis)*0.8;ctx.drawImage(im,cx-W*M.fx,by-H*M.fy,W,H);}ctx.restore();}});}
  /* Yoshi's collar */
  var CL=W4B.collar;if(CL&&CL.a>0){s=toScreen(CL.x,CL.y);ctx.save();ctx.globalAlpha=CL.a;ctx.strokeStyle="#c62828";ctx.lineWidth=3*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,9*sc,4*sc,0,0,7);ctx.stroke();ctx.fillStyle="#ffd54f";ctx.beginPath();ctx.arc(s.x,s.y+4*sc,3*sc,0,7);ctx.fill();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=CL.a*(0.4+0.2*Math.sin(t*4));ctx.drawImage(glowSpr("#ffd54f"),s.x-14*sc,s.y-10*sc,28*sc,20*sc);ctx.restore();}
}
function w4bDrawOver(){
  var sc=layout.scale,ys=CFG.YSCALE,t=game.time||0,i,o,s;
  for(i=0;i<W4B.fx.length;i++){o=W4B.fx[i];s=toScreen(o.x,o.y);
    if(o.k==="line"){var u=clamp(o.t/o.max,0,1),ex=s.x+Math.cos(o.a)*o.len*sc,ey=s.y+Math.sin(o.a)*o.len*sc*ys;ctx.save();ctx.globalAlpha=0.25+0.45*u;ctx.strokeStyle=o.col;ctx.lineWidth=o.w*2*sc*(0.4+0.6*u);ctx.lineCap="round";ctx.setLineDash([8*sc,6*sc]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.setLineDash([]);ctx.restore();}
    else if(o.k==="beam"){var ub=o.t/o.max,ex2=s.x+Math.cos(o.a)*o.len*sc,ey2=s.y+Math.sin(o.a)*o.len*sc*ys,lift=24*sc;ctx.save();ctx.lineCap="round";ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1-ub;ctx.strokeStyle="rgba(255,241,118,0.6)";ctx.lineWidth=o.w*2.6*sc;ctx.beginPath();ctx.moveTo(s.x,s.y-lift);ctx.lineTo(ex2,ey2-lift*0.4);ctx.stroke();ctx.strokeStyle="#fffde7";ctx.lineWidth=o.w*0.9*sc;ctx.stroke();ctx.restore();}
    else if(o.k==="cone"){var uc=o.t/o.max;ctx.save();ctx.globalAlpha=0.5*(1-uc);ctx.fillStyle="#f8bbd0";ctx.beginPath();ctx.moveTo(s.x,s.y-20*sc);for(var k=0;k<=8;k++){var aa=o.a-o.w+k/8*o.w*2,rr=o.len*sc*(0.4+0.6*uc);ctx.lineTo(s.x+Math.cos(aa)*rr,s.y-20*sc+Math.sin(aa)*rr*ys);}ctx.closePath();ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,0.8)";ctx.lineWidth=2*sc;for(var r2=1;r2<=3;r2++){ctx.beginPath();ctx.ellipse(s.x,s.y-20*sc,o.len*sc*uc*r2/3,o.len*sc*uc*r2/3*ys,0,o.a-o.w,o.a+o.w);ctx.stroke();}ctx.restore();}
  }
}
function w4DrawHUD(){
  var c=W4B.clue,sc=layout.scale,t=game.time||0,s=layout.safe;
  var n=game.w4clues|0;mText("🐾 "+n+"/3",s.l+16,SH-s.b-56,12,"#ffe082","left","900",3);
  if(c&&!onScreen(c.x,c.y,-20)){var p=game.player,a=Math.atan2((c.y-p.y)*CFG.YSCALE,c.x-p.x),cx=SW/2,cy=SH/2,R=Math.min(SW,SH)*0.42,x=cx+Math.cos(a)*R*1.4,y=cy+Math.sin(a)*R;x=clamp(x,s.l+30,SW-s.r-30);y=clamp(y,s.t+40,SH-s.b-40);
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=0.7+0.3*Math.sin(t*6);ctx.fillStyle="#ffe082";ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-6,-9);ctx.lineTo(-2,0);ctx.lineTo(-6,9);ctx.closePath();ctx.fill();ctx.restore();
    mText("🐾",x-Math.cos(a)*18,y-Math.sin(a)*18,13,"#fff","center","700",0);}
}
function w4DrawCine(){
  var C=W4B.cine;if(!C)return;var t=C.t,sc=layout.scale,p=game.player;
  if(C.k==="wipe"){/* white cloud wipe */var u=t<0.6?smooth01(t/0.6):1-smooth01((t-0.6)/0.65),cs=w4CloudSpr(),i;
    ctx.save();ctx.globalAlpha=Math.min(1,u*1.2);ctx.fillStyle="rgba(250,252,255,"+(0.9*u)+")";ctx.fillRect(0,0,SW,SH);
    for(i=0;i<14;i++){var row=i%4,dir=row%2?1:-1,cw=SW*0.55,x=(dir>0?-cw+(SW+cw)*u:SW-(SW+cw)*u)+((i*137)%200)-100,y=SH*(row/3.2)-cw*0.15+((i*53)%40);ctx.globalAlpha=Math.min(1,u*1.4);ctx.drawImage(cs,x,y,cw,cw*0.56);}
    ctx.restore();
    if(t>0.4&&t<1.1){var S=W4_BOSS[C.key];w3NameCard(S.arena,"ARENA DEL JEFE",clamp((t-0.4)/0.2,0,1)*clamp((1.1-t)/0.2,0,1),SH*0.42,["#ffffff","#b3e5fc","#4fc3f7"]);}
    return;}
  var end=C.k==="int"?12.4:C.k==="ser"?7.4:C.k==="end"?12.6:3.4;
  var a=clamp(t/0.5,0,1)*(t>end-0.4?clamp((end-t)/0.4,0,1):1),hb=hellLetterbox(a),bsc=Math.min(1.5,Math.max(0.9,sc*0.9));
  /* hero falling from the sky (drawn over the world: the real hero is hidden by the fall offset) */
  if(C.k==="int"&&C.fall>0){var ps=toScreen(p.x,p.y),fl=C.fall*SH*0.9;ctx.save();ctx.globalAlpha=0.6;ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr("#ffffff"),ps.x-30*sc,ps.y-fl-60*sc,60*sc,80*sc);ctx.restore();
    try{tryDrawArt(p.x,p.y,p.look,-1.57,t,{noShadow:1,lift:fl/sc,scale:p.scale||1,pose:"hurt"});}catch(e){}}
  /* Serafín silhouette over the temple (intro) */
  if(C.k==="int"&&C.sa>0){var sx=W4P.tx,sy=W4P.ty-30;w4DrawSpr("w4_serafin_f",sx,sy,w4SprH(2.2),1,{alpha:C.sa*0.85,lift:40+Math.sin(t*2)*4,dark:0.55});var ss=toScreen(sx,sy);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.3*C.sa;var gs=w4SprH(1.6);ctx.drawImage(glowSpr("#fff59d"),ss.x-gs,ss.y-gs*1.9,gs*2,gs*2);ctx.restore();}
  /* rainbow portal (ending) */
  if(C.k==="end"&&C.portal>0){var ps2=toScreen(W4P.tx,W4P.ty-30),R=60*sc*C.portal;ctx.save();var cols=["#ff5252","#ffab40","#ffee58","#69f0ae","#40c4ff","#7c4dff"];for(var k=0;k<cols.length;k++){ctx.globalAlpha=0.75*C.portal;ctx.strokeStyle=cols[k];ctx.lineWidth=4*sc;ctx.beginPath();ctx.ellipse(ps2.x,ps2.y-60*sc,R*(1-k*0.1),R*0.45*(1-k*0.1),Math.sin(t)*0.1,0,7);ctx.stroke();}
    ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5*C.portal;ctx.drawImage(glowSpr("#e1f5fe"),ps2.x-R,ps2.y-60*sc-R*0.6,R*2,R*1.2);ctx.restore();}
  if(C.bub){var x,y,col;
    if(C.who===0){var hs=toScreen(p.x,p.y);x=hs.x;y=hs.y-w4SprH(1.05)-6*sc-(C.k==="int"&&C.fall>0?C.fall*SH*0.9:0);col="#1565c0";}
    else if(C.who===1){var ys2=toScreen(W4P.tx,W4P.ty-20);x=ys2.x;y=ys2.y-w4SprH(0.9);col="#5d4037";}
    else if(C.who===2){var z=game.boss,zs=z?toScreen(z.x,z.y):toScreen(W4P.tx,W4P.ty-30);var fy=zs.y-(z?(z.lift||0):40)*sc;x=zs.x;y=zs.y-(z&&z.w4b&&W4_BOSS[z.w4b]?w4SprH(W4_BOSS[z.w4b].H):w4SprH(2.2))*0.9-(z?(z.lift||0):40)*sc;col="#f9a825";}
    else{var pp=toScreen(W4P.tx,W4P.ty-30);x=pp.x;y=pp.y-60*sc-50*sc;col="#b71c1c";}
    var pop=C.bubT<0.15?0.6+0.4*(C.bubT/0.15):1;cabBubble(x,y,C.bub,bsc*0.95,pop,col,{top:hb+6,bot:SH-hb-6,fy:C.who===2?fy:null});}
  if(C.flash>0){ctx.fillStyle="rgba(255,255,250,"+clamp(C.flash,0,1)+")";ctx.fillRect(0,0,SW,SH);}
  if(C.k==="int"){
    if(t<2.9){var ta=clamp(t/0.4,0,1)*clamp((2.9-t)/0.4,0,1);ctx.save();ctx.fillStyle="rgba(6,16,40,"+(0.55*ta)+")";ctx.fillRect(0,hb,SW,SH-hb*2);ctx.restore();
      w3NameCard("CAPÍTULO 2","EL REINO DE LAS NUBES",ta,SH*0.4,["#ffffff","#b3e5fc","#4fc3f7"]);
      ctx.save();ctx.globalAlpha=ta*clamp((t-0.6)/0.5,0,1);ctx.font="italic 600 "+Math.round(Math.min(15,SH*0.04))+"px system-ui";ctx.textAlign="center";ctx.fillStyle="#e1f5fe";ctx.strokeStyle="rgba(0,0,0,0.8)";ctx.lineWidth=4;
      var l1="Yoshi había vuelto a casa… hasta que un portal dorado se lo llevó al cielo.";ctx.strokeText(l1,SW/2,SH*0.62);ctx.fillText(l1,SW/2,SH*0.62);ctx.restore();}
    if(t>9.8){var tb=clamp((t-9.8)/0.4,0,1)*(t>12?clamp((12.4-t)/0.4,0,1):1);ctx.save();ctx.fillStyle="rgba(6,16,40,"+(0.4*tb)+")";ctx.fillRect(0,hb,SW,SH-hb*2);ctx.restore();
      w3NameCard("OBJETIVO: ENCUENTRA A YOSHI","SIGUE SUS HUELLAS POR EL REINO DE LAS NUBES",tb,SH*0.36,["#ffffff","#ffe082","#ffb300"]);}
  }
  if(C.k==="ser"&&t>5.8){w3NameCard("SERAFÍN CAÍDO","LA LUZ QUE OLVIDÓ EL CIELO",clamp((t-5.8)/0.3,0,1)*(t>7?clamp((7.4-t)/0.4,0,1):1),hb,["#ffffff","#fff59d","#fbc02d"]);}
  var canSkip=(C.k==="int"&&C.skip&&t>0.4&&t<9.8)||(C.k==="ser"&&C.skip&&t>0.4&&t<6.6)||(C.k==="waj"&&t>0.4&&t<3.4)||(C.k==="end"&&C.skip&&t>0.4&&t<11);
  if(canSkip){ctx.save();ctx.globalAlpha=0.6;ctx.font="12px system-ui";ctx.fillStyle="#fff";ctx.textAlign="right";ctx.fillText("Toca para saltar",SW-layout.safe.r-14,SH-8);ctx.restore();}
}
function w4DrawStory(){
  var S=W4B.story;if(!S)return;var t=S.t,i,sc=Math.min(SW/844,SH/390);
  var a=clamp(t/0.6,0,1);
  var bg=ctx.createLinearGradient(0,0,0,SH);bg.addColorStop(0,"rgba(8,20,48,"+(0.6+0.36*a)+")");bg.addColorStop(1,"rgba(2,6,18,"+(0.6+0.36*a)+")");ctx.fillStyle=bg;ctx.fillRect(0,0,SW,SH);
  var cs=w4CloudSpr();for(i=0;i<7;i++){var cw=SW*(0.25+0.06*(i%3)),x=((i*211+t*(14+i*4))%(SW+cw))-cw,y=SH*(0.08+0.12*i);ctx.globalAlpha=a*0.12;ctx.drawImage(cs,x,y,cw,cw*0.56);}
  var spr=w4MoteSpr();for(i=0;i<30;i++){var sx=((i*97.3)%SW+Math.sin(t*0.7+i)*14),sy=SH-((t*(20+i%5*8)+i*53)%(SH+40))+20,r=(2+i%3)*sc;ctx.globalAlpha=a*(0.35+0.4*Math.abs(Math.sin(t*2+i)));ctx.drawImage(spr,sx-r*2,sy-r*2,r*4,r*4);}
  ctx.globalAlpha=1;
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
  var t1=clamp((t-0.3)/0.5,0,1);if(t1>0){var fs1=Math.round(Math.min(30,SW*0.04));ctx.globalAlpha=t1;ctx.font="900 "+fs1+"px system-ui";ctx.strokeStyle="#041226";ctx.lineWidth=6;ctx.strokeText("¡REINO DE LAS NUBES COMPLETADO!",SW/2,SH*0.2);
    var g1=ctx.createLinearGradient(0,SH*0.2-fs1/2,0,SH*0.2+fs1/2);g1.addColorStop(0,"#ffffff");g1.addColorStop(1,"#81d4fa");ctx.fillStyle=g1;ctx.fillText("¡REINO DE LAS NUBES COMPLETADO!",SW/2,SH*0.2);}
  var word="¡RUMBO AL MUNDO 5!",t2=t-1.6;
  if(t2>0){var n=Math.min(word.length,Math.floor(t2/0.11)+1),shown=word.slice(0,n),fs2=Math.round(Math.min(92,SH*0.24,SW*0.12)),pu=t2<0.4?1.15-0.15*(t2/0.4):1+0.015*Math.sin(t*2.5);
    ctx.save();ctx.translate(SW/2,SH*0.48);ctx.scale(pu,pu);ctx.font="italic 900 "+fs2+"px Georgia,serif";var _fw=ctx.measureText(word).width;if(_fw>SW*0.88){fs2=Math.floor(fs2*SW*0.88/_fw);ctx.font="italic 900 "+fs2+"px Georgia,serif";}
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.4;ctx.drawImage(glowSpr("#4fc3f7"),-fs2*3.2,-fs2*1.1,fs2*6.4,fs2*2.2);ctx.restore();
    ctx.strokeStyle="rgba(2,10,30,0.95)";ctx.lineWidth=12;var full=ctx.measureText(word).width,x0=-full/2;ctx.textAlign="left";
    ctx.strokeText(shown,x0,0);var g2=ctx.createLinearGradient(0,-fs2*0.6,0,fs2*0.4);g2.addColorStop(0,"#ffffff");g2.addColorStop(0.5,"#81d4fa");g2.addColorStop(1,"#7c4dff");ctx.fillStyle=g2;ctx.fillText(shown,x0,0);
    ctx.restore();}
  var t3=clamp((t-3.4)/0.6,0,1);if(t3>0){ctx.globalAlpha=t3;ctx.font="italic 600 "+Math.round(Math.min(16,SH*0.042))+"px system-ui";ctx.fillStyle="#e1f5fe";ctx.strokeStyle="rgba(0,0,0,0.85)";ctx.lineWidth=4;
    var l1="La jaula estaba vacía. Solo quedaba su collar…",l2="y sus huellas suben hacia el Castillo de las Tormentas.";ctx.strokeText(l1,SW/2,SH*0.7);ctx.fillText(l1,SW/2,SH*0.7);ctx.strokeText(l2,SW/2,SH*0.7+22);ctx.fillText(l2,SW/2,SH*0.7+22);}
  if(t>4.6){ctx.globalAlpha=0.55+0.35*Math.sin(t*3);ctx.font="700 12px system-ui";ctx.fillStyle="#fff";ctx.fillText("Toca para continuar",SW/2,SH-layout.safe.b-16);}
  ctx.restore();
  /* the collar, glowing, in the corner */
  if(t>3.4){var ca=clamp((t-3.4)/0.5,0,1),cx=SW-layout.safe.r-60,cy=SH-layout.safe.b-50,R=22*sc;ctx.save();ctx.globalAlpha=ca;ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr("#ffd54f"),cx-R*2,cy-R*1.4,R*4,R*2.8);ctx.globalCompositeOperation="source-over";
    ctx.strokeStyle="#c62828";ctx.lineWidth=5*sc;ctx.beginPath();ctx.ellipse(cx,cy,R,R*0.45,0,0,7);ctx.stroke();ctx.fillStyle="#ffd54f";ctx.beginPath();ctx.arc(cx,cy+R*0.5,6*sc,0,7);ctx.fill();ctx.fillStyle="#5d4037";ctx.font="900 "+Math.round(6*sc)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("Y",cx,cy+R*0.5);ctx.restore();}
}
/* test hooks */
window.__w4c={state:function(){var b=game&&game.boss;return{st:game&&game.state,cine:W4B.cine&&W4B.cine.k,story:!!W4B.story,arena:W4.arena?{k:W4.arena.k,drop:W4.arena.drop}:null,boss:b&&b.w4b?{k:b.w4b,hp:Math.round(b.hp),max:b.maxHp,ph:b.ph,st:b.st,x:Math.round(b.x),y:Math.round(b.y),dying:!!b.dying}:null,fx:W4B.fx.length,clue:W4B.clue?{i:W4B.clue.i,x:W4B.clue.x,y:W4B.clue.y}:null,clues:game&&game.w4clues|0,reward:W4B.reward,seen:PROF.cine&&{int:PROF.cine.w4int|0,ser:PROF.cine.w4ser|0,end:PROF.cine.w4end|0},waj:typeof wjUnlocked==="function"&&wjUnlocked()};},
  skip:function(){var C=W4B.cine;if(!C)return;if(C.k==="int")w4IntEnd();else if(C.k==="ser")w4SerEnd();else if(C.k==="end")w4EndEnd();else if(C.k==="waj"){C.t=3.4;}else if(C.k==="wipe"){C.t=1.25;if(!C.moved){C.moved=1;w4ArenaStart(C.key);}w4WipeUpdate(C,0,game.player);}},
  storyEnd:function(){if(W4B.story){W4B.story.t=2;w4StoryEnd();}},setHp:function(f){var b=game.boss;if(b&&b.w4b)b.hp=b.maxHp*f;},
  clueHere:function(){var c=W4B.clue,p=game.player;if(c){p.x=c.x;p.y=c.y;}},boss:function(w){var g=game;g.zombies=[];g.spawnQueue=[];g.wave=w;g.state="countdown";g.countdown=0;beginCombat();}};
