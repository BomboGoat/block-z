/* v24.0 — many new upgrade cards (Eric: "nuevas cartas de mejora, muchas más").
   - 9 general cards (every hero, every world),
   - 8 "Reino de las Nubes" cards that only show up in Capítulo 2 (w4only),
   - 11 Wajallo cards (8 regular + 3 signature cards Épica / Mítica / Legendaria).
   Numbers follow the v23.2 rarity rules (C232): numeric cards scale with rarity through C232_NUM, ability cards get
   the role bonus above their minimum rarity, so the card text is generated from the same table that is applied.
   All effects use pooled particles / cached glow sprites, no shadowBlur. */
var C24={fx:[],t:0};
var C24_DEFS=[
 /* ---------- general ---------- */
 {id:"c24_train",name:"Entrenamiento",icon:"🏋️",plus:["Daño","Vida"],minus:[]},
 {id:"c24_iron",name:"Piel de hierro",icon:"🛡️",flag:"c24Iron",once:1,minR:1,desc:"Recibes un 12% menos de daño",plus:["Defensa"],minus:[]},
 {id:"c24_grace",name:"Golpe de gracia",icon:"🗡️",flag:"c24Grace",once:1,minR:1,desc:"Los enemigos por debajo del 20% de vida reciben el doble de daño",plus:["Ejecución"],minus:[]},
 {id:"c24_streak",name:"Racha",icon:"🔥",flag:"c24Streak",once:1,minR:2,desc:"Cada baja seguida suma +3% de daño (hasta +30%); se pierde tras 2,5 s sin matar",plus:["Daño","Combo"],minus:[]},
 {id:"c24_roundshield",name:"Escudo de ronda",icon:"🔰",flag:"c24RoundShield",once:1,minR:1,desc:"Empiezas cada ronda con 4 s de escudo dorado",plus:["Defensa"],minus:[]},
 {id:"c24_reflex",name:"Reflejos",icon:"👟",flag:"c24Reflex",once:1,minR:0,desc:"Al recibir un golpe corres un 35% más rápido durante 1,5 s",plus:["Movilidad"],minus:[]},
 {id:"c24_brave",name:"Corazón valiente",icon:"❤️‍🔥",flag:"c24Brave",once:1,minR:2,desc:"Con menos del 35% de vida regeneras 4 de vida por segundo",plus:["Regen"],minus:[]},
 {id:"c24_overkill",name:"Sobrecarga",icon:"💢",flag:"c24Overkill",once:1,minR:2,desc:"Al matar, una descarga salta al enemigo más cercano (40% de la vida del caído)",plus:["Cadena","Daño"],minus:[]},
 {id:"c24_adren",name:"Adrenalina",icon:"💉",flag:"c24Adren",once:1,minR:1,desc:"Cada baja te da +15% de velocidad durante 2 s",plus:["Movilidad"],minus:[]},
 /* ---------- Reino de las Nubes (only in Capítulo 2) ---------- */
 {id:"c24_cloudstep",name:"Paso de nube",icon:"☁️",flag:"c24CloudStep",once:1,minR:0,w4only:1,desc:"+15% velocidad y la niebla rosa de los Hinchanubes ya no te frena",plus:["Movilidad"],minus:[]},
 {id:"c24_rod",name:"Pararrayos",icon:"⚡",flag:"c24Rod",once:1,minR:1,w4only:1,desc:"Los rayos de la tormenta no te dañan y cada uno cerca de ti carga un 10% tu Superataque",plus:["Defensa","Súper"],minus:[]},
 {id:"c24_halo",name:"Halo protector",icon:"😇",flag:"c24Halo",once:1,minR:2,w4only:1,desc:"Cada 8 s un halo bloquea el siguiente golpe",plus:["Defensa"],minus:[]},
 {id:"c24_wings",name:"Alas de querubín",icon:"🪽",flag:"c24Wings",once:1,minR:1,w4only:1,desc:"Esquivas 1 de cada 8 golpes (12%) y +8% velocidad",plus:["Evasión","Movilidad"],minus:[]},
 {id:"c24_rune",name:"Maestro rúnico",icon:"🔯",flag:"c24Rune",once:1,minR:1,w4only:1,desc:"Las runas del cielo se cargan el doble de rápido y se recargan en 12 s",plus:["Runas"],minus:[]},
 {id:"c24_rainbow",name:"Bendición del arcoíris",icon:"🌈",flag:"c24Rainbow",once:1,minR:1,w4only:1,desc:"Cada baja tiene un 10% de probabilidad de curarte un 6% de vida máxima",plus:["Curación"],minus:[]},
 {id:"c24_wrath",name:"Furia celestial",icon:"⛈️",flag:"c24Wrath",once:1,minR:3,fixedR:3,w4only:1,desc:"Cada 5 s un rayo del cielo cae sobre el enemigo más cercano",plus:["Rayos","Área"],minus:[]},
 {id:"c24_sacred",name:"Anillo sagrado",icon:"🪶",flag:"c24Sacred",once:1,minR:4,fixedR:4,w4only:1,desc:"Cada 4 s estalla a tu alrededor un anillo de plumas doradas que daña y empuja",plus:["Anillo","Empuje"],minus:[]},
 /* ---------- Wajallo ---------- */
 {id:"wj_fast",hero:"wajallo",name:"Manos rápidas",icon:"👊",flag:"wjFastHands",once:1,minR:0,desc:"El combo puño-puño-patada va un 18% más rápido",plus:["Cadencia"],minus:[]},
 {id:"wj_long",hero:"wajallo",name:"Brazos largos",icon:"💪",flag:"wjLongArm",once:1,minR:0,desc:"Tus golpes llegan un 25% más lejos",plus:["Alcance"],minus:[]},
 {id:"wj_wide",hero:"wajallo",name:"Golpe en arco",icon:"🌀",flag:"wjWide",once:1,minR:1,desc:"Tus golpes cubren un arco un 30% más ancho",plus:["Área"],minus:[]},
 {id:"wj_heavy",hero:"wajallo",name:"Patada de mula",icon:"🦵",flag:"wjHeavyKick",once:1,minR:1,desc:"La patada empuja un 45% más lejos y aturde más tiempo",plus:["Empuje","Aturdir"],minus:[]},
 {id:"wj_breath",hero:"wajallo",name:"Respiración de combate",icon:"🫁",flag:"wjBreath",once:1,minR:1,plus:["Curación"],minus:[]},
 {id:"wj_wave",hero:"wajallo",name:"Onda de choque",icon:"🌊",flag:"wjKickWave",once:1,minR:2,desc:"Cada patada lanza una onda que daña y empuja a los de detrás",plus:["Onda","Área"],minus:[]},
 {id:"wj_code",hero:"wajallo",name:"Código de lanzamiento",icon:"☢️",flag:"wjFastNuke",once:1,minR:2,desc:"La bomba nuclear se carga un 20% más rápido",plus:["Súper"],minus:[]},
 {id:"wj_mega",hero:"wajallo",name:"Megatón",icon:"💣",flag:"wjBigNuke",once:1,minR:3,desc:"La bomba nuclear hace un 25% más de daño a los jefes",plus:["Súper","Jefes"],minus:[]},
 {id:"hc_wajallo_e",hero:"wajallo",fixedR:3,once:1,minR:3,icon:"🥊",name:"Tormenta de puños",desc:"Cada 5 s lanzas 6 puñetazos fantasma a los zombis más cercanos",plus:["Ráfaga","Daño"],minus:[]},
 {id:"hc_wajallo_m",hero:"wajallo",fixedR:4,once:1,minR:4,icon:"🌪️",name:"Patada huracán",desc:"Cada 7 s giras con una patada de 360° que lanza lejos a todos a tu alrededor",plus:["Giro","Empuje"],minus:[]},
 {id:"hc_wajallo_l",hero:"wajallo",fixedR:5,once:1,minR:5,icon:"✈️",name:"Ataque aéreo táctico",desc:"Cada 9 s pides una bomba sobre el grupo más grande de zombis",plus:["Explosión","Área"],minus:[]}
];
C24_DEFS.forEach(function(d){if(d.id.indexOf("hc_")===0)d.flag=d.id;UPGRADE_DEFS.push(d);if(!d.hero)UPG_SHARED[d.id]=1;});
/* rarity tables (C232): numeric card + scaled core numbers */
C232_NUM.c24_train={k:"dmgP",b:0.12,k2:"hp",t2:[10,12,15,20,27,35],ex:["crit",[0.03,0.05,0.08]]};
C232_CORE.wj_breath={f:"wjComboHealV",b:0.04,cap:0.14,txt:function(v){return "Cada patada te cura un "+Math.round(v*100)+"% de vida máxima";}};
UPGRADE_DEFS.forEach(function(d){if(d.id==="c24_train"){d.c232kind=d.kind;d.c232stat=d.stat;}});
(function(){
  var _ua=upgAllowed;upgAllowed=function(d,hero){if(d&&d.w4only&&!(typeof WORLD!=="undefined"&&WORLD.cur===4))return 0;return _ua.apply(this,arguments);};
  var _au=applyUpgrade;
  applyUpgrade=function(p,def,ri){
    var r=_au.apply(this,arguments);
    if(def.id==="c24_iron")p.armorMul=(p.armorMul||1)*0.88;
    else if(def.id==="c24_cloudstep")p.speedMul=Math.min(2.6,(p.speedMul||1)*1.15);
    else if(def.id==="c24_wings"){p.evasion=Math.max(p.evasion||0,0.12);p.speedMul=Math.min(2.6,(p.speedMul||1)*1.08);}
    else if(def.id==="c24_halo"){p.c24HaloT=0;}
    else if(def.id==="hc_wajallo_e")p.c24PunchT=1.5;else if(def.id==="hc_wajallo_m")p.c24SpinT=2;else if(def.id==="hc_wajallo_l")p.c24AirT=2.5;
    else if(def.id==="c24_wrath")p.c24WrathT=2;else if(def.id==="c24_sacred")p.c24SacredT=1.5;
    return r;
  };
})();
/* ---------- combat hooks ---------- */
(function(){
  var _hz=hurtZombie;
  hurtZombie=function(z,dmg){
    var p=game&&game.player;
    if(p&&z&&!z.dead&&!z.dying&&dmg>0){var m=1;
      if(p.c24Grace&&!z.isBoss&&z.maxHp&&z.hp<z.maxHp*0.2)m*=2;
      if(p.c24Streak&&p.c24StreakN)m*=1+Math.min(0.3,p.c24StreakN*0.03);
      if(m!==1)arguments[1]=dmg*m;}
    return _hz.apply(this,arguments);
  };
  var _kz=killZombie;
  killZombie=function(z){
    var p=game&&game.player,was=z&&!z.dead&&!z.dying;
    var r=_kz.apply(this,arguments);
    if(!p||!was||!z.dying&&!z.dead)return r;
    var t=game.time||0;
    if(p.c24Streak){p.c24StreakN=Math.min(10,(p.c24StreakN|0)+1);p.c24StreakT=2.5;}
    if(p.c24Adren)p.c24AdrT=2;
    if(p.c24Rainbow&&Math.random()<0.1&&p.hp<p.maxHp){var h=Math.max(2,Math.round(p.maxHp*0.06));p.hp=Math.min(p.maxHp,p.hp+h);floatText(p.x,p.y-30,"+"+h,"#80deea");
      var cols=["#ef5350","#ffa726","#ffee58","#66bb6a","#42a5f5","#ab47bc"];for(var k=0;k<6;k++)addParticle(z.x,z.y-10,cols[k],0.7,rand(-60,60),rand(-90,-30),rand(3,5),3);}
    if(p.c24Overkill&&!C24.ok){var n=c24Nearest(z.x,z.y,90,z);if(n){C24.ok=1;try{hurtZombie(n,Math.min(140,(z.maxHp||40)*0.4),z.x,1);}finally{C24.ok=0;}C24.fx.push({k:"arc",x:z.x,y:z.y,x2:n.x,y2:n.y,t:0,max:0.25,s:(t*100)|0});}}
    return r;
  };
  var _hp=hurtPlayer;
  hurtPlayer=function(p,dmg){
    var pl=typeof p==="number"?game&&game.player:p;
    if(pl&&!(pl.invuln>0)&&game.state!=="countdown"&&game.state!=="boss_intro"){
      if(pl.c24RsT>0){floatText(pl.x,pl.y-26,"ESCUDO","#ffe082");return;}
      if(pl.c24Halo&&pl.c24HaloT<=0){pl.c24HaloT=8;pl.invuln=0.4;floatText(pl.x,pl.y-26,"¡HALO!","#fff59d");C24.fx.push({k:"halo",x:pl.x,y:pl.y,t:0,max:0.45});try{if(typeof w4Sfx==="function")w4Sfx("w4_chime",0.5);}catch(e){}return;}
    }
    var h0=pl?pl.hp:0,r=_hp.apply(this,arguments);
    if(pl&&pl.c24Reflex&&pl.hp<h0)pl.c24RefT=1.5;
    return r;
  };
  var _tsm=terrainSpeedMul;
  terrainSpeedMul=function(x,y){var m=_tsm.apply(this,arguments),p=game&&game.player;
    if(p&&x===p.x&&y===p.y){if(p.c24RefT>0)m*=1.35;if(p.c24AdrT>0)m*=1.15;if(p.c24CloudStep&&p.w4slow>(game.time||0))m/=0.55;}
    return m;};
  var _sw=startWave;startWave=function(){var r=_sw.apply(this,arguments);var p=game&&game.player;if(p&&p.c24RoundShield){p.c24RsT=4;}return r;};
})();
function c24Nearest(x,y,R,skip){var best=null,bd=R*R,zs=game.zombies,i,z,d;for(i=0;i<zs.length;i++){z=zs[i];if(z===skip||z.dead||z.dying||z.spawnT>0)continue;d=(z.x-x)*(z.x-x)+(z.y-y)*(z.y-y);if(d<bd){bd=d;best=z;}}return best;}
function c24Wdmg(p,k){var w=game.wave|0;return Math.round((k||1)*(16+w*5)*(p.damageMul||1));}
/* ---------- per-frame: timers, regen and the periodic signature effects ---------- */
function c24Tick(dt){
  var p=game.player;if(!p||p.dead)return;C24.t+=dt;
  if(p.c24StreakT>0){p.c24StreakT-=dt;if(p.c24StreakT<=0)p.c24StreakN=0;}
  if(p.c24AdrT>0)p.c24AdrT-=dt;if(p.c24RefT>0)p.c24RefT-=dt;if(p.c24RsT>0)p.c24RsT-=dt;
  if(p.c24Halo&&p.c24HaloT>0)p.c24HaloT-=dt;
  if(p.c24Brave&&p.hp>0&&p.hp<p.maxHp*0.35)p.hp=Math.min(p.maxHp,p.hp+4*dt);
  var zs=game.zombies,i,z,n;
  if(p.hc_wajallo_e){p.c24PunchT-=dt;if(p.c24PunchT<=0){var list=[];for(i=0;i<zs.length;i++){z=zs[i];if(!z.dead&&!z.dying&&!(z.spawnT>0)&&dist(z.x,z.y,p.x,p.y)<170)list.push(z);}
      if(list.length){p.c24PunchT=5;list.sort(function(a,b){return dist(a.x,a.y,p.x,p.y)-dist(b.x,b.y,p.x,p.y);});
        for(i=0;i<6;i++){z=list[i%list.length];C24.fx.push({k:"punch",z:z,x:p.x,y:p.y,t:-i*0.07,max:0.32,dmg:Math.round((p.wjDmg||19)*1.3*(p.damageMul||1)),done:0});}
        try{if(typeof wjSnd==="function")wjSnd("jab");}catch(e){}}else p.c24PunchT=0.5;}}
  if(p.hc_wajallo_m){p.c24SpinT-=dt;if(p.c24SpinT<=0){n=c24Nearest(p.x,p.y,90);if(n){p.c24SpinT=7;var R=88,dm=c24Wdmg(p,4);
        for(i=0;i<zs.length;i++){z=zs[i];if(z.dead||z.dying)continue;var d=dist(z.x,z.y,p.x,p.y);if(d>R+z.r)continue;hurtZombie(z,z.isBoss?dm*0.5:dm,p.x,1);
          if(!z.isBoss&&typeof zKnock==="function")zKnock(z,{knock:420,vx:z.x-p.x,vy:z.y-p.y});if(!z.isBoss)z.stun=Math.max(z.stun||0,0.6);}
        C24.fx.push({k:"spin",x:p.x,y:p.y,t:0,max:0.5,R:R});shake(5);if(typeof markAttack==="function")markAttack(p,"kick",0.3);try{if(typeof wjSnd==="function")wjSnd("kick");}catch(e){}}else p.c24SpinT=0.5;}}
  if(p.hc_wajallo_l){p.c24AirT-=dt;if(p.c24AirT<=0){var best=null,bc=0;for(i=0;i<zs.length;i+=1){z=zs[i];if(z.dead||z.dying||z.spawnT>0||dist(z.x,z.y,p.x,p.y)>260)continue;var c=0;for(var j=0;j<zs.length;j++){var q=zs[j];if(!q.dead&&!q.dying&&dist(q.x,q.y,z.x,z.y)<70)c++;}if(c>bc){bc=c;best=z;}}
      if(best){p.c24AirT=9;C24.fx.push({k:"air",x:best.x,y:best.y,t:0,max:1.0,dmg:c24Wdmg(p,6),boom:0});}else p.c24AirT=1;}}
  if(p.c24Wrath&&typeof w4Strike==="function"&&WORLD.cur===4){p.c24WrathT-=dt;if(p.c24WrathT<=0){n=c24Nearest(p.x,p.y,240);if(n){p.c24WrathT=5;var s=w4Strike(n.x,n.y,30,0.45,0,{hz:1});s.safe=1;}else p.c24WrathT=0.6;}}
  if(p.c24Sacred){p.c24SacredT-=dt;if(p.c24SacredT<=0){n=c24Nearest(p.x,p.y,95);if(n){p.c24SacredT=4;var dm2=c24Wdmg(p,2.5);
        for(i=0;i<zs.length;i++){z=zs[i];if(z.dead||z.dying)continue;var d2=dist(z.x,z.y,p.x,p.y);if(d2>95+z.r)continue;hurtZombie(z,z.isBoss?dm2*0.5:dm2,p.x,1);if(!z.isBoss&&d2>1)moveWithSlide(z,(z.x-p.x)/d2*26,(z.y-p.y)/d2*26);}
        C24.fx.push({k:"sacred",x:p.x,y:p.y,t:0,max:0.55});try{if(typeof w4Sfx==="function")w4Sfx("w4_harp",0.45);}catch(e){}}else p.c24SacredT=0.5;}}
  /* fx */
  for(i=C24.fx.length-1;i>=0;i--){var o=C24.fx[i];o.t+=dt;
    if(o.k==="punch"&&!o.done&&o.t>=0.12){o.done=1;z=o.z;if(z&&!z.dead&&!z.dying){hurtZombie(z,o.dmg,p.x,1);if(!z.isBoss&&typeof zKnock==="function")zKnock(z,{knock:120,vx:z.x-p.x,vy:z.y-p.y});o.hx=z.x;o.hy=z.y;
        for(var k2=0;k2<3;k2++)addParticle(z.x,z.y-14,k2%2?"#fff59d":"#ffffff",0.25,rand(-90,90),rand(-90,10),rand(2,4),3);}}
    if(o.k==="air"&&!o.boom&&o.t>=o.max){o.boom=1;explodeAt(o.x,o.y,74,o.dmg,{friendly:1,knock:300});shake(9);try{sfx("explode");}catch(e){}
      for(var k3=0;k3<10;k3++)addParticle(o.x+rand(-20,20),o.y,k3%2?"#ffb74d":"#757575",0.9,rand(-60,60),rand(-160,-40),rand(5,9),3);o.max+=0.5;}
    if(o.t>=o.max&&(o.k!=="air"||o.boom))C24.fx.splice(i,1);
  }
}
/* ---------- drawing ---------- */
function c24DrawGround(){
  var sc=layout.scale,ys=CFG.YSCALE,i,o,s,p=game.player;
  for(i=0;i<C24.fx.length;i++){o=C24.fx[i];
    if(o.k==="air"&&!o.boom){s=toScreen(o.x,o.y);var u=clamp(o.t/1.0,0,1),R=74*sc;ctx.save();ctx.globalAlpha=0.35+0.4*u;ctx.strokeStyle="#ff5252";ctx.lineWidth=2*sc;ctx.setLineDash([6*sc,4*sc]);ctx.beginPath();ctx.ellipse(s.x,s.y,R,R*ys,0,0,7);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle="rgba(255,82,82,0.22)";ctx.beginPath();ctx.ellipse(s.x,s.y,R*u,R*u*ys,0,0,7);ctx.fill();
      ctx.strokeStyle="#ff8a80";ctx.lineWidth=1.5*sc;ctx.beginPath();ctx.moveTo(s.x-10*sc,s.y);ctx.lineTo(s.x+10*sc,s.y);ctx.moveTo(s.x,s.y-7*sc);ctx.lineTo(s.x,s.y+7*sc);ctx.stroke();ctx.restore();}
  }
  if(p&&p.c24RsT>0&&!p.dead){s=toScreen(p.x,p.y);var a=Math.min(1,p.c24RsT)*(0.5+0.2*Math.sin(C24.t*10));ctx.save();ctx.globalAlpha=a;ctx.strokeStyle="#ffd54f";ctx.lineWidth=2.5*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,20*sc,20*sc*ys,0,0,7);ctx.stroke();ctx.restore();}
}
function c24DrawOver(){
  var sc=layout.scale,ys=CFG.YSCALE,i,o,s,p=game.player;
  for(i=0;i<C24.fx.length;i++){o=C24.fx[i];
    if(o.k==="punch"&&o.done&&o.hx!=null){s=toScreen(o.hx,o.hy);var u=clamp((o.t-0.12)/0.2,0,1);if(u>=1)continue;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-u);var g=(14+18*u)*sc;ctx.drawImage(glowSpr("#ffe082"),s.x-g,s.y-16*sc-g,g*2,g*2);
      ctx.strokeStyle="#ffffff";ctx.lineWidth=2*sc;ctx.beginPath();for(var k=0;k<6;k++){var aa=k*1.047+o.t*3;ctx.moveTo(s.x+Math.cos(aa)*g*0.4,s.y-16*sc+Math.sin(aa)*g*0.4);ctx.lineTo(s.x+Math.cos(aa)*g*0.9,s.y-16*sc+Math.sin(aa)*g*0.9);}ctx.stroke();ctx.restore();}
    else if(o.k==="punch"&&!o.done&&o.t>=0&&o.z){var s0=toScreen(p.x,p.y),s1=toScreen(o.z.x,o.z.y),u2=clamp(o.t/0.12,0,1);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.7;var fx=s0.x+(s1.x-s0.x)*u2,fy=s0.y-18*sc+(s1.y-s0.y)*u2;ctx.drawImage(glowSpr("#ffcc80"),fx-9*sc,fy-9*sc,18*sc,18*sc);ctx.restore();}
    else if(o.k==="spin"){s=toScreen(o.x,o.y);var u3=o.t/o.max,R=o.R*sc*(0.3+0.7*u3);ctx.save();ctx.globalAlpha=(1-u3)*0.9;ctx.strokeStyle="#e0f7fa";ctx.lineWidth=(8*(1-u3)+2)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y-6*sc,R,R*ys,0,o.t*20,o.t*20+4.5);ctx.stroke();ctx.strokeStyle="#ffffff";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y-6*sc,R*0.8,R*0.8*ys,0,o.t*20+2,o.t*20+5.5);ctx.stroke();ctx.restore();}
    else if(o.k==="sacred"){s=toScreen(o.x,o.y);var u4=o.t/o.max,R4=95*sc*(0.2+0.8*Math.sqrt(u4));ctx.save();ctx.globalAlpha=(1-u4);ctx.strokeStyle="#ffd54f";ctx.lineWidth=(6*(1-u4)+1.5)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,R4,R4*ys,0,0,7);ctx.stroke();
      if(typeof w4FeatherSpr==="function")for(var f=0;f<10;f++){var fa=f*0.628+u4*1.5;ctx.save();ctx.translate(s.x+Math.cos(fa)*R4,s.y+Math.sin(fa)*R4*ys-10*sc);ctx.rotate(fa);ctx.drawImage(w4FeatherSpr(),-8*sc,-3*sc,16*sc,6*sc);ctx.restore();}ctx.restore();}
    else if(o.k==="halo"){s=toScreen(o.x,o.y);var u5=o.t/o.max;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1-u5;var g5=(26+30*u5)*sc;ctx.drawImage(glowSpr("#fff59d"),s.x-g5,s.y-24*sc-g5,g5*2,g5*2);ctx.restore();}
    else if(o.k==="arc"){var a0=toScreen(o.x,o.y),a1=toScreen(o.x2,o.y2),u6=o.t/o.max;ctx.save();ctx.globalAlpha=1-u6;ctx.globalCompositeOperation="lighter";ctx.strokeStyle="#b388ff";ctx.lineWidth=3*sc;ctx.beginPath();ctx.moveTo(a0.x,a0.y-14*sc);var mx=(a0.x+a1.x)/2+((o.s%7)-3)*3*sc,my=(a0.y+a1.y)/2-20*sc;ctx.lineTo(mx,my);ctx.lineTo(a1.x,a1.y-14*sc);ctx.stroke();ctx.strokeStyle="#fff";ctx.lineWidth=1*sc;ctx.stroke();ctx.restore();}
  }
  /* halo ready indicator over the hero */
  if(p&&p.c24Halo&&!p.dead&&p.c24HaloT<=0&&(game.state==="playing"||game.state==="pause")){s=toScreen(p.x,p.y);var hs=(p.scale||1);ctx.save();ctx.globalAlpha=0.7+0.2*Math.sin(C24.t*4);ctx.strokeStyle="#fff176";ctx.lineWidth=2*sc;ctx.beginPath();ctx.ellipse(s.x,s.y-44*sc*hs,9*sc,3*sc,0,0,7);ctx.stroke();ctx.restore();}
}
(function(){
  var _pre=hellPreUpdate;hellPreUpdate=function(dt){if(game&&game.player&&game.state==="playing")c24Tick(dt);return _pre.apply(this,arguments);};
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(game&&game.player)c24DrawGround();return r;};
  var _hds=hellDrawScreen;hellDrawScreen=function(){if(game&&game.player&&(game.state==="playing"||game.state==="pause"))c24DrawOver();return _hds.apply(this,arguments);};
  var _sg=startGame;startGame=function(){C24.fx=[];return _sg.apply(this,arguments);};
})();
window.__c24={defs:function(){return C24_DEFS.map(function(d){return d.id;});},fx:function(){return C24.fx.length;}};
