/* v22.2: cosmetic RNG for sfx pitch so audio never shifts the gameplay random sequence */
var _sfxSeed=0x9e3779b9;function sfxRand(){_sfxSeed=(Math.imul(_sfxSeed,1664525)+1013904223)|0;return (_sfxSeed>>>0)/4294967296;}
var audio={ctx:null,master:null,sfxG:null,musG:null,mutedSfx:0,mutedMus:0,musicTimer:null,musicMode:null,started:0,step:0};
var titleSplash=1;
function loadAudioSettings(){var s=lsGet("bz_audio",null);if(s){audio.mutedSfx=!!s.sfx;audio.mutedMus=!!s.mus;}}
function saveAudioSettings(){lsSet("bz_audio",{sfx:audio.mutedSfx?1:0,mus:audio.mutedMus?1:0});}
var MUS_BEDS={
  menu:"assets/mus/menu.mp3",
  play:"assets/mus/play.mp3",
  colo:"assets/mus/colo.mp3",
  home:"assets/mus/home.mp3",
  home2:"assets/mus/home2.mp3",
  final:"assets/mus/final.mp3",
  gorgon:"assets/mus/gorgon.mp3",
  thanos:"assets/mus/abismo.mp3"
};
function musicBedKey(mode){return (mode&&MUS_BEDS[mode])?mode:null;}
function ensureMusicBeds(){
  if(audio.beds)return;
  audio.beds={};
  Object.keys(MUS_BEDS).forEach(function(k){
    var a=new Audio(MUS_BEDS[k]+(MUS_BEDS[k].indexOf("?")>=0?"":"?v=24.5.1"));
    a.loop=true;a.preload="auto";a.crossOrigin="anonymous";a.volume=0;a.setAttribute("playsinline","playsinline");
    audio.beds[k]={el:a,gain:null,wanted:0,src:null};
  });
}
function hookBedNodes(){
  if(!audio.ctx||!audio.beds)return;
  Object.keys(audio.beds).forEach(function(k){
    var b=audio.beds[k];if(b.src||!audio.musG)return;
    try{b.gain=audio.ctx.createGain();b.gain.gain.value=0;b.src=audio.ctx.createMediaElementSource(b.el);b.src.connect(b.gain);b.gain.connect(audio.musG);}catch(err){}
  });
}
function fadeBed(b,to,dur){
  if(!b)return;
  if(b.gain&&audio.ctx){
    var t=audio.ctx.currentTime,cur=b.gain.gain.value;
    try{b.gain.gain.cancelScheduledValues(t);b.gain.gain.setValueAtTime(Math.max(0.0001,cur),t);b.gain.gain.linearRampToValueAtTime(to,t+dur);}catch(e){b.gain.gain.value=to;}
  }
  try{b.el.volume=to;}catch(e){}
}
function unlockBeds(){
  ensureMusicBeds();
  if(audio.ctx&&audio.ctx.state==="suspended")audio.ctx.resume();
  hookBedNodes();
  Object.keys(audio.beds||{}).forEach(function(k){
    var b=audio.beds[k],pr;
    if(!b.el)return;
    if(b.el.paused){
      try{b.el.muted=true;b.el.volume=0;}catch(e){}
      pr=b.el.play();
      if(pr&&pr.then)pr.then(function(){if(!b.wanted){try{b.el.pause();b.el.currentTime=0;}catch(e){}}b.el.muted=false;}).catch(function(){});
    }
  });
}
function fadeOutBeds(dur){
  Object.keys(audio.beds||{}).forEach(function(k){
    var b=audio.beds[k];
    if(!b.wanted&&(!b.gain||b.gain.gain.value<=0.001))return;
    b.wanted=0;fadeBed(b,0,dur||0.7);
    setTimeout(function(){if(!b.wanted){try{b.el.pause();}catch(e){}}},((dur||0.7)*1000)+80);
  });
}
function createAudioGraph(){
  if(audio.ctx)return audio.ctx;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    audio.ctx=new AC();audio.master=audio.ctx.createGain();audio.master.gain.value=0.7;
    audio.comp=audio.ctx.createDynamicsCompressor();
    audio.comp.threshold.value=-18;audio.comp.knee.value=8;audio.comp.ratio.value=10;
    audio.comp.attack.value=0.003;audio.comp.release.value=0.12;
    audio.master.connect(audio.comp);audio.comp.connect(audio.ctx.destination);
    audio.sfxG=audio.ctx.createGain();audio.sfxG.gain.value=audio.mutedSfx?0:0.55;audio.sfxG.connect(audio.master);
    audio.musG=audio.ctx.createGain();audio.musG.gain.value=audio.mutedMus?0:0.42;audio.musG.connect(audio.master);
    audio.gunVoices=0;
    return audio.ctx;
  }catch(e){return null;}
}
function ensureAudio(){
  var fresh=!audio.ctx;
  try{
    if(!createAudioGraph())return null;
    if(audio.ctx.state==="suspended"){var rp=audio.ctx.resume();if(rp&&rp.then)rp.catch(function(){});}
    audio.started=1;
    ensureMusicBeds();hookBedNodes();
    if(fresh&&audio.musicMode)startMusic(audio.musicMode);
    setTimeout(function(){try{decodeFetchedSfx();bakeSfxSync();}catch(e){}},0);
    return audio.ctx;
  }catch(e){return audio.ctx||null;}
}
function setMuteSfx(v){audio.mutedSfx=!!v;if(audio.sfxG)audio.sfxG.gain.value=audio.mutedSfx?0:0.55;saveAudioSettings();}
function setMuteMus(v){audio.mutedMus=!!v;if(audio.musG)audio.musG.gain.value=audio.mutedMus?0:0.42;saveAudioSettings();}

var SFX_UI={sx_open:1,sx_round:1,sx_level:1,unlock:1,click:1,card:1,rarity0:1,rarity1:1,rarity2:1,rarity3:1,rarity4:1,xp:1,level:1,wave:1,clear:1,cx_land:1,cx_wobble:1,cx_shimmer:1,cx_riser_e:1,cx_riser_a:1,cx_whoosh:1,cx_burst_p:1,cx_burst_e:1,cx_burst_a:1,cx_coin:1,cx_gem:1,cx_card:1,cx_flip:1,cx_rare:1,cx_epic:1,cx_myth:1,cx_done:1,cx_big_hit:1,cx_fanfare:1};
var SFX_BOSS={boss:1,sting:1,growl:1,laugh:1,stomp:1,foot_heavy:1,gorgon_roar:1,gorgon_growl:1,portal:1};
var SFX_FILES={
  explode:"assets/sfx/explode.mp3",click:"assets/sfx/click.mp3",foot_heavy:"assets/sfx/foot_heavy.mp3",
  death:"assets/sfx/death.mp3",dash:"assets/sfx/dash.mp3",wave:"assets/sfx/wave.mp3",
  shot_gl:"assets/sfx/shot_gl.mp3",growl:"assets/sfx/growl.mp3",zap:"assets/sfx/zap.mp3",
  stomp:"assets/sfx/stomp.mp3",sting:"assets/sfx/sting.mp3",slash:"assets/sfx/slash.mp3",
  shot_smg:"assets/sfx/shot_smg.mp3",shot_shotgun:"assets/sfx/shot_shotgun.mp3",
  shot_rifle:"assets/sfx/shot_rifle.mp3",shot_revolver:"assets/sfx/shot_revolver.mp3",
  shot_pistol:"assets/sfx/shot_pistol.mp3",melee:"assets/sfx/melee.mp3",jump:"assets/sfx/jump.mp3",
  whoosh:"assets/sfx/whoosh.mp3",fire_whoosh:"assets/sfx/fire_whoosh.mp3",
  grunt:"assets/sfx/grunt.mp3",thud:"assets/sfx/thud.mp3",
  clear:"assets/sfx/clear.mp3",card:"assets/sfx/card.mp3",storm:"assets/sfx/storm.mp3",
  mash:"assets/sfx/mash.mp3",level:"assets/sfx/level.mp3",laugh:"assets/sfx/laugh.mp3",
  hurt:"assets/sfx/hurt.mp3",hit:"assets/sfx/hit.mp3",crackle:"assets/sfx/crackle.mp3",
  boss:"assets/sfx/boss.mp3",splash:"assets/sfx/splash.mp3",laser_loop:"assets/sfx/laser_loop.mp3",
  rarity0:"assets/sfx/rarity0.mp3",rarity1:"assets/sfx/rarity1.mp3",rarity2:"assets/sfx/rarity2.mp3",
  rarity3:"assets/sfx/rarity3.mp3",rarity4:"assets/sfx/rarity4.mp3",
  gorgon_roar:"assets/sfx/gorgon_roar.mp3",gorgon_growl:"assets/sfx/gorgon_growl.mp3",portal:"assets/sfx/portal.mp3",
  fire_loop:"assets/sfx/fire_loop.mp3",fire_ignite:"assets/sfx/fire_ignite.mp3",
  thanos_voice:"assets/sfx/villain_voice.mp3",thanos_boom:"assets/sfx/abyss_boom.mp3",
  final_snap:"assets/sfx/final_snap.mp3",final_voice_classic:"assets/sfx/final_voice_classic.mp3",final_voice_trueno:"assets/sfx/final_voice_trueno.mp3",
  final_voice_mr:"assets/sfx/final_voice_mr.mp3",final_voice_gompa:"assets/sfx/final_voice_gompa.mp3",
  final_voice_neizan:"assets/sfx/final_voice_neizan.mp3",neizan_shot:"assets/sfx/neizan_shot.mp3",
  /* v21.2 chest + reward sfx: synthesized for Block Z (bells, choir, brass, whooshes; see CREDITS.txt) */
  cx_land:"assets/sfx/cx_land.mp3",cx_wobble:"assets/sfx/cx_wobble.mp3",cx_shimmer:"assets/sfx/cx_shimmer.mp3",cx_riser_e:"assets/sfx/cx_riser_e.mp3",cx_riser_a:"assets/sfx/cx_riser_a.mp3",cx_whoosh:"assets/sfx/cx_whoosh.mp3",cx_burst_p:"assets/sfx/cx_burst_p.mp3",cx_burst_e:"assets/sfx/cx_burst_e.mp3",cx_burst_a:"assets/sfx/cx_burst_a.mp3",cx_coin:"assets/sfx/cx_coin.mp3",cx_gem:"assets/sfx/cx_gem.mp3",cx_card:"assets/sfx/cx_card.mp3",cx_flip:"assets/sfx/cx_flip.mp3",cx_rare:"assets/sfx/cx_rare.mp3",cx_epic:"assets/sfx/cx_epic.mp3",cx_myth:"assets/sfx/cx_myth.mp3",cx_done:"assets/sfx/cx_done.mp3",cx_big_hit:"assets/sfx/cx_big_hit.mp3",cx_fanfare:"assets/sfx/cx_fanfare.mp3",
  minigun_spin:"assets/sfx/minigun_spin.mp3",minigun_loop:"assets/sfx/minigun_loop.mp3",minigun_stop:"assets/sfx/minigun_stop.mp3"
};
function combatLive(){return typeof game!=="undefined"&&game&&game.state==="playing";}
function sfxAllowed(name){
  if(name==="unlock")return 1;
  if(SFX_UI[name])return 1;
  if(typeof game==="undefined"||!game)return 0;
  if(game.state==="playing")return 1;
  if(game.state==="hell_cine"||game.state==="hell_pick"||game.state==="hell_trans"||game.state==="level_done"||game.state==="hell_final")return 1;
  if(game.state==="boss_intro"&&SFX_BOSS[name])return 1;
  return 0;
}
function stopCombatLoops(){stopLaserHum();stopFireLoop();stopMiniLoop();}
/* v20.4: Neizan's minigun (real recorded M61 loop, CC0) */
function startMiniLoop(){
  if(!ensureAudio()||audio.mutedSfx||!audio.sfxG||!combatLive())return;
  if(!audio._baked)bakeSfxSync();
  if(audio.miniLoop&&audio.miniLoop.alive)return;
  var ctx=audio.ctx,t=ctx.currentTime,buf=audio.sfxBuf&&audio.sfxBuf.minigun_loop;if(!buf)return;
  var g=ctx.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.5,t+0.05);g.connect(audio.sfxG);
  var src=ctx.createBufferSource();src.buffer=buf;src.loop=true;src.connect(g);
  try{src.start(t);}catch(e){return;}
  audio.miniLoop={g:g,src:src,alive:1};
}
function stopMiniLoop(){
  var h=audio.miniLoop,t;if(!h)return;audio.miniLoop=null;h.alive=0;
  try{t=audio.ctx.currentTime;h.g.gain.cancelScheduledValues(t);h.g.gain.setValueAtTime(Math.max(0.0001,h.g.gain.value||0.0001),t);h.g.gain.linearRampToValueAtTime(0.0001,t+0.08);h.src.stop(t+0.12);}catch(e){}
}
function noteGameState(){
  if(typeof game==="undefined"||!game)return;
  var st=game.state;
  if(audio._st===st)return;
  audio._st=st;
  if(st!=="playing")stopCombatLoops();
}

function prefetchSfx(){
  if(audio._sfxPrefetch)return;
  audio._sfxPrefetch=1;audio.sfxRaw=audio.sfxRaw||{};
  Object.keys(SFX_FILES).forEach(function(k){
    if(audio.sfxRaw[k])return;
    var ctrl=typeof AbortController==="function"?new AbortController():null;
    var to=setTimeout(function(){try{if(ctrl)ctrl.abort();}catch(e){}},8000);
    fetch(SFX_FILES[k]+"?v=24.5.1",ctrl?{signal:ctrl.signal}:undefined).then(function(r){return r&&r.ok?r.arrayBuffer():null;}).then(function(ab){
      clearTimeout(to);
      if(ab)audio.sfxRaw[k]=ab;
      if(audio.ctx)decodeFetchedSfx();
    }).catch(function(){clearTimeout(to);});
  });
}
function decodeFetchedSfx(){
  if(!audio.ctx)return;
  audio.sfxBuf=audio.sfxBuf||{};
  Object.keys(audio.sfxRaw||{}).forEach(function(k){
    if(audio.sfxBuf[k]||!audio.sfxRaw[k]||audio["_dec_"+k])return;
    audio["_dec_"+k]=1;
    var done=0,timer;
    function ok(buf){if(done)return;done=1;if(timer)clearTimeout(timer);if(buf)audio.sfxBuf[k]=buf;}
    function fail(){if(done)return;done=1;if(timer)clearTimeout(timer);audio["_dec_"+k]=0;}
    timer=setTimeout(fail,5000);
    try{
      var src=audio.sfxRaw[k],ab=src.slice?src.slice(0):src;
      var ret=audio.ctx.decodeAudioData(ab,ok,fail);
      if(ret&&typeof ret.then==="function")ret.then(ok,fail);
    }catch(e){fail();}
  });
}
function bakeSfxSync(){
  if(!audio.ctx)return;
  decodeFetchedSfx();
  /* aliases */
  audio.sfxBuf=audio.sfxBuf||{};
  if(audio.sfxBuf.click){audio.sfxBuf.unlock=audio.sfxBuf.unlock||audio.sfxBuf.click;audio.sfxBuf.xp=audio.sfxBuf.xp||audio.sfxBuf.click;}
  if(!audio._synth){try{var SB=v22SynthBank(audio.ctx);for(var sk in SB)audio.sfxBuf[sk]=SB[sk];audio._synth=1;}catch(e){audio._synth=-1;}}
  initVoicePool();
  audio._baked=1;
}

function initVoicePool(){
  if(!audio.ctx||!audio.sfxG||audio.voices)return;
  var n=16,i,ch; /* v22.2: 16 voices (combat voices can be stolen); v21.2: 12 voices so a chest burst + reward stingers + fanfare never steal each other */
  audio.voices=[];audio.voiceN=0;
  for(i=0;i<n;i++){
    ch={gain:audio.ctx.createGain(),src:null,armed:0,busy:0,until:0};
    ch.gain.gain.value=1;
    ch.gain.connect(audio.sfxG);
    armVoice(ch);
    audio.voices.push(ch);
  }
}
function armVoice(ch){
  if(!audio.ctx)return;
  try{if(ch.src){ch.src.onended=null;try{ch.src.disconnect();}catch(e){}}}catch(e){}
  ch.src=audio.ctx.createBufferSource();
  ch.src.connect(ch.gain);
  ch.armed=1;ch.busy=0;
}
/* v22.2 AudioManager: anti-saturation for hordes.
   - per-effect cooldown (30-50 ms) so 20 hits in one frame play once, not 20 times on top of each other
   - per-effect voice cap + voice stealing (oldest combat voice) so shots/crits are never dropped behind ambience
   - +-6 % pitch variation on combat sounds (no two identical shots in a row)
   - everything still runs through sfxG -> master -> compressor, so nothing clips */
var SFX_CD={sx_power:0.3,sx_open:0.35,hit:0.04,crit:0.05,death:0.045,hurt:0.09,sx_step:0.11,explode:0.05,thud:0.04,slash:0.035,melee:0.035,zap:0.035,splash:0.05,sx_splat:0.05,sx_elite:0.25,sx_crit:0.05};
var SFX_CAP={hit:3,crit:2,death:3,sx_splat:3,sx_crit:2,sx_step:1,explode:3,hurt:1};
var SFX_COMBAT_RX=/^(hit|crit|death|explode|thud|slash|melee|zap|grunt|splash|shot_|sx_|neizan_shot|hurt|dash|jump|whoosh|fire_whoosh|crackle)/;
function sfxIsCombat(name){return SFX_COMBAT_RX.test(name)&&name!=="sx_open"&&name!=="sx_round"&&name!=="sx_level";}
function playSfxBuf(name,vol,rate){
  if(!ensureAudio()||audio.mutedSfx||!audio.sfxG)return 0;
  if(!audio._baked)bakeSfxSync();
  if(!audio.voices)initVoicePool();
  var buf=audio.sfxBuf&&audio.sfxBuf[name];
  if(!buf)return 0;
  var t=audio.ctx.currentTime,i,ch=null,v=audio.voices,now=t,combat=sfxIsCombat(name);
  var cd=SFX_CD[name]!=null?SFX_CD[name]:(combat?(name.indexOf("shot_")===0||name.indexOf("sx_tr_")===0?0.03:0.035):0);
  audio.lastPlay=audio.lastPlay||{};
  if(cd>0&&audio.lastPlay[name]!=null&&now-audio.lastPlay[name]<cd)return 0;
  var cap=SFX_CAP[name]||(combat?(name.indexOf("shot_")===0||name.indexOf("sx_tr_")===0?3:4):99),same=0,oldest=null;
  for(i=0;i<v.length;i++){
    if(v[i].busy&&v[i].until<=now){v[i].busy=0;if(!v[i].armed)armVoice(v[i]);}
    if(v[i].busy){if(v[i].name===name)same++;if(v[i].combat&&(!oldest||v[i].start<oldest.start))oldest=v[i];}
    else if(!ch&&v[i].armed)ch=v[i];
  }
  if(same>=cap)return 0;
  if(!ch){if(!combat||!oldest)return 0;try{oldest.src.onended=null;oldest.src.stop();}catch(e){}armVoice(oldest);ch=oldest;audio.steals=(audio.steals||0)+1;}
  try{ch.src.buffer=buf;}catch(e){armVoice(ch);try{ch.src.buffer=buf;}catch(e2){return 0;}}
  var pr=rate||(combat?1+(sfxRand()-0.5)*0.12:1);
  try{ch.src.playbackRate.value=pr;}catch(e){}
  var g=Math.max(0.0001,(vol==null?0.85:vol));
  ch.gain.gain.cancelScheduledValues(t);
  ch.gain.gain.setValueAtTime(0.0001,t);
  ch.gain.gain.exponentialRampToValueAtTime(g,t+0.004);
  ch.busy=1;ch.armed=0;ch.until=t+buf.duration/pr+0.02;ch.name=name;ch.combat=combat;ch.start=t;
  audio.lastPlay[name]=now;audio.plays=(audio.plays||0)+1;
  var src=ch.src;
  src.onended=function(){if(ch.src===src){ch.busy=0;armVoice(ch);}};
  try{src.start(t);}catch(e){ch.busy=0;armVoice(ch);return 0;}
  return 1;
}
/* ---- v22.2 synthesized layers (baked once into AudioBuffers at the first tap; ~25 ms of CPU, ~0.6 MB) ----
   Shots = sharp transient crack + pitched sub "thump" + short body; they are layered on top of the recorded shot
   so every weapon gets punch without changing its character. */
function v22SynthBank(ac){
  var SR=ac.sampleRate,seed=1234567,out={};
  function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x3fffffff-1;}
  function mk(dur,fill){var n=Math.max(1,Math.floor(dur*SR)),b=ac.createBuffer(1,n,SR),d=b.getChannelData(0),pk=0,k;fill(d,n);
    for(k=0;k<n;k++){var a=Math.abs(d[k]);if(a>pk)pk=a;}if(pk>0){var g=0.9/pk;for(k=0;k<n;k++)d[k]*=g;}
    var fo=Math.min(n,Math.floor(SR*0.004));for(k=0;k<fo;k++)d[n-1-k]*=k/fo;return b;}
  function shot(P){return mk(P.len,function(d,n){var ph=0,lp=0,lp2=0,hp=0,i,t,x;
    for(i=0;i<n;i++){t=i/SR;var nz=rnd();
      lp+=0.5*(nz-lp);hp=nz-lp;                        /* bright crack */
      var crack=hp*Math.exp(-t/P.ck)*P.cv;
      var f=P.f1+(P.f0-P.f1)*Math.exp(-t/P.fs);ph+=6.2832*f/SR;
      var sub=Math.sin(ph)*Math.exp(-t/P.sd)*Math.min(1,t/0.0012)*P.sv;
      lp2+=P.bl*(nz-lp2);var body=lp2*Math.exp(-t/P.bd)*P.bv;
      x=crack+sub+body;d[i]=Math.tanh(x*1.8);}});}
  var W={pistol:{len:0.22,ck:0.004,cv:1.0,f0:160,f1:52,fs:0.03,sd:0.055,sv:0.9,bl:0.12,bd:0.045,bv:1.2},
    smg:{len:0.15,ck:0.003,cv:0.9,f0:180,f1:70,fs:0.02,sd:0.032,sv:0.75,bl:0.14,bd:0.028,bv:1.0},
    rifle:{len:0.34,ck:0.006,cv:1.2,f0:140,f1:44,fs:0.04,sd:0.085,sv:0.9,bl:0.09,bd:0.09,bv:1.3},
    revolver:{len:0.36,ck:0.006,cv:1.1,f0:118,f1:40,fs:0.05,sd:0.11,sv:1.0,bl:0.08,bd:0.1,bv:1.4},
    shotgun:{len:0.42,ck:0.008,cv:0.9,f0:100,f1:34,fs:0.06,sd:0.15,sv:1.1,bl:0.06,bd:0.15,bv:1.7},
    gl:{len:0.32,ck:0.003,cv:0.5,f0:85,f1:30,fs:0.07,sd:0.12,sv:1.2,bl:0.05,bd:0.06,bv:0.8},
    neizan:{len:0.45,ck:0.008,cv:1.0,f0:95,f1:32,fs:0.06,sd:0.16,sv:1.2,bl:0.06,bd:0.16,bv:1.8},
    punch:{len:0.2,ck:0.002,cv:0.6,f0:125,f1:42,fs:0.03,sd:0.07,sv:1.2,bl:0.1,bd:0.03,bv:0.8}};
  for(var k in W)out["sx_tr_"+k]=shot(W[k]);
  out.sx_punch=out.sx_tr_punch;
  out.sx_zap=mk(0.16,function(d,n){var lp=0,i,t;for(i=0;i<n;i++){t=i/SR;var nz=rnd();lp+=0.6*(nz-lp);var sq=Math.sin(6.2832*(2400-9000*t)*t)>0?1:-1;d[i]=Math.tanh(((nz-lp)*0.9+sq*0.35)*Math.exp(-t/0.045)*2);}});
  out.sx_swish=mk(0.16,function(d,n){var lp=0,i,t;for(i=0;i<n;i++){t=i/SR;var a=0.04+0.5*Math.sin(Math.PI*Math.min(1,t/0.14));lp+=a*(rnd()-lp);d[i]=lp*Math.sin(Math.PI*Math.min(1,t/0.15));}});
  out.sx_crit=mk(0.26,function(d,n){var ph1=0,ph2=0,ph3=0,lp=0,i,t;for(i=0;i<n;i++){t=i/SR;var nz=rnd();lp+=0.5*(nz-lp);
    ph1+=6.2832*1760/SR;ph2+=6.2832*2637/SR;ph3+=6.2832*(150*Math.exp(-t/0.03)+48)/SR;
    d[i]=Math.tanh((Math.sin(ph1)*0.55+Math.sin(ph2)*0.35)*Math.exp(-t/0.07)+(nz-lp)*Math.exp(-t/0.003)*0.9+Math.sin(ph3)*Math.exp(-t/0.05)*0.9);}});
  out.sx_splat=mk(0.24,function(d,n){var lp=0,ph=0,i,t;for(i=0;i<n;i++){t=i/SR;lp+=0.08*(rnd()-lp);ph+=6.2832*(95*Math.exp(-t/0.05)+38)/SR;d[i]=Math.tanh(lp*4*Math.exp(-t/0.08)+Math.sin(ph)*Math.exp(-t/0.09)*0.8);}});
  out.sx_elite=mk(0.75,function(d,n){var p1=0,p2=0,p3=0,lp=0,i,t;for(i=0;i<n;i++){t=i/SR;var f=70+50*Math.min(1,t/0.5);p1+=f/SR;p2+=f*1.007/SR;p3+=f*1.5/SR;
    var saw=(p1%1)*2-1+((p2%1)*2-1)+((p3%1)*2-1)*0.6;lp+=0.06*(saw-lp);var env=Math.min(1,t/0.12)*Math.exp(-Math.max(0,t-0.35)/0.18)*(0.8+0.2*Math.sin(6.2832*12*t));d[i]=Math.tanh(lp*env*1.6);}});
  out.sx_step=mk(0.05,function(d,n){var lp=0,ph=0,i,t;for(i=0;i<n;i++){t=i/SR;lp+=0.05*(rnd()-lp);ph+=6.2832*90/SR;d[i]=(lp*3+Math.sin(ph)*0.3)*Math.exp(-t/0.012);}});
  out.sx_power=mk(0.6,function(d,n){var lp=0,ph=0,i,t;for(i=0;i<n;i++){t=i/SR;var u=Math.min(1,t/0.32);lp+=(0.02+0.4*u*u)*(rnd()-lp);
    var boom=t>0.3?Math.sin(ph+=6.2832*(110*Math.exp(-(t-0.3)/0.06)+40)/SR)*Math.exp(-(t-0.3)/0.14):0;d[i]=Math.tanh(lp*2.2*u*(t<0.34?1:Math.exp(-(t-0.34)/0.08))+boom*1.2);}});
  function chime(notes,gap,dec,len,tri){return mk(len,function(d,n){var i,t,j;for(i=0;i<n;i++){t=i/SR;var x=0;for(j=0;j<notes.length;j++){var tt=t-j*gap;if(tt<0)continue;var ph=6.2832*notes[j]*tt;
    var w=tri?(2/Math.PI)*Math.asin(Math.sin(ph)):Math.sin(ph)+0.25*Math.sin(2*ph);x+=w*Math.exp(-tt/dec)*Math.min(1,tt/0.004);}d[i]=Math.tanh(x*0.6);}});}
  out.sx_open=chime([1046.5,1318.5,1568,2093],0.045,0.18,0.5,0);
  out.sx_round=chime([523.25,659.25,783.99,1046.5],0.07,0.35,0.95,1);
  out.sx_level=chime([783.99,987.77,1174.66,1567.98],0.06,0.22,0.7,0);
  return out;
}
function sfxOk(){
  if(!audio.voices)return 1;
  var t=audio.ctx?audio.ctx.currentTime:0,i,n=0,v=audio.voices;
  for(i=0;i<v.length;i++)if(v[i].busy&&v[i].until>t)n++;
  return n<2?1:0;
}
function gunshot(kind){kind=kind||"pistol";var r=1+(sfxRand()-0.5)*0.1;if(playSfxBuf("shot_"+kind,0.9,r)||kind==="gl")playSfxBuf("sx_tr_"+(SX_TR[kind]||"pistol"),0.5,r);}
var SX_TR={pistol:"pistol",smg:"smg",rifle:"rifle",revolver:"revolver",shotgun:"shotgun",gl:"gl"};
/* layers added under existing named sounds (hero attacks, crits, deaths, round clear, level up) */
var SX_LAYER={neizan_shot:["sx_tr_neizan",0.55],zap:["sx_zap",0.4],melee:["sx_swish",0.5],slash:["sx_swish",0.45],death:["sx_splat",0.45],clear:["sx_round",0.5],level:["sx_level",0.4]};
function beep(freq,dur,type,vol,slide){if(!playSfxBuf("click",vol||0.1))return;}
function noiseBurst(dur,vol){playSfxBuf("hit",vol||0.2);}

function startLaserHum(){
  if(!ensureAudio()||audio.mutedSfx||!audio.sfxG)return;
  if(!combatLive())return;
  if(!audio._baked)bakeSfxSync();
  if(audio.laserHum&&audio.laserHum.alive)return;
  stopLaserHum();
  var ctx=audio.ctx,t=ctx.currentTime,g=ctx.createGain(),src,buf=audio.sfxBuf&&audio.sfxBuf.laser_loop;
  if(!buf)return;
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.16,t+0.08);
  g.connect(audio.sfxG);
  src=ctx.createBufferSource();src.buffer=buf;src.loop=true;src.connect(g);
  try{src.start(t);}catch(e){return;}
  audio.laserHum={g:g,src:src,alive:1};
}
function stopLaserHum(){
  var h=audio.laserHum,t;
  if(!h)return;audio.laserHum=null;
  h.alive=0;
  try{
    t=audio.ctx?audio.ctx.currentTime:0;
    h.g.gain.cancelScheduledValues(t);
    h.g.gain.setValueAtTime(Math.max(0.0001,h.g.gain.value||0.0001),t);
    h.g.gain.linearRampToValueAtTime(0.0001,t+0.1);
  }catch(e){}
  setTimeout(function(){try{h.src.stop();}catch(e){};try{h.src.disconnect();}catch(e){};try{h.g.disconnect();}catch(e){};},140);
}

/* v20.2.0: looping wheat-fire crackle (recorded CC0), volume follows distance */
function startFireLoop(vol){
  if(!ensureAudio()||audio.mutedSfx||!audio.sfxG||!combatLive())return;
  if(!audio._baked)bakeSfxSync();
  var buf=audio.sfxBuf&&audio.sfxBuf.fire_loop;if(!buf)return;
  if(audio.fireLoop&&audio.fireLoop.alive){setFireLoopVol(vol);return;}
  var ctx=audio.ctx,t=ctx.currentTime,g=ctx.createGain(),src;
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(Math.max(0.0002,vol==null?0.3:vol),t+0.6);
  g.connect(audio.sfxG);
  src=ctx.createBufferSource();src.buffer=buf;src.loop=true;src.connect(g);
  try{src.start(t);}catch(e){return;}
  audio.fireLoop={g:g,src:src,alive:1};
}
function setFireLoopVol(vol){
  var h=audio.fireLoop;if(!h||!h.alive||!audio.ctx)return;
  try{h.g.gain.setTargetAtTime(Math.max(0.0002,vol),audio.ctx.currentTime,0.15);}catch(e){}
}
function stopFireLoop(){
  var h=audio.fireLoop,t;if(!h)return;audio.fireLoop=null;h.alive=0;
  try{t=audio.ctx.currentTime;h.g.gain.cancelScheduledValues(t);h.g.gain.setValueAtTime(Math.max(0.0001,h.g.gain.value||0.0001),t);h.g.gain.linearRampToValueAtTime(0.0001,t+0.5);}catch(e){}
  setTimeout(function(){try{h.src.stop();}catch(e){};try{h.src.disconnect();}catch(e){};try{h.g.disconnect();}catch(e){};},600);
}

function sfx(name,extra){
  noteGameState();
  if(name&&name.indexOf("rarity")===0&&!SFX_FILES[name])name="rarity0";
  if(name==="unlock")name="click";
  if(name==="xp")name="click";
  if(name!=="laser_hum"&&name!=="laser_hum_off"&&!sfxAllowed(name))return;
  if(name==="laser_hum"){if(sfxAllowed("storm")||combatLive())startLaserHum();return;}
  if(name==="laser_hum_off"){stopLaserHum();return;}
  if(name&&name.indexOf("shot_")==0){gunshot(name.slice(5));return;}
  var vol=0.85;
  if(extra&&typeof extra==="number")vol=extra;
  if(name==="crit"){var cr=1+(sfxRand()-0.5)*0.1;if(playSfxBuf("sx_crit",0.62*vol/0.85,cr))playSfxBuf("hit",vol,cr*0.92);return;}
  var played=playSfxBuf(name,vol),L=SX_LAYER[name];
  if(L&&(played||!audio.sfxBuf||!audio.sfxBuf[name]))playSfxBuf(L[0],L[1]*vol/0.85);
}

function startBed(key,vol,dur){
  ensureMusicBeds();hookBedNodes();
  var b=audio.beds&&audio.beds[key];if(!b||!b.el)return;
  b.wanted=1;
  try{if(b.el.paused){var pr=b.el.play();if(pr&&pr.then)pr.catch(function(){});}}catch(e){}
  fadeBed(b,vol==null?1:vol,dur||0.8);
}
function startMusic(mode){
  if(!mode){stopMusic();return;}
  if(!ensureAudio()||!audio.ctx){audio.musicMode=mode;return;}
  if(audio.mutedMus){audio.musicMode=mode;return;}
  var bed=musicBedKey(mode)||"play";
  if(audio.musicMode===mode&&audio.beds&&audio.beds[bed]&&audio.beds[bed].wanted)return;
  audio.musicMode=mode;
  ensureMusicBeds();hookBedNodes();unlockBeds();
  Object.keys(audio.beds||{}).forEach(function(k){
    var b=audio.beds[k];
    if(k===bed)return;
    if(b.wanted||(b.gain&&b.gain.gain.value>0.001)){b.wanted=0;fadeBed(b,0,0.7);setTimeout(function(){if(!b.wanted){try{b.el.pause();}catch(e){}}},780);}
  });
  startBed(bed, mode==="menu"?0.85:0.95, 0.7);
}
function stopMusic(){
  audio.musicMode=null;
  if(audio.musicTimer){clearTimeout(audio.musicTimer);audio.musicTimer=null;}
  fadeOutBeds(0.6);
}
try{prefetchSfx();ensureMusicBeds();}catch(e){}

function dismissTitleSplash(){
  if(!titleSplash)return 0;
  titleSplash=0;audio._splashEat=1;
  /* Only swallow leftover events from this same gesture — a later tap on JUGAR must work. */
  setTimeout(function(){try{if(audio)audio._splashEat=0;}catch(e){}},80);
  return 1;
}
function unlockAudioNonBlocking(){
  try{
    createAudioGraph();
    if(audio.ctx&&audio.ctx.state==="suspended"){var rp=audio.ctx.resume();if(rp&&rp.then)rp.catch(function(){});}
    audio.started=1;
    ensureMusicBeds();hookBedNodes();unlockBeds();
    if(!audio.mutedMus&&(!audio.musicMode||audio.musicMode==="menu"))startMusic("menu");
    setTimeout(function(){try{decodeFetchedSfx();bakeSfxSync();}catch(e){}},0);
  }catch(e){}
}
function onFirstAudioGesture(e){
  var typ=e&&e.type;
  /* iOS Safari only treats click and touchend as audio-activation gestures.
     Always dismiss the splash first so a failed/slow decode can never trap the player. */
  if(typ!=="click"&&typ!=="touchend"&&typ!=="pointerup")return;
  var first=!!titleSplash;
  dismissTitleSplash();
  if(typ==="pointerup"&&!first&&audio._unlocked)return;
  if(typ==="click"||typ==="touchend"||first){
    try{unlockAudioNonBlocking();}catch(err){}
    audio._tapped=1;audio._unlocked=1;
  }
}
if(typeof window!=="undefined"){
  window.addEventListener("click",onFirstAudioGesture,true);
  window.addEventListener("touchend",onFirstAudioGesture,{capture:true,passive:true});
  window.addEventListener("pointerup",onFirstAudioGesture,{capture:true,passive:true});
  window.__audio=audio;
  document.addEventListener("visibilitychange",function(){if(!document.hidden){try{if(audio.ctx&&audio.ctx.state==="suspended")audio.ctx.resume();}catch(e){}}});
  window.addEventListener("pageshow",function(){try{if(audio.ctx&&audio.ctx.state==="suspended")audio.ctx.resume();}catch(e){}});
}
