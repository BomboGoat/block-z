/* v27.2 — Código de creador en Ajustes (t226u).
   Discreet entry: 5 quick taps on «Versión v27.2» (bottom-left of Ajustes) open a touch numeric pad.
   The code is never stored: the typed digits go through PBKDF2-SHA256 (150 000 iterations, random 16-byte salt) and the
   derived bits are compared (constant-ish) with the stored derived value. Client-side checks can't be perfectly secret,
   but the code itself cannot be read from the shipped files.
   Success -> persisted creator/admin mode (PROF._admin=1 + PROF._dev=1): all heroes, worlds W1–W6, all skins (incl. Pase
   Galáctico), all gadgets / star powers / hypercharges, hero levels 10, PASE PLUS active, unlimited coins/gems/fichas,
   free purchases. The normal profile is snapshotted (localStorage "bz_admin_snap") before enabling and restored when
   admin mode is turned off from Ajustes. */
var V272={pad:null,taps:[],busy:0,fail:0,lockUntil:0,admin:0,saveT:0,snap:null,msg:"",msgT:0,msgCol:"#fff",it:150000};
var V272_SALT="6b1f9c3e7a2d40b58e13c6f7a904d2e5",V272_HASH="0c75463206de1b31c6235a6361f84d6e7269d1251740286cf334ed24d697950c";
var V272_SNAP="bz_admin_snap",V272_COINS=9999999,V272_GEMS=999999,V272_TOK=9999;
function v272Hex(buf){var a=new Uint8Array(buf),s="",i;for(i=0;i<a.length;i++)s+=(a[i]<16?"0":"")+a[i].toString(16);return s;}
function v272Unhex(h){var a=new Uint8Array(h.length/2),i;for(i=0;i<a.length;i++)a[i]=parseInt(h.substr(i*2,2),16);return a;}
/* constant-ish compare: always walks every character */
function v272Eq(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;var d=0,i;for(i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
function v272Derive(code){
  var subtle=null;try{subtle=(window.crypto&&(crypto.subtle||crypto.webkitSubtle))||null;}catch(e){}
  if(!subtle||!subtle.importKey)return Promise.resolve(null);
  var enc=new TextEncoder();
  return subtle.importKey("raw",enc.encode(String(code)),{name:"PBKDF2"},false,["deriveBits"]).then(function(k){
    return subtle.deriveBits({name:"PBKDF2",salt:v272Unhex(V272_SALT),iterations:V272.it,hash:"SHA-256"},k,256);}).then(v272Hex,function(){return null;});
}
function v272Admin(){try{return !!(PROF&&PROF._admin);}catch(e){return false;}}
/* ---------- unlocks that _dev does not cover ---------- */
(function(){
  if(typeof w2Unlocked==="function"){var _w2=w2Unlocked;w2Unlocked=function(){if(v272Admin())return true;return _w2.apply(this,arguments);};}
  if(typeof w3Unlocked==="function"){var _w3=w3Unlocked;w3Unlocked=function(){if(v272Admin())return true;return _w3.apply(this,arguments);};}
  if(typeof unlockedReq==="function"){var _ur=unlockedReq;unlockedReq=function(it,key){if(v272Admin()&&key&&key.indexOf("skin:")===0)return 1;return _ur.apply(this,arguments);};}
  if(typeof v26Owns==="function"){var _o=v26Owns;v26Owns=function(id){if(v272Admin())return true;return _o.apply(this,arguments);};}
  if(typeof v26Level==="function"){var _l=v26Level;v26Level=function(h){if(v272Admin())return 10;return _l.apply(this,arguments);};}
  if(typeof v26BuyState==="function"){var _bs=v26BuyState;v26BuyState=function(a){if(v272Admin())return {own:1};return _bs.apply(this,arguments);};}
  /* free purchases in admin mode: the balance check always passes and nothing is deducted (top-up keeps the numbers full) */
})();
function v272TopUp(){
  if(!v272Admin()||!PROF)return;
  var ch=0;
  if((PROF.coins|0)<V272_COINS){PROF.coins=V272_COINS;ch=1;}
  if((PROF.gems|0)<V272_GEMS){PROF.gems=V272_GEMS;ch=1;}
  try{var P=typeof v26P==="function"?v26P():null;if(P){v26HeroIds().forEach(function(h){if((P.tok[h]|0)<V272_TOK){P.tok[h]=V272_TOK;ch=1;}});}}catch(e){}
  try{var Q=typeof v261P==="function"?v261P():null;if(Q&&!Q.plus){Q.plus=1;Q.plusSrc="admin";ch=1;}}catch(e){}
  if(!PROF._dev){PROF._dev=1;ch=1;}
  if(ch){try{profSave();}catch(e){}}
}
(function(){var _ps=profSave,busy=0;profSave=function(){if(!busy&&v272Admin()){busy=1;try{if((PROF.coins|0)<V272_COINS)PROF.coins=V272_COINS;if((PROF.gems|0)<V272_GEMS)PROF.gems=V272_GEMS;}catch(e){}busy=0;}return _ps.apply(this,arguments);};})();
/* free purchases: wrap the spending functions so admin mode never loses currency (and never fails for lack of it) */
(function(){
  if(typeof v26Buy==="function"){var _b=v26Buy;v26Buy=function(id,cur){if(!v272Admin())return _b.apply(this,arguments);
    var a=V26_BYID[id];if(!a)return false;var P=v26P();if(P.own[id])return false;P.own[id]=1;if(a.k!=="h"){P.eq[a.hero]=P.eq[a.hero]||{};P.eq[a.hero][a.k]=id;}profSave();try{v26Snd("v26_unlock",0.9);}catch(e){}return true;};}
})();
/* ---------- enable / disable ---------- */
function v272Clone(o){return JSON.parse(JSON.stringify(o));}
function v272Enable(){
  if(!PROF||PROF._admin)return false;
  try{lsSet(V272_SNAP,v272Clone(PROF));}catch(e){}
  PROF._admin=1;PROF._dev=1;
  try{var Q=v261P();if(!Q.plus){Q.plus=1;Q.plusSrc="admin";}}catch(e){}
  try{PROF.pass=PROF.pass||{xp:0,claimed:{}};PROF.pass.xp=Math.max(PROF.pass.xp|0,V261_T*V261_XP);}catch(e){}
  v272TopUp();try{profSave();}catch(e){}
  try{if(typeof wjUnlocked==="function"&&wjUnlocked()&&typeof wjLoad==="function")wjLoad();}catch(e){}
  try{if(typeof pfUnlocked==="function"&&pfUnlocked()&&typeof pfLoad==="function")pfLoad();}catch(e){}
  try{if(typeof troeUnlocked==="function"&&troeUnlocked()&&typeof troeLoad==="function")troeLoad();}catch(e){}
  try{["__w2","__w3","__w4","__w5","__w6"].forEach(function(k){});if(typeof w2LoadImg==="function")w2LoadImg();}catch(e){}
  V272.admin=1;return true;
}
function v272Disable(){
  if(!PROF||!PROF._admin)return false;
  var snap=null;try{snap=lsGet(V272_SNAP,null);}catch(e){}
  var keepSet=PROF.set?v272Clone(PROF.set):null;
  if(snap&&typeof snap==="object"){
    Object.keys(PROF).forEach(function(k){delete PROF[k];});
    Object.keys(snap).forEach(function(k){PROF[k]=snap[k];});
    if(keepSet)PROF.set=keepSet; /* keep the audio/graphics preferences as they are now */
  }
  delete PROF._admin;if(!(snap&&snap._dev))delete PROF._dev;
  try{localStorage.removeItem(V272_SNAP);}catch(e){}
  try{profSave();}catch(e){}
  try{if(selectedHero==="troe"&&typeof troeUnlocked==="function"&&!troeUnlocked())selectedHero="classic";}catch(e){}
  V272.admin=0;return true;
}
/* ---------- settings UI ---------- */
function v272VerRect(){var s=layout.safe,w=Math.min(600,SW-s.l-s.r-24),x=(SW-w)/2,y=s.t+52,h=SH-s.b-10-y;return {x:x+8,y:y+h-36,w:120,h:30};}
function v272OffRect(){var R=v272VerRect();return {x:R.x+118,y:R.y+1,w:150,h:28};}
function v272Note(t,col){V272.msg=t;V272.msgT=2.4;V272.msgCol=col||"#fff";}
if(typeof drawSettingsMenu==="function"){var _v272ds=drawSettingsMenu;drawSettingsMenu=function(){
  var r=_v272ds.apply(this,arguments);
  try{
    var R=v272VerRect();mHit("v272_ver",R.x,R.y,R.w,R.h);
    if(v272Admin()){var O=v272OffRect();mButton("v272_off",O.x,O.y,O.w,O.h,"🛡️ Admin: ON · desactivar",null,"dark",{fs:9.5});}
    if(V272.pad)v272DrawPad();
  }catch(e){}
  return r;};}
function v272PadGeo(){
  var s=layout.safe,pw=Math.min(300,SW-s.l-s.r-20),ph=Math.min(SH-s.t-s.b-12,400),x=(SW-pw)/2,y=(SH-ph)/2;
  var top=58,gap=6,bw=(pw-24-gap*2)/3,bh=Math.min(46,(ph-top-44-gap*3)/4);
  return {x:x,y:y,w:pw,h:top+4*(bh+gap)+40,bw:bw,bh:bh,gap:gap,top:top};
}
function v272DrawPad(){
  var P=V272.pad,G=v272PadGeo(),i;
  ctx.save();ctx.fillStyle="rgba(0,0,0,0.72)";ctx.fillRect(0,0,SW,SH);mHit("v272_bg",0,0,SW,SH);
  ctx.fillStyle="#171b24";roundRect(ctx,G.x,G.y,G.w,G.h,16);ctx.fill();ctx.strokeStyle="#ffd84a";ctx.lineWidth=2;roundRect(ctx,G.x,G.y,G.w,G.h,16);ctx.stroke();
  mHit("v272_box",G.x,G.y,G.w,G.h);
  v232T("CÓDIGO",G.x+G.w/2,G.y+18,15,"#ffd84a","center","900",false);
  /* dots */
  var n=P.val.length,dots=Math.max(9,n),dw=Math.min(16,(G.w-40)/dots),x0=G.x+G.w/2-dw*dots/2;
  for(i=0;i<dots;i++){ctx.beginPath();ctx.arc(x0+dw*i+dw/2,G.y+40,4.5,0,7);if(i<n){ctx.fillStyle="#ffe082";ctx.fill();}else{ctx.strokeStyle="#6b7280";ctx.lineWidth=1.5;ctx.stroke();}}
  var keys=["1","2","3","4","5","6","7","8","9","⌫","0","OK"];
  for(i=0;i<12;i++){var c=i%3,r=(i/3)|0,kx=G.x+12+c*(G.bw+G.gap),ky=G.y+G.top+r*(G.bh+G.gap),k=keys[i];
    ctx.fillStyle=k==="OK"?"#2e7d32":k==="⌫"?"#3a2a2a":"#262c38";roundRect(ctx,kx,ky,G.bw,G.bh,10);ctx.fill();ctx.strokeStyle="rgba(255,255,255,0.14)";ctx.lineWidth=1;roundRect(ctx,kx,ky,G.bw,G.bh,10);ctx.stroke();
    v232T(V272.busy&&k==="OK"?"…":k,kx+G.bw/2,ky+G.bh/2+1,k==="OK"?15:20,"#fff","center","900",false);
    mHit("v272_k_"+k,kx,ky,G.bw,G.bh,{k:k});}
  var fy=G.y+G.top+4*(G.bh+G.gap)+16;
  var locked=performance.now()<V272.lockUntil;
  v232T(locked?"Demasiados intentos. Espera un poco.":(V272.msgT>0?V272.msg:"Introduce el código"),G.x+G.w/2,fy,11,locked?"#ff8a80":V272.msgT>0?V272.msgCol:"#9aa0ad","center","700",false);
  mButton("v272_close",G.x+G.w-34,G.y+4,30,26,"✕",null,"dark",{fs:13});
  ctx.restore();
}
function v272OpenPad(){V272.pad={val:""};V272.msgT=0;try{sfx("card");}catch(e){}}
function v272Submit(){
  var P=V272.pad;if(!P||V272.busy)return;
  if(performance.now()<V272.lockUntil){v272Note("Demasiados intentos. Espera un poco.","#ff8a80");return;}
  if(!P.val){return;}
  V272.busy=1;var code=P.val;
  v272Derive(code).then(function(h){V272.busy=0;if(!V272.pad)return;
    if(h&&v272Eq(h,V272_HASH)){V272.fail=0;V272.pad=null;if(v272Admin()){v272Note("");try{menuToast("🛡️ El modo creador ya está activo","#ffe082");}catch(e){}}
      else{v272Enable();try{sfx("rarity4");}catch(e){}try{menuToast("🛡️ MODO CREADOR ACTIVADO: todo desbloqueado","#ffe082");}catch(e){}}}
    else{V272.fail++;V272.pad.val="";v272Note(h?"Código incorrecto":"No se puede comprobar el código","#ff8a80");try{sfx("hurt");}catch(e){}
      if(V272.fail>=5){V272.lockUntil=performance.now()+30000;V272.fail=0;}}
  });
}
function v272Key(k){var P=V272.pad;if(!P)return;try{sfx("click");}catch(e){}
  if(k==="⌫")P.val=P.val.slice(0,-1);else if(k==="OK")v272Submit();else if(/^[0-9]$/.test(k)&&P.val.length<12)P.val+=k;}
if(typeof menuAction==="function"){var _v272ma=menuAction;menuAction=function(h){
  var id=h&&h.id;
  if(V272.pad){
    if(id==="v272_bg"||id==="v272_close"){V272.pad=null;try{sfx("click");}catch(e){}return;}
    if(id&&id.indexOf("v272_k_")===0){v272Key(h.data?h.data.k:id.slice(7));return;}
    if(id==="v272_box")return;
    return; /* modal: swallow the rest */
  }
  if(id==="v272_ver"&&game.state==="settings"){var now=performance.now();V272.taps=V272.taps.filter(function(t){return now-t<2500;});V272.taps.push(now);
    if(V272.taps.length>=5){V272.taps=[];v272OpenPad();}return;}
  if(id==="v272_off"){v272Disable();try{sfx("click");}catch(e){}try{menuToast("Modo creador desactivado: progreso normal restaurado","#b3e5fc");}catch(e){}return;}
  return _v272ma.apply(this,arguments);};}
/* physical keyboard (desktop / tablets with keyboard) while the pad is open */
try{window.addEventListener("keydown",function(e){if(!V272.pad)return;var k=e.key;
  if(/^[0-9]$/.test(k))v272Key(k);else if(k==="Backspace")v272Key("⌫");else if(k==="Enter")v272Key("OK");else if(k==="Escape")V272.pad=null;else return;e.preventDefault();},true);}catch(e){}
/* keep balances topped up (cheap: once per 0.5 s, only in admin mode) */
(function(){var last=0;function tick(t){try{if(t-last>500){last=t;if(V272.msgT>0)V272.msgT-=0.5;v272TopUp();}}catch(e){}requestAnimationFrame(tick);}try{requestAnimationFrame(tick);}catch(e){}})();
try{setTimeout(function(){try{if(v272Admin()){V272.admin=1;v272TopUp();}}catch(e){}},0);}catch(e){}
window.__v272={state:function(){return {admin:v272Admin()?1:0,dev:PROF&&PROF._dev?1:0,pad:V272.pad?{n:V272.pad.val.length}:null,busy:V272.busy,fail:V272.fail,coins:PROF&&PROF.coins,gems:PROF&&PROF.gems,snap:(function(){try{return !!localStorage.getItem(V272_SNAP);}catch(e){return false;}})()};},
  verRect:v272VerRect,offRect:v272OffRect,padGeo:v272PadGeo,derive:v272Derive,enable:v272Enable,disable:v272Disable,topUp:v272TopUp};
