/* v23.4 — DEATH VOICES. Every enemy family now dies with its own voice instead of the single shared groan:
   W1 zombies (común, corredor, reptador, grande, escupidor, explosivo, gritón) and Gorgon's demodogs,
   W2 ice zombies (each with frozen crack / shatter / frost layers), W3 demons (tormented souls with hell reverb,
   hellhounds, magma golems, imps, ash beetles, wraiths) and a long, unique death scream for every boss.
   Each family has 3-4 variants + random pitch (±8 %) and volume, never the same variant twice in a row.
   All clips are CC0 recordings processed for Block Z or synthesized (see CREDITS.txt) and live in two
   pre-decoded atlases (assets/sfx/dz_mobs.mp3, dz_boss.mp3) played with offset/duration: no extra buffers,
   no per-kill allocation beyond one source + gain node.
   Horde safety: max 6 death voices at once (oldest mob voice is faded out and replaced), max 2 per family,
   110 ms cooldown per family, quieter with distance; soft hit grunts are rare (v23.5: global 0.7 s cooldown, 20 %, 2 s per zombie, max 2).
   The player's own death sound and every other sfx are untouched. */
var DSFX={MAX:6,CAT_CAP:2,CD:0.11,HMAX:2,HCD:0.7,act:[],last:{},lastV:{},bus:null,loading:0,
  st:{plays:0,boss:0,hurt:0,cd:0,cap:0,steal:0,maxAct:0,noBuf:0,by:{}},kz:[]};
SFX_FILES.dz_mobs="assets/sfx/dz_mobs.mp3";SFX_FILES.dz_boss="assets/sfx/dz_boss.mp3";
function dsLoad(){
  if(DSFX.loading)return;DSFX.loading=1;audio.sfxRaw=audio.sfxRaw||{};
  ["dz_mobs","dz_boss"].forEach(function(k){
    if(audio.sfxRaw[k]||(audio.sfxBuf&&audio.sfxBuf[k]))return;
    fetch(SFX_FILES[k]+"?v=24.5.1").then(function(r){return r&&r.ok?r.arrayBuffer():null;}).then(function(ab){
      if(ab){audio.sfxRaw[k]=ab;if(audio.ctx)decodeFetchedSfx();}else DSFX.loading=0;
    }).catch(function(){DSFX.loading=0;});
  });
}
try{dsLoad();}catch(e){}
var DS_W3={w3_damned:"inf_condenado",w3_hound:"inf_can",w3_golem:"inf_golem",w3_imp:"inf_diablillo",w3_beetle:"inf_escarabajo",w3_wraith:"inf_espectro"};
var DS_W2={w2_walker:"hielo_congelado",w2_skater:"hielo_patinador",w2_brute:"hielo_bruto",w2_thrower:"hielo_lanzaesquirlas",w2_bomber:"hielo_bomba"};
var DS_W1={normal:"z_comun",splitter:"z_comun",fast:"z_rapido",jumper:"z_rapido",mini:"z_rapido",crawler:"z_reptador",tank:"z_grande",armored:"z_grande",brute:"z_grande",icebrute:"hielo_bruto",spitter:"z_escupidor",exploder:"z_explosivo",screamer:"z_griton"};
var DS_HURT={z_grande:"h_grande",hielo_bruto:"h_grande",inf_golem:"h_grande",perro_demonio:"h_bestia",inf_can:"h_bestia",inf_condenado:"h_demonio",inf_diablillo:"h_demonio",inf_espectro:"h_demonio",inf_escarabajo:null};
function dsBossKey(z){
  if(z.isColossus)return "colossus";if(z.isHome)return "icaro";if(z.isGorgon)return "gorgon";if(z.isThanos)return "vorgath";
  if(z.w3b)return z.w3b;
  if(z.cab)return z.cab;
  if(typeof WORLD!=="undefined"&&WORLD.cur===2)return "rey";
  return "jefe_final";
}
function dsCat(z){
  if(!z)return null;
  if(z.isBoss)return "b_"+dsBossKey(z);
  if(z.demodog)return "perro_demonio";
  if(z.w3&&DS_W3[z.w3])return DS_W3[z.w3];
  var w2=z.w2||(z.look&&z.look.w2);if(w2&&DS_W2[w2])return DS_W2[w2];
  return DS_W1[z.type]||"z_comun";
}
function dsBus(){
  if(DSFX.bus||!audio.ctx||!audio.sfxG)return DSFX.bus;
  try{DSFX.bus=audio.ctx.createGain();DSFX.bus.gain.value=1;DSFX.bus.connect(audio.sfxG);}catch(e){DSFX.bus=null;}
  return DSFX.bus;
}
function dsKill(r,t){
  try{r.g.gain.cancelScheduledValues(t);r.g.gain.setValueAtTime(Math.max(0.0001,r.g.gain.value),t);r.g.gain.linearRampToValueAtTime(0.0001,t+0.04);r.s.stop(t+0.05);}catch(e){}
  r.until=t;
}
/* name = atlas clip, cat = family for caps; returns 1 when it played */
function dsPlay(name,cat,vol,rate,kind){
  if(!audio||audio.mutedSfx||!audio.ctx||!audio.sfxG)return 0;
  var boss=kind==="boss",T=boss?DS_TAB.boss:DS_TAB.mobs,e=T&&T[name];if(!e)return 0;
  var buf=audio.sfxBuf&&audio.sfxBuf[boss?"dz_boss":"dz_mobs"];
  if(!buf){DSFX.st.noBuf++;dsLoad();decodeFetchedSfx();return 0;}
  var ctx=audio.ctx,t=ctx.currentTime,A=DSFX.act,i,same=0,mobs=0,hurts=0,old=null;
  for(i=A.length-1;i>=0;i--)if(A[i].until<=t)A.splice(i,1);
  for(i=0;i<A.length;i++){var r=A[i];if(r.kind==="boss")continue;if(r.kind==="hurt"){hurts++;continue;}mobs++;if(r.cat===cat)same++;if(!old||r.t0<old.t0)old=r;}
  if(kind==="hurt"){if(hurts>=DSFX.HMAX||mobs>=3)return 0;}
  else if(!boss){
    if(DSFX.last[cat]!=null&&t-DSFX.last[cat]<DSFX.CD){DSFX.st.cd++;return 0;}
    if(same>=DSFX.CAT_CAP){DSFX.st.cap++;return 0;}
    if(mobs>=DSFX.MAX&&old){dsKill(old,t);DSFX.st.steal++;for(i=0;i<A.length;i++)if(A[i]===old){A.splice(i,1);break;}}
  }
  var bus=dsBus()||audio.sfxG,g,s;
  try{g=ctx.createGain();s=ctx.createBufferSource();s.buffer=buf;s.playbackRate.value=rate||1;s.connect(g);g.connect(bus);
    g.gain.setValueAtTime(Math.max(0.0001,vol),t);
    var off=Math.max(0,e[0]-0.02),dur=e[1]+0.06;s.start(t,off,dur);}catch(err){return 0;}
  var rec={s:s,g:g,cat:cat,kind:kind,t0:t,until:t+(e[1]+0.06)/(rate||1)};A.push(rec);
  s.onended=function(){try{s.disconnect();g.disconnect();}catch(e2){}rec.until=0;};
  if(kind!=="hurt")DSFX.last[cat]=t;
  var nAct=0;for(i=0;i<A.length;i++)if(A[i].kind!=="hurt"&&A[i].kind!=="boss")nAct++;
  if(nAct>DSFX.st.maxAct)DSFX.st.maxAct=nAct;
  if(kind==="boss")DSFX.st.boss++;else if(kind==="hurt")DSFX.st.hurt++;else DSFX.st.plays++;
  DSFX.st.by[cat]=(DSFX.st.by[cat]||0)+1;
  return 1;
}
function dsVariant(cat){
  var n=(DS_TAB.n&&DS_TAB.n[cat])||0;if(!n)return null;
  var v=(sfxRand()*n)|0;if(n>1&&v===DSFX.lastV[cat])v=(v+1+((sfxRand()*(n-1))|0))%n;
  DSFX.lastV[cat]=v;return cat+"_"+v;
}
function dsDistVol(z){
  var p=game&&game.player;if(!p||!z)return 1;
  var d=Math.sqrt((z.x-p.x)*(z.x-p.x)+(z.y-p.y)*(z.y-p.y));
  return Math.max(0.35,Math.min(1,1.25-d/650));
}
function dsDeath(z){
  var cat=dsCat(z);if(!cat||cat.indexOf("b_")===0)return 0;
  var nm=dsVariant(cat);if(!nm)return 0;
  var rate=1+(sfxRand()-0.5)*0.16,vol=0.9*(0.82+sfxRand()*0.18)*dsDistVol(z);
  if(z.elite){rate*=0.9;vol*=1.12;}
  return dsPlay(nm,cat,vol,rate,"mob");
}
function dsBoss(z){
  if(!z||z._dsBoss)return 0;var k="b_"+dsBossKey(z);
  if(!DS_TAB.boss[k])k="b_jefe_final";
  z._dsBoss=1;return dsPlay(k,k,1.2,1,"boss");
}
function dsHurt(z,dmg){
  if(!z||z.dead||z.dying||!(z.hp>0)||!audio||!audio.ctx)return;
  var t=audio.ctx.currentTime,big=z.isBoss;
  if(DSFX.hLast!=null&&t-DSFX.hLast<DSFX.HCD)return;
  if((z._dsH||0)>t)return;
  var cat=big?(z.isThanos||z.w3b?"h_demonio":(z.w3b==="cerbero"||z.cab==="sugar")?"h_bestia":"h_grande"):DS_HURT[dsCat(z)];
  if(cat===undefined)cat="h_zombi";if(!cat)return;
  if(big){if(!(dmg>=z.maxHp*0.035))return;if(sfxRand()>0.5)return;z._dsH=t+3;}
  else{if(sfxRand()>0.2)return;z._dsH=t+2;}
  var nm=dsVariant(cat);if(!nm)return;
  if(dsPlay(nm,cat,(big?0.5:0.36)*dsDistVol(z),1+(sfxRand()-0.5)*0.14,"hurt"))DSFX.hLast=t;
}
(function(){
  /* the shared groan inside killZombie becomes the family voice; the body splat stays as a soft layer */
  var _sfx=sfx;
  sfx=function(name,extra){
    var z=DSFX.kz.length?DSFX.kz[DSFX.kz.length-1]:null;
    if(name==="death"&&z){
      if(!z._dsDone){z._dsDone=1;
        if(!z.isBoss)dsDeath(z);
        var w=typeof WORLD!=="undefined"?WORLD.cur:1;
        if(w!==2&&typeof playSfxBuf==="function"&&audio&&audio.ctx)playSfxBuf("sx_splat",w===3?0.2:0.32);
      }
      return;
    }
    return _sfx.apply(this,arguments);
  };
  /* the bosses' own scream replaces the generic W3 roar / Sugar whimper at the moment of death */
  if(typeof w3Sfx==="function"){var _w3s=w3Sfx;w3Sfx=function(name){var z=DSFX.kz.length?DSFX.kz[DSFX.kz.length-1]:null;if(z&&z.isBoss&&name==="w3_roar")return;return _w3s.apply(this,arguments);};}
  if(typeof cabSfx==="function"){var _cs=cabSfx;cabSfx=function(name){var z=DSFX.kz.length?DSFX.kz[DSFX.kz.length-1]:null;if(z&&z.isBoss&&name==="cab_whimper")return;return _cs.apply(this,arguments);};}
  var _kz=killZombie;
  killZombie=function(z){
    if(!z||z.dead)return _kz.apply(this,arguments);
    var wasDying=!!z.dying,ts0=z.ts;
    DSFX.kz.push(z);
    try{var r=_kz.apply(this,arguments);}finally{DSFX.kz.pop();}
    try{
      if(z.isBoss){
        var died=z.isThanos?(z.ts==="dying"&&ts0!=="dying"):(!wasDying&&(z.dying||z.dead));
        if(died)dsBoss(z);
      }else if(!wasDying&&(z.dying||z.dead)&&!z._dsDone){z._dsDone=1;dsDeath(z);} /* deaths that skip the shared groan */
    }catch(e){}
    return r;
  };
  var _hz=hurtZombie;
  hurtZombie=function(z,dmg,fromX,noChain,opts){
    var r=_hz.apply(this,arguments);
    try{if(z&&!(opts&&opts.quiet)&&!noChain)dsHurt(z,dmg);}catch(e){}
    return r;
  };
})();
if(typeof window!=="undefined")window.__dsfx={stats:function(){var s=JSON.parse(JSON.stringify(DSFX.st));s.act=DSFX.act.filter(function(r){return r.until>(audio.ctx?audio.ctx.currentTime:0);}).length;s.ready=!!(audio.sfxBuf&&audio.sfxBuf.dz_mobs&&audio.sfxBuf.dz_boss);return s;},
  cat:dsCat,play:function(nm,boss){return dsPlay(nm,nm,0.9,1,boss?"boss":"mob");},tab:function(){return DS_TAB;},reset:function(){DSFX.st={plays:0,boss:0,hurt:0,cd:0,cap:0,steal:0,maxAct:0,noBuf:0,by:{}};}};
