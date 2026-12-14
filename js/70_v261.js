/* v26.1 — PASE GALÁCTICO (t218u): a 60-tier season pass with a free track and PASE PLUS (4,99 €), 7 exclusive painted
   outfits (one per hero), better chests (new Mítico + Legendario), Fichas de poder on both tracks (more on PLUS), an
   endless bonus tier after 60, and chest openings with a «Probabilidades» panel + loot stats in the summary.
   - Season XP lives where it always did (PROF.pass.xp, 300 XP per tier, same sources: matches, kills, wins, missions).
     Old 50-tier pass claims stay in PROF.pass.claimed (history) and any reached-but-unclaimed old tier can still be
     collected from the new screen. New state: PROF.v261 (claims per track, PLUS flag, bonus XP, migration record).
   - PASE PLUS goes through BZ_BILLING.purchase('pass_plus_s1') (Google Play build); on the web there is no provider,
     so the store dialog explains it, and PLUS can also be unlocked with 450 💎 earned in game.
   - Fixes from v26.0: the welcome-gift toast no longer covers the hero-screen tabs; ability buttons show 🪙 and 💎.
   Everything wraps existing functions; gameplay code is untouched. */
var V261_T=60,V261_XP=300,V261_BXP=600;
var V261_PLUS={id:"pass_plus_s1",sku:"bz_pass_plus_s1",eur:"4,99 €",gems:450};
var V261_SEASON={n:"INVASIÓN GALÁCTICA",k:"TEMPORADA 1",end:new Date(2027,2,1)};
var V261_SKINS=[
 {hero:"trueno",id:"nebulosa",name:"Nebulosa",rar:"epica",tier:1,col:"#ff5cd6"},
 {hero:"gompa",id:"meteoro",name:"Meteoro",rar:"epica",tier:10,col:"#ff7a1a"},
 {hero:"neizan",id:"cometa",name:"Cometa",rar:"epica",tier:20,col:"#9ff6ff"},
 {hero:"mr",id:"eclipse",name:"Eclipse",rar:"epica",tier:30,col:"#ffcc33"},
 {hero:"wajallo",id:"quasar",name:"Quásar",rar:"epica",tier:40,col:"#7dffb2"},
 {hero:"capitanpf",id:"galaxia",name:"Galaxia",rar:"legendaria",tier:50,col:"#c48bff"},
 {hero:"classic",id:"supernova",name:"Supernova",rar:"legendaria",tier:60,col:"#5fe3ff"}];
var V261_SPR={classic:["classic_f","classic_b"],trueno:["trueno_f","trueno_laser_f"],mr:["mr_f"],gompa:["gompa_f"],neizan:["neizan_f"],
  wajallo:["wajallo_f","wajallo_jab_f","wajallo_cross_f","wajallo_kick_f"],capitanpf:["pf_f","pf_throw_f","pf_whistle_f"]};
var V261={buy:null,modal:null,fx:[],parts:[],show:0,showT:0,showUser:-1,cache:{},err:0,errMsg:"",claims:0};
(function(){for(var i=0;i<90;i++)V261.parts.push({a:0});})();

/* ---------------- the 7 exclusive outfits ---------------- */
(function(){
  V261_SKINS.forEach(function(d){var R=REAL_SKINS[d.id]||(REAL_SKINS[d.id]={});(V261_SPR[d.hero]||[]).forEach(function(n){R[n]=1;});
    if(!SKINS[d.hero]||skinDef(d.hero,d.id))return;SKINS[d.hero].push({id:d.id,name:d.name,real:1,rar:d.rar,ps:1,pc:0,nw:1});});
  var _ur=unlockedReq;unlockedReq=function(it,key){if(it&&it.ps)return (key&&PROF&&PROF.own[key])?1:0;return _ur.apply(this,arguments);};
  var _lr=lockedRealSkins;lockedRealSkins=function(){return _lr.apply(this,arguments).filter(function(s){var d=skinDef(s.hero,s.id);return !(d&&d.ps);});};
  if(typeof v253Req==="function"){var _rq=v253Req;v253Req=function(hero,s){if(s&&s.ps){var d=v261SkinBy(hero,s.id);return {pc:0,pcN:0,ic:"🎖️",t:"Pase Galáctico · PASE PLUS",sub:"Nivel "+(d?d.tier:"?")+" del pase (vía PLUS)",chip:"🎖️ Pase Plus",act:"play"};}return _rq.apply(this,arguments);};}
})();
function v261SkinBy(hero,id){for(var i=0;i<V261_SKINS.length;i++)if(V261_SKINS[i].hero===hero&&V261_SKINS[i].id===id)return V261_SKINS[i];return null;}
function v261HeroName(id){return typeof p21HeroName==="function"?p21HeroName(id):id;}

/* ---------------- the pass tables ---------------- */
var V261_FREE=[],V261_PAID=[];
(function(){for(var n=1;n<=V261_T;n++){var d=Math.floor((n-1)/10),u=n%10,F,P,sk=null;
  if(u===0)F=[null,{k:"chest",r:"epico"},{k:"tok",n:60},{k:"skinr"},{k:"chest",r:"epico"},{k:"chest",r:"mitico"},{k:"chest",r:"mitico"}][n/10];
  else if(u===2||u===7)F={k:"tok",n:20+5*d};else if(u===5)F={k:"chest",r:"poco"};else if(u===4)F={k:"gems",n:3+d};else if(u===9)F={k:"gems",n:5+d};
  else F={k:"coins",n:60+15*d};
  for(var i=0;i<V261_SKINS.length;i++)if(V261_SKINS[i].tier===n)sk=V261_SKINS[i];
  if(sk)P={k:"skin",hero:sk.hero,id:sk.id};
  else if(u===1||u===3||u===6)P={k:"tok",n:50+10*d};else if(u===2)P={k:"gems",n:10};else if(u===7)P={k:"gems",n:15};
  else if(u===4)P={k:"coins",n:150+30*d};else if(u===8)P={k:"coins",n:200+40*d};
  else if(u===5)P={k:"chest",r:d>=3?"mitico":"epico"};else P={k:"chest",r:n===59?"legendario":d>=2?"mitico":"epico"};
  V261_FREE.push(F);V261_PAID.push(P);}})();
function v261BonusR(track,i){return track==="f"?{k:"coins",n:100}:(i%2?{k:"tok",n:30}:{k:"chest",r:"epico"});}
function v261Totals(L){var T={coins:0,gems:0,tok:0,chests:{},skins:0};L.forEach(function(R){if(R.k==="coins")T.coins+=R.n;else if(R.k==="gems")T.gems+=R.n;else if(R.k==="tok")T.tok+=R.n;else if(R.k==="chest")T.chests[R.r]=(T.chests[R.r]|0)+1;else if(R.k==="skin"||R.k==="skinr")T.skins++;});return T;}

/* ---------------- save: PROF.v261 + migration from 26.0 ---------------- */
function v261P(){if(!PROF)return null;var P=PROF.v261;
  if(!P||typeof P!=="object"){var ox=(PROF.pass&&PROF.pass.xp)|0;
    P=PROF.v261={ver:1,season:1,plus:0,plusSrc:"",fc:{},pc:{},bx:0,bf:0,bp:0,mig:{at:Date.now(),oldXp:ox,oldTier:Math.min(50,Math.floor(ox/300)),carried:Math.min(ox,20*V261_XP)}};
    PROF.pass=PROF.pass||{xp:0,claimed:{},season:1};PROF.pass.claimed=PROF.pass.claimed||{};PROF.pass.xp=P.mig.carried;PROF.pass.season=2;
    try{profSave();}catch(e){}}
  if(!P.fc)P.fc={};if(!P.pc)P.pc={};P.bx=P.bx|0;P.bf=P.bf|0;P.bp=P.bp|0;
  return P;}
PASS_TIERS=V261_T;PASS_TIER_XP=V261_XP;
passTier=function(){return Math.min(V261_T,Math.floor(((PROF.pass&&PROF.pass.xp)|0)/V261_XP));};
passAddXP=function(n,quiet){if(!(n>0))return;var P=v261P(),cap=V261_T*V261_XP,t0=passTier(),x=(PROF.pass.xp|0)+Math.round(n);
  if(x>cap){P.bx+=x-cap;x=cap;}PROF.pass.xp=x;var t1=passTier();
  if(t1>t0&&!quiet){P21.passUp=t1;if(game&&MENU_ST[game.state])menuToast("🎖️ ¡Nivel "+t1+" del Pase Galáctico!","#80d8ff");}};
function v261BonusN(){var P=v261P();return Math.floor(P.bx/V261_BXP);}
function v261Legacy(){var P=v261P(),L=[],t=P.mig?P.mig.oldTier:0;for(var n=1;n<=t&&n<=PASS.length;n++)if(!PROF.pass.claimed[n])L.push(n);return L;}
function v261CanClaim(track,n){var P=v261P();if(n<1||n>V261_T||n>passTier())return false;if(track==="p"&&!P.plus)return false;return !(track==="f"?P.fc:P.pc)[n];}
passClaimable=function(){var P=v261P(),t=passTier(),c=0;for(var n=1;n<=t;n++){if(!P.fc[n])c++;if(P.plus&&!P.pc[n])c++;}var b=v261BonusN();c+=Math.max(0,b-P.bf);if(P.plus)c+=Math.max(0,b-P.bp);return c+v261Legacy().length;};
function v261SkinR(){var L=lockedRealSkins().filter(function(s){var d=skinDef(s.hero,s.id);return d&&!d.ex&&(d.rar==="rara"||d.rar==="comun");});if(!L.length)L=lockedRealSkins().filter(function(s){var d=skinDef(s.hero,s.id);return d&&!d.ex;});return L.length?L[Math.floor(Math.random()*L.length)]:null;}
/* grants one pass reward; returns the reward object shown to the player */
function v261Grant(R,track){var w;
  if(R.k==="coins"){PROF.coins+=R.n;w={k:"coins",n:R.n};}
  else if(R.k==="gems"){gemsAdd(R.n,track==="p"?"pasePlus":"pase");w={k:"gems",n:R.n};}
  else if(R.k==="tok"){w=bzRollTokenReward(track==="p"?"passPlus":"pass",{n:R.n});bzGrantTokens(w.hero,w.n,track==="p"?"pasePlus":"pase");}
  else if(R.k==="skin"){w=rewardApply({k:"skin",hero:R.hero,id:R.id});}
  else if(R.k==="skinr"){var s=v261SkinR();if(s)w=rewardApply({k:"skin",hero:s.hero,id:s.id});else{gemsAdd(40,"pase");w={k:"gems",n:40};}}
  else if(R.k==="chest"){w={k:"chest",r:R.r};}
  return w;}
function v261Claim(track,n,silent){if(!v261CanClaim(track,n))return null;var P=v261P(),R=track==="f"?V261_FREE[n-1]:V261_PAID[n-1];
  if(R.k==="chest"&&P21.open)return null;
  (track==="f"?P.fc:P.pc)[n]=1;var w=v261Grant(R,track);profSave();try{checkAchievements(1);}catch(e){}V261.claims++;
  v261ClaimFx(track,n,R);if(R.k==="chest"){chestOpenStart(R.r,null);}else if(!silent)v261Toast(w,track);
  return w;}
function v261ClaimBonus(track){var P=v261P(),b=v261BonusN(),k=track==="f"?"bf":"bp";if(track==="p"&&!P.plus)return null;if(P[k]>=b)return null;
  var R=v261BonusR(track,P[k]+1);if(R.k==="chest"&&P21.open)return null;P[k]++;var w=v261Grant(R,track);profSave();v261ClaimFx(track,V261_T+1,R);
  if(R.k==="chest")chestOpenStart(R.r,null);else v261Toast(w,track);return w;}
function v261ClaimAll(){var P=v261P(),t=passTier(),n,c=0,ch=!!P21.open;
  for(n=1;n<=t;n++){["f","p"].forEach(function(tr){if(!v261CanClaim(tr,n))return;var R=tr==="f"?V261_FREE[n-1]:V261_PAID[n-1];if(R.k==="chest"){if(ch)return;ch=1;}if(v261Claim(tr,n,1))c++;});}
  ["f","p"].forEach(function(tr){var k=tr==="f"?"bf":"bp";while((tr==="f"||P.plus)&&P[k]<v261BonusN()){var R=v261BonusR(tr,P[k]+1);if(R.k==="chest"){if(ch)break;ch=1;}if(!v261ClaimBonus(tr))break;c++;}});
  if(c){try{sfx("rarity3");}catch(e){}menuToast("🎁 ¡"+c+" recompensas del pase reclamadas!","#b9f6ca");}return c;}
/* old 50-tier pass: reached tiers that were never claimed */
function v261ClaimLegacy(){var L=v261Legacy(),c=0,ch=!!P21.open;
  for(var i=0;i<L.length;i++){var n=L[i],R=PASS[n-1];if(!R)continue;if(R.k==="chest"){if(ch)continue;ch=1;}
    PROF.pass.claimed[n]=1;if(R.k==="chest")chestOpenStart(R.r,null);else{var w={k:R.k,n:R.n,hero:R.hero,id:R.id,name:R.name};rewardApply(w);if(R.title)rewardApply({k:"title",id:R.title.id,name:R.title.name});}
    if(typeof PASS_GEMS!=="undefined"&&PASS_GEMS[n])gemsAdd(PASS_GEMS[n],"pase");c++;}
  profSave();if(c)menuToast("📦 Temporada anterior: "+c+" recompensas recogidas","#ffd54f");return c;}
function v261Toast(w,track){if(!w)return;var L=p21RewardLabel(w);try{sfx(w.k==="skin"?"rarity4":"rarity2");if(w.k==="skin")v26Snd("v26_unlock",0.8);}catch(e){}
  menuToast(L[0]+" "+(w.k==="skin"?"¡Aspecto "+L[1]+" para "+v261HeroName(w.hero)+"!":L[1]+" "+L[2])+(track==="p"?"  · PLUS":""),L[3]||"#ffd54f");}

/* ---------------- PASE PLUS purchase ---------------- */
(function(){var B=BZ_BILLING,_p=B.purchase;B.purchase=function(packId){if(packId!==V261_PLUS.id)return _p.apply(this,arguments);
  var P=v261P();if(P.plus)return Promise.resolve({ok:true,already:1});
  if(!this.available()){V261.buy={st:"web",t:MENU.t||0};return Promise.resolve({ok:false,reason:"unavailable"});}
  V261.buy={st:"wait",t:MENU.t||0};
  return Promise.resolve(this.provider.purchase(V261_PLUS.sku)).then(function(res){var g=v261GrantVerified(res);V261.buy={st:g.ok?"ok":"fail",t:MENU.t||0};return g;},
    function(){V261.buy={st:"fail",t:MENU.t||0};return {ok:false,reason:"error"};});};})();
function v261GrantVerified(res){if(!res||!res.ok||!res.verified||!res.token)return {ok:false,reason:"unverified"};PROF.shop.tok=PROF.shop.tok||{};
  if(PROF.shop.tok[res.token])return {ok:false,reason:"dup"};PROF.shop.tok[res.token]=1;v261Unlock("billing");return {ok:true};}
function v261Unlock(src){var P=v261P();if(P.plus)return false;P.plus=1;P.plusSrc=src;P.plusT=Date.now();profSave();V261.unlockT=MENU.t||0;
  try{sfx("rarity4");v26Snd("v26_unlock",1);}catch(e){}menuToast("⭐ ¡PASE PLUS activado! Reclama tus recompensas","#ffd54f");return true;}
function v261BuyGems(){var P=v261P();if(P.plus||(PROF.gems|0)<V261_PLUS.gems)return false;PROF.gems-=V261_PLUS.gems;PROF.gemLog=PROF.gemLog||{};PROF.gemLog.gastoPase=(PROF.gemLog.gastoPase|0)+V261_PLUS.gems;return v261Unlock("gems");}

/* ---------------- drawing helpers (cached) ---------------- */
function v261K(){return Math.min(2,(typeof dpr!=="undefined"&&dpr)||1);}
function v261Off(w,h,fn){var K=v261K(),c=document.createElement("canvas");c.width=Math.ceil(w*K);c.height=Math.ceil(h*K);var g=c.getContext("2d");g.scale(K,K);var _c=ctx;ctx=g;try{fn(g);}finally{ctx=_c;}c._w=w;c._h=h;return c;}
function v261RCol(R){if(!R)return "#cfd8dc";if(R.k==="coins")return "#ffd54f";if(R.k==="gems")return "#4fc3f7";if(R.k==="tok")return "#ffb74d";if(R.k==="chest")return CHEST[R.r].c==="rainbow"?"#ffffff":CHEST[R.r].c;
  if(R.k==="skin"){var d=skinDef(R.hero,R.id);return d&&d.rar==="legendaria"?"#ffd54f":"#b388ff";}if(R.k==="skinr")return "#4fc3f7";return "#ffffff";}
function v261RTxt(R){if(R.k==="coins")return [fmtN(R.n),"Monedas"];if(R.k==="gems")return [String(R.n),"Gemas"];if(R.k==="tok")return ["+"+R.n,"Fichas"];
  if(R.k==="chest")return ["Cofre",CHEST[R.r].n];if(R.k==="skin"){var d=skinDef(R.hero,R.id);return [d?d.name:R.id,v261HeroName(R.hero)];}if(R.k==="skinr")return ["Aspecto","Raro"];return ["",""];}
/* one tier card (static content) cached per state; returns null while art is still loading */
function v261Card(track,n,R,w,h,st){var key=track+n+"|"+st+"|"+Math.round(w)+"x"+Math.round(h),c=V261.cache[key];if(c)return c;
  var col=v261RCol(R),need=null;
  if(R.k==="chest")need=chestImg(R.r,0);else if(R.k==="skin"){need=skinThumb(R.hero,R.id,84);if(!need)skinWarm(R.hero,R.id);}else need=1;
  if(!need)return null;
  c=v261Off(w,h,function(g){
    var bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,st===1?v232A(col,0.42):v232A(col,0.2));bg.addColorStop(0.55,"rgba(24,16,40,0.97)");bg.addColorStop(1,"rgba(10,8,20,0.98)");
    g.fillStyle=bg;roundRect(g,0,0,w,h,11);g.fill();
    g.strokeStyle=st===2?"rgba(185,246,202,0.45)":v232A(col,st===1?0.95:0.55);g.lineWidth=st===1?2.4:1.4;roundRect(g,1,1,w-2,h-2,11);g.stroke();
    var isz=Math.min(w*0.66,h*0.46),cy=h*0.38;
    g.save();g.globalCompositeOperation="lighter";g.globalAlpha=st===1?0.55:0.3;var gr=isz*1.05;g.drawImage(glowSpr(col),w/2-gr,cy-gr*0.8,gr*2,gr*1.6);g.restore();
    if(R.k==="chest"){var im=chestImg(R.r,0),cw=isz*1.18,chh=cw*im.height/im.width;g.drawImage(im,w/2-cw/2,cy-chh/2,cw,chh);}
    else if(R.k==="skin"){g.save();roundRect(g,w/2-isz/2,cy-isz/2,isz,isz,10);g.clip();g.fillStyle="rgba(0,0,0,0.35)";g.fillRect(w/2-isz/2,cy-isz/2,isz,isz);g.drawImage(need,w/2-isz/2,cy-isz/2,isz,isz);g.restore();
      g.strokeStyle=col;g.lineWidth=1.6;roundRect(g,w/2-isz/2,cy-isz/2,isz,isz,10);g.stroke();}
    else if(R.k==="coins"||R.k==="gems"){try{gxIcon(R.k==="coins"?"c":"g",w/2,cy,isz*0.78,0,1);}catch(e){mText(R.k==="coins"?"🪙":"💎",w/2,cy,isz*0.6,"#fff","center","700",0);}}
    else if(R.k==="tok"){var ti=typeof v26TokIcon==="function"?v26TokIcon(isz*0.8):null;if(ti)g.drawImage(ti,w/2-isz*0.4,cy-isz*0.4,isz*0.8,isz*0.8);else mText("⚡",w/2,cy,isz*0.6,"#fff","center","700",0);}
    else mText("👕",w/2,cy,isz*0.6,"#fff","center","700",0);
    var T=v261RTxt(R);v253T(T[0],w/2,h*0.72,11,w-8,"#ffffff","center","900");v253T(T[1],w/2,h*0.72+12,8,w-8,col,"center","900",0);
    if(R.k==="skin"){var d=skinDef(R.hero,R.id);if(d){ctx.font=v232Font(6.5,"900");var pw=Math.min(w-8,ctx.measureText(RAR[d.rar].n.toUpperCase()).width+12);v253RarPill(w/2-pw/2,4,d.rar,6.5,w-8);}}
    if(st===2){g.fillStyle="rgba(6,4,12,0.45)";roundRect(g,0,0,w,h,11);g.fill();mText("✔",w/2,h*0.4,22,"#b9f6ca","center","900",3);}
    if(st===0||st===3){g.fillStyle="rgba(6,4,12,"+(st===3?0.5:0.38)+")";roundRect(g,0,0,w,h,11);g.fill();mText("🔒",w/2,h-12,11,"#fff","center","700",0);}
  });
  return (V261.cache[key]=c);}
function v261Glow(col){return glowSpr(col);}
/* perf: the showcase draws a pre-scaled copy of the painted skin (one big HD downscale per skin, not one per frame) */
function v261Small(im,k,h){var H=Math.max(8,Math.ceil(h*2)),key="sm|"+k+"|"+H,c=V261.cache[key];if(c)return c;if(!im.width)return im;
  c=document.createElement("canvas");c.height=H;c.width=Math.max(1,Math.round(H*im.width/im.height));var g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(im,0,0,c.width,c.height);return (V261.cache[key]=c);}
/* perf: build the tier-card cache a few cards per frame while the pass is open, so scrolling never pays for a new card */
function v261Prewarm(P,tier,G){var wk="w"+G.cw+"x"+G.rowH+(P.plus?"p":""),n0=V261[wk]|0;if(n0>=V261_T)return;var t0=performance.now();
  for(var n=n0+1;n<=V261_T&&performance.now()-t0<2;n++){["f","p"].forEach(function(tr){var R=(tr==="f"?V261_FREE:V261_PAID)[n-1],cl=(tr==="f"?P.fc:P.pc)[n],reach=n<=tier,locked=tr==="p"&&!P.plus,can=reach&&!cl&&!locked;v261Card(tr,n,R,G.cw,G.rowH,cl?2:can?1:locked?3:0);});V261[wk]=n;}}
/* claim particles from a fixed pool */
function v261ClaimFx(track,n,R){V261.fx.push({tr:track,n:n,t:0,col:v261RCol(R)});if(V261.fx.length>6)V261.fx.shift();
  var j=0;for(var i=0;i<V261.parts.length&&j<26;i++){var p=V261.parts[i];if(p.a>0)continue;var a=Math.random()*6.283,s=60+Math.random()*170;
    p.a=1;p.tr=track;p.n=n;p.x=0;p.y=0;p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s-60;p.l=0;p.L=0.6+Math.random()*0.5;p.c=j%3?v261RCol(R):"#ffffff";p.s=2+Math.random()*3;j++;}}

/* ---------------- the pass screen ---------------- */
var V261_G=null;
function v261Geo(){var s=layout.safe,L=s.l+10,R=SW-s.r-10,top=s.t+46,bot=SH-s.b-8,sw=Math.round(Math.max(150,Math.min(215,(R-L)*0.24))),hx=L+sw+10,lw=50;
  var ty=top+46,th=bot-ty,rowH=Math.floor((th-22)/2),cw=Math.round(Math.max(68,Math.min(96,rowH*0.8))),gap=8,tx=hx+lw,tw=R-tx;
  return {L:L,R:R,top:top,bot:bot,sw:sw,hx:hx,lw:lw,ty:ty,th:th,rowH:rowH,cw:cw,gap:gap,tx:tx,tw:tw,ly:ty+rowH+11,py:ty+rowH+22,full:(V261_T+1)*(cw+gap)-gap};}
drawPass=function(){try{v261DrawPass();}catch(e){V261.err++;V261.errMsg=String(e&&e.stack||e).slice(0,300);}};
function v261DrawPass(){
  menuBg(0.45);mBack();mTitle("Pase Galáctico");drawTopBar();
  var P=v261P(),t=MENU.t||0,dt=Math.min(0.05,MENU.dt||0.016),G=V261_G=v261Geo(),tier=passTier(),xpIn=PROF.pass.xp-tier*V261_XP,done=tier>=V261_T,s=layout.safe;
  v261Showcase(G.L,G.top,G.sw,G.bot-G.top,t,P);
  /* header: season + tier + XP */
  var hx=G.hx,hy=G.top,hw=G.R-hx;
  ctx.save();var hb=ctx.createLinearGradient(hx,0,hx+hw,0);hb.addColorStop(0,"rgba(40,20,90,0.92)");hb.addColorStop(1,"rgba(12,30,70,0.92)");ctx.fillStyle=hb;roundRect(ctx,hx,hy,hw,40,12);ctx.fill();
  ctx.strokeStyle="rgba(128,216,255,0.5)";ctx.lineWidth=1.3;roundRect(ctx,hx+0.5,hy+0.5,hw-1,39,12);ctx.stroke();ctx.restore();
  var bx=hx+24;ctx.save();ctx.translate(bx,hy+20);var pl=1+0.06*Math.sin(t*3);ctx.scale(pl,pl);
  ctx.fillStyle="#ffd54f";ctx.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?11:18;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fill();ctx.strokeStyle="#6d4200";ctx.lineWidth=2;ctx.stroke();ctx.restore();
  mText(String(tier),bx,hy+21,12,"#3a1c00","center","900",0);
  var nc=passClaimable(),btw=nc?118:0,infoW=Math.min(190,hw*0.34),barX=hx+48+infoW,barW=Math.max(60,hw-48-infoW-btw-18);
  v253T(V261_SEASON.k+" · "+V261_SEASON.n,hx+46,hy+13,10,infoW,"#80d8ff","left","900");
  var left=(V261_SEASON.end-new Date())/1000;v253T("⏱ Termina en "+fmtLeft(left)+(P.plus?"  ·  ⭐ PLUS":""),hx+46,hy+28,8.5,infoW,P.plus?"#ffe08a":"#cfc6df","left","800",0);
  var pr=done?(P.bx%V261_BXP)/V261_BXP:xpIn/V261_XP;mBar(barX,hy+13,barW,12,pr,done?"#ffd54f":"#40c4ff");
  mText(done?"EXTRA: "+fmtN(P.bx%V261_BXP)+" / "+V261_BXP+" XP":fmtN(xpIn)+" / "+V261_XP+" XP",barX+barW/2,hy+19.5,8.5,"#fff","center","900",2.5);
  v253T(done?"¡Nivel 60! Cada "+V261_BXP+" XP: recompensa extra":"Nivel "+(tier+1)+": partidas, bajas, victorias y misiones",barX+barW/2,hy+33,7.5,barW,"#b0a8c0","center","700",0);
  if(nc)mButton("p2_all",G.R-btw-6,hy+5,btw,30,"RECLAMAR ("+nc+")",null,"green",{fs:11,shine:1});
  /* track rows */
  var tx=G.tx,tw=G.tw,cw=G.cw,gap=G.gap,maxS=Math.max(0,G.full-tw+12);
  if(P21.pscroll==null){var first=0;for(var q=1;q<=tier;q++){if(!P.fc[q]||(P.plus&&!P.pc[q])){first=q;break;}}var focus=first||Math.max(1,tier+1);P21.pscroll=clamp((focus-1)*(cw+gap)-tw*0.3,0,maxS);}
  if(!P21.pdrag&&Math.abs(P21.pv)>1){P21.pscroll+=P21.pv*dt;P21.pv*=Math.pow(0.04,dt);}
  P21.pscroll=clamp(P21.pscroll,0,maxS);P21.passGeom={tw:cw,gap:gap,maxS:maxS};
  mPanel(hx-2,G.ty-4,hw+4,G.th+8,14,0.55);
  /* sticky row labels */
  var lx=hx+2,lwid=G.lw-6;
  v261RowLabel(lx,G.ty,lwid,G.rowH,"GRATIS","#69f0ae",0,t);
  v261RowLabel(lx,G.py,lwid,G.rowH,"PLUS","#ffd54f",!P.plus,t);
  ctx.save();ctx.beginPath();ctx.rect(tx,G.ty-4,tw,G.th+8);ctx.clip();
  var x0=tx+6-P21.pscroll,ly=G.ly;
  ctx.fillStyle="rgba(0,0,0,0.55)";roundRect(ctx,x0+cw/2,ly-3,G.full-cw,6,3);ctx.fill();
  var fillTo=Math.min(G.full-cw,(Math.min(tier,V261_T)-1+(done?1:pr))*(cw+gap));if(fillTo>0){ctx.fillStyle="#40c4ff";roundRect(ctx,x0+cw/2,ly-3,fillTo,6,3);ctx.fill();ctx.fillStyle="rgba(255,255,255,0.35)";ctx.fillRect(x0+cw/2,ly-3,fillTo,2);}
  for(var k=0;k<=V261_T;k++){var x=x0+k*(cw+gap);if(x>tx+tw+4||x+cw<tx-4)continue;var n=k+1;
    if(n>V261_T){v261BonusCol(x,cw,G,P,t);continue;}
    var got=n<=tier;ctx.fillStyle=got?"#ffd54f":"#3a3048";ctx.beginPath();ctx.arc(x+cw/2,ly,9.5,0,6.283);ctx.fill();ctx.strokeStyle=got?"#6d4200":"rgba(255,255,255,0.25)";ctx.lineWidth=1.6;ctx.stroke();
    mText(String(n),x+cw/2,ly+0.5,n>9?8.5:9.5,got?"#3a1c00":"#cfc6df","center","900",0);
    v261TierCard("f",n,V261_FREE[n-1],x,G.ty,cw,G.rowH,P,tier,t);
    v261TierCard("p",n,V261_PAID[n-1],x,G.py,cw,G.rowH,P,tier,t);}
  /* claim fx + particles */
  for(var f=V261.fx.length-1;f>=0;f--){var F=V261.fx[f];F.t+=dt;if(F.t>0.9){V261.fx.splice(f,1);continue;}var fx=x0+(F.n-1)*(cw+gap)+cw/2,fy=(F.tr==="f"?G.ty:G.py)+G.rowH*0.38,u=F.t/0.9;
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-u)*0.9;var gr=cw*(0.6+u*1.2);ctx.drawImage(v261Glow(F.col),fx-gr,fy-gr,gr*2,gr*2);ctx.strokeStyle=F.col;ctx.lineWidth=4*(1-u)+1;ctx.beginPath();ctx.arc(fx,fy,cw*0.3+u*cw*0.7,0,6.283);ctx.stroke();ctx.restore();}
  ctx.save();ctx.globalCompositeOperation="lighter";
  for(var pi=0;pi<V261.parts.length;pi++){var p=V261.parts[pi];if(p.a<=0)continue;p.l+=dt;if(p.l>=p.L){p.a=0;continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;
    var px=x0+(p.n-1)*(cw+gap)+cw/2+p.x,py=(p.tr==="f"?G.ty:G.py)+G.rowH*0.38+p.y;ctx.globalAlpha=1-p.l/p.L;ctx.fillStyle=p.c;ctx.fillRect(px-p.s/2,py-p.s/2,p.s,p.s);}
  ctx.restore();
  ctx.restore();
  MENU.hits.unshift({id:"passArea",x:tx,y:G.ty,w:tw,h:G.th,data:null});
  var lg=v261Legacy().length;if(lg)mButton("p2_legacy",G.L+8,G.bot-30-(P.plus?0:40),G.sw-16,26,"Pase anterior: "+lg+" sin recoger","📦","purple",{fs:9});
  if(V261.unlockT!=null&&t-V261.unlockT<1.6)v261UnlockFx(t-V261.unlockT);
  if(V261.modal==="plus")v261DrawModal(t);
  v261Prewarm(P,tier,G);
}
function v261RowLabel(x,y,w,h,txt,col,locked,t){ctx.save();var g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,v232A(col,0.3));g.addColorStop(1,"rgba(14,10,24,0.92)");ctx.fillStyle=g;roundRect(ctx,x,y,w,h,10);ctx.fill();
  ctx.strokeStyle=v232A(col,0.7);ctx.lineWidth=1.3;roundRect(ctx,x+0.5,y+0.5,w-1,h-1,10);ctx.stroke();ctx.restore();
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(-Math.PI/2);v253T(txt,0,-6,12,h-12,col,"center","900");v253T(locked?"🔒 "+V261_PLUS.eur:(txt==="PLUS"?"✔ ACTIVO":"PARA TODOS"),0,9,7.5,h-12,"#e8e0f0","center","800",0);ctx.restore();
  if(txt==="PLUS"&&locked)mHit("p2_plus_lbl",x,y,w,h);}
function v261TierCard(track,n,R,x,y,w,h,P,tier,t){var cl=(track==="f"?P.fc:P.pc)[n],reach=n<=tier,locked=track==="p"&&!P.plus,can=reach&&!cl&&!locked,st=cl?2:can?1:locked?3:0;
  var fxp=V261.fx.filter(function(f){return f.n===n&&f.tr===track;})[0],pop=fxp?1+0.22*Math.exp(-fxp.t*7)*Math.cos(fxp.t*22):1,kp=mPressK("pt"+n+track),bob=can?Math.sin(t*4+n)*1.5:0;
  var col=v261RCol(R),c=v261Card(track,n,R,w,h,st);
  ctx.save();ctx.translate(Math.round(x+w/2),Math.round(y+h/2+bob));if(kp*pop!==1)ctx.scale(kp*pop,kp*pop);
  if(can&&!V261.noGlow){var pa=0.55+0.45*Math.sin(t*5+n);ctx.save();ctx.strokeStyle=col;ctx.globalAlpha=0.25*pa;ctx.lineWidth=7;roundRect(ctx,-w/2-3,-h/2-3,w+6,h+6,13);ctx.stroke();ctx.globalAlpha=0.5+0.5*pa;ctx.lineWidth=2.4;roundRect(ctx,-w/2-1,-h/2-1,w+2,h+2,12);ctx.stroke();ctx.restore();}
  if(c){var q0=ctx.imageSmoothingQuality;ctx.imageSmoothingQuality="low";ctx.drawImage(c,-w/2,-h/2,w,h);ctx.imageSmoothingQuality=q0;}else{ctx.fillStyle="rgba(30,22,48,0.9)";roundRect(ctx,-w/2,-h/2,w,h,11);ctx.fill();}
  if(R.k==="skin"&&!cl){var d=skinDef(R.hero,R.id);if(d&&d.rar==="legendaria"){ctx.strokeStyle=rainbowCol(t,n*30);ctx.lineWidth=2.2;roundRect(ctx,-w/2+1,-h/2+1,w-2,h-2,11);ctx.stroke();}
    var sh=((t*0.6+n*0.13)%1.8);if(sh<1){ctx.save();roundRect(ctx,-w/2,-h/2,w,h,11);ctx.clip();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.28;ctx.fillStyle="#ffffff";ctx.beginPath();var sx=-w/2-20+sh*(w+40);ctx.moveTo(sx,-h/2);ctx.lineTo(sx+14,-h/2);ctx.lineTo(sx-6,h/2);ctx.lineTo(sx-20,h/2);ctx.closePath();ctx.fill();ctx.restore();}}
  if(can){ctx.fillStyle="#2fb24a";roundRect(ctx,-w/2+6,h/2-21,w-12,16,8);ctx.fill();mText("RECLAMAR",0,h/2-13,8.5,"#fff","center","900",2);}
  ctx.restore();
  var G=V261_G;if(x+w>G.tx&&x<G.tx+G.tw)mHit("pt"+n+track,Math.max(G.tx,x),y,Math.min(G.tx+G.tw,x+w)-Math.max(G.tx,x),h,{tr:track,n:n});}
function v261BonusCol(x,w,G,P,t){var b=v261BonusN();["f","p"].forEach(function(tr){var y=tr==="f"?G.ty:G.py,h=G.rowH,k=tr==="f"?"bf":"bp",got=P[k],avail=b-got,locked=tr==="p"&&!P.plus,R=v261BonusR(tr,got+1),col=tr==="f"?"#69f0ae":"#ffd54f",can=avail>0&&!locked;
    ctx.save();var g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,v232A(col,can?0.45:0.22));g.addColorStop(1,"rgba(12,8,22,0.96)");ctx.fillStyle=g;roundRect(ctx,x,y,w,h,11);ctx.fill();
    ctx.strokeStyle=v232A(col,can?(0.6+0.4*Math.sin(t*5)):0.5);ctx.lineWidth=can?2.4:1.3;roundRect(ctx,x+1,y+1,w-2,h-2,11);ctx.stroke();ctx.restore();
    mText("∞",x+w/2,y+h*0.27,26,col,"center","900",3);v253T("EXTRA",x+w/2,y+h*0.5,10,w-8,"#fff","center","900");var T=v261RTxt(R);v253T(T[0]+" "+T[1],x+w/2,y+h*0.62,7.5,w-8,col,"center","800",0);
    if(can){ctx.fillStyle="#2fb24a";roundRect(ctx,x+6,y+h-21,w-12,16,8);ctx.fill();mText("RECLAMAR ("+avail+")",x+w/2,y+h-13,7.5,"#fff","center","900",2);}else v253T(locked?"🔒 PLUS":"cada "+V261_BXP+" XP",x+w/2,y+h-12,7.5,w-8,"#cfc6df","center","800",0);
    if(x+w>G.tx&&x<G.tx+G.tw)mHit("p2_b"+tr,Math.max(G.tx,x),y,Math.min(G.tx+G.tw,x+w)-Math.max(G.tx,x),h,tr);});}
/* hero-skin showcase banner (left): the 7 outfits rotate with a pedestal glow and rays */
function v261ShowIdx(t){if(V261.showUser>=0&&t-V261.showT<6)return V261.showUser;return Math.floor(t/2.6)%V261_SKINS.length;}
function v261Showcase(x,y,w,h,t,P){var bg=V261.cache["sc|"+w+"x"+h];
  if(!bg){bg=V261.cache["sc|"+w+"x"+h]=v261Off(w,h,function(g){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#1a0b3d");gr.addColorStop(0.55,"#0b1440");gr.addColorStop(1,"#05060f");g.fillStyle=gr;roundRect(g,0,0,w,h,14);g.fill();
    var r=0;for(var i=0;i<70;i++){r=(r*9301+49297+i*7)%233280;var sx=(r/233280)*w;r=(r*9301+49297)%233280;var sy=(r/233280)*h*0.8;g.globalAlpha=0.3+((i*37)%10)/14;g.fillStyle="#ffffff";g.fillRect(sx,sy,i%7?1:2,i%7?1:2);}
    g.globalAlpha=1;g.strokeStyle="rgba(255,213,79,0.55)";g.lineWidth=1.5;roundRect(g,0.75,0.75,w-1.5,h-1.5,14);g.stroke();});}
  ctx.drawImage(bg,x,y,w,h);
  var i=v261ShowIdx(t),S=V261_SKINS[i],own=PROF.own["skin:"+S.hero+":"+S.id],cx=x+w/2,fy=y+h*0.6;
  v253T("PASE PLUS",cx,y+14,12,w-10,"#ffd54f","center","900");v253T("7 ASPECTOS EXCLUSIVOS",cx,y+27,7.5,w-10,"#e8e0f0","center","800",0);
  ctx.save();ctx.beginPath();roundRect(ctx,x+2,y+2,w-4,h-4,13);ctx.clip();
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.32;ctx.translate(cx,fy-h*0.12);ctx.rotate(t*0.3);var RR=w*0.75;ctx.drawImage(cfxRays(S.rar==="legendaria"?"rainbow":S.col,14),-RR,-RR,RR*2,RR*2);ctx.restore();
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.55;ctx.drawImage(glowSpr(S.col),cx-w*0.45,fy-6,w*0.9,30);ctx.restore();
  var im=typeof skinFull==="function"?skinFull(S.hero,S.id):null,sw=t-(V261.swT||0);
  if(V261.lastI!==i){V261.lastI=i;V261.swT=t;sw=0;}
  if(im){var ih=Math.min(h*0.44,w*1.05),iw=ih*im.width/im.height,e=Math.min(1,sw/0.35),sc=0.85+0.15*e+0.04*Math.sin(t*2.2),bob=Math.sin(t*2.4)*3;
    var sm=v261Small(im,S.hero+S.id,ih);ctx.save();ctx.globalAlpha=e;ctx.translate(cx,fy+4+bob);ctx.scale(sc,sc);ctx.drawImage(sm,-iw/2,-ih,iw,ih);ctx.restore();}
  else{skinWarm(S.hero,S.id);mText("…",cx,fy-h*0.2,20,"#fff","center","900",0);}
  ctx.restore();
  v253T(v261HeroName(S.hero)+" "+S.name,cx,fy+16,12,w-12,"#ffffff","center","900");ctx.font=v232Font(7,"900");var pw2=Math.min(w-16,ctx.measureText(RAR[S.rar].n.toUpperCase()).width+12);v253RarPill(cx-pw2/2,fy+25,S.rar,7,w-16);
  v253T(own?"✔ ES TUYO · equípalo en HÉROES":"Nivel "+S.tier+" del pase · PLUS",cx,fy+46,7.5,w-12,own?"#b9f6ca":"#cfc6df","center","800",0);
  for(var d=0;d<V261_SKINS.length;d++){ctx.fillStyle=d===i?"#ffd54f":"rgba(255,255,255,0.3)";ctx.beginPath();ctx.arc(cx+(d-3)*10,fy+58,d===i?3.2:2.2,0,6.283);ctx.fill();}
  mHit("p2_show",x,y+30,w,h*0.6);
  var by=y+h-36;if(P.plus){ctx.fillStyle="rgba(255,213,79,0.16)";roundRect(ctx,x+8,by,w-16,28,10);ctx.fill();v253T("⭐ PASE PLUS ACTIVO",cx,by+14,10,w-24,"#ffe08a","center","900");}
  else mButton("p2_plus",x+8,by,w-16,30,"PLUS · "+V261_PLUS.eur,"⭐","gold",{fs:11,shine:1});}
function v261UnlockFx(k){var a=1-k/1.6;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*0.5;var RR=Math.max(SW,SH);ctx.translate(SW/2,SH/2);ctx.rotate(k*0.6);ctx.drawImage(cfxRays("#ffd54f",18),-RR,-RR,RR*2,RR*2);ctx.restore();
  var sc=1+0.4*Math.exp(-k*6);ctx.save();ctx.globalAlpha=Math.min(1,a*2);ctx.translate(SW/2,SH*0.45);ctx.scale(sc,sc);mText("⭐ ¡PASE PLUS! ⭐",0,0,Math.min(34,SW*0.05),"#ffe08a","center","900",6);ctx.restore();}
/* purchase sheet */
function v261DrawModal(t){var s=layout.safe,w=Math.min(640,SW-s.l-s.r-24),h=Math.min(330,SH-s.t-s.b-16),x=(SW-w)/2,y=(SH-h)/2,P=v261P(),i;
  ctx.fillStyle="rgba(4,2,10,0.78)";ctx.fillRect(0,0,SW,SH);mHit("p2m_bg",0,0,SW,SH);
  var bg=ctx.createLinearGradient(0,y,0,y+h);bg.addColorStop(0,"#2a1460");bg.addColorStop(0.6,"#120a2c");bg.addColorStop(1,"#08060f");ctx.fillStyle=bg;roundRect(ctx,x,y,w,h,18);ctx.fill();
  ctx.strokeStyle="#ffd54f";ctx.lineWidth=2;roundRect(ctx,x+1,y+1,w-2,h-2,18);ctx.stroke();mHit("p2m_panel",x,y,w,h);
  mText("⭐ PASE PLUS · "+V261_SEASON.n,x+w/2,y+20,Math.min(18,w*0.032),"#ffe08a","center","900",4);
  var n=V261_SKINS.length,tw=Math.min(70,(w-40-6*(n-1))/n),tx0=x+w/2-(tw*n+6*(n-1))/2,ty=y+38;
  for(i=0;i<n;i++){var S=V261_SKINS[i],xx=tx0+i*(tw+6),th=skinThumb(S.hero,S.id,72),bob=Math.sin(t*3+i)*2;ctx.fillStyle="rgba(0,0,0,0.4)";roundRect(ctx,xx,ty+bob,tw,tw,10);ctx.fill();if(th)ctx.drawImage(th,xx+3,ty+3+bob,tw-6,tw-6);else skinWarm(S.hero,S.id);
    ctx.strokeStyle=S.rar==="legendaria"?rainbowCol(t,i*40):"#b388ff";ctx.lineWidth=2;roundRect(ctx,xx,ty+bob,tw,tw,10);ctx.stroke();v253T(S.name,xx+tw/2,ty+tw+9+bob,7.5,tw,"#fff","center","900",0);}
  var T=v261Totals(V261_PAID),TF=v261Totals(V261_FREE),ly=ty+tw+24;
  var L=["👕 7 aspectos exclusivos (2 legendarios) para los 7 héroes","⚡ +"+fmtN(T.tok)+" fichas de poder (gratis: "+fmtN(TF.tok)+")","💎 +"+T.gems+" gemas y 🪙 +"+fmtN(T.coins)+" monedas","🎁 "+((T.chests.mitico|0))+" cofres Míticos, 1 Legendario y "+(T.chests.epico|0)+" Épicos","∞ Recompensas extra sin fin tras el nivel 60","✔ Recibes al momento todo lo que ya has desbloqueado"];
  var lh=Math.max(11,Math.min(15,(y+h-62-ly)/L.length));for(i=0;i<L.length;i++)v253T(L[i],x+26,ly+i*lh,Math.min(10.5,lh-2),w-52,"#f3eefa","left","800",0);
  var by=y+h-44,bw=Math.min(200,(w-60)/2);
  if(P.plus){mButton("p2m_x",x+w/2-bw/2,by,bw,32,"✔ ¡YA ES TUYO!",null,"green",{fs:12});}
  else{mButton("p2m_buy",x+w/2-bw-6,by,bw,34,"COMPRAR · "+V261_PLUS.eur,"⭐","gold",{fs:12,shine:1});mButton("p2m_gems",x+w/2+6,by,bw,34,"CON 💎 "+V261_PLUS.gems,null,(PROF.gems|0)>=V261_PLUS.gems?"teal":"grey",{fs:12});}
  mButton("p2m_x2",x+w-40,y+8,30,26,"✕",null,"dark",{fs:12});
  var B=V261.buy;if(B){var msg=B.st==="web"?"💳 Los pagos con dinero real llegan con la versión de Google Play. Aquí puedes usar 💎 gemas.":B.st==="wait"?"Conectando con Google Play…":B.st==="ok"?"⭐ ¡Compra completada! PASE PLUS activado":"No se completó la compra. No se ha cobrado nada.";
    v253T(msg,x+w/2,by-9,8.5,w-30,B.st==="ok"?"#b9f6ca":B.st==="fail"?"#ff8a80":"#80deea","center","800",0);}}

/* ---------------- pass input ---------------- */
(function(){function ok(){try{sfx("click");}catch(e){}}
  var _ma=menuAction;menuAction=function(h){var st=game&&game.state,id=h&&h.id||"";
    if(st==="pass"&&!P21.open){
      if(V261.modal==="plus"){
        if(id==="p2m_buy"){ok();BZ_BILLING.purchase(V261_PLUS.id);return;}
        if(id==="p2m_gems"){if(v261BuyGems()){V261.modal=null;V261.buy=null;}else{try{sfx("hurt");}catch(e){}menuToast("💎 Necesitas "+V261_PLUS.gems+" gemas (tienes "+(PROF.gems|0)+")","#80deea");}return;}
        if(id==="p2m_x"||id==="p2m_x2"||id==="p2m_bg"){ok();V261.modal=null;V261.buy=null;return;}
        return;}
      if(id==="p2_plus"||id==="p2_plus_lbl"){ok();try{sfx("card");}catch(e){}V261.modal="plus";V261.buy=null;return;}
      if(id==="p2_all"){v261ClaimAll();return;}
      if(id==="p2_legacy"){v261ClaimLegacy();return;}
      if(id==="p2_show"){ok();var t=MENU.t||0;V261.showUser=(v261ShowIdx(t)+1)%V261_SKINS.length;V261.showT=t;return;}
      if(id==="p2_bf"||id==="p2_bp"){var tr=h.data;if(tr==="p"&&!v261P().plus){V261.modal="plus";return;}if(!v261ClaimBonus(tr)){try{sfx("hurt");}catch(e){}menuToast("∞ Consigue "+V261_BXP+" XP más tras el nivel 60 para otra recompensa extra","#cfc6df");}return;}
      var m=/^pt(\d+)([fp])$/.exec(id);if(m){var n=+m[1],tk=m[2],P=v261P(),R=tk==="f"?V261_FREE[n-1]:V261_PAID[n-1];
        if((tk==="f"?P.fc:P.pc)[n]){if(R.k==="skin"&&PROF.own["skin:"+R.hero+":"+R.id]){ok();PROF.eq.skin[R.hero]=R.id;profSave();menuToast("👕 "+skinDef(R.hero,R.id).name+" equipado en "+v261HeroName(R.hero),"#ff80ab");}return;}
        if(tk==="p"&&!P.plus){ok();V261.modal="plus";V261.buy=null;return;}
        if(n<=passTier()){v261Claim(tk,n);return;}
        try{sfx("hurt");}catch(e){}menuToast("🔒 Nivel "+n+" del pase · te faltan "+fmtN(n*V261_XP-PROF.pass.xp)+" XP","#b388ff");return;}
    }
    return _ma.apply(this,arguments);};
  var _mgo=menuGo;menuGo=function(st){if(st!=="pass"){V261.modal=null;V261.buy=null;}
    /* v26.0 fix: the welcome-gift toast waits for a screen without tabs under it */
    var P=null;try{P=v26P();}catch(e){}var hold=st==="heroes"&&P&&P.gift==="pending"&&!V26.giftToast;if(hold)V26.giftToast=1;
    var r=_mgo.apply(this,arguments);if(hold)V26.giftToast=0;
    if(st==="heroes"&&MENU.toasts)MENU.toasts=MENU.toasts.filter(function(q){return String(q.txt).indexOf("Regalo en TIENDA")<0;});return r;};
  if(typeof profLoad==="function"){var _pl=profLoad;profLoad=function(){var p=_pl.apply(this,arguments);try{v261P();}catch(e){}return p;};}
})();

/* ---------------- chests: Mítico + Legendario, odds tables, stats ---------------- */
CHEST.mitico={n:"Mítico",c:"#ff5252",c2:"#4a0008",img:"chest_m",p:0,coins:[800,1200],pxp:0,skin:10,pcs:[10,14],pcsP:12,gp:20,g:[20,35]};
CHEST.legendario={n:"Legendario",c:"#ffc107",c2:"#5d3a00",img:"chest_l",p:0,coins:[1400,2000],pxp:0,skin:14,pcs:[15,20],pcsP:12,gp:22,g:[35,60]};
CH_TL.mitico={C:2.0,cues:[[0,"cx_riser_a"]],boom:["cx_burst_a"],shake:11,punch:0.12,vib:[60,40,60,40,160],nR:16,stars:150,coins:24,gems:22};
CH_TL.legendario={C:2.3,cues:[[0,"cx_riser_a"],[1.2,"cx_shimmer"]],boom:["cx_burst_a","cx_myth"],shake:13,punch:0.14,vib:[60,40,60,40,60,40,200],nR:20,stars:180,coins:30,gems:26};
CX2.need.mitico=4;CX2.need.legendario=5;
V26_TOKROLL.mitico=[110,160];V26_TOKROLL.legendario=[180,260];
var V261_ODDS={
  poco:{rolls:1,t:[["coins",50],["tok",28],["gems",12],["pcs",7],["skin",2.5],["ab",0.5]]},
  epico:{rolls:2,t:[["coins",36],["tok",30],["gems",16],["pcs",10],["skin",6],["ab",2]]},
  asombroso:{rolls:3,t:[["coins",26],["tok",30],["gems",18],["pcs",12],["skin",10],["ab",4]]},
  mitico:{rolls:3,t:[["coins",22],["tok",30],["gems",20],["pcs",12],["skin",10],["ab",6]]},
  legendario:{rolls:4,t:[["coins",15],["tok",28],["gems",22],["pcs",12],["skin",14],["ab",9]]}};
var V261_AMT={
  poco:{coins:[100,180],bc:[60,120],gems:[2,4],pcs:[2,3],pxp:80},
  epico:{coins:[260,420],bc:[150,250],gems:[6,12],pcs:[4,6],pxp:200},
  asombroso:{coins:[650,950],bc:[300,500],gems:[15,25],pcs:[8,10],pxp:400},
  mitico:{coins:[800,1200],bc:[400,650],gems:[20,35],pcs:[10,14],pxp:0},
  legendario:{coins:[1400,2000],bc:[700,1000],gems:[35,60],pcs:[15,20],pxp:0}};
var V261_ROLLN={coins:["🪙","Monedas extra"],tok:["⚡","Fichas extra"],gems:["💎","Gemas"],pcs:["🧩","Piezas de aspecto"],skin:["👕","Aspecto nuevo"],ab:["✨","Gadget o estelar"]};
var V261_ORDER={coins:0,pxp:1,gems:2,tok:3,pieces:4,ab:5,skin:6};
function v261OddsSum(r){var O=V261_ODDS[r],s=0;O.t.forEach(function(q){s+=q[1];});return Math.round(s*1000)/1000;}
function v261Pick(T){var r=Math.random()*100,a=0;for(var i=0;i<T.length;i++){a+=T[i][1];if(r<a)return T[i];}return T[0];}
function v261AbPool(r){var L=[];v26HeroIds().filter(v26HeroOk).forEach(function(h){v26List(h).forEach(function(a){if(v26Owns(a.id))return;if(a.k==="h"&&r!=="legendario")return;L.push(a);});});return L;}
function v261RollItem(r,key,A,used){var w;
  if(key==="coins")w={k:"coins",n:p21Rand(A.bc[0],A.bc[1])};
  else if(key==="tok")w=bzRollTokenReward(r in V26_TOKROLL?r:"poco");
  else if(key==="gems")w={k:"gems",n:p21Rand(A.gems[0],A.gems[1])};
  else if(key==="pcs"){var l=lockedRealSkins().filter(function(s){return !used[s.hero+":"+s.id];});if(l.length){var s=l[Math.floor(Math.random()*l.length)];used[s.hero+":"+s.id]=1;w={k:"pieces",hero:s.hero,id:s.id,n:p21Rand(A.pcs[0],A.pcs[1])};}else w={k:"coins",n:p21Rand(A.bc[0],A.bc[1]),bonus:1};}
  else if(key==="skin"){var l2=lockedRealSkins().filter(function(s){return !used[s.hero+":"+s.id];});if(l2.length){var ex=l2.filter(function(s){return s.ex;}),pool=ex.length&&Math.random()<0.6?ex:l2,s2=pool[Math.floor(Math.random()*pool.length)];used[s2.hero+":"+s2.id]=1;w={k:"skin",hero:s2.hero,id:s2.id};}else w={k:"gems",n:A.gems[1]*2,fb:1};}
  else if(key==="ab"){var P2=v261AbPool(r).filter(function(a){return !used[a.id];});if(P2.length){var a=P2[Math.floor(Math.random()*P2.length)];used[a.id]=1;w={k:"ab",id:a.id};}else w={k:"gems",n:A.gems[1],fb:1};}
  return w;}
chestRewards=function(r){var A=V261_AMT[r]||V261_AMT.poco,O=V261_ODDS[r]||V261_ODDS.poco,out=[],used={};
  out.push({k:"coins",n:p21Rand(A.coins[0],A.coins[1])});if(A.pxp)out.push({k:"pxp",n:A.pxp});
  out.push(bzRollTokenReward(r in V26_TOKROLL?r:"poco"));
  for(var i=0;i<O.rolls;i++){var q=v261Pick(O.t),w=v261RollItem(r,q[0],A,used);w.roll=q[0];w.pct=q[1];out.push(w);}
  out.sort(function(a,b){return (V261_ORDER[a.k]|0)-(V261_ORDER[b.k]|0);});
  V261.lastRoll={r:r,rw:out};return out;};
(function(){var _ra=rewardApply;rewardApply=function(w){if(w&&w.k==="ab"){var P=v26P(),a=V26_BYID[w.id];if(!a||P.own[w.id]){w.k="gems";w.n=20;w.dupAb=1;gemsAdd(20,"cofre");return w;}P.own[w.id]=1;return w;}return _ra.apply(this,arguments);};
  var _rl=p21RewardLabel;p21RewardLabel=function(w){if(w&&w.k==="ab"){var a=V26_BYID[w.id];return ["✨",a?a.n:w.id,(a?V26_KIND[a.k].n.charAt(0)+V26_KIND[a.k].n.slice(1).toLowerCase()+" · "+v26HeroName(a.hero):""),a?V26_KIND[a.k].col:"#fff"];}return _rl.apply(this,arguments);};
  var _rr=rwRar;rwRar=function(w){if(w&&w.k==="ab"){var a=V26_BYID[w.id];return a&&a.k==="h"?"legendaria":"mitica";}if(w&&w.k==="tok")return w.n>=100?"epica":"rara";return _rr.apply(this,arguments);};
  var _rb=rwBig;rwBig=function(w,r){if(r==="mitico"||r==="legendario")r="asombroso";if(w&&w.k==="ab")return {lv:2,txt:"¡HABILIDAD NUEVA!",col:V26_KIND[(V26_BYID[w.id]||{k:"g"}).k].col,R:"mitica"};return _rb.call(this,w,r);};
  var _cb=cx2Boom;cx2Boom=function(r){return _cb.call(this,r==="mitico"||r==="legendario"?"asombroso":r);};
  var _cr=cx2Riser;cx2Riser=function(d,r){return _cr.call(this,d,r==="mitico"||r==="legendario"?"asombroso":r);};
  /* odds panel while the chest waits for its taps; stats line on the summary */
  var _dc=drawChestOpen;drawChestOpen=function(){var O=P21.open;_dc.apply(this,arguments);try{if(O&&O.r&&P21.open===O&&!O.boom)v261OddsPanel(O);}catch(e){V261.err++;V261.errMsg=String(e&&e.message);}};
  var _cs=cx2Summary;cx2Summary=function(O,k,MT){_cs.apply(this,arguments);try{if(O&&O.r)v261Stats(O,k);}catch(e){V261.err++;V261.errMsg=String(e&&e.message);}};
})();
function v261OddsPanel(O){var r=O.r,C=CHEST[r],A=V261_AMT[r],Od=V261_ODDS[r];if(!Od)return;var s=layout.safe,S=Math.min(SH*0.44,200),a=O.ph==="charge"?Math.max(0,1-(O.t-O.tC)*3):Math.min(1,O.t*3);if(a<=0)return;
  V261.oddsN=(V261.oddsN|0)+1;var x=SW/2+S*0.72,w=Math.min(250,SW-s.r-12-x),h=Math.min(SH-s.t-s.b-80,40+3*13+Od.t.length*21+14),y=SH*0.44-h/2-10;if(w<150)return;
  var col=C.c==="rainbow"?rainbowCol(MENU.t||0):C.c;
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle="rgba(8,6,18,0.86)";roundRect(ctx,x,y,w,h,12);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.6;roundRect(ctx,x+0.8,y+0.8,w-1.6,h-1.6,12);ctx.stroke();
  v253T("📊 PROBABILIDADES",x+10,y+13,10.5,w-20,"#ffe08a","left","900");v253T("Cofre "+C.n,x+w-10,y+13,8.5,w*0.4,col,"right","900",0);
  var tl=v26TokRange(r),yy=y+30;v253T("SEGURO:",x+10,yy,8,w-20,"#b9f6ca","left","900",0);yy+=12;
  v253T("🪙 "+fmtN(A.coins[0])+"–"+fmtN(A.coins[1])+"   ⚡ "+tl[0]+"–"+tl[1]+" fichas"+(A.pxp?"   🎖️ +"+A.pxp+" XP":""),x+10,yy,8.5,w-20,"#fff","left","800",0);yy+=14;
  v253T(Od.rolls+(Od.rolls>1?" TIRADAS EXTRA (cada una):":" TIRADA EXTRA:"),x+10,yy,8,w-20,"#80d8ff","left","900",0);yy+=11;
  for(var i=0;i<Od.t.length;i++){var q=Od.t[i],N=V261_ROLLN[q[0]],lbl=N[0]+" "+(q[0]==="ab"&&r==="legendario"?"Habilidad (incl. hiper)":N[1]),bw=w-20-44,f=q[1]/60;
    v253T(lbl,x+10,yy+5,8.5,bw,"#e8e0f0","left","800",0);ctx.fillStyle="rgba(255,255,255,0.1)";ctx.fillRect(x+10,yy+11,bw,4);ctx.fillStyle=q[0]==="skin"||q[0]==="ab"?"#ff80ab":col;ctx.fillRect(x+10,yy+11,bw*Math.min(1,f),4);
    v253T((q[1]%1?String(q[1]).replace(".",","):q[1])+" %",x+w-10,yy+8,9.5,40,"#fff","right","900",0);yy+=21;}
  ctx.restore();}
function v26TokRange(r){var R=V26_TOKROLL[r]||[10,20];return R;}
function v261Stats(O,k){if(k<0.7)return;V261.statsN=(V261.statsN|0)+1;var s=layout.safe,rw=O.rw,parts=[],tok=0;for(var i=0;i<rw.length;i++){var w=rw[i];if(w.k==="tok")tok+=w.n;if(w.roll){var N=V261_ROLLN[w.roll];parts.push(N[0]+" "+N[1]+" "+(w.pct%1?String(w.pct).replace(".",","):w.pct)+" %");}}
  var a=Math.min(1,(k-0.7)/0.3),txt="📊 Cofre "+CHEST[O.r].n+" · "+rw.length+" objetos"+(tok?" · ⚡ "+tok+" fichas":"")+(parts.length?"  |  Tiradas: "+parts.join(" · "):"");
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle="rgba(10,6,20,0.8)";var y=SH-s.b-46;roundRect(ctx,SW*0.08,y-11,SW*0.84,22,11);ctx.fill();v253T(txt,SW/2,y,10,SW*0.82,"#e8e0f0","center","800",0);ctx.restore();}
/* the «i» chest info on the title: odds for all 5 chests */
drawChestInfo=function(){var s=layout.safe,w=Math.min(720,SW-s.l-s.r-20),h=Math.min(SH-s.t-s.b-16,330),x=(SW-w)/2,y=(SH-h)/2,ks=["poco","epico","asombroso","mitico","legendario"],cw=(w-28-4*6)/5,i,j;
  ctx.fillStyle="rgba(6,4,12,0.75)";ctx.fillRect(0,0,SW,SH);mPanel(x,y,w,h,16,0.97);
  mText("📊 Probabilidades de los cofres",x+w/2,y+18,15,"#ffe08a","center","900",4);
  for(i=0;i<5;i++){var r=ks[i],C=CHEST[r],A=V261_AMT[r],O=V261_ODDS[r],xx=x+14+i*(cw+6),yy=y+34,col=C.c==="rainbow"?rainbowCol(MENU.t||0):C.c,tl=V26_TOKROLL[r];
    ctx.fillStyle="rgba(255,255,255,0.05)";roundRect(ctx,xx,yy,cw,h-60,12);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.6;roundRect(ctx,xx,yy,cw,h-60,12);ctx.stroke();
    var im=chestImg(r,0);if(im){var iw=Math.min(cw*0.55,52),ih=iw*im.height/im.width;ctx.drawImage(im,xx+cw/2-iw/2,yy+4,iw,ih);}
    v253T(C.n,xx+cw/2,yy+62,11,cw-6,col,"center","900");v253T(C.p?"Al ganar: "+C.p+" %":"Pase Galáctico",xx+cw/2,yy+75,7.5,cw-6,"#cfc6df","center","800",0);
    v253T("🪙 "+fmtN(A.coins[0])+"–"+fmtN(A.coins[1]),xx+cw/2,yy+90,8,cw-6,"#fff","center","800",0);v253T("⚡ "+tl[0]+"–"+tl[1]+" fichas",xx+cw/2,yy+102,8,cw-6,"#ffb74d","center","800",0);
    v253T("+"+O.rolls+" tirada"+(O.rolls>1?"s":"")+":",xx+cw/2,yy+116,7.5,cw-6,"#80d8ff","center","900",0);
    for(j=0;j<O.t.length;j++){var q=O.t[j],N=V261_ROLLN[q[0]];v253T(N[0]+" "+(q[1]%1?String(q[1]).replace(".",","):q[1])+" %",xx+cw/2,yy+128+j*11.5,8,cw-6,"#e8e0f0","center","800",0);}}
  v253T("Cofres al ganar o al llegar a la ronda 6 (4 ranuras) · Míticos y Legendarios: Pase Galáctico",x+w/2,y+h-11,8,w-20,"#b0a8c0","center","700",0);
  mHit("ov_info",0,0,SW,SH);};

/* ---------------- v26.0 cosmetic fixes ---------------- */
v26RowBtn=function(a,x,y,w,h,idp){var B=v26BuyState(a),eq=v26Eq(a.hero,a.k)===a.id;
  if(B.own){if(a.k==="h")mButton(idp,x,y,w,h,"✔ TUYA",null,"purple",{fs:10});else mButton(idp,x,y,w,h,eq?"EQUIPADO ✔":"EQUIPAR",null,eq?"gold":"green",{fs:10});}
  else if(B.lock)mButton(idp,x,y,w,h,"🔒 NIVEL "+B.need,null,"grey",{fs:10});
  else mButton(idp,x,y,w,h,"🪙"+fmtN(B.c)+" · 💎"+B.g,null,PROF.coins>=B.c||(PROF.gems|0)>=B.g?"teal":"grey",{fs:w<96?8.5:9.5,shine:1});};

try{v261P();}catch(e){}
window.__v261={V:V261,FREE:V261_FREE,PAID:V261_PAID,SKINS:V261_SKINS,ODDS:V261_ODDS,AMT:V261_AMT,PLUS:V261_PLUS,
  state:function(){var P=v261P();return {xp:PROF.pass.xp,tier:passTier(),plus:P.plus,plusSrc:P.plusSrc,fc:Object.keys(P.fc).map(Number),pc:Object.keys(P.pc).map(Number),bx:P.bx,bf:P.bf,bp:P.bp,mig:P.mig,legacy:v261Legacy(),claimable:passClaimable(),err:V261.err,errMsg:V261.errMsg,modal:V261.modal,buy:V261.buy?V261.buy.st:null};},
  claim:v261Claim,claimAll:v261ClaimAll,claimBonus:v261ClaimBonus,claimLegacy:v261ClaimLegacy,buyGems:v261BuyGems,unlock:v261Unlock,oddsSum:v261OddsSum,totals:v261Totals,
  hit:function(id){var H=MENU.hits.filter(function(q){return q.id===id;});var q=H[H.length-1];return q?{x:q.x+q.w/2,y:q.y+q.h/2,w:q.w,h:q.h,x0:q.x,y0:q.y}:null;},
  hits:function(re){var R=new RegExp(re);return MENU.hits.filter(function(q){return R.test(q.id);}).map(function(q){return {id:q.id,x:q.x,y:q.y,w:q.w,h:q.h};});},
  lastRoll:function(){return V261.lastRoll?JSON.parse(JSON.stringify(V261.lastRoll)):null;}};
