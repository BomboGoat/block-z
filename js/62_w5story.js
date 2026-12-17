/* v25.0 — MUNDO 5 · TÓTEMS, MEGA ARENAS, JEFES + HISTORIA.
   Four tribal totems on the jungle map (RED · GREEN · BLUE · GOLD). On a boss round the matching totem wakes up
   (light pillar + swirling portal); walk in -> leaf-storm warp -> that boss's own painted MEGA ARENA (W5A_DATA,
   traced hitboxes, same map-swap as the W4 pipes). When the boss falls the arena portal opens and takes you back.
     GORILA ANCESTRAL (R3)         — Templo del Gorila: chest-pound shockwaves, leap slams, boulder throws, charges, monkeys
     LIANA, LA REINA ORQUÍDEA (R6)  — Santuario de las Lianas: vine whips, thorn rings, root snares, toxic blooms.
                                      Beating her frees CAPITÁN PF from a liana cocoon (hero unlock, his story).
     GRAN CAIMÁN (R8)               — Pantano del Caimán: tail sweeps, river geysers, bite lunges, swamp pools, frogs
     EMPERADOR JAGUAR (R10)         — Pirámide del Sol: obsidian club, pounces, shard rings, sun beams; three phases
   Story: the W4 rainbow portal throws the hero into the jungle; Yoshi's bark; the Emperador's taunt; three clues
   (rounds 2, 5, 7); boss dialogues; PF's rescue + backstory; the ending: Yoshi seen through the closing Portal del
   Sol, PF joins the search -> next-world card. All cinematics skippable once seen. Only runs when WORLD.cur===5. */
var W5B={fx:[],cine:null,story:null,reward:null,post:null,clue:null,adds:0,addT:0,cocoon:null,dec:{},paws:null,portal:null,pfn:null};
var W5_BOSS={
  gorila:{name:"GORILA ANCESTRAL",tag:"Puños de piedra, rugido de selva.",hp:1350,r:22,h:64,speed:70,dmg:13,H:2.55,spr:"w5_gorila_f",line:"¡UUUH-UUUH-AAAAH!",bab:"Uuuh uuuh aaah",pitch:58,mus:"b_jungla",scream:"w5b_gorila",fly:0},
  reina:{name:"LIANA, LA REINA ORQUÍDEA",tag:"Sus raíces lo atrapan todo.",hp:1650,r:17,h:62,speed:64,dmg:12,H:2.5,spr:"w5_reina_f",line:"¿Pisas mi jardín? Serás abono.",bab:"Pisas mi jardin seras abono",pitch:160,mus:"b_jungla",scream:"w5b_reina",fly:6},
  caiman:{name:"GRAN CAIMÁN DEL PANTANO",tag:"El río es su trono.",hp:2600,r:26,h:58,speed:52,dmg:15,H:2.6,spr:"w5_caiman_f",line:"Grrrrooooaaar…",bab:"Grroooaar",pitch:44,mus:"b_jungla",scream:"w5b_caiman",fly:0},
  emperador:{name:"EMPERADOR JAGUAR",tag:"Señor de la Pirámide del Sol.",hp:3500,r:19,h:64,speed:74,dmg:14,H:2.65,spr:"w5_emperador_f",line:"El sol solo brilla para mí.",bab:"El sol solo brilla para mi",pitch:84,mus:"b_jaguar",scream:"w5b_emperador",fly:0}
};
var W5_BKEYS={2:"gorila",5:"reina",7:"caiman",9:"emperador"};
var W5_COL={gorila:"#ff3d3d",reina:"#5cff6a",caiman:"#33b5ff",emperador:"#ffc928"};
var W5_LIT={gorila:"#ffb3a8",reina:"#d8ffd0",caiman:"#c9ecff",emperador:"#fff1b0"};
var W5_DK={gorila:"#6a0d0d",reina:"#0d5a1c",caiman:"#0b3a6a",emperador:"#7a5200"};
var W5_T={gorila:["TEMPLO DEL GORILA","Mega arena · Tótem rojo","rojo"],reina:["SANTUARIO DE LAS LIANAS","Mega arena · Tótem verde","verde"],caiman:["PANTANO DEL CAIMÁN","Mega arena · Tótem azul","azul"],emperador:["PIRÁMIDE DEL SOL","Mega arena · Tótem dorado","dorado"]};
var W5_LINES={
  intro:["¡Uf…! ¿Una JUNGLA? El portal arcoíris me ha escupido aquí…","¡Guau…!","¡Ese ladrido… YOSHI está en esta selva!","Tu perro brilla como el sol. Será la ofrenda de mi pirámide."],
  defeat:{
    gorila:[{who:"hero",txt:"¡Quieto, grandullón!"},{who:"boss",k:"gorila",name:"Gorila Ancestral",txt:"Uhh… perrito dorado… pasó por el río… La Reina Liana… lo vio…",sfx:"w5_growl"}],
    reina:[{who:"boss",k:"reina",name:"Reina Liana",txt:"¡Mis raíces…! Da igual. El Emperador Jaguar ya tiene a tu chucho en su pirámide.",sfx:"w5_vine"},{who:"hero",txt:"Pues iré a esa pirámide… ¿Y qué es ese capullo de lianas que se mueve?"}],
    caiman:[{who:"boss",k:"caiman",name:"Gran Caimán",txt:"Grrr… el río… se lo llevó… al Emperador… en la Pirámide del Sol…",sfx:"w5_growl"},{who:"hero",txt:"Aguanta, Yoshi. Ya casi estoy."}]},
  clue:[
    [{who:"hero",txt:"Huellas pequeñas en el barro… ¡son de Yoshi! Van hacia el río."},{who:"yoshi",name:"Eco lejano",txt:"¡Guau! ¡Guau!",sfx:"w5_bark_far"}],
    [{who:"hero",txt:"Pelo dorado enganchado en la cuerda del puente… Cruzó por aquí."}],
    [{who:"hero",txt:"Huellas de Yoshi… junto a huellas de JAGUAR. Van hacia la Pirámide del Sol."}]],
  pf:[{who:"pf",txt:"¡Uf! Gracias, forastero. Llevaba una semana colgado aquí como un murciélago."},{who:"hero",txt:"¿Y tú quién eres?"},
    {who:"pf",txt:"Capitán PF. De niño mi avioneta se estrelló en esta jungla… y me criaron las palomas salvajes de las ruinas."},
    {who:"pf",txt:"Aprendí a lanzar lanzas antes que a hablar. Y con un silbido, cien palomas acuden a ayudarme."},
    {who:"pf",txt:"La Reina me atrapó cuando seguía a un perrito dorado. El Emperador Jaguar se lo llevó a la Pirámide del Sol."},
    {who:"hero",txt:"¡Es Yoshi! Llevo dos mundos buscándole."},{who:"pf",txt:"Entonces vamos juntos. ¡Por la jungla y por las palomas!"}],
  pfAgain:[{who:"pf",txt:"¡Otra vez tú, amigo! El perrito sigue en la Pirámide del Sol. ¡Mis palomas están listas!"}],
  pfSelf:"«Aquí me tuvieron colgado… ahora me toca a mí.»",
  emp:["¡YOSHI! ¿Dónde está?","¿El perro dorado? Detrás de mí, en el Portal del Sol. Tendrás que vencerme.","¡Guau! ¡Guau!"],
  end:["¡YOSHI! ¡Ya voy!","¡El portal se está cerrando! ¡NOOO!","Tranquilo, amigo. Ese portal lleva al Templo de Jade. Lo encontraremos… juntos.","¡Guau…!"]
};
var W5_CLUE_R={1:0,4:1,6:2};
function w5SprH(m){return 31*layout.scale*(CFG.CHAR||1)*m;}
function w5DrawSpr(key,x,y,h,face,o){
  o=o||{};
  var z=typeof BANIM!=="undefined"?BANIM.cur:null,base=typeof BANIM!=="undefined"&&BANIM.on&&typeof banimBase==="function"?banimBase(key):null;
  if(base&&z&&!z.w5b)base=null;
  if(base&&banimLoad(base)){
    var s0=toScreen(x,y),sc0=layout.scale;
    ctx.save();ctx.translate(s0.x+(o.dx||0),s0.y-(o.lift||0)*sc0+(o.dy||0));if(o.rot)ctx.rotate(o.rot);if(face<0)ctx.scale(-1,1);
    ctx.globalAlpha=o.alpha==null?1:o.alpha;
    banimDraw(base,z,h,o.flash?(o.flash===2?2:1):0,null);
    if(o.dark){var R=BANIM_RIG[base],k=h/R.H,C=BANIM_CFG[base];ctx.globalCompositeOperation="source-atop";ctx.globalAlpha=o.dark;ctx.fillStyle="#0d1a08";ctx.fillRect(-R.W*k*C.bfx,-R.H*k*C.bfy,R.W*k,R.H*k);}
    ctx.restore();return;}
  var im=W5.spr[key]||(typeof W3!=="undefined"&&W3.spr[key]),M=W5_META[key]||(typeof W3_META!=="undefined"&&W3_META[key]);if(!im||!M)return;var s=toScreen(x,y),w=h*M.w/M.h,sc=layout.scale;
  ctx.save();ctx.translate(s.x+(o.dx||0),s.y-(o.lift||0)*sc+(o.dy||0));if(o.rot)ctx.rotate(o.rot);if(face<0)ctx.scale(-1,1);ctx.scale(o.sx||1,o.sy||1);
  ctx.globalAlpha=o.alpha==null?1:o.alpha;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);
  if(o.flash){ctx.globalCompositeOperation="lighter";ctx.globalAlpha*=o.flash===2?0.85:0.5;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);}
  if(o.dark){ctx.globalCompositeOperation="source-atop";ctx.globalAlpha=o.dark;ctx.fillStyle="#0d1a08";ctx.fillRect(-w*M.fx,-h*M.fy,w,h);}
  ctx.restore();
}
/* boss rigs (55_bossanim): attack states -> pose frames */
if(typeof BANIM_CFG!=="undefined"){
  BANIM_CFG.w5_gorila_f={bfx:0.513,bfy:0.992,sk:{pound:"roar",leap:"atk",slam:"atk",throw:"atk",charge:"atk",call:"roar"},wk:{pound:"roar",call:"roar",throw:"wind",leap:"wind",charge:"wind"},gait:{la:0.30,aa:0.22,st:26,lean:0.07,bob:0.022,heavy:1}};
  BANIM_CFG.w5_reina_f={bfx:0.499,bfy:0.992,sk:{whip:"atk",thorn:"roar",root:"roar",bloom:"roar",call:"roar",dash:"atk"},wk:{whip:"wind",thorn:"wind",root:"roar",bloom:"roar",call:"roar"},gait:{la:0,aa:0.12,st:34,lean:0.04,bob:0.014,fly:1}};
  BANIM_CFG.w5_caiman_f={bfx:0.427,bfy:0.992,sk:{sweep:"atk",bite:"atk",geyser:"roar",swamp:"roar",call:"roar"},wk:{sweep:"wind",bite:"wind",geyser:"roar",swamp:"roar"},gait:{la:0.28,aa:0.14,st:28,lean:0.05,bob:0.016,heavy:1}};
  BANIM_CFG.w5_emperador_f={bfx:0.407,bfy:0.992,sk:{club:"atk",pounce:"atk",shard:"roar",sun:"roar",call:"roar",phase:"roar"},wk:{club:"wind",pounce:"wind",shard:"wind",sun:"roar",call:"roar"},gait:{la:0.32,aa:0.18,st:26,lean:0.06,bob:0.02}};
}
/* ---------- arena + boss spawning ---------- */
var A5N={in:null,wait:null,trans:null,exitOpen:0,img:{},loading:0,beat:{},sp:[],shrink:1,spin:0,lift:0,alpha:1,arena:null};
function a5On(){return typeof WORLD!=="undefined"&&WORLD.cur===5&&typeof W5A_DATA!=="undefined"&&typeof W5_DATA!=="undefined"&&!(typeof HELL!=="undefined"&&HELL.active);}
function a5Load(){if(A5N.loading||typeof W5A_DATA==="undefined")return;A5N.loading=1;Object.keys(W5A_DATA).forEach(function(k){var tries=0;function go(){var im=new Image();im.onload=function(){A5N.img[k]=im;};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src="assets/env/w5a_"+k+".webp?v=27.0";}go();});}
function a5Totem(k){var T=W5_DATA.totems[k];return {x:T.px,y:T.py,tx:T.x,ty:T.y};}
function a5Reset(){
  if(A5N.in&&typeof W5_DATA!=="undefined"){MAP_DATA=W5_DATA;if(W5.img&&typeof ART!=="undefined")ART.arena=W5.img;}
  A5N.in=null;A5N.wait=null;A5N.trans=null;A5N.exitOpen=0;A5N.beat={};A5N.sp=[];A5N.shrink=1;A5N.spin=0;A5N.lift=0;A5N.alpha=1;A5N.arena=null;}
function w5bSpawn(key,x,y){
  var S=W5_BOSS[key],wd=typeof waveDifficulty==="function"?waveDifficulty(game.wave):null,bs=wd?wd.bossHp:1.2;
  var z=spawnZombie("boss",x,y,game.wave);
  z.isBoss=1;z.w5b=key;z.w5=null;z.w4=null;z.w3=null;z.look={kind:"w5b",type:"boss",w5b:key};z.spawnT=0;z.elite=0;
  z.hp=z.maxHp=Math.round(S.hp*bs);z.r=S.r;z.h=S.h;z.speed=S.speed*CFG.SPD;z.damage=Math.round(S.dmg*(wd&&wd.dmg?wd.dmg:1));
  z.bName=S.name;z.bTag=S.tag;z.score=3000;z.xp=450;
  z.st="idle";z.stT=0;z.cd=1.6;z.face=-1;z.touchCd=0;z.anim=0;z.lift=S.fly;z.sumCd=10;z.ph=1;
  return z;
}
function w5bAdd(type,x,y){var s=w3SpotNear(x,y,10,60,12)||{x:x,y:y},z=spawnZombie(type,s.x,s.y,game.wave);z.w5bAdd=1;z.spawnT=0.5;if(typeof placeOnGround==="function")placeOnGround(z);game.zombies.push(z);return z;}
function w5bAlive(){var n=0,i,z;for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(z.w5bAdd&&!z.dead&&!z.dying)n++;}return n;}
function w5Confine(e){
  var A=A5N.arena;if(!A||A.drop||!e)return;
  if(w3InPoly(e.x,e.y,A.P)){e._w5ax=e.x;e._w5ay=e.y;return;}
  if(e._w5ax!=null){e.x=e._w5ax;e.y=e._w5ay;}else{var a=Math.atan2(A.cy-e.y,A.cx-e.x);e.x+=Math.cos(a)*6;e.y+=Math.sin(a)*6;}
}
function w5bBossRound(key){
  var p=game.player;
  game.spawnQueue=[];game.bossSpawned=0;game.state="playing";game.spawnTimer=0.5;game.graceT=0;p.invuln=Math.max(p.invuln||0,0.9);
  A5N.wait=key;a5Load();
  game.message="🗿 ¡El tótem "+W5_T[key][2]+" ha despertado! Entra en su portal.";game.messageTimer=3;
  w5Sfx("w5_totem",0.9);w5Sfx("w5_drum",0.5);
}
(function(){
  var _bc=beginCombat;
  beginCombat=function(){
    if(w5On()&&w5Ready()&&W5_BKEYS[game.wave]){w5bBossRound(W5_BKEYS[game.wave]);return;}
    var r=_bc.apply(this,arguments);
    if(w5On()&&w5Ready()&&W5_CLUE_R[game.wave]!=null)w5ClueSpawn(W5_CLUE_R[game.wave]);
    return r;
  };
  var _umb=updateMiniBoss;updateMiniBoss=function(z,dt){if(z&&z.w5b)return w5bUpdate(z,dt);return _umb.apply(this,arguments);};
  var _ath=artTargetH;artTargetH=function(look,sc){if(look&&look.kind==="w5b"&&W5_BOSS[look.w5b])return 31*sc*(CFG.CHAR||1)*W5_BOSS[look.w5b].H;return _ath.apply(this,arguments);};
  var _hz=hurtZombie;hurtZombie=function(z,dmg){if(z&&z.w5b&&z.w5inv)return;return _hz.apply(this,arguments);};
  var _kz=killZombie;
  killZombie=function(z){
    var was=z&&!z.dying&&!z.dead&&z.w5b;
    var r=_kz.apply(this,arguments);
    if(was&&z.dying){
      try{var w=PROF.worlds.w5;w.bosses[z.w5b]=(w.bosses[z.w5b]|0)+1;profSave();}catch(e){}
      if(z.w5b==="emperador"){w5EmpDefeated(z);}
      else{z.deathT=1.2;shake(16);sfx("explode",0.9);W5B.fx=[];W5.fx=[];
        for(var i=0;i<24;i++)addParticle(z.x+rand(-22,22),z.y-rand(0,50),i%3?"#aed581":"#fff59d",0.9,rand(-170,170),rand(-220,-20),rand(4,9),3);
        for(i=0;i<10;i++){var lf=addParticle(z.x+rand(-20,20),z.y-rand(10,50),i%2?"#66bb6a":"#c0ca33",1.4,rand(-90,90),rand(-160,-40),rand(4,6),3);}
        var j;for(j=0;j<game.zombies.length;j++){var o=game.zombies[j];if(o.w5bAdd&&!o.dead&&!o.dying)killZombie(o);}
        W5B.post={t:1.1,k:z.w5b};}
    }
    return r;
  };
  var _dz=drawZ;drawZ=function(z){if(z&&z.w5b&&W5.spr[W5_BOSS[z.w5b].spr]){w5bDraw(z);return;}return _dz.apply(this,arguments);};
  if(typeof dsBoss==="function"){var _db=dsBoss;dsBoss=function(z){if(z&&z.w5b&&W5_BOSS[z.w5b]){if(z._dsBoss)return 0;z._dsBoss=1;w5Sfx(W5_BOSS[z.w5b].scream,1);return 1;}return _db.apply(this,arguments);};}
  if(typeof dsBossKey==="function"){var _dbk=dsBossKey;dsBossKey=function(z){if(z&&z.w5b)return "w5_"+z.w5b;return _dbk.apply(this,arguments);};}
})();
/* ---------- boss fx ---------- */
function w5bLine(x,y,a,len,w,max,col){W5B.fx.push({k:"line",x:x,y:y,a:a,len:len,w:w,t:0,max:max,col:col||"#ff8a80"});}
function w5bBeam(x,y,a,len,w,dmg,max,kind){W5B.fx.push({k:"beam",x:x,y:y,a:a,len:len,w:w,dmg:dmg,t:0,max:max||0.45,kind:kind||"sun"});shake(4);}
function w5bCone(z,a,len,w,dmg,col){W5B.fx.push({k:"cone",x:z.x,y:z.y,a:a,len:len,w:w,t:0,max:0.45,dmg:dmg,col:col||"#ffcc80"});}
function w5bTick(dt){
  var p=game.player,i,o,t=game.time||0;
  for(i=W5B.fx.length-1;i>=0;i--){o=W5B.fx[i];o.t+=dt;
    if(o.k==="beam"&&!o.hit){var dx=p.x-o.x,dy=p.y-o.y,al=dx*Math.cos(o.a)+dy*Math.sin(o.a),pe=Math.abs(-dx*Math.sin(o.a)+dy*Math.cos(o.a));if(al>0&&al<o.len&&pe<o.w+p.r*0.6){o.hit=1;hurtPlayer(p,o.dmg);if(o.kind==="vine"){p.w5slow=t+0.9;floatText(p.x,p.y-26,"¡LATIGAZO!","#c5e1a5");}else floatText(p.x,p.y-26,"¡SOL!","#fff59d");}}
    else if(o.k==="cone"&&!o.hit){var cd=dist(p.x,p.y,o.x,o.y),ca=Math.atan2(p.y-o.y,p.x-o.x),df=Math.abs(Math.atan2(Math.sin(ca-o.a),Math.cos(ca-o.a)));if(cd<o.len+p.r&&df<o.w){o.hit=1;hurtPlayer(p,o.dmg);moveWithSlide(p,Math.cos(ca)*30,Math.sin(ca)*30);floatText(p.x,p.y-26,"¡ZAS!","#ffcc80");}}
    if(o.t>=o.max)W5B.fx.splice(i,1);
  }
  var A=A5N.arena;
  if(A){A.t+=dt;if(A.drop){A.dropT+=dt;if(A.dropT>1.2)A5N.arena=null;}
    else{w5Confine(p);for(i=0;i<game.zombies.length;i++)if(!game.zombies[i].dead)w5Confine(game.zombies[i]);
      var b=game.boss;if(b&&b.w5b&&!b.dying&&(A.k==="gorila"||A.k==="caiman")){W5B.addT-=dt;if(W5B.addT<=0){W5B.addT=rand(7,10);if(w5bAlive()<3){var pt=A.P[(Math.random()*A.P.length)|0];w5bAdd(A.k==="gorila"?"fast":"spitter",(pt[0]*0.35+A.cx*0.65),(pt[1]*0.35+A.cy*0.65));}}}}}
  if(W5B.post){W5B.post.t-=dt;if(W5B.post.t<=0){var k=W5B.post.k;W5B.post=null;w5BossDialog(k);}}
}
function w5Line(L){
  var o={txt:L.txt,sfx:L.sfx};
  if(L.who==="hero"){o.who="hero";o.name=(HEROES.filter(function(h){return h.id===(game.player&&game.player.hero);})[0]||{}).name||"Eric";}
  else if(L.who==="pf"){o.who="hero";o.hero="capitanpf";o.name="Capitán PF";o.col="#a5d66b";o.sfx="w5_bird";var C=W5B.cocoon;if(C)o.at={x:C.x,y:C.y+4,h:w5SprH(1.15)};}
  else if(L.who==="yoshi"){o.who="yoshi";o.name=L.name||"Yoshi";o.spr="yoshi_cute_f";o.col="#ffcc80";o.zoom=1.9;o.sfx=L.sfx||"w3_bark";}
  else{o.who="boss";o.name=L.name;o.spr=W5_BOSS[L.k]?W5_BOSS[L.k].spr:L.k;o.col="#c5e1a5";}
  return o;
}
function w5BossDialog(k){
  var lines=(W5_LINES.defeat[k]||[]).map(w5Line),D=W5A_DATA[k];
  var done=function(){if(k==="reina")w5PfStart();else w5OpenExit();};
  if(lines.length&&typeof tdDialog==="function")tdDialog(lines,done,{cam:{x:D.center.x,y:D.center.y}});else done();
}
function w5OpenExit(){A5N.exitOpen=1;if(A5N.arena){A5N.arena.drop=1;A5N.arena.dropT=0;}game.banner="¡EL PORTAL DE SALIDA SE HA ABIERTO!";game.bannerT=2.2;w5Sfx("w5_harp",0.8);}
/* ---------- boss AI ---------- */
function w5bUpdate(z,dt){
  var p=game.player,dx=p.x-z.x,dy=p.y-z.y,d=Math.sqrt(dx*dx+dy*dy)||1;
  z.anim=(z.anim||0)+dt*6;z.touchCd-=dt;z.stT-=dt;if(z.w5inv>0){z.w5inv-=dt;if(z.w5inv<=0)z.w5inv=0;}
  if(z.st==="cine")return;
  if(z.stun>0){z.anim-=dt*5;return;}
  var p2=z.hp<z.maxHp*0.5;
  if(z.w5b!=="emperador"&&p2&&!z.p2){z.p2=1;shake(8);w5Sfx(W5_BOSS[z.w5b].scream,0.6);floatText(z.x,z.y-z.h,"¡FURIA!","#c6ff00");}
  if(z.w5b==="gorila")w5AiGorila(z,dt,p,dx,dy,d,p2);
  else if(z.w5b==="reina")w5AiReina(z,dt,p,dx,dy,d,p2);
  else if(z.w5b==="caiman")w5AiCaiman(z,dt,p,dx,dy,d,p2);
  else w5AiEmperador(z,dt,p,dx,dy,d);
  w3bSafe(z);
  if(z.st!=="phase"&&z.touchCd<=0&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+2){hurtPlayer(p,Math.round(z.damage*0.8));z.touchCd=0.9;}
}
function w5Arc(z,dt,spd,h){/* leap / pounce arc towards (z.jx,z.jy) */var u=1-Math.max(0,z.stT)/z.jT,nx=z.jx0+(z.jx-z.jx0)*smooth01(u),ny=z.jy0+(z.jy-z.jy0)*smooth01(u);w3bMove(z,nx-z.x,ny-z.y,Math.max(1,dist(z.x,z.y,nx,ny)/Math.max(dt,0.001)),dt);z.lift=Math.sin(u*Math.PI)*h;}
function w5AiGorila(z,dt,p,dx,dy,d,p2){
  var sp=z.speed*(p2?1.15:1);z.sumCd-=dt;
  if(z.st==="idle"){z.lift=0;w3bFace(z,Math.atan2(dy,dx));if(d>50)w3bChase(z,sp,dt,dx,dy,d);
    z._fs=(z._fs||0)+sp*dt;if(z._fs>30){z._fs=0;sfx("foot_heavy",0.35);}
    z.cd-=dt*(p2?1.3:1);
    if(z.cd<=0){var r=Math.random();
      if(p2&&z.sumCd<=0&&w5bAlive()<3){z.st="call";z.stT=0.8;w5Sfx("w5b_gorila",0.6,1.2);}
      else if(d<130&&r<0.35){z.st="pound_w";z.stT=0.75;z.pn=0;}
      else if(d>90&&r<0.6){z.st="leap_w";z.stT=0.55;z.jx=p.x;z.jy=p.y;w5Tele(p.x,p.y,48,1.0,"#ff7043");w5Sfx("w5_growl",0.5,0.8);}
      else if(r<0.8){z.st="throw_w";z.stT=0.55;}
      else{z.st="charge_w";z.stT=0.6;z.la=Math.atan2(dy,dx);w5bLine(z.x,z.y,z.la,280,18,0.6,"#ff8a65");w5Sfx("w5b_gorila",0.4,1.4);}}}
  else if(z.st==="pound_w"){w3bFace(z,Math.atan2(dy,dx));var pn=Math.floor((0.75-z.stT)/0.18);if(pn>z.pn){z.pn=pn;w5Sfx("w5_drum",0.35,1.3);shake(1.5);}
    if(z.stT<=0){w5Ring(z.x,z.y,260,150,Math.round(z.damage*0.85),"#ffcc80",26);w5Sfx("w5_thud",0.9);shake(7);if(p2){z.r2=0.4;}z.st="rec";z.stT=0.6;}}
  else if(z.st==="leap_w"){w3bFace(z,Math.atan2(z.jy-z.y,z.jx-z.x));if(z.stT<=0){z.st="leap";z.jT=z.stT=0.55;z.jx0=z.x;z.jy0=z.y;var s=w3SpotNear(z.jx,z.jy,0,40,z.r*0.6);if(s){z.jx=s.x;z.jy=s.y;}w5Sfx("w5_whoosh",0.7);}}
  else if(z.st==="leap"){w5Arc(z,dt,0,70);if(z.stT<=0){z.lift=0;w5Ring(z.x,z.y,240,70,0,"#d7ccc8",0);w5Sfx("w5_thud",1);shake(10);
      if(dist(z.x,z.y,p.x,p.y)<52+p.r){hurtPlayer(p,Math.round(z.damage*1.35));}
      for(var i=0;i<12;i++)addParticle(z.x+rand(-20,20),z.y,i%2?"#8d6e63":"#a5d6a7",0.6,rand(-140,140),rand(-120,-20),rand(3,7),3);z.st="rec";z.stT=0.6;}}
  else if(z.st==="throw_w"){w3bFace(z,Math.atan2(dy,dx));if(z.stT<=0){var n=p2?5:3,j;w5Strike(p.x+p.vx*0.35,p.y+p.vy*0.35,26,0.95,Math.round(z.damage*1.0),{boss:1,kind:"rock"});
      for(j=1;j<n;j++){var s2=w3SpotNear(p.x+rand(-90,90),p.y+rand(-60,60),0,30,6)||{x:p.x,y:p.y};w5Strike(s2.x,s2.y,24,0.95+j*0.14,Math.round(z.damage*0.9),{boss:1,snd:j%2,kind:"rock"});}
      w5Sfx("w5_whoosh",0.6,0.7);z.st="rec";z.stT=0.55;}}
  else if(z.st==="charge_w"){w3bFace(z,z.la);if(z.stT<=0){z.st="charge";z.stT=0.55;z.bit=0;w5Sfx("w5_roar",0.5,1.2);}}
  else if(z.st==="charge"){var ox=z.x,oy=z.y;w3bMove(z,Math.cos(z.la),Math.sin(z.la),460*CFG.SPD,dt);
    if(Math.random()<0.6)addParticle(z.x,z.y,"#a1887f",0.35,rand(-20,20),rand(-30,-5),rand(3,5),3);
    if(!z.bit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+6){z.bit=1;hurtPlayer(p,Math.round(z.damage*1.4));shake(5);sfx("melee",0.8);}
    if(z.stT<=0||dist(ox,oy,z.x,z.y)<460*CFG.SPD*dt*0.3){if(dist(ox,oy,z.x,z.y)<460*CFG.SPD*dt*0.3){shake(6);w5Sfx("w5_thud",0.6);z.stun=0.6;}z.st="rec";z.stT=0.5;}}
  else if(z.st==="call"){if(z.stT<=0){for(var k=0;k<3;k++)w5bAdd("fast",z.x+rand(-50,50),z.y+rand(-30,30));z.sumCd=14;z.st="rec";z.stT=0.3;}}
  else if(z.st==="rec"){z.lift=0;if(z.stT<=0){z.st="idle";z.cd=rand(0.8,1.4);}}
  if(z.r2>0){z.r2-=dt;if(z.r2<=0)w5Ring(z.x,z.y,200,130,Math.round(z.damage*0.7),"#ffab91",16);}
}
function w5AiReina(z,dt,p,dx,dy,d,p2){
  var sp=z.speed*(p2?1.2:1),t=game.time||0;z.sumCd-=dt;z.lift=W5_BOSS.reina.fly+Math.sin(t*2.6)*3;
  if(z.st==="idle"){w3bFace(z,Math.atan2(dy,dx));
    if(d>120)w3bChase(z,sp,dt,dx,dy,d);else if(d<70){var a=Math.atan2(-dy,-dx);w3bMove(z,Math.cos(a),Math.sin(a),sp*0.8,dt);}
    z.cd-=dt*(p2?1.35:1);
    if(z.cd<=0){var r=Math.random();
      if(z.sumCd<=0&&w5bAlive()<3){z.st="call";z.stT=0.9;w5Sfx("w5b_reina",0.5,1.2);}
      else if(d<220&&r<0.35){z.st="whip_w";z.stT=0.6;z.la=Math.atan2(dy,dx);z.nw=p2?3:1;z.tl=0;}
      else if(r<0.62){z.st="thorn_w";z.stT=0.6;}
      else if(p2&&r<0.78){z.st="bloom_w";z.stT=0.7;}
      else{z.st="root_w";z.stT=0.7;}}}
  else if(z.st==="whip_w"){if(z.stT>0.25)z.la=Math.atan2(dy,dx);w3bFace(z,z.la);
    if(!z.tl){z.tl=1;for(var q=0;q<z.nw;q++)w5bLine(z.x,z.y-6,z.la+(q-(z.nw-1)/2)*0.45,230,14,0.6,"#aed581");}
    if(z.stT<=0){for(var q2=0;q2<z.nw;q2++)w5bBeam(z.x,z.y-6,z.la+(q2-(z.nw-1)/2)*0.45,230,14,Math.round(z.damage*1.1),0.4,"vine");w5Sfx("w5_vine",0.8);w5Sfx("w5_snap",0.5);z.st="rec";z.stT=0.55;}}
  else if(z.st==="thorn_w"){if(z.stT<=0){var n=p2?14:10,j,o=Math.random();for(j=0;j<n;j++)w5Thorn(z.x,z.y-10,o+j/n*6.283,160,Math.max(5,Math.round(z.damage*0.6)),"thorn");w5Sfx("w5_whoosh",0.6);if(p2){z.st="thorn2";z.stT=0.45;}else{z.st="rec";z.stT=0.5;}}}
  else if(z.st==="thorn2"){if(z.stT<=0){var o2=Math.random()+0.3;for(var j2=0;j2<14;j2++)w5Thorn(z.x,z.y-10,o2+j2/14*6.283,140,Math.max(5,Math.round(z.damage*0.6)),"thorn");z.st="rec";z.stT=0.5;}}
  else if(z.st==="root_w"){if(z.stT<=0){var nr=p2?5:3;w5Strike(p.x+p.vx*0.25,p.y+p.vy*0.25,26,0.8,Math.round(z.damage*0.9),{boss:1,kind:"root"});
      for(var k=1;k<nr;k++){var s=w3SpotNear(p.x+rand(-80,80),p.y+rand(-55,55),0,30,6)||{x:p.x,y:p.y};w5Strike(s.x,s.y,24,0.8+k*0.12,Math.round(z.damage*0.8),{boss:1,kind:"root",snd:k%2});}
      w5Sfx("w5_vine",0.6,0.8);z.st="rec";z.stT=0.6;}}
  else if(z.st==="bloom_w"){if(z.stT<=0){for(var b=0;b<4;b++){var a2=b/4*6.283+Math.random(),s3=w3SpotNear(p.x+Math.cos(a2)*60,p.y+Math.sin(a2)*40,0,30,6);if(s3)w5Pool(s3.x,s3.y,30,4,"#ce93d8");}w5Sfx("w5d_seta",0.6);z.st="rec";z.stT=0.6;}}
  else if(z.st==="call"){if(z.stT<=0){w5bAdd("normal",z.x+rand(-50,50),z.y+rand(-30,30));w5bAdd("spitter",z.x+rand(-50,50),z.y+rand(-30,30));z.sumCd=12;z.st="rec";z.stT=0.3;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(0.7,1.3);}}
}
function w5AiCaiman(z,dt,p,dx,dy,d,p2){
  var sp=z.speed*(p2?1.2:1);z.sumCd-=dt;z.lift=0;
  if(z.st==="idle"){w3bFace(z,Math.atan2(dy,dx));if(d>60)w3bChase(z,sp,dt,dx,dy,d);
    z._fs=(z._fs||0)+sp*dt;if(z._fs>34){z._fs=0;sfx("foot_heavy",0.3);}
    z.cd-=dt*(p2?1.3:1);
    if(z.cd<=0){var r=Math.random();
      if(p2&&z.sumCd<=0&&w5bAlive()<3){z.st="swamp_w";z.stT=0.8;w5Sfx("w5b_caiman",0.45,1.3);}
      else if(d<100&&r<0.4){z.st="sweep_w";z.stT=0.55;}
      else if(d>80&&r<0.65){z.st="bite_w";z.stT=0.6;z.la=Math.atan2(dy,dx);w5bLine(z.x,z.y,z.la,260,18,0.6,"#4dd0e1");w5Sfx("w5_growl",0.6,0.7);}
      else{z.st="geyser_w";z.stT=0.6;w5Sfx("w5_growl",0.4,0.6);}}}
  else if(z.st==="sweep_w"){if(z.stT<=0){w5Ring(z.x,z.y,240,105,Math.round(z.damage*1.0),"#80deea",36);w5bCone(z,z.face>0?0:Math.PI,130,0.9,Math.round(z.damage*0.9),"#4dd0e1");w5Sfx("w5_whoosh",0.9,0.6);shake(6);z.st="rec";z.stT=0.6;}}
  else if(z.st==="bite_w"){w3bFace(z,z.la);if(z.stT<=0){z.st="bite";z.stT=0.42;z.bit=0;w5Sfx("w5_snap",0.9,0.6);}}
  else if(z.st==="bite"){var ox=z.x,oy=z.y;w3bMove(z,Math.cos(z.la),Math.sin(z.la),520*CFG.SPD,dt);
    if(!z.bit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+8){z.bit=1;hurtPlayer(p,Math.round(z.damage*1.5));shake(6);w5Sfx("w5_snap",1,0.8);}
    if(Math.random()<0.6)addParticle(z.x,z.y,"#4dd0e1",0.4,rand(-30,30),rand(-50,-10),rand(3,5),3);
    if(z.stT<=0||dist(ox,oy,z.x,z.y)<520*CFG.SPD*dt*0.3){z.st="rec";z.stT=0.5;}}
  else if(z.st==="geyser_w"){if(z.stT<=0){var n=p2?6:4,j;w5Strike(p.x+p.vx*0.3,p.y+p.vy*0.3,28,1.0,Math.round(z.damage*1.0),{boss:1,kind:"geyser"});
      for(j=1;j<n;j++){var s=w3SpotNear(p.x+rand(-100,100),p.y+rand(-65,65),0,30,6)||{x:p.x,y:p.y};w5Strike(s.x,s.y,26,1.0+j*0.13,Math.round(z.damage*0.9),{boss:1,kind:"geyser",snd:j%2});}
      z.st="rec";z.stT=0.6;}}
  else if(z.st==="swamp_w"){if(z.stT<=0){for(var k=0;k<3;k++){var a=k/3*6.283+Math.random(),s2=w3SpotNear(z.x+Math.cos(a)*70,z.y+Math.sin(a)*46,0,30,8);if(s2)w5Pool(s2.x,s2.y,34,5,"#4db6ac");}
      for(k=0;k<2;k++)w5bAdd("spitter",z.x+rand(-60,60),z.y+rand(-40,40));z.sumCd=14;w5Sfx("w5_splat",0.8,0.7);z.st="rec";z.stT=0.5;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(0.9,1.5);}}
}
function w5AiEmperador(z,dt,p,dx,dy,d){
  var f=z.hp/z.maxHp,ph=f>0.66?1:f>0.33?2:3,sp=z.speed*(ph===3?1.25:1);z.sumCd-=dt;
  if(ph>z.ph){z.ph=ph;z.st="phase";z.stT=1.3;z.w5inv=1.3;z.lift=0;w5Sfx("w5_chant",0.9);w5Sfx("w5_roar",0.7,0.9);shake(10);w5Ring(z.x,z.y,260,150,Math.round(z.damage*0.6),"#ffd54f",30);floatText(z.x,z.y-z.h,ph===2?"¡FASE 2!":"¡FASE FINAL!","#ffd54f");
    game.message=ph===2?"«¡El sol arde en mis venas!»":"«¡Arrodíllate ante el Emperador!»";game.messageTimer=2;}
  if(z.st==="phase"){if(z.stT<=0){z.st="idle";z.cd=0.6;}return;}
  if(z.st==="idle"){z.lift=0;w3bFace(z,Math.atan2(dy,dx));
    if(d>70)w3bChase(z,sp,dt,dx,dy,d);
    z.cd-=dt*(ph===3?1.4:ph===2?1.2:1);
    if(z.cd<=0){var r=Math.random();
      if(ph>=2&&z.sumCd<=0&&w5bAlive()<3){z.st="call";z.stT=0.8;w5Sfx("w5_roar",0.5,1.2);}
      else if(d<110&&r<0.35){z.st="club_w";z.stT=0.5;z.la=Math.atan2(dy,dx);}
      else if(r<0.55){z.st="pounce_w";z.stT=0.5;z.jx=p.x;z.jy=p.y;w5Tele(p.x,p.y,44,0.95,"#ffca28");w5Sfx("w5_growl",0.6,1.1);}
      else if(r<0.78||ph===1){z.st="shard_w";z.stT=0.6;}
      else{z.st="sun_w";z.stT=0.95;z.la=Math.atan2(dy,dx);z.nb=ph===3?3:ph===2?2:1;z.tl=0;}}}
  else if(z.st==="club_w"){z.la=Math.atan2(dy,dx)*0.3+z.la*0.7;w3bFace(z,z.la);if(z.stT<=0){w5bCone(z,z.la,125,0.75,Math.round(z.damage*1.2),"#ffcc80");w5Sfx("w5_thud",0.7,1.2);w5Sfx("w5_whoosh",0.5);shake(5);if(ph===3){z.st="club_w";z.stT=0.35;z.c3=(z.c3|0)+1;if(z.c3>1){z.c3=0;z.st="rec";z.stT=0.5;}}else{z.st="rec";z.stT=0.5;}}}
  else if(z.st==="pounce_w"){w3bFace(z,Math.atan2(z.jy-z.y,z.jx-z.x));if(z.stT<=0){z.st="pounce";z.jT=z.stT=0.45;z.jx0=z.x;z.jy0=z.y;var s=w3SpotNear(z.jx,z.jy,0,40,z.r*0.6);if(s){z.jx=s.x;z.jy=s.y;}w5Sfx("w5d_jaguar",0.7,0.8);}}
  else if(z.st==="pounce"){w5Arc(z,dt,0,50);if(z.stT<=0){z.lift=0;w5Ring(z.x,z.y,240,80,Math.round(z.damage*0.7),"#ffe082",18);w5Sfx("w5_thud",0.9);shake(8);if(dist(z.x,z.y,p.x,p.y)<46+p.r)hurtPlayer(p,Math.round(z.damage*1.3));z.st="rec";z.stT=0.5;}}
  else if(z.st==="shard_w"){if(z.stT<=0){var n=ph===3?18:ph===2?14:10,o=Math.random(),j;for(j=0;j<n;j++)w5Thorn(z.x,z.y-14,o+j/n*6.283,ph===3?175:155,Math.max(5,Math.round(z.damage*0.65)),"shard");w5Sfx("w5_snap",0.6,1.4);w5Sfx("w5_totem",0.4,1.3);z.st="rec";z.stT=0.5;}}
  else if(z.st==="sun_w"){if(z.stT>0.3)z.la=Math.atan2(dy,dx);w3bFace(z,z.la);
    if(!z.tl){z.tl=1;for(var q=0;q<z.nb;q++)w5bLine(z.x,z.y-6,z.la+(q-(z.nb-1)/2)*0.5,380,18,0.95,"#fff59d");w5Sfx("w5_chant",0.4,1.4);}
    if(z.stT<=0){for(var q2=0;q2<z.nb;q2++)w5bBeam(z.x,z.y-6,z.la+(q2-(z.nb-1)/2)*0.5,380,18,Math.round(z.damage*1.25),0.45,"sun");w5Sfx("w5_geyser",0.5,1.6);z.st="rec";z.stT=0.6;}}
  else if(z.st==="call"){if(z.stT<=0){for(var c=0;c<2;c++)w5bAdd("jumper",z.x+rand(-50,50),z.y+rand(-30,30));z.sumCd=14;z.st="rec";z.stT=0.3;}}
  else if(z.st==="rec"){z.lift=0;if(z.stT<=0){z.st="idle";z.cd=rand(0.7,1.2);}}
}
/* ---------- warp transitions (state "w5_warp") ---------- */
function a5Whoosh(){w5Sfx("w5_portal",0.9);if(typeof gxNoise==="function")gxNoise(0.6,0.25,1800);}
function a5Pop(){w5Sfx("w5_thud",0.5,1.4);w5Sfx("w5_harp",0.5,1.2);}
function a5Start(kind,key){var p=game.player,P=kind==="in"?a5Totem(key):W5A_DATA[key].pipe;
  A5N.trans={kind:kind,key:key,t:0,swapped:0,px:P.x,py:P.y,sx:p.x,sy:p.y};game.state="w5_warp";p.vx=p.vy=0;p.dashT=0;p.knockT=0;
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopCombatLoops==="function")stopCombatLoops();a5Whoosh();}
function a5Clear(){var p=game.player;game.projectiles.length=0;if(game.particles)game.particles.length=0;W5.fx=[];W5B.fx=[];if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);}
function a5Enter(key){
  var D=W5A_DATA[key],p=game.player;
  a5Clear();game.zombies=[];
  HELL.building=1;MAP_DATA=D;ART.arena=A5N.img[key];try{buildMap(71+Object.keys(W5A_DATA).indexOf(key));}finally{HELL.building=0;}
  map.isCabin=1;map.world=5;map.chunks={};map.dirty=1;A5N.in=key;A5N.exitOpen=0;A5N.wait=null;
  p.x=D.pipe.x;p.y=D.pipe.y;if(p.dog){p.dog.x=p.x+10;p.dog.y=p.y+8;}game.camX=p.x;game.camY=p.y-20;updateFlow(p.x,p.y);
}
function a5Leave(key){
  var p=game.player,P=a5Totem(key);a5Clear();game.zombies=[];
  MAP_DATA=W5_DATA;ART.arena=W5.img;A5N.in=null;A5N.arena=null;
  buildMap(((Math.random()*1e9)|0)^Date.now());
  p.x=P.x;p.y=P.y+14;if(p.dog){p.dog.x=p.x+10;p.dog.y=p.y+8;}game.camX=p.x;game.camY=p.y;updateFlow(p.x,p.y);try{resolveCircle(p);}catch(e){}
}
function a5TransUpdate(dt){
  var T=A5N.trans,p=game.player,base=w5Base(),k=1-Math.exp(-7*dt);T.t+=dt;
  if(!T.swapped){var u=clamp(T.t/0.95,0,1),pull=smooth01(clamp(T.t/0.45,0,1));
    p.x=T.sx+(T.px-T.sx)*pull;p.y=T.sy+(T.py-T.sy)*pull;p.anim=(p.anim||0)+dt*10;
    A5N.lift=22*smooth01(clamp((T.t-0.15)/0.35,0,1));A5N.shrink=1-smooth01(clamp((T.t-0.4)/0.5,0,1));A5N.spin+=dt*(4+18*u);
    hellSetView(base*(1-0.25*smooth01(u)));w5Cam(T.px,T.py-20,k);
    if(A5N.sp.length<90)for(var q=0;q<2;q++)A5N.sp.push({x:T.px+rand(-30,30),y:T.py-rand(0,44),vx:rand(-20,20),vy:rand(-70,-20),t:0,m:0.7,c:Math.random()<0.5?"#c5e1a5":W5_COL[T.key],leaf:Math.random()<0.5});
    if(T.t>=0.95){T.swapped=1;T.t0=T.t;if(T.kind==="in")a5Enter(T.key);else a5Leave(T.key);var P=game.player;T.ex=P.x;T.ey=P.y+26;if(T.kind==="in"){var D=W5A_DATA[T.key];T.ex=D.start.x;T.ey=D.start.y;T.ox=D.pipe.x;T.oy=D.pipe.y;}else{T.ox=P.x;T.oy=P.y-14;}
      game.camX=P.x;game.camY=P.y-20;a5Pop();shake(4);
      for(var i=0;i<26;i++)addParticle(P.x+rand(-10,10),P.y-20,i%2?"#dcedc8":W5_COL[T.key],0.8,rand(-160,160),rand(-220,-40),rand(3,6),3);}}
  else{var v=clamp((T.t-T.t0)/0.75,0,1),e=v<1?1+Math.sin(v*Math.PI)*0.25*(1-v):1;
    A5N.shrink=Math.min(1,smooth01(clamp(v/0.5,0,1))*e);A5N.lift=Math.sin(v*Math.PI)*28;A5N.spin=A5N.spin*0.85;
    var pv=smooth01(v);p.x=T.ox+(T.ex-T.ox)*pv;p.y=T.oy+(T.ey-T.oy)*pv;
    hellSetView(base*(0.75+0.25*smooth01(v)));w5Cam(p.x,p.y-20,1-Math.exp(-8*dt));
    if(v>=1){hellSetView(base);A5N.shrink=1;A5N.lift=0;A5N.spin=0;A5N.trans=null;game.state="playing";try{resolveCircle(p);}catch(e){}
      if(T.kind==="in")a5BossStart(T.key);else a5FinishOut(T.key);}}
  if(typeof updateFX==="function")updateFX(dt);
}
function a5BossStart(key){
  var D=W5A_DATA[key],S=W5_BOSS[key];
  A5N.arena={k:key,P:D.poly,cx:D.center.x,cy:D.center.y,t:0,drop:0};W5B.adds=0;W5B.addT=7;
  if(key==="reina"&&!(game.player&&game.player.hero==="capitanpf"))W5B.cocoon={x:D.throne.x,y:D.throne.y,open:0,sw:0};
  if(key==="emperador"){w5EmpStart();return;}
  var z=w5bSpawn(key,D.boss.x,D.boss.y);if(typeof placeOnGround==="function")placeOnGround(z);
  startBoss(z,S.line,S.bab,S.pitch);try{startMusic(S.mus);}catch(e){}w5Sfx(S.scream,0.8);
  game.banner=W5_T[key][0];game.bannerT=2.4;
}
function a5FinishOut(key){A5N.beat[key]=1;A5N.exitOpen=0;game.message="La selva vuelve a la calma…";game.messageTimer=2;}
function a5Tick(dt){
  var p=game.player;if(!p||p.dead)return;
  if(!A5N.in&&A5N.wait){var P=a5Totem(A5N.wait);if(dist(p.x,p.y,P.x,P.y)<16&&A5N.img[A5N.wait])a5Start("in",A5N.wait);}
  else if(A5N.in&&A5N.exitOpen){var D=W5A_DATA[A5N.in];if(dist(p.x,p.y,D.pipe.x,D.pipe.y)<16)a5Start("out",A5N.in);}
}
/* ---------- cinematics (state "w5_cine") ---------- */
function w5Bub(C,txt,who){C.bub=txt;C.bubT=0;C.who=who;}
function w5Base(){return layout.baseViewW||380;}
function w5Cam(tx,ty,k){if(typeof cabCam==="function")return cabCam(tx,ty,k);game.camX+=(tx-game.camX)*k;game.camY+=(ty-game.camY)*k;}
function w5CineGo(C){var p=game.player;W5B.cine=C;game.state="w5_cine";if(p){p.vx=p.vy=0;p.muzzle=0;}if(typeof stopCombatLoops==="function")stopCombatLoops();if(typeof WJ!=="undefined")WJ.nuke=null;if(typeof PF!=="undefined")PF.flock=null;}
function w5IntroStart(){
  var p=game.player,S=W5_DATA.start;
  W5B.paws=[];for(var i=0;i<7;i++)W5B.paws.push({x:S.x+18+i*13,y:S.y-24-i*9+Math.sin(i*1.3)*4});
  w5CineGo({k:"int",t:0,skip:!!(PROF.cine&&PROF.cine.w5int),bub:"",bubT:0,who:0,flash:0,fall:1});
  p.aimAng=p.facing=-1.57;try{startMusic("w5bed");}catch(e){}
}
function w5CineSkip(){
  var C=W5B.cine;if(!C||C.t<0.4)return;
  if(C.k==="int"&&C.skip&&C.t<9.8){C.t=9.8;C.bub="";C.fall=0;C.landed=1;}
  else if(C.k==="emp"&&C.skip&&C.t<6.6){C.t=6.6;C.bub="";}
  else if(C.k==="pf"&&C.t<3.4){C.t=3.4;}
  else if(C.k==="end"&&C.skip&&C.t<12){C.t=12;C.bub="";}
}
function w5CineUpdate(dt){
  var C=W5B.cine,p=game.player;if(!C){game.state="playing";return;}
  if(p){p.muzzle=0;p.recoil=0;p.vx=p.vy=0;}
  C.t+=dt;if(C.bub)C.bubT+=dt;if(C.flash>0)C.flash-=dt*2;
  if(C.k==="int")w5IntUpdate(C,dt,p);else if(C.k==="pf")w5PfUpdate(C,dt,p);else if(C.k==="emp")w5EmpUpdate(C,dt,p);else if(C.k==="end")w5EndUpdate(C,dt,p);
  if(typeof updateFX==="function")updateFX(dt);
}
function w5IntUpdate(C,dt,p){
  var t=C.t,base=w5Base(),S=W5_DATA.start;
  hellSetView(base*(t<2.8?1.0:t<9.6?0.82:0.82+0.18*smooth01((t-9.6)/0.8)));
  w5Cam(S.x,(t<2.8?S.y-40:t<5.6?p.y-30:t<9.6?S.y-50:p.y-20),1-Math.exp(-3*dt));
  p.aimAng=p.facing=-1.57;if(p.faceAng!=null)p.faceAng=-1.57;
  C.rp=t<3.4?clamp(t/0.6,0,1):clamp(1-(t-3.4)/0.8,0,1);
  if(t<2.8)C.fall=1;else if(!C.landed){var u=clamp((t-2.8)/1.2,0,1);C.fall=1-u*u;if(u>=1){C.landed=1;C.fall=0;shake(9);w5Sfx("w5_thud",0.8);w5Ring(p.x,p.y,220,60,0,"#dcedc8",0);for(var i=0;i<14;i++)addParticle(p.x+rand(-10,10),p.y,i%2?"#8bc34a":"#a1887f",0.7,rand(-120,120),rand(-80,-10),rand(4,8),3);}}
  if(t>0.3&&!C.ws){C.ws=1;w5Sfx("w5_portal",0.7);}
  if(t>4.6&&!C.h1){C.h1=1;w5Bub(C,W5_LINES.intro[0],0);}
  if(t>5.8&&!C.b1){C.b1=1;w5Sfx("w5_bark_far",1);w5Bub(C,W5_LINES.intro[1],1);}
  if(t>6.6&&!C.h2){C.h2=1;w5Bub(C,W5_LINES.intro[2],0);}
  C.paw=clamp((t-6.8)/2.0,0,1);
  C.sa=clamp((t-7.4)/0.6,0,1)*(t>9.4?clamp((10-t)/0.6,0,1):1);
  if(t>7.6&&!C.s1){C.s1=1;w5Sfx("w5_growl",0.8);w5Bub(C,W5_LINES.intro[3],2);}
  if(t>9.6&&C.bub)C.bub="";
  if(t>=12.4)w5IntEnd();
}
function w5IntEnd(){
  var p=game.player;W5B.cine=null;hellSetView(w5Base());
  try{PROF.cine=PROF.cine||{};PROF.cine.w5int=(PROF.cine.w5int|0)+1;profSave();}catch(e){}
  game.state="countdown";game.countdown=3.2;game.countShown=4;game.camX=p.x;game.camY=p.y;
  try{startMusic("play");}catch(e){}
}
/* clues */
function w5ClueSpawn(i){
  var p=game.player,best=null,bd=-1,j;
  for(j=0;j<14;j++){var s=W5_DATA.spawns[(Math.random()*W5_DATA.spawns.length)|0];var d=dist(s.x,s.y,p.x,p.y);if(d>bd&&d<520&&sampleSDF(s.x,s.y)>10){bd=d;best=s;}}
  if(!best)best={x:p.x+120,y:p.y};
  W5B.clue={i:i,x:best.x,y:best.y,t:0};
  game.message="🐾 ¡Una pista de Yoshi brilla en la jungla!";game.messageTimer=2.4;w5Sfx("w5_harp",0.6);
}
function w5ClueTick(dt){
  var c=W5B.clue,p=game.player;if(!c)return;c.t+=dt;
  if(dist(c.x,c.y,p.x,p.y)<20){W5B.clue=null;
    try{var w=PROF.worlds.w5;w.clues=Math.max(w.clues|0,c.i+1);profSave();}catch(e){}
    game.w5clues=(game.w5clues|0)+1;w5Sfx("w5_harp",0.9);floatText(p.x,p.y-30,"🐾 PISTA DE YOSHI "+(c.i+1)+"/3","#ffe082");
    for(var k=0;k<14;k++)addParticle(c.x+rand(-8,8),c.y,"#ffe082",0.8,rand(-70,70),rand(-120,-30),rand(2,5),3);
    var lines=(W5_LINES.clue[c.i]||[]).map(w5Line);if(lines.length&&typeof tdDialog==="function")tdDialog(lines,null,{});}
}
/* Capitán PF's rescue (after Reina Liana, in her arena) */
function w5PfStart(){
  var p=game.player,me=p&&p.hero==="capitanpf";
  if(me||!W5B.cocoon){game.message=W5_LINES.pfSelf;game.messageTimer=2.6;w5OpenExit();return;}
  w5CineGo({k:"pf",t:0,bub:"",bubT:0,who:0,flash:0,again:!!(typeof pfUnlocked==="function"&&pfUnlocked())});
}
function w5PfUpdate(C,dt,p){
  var t=C.t,G=W5B.cocoon;hellSetView(w5Base()*0.8);w5Cam((G.x+p.x)/2,(G.y+p.y)/2-24,1-Math.exp(-3*dt));
  var tx=G.x-26,ty=G.y+10;
  if(t>0.4&&t<2.2&&dist(p.x,p.y,tx,ty)>6){var a=Math.atan2(ty-p.y,tx-p.x);moveWithSlide(p,Math.cos(a)*120*dt,Math.sin(a)*120*dt);p.anim=(p.anim||0)+dt*8;p.aimAng=p.facing=a;}
  G.sw=Math.sin(t*3)*0.06*(t<2.4?1:0);
  if(t>2.2&&!C.cut){C.cut=1;w5Sfx("w5_snap",1);w5Sfx("w5_vine",0.8);}
  if(t>2.4&&!C.hit){C.hit=1;G.open=1;C.flash=0.5;w5Sfx("w5_whoosh",0.8);shake(6);for(var i=0;i<22;i++)addParticle(G.x+rand(-14,14),G.y-rand(0,50),i%3?"#7cb342":"#c5e1a5",1.0,rand(-150,150),rand(-160,-20),rand(3,7),3);}
  if(t>2.4)G.drop=Math.min(1,(t-2.4)/0.5);
  if(t>2.9&&!C.coo){C.coo=1;if(typeof pfCoo==="function")pfCoo(0.6);}
  if(t>=3.4){W5B.cine=null;game.state="playing";
    var lines=(C.again?W5_LINES.pfAgain:W5_LINES.pf).map(w5Line);
    var fin=function(){var nu=typeof pfUnlock==="function"?pfUnlock():0;W5B.cocoon.gone=1;W5B.pfn={x:G.x,y:G.y+4,t:0,a:1};
      if(nu){game.banner="🔓 ¡CAPITÁN PF DESBLOQUEADO!";game.bannerT=3.4;w5Sfx("w5_harp",1);w5Sfx("w5_chest",0.7);if(typeof pfCelebrate==="function")pfCelebrate(G.x,G.y);try{menuToast("🔓 ¡Nuevo héroe: Capitán PF!","#c6ff00");}catch(e){}}
      w5OpenExit();};
    if(typeof tdDialog==="function")tdDialog(lines,fin,{cam:{x:G.x,y:G.y}});else fin();}
}
/* Emperador (round 10) */
function w5EmpStart(){
  var D=W5A_DATA.emperador,S=W5_BOSS.emperador;
  var z=w5bSpawn("emperador",D.boss.x,D.boss.y-20);z.st="cine";z.face=1;z.lift=0;
  game.zombies.push(z);game.boss=z;game.bossSpawned=1;game.bossFight=0;
  W5B.portal={x:D.throne.x,y:D.throne.y-6,a:1,yoshi:1};
  w5CineGo({k:"emp",t:0,skip:!!(PROF.cine&&PROF.cine.w5emp),bub:"",bubT:0,who:0,flash:0});
  try{startMusic(S.mus);}catch(e){}
}
function w5EmpUpdate(C,dt,p){
  var t=C.t,z=game.boss,D=W5A_DATA.emperador;if(!z){game.state="playing";W5B.cine=null;return;}
  hellSetView(w5Base()*(t<6.6?0.84:0.84+0.16*smooth01((t-6.6)/0.6)));w5Cam(D.center.x,t<6.6?D.boss.y-10:D.center.y,1-Math.exp(-3*dt));
  p.aimAng=p.facing=Math.atan2(z.y-p.y,z.x-p.x);z.anim+=dt*4;
  if(t>0.4&&!C.b0){C.b0=1;w5Sfx("w5_chant",0.8);}
  if(t>1.6&&!C.y0){C.y0=1;w3Sfx("w3_bark",0.8);}
  if(t>2.6&&!C.h1){C.h1=1;w5Bub(C,W5_LINES.emp[0],0);}
  if(t>3.7&&!C.s1){C.s1=1;w5Bub(C,W5_LINES.emp[1],2);w5Sfx("w5_growl",0.6);}
  if(t>5.6&&C.bub&&C.who===2)C.bub="";
  if(t>=7.4)w5EmpEnd();
}
function w5EmpEnd(){
  var z=game.boss,p=game.player,S=W5_BOSS.emperador;W5B.cine=null;hellSetView(w5Base());
  try{PROF.cine=PROF.cine||{};PROF.cine.w5emp=(PROF.cine.w5emp|0)+1;profSave();}catch(e){}
  if(z){z.st="idle";z.cd=1.2;}
  game.state="playing";startBoss(z,S.line,S.bab,S.pitch);game.zombies=game.zombies.filter(function(o,i,a){return a.indexOf(o)===i;});
  try{startMusic(S.mus);}catch(e){}p.invuln=Math.max(p.invuln,1.2);
}
function w5EmpDefeated(z){
  z.deathT=99;W5B.fx=[];W5.fx=[];game.message=null;game.messageTimer=0;
  game.zombies=game.zombies.filter(function(o){return o===z;});game.projectiles.length=0;
  var p=game.player;p.vx=p.vy=0;W5B.doneTime=game.time||0;
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopCombatLoops==="function")stopCombatLoops();
  var me=p.hero==="capitanpf",D=W5A_DATA.emperador;
  W5B.pfn=me?null:{x:D.pipe.x,y:D.pipe.y,t:0,a:0,walk:1};
  w5CineGo({k:"end",t:0,skip:!!(PROF.cine&&PROF.cine.w5end),bub:"",bubT:0,who:0,flash:1,me:me});
  try{startMusic("menu");}catch(e){}
  w5Sfx("w5b_emperador",1);shake(14);
  w5GrantReward();
}
function w5GrantReward(){
  try{var w=PROF.worlds.w5;var first=!(w.yoshi|0);w.yoshi=(w.yoshi|0)+1;
    var R={first:first,gems:0,chest:null,full:0,skin:0};
    if(first){var ci=chestGrant("asombroso");if(ci>=0)R.chest="asombroso";else R.full=1;R.gems=gemsAdd(R.full?100:80,"jungla");}
    else R.gems=gemsAdd(16,"jungla");
    if(typeof pfGrantGold==="function")R.skin=pfGrantGold()?1:0;
    W5B.reward=R;profSave();}catch(e){}
}
function w5EndUpdate(C,dt,p){
  var t=C.t,z=game.boss,P=W5B.portal,D=W5A_DATA.emperador,base=w5Base();
  hellSetView(base*(t<1.6?1-0.2*smooth01(t/1.6):0.8));
  w5Cam(t<2?(z?z.x:D.center.x):P.x,t<2?(z?z.y-30:D.center.y):P.y+30,1-Math.exp(-3*dt));
  if(z&&t<2.2){z.w5fade=clamp(1-t/2.2,0,1);if(Math.random()<0.6)addParticle(z.x+rand(-14,14),z.y-rand(0,46),i0c(),0.7,rand(-40,40),rand(-140,-40),rand(2,5),3);}
  function i0c(){return Math.random()<0.5?"#ffd54f":"#8d6e63";}
  if(t>=2.2&&z&&!C.zgone){C.zgone=1;z.dead=1;var i0=game.zombies.indexOf(z);if(i0>=0)game.zombies.splice(i0,1);game.boss=null;game.bossFight=0;C.flash=0.8;w5Sfx("w5_totem",0.8);}
  if(t>2.0&&t<4.0){var tx=P.x,ty=P.y+60;if(dist(p.x,p.y,tx,ty)>8){var a=Math.atan2(ty-p.y,tx-p.x);moveWithSlide(p,Math.cos(a)*120*dt,Math.sin(a)*120*dt);p.anim=(p.anim||0)+dt*8;}p.aimAng=p.facing=-1.57;}
  C.portal=clamp((t-1.0)/0.8,0,1)*(t>8.4?clamp(1-(t-8.4)/1.6,0,1):1);
  if(t>1.2&&!C.po){C.po=1;w5Sfx("w5_portal",1);}
  if(t>2.6&&!C.y1){C.y1=1;w3Sfx("w3_bark",0.9);w5Bub(C,W5_LINES.end[3],1);}
  if(t>3.6&&!C.h1){C.h1=1;w5Bub(C,W5_LINES.end[0],0);}
  if(t>5.0&&!C.cl){C.cl=1;w5Sfx("w5_wipe",0.8);}
  if(t>5.4&&!C.h2){C.h2=1;w5Bub(C,W5_LINES.end[1],0);}
  var N=W5B.pfn;if(N&&N.walk){N.t+=dt;if(t>6.4){N.a=Math.min(1,N.a+dt*2);var nx=p.x+30,ny=p.y+8;if(dist(N.x,N.y,nx,ny)>4){var na=Math.atan2(ny-N.y,nx-N.x);N.x+=Math.cos(na)*110*dt;N.y+=Math.sin(na)*110*dt;N.mv=1;}else N.mv=0;}}
  if(t>8.0&&!C.k1){C.k1=1;w5Bub(C,W5_LINES.end[2],C.me?0:3);if(typeof pfCoo==="function")pfCoo(0.5);}
  if(t>11.6&&C.bub)C.bub="";
  if(t>=12.6)w5EndEnd();
}
function w5EndEnd(){
  W5B.cine=null;hellSetView(w5Base());
  try{PROF.cine=PROF.cine||{};PROF.cine.w5end=(PROF.cine.w5end|0)+1;profSave();}catch(e){}
  W5B.story={t:0};game.state="w5_story";
}
function w5StoryEnd(){
  if(game.state!=="w5_story")return;
  game.boss=null;game.bossFight=0;W5B.story=null;W5B.portal=null;W5B.pfn=null;
  try{grantAccountXP(((game.player.runXP*0.25)|0)+70);}catch(e){}
  game.state="level_done";game.hell={t:0,doneTime:W5B.doneTime||game.time,w5:1};
  try{startMusic("menu");}catch(e){}try{sfx("level",1);}catch(e){}layoutMenuButtons();
}
(function(){
  var _ed=v22EndData;
  v22EndData=function(kind){
    var d=_ed.apply(this,arguments),h=game.hell;
    if(kind==="victory"||!(h&&h.w5))return d;
    var p=game.player||{},hero=(HEROES.filter(function(x){return x.id===p.hero;})[0]||{}).name||"—",tt=(h&&h.doneTime)||game.time||0,mm=Math.floor(tt/60),ss=Math.floor(tt%60),r=d.r;
    d.w2=0;d.w3=1;d.title="¡JUNGLA TROPICAL COMPLETADA!";d.sub="Yoshi cruzó el Portal del Sol… El Capitán PF se une a la búsqueda.";
    d.acc="#c6ff00";d.g=["#ffffff","#aeea00"];d.stroke="#0f2a06";
    d.rows=[["💀","Bajas",""+(game.kills||0)],["⏱","Tiempo",mm+":"+(ss<10?"0":"")+ss],["🦸","Héroe",hero],["🐾","Pistas",(game.w5clues|0)+"/3"]];
    if(r){if(r.xp)d.rows.push(["✨","XP de cuenta","+"+fmtN(r.xp)]);if(r.coins)d.rows.push(["🪙","Monedas","+"+fmtN(r.coins)]);}
    d.hint="¡Rumbo al Mundo 6: Luna Remota!";
    var R=W5B.reward;d.rib=R?"🌿 BOTÍN DE LA JUNGLA   "+(R.chest?"🌈 Cofre Asombroso   ":R.full?"(ranuras llenas)   ":"")+"💎 +"+R.gems+" gemas"+(R.skin?"   🕊 Skin «Capitán Dorado»":""):(r&&r.lvUp?"⭐ ¡Cuenta nivel "+r.lvUp+"!":"");
    d.rainbow=!!(R&&R.chest);
    return d;
  };
})();
/* ---------- hooks ---------- */
(function(){
  var _sg=startGame;
  startGame=function(){
    a5Reset();
    var r=_sg.apply(this,arguments);
    W5B.fx=[];W5B.cine=null;W5B.story=null;W5B.reward=null;W5B.post=null;W5B.clue=null;W5B.cocoon=null;W5B.portal=null;W5B.pfn=null;W5B.paws=null;W5B.dec={};
    if(WORLD.cur===5){a5Load();
      if(game&&game.state==="countdown"&&w5Ready()){game.w5clues=0;w5IntroStart();try{if(typeof v231Fetch==="function"){v231Fetch("b_jungla");v231Fetch("w5bed");}}catch(e){}}
      try{["w5_gorila_f","w5_reina_f","w5_caiman_f","w5_emperador_f"].forEach(function(b,i){setTimeout(function(){if(typeof BANIM_RIG!=="undefined"&&BANIM_RIG[b])banimLoad(b);},1500+i*400);});}catch(e){}}
    return r;
  };
  var _ct=createTitleState;createTitleState=function(){a5Reset();W5B.fx=[];W5B.cine=null;W5B.story=null;return _ct.apply(this,arguments);};
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){
    if(a5On()&&game&&game.player){
      var st=game.state;
      if(st==="w5_cine"){w5CineUpdate(dt);return 1;}
      if(st==="w5_story"){W5B.story.t+=dt;if(typeof updateFX==="function")updateFX(dt);if(W5B.story.t>14)w5StoryEnd();return 1;}
      if(st==="w5_warp"){a5TransUpdate(dt);return 1;}
      if(st==="playing"){w5bTick(dt);w5ClueTick(dt);a5Tick(dt);if(W5B.pfn&&!W5B.pfn.walk)W5B.pfn.t+=dt;
        var nx=W5_BKEYS[(game.wave|0)+1]||(A5N.wait);if(nx&&typeof v231Decode==="function"&&W5B.dec[nx]!==1){W5B.dec[nx]=1;try{var mk=W5_BOSS[nx].mus;if(V231M.ab[mk])v231Decode(mk);else{v231Fetch(mk);W5B.dec[nx]=0;}}catch(e){}}}
    }
    return _pre.apply(this,arguments);
  };
  var _hds=hellDrawScreen;
  hellDrawScreen=function(){
    if(a5On()&&game){var st=game.state;a5Sparks(Math.min(0.05,game.dt||0.016));
      if(st==="w5_cine"){w5bDrawOver();w5DrawCine();return 1;}
      if(st==="w5_story"){w5DrawStory();return 1;}
      if(st==="w5_warp"){a5DrawTrans();return 1;}
      if(st==="playing"||st==="pause"||st==="dead")w5bDrawOver();
    }
    return _hds.apply(this,arguments);
  };
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(a5On()&&game&&game.player){a5DrawGround();w5bDrawGround();}return r;};
  var _sa=sfxAllowed;sfxAllowed=function(name){if(typeof game!=="undefined"&&game&&(game.state==="w5_cine"||game.state==="w5_story"||game.state==="w5_warp"))return 1;return _sa.apply(this,arguments);};
  var _wc=onWaveCleared;onWaveCleared=function(){if(a5On()&&((A5N.in&&A5N.in!=="emperador")||A5N.trans||A5N.wait))return;return _wc.apply(this,arguments);};
  window.addEventListener("pointerdown",function(e){
    if(!game||WORLD.cur!==5)return;
    if(game.state==="w5_cine"){w5CineSkip();e.stopPropagation();e.preventDefault();}
    else if(game.state==="w5_story"){if(W5B.story&&W5B.story.t>1.6)w5StoryEnd();e.stopPropagation();e.preventDefault();}
    else if(game.state==="w5_warp"){e.stopPropagation();e.preventDefault();}
  },true);
  var _dh=drawHero;drawHero=function(){var C=W5B.cine,p=game&&game.player;if(WORLD.cur===5&&C&&C.k==="int"&&C.fall>0)return;
    if(p&&a5On()&&(A5N.shrink<0.999||A5N.lift>0.1)){var s=toScreen(p.x,p.y),k=Math.max(0.001,A5N.shrink);ctx.save();ctx.translate(s.x,s.y-A5N.lift*layout.scale);ctx.rotate(Math.sin(A5N.spin)*0.6*(1-k));ctx.scale(k,k);ctx.translate(-s.x,-s.y);try{return _dh.apply(this,arguments);}finally{ctx.restore();}}
    return _dh.apply(this,arguments);};
  var _hx=hellDrawHUDExtra;hellDrawHUDExtra=function(){var r=_hx.apply(this,arguments);if(a5On()&&game&&game.player&&game.state==="playing"){w5DrawHUD();a5DrawHUD();}return r;};
  var _za=zoneAt;zoneAt=function(x,y){if(a5On()&&A5N.in)return {k:"path",name:W5_T[A5N.in][0]};return _za.apply(this,arguments);};
  if(typeof drawMinimap==="function"){var _mm=drawMinimap;drawMinimap=function(){if(a5On()&&A5N.in)return;return _mm.apply(this,arguments);};}
  /* world isolation (57_worldfix): W5 art for W5, arenas count as sub-arenas */
  if(typeof wfWorldImg==="function"){var _wfw=wfWorldImg;wfWorldImg=function(){var c=(typeof WORLD!=="undefined"&&WORLD.cur)|0;if((c===5||W5.want)&&!(typeof HELL!=="undefined"&&HELL.active))return W5.img||null;if(c!==5&&MAP_DATA===(typeof W5_DATA!=="undefined"&&W5_DATA)&&!W5.want)return _wfw.apply(this,arguments);return _wfw.apply(this,arguments);};}
  if(typeof wfSubArena==="function"){var _wfs=wfSubArena;wfSubArena=function(){if(A5N.in)return 1;return _wfs.apply(this,arguments);};}
  /* speech bubbles (47_bubbles): the boss marker knows the W5 bosses */
  if(typeof bzbSpeaker==="function"){var _bs=bzbSpeaker;bzbSpeaker=function(L){var b=game&&game.boss;if(L&&L.who==="boss"&&!L.at&&b&&b.w5b&&!b.dying){return{x:b.x,y:b.y,h:w5SprH(W5_BOSS[b.w5b].H)*0.92,lift:b.lift||0};}return _bs.apply(this,arguments);};}
})();
/* ---------- drawing ---------- */
function w5bDraw(z){
  var S=W5_BOSS[z.w5b],sc=layout.scale,t=game.time||0,a=z.dying&&z.w5b!=="emperador"?clamp(z.deathT/(typeof BANIM!=="undefined"&&BANIM.on?0.55:1.2),0,1):(z.w5fade!=null?z.w5fade:1),lift=z.lift||0,face=z.face||1;
  var bob=Math.sin(z.anim*1.2)*0.02,h=w5SprH(S.H);
  if(z.st&&/_w$/.test(z.st))h*=1+0.035*Math.sin(t*30);
  if((z.p2||z.ph>=2)&&!z.dying){var gp=toScreen(z.x,z.y);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(z.ph===3?0.34:0.22)+0.1*Math.sin(t*5);var g2=h*0.6;ctx.drawImage(glowSpr(W5_COL[z.w5b]),gp.x-g2,gp.y-h*0.78-lift*sc,g2*2,g2*1.6);ctx.restore();}
  if(z.w5inv){var ip=toScreen(z.x,z.y);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.45+0.3*Math.sin(t*20);var g3=h*0.7;ctx.drawImage(glowSpr("#ffd54f"),ip.x-g3,ip.y-h*0.85-lift*sc,g3*2,g3*1.8);ctx.restore();}
  var sh=toScreen(z.x,z.y),k=1/(1+lift/45);if(typeof softShadowSpr==="function"){var rw=(z.r*1.25+6)*sc*k;ctx.globalAlpha=0.45*k*a;ctx.drawImage(softShadowSpr(),sh.x-rw,sh.y-rw*0.36,rw*2,rw*0.72);ctx.globalAlpha=1;}
  w5DrawSpr(S.spr,z.x,z.y,h,face,{alpha:a,lift:lift-(z.dying?(1-a)*10:0),sy:(1+bob)*(z.dying?1-0.2*(1-a):1),sx:1-bob*0.5,flash:z.hitFlash>0||z.stun>0&&Math.sin(t*20)>0?1:0,rot:z.st==="charge"||z.st==="bite"?Math.sin(t*30)*0.04:z.dying?(1-a)*0.3*face:0,dark:z.st==="cine"&&W5B.cine&&W5B.cine.t<1.6?0.5*(1-W5B.cine.t/1.6):0});
}
function w5PortalDraw(x,y,col,lit,lock,t,R0,done){
  if(!onScreen(x,y,90))return;var s=toScreen(x,y),sc=layout.scale,R=(R0||18)*sc,ys=CFG.YSCALE,pu=0.5+0.5*Math.sin(t*5);
  ctx.save();
  if(lit){ctx.globalCompositeOperation="lighter";var bh=SH*0.5,bg=ctx.createLinearGradient(0,s.y-bh,0,s.y);bg.addColorStop(0,"rgba(255,255,255,0)");bg.addColorStop(1,col);ctx.globalAlpha=0.2+0.12*pu;ctx.fillStyle=bg;ctx.fillRect(s.x-R*0.7,s.y-bh,R*1.4,bh);
    ctx.globalAlpha=0.4+0.25*pu;var gs=R*2.6;ctx.drawImage(glowSpr(col),s.x-gs,s.y-gs*0.6,gs*2,gs*1.2);ctx.globalCompositeOperation="source-over";}
  ctx.globalAlpha=lit?1:0.7;
  ctx.fillStyle="rgba(10,30,10,0.45)";ctx.beginPath();ctx.ellipse(s.x,s.y,R*1.25,R*1.25*ys,0,0,7);ctx.fill();
  /* stone ring with carved notches */
  ctx.strokeStyle="#6d5d4b";ctx.lineWidth=5*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,R*1.1,R*1.1*ys,0,0,7);ctx.stroke();
  ctx.strokeStyle=lit?col:"rgba(160,150,130,0.8)";ctx.lineWidth=2*sc;ctx.stroke();
  for(var i=0;i<8;i++){var a=i/8*6.283+t*(lit?0.6:0);ctx.fillStyle=lit?"#fff":"#a1887f";ctx.beginPath();ctx.arc(s.x+Math.cos(a)*R*1.1,s.y+Math.sin(a)*R*1.1*ys,1.6*sc,0,7);ctx.fill();}
  /* swirl */
  ctx.save();ctx.beginPath();ctx.ellipse(s.x,s.y,R*0.95,R*0.95*ys,0,0,7);ctx.clip();ctx.fillStyle=lit?"#0c2410":"#2a2a20";ctx.fill();
  ctx.translate(s.x,s.y);ctx.scale(1,ys);ctx.globalCompositeOperation="lighter";ctx.globalAlpha=lit?0.95:0.25;
  for(var b=0;b<3;b++){ctx.rotate(2.094);ctx.strokeStyle=b===1?"#ffffff":col;ctx.lineWidth=(b===1?1.6:2.8)*sc;ctx.beginPath();for(var j=0;j<14;j++){var u=j/13,rr=R*0.95*u,an=u*4.4+t*(lit?5:1);if(j)ctx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr);else ctx.moveTo(0,0);}ctx.stroke();}
  if(lit){ctx.globalAlpha=0.6+0.4*pu;ctx.drawImage(glowSpr("#ffffff"),-R*0.5,-R*0.5,R,R);}
  ctx.restore();ctx.restore();
  if(lock&&!done)mText("🔒",s.x,s.y-R*0.6-10*sc,Math.max(10,11*sc),"#fff","center","700",0);
  else if(done&&!lit)mText("✔",s.x,s.y-R*0.6-10*sc,Math.max(10,12*sc),"#c6ff00","center","900",3);
  if(lit&&A5N.sp.length<70&&Math.random()<0.5)A5N.sp.push({x:x+rand(-16,16),y:y-rand(0,24),vx:rand(-12,12),vy:rand(-50,-14),t:0,m:rand(0.5,1.0),c:Math.random()<0.4?"#ffffff":col,leaf:Math.random()<0.3});
}
function a5DrawGround(){
  var t=game.time||0,k;
  if(A5N.in){var D=W5A_DATA[A5N.in];var lit=A5N.exitOpen||(A5N.trans&&A5N.trans.swapped&&A5N.trans.kind==="in");w5PortalDraw(D.pipe.x,D.pipe.y,W5_COL[A5N.in],lit,!lit,t,18,0);}
  else if(MAP_DATA===W5_DATA){for(k in W5_DATA.totems){var P=a5Totem(k),lt=k===A5N.wait||(A5N.trans&&A5N.trans.key===k);w5PortalDraw(P.x,P.y,W5_COL[k],lt,!lt,t,16,A5N.beat[k]);
      /* totem eyes glow in their colour when awake */
      if(lt&&onScreen(P.tx,P.ty,80)){var s=toScreen(P.tx,P.ty),sc=layout.scale;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.55+0.35*Math.sin(t*6);var g=26*sc;ctx.drawImage(glowSpr(W5_COL[k]),s.x-g,s.y-34*sc-g*0.6,g*2,g*1.2);ctx.restore();}}}
}
function a5Sparks(dt){var sc=layout.scale,i,o,s;if(!A5N.sp.length)return;ctx.save();
  for(i=A5N.sp.length-1;i>=0;i--){o=A5N.sp[i];o.t+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.t>=o.m){A5N.sp.splice(i,1);continue;}s=toScreen(o.x,o.y);var a=1-o.t/o.m;
    if(o.leaf){ctx.globalCompositeOperation="source-over";ctx.globalAlpha=a;ctx.save();ctx.translate(s.x,s.y);ctx.rotate(o.t*6+i);ctx.drawImage(w5LeafSpr(i%4),-5*sc,-3*sc,10*sc,6*sc);ctx.restore();}
    else{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a;ctx.fillStyle=o.c;ctx.beginPath();ctx.arc(s.x,s.y,(1.2+1.6*a)*sc,0,7);ctx.fill();}}
  ctx.restore();}
function a5DrawTrans(){
  var T=A5N.trans;if(!T)return;var col=W5_COL[T.key];
  var f=T.swapped?1-clamp((T.t-T.t0)/0.45,0,1):clamp((T.t-0.7)/0.25,0,1);
  if(f>0){ctx.save();ctx.globalAlpha=f*0.85;ctx.fillStyle="#1b5e20";ctx.fillRect(0,0,SW,SH);ctx.globalAlpha=f*0.5;ctx.fillStyle=col;ctx.fillRect(0,0,SW,SH);
    for(var i=0;i<18;i++){var a=i*0.35+T.t*3,rr=Math.max(SW,SH)*(0.2+0.04*i)*(1-f*0.3);ctx.save();ctx.translate(SW/2+Math.cos(a)*rr,SH/2+Math.sin(a)*rr*0.6);ctx.rotate(a*2);ctx.globalAlpha=f;ctx.drawImage(w5LeafSpr(i%4),-30,-17,60,34);ctx.restore();}
    ctx.globalCompositeOperation="lighter";ctx.globalAlpha=f*0.6;var R=Math.max(SW,SH)*0.8;ctx.drawImage(glowSpr("#ffffff"),SW/2-R,SH/2-R,R*2,R*2);ctx.restore();}
  if(T.kind==="in"&&T.swapped){var a2=clamp(1-(T.t-T.t0-0.3)/0.9,0,1);if(typeof cabTitleCard==="function")cabTitleCard(W5_T[T.key][0],W5_T[T.key][1],Math.min(1,a2*1.6));}
}
function a5DrawHUD(){
  var tgt=null,lab="";if(!A5N.in&&A5N.wait&&MAP_DATA===W5_DATA){tgt=a5Totem(A5N.wait);lab="¡ENTRA!";}else if(A5N.in&&A5N.exitOpen){tgt=W5A_DATA[A5N.in].pipe;lab="SALIDA";}
  if(!tgt)return;var t=game.time||0,p=game.player,L=layout.safe;
  if(onScreen(tgt.x,tgt.y,-30)){var q=toScreen(tgt.x,tgt.y);mText("▼",q.x,q.y-40*layout.scale+Math.sin(t*6)*4,16,"#fff59d","center","900",3);mText(lab,q.x,q.y-56*layout.scale+Math.sin(t*6)*4,12,"#ffffff","center","900",3);return;}
  var a=Math.atan2((tgt.y-p.y)*CFG.YSCALE,tgt.x-p.x),cx=SW/2,cy=SH/2,R=Math.min(SW,SH)*0.42,x=clamp(cx+Math.cos(a)*R*1.4,L.l+34,SW-L.r-34),y=clamp(cy+Math.sin(a)*R,L.t+44,SH-L.b-44);
  var col=W5_COL[A5N.in||A5N.wait];ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=0.8+0.2*Math.sin(t*6);ctx.fillStyle=col;ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-7,-10);ctx.lineTo(-2,0);ctx.lineTo(-7,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  mText("🗿",x-Math.cos(a)*20,y-Math.sin(a)*20,13,"#fff","center","700",0);
}
function w5CocoonDraw(G){
  if(!onScreen(G.x,G.y,90))return;var s=toScreen(G.x,G.y),sc=layout.scale,t=game.time||0,H=w5SprH(1.25),W=H*0.42,top=s.y-H-20*sc;
  /* liana ropes from above */
  ctx.save();ctx.strokeStyle="#33691e";ctx.lineWidth=3*sc;for(var i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(s.x+i*10*sc,top-SH*0.4);ctx.quadraticCurveTo(s.x+i*14*sc+Math.sin(t*1.5+i)*6*sc,top-SH*0.2,s.x+i*4*sc,top+6*sc);ctx.stroke();}
  if(typeof softShadowSpr==="function"){ctx.globalAlpha=0.35;ctx.drawImage(softShadowSpr(),s.x-W*0.7,s.y-W*0.2,W*1.4,W*0.4);ctx.globalAlpha=1;}
  var drop=G.drop||0;
  if(!G.open){ctx.save();ctx.translate(s.x,top);ctx.rotate(G.sw||0);
    var im=typeof PF!=="undefined"&&PF.spr&&PF.spr.pf_f,M=typeof PF_META!=="undefined"&&PF_META.pf_f;
    if(im&&M){var hh=H*0.95,ww=hh*M.w/M.h;ctx.save();ctx.beginPath();ctx.ellipse(0,H*0.5,W*0.55,H*0.52,0,0,7);ctx.clip();ctx.drawImage(im,-ww*M.fx,H*0.04,ww,hh);ctx.restore();}
    var gr=ctx.createLinearGradient(-W/2,0,W/2,0);gr.addColorStop(0,"#1b5e20");gr.addColorStop(0.45,"#7cb342");gr.addColorStop(1,"#1b5e20");
    ctx.strokeStyle=gr;ctx.lineWidth=5*sc;for(var k=0;k<7;k++){var y=H*(0.22+k*0.11);ctx.beginPath();ctx.ellipse(0,y,W*0.55*Math.sin(Math.PI*(0.15+k*0.11)),5*sc,0.15*(k%2?1:-1),0,7);ctx.stroke();}
    ctx.fillStyle="#2e7d32";ctx.beginPath();ctx.ellipse(0,H*0.06,W*0.3,6*sc,0,0,7);ctx.fill();
    for(var l=0;l<5;l++){ctx.drawImage(w5LeafSpr(l),(l-2)*W*0.22-6*sc,H*(0.2+0.15*l)-3*sc,12*sc,7*sc);}
    ctx.restore();}
  ctx.restore();
  if(G.open&&!G.gone){/* PF drops down and lands */var ly=(1-drop)*H*0.7;if(typeof pfDrawNPC==="function")pfDrawNPC(G.x,G.y,ly/sc,1,drop<1?"hurt":"idle",1);}
}
function w5bDrawGround(){
  var t=game.time||0,sc=layout.scale,ys=CFG.YSCALE,i,o,s,C=W5B.cine;
  var A=A5N.arena;
  if(A&&A.P&&!A.drop){var al=clamp(A.t/0.6,0,1),P=A.P;
    ctx.save();ctx.globalAlpha=0.45*al;ctx.strokeStyle="rgba(198,255,0,0.8)";ctx.lineWidth=2.5*sc;ctx.setLineDash([10*sc,7*sc]);ctx.lineDashOffset=-t*20;ctx.beginPath();
    for(i=0;i<P.length;i++){s=toScreen(P[i][0],P[i][1]);if(i)ctx.lineTo(s.x,s.y);else ctx.moveTo(s.x,s.y);}ctx.closePath();ctx.stroke();ctx.setLineDash([]);ctx.restore();}
  var P2=W5B.paws,pa=C&&C.k==="int"?C.paw:0;
  if(P2&&pa>0){var nshow=Math.ceil(pa*P2.length);for(i=0;i<nshow;i++){o=P2[i];s=toScreen(o.x,o.y);var g=(0.6+0.4*Math.sin(t*4+i))*(i===nshow-1?(pa*P2.length-i):1);ctx.save();ctx.globalAlpha=clamp(g,0,1);ctx.globalCompositeOperation="lighter";var gs=9*sc;ctx.drawImage(glowSpr("#ffe082"),s.x-gs,s.y-gs*0.6,gs*2,gs*1.2);ctx.globalCompositeOperation="source-over";ctx.font=Math.round(10*sc)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("🐾",s.x,s.y);ctx.restore();}}
  var c=W5B.clue;if(c&&onScreen(c.x,c.y,60)){s=toScreen(c.x,c.y);var b=Math.sin(t*3)*3*sc;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.55+0.25*Math.sin(t*5);var gr=22*sc;ctx.drawImage(glowSpr("#ffe082"),s.x-gr,s.y-gr*1.4+b,gr*2,gr*2);ctx.restore();
    ctx.save();ctx.strokeStyle="rgba(255,224,130,0.8)";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,16*sc*(1+0.15*Math.sin(t*4)),16*sc*ys,0,0,7);ctx.stroke();ctx.font=Math.round(16*sc)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("🐾",s.x,s.y-12*sc+b);ctx.restore();}
  /* Portal del Sol behind the Emperador's throne */
  var PO=W5B.portal;if(PO&&A5N.in==="emperador"){var pa2=C&&C.k==="end"?C.portal:C&&C.k==="emp"?clamp(C.t/1.2,0,1):0.85;if(pa2>0.01)w5SunPortal(PO,pa2,t,C);}
  var G=W5B.cocoon;if(G&&!G.gone&&A5N.in==="reina")w5CocoonDraw(G);
  var N=W5B.pfn;if(N&&N.a>0&&typeof pfDrawNPC==="function"){pfDrawNPC(N.x,N.y,0,game.player&&game.player.x<N.x?-1:1,N.mv?"walk":"idle",N.a);}
}
function w5SunPortal(PO,a,t,C){
  var s=toScreen(PO.x,PO.y),sc=layout.scale,R=46*sc*a,cy=s.y-40*sc;
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5*a;ctx.drawImage(glowSpr("#ffd54f"),s.x-R*1.8,cy-R*1.5,R*3.6,R*3);ctx.restore();
  ctx.save();ctx.translate(s.x,cy);
  ctx.save();ctx.beginPath();ctx.ellipse(0,0,R,R*1.05,0,0,7);ctx.clip();var gr=ctx.createRadialGradient(0,0,2,0,0,R);gr.addColorStop(0,"#fffde7");gr.addColorStop(0.5,"#ffb300");gr.addColorStop(1,"#e65100");ctx.fillStyle=gr;ctx.fillRect(-R,-R*1.1,R*2,R*2.2);
  ctx.globalAlpha=0.6;ctx.strokeStyle="#fff8e1";ctx.lineWidth=2*sc;for(var i=0;i<3;i++){ctx.beginPath();for(var j=0;j<16;j++){var u=j/15,an=u*5+t*3+i*2.09,rr=R*u;if(j)ctx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*1.05);else ctx.moveTo(0,0);}ctx.stroke();}
  /* Yoshi seen through the portal (far away, barking) */
  var ya=C&&C.k==="end"?clamp((C.t-1.8)/0.6,0,1)*clamp(1-(C.t-8.2)/1.2,0,1):C&&C.k==="emp"?clamp((C.t-1.2)/0.6,0,1):0;
  var im=typeof W3!=="undefined"&&W3.spr&&W3.spr.yoshi_cute_f,M=typeof W3_META!=="undefined"&&W3_META.yoshi_cute_f;
  if(ya>0&&im&&M){var H=R*0.95,W=H*M.w/M.h,bob=Math.abs(Math.sin(t*6))*3*sc;ctx.globalAlpha=ya*0.92;ctx.drawImage(im,-W*M.fx,R*0.55-H-bob,W,H);}
  ctx.restore();
  ctx.globalAlpha=1;ctx.strokeStyle="#ffecb3";ctx.lineWidth=4*sc;ctx.beginPath();ctx.ellipse(0,0,R,R*1.05,0,0,7);ctx.stroke();
  for(var k=0;k<12;k++){var aa=k/12*6.283+t*0.5;ctx.strokeStyle="rgba(255,213,79,0.85)";ctx.lineWidth=3*sc;ctx.beginPath();ctx.moveTo(Math.cos(aa)*R*1.08,Math.sin(aa)*R*1.12);ctx.lineTo(Math.cos(aa)*R*(1.25+0.08*Math.sin(t*4+k)),Math.sin(aa)*R*(1.3+0.08*Math.sin(t*4+k)));ctx.stroke();}
  ctx.restore();
}
function w5bDrawOver(){
  var sc=layout.scale,ys=CFG.YSCALE,t=game.time||0,i,o,s;
  for(i=0;i<W5B.fx.length;i++){o=W5B.fx[i];s=toScreen(o.x,o.y);
    if(o.k==="line"){var u=clamp(o.t/o.max,0,1),ex=s.x+Math.cos(o.a)*o.len*sc,ey=s.y+Math.sin(o.a)*o.len*sc*ys;ctx.save();ctx.globalAlpha=0.25+0.45*u;ctx.strokeStyle=o.col;ctx.lineWidth=o.w*2*sc*(0.4+0.6*u);ctx.lineCap="round";ctx.setLineDash([8*sc,6*sc]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.setLineDash([]);ctx.restore();}
    else if(o.k==="beam"){var ub=o.t/o.max,ex2=s.x+Math.cos(o.a)*o.len*sc,ey2=s.y+Math.sin(o.a)*o.len*sc*ys,lift=22*sc;ctx.save();ctx.lineCap="round";
      if(o.kind==="vine"){ctx.globalAlpha=1-ub*0.7;ctx.strokeStyle="#33691e";ctx.lineWidth=o.w*0.9*sc;ctx.beginPath();ctx.moveTo(s.x,s.y-lift);for(var q=1;q<=12;q++){var uq=q/12,wx=s.x+(ex2-s.x)*uq,wy=s.y-lift+(ey2-lift*0.3-(s.y-lift))*uq,ph=Math.sin(uq*9+t*20)*6*sc*(1-uq*0.5);ctx.lineTo(wx-Math.sin(o.a)*ph,wy+Math.cos(o.a)*ph);}ctx.stroke();ctx.strokeStyle="#9ccc65";ctx.lineWidth=o.w*0.35*sc;ctx.stroke();
        for(var lf=0;lf<4;lf++){var ul=(lf+0.5)/4;ctx.drawImage(w5LeafSpr(lf),s.x+(ex2-s.x)*ul-5*sc,s.y-lift+(ey2-s.y+lift*0.7)*ul-3*sc,10*sc,6*sc);}}
      else{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1-ub;ctx.strokeStyle="rgba(255,213,79,0.6)";ctx.lineWidth=o.w*2.6*sc;ctx.beginPath();ctx.moveTo(s.x,s.y-lift);ctx.lineTo(ex2,ey2-lift*0.4);ctx.stroke();ctx.strokeStyle="#fffde7";ctx.lineWidth=o.w*0.9*sc;ctx.stroke();}
      ctx.restore();}
    else if(o.k==="cone"){var uc=o.t/o.max;ctx.save();ctx.globalAlpha=0.5*(1-uc);ctx.fillStyle=o.col;ctx.beginPath();ctx.moveTo(s.x,s.y-16*sc);for(var k=0;k<=8;k++){var aa=o.a-o.w+k/8*o.w*2,rr=o.len*sc*(0.4+0.6*uc);ctx.lineTo(s.x+Math.cos(aa)*rr,s.y-16*sc+Math.sin(aa)*rr*ys);}ctx.closePath();ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,0.8)";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y-16*sc,o.len*sc*(0.4+0.6*uc),o.len*sc*(0.4+0.6*uc)*ys,0,o.a-o.w,o.a+o.w);ctx.stroke();ctx.restore();}
  }
}
function w5DrawHUD(){
  var c=W5B.clue,t=game.time||0,s=layout.safe;
  var n=game.w5clues|0;mText("🐾 "+n+"/3",s.l+16,SH-s.b-56,12,"#ffe082","left","900",3);
  if(c&&!onScreen(c.x,c.y,-20)){var p=game.player,a=Math.atan2((c.y-p.y)*CFG.YSCALE,c.x-p.x),cx=SW/2,cy=SH/2,R=Math.min(SW,SH)*0.42,x=cx+Math.cos(a)*R*1.4,y=cy+Math.sin(a)*R;x=clamp(x,s.l+30,SW-s.r-30);y=clamp(y,s.t+40,SH-s.b-40);
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=0.7+0.3*Math.sin(t*6);ctx.fillStyle="#ffe082";ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-6,-9);ctx.lineTo(-2,0);ctx.lineTo(-6,9);ctx.closePath();ctx.fill();ctx.restore();
    mText("🐾",x-Math.cos(a)*18,y-Math.sin(a)*18,13,"#fff","center","700",0);}
}
function w5DrawCine(){
  var C=W5B.cine;if(!C)return;var t=C.t,sc=layout.scale,p=game.player;
  var end=C.k==="int"?12.4:C.k==="emp"?7.4:C.k==="end"?12.6:3.4;
  var a=clamp(t/0.5,0,1)*(t>end-0.4?clamp((end-t)/0.4,0,1):1),hb=hellLetterbox(a),bsc=Math.min(1.5,Math.max(0.9,sc*0.9));
  /* rainbow portal in the treetops + the hero tumbling out of it (intro) */
  if(C.k==="int"&&C.rp>0){var S0=W5_DATA.start,rs=toScreen(S0.x,S0.y),R=44*sc*C.rp,ry=rs.y-SH*0.62;ctx.save();var cols=["#ff5252","#ffab40","#ffee58","#69f0ae","#40c4ff","#7c4dff"];for(var k=0;k<cols.length;k++){ctx.globalAlpha=0.8*C.rp;ctx.strokeStyle=cols[k];ctx.lineWidth=4*sc;ctx.beginPath();ctx.ellipse(rs.x,ry,R*(1-k*0.1),R*0.5*(1-k*0.1),Math.sin(t)*0.1,0,7);ctx.stroke();}
    ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5*C.rp;ctx.drawImage(glowSpr("#e1f5fe"),rs.x-R,ry-R*0.6,R*2,R*1.2);ctx.restore();}
  if(C.k==="int"&&C.fall>0){var ps=toScreen(p.x,p.y),fl=C.fall*SH*0.62;ctx.save();ctx.globalAlpha=0.5;ctx.globalCompositeOperation="lighter";ctx.drawImage(glowSpr("#ffffff"),ps.x-30*sc,ps.y-fl-60*sc,60*sc,80*sc);ctx.restore();
    try{tryDrawArt(p.x,p.y,p.look,-1.57,t,{noShadow:1,lift:fl/sc,scale:p.scale||1,pose:"hurt"});}catch(e){}
    if(Math.random()<0.4)A5N.sp.push({x:p.x+rand(-14,14),y:p.y-fl/sc-rand(0,20),vx:rand(-20,20),vy:rand(-10,30),t:0,m:0.8,c:"#c5e1a5",leaf:1});}
  /* the Emperador's silhouette above the plaza (intro) */
  if(C.k==="int"&&C.sa>0){var S1=W5_DATA.start,sx=S1.x,sy=S1.y-80;w5DrawSpr("w5_emperador_f",sx,sy,w5SprH(2.2),-1,{alpha:C.sa*0.85,lift:20+Math.sin(t*2)*3,dark:0.6});var ss=toScreen(sx,sy);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.3*C.sa;var gs=w5SprH(1.6);ctx.drawImage(glowSpr("#ffd54f"),ss.x-gs,ss.y-gs*1.9,gs*2,gs*2);ctx.restore();}
  if(C.bub){var x,y,col,fy=null;
    if(C.who===0){var hs=toScreen(p.x,p.y);x=hs.x;y=hs.y-w5SprH(1.05)-6*sc-(C.k==="int"&&C.fall>0?C.fall*SH*0.62:0);col="#2e7d32";}
    else if(C.who===1){var PO=W5B.portal,yp=PO?toScreen(PO.x,PO.y):toScreen(W5_DATA.start.x+100,W5_DATA.start.y-80);x=yp.x;y=yp.y-(PO?90:40)*sc;col="#5d4037";}
    else if(C.who===2){var z=game.boss,zs=z?toScreen(z.x,z.y):toScreen(W5_DATA.start.x,W5_DATA.start.y-80);fy=zs.y-(z?(z.lift||0):20)*sc;x=zs.x;y=zs.y-(z&&z.w5b?w5SprH(W5_BOSS[z.w5b].H):w5SprH(2.2))*0.9-(z?(z.lift||0):20)*sc;col="#f9a825";}
    else{var N=W5B.pfn,np=N?toScreen(N.x,N.y):toScreen(p.x+30,p.y);x=np.x;y=np.y-w5SprH(1.15)-6*sc;col="#558b2f";}
    var pop=C.bubT<0.15?0.6+0.4*(C.bubT/0.15):1;cabBubble(x,y,C.bub,bsc*0.95,pop,col,{top:hb+6,bot:SH-hb-6,fy:fy});}
  if(C.flash>0){ctx.fillStyle="rgba(255,255,240,"+clamp(C.flash,0,1)+")";ctx.fillRect(0,0,SW,SH);}
  if(C.k==="int"){
    if(t<2.9){var ta=clamp(t/0.4,0,1)*clamp((2.9-t)/0.4,0,1);ctx.save();ctx.fillStyle="rgba(6,30,10,"+(0.55*ta)+")";ctx.fillRect(0,hb,SW,SH-hb*2);ctx.restore();
      w3NameCard("CAPÍTULO 2 · NIVEL 2","LA JUNGLA TROPICAL",ta,SH*0.4,["#ffffff","#ccff90","#64dd17"]);
      ctx.save();ctx.globalAlpha=ta*clamp((t-0.6)/0.5,0,1);ctx.font="italic 600 "+Math.round(Math.min(15,SH*0.04))+"px system-ui";ctx.textAlign="center";ctx.fillStyle="#f1f8e9";ctx.strokeStyle="rgba(0,0,0,0.8)";ctx.lineWidth=4;
      var l1="Las huellas de Yoshi subían por el portal arcoíris… y el portal te escupió en mitad de la selva.";ctx.strokeText(l1,SW/2,SH*0.62);ctx.fillText(l1,SW/2,SH*0.62);ctx.restore();}
    if(t>9.8){var tb=clamp((t-9.8)/0.4,0,1)*(t>12?clamp((12.4-t)/0.4,0,1):1);ctx.save();ctx.fillStyle="rgba(6,30,10,"+(0.4*tb)+")";ctx.fillRect(0,hb,SW,SH-hb*2);ctx.restore();
      w3NameCard("OBJETIVO: ENCUENTRA A YOSHI","SIGUE SUS HUELLAS HASTA LA PIRÁMIDE DEL SOL",tb,SH*0.36,["#ffffff","#ffe082","#ffb300"]);}
  }
  if(C.k==="emp"&&t>5.8){w3NameCard("EMPERADOR JAGUAR","SEÑOR DE LA PIRÁMIDE DEL SOL",clamp((t-5.8)/0.3,0,1)*(t>7?clamp((7.4-t)/0.4,0,1):1),hb,["#ffffff","#ffe082","#ff8f00"]);}
  var canSkip=(C.k==="int"&&C.skip&&t>0.4&&t<9.8)||(C.k==="emp"&&C.skip&&t>0.4&&t<6.6)||(C.k==="pf"&&t>0.4&&t<3.4)||(C.k==="end"&&C.skip&&t>0.4&&t<12);
  if(canSkip){ctx.save();ctx.globalAlpha=0.6;ctx.font="12px system-ui";ctx.fillStyle="#fff";ctx.textAlign="right";ctx.fillText("Toca para saltar",SW-layout.safe.r-14,SH-8);ctx.restore();}
}
function w5DrawStory(){
  var S=W5B.story;if(!S)return;var t=S.t,i,sc=Math.min(SW/844,SH/390);
  var a=clamp(t/0.6,0,1);
  var bg=ctx.createLinearGradient(0,0,0,SH);bg.addColorStop(0,"rgba(6,34,14,"+(0.6+0.36*a)+")");bg.addColorStop(1,"rgba(2,10,4,"+(0.6+0.36*a)+")");ctx.fillStyle=bg;ctx.fillRect(0,0,SW,SH);
  for(i=0;i<12;i++){var lx=((i*157+t*(18+i*3))%(SW+60))-30,ly=((i*89+t*(26+i*5))%(SH+40))-20;ctx.save();ctx.globalAlpha=a*0.35;ctx.translate(lx,ly);ctx.rotate(t*(1+i%3)+i);ctx.drawImage(w5LeafSpr(i%4),-12*sc,-7*sc,24*sc,14*sc);ctx.restore();}
  var spr=w5MoteSpr();ctx.save();ctx.globalCompositeOperation="lighter";for(i=0;i<30;i++){var sx=((i*97.3)%SW+Math.sin(t*0.7+i)*14),sy=SH-((t*(20+i%5*8)+i*53)%(SH+40))+20,r=(2+i%3)*sc;ctx.globalAlpha=a*(0.35+0.4*Math.abs(Math.sin(t*2+i)));ctx.drawImage(spr,sx-r*2,sy-r*2,r*4,r*4);}ctx.restore();
  ctx.globalAlpha=1;
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
  var t1=clamp((t-0.3)/0.5,0,1);if(t1>0){var fs1=Math.round(Math.min(30,SW*0.04));ctx.globalAlpha=t1;ctx.font="900 "+fs1+"px system-ui";ctx.strokeStyle="#06200a";ctx.lineWidth=6;ctx.strokeText("¡JUNGLA TROPICAL COMPLETADA!",SW/2,SH*0.2);
    var g1=ctx.createLinearGradient(0,SH*0.2-fs1/2,0,SH*0.2+fs1/2);g1.addColorStop(0,"#ffffff");g1.addColorStop(1,"#aeea00");ctx.fillStyle=g1;ctx.fillText("¡JUNGLA TROPICAL COMPLETADA!",SW/2,SH*0.2);}
  var word="¡RUMBO AL MUNDO 6!",t2=t-1.6;
  if(t2>0){var n=Math.min(word.length,Math.floor(t2/0.11)+1),shown=word.slice(0,n),fs2=Math.round(Math.min(92,SH*0.24,SW*0.12)),pu=t2<0.4?1.15-0.15*(t2/0.4):1+0.015*Math.sin(t*2.5);
    ctx.save();ctx.translate(SW/2,SH*0.48);ctx.scale(pu,pu);ctx.font="italic 900 "+fs2+"px Georgia,serif";var _fw=ctx.measureText(word).width;if(_fw>SW*0.88){fs2=Math.floor(fs2*SW*0.88/_fw);ctx.font="italic 900 "+fs2+"px Georgia,serif";}
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.4;ctx.drawImage(glowSpr("#c6ff00"),-fs2*3.2,-fs2*1.1,fs2*6.4,fs2*2.2);ctx.restore();
    ctx.strokeStyle="rgba(2,20,6,0.95)";ctx.lineWidth=12;var full=ctx.measureText(word).width,x0=-full/2;ctx.textAlign="left";
    ctx.strokeText(shown,x0,0);var g2=ctx.createLinearGradient(0,-fs2*0.6,0,fs2*0.4);g2.addColorStop(0,"#ffffff");g2.addColorStop(0.5,"#c6ff00");g2.addColorStop(1,"#ffb300");ctx.fillStyle=g2;ctx.fillText(shown,x0,0);
    ctx.restore();}
  var t3=clamp((t-3.4)/0.6,0,1);if(t3>0){ctx.globalAlpha=t3;ctx.font="italic 600 "+Math.round(Math.min(16,SH*0.042))+"px system-ui";ctx.fillStyle="#f1f8e9";ctx.strokeStyle="rgba(0,0,0,0.85)";ctx.lineWidth=4;
    var l1="Yoshi cruzó el Portal del Sol justo antes de que se cerrara…",l2="pero ahora el Capitán PF y sus palomas te acompañan.";ctx.strokeText(l1,SW/2,SH*0.7);ctx.fillText(l1,SW/2,SH*0.7);ctx.strokeText(l2,SW/2,SH*0.7+22);ctx.fillText(l2,SW/2,SH*0.7+22);}
  if(t>4.6){ctx.globalAlpha=0.55+0.35*Math.sin(t*3);ctx.font="700 12px system-ui";ctx.fillStyle="#fff";ctx.fillText("Toca para continuar",SW/2,SH-layout.safe.b-16);}
  ctx.restore();
  if(t>3.4&&typeof pfDrawPortrait==="function"){var ca=clamp((t-3.4)/0.5,0,1);pfDrawPortrait(SW-layout.safe.r-70,SH-layout.safe.b-20,90*sc,ca);}
}
/* test hooks */
window.__w5c={state:function(){var b=game&&game.boss;return{st:game&&game.state,cine:W5B.cine&&W5B.cine.k,story:!!W5B.story,arena:A5N.arena?{k:A5N.arena.k,drop:A5N.arena.drop}:null,in:A5N.in,wait:A5N.wait,exit:A5N.exitOpen,beat:A5N.beat,img:Object.keys(A5N.img),boss:b&&b.w5b?{k:b.w5b,hp:Math.round(b.hp),max:b.maxHp,ph:b.ph,st:b.st,x:Math.round(b.x),y:Math.round(b.y),dying:!!b.dying}:null,fx:W5B.fx.length,clue:W5B.clue?{i:W5B.clue.i,x:W5B.clue.x,y:W5B.clue.y}:null,clues:game&&game.w5clues|0,reward:W5B.reward,seen:PROF.cine&&{int:PROF.cine.w5int|0,emp:PROF.cine.w5emp|0,end:PROF.cine.w5end|0},pf:typeof pfUnlocked==="function"&&pfUnlocked()};},
  skip:function(){var C=W5B.cine;if(!C)return;if(C.k==="int")w5IntEnd();else if(C.k==="emp")w5EmpEnd();else if(C.k==="end")w5EndEnd();else if(C.k==="pf"){C.t=3.4;}},
  storyEnd:function(){if(W5B.story){W5B.story.t=2;w5StoryEnd();}},setHp:function(f){var b=game.boss;if(b&&b.w5b)b.hp=b.maxHp*f;},
  clueHere:function(){var c=W5B.clue,p=game.player;if(c){p.x=c.x;p.y=c.y;}},boss:function(w){var g=game;g.zombies=[];g.spawnQueue=[];g.wave=w;g.state="countdown";g.countdown=0;beginCombat();},
  totem:function(k){return a5Totem(k);},warp:function(k){var key=k||A5N.wait;if(!key)return 0;var P=a5Totem(key);game.player.x=P.x;game.player.y=P.y;return 1;},exit:function(){if(!A5N.in)return 0;var D=W5A_DATA[A5N.in];game.player.x=D.pipe.x;game.player.y=D.pipe.y;return 1;},load:a5Load};
