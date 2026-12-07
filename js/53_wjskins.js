/* v24.3 — WAJALLO OUTFITS: 16 painted skins (4 poses each: idle, jab, cross, kick) in the same painted-skin pipeline as
   the other heroes (REAL_SKINS → assets/spr/skins/<pose>_<id>.webp, loaded once, drawn straight from the cached image).
   Unlocks reuse the existing rules: level, 🪙 coins, 💎 shop gems + 🧩 chest pieces, chest-exclusive, and one reward
   for finishing Capítulo 2. Mythic/legendary outfits also tint the punch impacts and the nuke's fireball.
   Nothing here changes the profile shape (only new PROF.own / PROF.pieces keys), so no save migration is needed. */
var WJ_POSES=["wajallo_f","wajallo_jab_f","wajallo_cross_f","wajallo_kick_f"];
var WJ_SKINS=[
 {id:"artico",name:"Camuflaje Ártico",rar:"comun",lv:12,pc:10},
 {id:"desierto",name:"Tormenta del Desierto",rar:"comun",cost:500,pc:10},
 {id:"urbano",name:"Noche Urbana",rar:"comun",cost:800,pc:10},
 {id:"boxeador",name:"Boxeador Callejero",rar:"rara",cost:1500,pc:10},
 {id:"navidad",name:"Navidad",rar:"rara",gem:60,pc:10},
 {id:"halloween",name:"Calabaza Maldita",rar:"rara",gem:60,pc:10},
 {id:"pirata",name:"Corsario",rar:"rara",gem:60,pc:10},
 {id:"ninja",name:"Ninja Sombra",rar:"epica",gem:120,pc:15},
 {id:"samurai",name:"Ronin",rar:"epica",gem:120,pc:15},
 {id:"astronauta",name:"Astronauta",rar:"epica",gem:120,pc:15},
 {id:"guardia",name:"Guardia Real",rar:"epica",gem:120,pc:15},
 {id:"cyber",name:"Cyber Neón",rar:"mitica",gem:200,pc:20},
 {id:"lava",name:"General de Lava",rar:"mitica",gem:200,pc:20},
 {id:"zombi",name:"Wajallo Zombi",rar:"mitica",ex:1,pc:20},
 {id:"dorado",name:"Comandante Dorado",rar:"legendaria",gem:320,pc:30},
 {id:"paladin",name:"Paladín de las Nubes",rar:"legendaria",cap2:1,pc:30}];
/* impact / nuke colours for the rare outfits: g = glow, s = spark stroke, p = particles, n = nuke fireball, r = shockwave */
var WJ_SKFX={
 cyber:{g:"#40f0ff",s:"#e0ffff",p:["#e0ffff","#00e5ff"],n:"#00e5ff",r:"#b2ffff"},
 lava:{g:"#ff7a1a",s:"#ffe0b2",p:["#ffd27a","#ff5a1a"],n:"#ff5a1a",r:"#ffcc80"},
 zombi:{g:"#9cff3a",s:"#eaffc8",p:["#ccff90","#64dd17"],n:"#76ff03",r:"#ccff90"},
 dorado:{g:"#ffd54f",s:"#fffde7",p:["#fff59d","#ffc107"],n:"#ffc107",r:"#fff3c0"},
 paladin:{g:"#80d8ff",s:"#ffffff",p:["#ffffff","#ffe58a"],n:"#8fc8ff",r:"#e1f5fe"}};
(function(){
  if(typeof SKINS==="undefined")return;
  SKINS.wajallo=[{id:"orig",name:"Original"}];
  WJ_SKINS.forEach(function(d){
    var R=REAL_SKINS[d.id]||(REAL_SKINS[d.id]={});WJ_POSES.forEach(function(n){R[n]=1;});
    var s={id:d.id,name:d.name,real:1,rar:d.rar,pc:d.pc,nw:1};
    ["lv","cost","gem","ex","cap2"].forEach(function(k){if(d[k]!=null)s[k]=d[k];});
    SKINS.wajallo.push(s);});
  /* Capítulo 2 reward: owned once the chapter has been finished (also for players who finished it before v24.3) */
  var _ur=unlockedReq;unlockedReq=function(it,key){if(it&&it.cap2){if(key&&PROF&&PROF.own[key])return 1;return wjCap2Done()?1:0;}return _ur.apply(this,arguments);};
  /* while Wajallo is still locked none of his outfits drop from chests or show up in the shop */
  var _lr=lockedRealSkins;lockedRealSkins=function(){return _lr.apply(this,arguments).filter(function(s){if(s.hero!=="wajallo")return true;var d=skinDef(s.hero,s.id);return wjUnlocked()&&!(d&&d.cap2);});};
  var _gs=gemSkins;gemSkins=function(){return _gs.apply(this,arguments).filter(function(q){return q.hero!=="wajallo"||wjUnlocked();});};
  /* the painted outfit replaces each pose sprite (Wajallo's own artEntry bypasses the generic tint step) */
  var _ae=artEntry;artEntry=function(look,dir,pose){var e=_ae.apply(this,arguments);
    if(e&&look&&look.hero==="wajallo"&&look.tint&&REAL_SKINS[look.tint]&&REAL_SKINS[look.tint][e.name]){var im=artTint(e.name,e.img,look.tint);if(im)e={img:im,meta:e.meta,flip:e.flip,key:e.key,name:e.name};}
    return e;};
  /* warm all 4 poses of the equipped outfit when a run starts so the first punch never shows the base sprite */
  var _ah=applyHero;applyHero=function(p,id){var r=_ah.apply(this,arguments);if(id==="wajallo"){try{var sk=equippedSkin("wajallo");if(sk!=="orig")skinWarm("wajallo",sk);}catch(e){}}return r;};
  var _ma=menuAction;menuAction=function(h){
    var st=game&&game.state,id=h&&h.id;
    if(st==="heroes"&&id&&id.indexOf("skin")===0&&!/^skin_/.test(id)&&HEROES[MENU.heroIdx]&&HEROES[MENU.heroIdx].id==="wajallo"){
      var sk=SKINS.wajallo[h.data];if(sk&&sk.real)skinWarm("wajallo",sk.id);
      if(sk&&sk.cap2&&!skinOk("wajallo",sk)){MENU.previewSkin={hero:"wajallo",id:sk.id};menuToast("🏆 Completa el Capítulo 2 para conseguirlo (vista previa)","#80d8ff");return;}}
    return _ma.apply(this,arguments);};
  if(typeof w4EndEnd==="function"){var _we=w4EndEnd;w4EndEnd=function(){var r=_we.apply(this,arguments);try{wjCap2Grant();}catch(e){}return r;};}
})();
function wjCap2Done(){try{return !!(PROF&&PROF.cine&&PROF.cine.w4end>0);}catch(e){return false;}}
function wjCap2Grant(){var key="skin:wajallo:paladin";if(!PROF||PROF.own[key]||!wjCap2Done())return;PROF.own[key]=1;PROF.newSkin=PROF.newSkin||{};PROF.newSkin.wajallo=1;profSave();
  try{menuToast("👕 ¡Nuevo aspecto: Paladín de las Nubes para Wajallo!","#80d8ff");}catch(e){}}
function wjFx(){try{var p=game&&game.player;return p&&p.hero==="wajallo"&&p.look&&WJ_SKFX[p.look.tint]||null;}catch(e){return null;}}
/* tinted fireball for the nuke (one cached canvas per outfit) */
function wjCloudSprT(){var F=wjFx();if(!F)return wjCloudSpr();var k="cloud_"+F.n,c=WJ.cache[k];if(c)return c;var b=wjCloudSpr();
  c=document.createElement("canvas");c.width=b.width;c.height=b.height;var g=c.getContext("2d");g.drawImage(b,0,0);
  g.globalCompositeOperation="multiply";g.fillStyle=F.n;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation="screen";g.globalAlpha=0.35;g.drawImage(b,0,0);
  g.globalAlpha=1;g.globalCompositeOperation="destination-in";g.drawImage(b,0,0);WJ.cache[k]=c;return c;}
window.__wjsk={list:function(){return SKINS.wajallo.map(function(s){return{id:s.id,name:s.name,rar:s.rar,ok:skinOk("wajallo",s),lv:s.lv,cost:s.cost,gem:s.gem,ex:!!s.ex,cap2:!!s.cap2,pc:s.pc};});},
  equip:function(id){PROF.own["skin:wajallo:"+id]=1;PROF.eq.skin.wajallo=id;profSave();},
  warm:function(id){skinWarm("wajallo",id);},
  ready:function(id){return WJ_POSES.every(function(n){var o=SKIN_IMG[n+"_"+id];return o&&o.ok;});},fx:function(){return wjFx();}};
