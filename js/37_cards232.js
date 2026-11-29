/* v23.2 (CVBZ-12): rarity means real value.
   - Numeric cards: value = base × RM[rarity] (Común ×1 … Legendaria ×3.5), rounded to readable numbers.
   - "set" stats (crit, regen, lifesteal, crit damage) now STACK instead of overwriting (a common card could
     downgrade an epic one; a common "Golpe letal" even made crits weaker than the default ×2).
   - Épica and above add a real extra effect (e.g. Mítica Vitalidad also regenerates).
   - Flag/ability cards: a few have their core number scaled (Cazajefes, Vampirismo letal, Segundo aire, Carga y
     Superataque rápido, Imán XP); every ability card above its minimum rarity also gets a rarity bonus.
   - The card text is generated from the SAME table that is applied, so text == effect (checked by the audit). */
var C232={RM:[1,1.25,1.5,2,2.7,3.5],off:0};
/* stat formatters */
var C232_FMT={
  dmgP:function(v){return "+"+Math.round(v*100)+"% daño";},
  cdP:function(v){return "+"+Math.round(v*100)+"% cadencia";},
  spdP:function(v){return "+"+Math.round(v*100)+"% velocidad";},
  rngP:function(v){return "+"+Math.round(v*100)+"% alcance";},
  xpP:function(v){return "+"+Math.round(v*100)+"% XP";},
  hp:function(v){return "+"+v+" vida máx";},
  heal:function(v){return "cura "+v+" de vida";},
  regen:function(v){return "+"+(+v.toFixed(1))+" vida/s";},
  crit:function(v){return "+"+Math.round(v*100)+"% crítico";},
  critMul:function(v){return "+×"+(+v.toFixed(2))+" daño crítico";},
  ls:function(v){return "+"+Math.round(v*100)+"% robavida";},
  luck:function(v){return "+"+v+" suerte";},
  shots:function(v){return "+"+v+" proyectil"+(v>1?"es":"");}
};
/* apply one stat delta to a player */
function c232Stat(p,k,v){
  if(k==="dmgP")p.damageMul=(p.damageMul||1)*(1+v);
  else if(k==="cdP"){p.cdMul=(p.cdMul||1)*(1-v);p.fireCooldown=Math.max(0.08,p.fireCooldown*(1-v));}
  else if(k==="spdP")p.speedMul=(p.speedMul||1)*(1+v);
  else if(k==="rngP")p.rangeMul=(p.rangeMul||1)*(1+v);
  else if(k==="xpP")p.xpMul=(p.xpMul||1)*(1+v);
  else if(k==="hp"){p.maxHp+=v;p.hp=Math.min(p.maxHp,p.hp+v);}
  else if(k==="heal")p.hp=Math.min(p.maxHp,p.hp+v);
  else if(k==="regen")p.regen=(p.regen||0)+v;
  else if(k==="crit")p.critChance=Math.min(0.9,(p.critChance||0)+v);
  else if(k==="critMul")p.critMul=Math.min(8,(p.critMul||2)+v);
  else if(k==="ls")p.lifesteal=Math.min(0.5,(p.lifesteal||0)+v);
  else if(k==="luck")p.luck=(p.luck||0)+v;
  else if(k==="shots")p.extraShots=(p.extraShots||0)+v;
}
function c232Round(k,v){
  if(k==="hp"||k==="heal")return v>=40?Math.round(v/5)*5:Math.round(v);
  if(k==="luck"||k==="shots")return Math.round(v);
  if(k==="regen")return Math.round(v*10)/10;
  if(k==="critMul")return Math.round(v*10)/10;
  return Math.round(v*100)/100;
}
/* numeric cards: main stat + base (value at Común), optional fixed per-tier table, and Épica/Mítica/Legendaria extras */
var C232_NUM={
  dmg:{k:"dmgP",b:0.20,ex:["crit",[0.05,0.08,0.12]]},
  firerate:{k:"cdP",b:0.12,ex:["dmgP",[0.06,0.10,0.15]]},
  hp:{k:"hp",b:30,ex:["regen",[1,2,3]]},
  heal:{k:"heal",b:45,ex:["hp",[15,25,40]]},
  speed:{k:"spdP",b:0.12,ex:["hp",[10,20,30]]},
  multishot:{k:"shots",t:[1,1,2,2,3,3],k2:"dmgP",t2:[0,0.05,0.05,0.10,0.10,0.20]},
  bulletStorm:{k:"shots",t:[1,1,1,2,2,2],k2:"dmgP",t2:[0,0.05,0.10,0.10,0.15,0.25]},
  luck:{k:"luck",b:5,ex:["crit",[0.03,0.05,0.08]]},
  lifesteal:{k:"ls",b:0.08,ex:["hp",[15,25,40]]},
  regen:{k:"regen",b:2.5,ex:["hp",[15,25,40]]},
  crit:{k:"crit",b:0.12,ex:["critMul",[0.2,0.3,0.5]]},
  critDmg:{k:"critMul",b:0.4,ex:["crit",[0.04,0.06,0.10]]},
  range:{k:"rngP",b:0.25,ex:["dmgP",[0.05,0.08,0.12]]},
  heavy:{k:"dmgP",b:0.30,pen:"disparas un 15% más lento",ex:["crit",[0.04,0.06,0.10]]},
  swift:{k:"spdP",b:0.18,pen:"−10 vida máx",ex:["regen",[1,1.5,2]]},
  fortress:{k:"hp",b:60,pen:"−10% velocidad",ex:["regen",[1,2,3]]},
  xpBoost:{k:"xpP",b:0.20,ex:["luck",[2,3,5]]}
};
/* ability cards whose core number scales (value at the card's minimum rarity, cap) */
var C232_CORE={hunter:{f:"hunterV",b:0.18,cap:0.8,txt:function(v){return "+"+Math.round(v*100)+"% daño a jefes";}},
  vampKill:{f:"vampKillV",b:0.06,cap:0.2,txt:function(v){return "Cúrate un "+Math.round(v*100)+"% de vida máxima al matar";}},
  secondWind:{f:"secondWindV",b:0.20,cap:0.75,txt:function(v){return "Al terminar una ronda recuperas un "+Math.round(v*100)+"% de vida";}},
  superCharge:{f:"superChargeV",b:0.35,cap:1.2,txt:function(v){return "El Superataque se carga un "+Math.round(v*100)+"% más rápido";}},
  superCD:{f:"superCDV",b:0.25,cap:0.5,txt:function(v){return "El Superataque cuesta un "+Math.round(v*100)+"% menos";}},
  magnet:{f:"xpMagnetV",b:0.25,cap:1,txt:function(v){return "Ganas un "+Math.round(v*100)+"% más de XP por baja";}}};
/* rarity bonus for ability cards above their minimum rarity, by role */
var C232_BON={atk:[["dmgP",[0,0.05,0.10,0.15,0.22,0.30]],["crit",[0,0,0,0.03,0.05,0.08]]],
  def:[["hp",[0,10,20,30,45,60]],["regen",[0,0,0,1,1.5,2]]],
  util:[["spdP",[0,0.04,0.07,0.10,0.14,0.18]],["crit",[0,0,0,0.03,0.05,0.08]]]};
var C232_DEFTAG={Vida:1,Defensa:1,Armadura:1,"Curación":1,Revivir:1,"Evasión":1,Regen:1,Vampirismo:1,"Refleja daño":1,"Vida máx":1};
var C232_UTILTAG={Movilidad:1,Dash:1,XP:1,Suerte:1,Agilidad:1,Rareza:1};
function c232Role(d){var t=d.plus||[],i,def=0,ut=0;for(i=0;i<t.length;i++){if(C232_DEFTAG[t[i]])def++;if(C232_UTILTAG[t[i]])ut++;}return def?"def":ut?"util":"atk";}
function c232Ability(d){return !C232_NUM[d.id]&&d.fixedR==null&&!d.weapon&&d.kind!=="wpnUp"&&!d.fixed&&(d.flag||d.custom||d.once||(d.hero&&!d.kind));}
/* the effect list (what the card text shows and what is applied on top of the base card) */
function c232Fx(d,ri){
  var RM=C232.RM,fx=[],N=C232_NUM[d.id],i;
  if(N){
    var v=N.t?N.t[ri]:c232Round(N.k,N.b*RM[ri]);fx.push({k:N.k,v:v,main:1});
    if(N.k2&&N.t2[ri])fx.push({k:N.k2,v:N.t2[ri]});
    if(N.ex&&ri>=3)fx.push({k:N.ex[0],v:N.ex[1][ri-3],extra:1});
    return fx;
  }
  if(!c232Ability(d))return fx;
  var mr=d.minR||0;
  var C=C232_CORE[d.id];if(C){fx.push({core:C,v:Math.min(C.cap,Math.round(C.b*RM[ri]/RM[mr]*100)/100),main:1});}
  if(ri>mr||ri>=3){var B=C232_BON[c232Role(d)];for(i=0;i<B.length;i++){var bv=B[i][1][ri];if(bv)fx.push({k:B[i][0],v:bv,bonus:1});}}
  return fx;
}
/* exact texts for ability cards whose numbers are fixed (taken from applyUpgrade) */
var C232_TXT={giant:"+25% daño y +40 vida máx (más grande), pero −12% velocidad",dwarf:"+20% velocidad y 12% de esquiva (más pequeño), pero −10% daño",
  crystal:"+60% daño, pero −35 vida máx",tanky:"+70 vida máx y −25% daño recibido, pero −15% velocidad y −10% cadencia",
  ninja:"+25% velocidad y crítico mínimo del 18%, pero −25 vida máx",vampBat:"Robavida mínimo del 10% y +12% velocidad, pero −20 vida máx",
  glass:"+80% daño, pero −40% vida máx y +15% daño recibido",shadow:"Esquivas 1 de cada 5 golpes (20%), pero −10% daño",
  luckyCharm:"+2 suerte y +8% crítico",turboDash:"El dash recorre un 35% más",fireAura:"Quemas a los enemigos cercanos, pero −15 vida máx",
  hero_slash:"El cuchillo llega un 30% más lejos"};
/* numeric defs: neutralise the old tier path (we apply everything ourselves) */
UPGRADE_DEFS.forEach(function(d){if(C232_NUM[d.id]){d.c232kind=d.kind;d.c232stat=d.stat;}});
(function(){
  var _bu=buildUpgradeCard,_au=applyUpgrade;
  buildUpgradeCard=function(def,ri){
    var card=_bu.apply(this,arguments);if(C232.off)return card;
    var fx=c232Fx(def,ri),N=C232_NUM[def.id];card.fx=fx;card.bonus=[];
    if(N){var m=fx[0],parts=[C232_FMT[m.k](m.v)];for(var i=1;i<fx.length;i++)if(!fx[i].extra)parts.push(C232_FMT[fx[i].k](fx[i].v));
      var hh=(game&&game.player&&game.player.hero)||"classic",lead=def.descH&&def.descH[hh]?def.descH[hh]+": ":"";
      card.desc=lead+parts.join(" y ")+(m.k==="hp"?" (y te cura lo mismo)":"")+(N.pen?", pero "+N.pen:"");
      fx.forEach(function(f){if(f.extra)card.bonus.push(RARITIES[ri].name+": "+C232_FMT[f.k](f.v));});}
    else{if(C232_TXT[def.id])card.desc=C232_TXT[def.id];fx.forEach(function(f){if(f.core)card.desc=f.core.txt(f.v);});
      var bl=fx.filter(function(f){return f.bonus;}).map(function(f){return C232_FMT[f.k](f.v);});
      if(bl.length)card.bonus.push(RARITIES[ri].name+": "+bl.join(" · "));}
    return card;
  };
  applyUpgrade=function(p,def,ri){
    if(C232.off)return _au.apply(this,arguments);
    if(p.critMul==null)p.critMul=2;
    var N=C232_NUM[def.id],r;
    if(N){var k0=def.kind,s0=def.stat,t0=def.tiers;def.kind="c232";def.stat=null;def.tiers=null;
      try{r=_au.call(this,p,def,ri);}finally{def.kind=k0;def.stat=s0;def.tiers=t0;}}
    else r=_au.apply(this,arguments);
    var fx=c232Fx(def,ri);
    if(!C232.fxOff)fx.forEach(function(f){if(f.core)p[f.core.f]=f.v;else c232Stat(p,f.k,f.v);});
    p.speedMul=Math.min(2.6,p.speedMul||1);
    return r;
  };
})();
/* bonus lines on the card face (rarity colour, just under the description) */
function c232DrawBonus(up,R,y,w,h,ip){
  var by=Math.min(y+17,h/2-ip-26-(up.bonus.length-1)*13);ctx.save();ctx.textAlign="center";ctx.font="800 10.5px system-ui";
  for(var i=0;i<up.bonus.length;i++){ctx.fillStyle=R.glow;wrapTextH("✦ "+up.bonus[i],0,by+i*13,w-16,12);}ctx.restore();
}
