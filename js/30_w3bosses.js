/* v23.0 — WORLD 3 BOSSES + STORY.
   Boss rounds are fought on the open hell map (rounds 3, 6, 8, 10):
     CANCERBERO (3)     — three-headed hellhound: fire-breath cones, lunges, three-head fireball fans, summons hounds
     LA CARCELERA (6)   — chain warden: chain hooks that drag you, erupting chain pillars that root, spinning chain sweep
     EL BEHEMOT (8)     — magma colossus: lava shock-waves, meteor rain, wall-stunning charges
     YOSHI INFERNAL (10)— Eric's dog, kidnapped by Korvath and possessed: 3 phases (lunges + fire barks; hellhound pups +
                          fire-trail dashes; enraged fireball novas + meteors)
   Story: a kidnap cinematic when a World 3 run starts, an entry + transformation cinematic at round 10, and after the
   fight a purification cinematic, "¡TERCER MUNDO COMPLETADO!" and a "¡RUMBO AL MUNDO 4!" card before the end screen.
   Only runs when WORLD.cur===3. */
var W3B={fx:[],cine:null,story:null,reward:null,korv:null,doneTime:0};
var W3_BOSS={
  cerbero:{name:"CANCERBERO",tag:"Tres cabezas. Un solo hambre.",hp:1250,r:20,h:58,speed:68,dmg:13,mus:"colo",H:2.3,spr:"w3_cerbero_f",line:"¡GRRRAAAAH!",bab:"Grrraaah",pitch:55,quad:1},
  carcelera:{name:"LA CARCELERA",tag:"Nadie escapa de sus cadenas.",hp:1450,r:15,h:62,speed:60,dmg:12,mus:"home",H:2.35,spr:"w3_carcelera_f",line:"Tus cadenas te esperan…",bab:"Tus cadenas te esperan",pitch:115},
  behemot:{name:"EL BEHEMOT",tag:"La montaña de magma despierta.",hp:2450,r:26,h:72,speed:40,dmg:15,mus:"gorgon",H:2.8,spr:"w3_behemot_f",line:"¡HRRROOOOM!",bab:"Hrrroooom",pitch:48},
  yoshi:{name:"YOSHI INFERNAL",tag:"El mejor amigo… poseído.",hp:3300,r:16,h:56,speed:82,dmg:14,mus:"final",H:2.3,spr:"yoshi_demon_f",quad:1}
};
var W3_BKEYS={2:"cerbero",5:"carcelera",7:"behemot",9:"yoshi"};
var W3_ISLE_C=[[552,318],[552,535],[250,178],[852,178],[300,420],[905,425]];
function w3BossSpot(p,rad){
  var best=null,bv=-1e9,i,c,d,v;
  for(i=0;i<W3_ISLE_C.length;i++){c=W3_ISLE_C[i];d=dist(c[0],c[1],p.x,p.y);if(sampleSDF(c[0],c[1])<(rad||12))continue;v=-Math.abs(d-210)+(d<110?-400:0);if(v>bv){bv=v;best={x:c[0],y:c[1]};}}
  return best||pickBossSpawn(p);
}
function w3SprH(m){return 31*layout.scale*(CFG.CHAR||1)*m;}
function w3DrawSpr(key,x,y,h,face,o){
  var im=W3.spr[key],M=W3_META[key];if(!im||!M)return;o=o||{};var s=toScreen(x,y),w=h*M.w/M.h,sc=layout.scale;
  ctx.save();ctx.translate(s.x+(o.dx||0),s.y-(o.lift||0)*sc+(o.dy||0));if(o.rot)ctx.rotate(o.rot);if(face<0)ctx.scale(-1,1);ctx.scale(o.sx||1,o.sy||1);
  ctx.globalAlpha=o.alpha==null?1:o.alpha;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);
  if(o.flash){ctx.globalCompositeOperation="lighter";ctx.globalAlpha*=o.flash===2?0.85:0.5;ctx.drawImage(im,-w*M.fx,-h*M.fy,w,h);}
  ctx.restore();
}
function w3Shadow(x,y,rw,lift,a){var s=toScreen(x,y),sc=layout.scale,k=1/(1+(lift||0)/45);if(typeof softShadowSpr==="function"){ctx.globalAlpha=0.45*k*(a==null?1:a);ctx.drawImage(softShadowSpr(),s.x-rw*sc*k,s.y-rw*0.36*sc*k,rw*2*sc*k,rw*0.72*sc*k);ctx.globalAlpha=1;}}
/* ---------- spawning + round flow ---------- */
function w3bSpawn(key,x,y){
  var S=W3_BOSS[key],wd=typeof waveDifficulty==="function"?waveDifficulty(game.wave):null,bs=wd?wd.bossHp:1.2;
  var z=spawnZombie("boss",x,y,game.wave);
  z.isBoss=1;z.w3b=key;z.w3=null;z.look={kind:"w3b",type:"boss",w3b:key};z.spawnT=0;z.elite=0;
  z.hp=z.maxHp=Math.round(S.hp*bs);z.r=S.r;z.h=S.h;z.speed=S.speed*CFG.SPD;z.damage=Math.round(S.dmg*(wd&&wd.dmg?wd.dmg:1));
  z.bName=S.name;z.bTag=S.tag;z.score=3000;z.xp=450;
  z.st="idle";z.stT=0;z.cd=1.8;z.face=-1;z.touchCd=0;z.anim=0;z.lift=0;z.rings=[];z.throws=[];z.atkCd=99;z.sumCd=9;z.ph=1;z.dashN=0;
  return z;
}
(function(){
  var _bc=beginCombat;
  beginCombat=function(){
    if(w3On()&&w3Ready()&&W3_BKEYS[game.wave]){
      var key=W3_BKEYS[game.wave],p=game.player,S=W3_BOSS[key];
      if(key==="yoshi"){w3YoshiStart();return;}
      var s=w3BossSpot(p,S.r*0.6),z=w3bSpawn(key,s.x,s.y);if(typeof placeOnGround==="function")placeOnGround(z);
      W3B.fx=[];startBoss(z,S.line,S.bab,S.pitch);startMusic(S.mus);
      w3Sfx(key==="cerbero"?"w3_howl":key==="behemot"?"w3_quake":"w3_chain",0.9);
      return;
    }
    return _bc.apply(this,arguments);
  };
  var _umb=updateMiniBoss;updateMiniBoss=function(z,dt){if(z&&z.w3b)return w3bUpdate(z,dt);return _umb.apply(this,arguments);};
  var _ath=artTargetH;artTargetH=function(look,sc){if(look&&look.kind==="w3b"&&W3_BOSS[look.w3b])return 31*sc*(CFG.CHAR||1)*W3_BOSS[look.w3b].H;return _ath.apply(this,arguments);};
  var _hz=hurtZombie;hurtZombie=function(z,dmg){if(z&&z.w3b&&(z.w3inv||z.cute))return;return _hz.apply(this,arguments);};
  var _kz=killZombie;
  killZombie=function(z){
    var was=z&&!z.dying&&!z.dead&&z.w3b;
    var r=_kz.apply(this,arguments);
    if(was&&z.dying){
      try{var w=PROF.worlds.w3;w.bosses[z.w3b]=(w.bosses[z.w3b]|0)+1;profSave();}catch(e){}
      if(z.w3b==="yoshi"){w3YoshiDefeated(z);}
      else{z.deathT=1.2;shake(16);sfx("explode",0.9);w3Sfx("w3_roar",0.7);W3B.fx=[];
        for(var i=0;i<26;i++)addParticle(z.x+rand(-22,22),z.y-rand(0,50),i%3?"#ff6d00":"#ffd180",0.9,rand(-170,170),rand(-220,-20),rand(4,9),3);
        var j;for(j=0;j<game.zombies.length;j++){var o=game.zombies[j];if(o.w3bAdd&&!o.dead&&!o.dying)killZombie(o);}}
    }
    return r;
  };
  var _dz=drawZ;drawZ=function(z){if(z&&z.w3b&&W3.spr[W3_BOSS[z.w3b].spr]){w3bDraw(z);return;}return _dz.apply(this,arguments);};
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(WORLD.cur===3&&game&&game.player)w3bDrawGround();return r;};
  var _tsm=terrainSpeedMul;terrainSpeedMul=function(x,y){var m=_tsm.apply(this,arguments),p=game&&game.player;if(p&&WORLD.cur===3&&x===p.x&&y===p.y&&p.w3root>(game.time||0))m*=0.25;return m;};
})();
/* ---------- shared attack fx ---------- */
function w3bRing(x,y,vr,maxR,dmg,col,push){W3B.fx.push({k:"ring",x:x,y:y,r:10,vr:vr,maxR:maxR,dmg:dmg,col:col||"#ff6d00",t:0,push:push||0});}
function w3bTele(x,y,r,max,col){W3B.fx.push({k:"tele",x:x,y:y,r:r,t:0,max:max,col:col||"#ff1744"});}
function w3bMeteor(x,y,dmg,delay){W3B.fx.push({k:"met",x:x,y:y,r:24,t:0,max:delay||1.1,dmg:dmg});}
function w3bPillar(x,y,dmg,delay){W3B.fx.push({k:"pil",x:x,y:y,r:28,t:0,max:delay||0.85,dmg:dmg});}
function w3bBall(x,y,a,spd,dmg,big){game.projectiles.push({x:x,y:y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,life:2.4,r:big?9:7,dmg:dmg,col:"#ff6d00",w3f:1,big:big?1:0,lift:big?26:20});}
function w3bAdd(type,x,y){var s=w3SpotNear(x,y,10,70,14)||{x:x,y:y},z=spawnZombie(type,s.x,s.y,game.wave);z.w3bAdd=1;z.spawnT=0.4;if(typeof placeOnGround==="function")placeOnGround(z);game.zombies.push(z);return z;}
function w3bAlive(){var n=0,i,z;for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(z.w3bAdd&&!z.dead&&!z.dying)n++;}return n;}
function w3bFace(z,a){z.aimAng=a;var c=Math.cos(a);if(c>0.15)z.face=1;else if(c<-0.15)z.face=-1;}
function w3bMove(z,ax,ay,spd,dt){moveWithSlide(z,ax*spd*dt,ay*spd*dt);}
function w3bChase(z,spd,dt,dx,dy,d){var c=chaseDir(z,dx,dy,d);w3bMove(z,c.x,c.y,spd,dt);}
function w3bSafe(z){try{resolveCircle(z);}catch(e){}if(sampleSDF(z.x,z.y)<5){var s=w3SpotNear(z.x,z.y,0,90,12);if(s){z.x=s.x;z.y=s.y;}}}
function w3bTick(dt){
  var p=game.player,i,o,k,t=game.time||0;
  for(i=W3B.fx.length-1;i>=0;i--){o=W3B.fx[i];o.t+=dt;
    if(o.k==="ring"){var pr=o.r;o.r+=o.vr*dt;var dp=dist(p.x,p.y,o.x,o.y);
      if(!o.hit&&o.dmg>0&&dp>pr-p.r-6&&dp<o.r+p.r){o.hit=1;hurtPlayer(p,o.dmg);w3Burn(p,0.8);if(o.push&&dp>1){var pa=Math.atan2(p.y-o.y,p.x-o.x);moveWithSlide(p,Math.cos(pa)*20,Math.sin(pa)*20);}}
      if(o.r>=o.maxR)W3B.fx.splice(i,1);}
    else if(o.k==="tele"){if(o.t>=o.max)W3B.fx.splice(i,1);}
    else if(o.k==="met"){
      if(!o.done&&o.t>=o.max){o.done=1;o.t2=0;if(dist(p.x,p.y,o.x,o.y)<o.r+p.r*0.5){hurtPlayer(p,o.dmg);w3Burn(p,1);}
        if(sampleType(o.x,o.y)!==1)w3FirePool(o.x,o.y,20,2.6,4);if(o.snd)w3Sfx("w3_meteor",0.55);else sfx("explode",0.35);shake(3);
        for(k=0;k<8;k++)addParticle(o.x,o.y,k%2?"#ffab40":"#ff3d00",0.5,rand(-110,110),rand(-140,-20),rand(3,6),3);}
      if(o.done){o.t2+=dt;if(o.t2>0.3)W3B.fx.splice(i,1);}}
    else if(o.k==="pil"){
      if(!o.done&&o.t>=o.max){o.done=1;o.t2=0;if(dist(p.x,p.y,o.x,o.y)<o.r+p.r*0.5){hurtPlayer(p,o.dmg);p.w3root=t+0.7;floatText(p.x,p.y-26,"¡ENCADENADO!","#ff8a80");}
        w3Sfx("w3_chain",0.4);shake(2);for(k=0;k<6;k++)addParticle(o.x+rand(-10,10),o.y,k%2?"#9e9e9e":"#ff5252",0.5,rand(-40,40),rand(-160,-60),rand(2,4),3);}
      if(o.done){o.t2+=dt;if(o.t2>0.5)W3B.fx.splice(i,1);}}
    else if(o.k==="cone"){var b=o.z;if(!b||b.dead||b.dying){W3B.fx.splice(i,1);continue;}
      o.x=b.x;o.y=b.y-4;o.a=o.a+Math.atan2(Math.sin(Math.atan2(p.y-o.y,p.x-o.x)-o.a),Math.cos(Math.atan2(p.y-o.y,p.x-o.x)-o.a))*Math.min(1,dt*0.9);w3bFace(b,o.a);
      o.tick-=dt;var cd2=dist(p.x,p.y,o.x,o.y),ca=Math.atan2(p.y-o.y,p.x-o.x),df=Math.abs(Math.atan2(Math.sin(ca-o.a),Math.cos(ca-o.a)));
      if(o.tick<=0&&cd2<o.len+p.r&&df<o.w){o.tick=0.25;hurtPlayer(p,o.dmg);w3Burn(p,1);}
      if(Math.random()<0.8&&(game.particles||[]).length<170){var ra=o.a+rand(-o.w,o.w),rl=rand(10,o.len);addParticle(o.x+Math.cos(ra)*rl,o.y+Math.sin(ra)*rl,Math.random()<0.5?"#ff9100":"#ffd180",0.35,Math.cos(ra)*80,Math.sin(ra)*80-40,rand(4,7),3);}
      if(o.t>=o.max)W3B.fx.splice(i,1);}
    else if(o.k==="chain"){var cz=o.z;if(!cz||cz.dead||cz.dying){W3B.fx.splice(i,1);continue;}
      o.x0=cz.x+cz.face*10;o.y0=cz.y-26;
      if(o.ph==="out"){o.len+=620*dt;var tx=o.x0+Math.cos(o.a)*o.len,ty=o.y0+26+Math.sin(o.a)*o.len;
        if(dist(tx,ty,p.x,p.y)<p.r+12){o.ph="pull";o.pt=0.5;hurtPlayer(p,o.dmg);w3Sfx("w3_chain",0.7);shake(4);floatText(p.x,p.y-26,"¡ATRAPADO!","#ff8a80");}
        else if(o.len>250||circleHitSolid(tx,ty,4,"proj")){o.ph="back";}}
      else if(o.ph==="pull"){o.pt-=dt;var pa2=Math.atan2(cz.y-p.y,cz.x-p.x),pd=dist(p.x,p.y,cz.x,cz.y);if(pd>cz.r+p.r+8)moveWithSlide(p,Math.cos(pa2)*300*dt,Math.sin(pa2)*300*dt);o.len=Math.max(10,pd);o.a=Math.atan2(p.y-cz.y,p.x-cz.x);if(o.pt<=0)o.ph="back";}
      else{o.len-=900*dt;if(o.len<=0)W3B.fx.splice(i,1);}}
    else if(o.t>=(o.max||0.6))W3B.fx.splice(i,1);
  }
}
/* ---------- boss AI ---------- */
function w3bUpdate(z,dt){
  var p=game.player,dx=p.x-z.x,dy=p.y-z.y,d=Math.sqrt(dx*dx+dy*dy)||1;
  z.anim=(z.anim||0)+dt*6;z.touchCd-=dt;z.stT-=dt;
  if(z.stun>0){z.anim-=dt*5;return;}
  var p2=z.hp<z.maxHp*0.5;
  if(z.w3b!=="yoshi"&&p2&&!z.p2){z.p2=1;shake(8);w3Sfx("w3_roar",0.8);floatText(z.x,z.y-z.h,"¡FURIA!","#ff6d00");}
  if(z.w3b==="cerbero")w3AiCerbero(z,dt,p,dx,dy,d,p2);
  else if(z.w3b==="carcelera")w3AiCarcelera(z,dt,p,dx,dy,d,p2);
  else if(z.w3b==="behemot")w3AiBehemot(z,dt,p,dx,dy,d,p2);
  else w3AiYoshi(z,dt,p,dx,dy,d);
  if(z.st!=="jump"&&z.st!=="phase"&&z.touchCd<=0&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+2){hurtPlayer(p,Math.round(z.damage*0.8));z.touchCd=0.9;}
}
function w3AiCerbero(z,dt,p,dx,dy,d,p2){
  var sp=z.speed*(p2?1.18:1);z.sumCd-=dt;
  if(z.st==="idle"){
    w3bFace(z,Math.atan2(dy,dx));if(d>44)w3bChase(z,sp,dt,dx,dy,d);
    z._fs=(z._fs||0)+sp*dt;if(z._fs>30){z._fs=0;sfx("foot_heavy",0.35);}
    z.cd-=dt*(p2?1.3:1);
    if(z.cd<=0){var r=Math.random();
      if(p2&&z.sumCd<=0&&w3bAlive()<3){z.st="howl";z.stT=0.9;w3Sfx("w3_howl",0.9);}
      else if(d<140&&r<0.42){z.st="breath_w";z.stT=0.6;z.la=Math.atan2(dy,dx);w3Sfx("w3_roar",0.5);}
      else if(d>90&&r<0.72){z.st="lunge_w";z.stT=0.5;z.la=Math.atan2(dy,dx);}
      else{z.st="fan_w";z.stT=0.55;}
    }
  }else if(z.st==="breath_w"){z.la=Math.atan2(dy,dx)*0.3+z.la*0.7;w3bFace(z,z.la);if(z.stT<=0){W3B.fx.push({k:"cone",z:z,x:z.x,y:z.y,a:z.la,len:p2?150:125,w:0.42,t:0,max:1.3,dmg:Math.max(4,Math.round(z.damage*0.45)),tick:0.1});w3Sfx("w3_breath",0.9);z.st="breath";z.stT=1.3;}}
  else if(z.st==="breath"){if(z.stT<=0){z.st="rec";z.stT=0.5;}}
  else if(z.st==="lunge_w"){z.la=Math.atan2(dy,dx)*0.25+z.la*0.75;w3bFace(z,z.la);if(z.stT<=0){z.st="lunge";z.stT=0.45;z.bit=0;w3Sfx("w3_bark2",0.7);}}
  else if(z.st==="lunge"){var ox=z.x,oy=z.y;w3bMove(z,Math.cos(z.la),Math.sin(z.la),460*CFG.SPD,dt);
    if(Math.random()<0.7)addParticle(z.x,z.y,"#ff6d00",0.35,rand(-20,20),rand(-30,-5),rand(3,5),3);
    if(!z.bit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+6){z.bit=1;hurtPlayer(p,Math.round(z.damage*1.35));shake(5);sfx("melee",0.8);}
    if(z.stT<=0||dist(ox,oy,z.x,z.y)<460*CFG.SPD*dt*0.3){z.st="rec";z.stT=0.45;}}
  else if(z.st==="fan_w"){w3bFace(z,Math.atan2(dy,dx));if(z.stT<=0){var n=p2?5:3,a0=Math.atan2(dy,dx),j;for(j=0;j<n;j++)w3bBall(z.x+z.face*14,z.y-6,a0+(j-(n-1)/2)*0.24,190,z.damage,1);w3Sfx("w3_whoosh",0.6);z.st="rec";z.stT=0.4;z.fan2=p2?0.4:0;}}
  else if(z.st==="howl"){if(z.stT<=0){var k;for(k=0;k<2;k++)w3bAdd("fast",z.x+rand(-30,30),z.y+rand(-20,20));z.sumCd=13;z.st="rec";z.stT=0.3;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(0.8,1.5);}}
  if(z.fan2>0){z.fan2-=dt;if(z.fan2<=0){var a1=Math.atan2(p.y-z.y,p.x-z.x);for(var m=0;m<4;m++)w3bBall(z.x,z.y-6,a1+(m-1.5)*0.26,175,z.damage,1);}}
}
function w3AiCarcelera(z,dt,p,dx,dy,d,p2){
  var sp=z.speed*(p2?1.2:1);z.sumCd-=dt;
  if(z.st==="idle"){
    w3bFace(z,Math.atan2(dy,dx));
    if(d<80)w3bMove(z,-dx/d,-dy/d,sp*0.8,dt);else if(d>200)w3bChase(z,sp,dt,dx,dy,d);
    else{var sa=Math.atan2(dy,dx)+Math.PI/2*(z.orb||1);w3bMove(z,Math.cos(sa),Math.sin(sa),sp*0.6,dt);if(Math.random()<0.01)z.orb=-(z.orb||1);}
    z.cd-=dt*(p2?1.35:1);
    if(z.cd<=0){var r=Math.random();
      if(p2&&z.sumCd<=0&&w3bAlive()<3){z.st="sum_w";z.stT=0.8;w3Sfx("w3_chain",0.6);}
      else if(d<95&&r<0.4){z.st="spin_w";z.stT=0.75;}
      else if(r<0.62){z.st="hook_w";z.stT=0.6;z.la=Math.atan2(dy,dx);}
      else{z.st="pil_w";z.stT=0.5;}
    }
  }else if(z.st==="hook_w"){z.la=Math.atan2(dy,dx)*0.3+z.la*0.7;w3bFace(z,z.la);if(z.stT<=0){W3B.fx.push({k:"chain",z:z,a:z.la,len:10,ph:"out",dmg:z.damage,t:0,x0:z.x,y0:z.y});w3Sfx("w3_chain",0.7);z.st="hook";z.stT=0.9;}}
  else if(z.st==="hook"){if(z.stT<=0){z.st="rec";z.stT=0.35;}}
  else if(z.st==="pil_w"){if(z.stT<=0){var n=p2?5:3,j;w3bPillar(p.x,p.y,z.damage,0.85);for(j=1;j<n;j++){var s=w3SpotNear(p.x,p.y,40,120,10);if(s)w3bPillar(s.x,s.y,z.damage,0.85+j*0.12);}z.st="rec";z.stT=0.4;}}
  else if(z.st==="spin_w"){if(z.stT<=0){w3bRing(z.x,z.y,420,95,Math.round(z.damage*1.2),"#bdbdbd",1);w3Sfx("w3_chain",0.9);sfx("slash",0.8);shake(6);z.st="rec";z.stT=0.5;}}
  else if(z.st==="sum_w"){if(z.stT<=0){var k;for(k=0;k<2;k++)w3bAdd("normal",z.x+rand(-40,40),z.y+rand(-30,30));z.sumCd=14;z.st="rec";z.stT=0.3;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(0.9,1.6);}}
}
function w3AiBehemot(z,dt,p,dx,dy,d,p2){
  var sp=z.speed*(p2?1.2:1);
  if(z.st==="idle"){
    w3bFace(z,Math.atan2(dy,dx));if(d>55)w3bChase(z,sp,dt,dx,dy,d);
    z._fs=(z._fs||0)+sp*dt;if(z._fs>26){z._fs=0;sfx("foot_heavy",0.5);shake(1.5);}
    z.cd-=dt*(p2?1.3:1);
    if(z.cd<=0){var r=Math.random();
      if(d>100&&r<0.42){z.st="charge_w";z.stT=0.9;z.la=Math.atan2(dy,dx);w3Sfx("w3_roar",0.7);}
      else if(d<140||r<0.72){z.st="stomp_w";z.stT=0.75;}
      else{z.st="rain_w";z.stT=0.6;w3Sfx("w3_roar",0.5);}
    }
  }else if(z.st==="charge_w"){z.la=Math.atan2(dy,dx)*0.15+z.la*0.85;w3bFace(z,z.la);if(z.stT<=0){z.st="charge";z.stT=1.4;z.bit=0;}}
  else if(z.st==="charge"){var spd=300*CFG.SPD*(p2?1.12:1),ox=z.x,oy=z.y;w3bMove(z,Math.cos(z.la),Math.sin(z.la),spd,dt);var moved=dist(ox,oy,z.x,z.y);
    z._fs=(z._fs||0)+spd*dt;if(z._fs>30){z._fs=0;sfx("foot_heavy",0.6);shake(3);}
    if(Math.random()<0.7)addParticle(z.x,z.y,"#ff6d00",0.4,rand(-30,30),rand(-40,-5),rand(3,6),3);
    if(!z.bit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+4){z.bit=1;hurtPlayer(p,Math.round(z.damage*1.6));shake(8);var pa=Math.atan2(p.y-z.y,p.x-z.x);moveWithSlide(p,Math.cos(pa)*24,Math.sin(pa)*24);}
    var ahead=sampleSDF(z.x+Math.cos(z.la)*(z.r+8),z.y+Math.sin(z.la)*(z.r+8))<3;
    if(moved<spd*dt*0.35||ahead||z.stT<=0){var wall=moved<spd*dt*0.35||ahead;z.st="rec";z.stT=wall?0.5:0.6;
      if(wall){z.stun=Math.max(z.stun||0,1.1);shake(12);w3Sfx("w3_quake",0.9);floatText(z.x,z.y-z.h,"¡Aturdido!","#ffcc80");w3bRing(z.x,z.y,240,110,z.damage,"#ff6d00",1);}}}
  else if(z.st==="stomp_w"){if(z.stT<=0){w3bRing(z.x,z.y,250,p2?185:165,z.damage,"#ff3d00",1);sfx("stomp",1);w3Sfx("w3_quake",0.8);shake(11);
      if(p2)z.wave2=0.45;z.st="rec";z.stT=0.6;}}
  else if(z.st==="rain_w"){if(z.stT<=0){var nn=p2?8:5;w3bMeteor(p.x,p.y,z.damage,1.1);W3B.fx[W3B.fx.length-1].snd=1;for(var i2=1;i2<nn;i2++){var s3=w3SpotNear(p.x,p.y,30,130,10);if(s3)w3bMeteor(s3.x,s3.y,z.damage,1.0+i2*0.13);}z.st="rec";z.stT=0.45;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(1,1.8);}}
  if(z.wave2>0){z.wave2-=dt;if(z.wave2<=0){w3bRing(z.x,z.y,230,150,z.damage,"#ffab40",1);sfx("stomp",0.7);}}
}
function w3YoshiPhase(z,n){
  z.ph=n;z.st="phase";z.stT=1.3;z.w3inv=1;shake(14);w3Sfx("w3_roar",1);w3Sfx("w3_howl",0.7);
  floatText(z.x,z.y-z.h-10,n===2?"¡FASE 2!":"¡FASE FINAL!","#ff1744");
  w3bRing(z.x,z.y,300,170,0,"#ff1744",1);
  for(var i=0;i<24;i++)addParticle(z.x+rand(-16,16),z.y-rand(0,40),i%2?"#ff1744":"#ffab40",0.8,rand(-200,200),rand(-220,-20),rand(4,8),3);
  if(n===3){z.speed*=1.22;}
}
function w3AiYoshi(z,dt,p,dx,dy,d){
  var ph=z.ph||1,sp=z.speed*(ph===3?1.1:1);z.sumCd-=dt;
  if(ph===1&&z.hp<z.maxHp*0.66&&z.st!=="phase"){w3YoshiPhase(z,2);return;}
  if(ph===2&&z.hp<z.maxHp*0.33&&z.st!=="phase"){w3YoshiPhase(z,3);return;}
  if(z.st==="phase"){z.anim+=dt*8;if(z.stT<=0){z.w3inv=0;z.st="idle";z.cd=0.6;}return;}
  if(z.st==="idle"){
    w3bFace(z,Math.atan2(dy,dx));if(d>38)w3bChase(z,sp,dt,dx,dy,d);
    z.cd-=dt*(ph===3?1.4:ph===2?1.2:1);
    if(z.cd<=0){var r=Math.random();
      if(ph>=2&&z.sumCd<=0&&w3bAlive()<4){z.st="howl";z.stT=0.85;w3Sfx("w3_howl",1);}
      else if(ph===3&&r<0.28){z.st="nova_w";z.stT=0.75;}
      else if(ph===3&&r<0.45){z.st="rain_w";z.stT=0.55;w3Sfx("w3_bark2",0.9);}
      else if(ph>=2&&r<0.62){z.st="dash_w";z.stT=0.35;z.dashN=3;z.la=Math.atan2(dy,dx);}
      else if(d>130?r<0.8:r<0.5){z.st="lunge_w";z.stT=0.48;z.la=Math.atan2(dy,dx);}
      else if(r<0.85){z.st="jump_w";z.stT=0.38;}
      else{z.st="bark_w";z.stT=0.5;}
    }
  }else if(z.st==="lunge_w"){z.la=Math.atan2(dy,dx)*0.25+z.la*0.75;w3bFace(z,z.la);if(z.stT<=0){z.st="lunge";z.stT=0.4;z.bit=0;w3Sfx("w3_bark",0.8);}}
  else if(z.st==="lunge"){var ox=z.x,oy=z.y;w3bMove(z,Math.cos(z.la),Math.sin(z.la),450*CFG.SPD,dt);
    if(Math.random()<0.6)addParticle(z.x,z.y,"#ff6d00",0.35,rand(-20,20),rand(-30,-5),rand(3,5),3);
    if(!z.bit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+6){z.bit=1;hurtPlayer(p,Math.round(z.damage*1.3));shake(5);sfx("melee",0.8);}
    if(z.stT<=0||dist(ox,oy,z.x,z.y)<450*CFG.SPD*dt*0.3){z.st="rec";z.stT=0.4;}}
  else if(z.st==="jump_w"){z.lift=Math.max(0,(0.38-z.stT))*-6;if(z.stT<=0){var s=(sampleSDF(p.x,p.y)>=z.r?{x:p.x,y:p.y}:w3SpotNear(p.x,p.y,0,60,14))||{x:z.x,y:z.y};z.st="jump";z.jT=0;z.jx0=z.x;z.jy0=z.y;z.jx1=s.x;z.jy1=s.y;w3bTele(s.x,s.y,62,0.6,"#ff1744");w3Sfx("w3_bark2",0.7);}}
  else if(z.st==="jump"){z.jT+=dt;var u=Math.min(1,z.jT/0.6);z.x=z.jx0+(z.jx1-z.jx0)*u;z.y=z.jy0+(z.jy1-z.jy0)*u;z.lift=Math.sin(u*Math.PI)*55;w3bFace(z,Math.atan2(z.jy1-z.jy0,z.jx1-z.jx0));
    if(u>=1){z.lift=0;w3bSafe(z);w3bRing(z.x,z.y,280,ph===3?140:120,z.damage,"#ff6d00");shake(10);sfx("stomp",0.9);
      for(var k=0;k<12;k++)addParticle(z.x,z.y,k%2?"#ff6d00":"#ffd180",0.6,rand(-140,140),rand(-80,10),rand(4,8),3);
      if(dist(z.x,z.y,p.x,p.y)<z.r+p.r+16)hurtPlayer(p,Math.round(z.damage*1.2));z.st="rec";z.stT=0.5;}}
  else if(z.st==="bark_w"){w3bFace(z,Math.atan2(dy,dx));if(z.stT<=0){w3Sfx("w3_bark2",1);w3bRing(z.x,z.y,300,150,z.damage,"#ffab40",1);if(ph>=2)z.bark2=0.32;shake(6);z.st="rec";z.stT=0.45;}}
  else if(z.st==="howl"){if(z.stT<=0){var n=ph===3?3:2,j;for(j=0;j<n;j++){var pz=w3bAdd("fast",z.x+rand(-40,40),z.y+rand(-30,30));pz.hp=pz.maxHp=Math.round(pz.maxHp*0.85);}z.sumCd=ph===3?11:14;z.st="rec";z.stT=0.3;}}
  else if(z.st==="dash_w"){z.la=Math.atan2(dy,dx)*0.4+z.la*0.6;w3bFace(z,z.la);if(z.stT<=0){z.st="dash";z.stT=0.36;z.bit=0;z._trail=0;w3Sfx("w3_whoosh",0.6);}}
  else if(z.st==="dash"){var ox2=z.x,oy2=z.y;w3bMove(z,Math.cos(z.la),Math.sin(z.la),480*CFG.SPD,dt);z._trail+=dist(ox2,oy2,z.x,z.y);
    if(z._trail>20){z._trail=0;if(sampleType(z.x,z.y)!==1)w3FirePool(z.x,z.y,15,3.2,4);}
    if(!z.bit&&dist(z.x,z.y,p.x,p.y)<z.r+p.r+5){z.bit=1;hurtPlayer(p,Math.round(z.damage*1.1));sfx("melee",0.7);}
    if(z.stT<=0||dist(ox2,oy2,z.x,z.y)<480*CFG.SPD*dt*0.3){z.dashN--;if(z.dashN>0){z.st="dash_w";z.stT=0.22;z.la=Math.atan2(p.y-z.y,p.x-z.x);}else{z.st="rec";z.stT=0.5;}}}
  else if(z.st==="nova_w"){if(z.stT<=0){var nb=14,a0=Math.random(),q;for(q=0;q<nb;q++)w3bBall(z.x,z.y-8,a0+q*6.283/nb,165,z.damage,1);z.nova2=0.42;w3Sfx("w3_nova",0.8);shake(6);z.st="rec";z.stT=0.5;}}
  else if(z.st==="rain_w"){if(z.stT<=0){var nn=7;w3bMeteor(p.x,p.y,z.damage,1.05);W3B.fx[W3B.fx.length-1].snd=1;for(var i2=1;i2<nn;i2++){var s3=w3SpotNear(p.x,p.y,30,120,10);if(s3)w3bMeteor(s3.x,s3.y,z.damage,0.95+i2*0.12);}z.st="rec";z.stT=0.4;}}
  else if(z.st==="rec"){if(z.stT<=0){z.st="idle";z.cd=rand(0.7,1.3);}}
  if(z.bark2>0){z.bark2-=dt;if(z.bark2<=0){w3Sfx("w3_bark",0.8);w3bRing(z.x,z.y,300,150,z.damage,"#ffab40",1);}}
  if(z.nova2>0){z.nova2-=dt;if(z.nova2<=0){for(var m=0;m<14;m++)w3bBall(z.x,z.y-8,0.22+m*6.283/14,150,z.damage,1);}}
}
/* ---------- story: kidnap (run start), entry + transformation (round 10), victory + next-world card ---------- */
var W3_LINES={
  kid:["¡Buen chico, Yoshi!","¡Este perro ahora es MÍO!","¡¡YOSHI!!"],
  ent:["¡Yoshi! ¡Ya voy!","Demasiado tarde… ¡Ahora es MÍO!","¡Acaba con él… si puedes!"],
  win:["¡Yoshi! ¡Has vuelto!","Esto no ha terminado… ¡Nos veremos en mi reino!"]
};
(function(){
  var _sg=startGame;
  startGame=function(){
    var r=_sg.apply(this,arguments);
    W3B.fx=[];W3B.cine=null;W3B.story=null;W3B.reward=null;W3B.korv=null;
    if(WORLD.cur===3&&game&&game.state==="countdown"&&w3Ready())w3KidStart();
    return r;
  };
  var _ct=createTitleState;createTitleState=function(){W3B.fx=[];W3B.cine=null;W3B.story=null;W3B.korv=null;return _ct.apply(this,arguments);};
  var _pre=hellPreUpdate;
  hellPreUpdate=function(dt){
    if(WORLD.cur===3&&game&&game.player){
      var st=game.state;
      if(st==="w3_cine"){w3CineUpdate(dt);return 1;}
      if(st==="w3_story"){W3B.story.t+=dt;if(typeof updateFX==="function")updateFX(dt);if(W3B.story.t>13)w3StoryEnd();return 1;}
      if(st==="playing")w3bTick(dt);
    }
    return _pre.apply(this,arguments);
  };
  var _hds=hellDrawScreen;
  hellDrawScreen=function(){
    if(WORLD.cur===3&&game){var st=game.state;
      if(st==="w3_cine"){w3bDrawOver();w3DrawCine();return 1;}
      if(st==="w3_story"){w3DrawStory();return 1;}
      if(st==="playing"||st==="pause"||st==="dead")w3bDrawOver();
    }
    return _hds.apply(this,arguments);
  };
  var _sa=sfxAllowed;sfxAllowed=function(name){if(typeof game!=="undefined"&&game&&(game.state==="w3_cine"||game.state==="w3_story"))return 1;return _sa.apply(this,arguments);};
  window.addEventListener("pointerdown",function(e){
    if(!game||WORLD.cur!==3)return;
    if(game.state==="w3_cine"){w3CineSkip();e.stopPropagation();e.preventDefault();}
    else if(game.state==="w3_story"){if(W3B.story&&W3B.story.t>1.6)w3StoryEnd();e.stopPropagation();e.preventDefault();}
  },true);
})();
function w3Base(){return layout.baseViewW||380;}
function w3Cam(tx,ty,k){if(typeof cabCam==="function")return cabCam(tx,ty,k);game.camX+=(tx-game.camX)*k;game.camY+=(ty-game.camY)*k;}
function w3KidStart(){
  var p=game.player;
  W3B.cine={k:"kid",t:0,skip:!!(PROF.cine&&PROF.cine.w3kid),bub:"",bubT:0,who:0,flash:0,yx:p.x,yy:p.y-46,yl:0,yf:-1,ya:1,kx:p.x,ky:p.y-92,ka:0,kl:0,pa:0,grab:0};
  game.state="w3_cine";p.vx=p.vy=0;p.aimAng=p.facing=-1.57;try{startMusic("thanos");}catch(e){} /* dark abismo bed under the kidnap; "play" starts when the run does */
}
function w3CineSkip(){
  var C=W3B.cine;if(!C||!C.skip||C.t<0.4)return;
  if(C.k==="kid"&&C.t<8.4){C.t=8.4;C.bub="";C.grab=2;C.ya=0;C.ka=0;C.pa=0;}
  else if(C.k==="ent"&&C.t<6.5){C.t=6.5;C.bub="";var z=game.boss;if(z){z.mutP=1;z.cute=0;}}
}
function w3Bub(C,txt,who){C.bub=txt;C.bubT=0;C.who=who;}
function w3CineUpdate(dt){
  var C=W3B.cine,p=game.player;if(!C){game.state="playing";return;}
  if(p){p.muzzle=0;p.recoil=0;} /* no frozen gun flash pointing at Yoshi during the scenes */
  C.t+=dt;if(C.bub)C.bubT+=dt;if(C.flash>0)C.flash-=dt*2;
  if(C.k==="kid")w3KidUpdate(C,dt,p);else if(C.k==="ent")w3EntUpdate(C,dt,p);else if(C.k==="win")w3WinUpdate(C,dt,p);
  if(typeof updateFX==="function")updateFX(dt);
}
function w3KidUpdate(C,dt,p){
  var t=C.t,base=w3Base();
  hellSetView(base*(t<2.6?0.74:t<5.6?0.74+0.2*smooth01((t-2.6)/0.8):0.94-0.28*smooth01((t-5.6)/0.6)));
  w3Cam(t<5.6?C.yx:p.x,(t<2.6?C.yy-6:t<5.6?(C.ky+p.y)/2-34:p.y-20),1-Math.exp(-3*dt));
  p.vx=p.vy=0;p.anim=0;p.aimAng=p.facing=-1.57;if(p.faceAng!=null)p.faceAng=-1.57;
  /* Yoshi plays: hops, wags, barks */
  if(C.grab===0){C.yl=t>0.6&&t<2.6?Math.abs(Math.sin(t*9))*4:0;C.yf=Math.sin(t*1.3)>0?1:-1;if(t>2.6)C.yf=-1;}
  if(t>0.8&&!C.b1){C.b1=1;w3Sfx("w3_yip",1);w3Bub(C,"¡Guau!",1);}
  if(t>1.3&&!C.b2){C.b2=1;w3Sfx("w3_bark",1);}
  if(t>1.6&&!C.h1){C.h1=1;w3Bub(C,W3_LINES.kid[0],0);}
  if(t>2.6&&!C.r1){C.r1=1;w3Sfx("w3_rumble",1);shake(5);C.bub="";}
  if(t>2.6&&t<3.6&&Math.random()<0.3)shake(3);
  C.pa=clamp((t-2.7)/0.6,0,1)*(t>7.6?clamp((8.3-t)/0.7,0,1):1);
  if(t>2.9&&!C.po){C.po=1;w3Sfx("w3_portal",1);}
  if(t>3.2&&t<8.5)for(var i=0;i<2;i++)if(Math.random()<0.5)addParticle(C.kx+rand(-28,28),C.ky+rand(-8,8),Math.random()<0.5?"#ff3d00":"#ffab40",0.7,rand(-15,15),rand(-90,-40),rand(3,6),3);
  C.ka=clamp((t-3.2)/0.8,0,1)*(t>6.1?clamp((7.1-t)/0.9,0,1):1);C.kl=t<4.2?(1-clamp((t-3.2)/1,0,1))*-30:t>6.1?-28*smooth01((t-6.1)/1):0;
  if(t>3.7&&!C.l1){C.l1=1;w3Sfx("w3_laugh",1);w3Bub(C,W3_LINES.kid[1],2);}
  if(t>4.6&&!C.w1){C.w1=1;w3Sfx("w3_whimper",1);C.bub="";}
  if(t>4.9&&C.grab===0){C.grab=1;C.gx0=C.yx;C.gy0=C.yy;C.gt=0;w3Sfx("w3_chain",0.8);}
  if(C.grab===1){C.gt+=dt;var u=smooth01(C.gt/0.6);C.yx=C.gx0+(C.kx+20-C.gx0)*u;C.yy=C.gy0+(C.ky+2-C.gy0)*u;C.yl=u*34+Math.sin(t*20)*1.5;if(C.gt>=0.6)C.grab=1.5;}
  if(C.grab===1.5){C.yl=34+C.kl*-1+Math.sin(t*22)*1.5;C.ya=C.ka;if(Math.random()<0.1)w3Sfx("w3_whimper",0.4);}
  if(t>5.9&&!C.h2){C.h2=1;w3Bub(C,W3_LINES.kid[2],0);shake(4);}
  if(t>6.9&&!C.f1){C.f1=1;C.flash=0.9;w3Sfx("w3_whoosh",0.9);C.grab=2;C.ya=0;}
  if(t>7.6&&C.bub&&C.who===0)C.bub="";
  if(t>=10)w3KidEnd();
}
function w3KidEnd(){
  var p=game.player;W3B.cine=null;hellSetView(w3Base());
  try{PROF.cine=PROF.cine||{};PROF.cine.w3kid=(PROF.cine.w3kid|0)+1;profSave();}catch(e){}
  game.state="countdown";game.countdown=3.2;game.countShown=4;game.camX=p.x;game.camY=p.y;
  try{startMusic("play");}catch(e){}
}
function w3YoshiStart(){
  var p=game.player,i;
  game.spawnQueue=[];game.graceT=1e9;
  for(i=0;i<game.zombies.length;i++){var o=game.zombies[i];o.dead=1;}
  game.zombies=[];game.projectiles.length=0;game.w3fire=[];W3B.fx=[];if(typeof clearFireFx==="function")clearFireFx();
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopGigante==="function"&&p.giantT>0)stopGigante(p);if(typeof stopCombatLoops==="function")stopCombatLoops();
  p.x=552;p.y=358;p.vx=p.vy=0;try{resolveCircle(p);}catch(e){}if(p.dog){p.dog.x=p.x+10;p.dog.y=p.y+8;}
  var z=w3bSpawn("yoshi",552,300);z.cute=1;z.mutP=0;z.chained=1;z.face=1;z.st="cine";
  game.zombies.push(z);game.boss=z;game.bossSpawned=1;game.bossFight=0;
  W3B.korv={x:552,y:268,a:0,lift:0};
  W3B.cine={k:"ent",t:0,skip:!!(PROF.cine&&PROF.cine.w3ent),bub:"",bubT:0,who:0,flash:0,iris:1};
  game.state="w3_cine";game.camX=552;game.camY=330;try{startMusic("thanos");}catch(e){}
}
function w3EntUpdate(C,dt,p){
  var t=C.t,z=game.boss,K=W3B.korv,base=w3Base();if(!z){game.state="playing";W3B.cine=null;return;}
  hellSetView(base*(t<2.2?0.8:t<6.6?0.8+0.16*smooth01((t-2.2)/0.8):0.96+0.04*smooth01((t-8.6)/0.8)));
  w3Cam(552,(t<2.2?318:t<6.6?276:t<8.6?288:320),1-Math.exp(-3*dt));
  p.vx=p.vy=0;p.anim=0;p.aimAng=p.facing=Math.atan2(z.y-p.y,z.x-p.x);
  z.anim+=dt*(t<3.6?5:12);
  if(t<3.6){z.lift=t>0.7&&t<2.4?Math.abs(Math.sin(t*10))*4:0;z.face=Math.sin(t*1.7)>0?1:-1;}
  if(t>0.8&&!C.b1){C.b1=1;w3Sfx("w3_bark",1);w3Bub(C,"¡Guau! ¡Guau!",1);}
  if(t>1.3&&!C.b2){C.b2=1;w3Sfx("w3_yip",1);}
  if(t>1.8&&!C.b3){C.b3=1;w3Sfx("w3_bark",1);w3Bub(C,W3_LINES.ent[0],0);}
  K.a=clamp((t-2.2)/0.6,0,1)*(t>7.2?clamp((8.2-t)/0.9,0,1):1);K.lift=t>7.2?-30*smooth01((t-7.2)/1):Math.sin(t*2)*3;
  if(t>2.6&&!C.l1){C.l1=1;w3Sfx("w3_laugh",1);w3Bub(C,W3_LINES.ent[1],2);}
  if(t>3.9&&!C.m){C.m=1;w3Sfx("w3_trans",1);C.bub="";}
  if(t>3.9&&t<6.5){var u=(t-3.9)/2.6;z.mutP=u;z.shk=1+5*u;z.lift=0;if(Math.random()<0.35)shake(2+6*u);
    if(Math.random()<0.6+u){var a=Math.random()*6.283,r=24+36*u;addParticle(z.x+Math.cos(a)*r,z.y+Math.sin(a)*r*0.6-10,Math.random()<0.5?"#ff1744":"#ffab40",0.5,-Math.cos(a)*70,-Math.sin(a)*45-35,rand(2,5),3);}}
  if(t>=6.5&&!C.f){C.f=1;z.cute=0;z.mutP=1;z.shk=0;z.chained=0;C.flash=1;w3Sfx("w3_roar",1);shake(18);
    for(var i=0;i<34;i++)addParticle(z.x+rand(-12,12),z.y-rand(0,34),i%2?"#ff1744":"#ffab40",0.9,rand(-240,240),rand(-220,40),rand(4,9),3);}
  if(t>7.0&&!C.l2){C.l2=1;w3Bub(C,W3_LINES.ent[2],2);w3Sfx("w3_laugh",0.7);}
  if(t>8.6&&C.bub)C.bub="";
  if(t>=9.6)w3EntEnd();
}
function w3EntEnd(){
  var z=game.boss,p=game.player;W3B.cine=null;W3B.korv=null;hellSetView(w3Base());
  if(z){z.cute=0;z.mutP=1;z.shk=0;z.lift=0;z.chained=0;z.st="idle";z.cd=1.2;z.phase="fight";}
  game.state="playing";game.bossFight=1;startMusic("final");p.invuln=Math.max(p.invuln,1.2);
  try{PROF.cine=PROF.cine||{};PROF.cine.w3ent=(PROF.cine.w3ent|0)+1;profSave();}catch(e){}
}
function w3YoshiDefeated(z){
  z.deathT=99;W3B.fx=[];game.message=null;game.messageTimer=0;
  game.zombies=game.zombies.filter(function(o){return o===z;});game.projectiles.length=0;game.w3fire=[];
  var p=game.player;p.vx=p.vy=0;W3B.doneTime=game.time||0;
  if(typeof stopTruenoLaser==="function")stopTruenoLaser(p);if(typeof stopCombatLoops==="function")stopCombatLoops();
  W3B.korv={x:z.x,y:z.y-70,a:0,lift:0,ghost:1};
  W3B.cine={k:"win",t:0,bub:"",bubT:0,who:0,flash:0,pur:0};game.state="w3_cine";
  try{startMusic("menu");}catch(e){} /* the new theme carries the reunion into the next-world card */
  w3Sfx("w3_whimper",1);shake(12);
  w3GrantReward();
}
function w3GrantReward(){
  try{var w=PROF.worlds.w3;var first=!(w.yoshi|0);w.yoshi=(w.yoshi|0)+1;
    var R={first:first,gems:0,chest:null,full:0};
    if(first){var ci=chestGrant("asombroso");if(ci>=0)R.chest="asombroso";else R.full=1;R.gems=gemsAdd(R.full?90:60,"yoshi");}
    else R.gems=gemsAdd(12,"yoshi");
    W3B.reward=R;profSave();}catch(e){}
}
function w3WinUpdate(C,dt,p){
  var t=C.t,z=game.boss,K=W3B.korv,base=w3Base();if(!z){w3WinEnd();return;}
  hellSetView(base*(t<1?1-0.26*smooth01(t):0.74));
  var mx=(z.x+p.x)/2,my=(z.y+p.y)/2-12;w3Cam(t<2.6?z.x:mx,t<2.6?z.y-24:my,1-Math.exp(-3*dt));
  p.vx=p.vy=0;p.aimAng=p.facing=(t<2.2||!z.cute)?Math.atan2(z.y-p.y,z.x-p.x):1.57+(z.x<p.x?0.6:-0.6); /* once Yoshi is purified the gun is lowered (pointed at the ground on his side) */
  if(t<2.2){z.shk=2+3*t;if(Math.random()<0.4)shake(2+2*t);if(Math.random()<0.5)addParticle(z.x+rand(-14,14),z.y-rand(0,40),Math.random()<0.5?"#fff8e1":"#ffd54f",0.7,rand(-30,30),rand(-120,-40),rand(2,5),3);}
  C.pur=clamp((t-0.9)/1.3,0,1);
  if(t>=2.2&&!C.f){C.f=1;z.shk=0;z.cute=1;z.mutP=0;C.flash=1;w3Sfx("w3_win",1);shake(10);
    for(var i=0;i<30;i++)addParticle(z.x+rand(-12,12),z.y-rand(0,30),i%2?"#fff8e1":"#ffd54f",1,rand(-200,200),rand(-220,20),rand(3,7),3);}
  if(t>2.6&&t<4.6){var dd=dist(z.x,z.y,p.x,p.y);if(dd>p.r+z.r+6){var a=Math.atan2(p.y-z.y,p.x-z.x);moveWithSlide(z,Math.cos(a)*110*dt,Math.sin(a)*110*dt);z.face=Math.cos(a)>0?1:-1;z.anim+=dt*14;}
    z.lift=Math.abs(Math.sin(t*12))*3;}
  if(t>2.8&&!C.b1){C.b1=1;w3Sfx("w3_yip",1);}
  if(t>3.2&&!C.b2){C.b2=1;w3Sfx("w3_bark",1);w3Bub(C,W3_LINES.win[0],0);}
  if(t>3.9&&!C.b3){C.b3=1;w3Sfx("w3_yip",1);}
  K.a=clamp((t-4.6)/0.6,0,1)*(t>7.4?clamp((8.2-t)/0.8,0,1):1)*0.75;K.lift=Math.sin(t*2)*4-(t>7.4?20*smooth01((t-7.4)/0.8):0);
  if(t>4.8&&!C.l1){C.l1=1;w3Sfx("w3_laugh",1);w3Bub(C,W3_LINES.win[1],2);}
  if(t>7.6&&C.bub)C.bub="";
  if(t>7.8&&!C.ttl){C.ttl=1;sfx("level",1);}
  if(t>=10.4)w3WinEnd();
}
function w3WinEnd(){
  var z=game.boss;W3B.cine=null;W3B.korv=null;hellSetView(w3Base());
  W3B.yoshiPos=z?{x:z.x,y:z.y,face:z.face||1}:null;
  W3B.story={t:0};game.state="w3_story";
}
function w3StoryEnd(){
  if(game.state!=="w3_story")return;
  var z=game.boss;if(z){z.dead=1;var i=game.zombies.indexOf(z);if(i>=0)game.zombies.splice(i,1);}game.boss=null;game.bossFight=0;
  W3B.story=null;
  try{grantAccountXP(((game.player.runXP*0.25)|0)+50);}catch(e){}
  game.state="level_done";game.hell={t:0,doneTime:W3B.doneTime||game.time,w3:1};
  try{startMusic("menu");}catch(e){}try{sfx("level",1);}catch(e){}layoutMenuButtons();
}
/* the end screen knows World 3 */
(function(){
  var _ed=v22EndData;
  v22EndData=function(kind){
    var d=_ed.apply(this,arguments),h=game.hell;
    if(kind==="victory"||!(h&&h.w3))return d;
    var p=game.player||{},hero=(HEROES.filter(function(x){return x.id===p.hero;})[0]||{}).name||"—",tt=(h&&h.doneTime)||game.time||0,mm=Math.floor(tt/60),ss=Math.floor(tt%60),r=d.r;
    d.w2=0;d.w3=1;d.title="¡TERCER MUNDO COMPLETADO!";d.sub="Yoshi vuelve a casa… pero Korvath ha escapado.";
    d.acc="#ff6d00";d.g=["#fff3e0","#ff6d00"];d.stroke="#2a0600";
    d.rows=[["💀","Bajas",""+(game.kills||0)],["⏱","Tiempo",mm+":"+(ss<10?"0":"")+ss],["🦸","Héroe",hero]];
    if(r){if(r.xp)d.rows.push(["✨","XP de cuenta","+"+fmtN(r.xp)]);if(r.coins)d.rows.push(["🪙","Monedas","+"+fmtN(r.coins)]);}
    d.hint="¡Rumbo al Mundo 4: Reino de las Nubes!";
    var R=W3B.reward;d.rib=R?"🔥 BOTÍN DE YOSHI   "+(R.chest?"🌈 Cofre Asombroso   ":R.full?"(ranuras llenas)   ":"")+"💎 +"+R.gems+" gemas":(r&&r.lvUp?"⭐ ¡Cuenta nivel "+r.lvUp+"!":"");
    d.rainbow=!!(R&&R.chest);
    return d;
  };
})();
/* ---------- drawing ---------- */
function w3bDraw(z){
  var S=W3_BOSS[z.w3b],sc=layout.scale,t=game.time||0,a=z.dying&&z.w3b!=="yoshi"?clamp(z.deathT/(BANIM.on?0.55:1.2),0,1):1,lift=z.lift||0,face=z.face||1;
  if(z.w3b==="yoshi"&&(z.cute||z.mutP<1||(W3B.cine&&W3B.cine.k==="win"))){
    var C=W3B.cine,u=z.mutP||0,sh=(z.shk||0)*sc,dx=sh?rand(-sh,sh):0,s=toScreen(z.x,z.y);
    if(C&&C.k==="win"&&!z.cute){var pu=C.pur||0;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=Math.min(1,pu*1.2);var gs=(50+90*pu)*sc;ctx.drawImage(glowSpr("#fff59d"),s.x-gs,s.y-gs*1.2,gs*2,gs*2);ctx.restore();
      w3Shadow(z.x,z.y,24,lift);w3DrawSpr("yoshi_demon_f",z.x,z.y,w3SprH(S.H)*(1-0.3*pu),face,{dx:dx,flash:pu>0.3?2:1,alpha:1});return;}
    if(u>0){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=Math.min(1,u*1.1);var gs2=(40+100*u)*sc;ctx.drawImage(glowSpr("#ff1744"),s.x-gs2,s.y-gs2*1.1,gs2*2,gs2*2);ctx.restore();}
    w3Shadow(z.x,z.y,13+12*u,lift);
    var flick=u>0.2&&Math.sin(t*(18+50*u))>0.6-u*1.2;
    w3DrawSpr("yoshi_cute_f",z.x,z.y,w3SprH(1.0)*(1+0.3*u),face,{alpha:flick?Math.max(0,1-u*1.4):1,dx:dx,lift:lift,sy:1+Math.sin(z.anim*2)*0.02});
    if(u>0.2)w3DrawSpr("yoshi_demon_f",z.x,z.y,w3SprH(S.H)*(0.6+0.4*u),face,{alpha:flick?Math.min(1,u*1.4):u*0.25,dx:dx,flash:1});
    if(C&&C.k==="win"&&z.cute&&C.t<6){var hs=toScreen(z.x,z.y);ctx.save();ctx.font="bold "+Math.round(13*Math.min(1.4,sc))+"px system-ui";ctx.textAlign="center";ctx.fillStyle="#ff80ab";for(var hh=0;hh<3;hh++){var ht=(C.t*0.9+hh*0.33)%1;ctx.globalAlpha=1-ht;ctx.fillText("♥",hs.x+(hh-1)*10*sc,hs.y-w3SprH(1.05)-ht*26*sc);}ctx.restore();}
    return;
  }
  var bob=Math.sin(z.anim*(S.quad?1.6:1.1))*(S.quad?0.022:0.018),h=w3SprH(S.H);
  if(z.st&&/_w$/.test(z.st))h*=1+0.035*Math.sin(t*30);
  var enr=z.p2||(z.w3b==="yoshi"&&z.ph>=2);
  if(enr&&!z.dying){var gp=toScreen(z.x,z.y);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(z.ph===3?0.36:0.24)+0.12*Math.sin(t*5);var g2=h*0.6;ctx.drawImage(glowSpr(z.w3b==="carcelera"?"#ff5252":"#ff3d00"),gp.x-g2,gp.y-h*0.78,g2*2,g2*1.6);ctx.restore();}
  if(z.w3inv){var ip=toScreen(z.x,z.y);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5+0.3*Math.sin(t*20);var g3=h*0.7;ctx.drawImage(glowSpr("#ff1744"),ip.x-g3,ip.y-h*0.85,g3*2,g3*1.8);ctx.restore();}
  w3Shadow(z.x,z.y,z.r*1.25+6,lift,a);
  var sink=z.dying?(1-a)*10:0;
  w3DrawSpr(S.spr,z.x,z.y,h,face,{alpha:a,lift:lift-sink,sy:(1+bob)*(z.dying?1-0.2*(1-a):1),sx:1-bob*0.5,flash:z.hitFlash>0||z.stun>0&&Math.sin(t*20)>0?1:0,rot:z.st==="charge"||z.st==="dash"||z.st==="lunge"?Math.sin(t*30)*0.03:z.dying?(1-a)*0.3*face:0});
}
function w3bDrawGround(){
  var t=game.time||0,sc=layout.scale,ys=CFG.YSCALE,i,o,s;
  /* portal + Korvath + Yoshi during the kidnap; Korvath (and Yoshi's chains) at round 10 / after the fight */
  var C=W3B.cine;
  if(C&&C.k==="kid"){
    if(C.pa>0){s=toScreen(C.kx,C.ky);var R=46*sc*C.pa;ctx.save();ctx.globalAlpha=0.85*C.pa;var gr=ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,R);gr.addColorStop(0,"rgba(255,240,200,0.95)");gr.addColorStop(0.35,"rgba(255,61,0,0.9)");gr.addColorStop(0.8,"rgba(120,0,0,0.6)");gr.addColorStop(1,"rgba(40,0,0,0)");
      ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(s.x,s.y,R,R*ys,0,0,7);ctx.fill();ctx.strokeStyle="#ffab40";ctx.lineWidth=2.5*sc;ctx.setLineDash([8*sc,6*sc]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.ellipse(s.x,s.y,R*0.92,R*0.92*ys,0,0,7);ctx.stroke();ctx.restore();}
    if(C.ka>0){w3Shadow(C.kx,C.ky,22,-C.kl,C.ka);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.4*C.ka;var ks=toScreen(C.kx,C.ky),kg=w3SprH(1.5);ctx.drawImage(glowSpr("#ff3d00"),ks.x-kg,ks.y-kg*1.6,kg*2,kg*1.8);ctx.restore();
      w3DrawSpr("w3_korvath_f",C.kx,C.ky,w3SprH(2.6),-1,{alpha:C.ka,lift:C.kl,dy:0});}
    if(C.ya>0&&C.grab<2){if(C.grab<1)w3Shadow(C.yx,C.yy,12,C.yl);w3DrawSpr("yoshi_cute_f",C.yx,C.yy,w3SprH(1.0),C.yf,{alpha:C.ya,lift:C.yl,rot:C.grab>=1?Math.sin(t*18)*0.12:0,sy:1+Math.sin(t*12)*0.02});
      if(C.t>0.8&&C.t<2.6){var hs=toScreen(C.yx,C.yy);ctx.save();ctx.font="bold "+Math.round(12*Math.min(1.4,sc))+"px system-ui";ctx.textAlign="center";ctx.fillStyle="#ff80ab";for(var hh=0;hh<2;hh++){var ht=(C.t*0.9+hh*0.5)%1;ctx.globalAlpha=1-ht;ctx.fillText("♥",hs.x+(hh-0.5)*12*sc,hs.y-w3SprH(1.05)-ht*22*sc);}ctx.restore();}}
  }
  var K=W3B.korv;
  if(K&&K.a>0){w3Shadow(K.x,K.y,22,-K.lift,K.a*(K.ghost?0.5:1));ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.45*K.a;var ks2=toScreen(K.x,K.y),kg2=w3SprH(1.5);ctx.drawImage(glowSpr("#ff3d00"),ks2.x-kg2,ks2.y-kg2*1.6,kg2*2,kg2*1.8);ctx.restore();
    w3DrawSpr("w3_korvath_f",K.x,K.y,w3SprH(2.6),game.player&&game.player.x<K.x?-1:1,{alpha:K.a*(K.ghost?0.7:1),lift:K.lift});}
  var b=game.boss;
  if(b&&b.w3b==="yoshi"&&b.chained){var bs=toScreen(b.x,b.y),pts=[[-46,-14],[46,-14],[-40,22],[40,22]];ctx.save();ctx.lineCap="round";
    for(i=0;i<4;i++){var ex=bs.x+pts[i][0]*sc,ey=bs.y+pts[i][1]*sc*ys,jx=bs.x+(pts[i][0]>0?6:-6)*sc,jy=bs.y-8*sc,sh=b.shk?rand(-b.shk,b.shk)*sc:0;
      ctx.strokeStyle="rgba(30,20,20,0.95)";ctx.lineWidth=4*sc;ctx.beginPath();ctx.moveTo(ex,ey);ctx.quadraticCurveTo((ex+jx)/2,Math.max(ey,jy)+8*sc,jx+sh,jy);ctx.stroke();
      ctx.strokeStyle="rgba(255,82,82,0.85)";ctx.lineWidth=1.6*sc;ctx.setLineDash([3*sc,3*sc]);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle="#3e2723";ctx.beginPath();ctx.arc(ex,ey,3.5*sc,0,7);ctx.fill();}
    ctx.restore();}
  if(C&&C.k==="ent"&&C.t>3.9&&C.t<7){var u=clamp((C.t-3.9)/2.6,0,1),cs=toScreen(552,298);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.25+0.5*u;var cr=(48+20*u)*sc;
    var g=ctx.createRadialGradient(cs.x,cs.y,0,cs.x,cs.y,cr);g.addColorStop(0,"rgba(255,23,68,0.8)");g.addColorStop(1,"rgba(255,23,68,0)");ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cs.x,cs.y,cr,cr*ys,0,0,7);ctx.fill();
    ctx.strokeStyle="rgba(255,171,64,"+(0.4+0.5*u)+")";ctx.lineWidth=2*sc;for(i=0;i<3;i++){var rr=(20+i*14)*sc,a0=t*(2+i)*(i%2?-1:1);ctx.beginPath();ctx.ellipse(cs.x,cs.y,rr,rr*ys,0,a0,a0+4);ctx.stroke();}ctx.restore();}
  /* telegraphs */
  for(i=0;i<W3B.fx.length;i++){o=W3B.fx[i];
    if(o.k==="tele"||o.k==="met"||o.k==="pil"){if(o.done)continue;s=toScreen(o.x,o.y);var u3=clamp(o.t/o.max,0,1),rr3=o.r*sc,col=o.k==="pil"?"#ff8a80":o.k==="met"?"#ffab40":o.col;
      ctx.save();ctx.globalAlpha=0.25+0.35*u3;ctx.fillStyle=hexA(col,0.4);ctx.beginPath();ctx.ellipse(s.x,s.y,rr3*u3,rr3*u3*ys,0,0,7);ctx.fill();
      ctx.globalAlpha=0.85;ctx.strokeStyle=col;ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,rr3,rr3*ys,0,0,7);ctx.stroke();ctx.restore();}}
  if(b&&!b.dying&&!b.dead&&b.w3b&&game.state==="playing"){
    if(b.st==="charge_w"||b.st==="lunge_w"||b.st==="dash_w"||b.st==="hook_w"){s=toScreen(b.x,b.y);var L=(b.st==="charge_w"?320:b.st==="hook_w"?250:b.st==="dash_w"?175:175)*sc,wd=(b.st==="charge_w"?b.r*1.6:b.st==="hook_w"?10:18)*sc;
      ctx.save();ctx.translate(s.x,s.y);ctx.scale(1,ys);ctx.rotate(b.la);ctx.globalAlpha=0.22+0.18*Math.sin(t*18);ctx.fillStyle="#ff1744";ctx.fillRect(0,-wd/2,L,wd);ctx.restore();}
    if(b.st==="breath_w"){s=toScreen(b.x,b.y);ctx.save();ctx.translate(s.x,s.y);ctx.scale(1,ys);ctx.globalAlpha=0.22+0.15*Math.sin(t*18);ctx.fillStyle="#ff6d00";ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,(b.p2?150:125)*sc,b.la-0.42,b.la+0.42);ctx.closePath();ctx.fill();ctx.restore();}
    if(b.st==="stomp_w"||b.st==="bark_w"||b.st==="spin_w"){s=toScreen(b.x,b.y);var R2=(b.st==="stomp_w"?165:b.st==="spin_w"?95:150)*sc;ctx.save();ctx.globalAlpha=0.2+0.14*Math.sin(t*18);ctx.strokeStyle="#ff1744";ctx.lineWidth=3*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,R2,R2*ys,0,0,7);ctx.stroke();
      if(b.st==="spin_w"){ctx.globalAlpha=0.12;ctx.fillStyle="#ff1744";ctx.fill();}ctx.restore();}
  }
}
function w3bDrawOver(){
  var t=game.time||0,sc=layout.scale,ys=CFG.YSCALE,i,o,s;
  for(i=0;i<W3B.fx.length;i++){o=W3B.fx[i];
    if(o.k==="ring"){s=toScreen(o.x,o.y);var fa=clamp(1-o.r/o.maxR,0,1);ctx.save();ctx.globalAlpha=0.35+0.55*fa;ctx.strokeStyle=o.col;ctx.lineWidth=(3+6*fa)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,o.r*sc,o.r*sc*ys,0,0,7);ctx.stroke();
      ctx.globalAlpha=0.3*fa;ctx.lineWidth=12*sc*fa;ctx.strokeStyle="#ffe0b2";ctx.stroke();ctx.restore();}
    else if(o.k==="met"&&!o.done){s=toScreen(o.x,o.y);var u=clamp(o.t/o.max,0,1),fy=s.y-(1-u*u)*170*sc,R=10*sc;
      ctx.globalAlpha=clamp(u*3,0,1);ctx.drawImage(w3FireballSpr(),s.x-R*1.8+(1-u)*30*sc,fy-R*1.8,R*3.6,R*3.6);ctx.globalAlpha=1;}
    else if(o.k==="met"&&o.done){s=toScreen(o.x,o.y);var u2=o.t2/0.3;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1-u2;var gg=(30+30*u2)*sc;ctx.drawImage(glowSpr("#ff6d00"),s.x-gg,s.y-gg,gg*2,gg*1.4);ctx.restore();}
    else if(o.k==="pil"&&o.done){s=toScreen(o.x,o.y);var u4=o.t2/0.5,hh=40*sc*(u4<0.3?u4/0.3:1-((u4-0.3)/0.7)),j;ctx.save();ctx.strokeStyle="rgba(40,30,30,0.95)";ctx.lineWidth=4*sc;ctx.lineCap="round";
      for(j=0;j<5;j++){var ox=(j-2)*7*sc;ctx.beginPath();ctx.moveTo(s.x+ox,s.y);ctx.lineTo(s.x+ox*1.4+Math.sin(j*2+t*8)*3*sc,s.y-hh*(0.7+0.3*((j*37)%10)/10));ctx.stroke();}
      ctx.strokeStyle="rgba(255,82,82,0.9)";ctx.lineWidth=1.5*sc;ctx.setLineDash([3*sc,3*sc]);for(j=0;j<5;j++){var ox2=(j-2)*7*sc;ctx.beginPath();ctx.moveTo(s.x+ox2,s.y);ctx.lineTo(s.x+ox2*1.4+Math.sin(j*2+t*8)*3*sc,s.y-hh*(0.7+0.3*((j*37)%10)/10));ctx.stroke();}ctx.restore();}
    else if(o.k==="cone"){s=toScreen(o.x,o.y);var k,n=9;ctx.save();ctx.globalCompositeOperation="lighter";
      for(k=0;k<n;k++){var f=(k+1)/n,ra=o.a+Math.sin(t*23+k*1.7)*o.w*0.6,rl=o.len*f,px=s.x+Math.cos(ra)*rl*sc,py=s.y+Math.sin(ra)*rl*sc*ys-14*sc*(1-f),R3=(8+o.len*o.w*0.7*f)*sc*(0.8+0.2*Math.sin(t*31+k));
        ctx.globalAlpha=0.55*(1-f*0.5)*(o.t<0.15?o.t/0.15:o.t>o.max-0.2?(o.max-o.t)/0.2:1);ctx.drawImage(w3FireballSpr(),px-R3,py-R3,R3*2,R3*2);}
      ctx.restore();}
    else if(o.k==="chain"){var a0s=toScreen(o.x0,o.y0+26),tx=o.x0+Math.cos(o.a)*o.len,ty=o.y0+26+Math.sin(o.a)*o.len,a1s=toScreen(tx,ty);var lift=22*sc;
      ctx.save();ctx.lineCap="round";ctx.strokeStyle="rgba(25,18,18,0.95)";ctx.lineWidth=5*sc;ctx.beginPath();ctx.moveTo(a0s.x,a0s.y-lift);ctx.lineTo(a1s.x,a1s.y-lift*0.7);ctx.stroke();
      ctx.strokeStyle="#bdbdbd";ctx.lineWidth=2.2*sc;ctx.setLineDash([5*sc,4*sc]);ctx.lineDashOffset=-t*40;ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle="#ff5252";ctx.beginPath();ctx.arc(a1s.x,a1s.y-lift*0.7,4.5*sc,0,7);ctx.fill();ctx.restore();}
  }
}
function w3NameCard(name,sub,a,hb,cols){
  if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.textAlign="center";ctx.lineJoin="round";
  var fs=Math.round(Math.min(60,SH*0.15,SW*0.075)),py=SH-hb-Math.round(fs*0.62)-8,sp=1+0.25*(1-a);
  ctx.translate(SW/2,py);ctx.scale(sp,sp);
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*0.5;ctx.drawImage(glowSpr("#ff3d00"),-fs*3,-fs*1.4,fs*6,fs*2);ctx.restore();
  ctx.font="900 "+fs+"px system-ui";var mw=SW-(layout.safe?layout.safe.l+layout.safe.r:0)-48,tw=ctx.measureText(name).width+10;if(tw>mw){fs=Math.max(18,Math.floor(fs*mw/tw));ctx.font="900 "+fs+"px system-ui";} /* long titles shrink to fit the safe width */
  ctx.strokeStyle="rgba(24,4,0,0.95)";ctx.lineWidth=Math.max(6,Math.round(fs/6));ctx.strokeText(name,0,0);
  var g=ctx.createLinearGradient(0,-fs,0,0);cols=cols||["#fff8e1","#ffab40","#ff3d00"];g.addColorStop(0,cols[0]);g.addColorStop(0.55,cols[1]);g.addColorStop(1,cols[2]);ctx.fillStyle=g;ctx.fillText(name,0,0);
  if(sub){ctx.font="900 "+Math.round(fs*0.28)+"px system-ui";ctx.lineWidth=5;ctx.strokeText(sub,0,fs*0.44);ctx.fillStyle="#ffe0b2";ctx.fillText(sub,0,fs*0.44);}
  ctx.restore();
}
function w3DrawCine(){
  var C=W3B.cine;if(!C)return;var t=C.t,sc=layout.scale,end=C.k==="kid"?10:C.k==="ent"?9.6:10.4;
  var a=clamp(t/0.5,0,1)*(t>end-0.4?clamp((end-t)/0.4,0,1):1),hb=hellLetterbox(a),bsc=Math.min(1.5,Math.max(0.9,sc*0.9)),p=game.player;
  if(C.bub){var x,y,col;
    if(C.who===0){var ps=toScreen(p.x,p.y);x=ps.x;y=ps.y-w3SprH(1.05)-6*sc;col="#1565c0";}
    else if(C.who===1){var yx=C.k==="kid"?C.yx:game.boss?game.boss.x:p.x,yy=C.k==="kid"?C.yy:game.boss?game.boss.y:p.y,yl=C.k==="kid"?C.yl:0,ys2=toScreen(yx,yy);x=ys2.x;y=ys2.y-w3SprH(C.k==="kid"?0.85:1.0)-yl*sc-2*sc;col="#5d4037";}
    else{var K=C.k==="kid"?{x:C.kx,y:C.ky,lift:C.kl}:W3B.korv||{x:552,y:254,lift:0},ks=toScreen(K.x,K.y);x=ks.x;y=ks.y-w3SprH(2.6)*0.9-(K.lift||0)*sc;var fy=ks.y-(K.lift||0)*sc;col="#b71c1c";}
    var pop=C.bubT<0.15?0.6+0.4*(C.bubT/0.15):1;cabBubble(x,y,C.bub,bsc*(C.who===2?1.05:0.95),pop,col,{top:hb+6,bot:SH-hb-6,fy:C.who===2?fy:null});}
  if(C.flash>0){ctx.fillStyle=C.k==="win"?"rgba(255,250,230,"+clamp(C.flash,0,1)+")":"rgba(255,235,220,"+clamp(C.flash,0,1)+")";ctx.fillRect(0,0,SW,SH);}
  if(C.k==="kid"&&t>7.8){var ta=clamp((t-7.8)/0.4,0,1)*(t>9.6?clamp((10-t)/0.4,0,1):1);
    ctx.save();ctx.fillStyle="rgba(10,0,0,"+(0.45*ta)+")";ctx.fillRect(0,hb,SW,SH-hb*2);ctx.restore();
    w3NameCard("RESCATA A YOSHI","Korvath lo espera en el Templo del Abismo",ta,SH*0.32);}
  if(C.k==="ent"&&t>7.5){w3NameCard("YOSHI INFERNAL","EL MEJOR AMIGO… POSEÍDO",clamp((t-7.5)/0.3,0,1)*(t>9.2?clamp((9.6-t)/0.4,0,1):1),hb);}
  if(C.k==="win"&&t>7.8){var wa=clamp((t-7.8)/0.35,0,1)*(t>10?clamp((10.4-t)/0.4,0,1):1);
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.22*wa;var gl=ctx.createLinearGradient(0,hb,0,SH*0.55);gl.addColorStop(0,"#ffd54f");gl.addColorStop(0.5,"#ff6d00");gl.addColorStop(1,"rgba(255,61,0,0)");ctx.fillStyle=gl;ctx.fillRect(0,hb,SW,SH*0.55);ctx.restore();
    w3NameCard("¡TERCER MUNDO COMPLETADO!","YOSHI HA VUELTO A CASA",wa,hb,["#ffffff","#ffd54f","#ff8f00"]);}
  if(C.skip&&((C.k==="kid"&&t>0.4&&t<8.4)||(C.k==="ent"&&t>0.4&&t<6.5))){ctx.save();ctx.globalAlpha=0.6;ctx.font="12px system-ui";ctx.fillStyle="#fff";ctx.textAlign="right";ctx.fillText("Toca para saltar",SW-layout.safe.r-14,SH-8);ctx.restore();}
}
function w3DrawStory(){
  var S=W3B.story;if(!S)return;var t=S.t,i,sc=Math.min(SW/844,SH/390);
  var a=clamp(t/0.6,0,1);
  ctx.fillStyle="rgba(6,1,0,"+(0.6+0.36*a)+")";ctx.fillRect(0,0,SW,SH);
  /* embers drifting up */
  var spr=w3EmberSpr();for(i=0;i<34;i++){var sx=((i*97.3)%SW+Math.sin(t*0.7+i)*14),sy=SH-((t*(26+i%5*9)+i*53)%(SH+40))+20,r=(2+i%3)*sc;ctx.globalAlpha=a*(0.35+0.4*Math.abs(Math.sin(t*2+i)));ctx.drawImage(spr,sx-r*2,sy-r*2,r*4,r*4);}
  ctx.globalAlpha=1;
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.3*a;ctx.drawImage(glowSpr("#ff3d00"),SW*0.1,SH*0.15,SW*0.8,SH*0.7);ctx.restore();
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
  var t1=clamp((t-0.3)/0.5,0,1);if(t1>0){var fs1=Math.round(Math.min(30,SW*0.042)*1);ctx.globalAlpha=t1;ctx.font="900 "+fs1+"px system-ui";ctx.strokeStyle="#1a0400";ctx.lineWidth=6;ctx.strokeText("¡TERCER MUNDO COMPLETADO!",SW/2,SH*0.2);
    var g1=ctx.createLinearGradient(0,SH*0.2-fs1/2,0,SH*0.2+fs1/2);g1.addColorStop(0,"#ffffff");g1.addColorStop(1,"#ffb300");ctx.fillStyle=g1;ctx.fillText("¡TERCER MUNDO COMPLETADO!",SW/2,SH*0.2);}
  var word="¡RUMBO AL MUNDO 4!",t2=t-1.6;
  if(t2>0){var n=Math.min(word.length,Math.floor(t2/0.11)+1),shown=word.slice(0,n),fs2=Math.round(Math.min(92,SH*0.24,SW*0.12)),pu=t2<0.4?1.15-0.15*(t2/0.4):1+0.015*Math.sin(t*2.5);
    ctx.save();ctx.translate(SW/2,SH*0.48);ctx.scale(pu,pu);ctx.font="italic 900 "+fs2+"px Georgia,serif";var _fw=ctx.measureText(word).width;if(_fw>SW*0.88){fs2=Math.floor(fs2*SW*0.88/_fw);ctx.font="italic 900 "+fs2+"px Georgia,serif";}
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.45;ctx.drawImage(glowSpr("#ff6d00"),-fs2*3.2,-fs2*1.1,fs2*6.4,fs2*2.2);ctx.restore();
    ctx.strokeStyle="rgba(20,2,0,0.95)";ctx.lineWidth=12;var full=ctx.measureText(word).width,x0=-full/2,wNow=ctx.measureText(shown).width;ctx.textAlign="left";
    ctx.strokeText(shown,x0,0);var g2=ctx.createLinearGradient(0,-fs2*0.6,0,fs2*0.4);g2.addColorStop(0,"#fff8e1");g2.addColorStop(0.5,"#ff9100");g2.addColorStop(1,"#d50000");ctx.fillStyle=g2;ctx.fillText(shown,x0,0);
    if(n<word.length){ctx.globalAlpha=0.6+0.4*Math.sin(t*20);ctx.fillStyle="#ffd180";ctx.fillRect(x0+wNow+4,-fs2*0.35,fs2*0.08,fs2*0.6);}
    ctx.restore();}
  var t3=clamp((t-3.4)/0.6,0,1);if(t3>0){ctx.globalAlpha=t3;ctx.font="italic 600 "+Math.round(Math.min(16,SH*0.042))+"px system-ui";ctx.fillStyle="#ffccbc";ctx.strokeStyle="rgba(0,0,0,0.85)";ctx.lineWidth=4;
    var l1="Korvath ha escapado a su reino de fuego…",l2="y Yoshi nunca olvida a quien le hizo daño.";ctx.strokeText(l1,SW/2,SH*0.7);ctx.fillText(l1,SW/2,SH*0.7);ctx.strokeText(l2,SW/2,SH*0.7+22);ctx.fillText(l2,SW/2,SH*0.7+22);}
  if(t>4.6){ctx.globalAlpha=0.55+0.35*Math.sin(t*3);ctx.font="700 12px system-ui";ctx.fillStyle="#fff";ctx.fillText("Toca para continuar",SW/2,SH-layout.safe.b-16);}
  ctx.restore();
  /* Yoshi, safe, in the corner */
  if(t>3.4&&W3.spr.yoshi_cute_f){var M=W3_META.yoshi_cute_f,h=Math.min(SH*0.26,96),w=h*M.w/M.h,yx=SW-layout.safe.r-w*0.7-12,yy=SH-layout.safe.b-10,ya=clamp((t-3.4)/0.5,0,1);
    ctx.save();ctx.globalAlpha=ya;ctx.translate(yx,yy-Math.abs(Math.sin(t*5))*3);ctx.scale(-1,1);ctx.drawImage(W3.spr.yoshi_cute_f,-w*M.fx,-h*M.fy,w,h);ctx.restore();}
}
/* test hooks */
window.__w3b={state:function(){var b=game&&game.boss;return{st:game&&game.state,cine:W3B.cine&&W3B.cine.k,story:!!W3B.story,boss:b&&b.w3b?{k:b.w3b,hp:Math.round(b.hp),max:b.maxHp,ph:b.ph,st:b.st,x:b.x,y:b.y,dying:!!b.dying,cute:!!b.cute}:null,fx:W3B.fx.length,reward:W3B.reward,seen:PROF.cine&&{kid:PROF.cine.w3kid|0,ent:PROF.cine.w3ent|0}};},
  skip:function(){var C=W3B.cine;if(!C)return;if(C.k==="kid")w3KidEnd();else if(C.k==="ent")w3EntEnd();else if(C.k==="win")w3WinEnd();},
  storyEnd:function(){if(W3B.story){W3B.story.t=2;w3StoryEnd();}},setHp:function(f){var b=game.boss;if(b&&b.w3b)b.hp=b.maxHp*f;}};
