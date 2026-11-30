/* v23.5 — 1) GOMPA'S DUMBBELLS: the yelling "grunt" recording that played on every throw (2+ times a second) is gone.
   Throws now make a heavy metal swing whoosh and hits a metallic clank + body thud (all synthesized for Block Z,
   assets/sfx/sx_bell_throw1-2 / sx_bell_hit1-3, ~5 KB each), random variant + pitch, quieter with distance,
   own cooldowns so double/triple dumbbells never stack into noise. The Superataque keeps its intended roar.
   2) WORLD SELECT: chapter tabs (see below). */
var BELLSFX={tLast:-9,hLast:-9,lastT:-1,lastH:-1,st:{throw:0,hit:0,skip:0}};
(function(){
  var ks=["sx_bell_throw1","sx_bell_throw2","sx_bell_hit1","sx_bell_hit2","sx_bell_hit3"];
  ks.forEach(function(k){SFX_FILES[k]="assets/sfx/"+k+".mp3";});
  function load(){audio.sfxRaw=audio.sfxRaw||{};
    ks.forEach(function(k){if(audio.sfxRaw[k]||(audio.sfxBuf&&audio.sfxBuf[k]))return;
      fetch(SFX_FILES[k]+"?v=23.5").then(function(r){return r&&r.ok?r.arrayBuffer():null;}).then(function(ab){if(ab){audio.sfxRaw[k]=ab;if(audio.ctx)decodeFetchedSfx();}}).catch(function(){});});}
  try{load();}catch(e){}
})();
function bellPick(n,last){var v=(sfxRand()*n)|0;if(v===last)v=(v+1)%n;return v;}
function bellThrowSfx(p){
  if(!audio||!audio.ctx||typeof playSfxBuf!=="function")return;
  var t=audio.ctx.currentTime;if(t-BELLSFX.tLast<0.09){BELLSFX.st.skip++;return;}
  var v=bellPick(2,BELLSFX.lastT);BELLSFX.lastT=v;
  if(playSfxBuf("sx_bell_throw"+(v+1),0.42,(p&&p.heavyBell?0.88:1)*(0.94+sfxRand()*0.12))){BELLSFX.tLast=t;BELLSFX.st.throw++;}
}
function bellHitSfx(b,z,big){
  if(!audio||!audio.ctx||typeof playSfxBuf!=="function")return;
  var t=audio.ctx.currentTime;if(t-BELLSFX.hLast<0.06){BELLSFX.st.skip++;return;}
  var v=bellPick(3,BELLSFX.lastH);BELLSFX.lastH=v;
  var dv=(z&&typeof dsDistVol==="function")?dsDistVol(z):1;
  var rate=(big?0.8:(b&&b.heavy?0.88:1))*(0.93+sfxRand()*0.14);
  if(playSfxBuf("sx_bell_hit"+(v+1),(big?0.75:0.55)*dv,rate)){BELLSFX.hLast=t;BELLSFX.st.hit++;}
}
window.__bell={stats:function(){return JSON.parse(JSON.stringify(BELLSFX.st));},ready:function(){return !!(audio.sfxBuf&&audio.sfxBuf.sx_bell_hit1&&audio.sfxBuf.sx_bell_throw1);}};
/* the hero's own pain voice: at most one every 0.5 s in combat (in big hordes it fired ~1/s, every hero) */
(function(){var _s=sfx,last=-9;
  sfx=function(name){
    if(name==="hurt"&&typeof game!=="undefined"&&game&&game.state==="playing"&&audio&&audio.ctx){var t=audio.ctx.currentTime;if(t-last<0.5){BELLSFX.st.skip++;return;}last=t;}
    return _s.apply(this,arguments);};
})();
