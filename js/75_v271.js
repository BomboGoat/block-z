/* v27.1 — W6 cinematic Moon arrival + mystery voice («???») before the round-10 unmasking.
   - Arrival: wide establishing shot (painted space/Moon/Earth art, assets/env/w6_establish.webp) -> push-in -> capsule descent
     with retro-rockets -> touchdown (shake, low-gravity dust cloud, debris) -> hatch opens, hero steps out under moonlight rim
     -> unknown radio transmission «???» -> objective. Letterbox all along. Layered original score + SFX track
     (assets/mus2/w6intro.mp3, built by report_v271/tools/make_w6intro_audio.py); the animation clock follows the audio clock
     (audio.ctx.currentTime, smoothed) like the v25.6 intro, falling back to frame time when audio is muted/unavailable.
     Tap to skip after the first view. Everything cached (no shadowBlur, no per-frame gradients).
   - Mystery voice: every line the monster says before round 10 shows «???», a static-noise silhouette portrait, a distorted
     radio voice (w6_unk) instead of his roar, and the camera stays on the hero. Troe never names or describes him.
     Round 10: «???» speaks one last time, then the flash + boss intro card reveal SELENOX. */
var V271={C:null,ab:null,buf:null,dec:0,src:null,g:null,when:0,lastCT:-1,lastP:0,est:null,estImg:null,cap:null,capO:null,flame:null,puff:null,stat:null,lit:null,dust:[],deb:[],radio:null,rev:null,revealed:0,said:{},dbg:{audio:0,frames:0}};
var V271_END=13.6,V271_IMP=5.85,V271_HATCH=6.95;
var V271_TX={
  intro:"Bienvenido a mi luna, terrícola. Tu perro dorado ya brilla en mi trono… Ven a buscarlo, si te atreves.",
  r3:"Te oigo respirar, terrícola… Cada paso que das, yo lo veo desde aquí arriba.",
  r8:"El cristal ya conoce tu nombre. Sigue subiendo… mi trono te espera.",
  troe:"Qué tierno… dos terrícolas juntos. Venid a mi trono. Os estaré esperando.",
  r10:"Por fin has llegado a mi trono, terrícola. ¿Quieres ver quién te ha estado hablando?"
};
/* ---------- story text: no name, no look before round 10 ---------- */
(function(){
  if(typeof W6_LINES==="undefined")return;
  W6_LINES.intro=["¿La Luna? El Portal del Sol me ha metido en una cápsula… ¡y me ha lanzado al espacio!",V271_TX.intro];
  W6_LINES.troe=[{who:"troe",txt:"¡Por fin! Llevaba días congelado en ese cristal. Me llamo Troe."},{who:"hero",txt:"¿Troe? ¿Y qué hace un tipo con dos pistolas en la Luna?"},
    {who:"troe",txt:"Seguía una señal de socorro… y algo me encerró aquí. Nunca le vi la cara: solo oí su voz entre la estática."},
    {who:"hero",txt:"¡Esa voz tiene a Yoshi! Lo busco desde hace cinco mundos."},{who:"troe",txt:"Entonces vamos juntos. Mis pistolas no fallan… y mi torreta tampoco."},
    {who:"unk",txt:V271_TX.troe}];
  W6_LINES.troeAgain=[{who:"troe",txt:"¡Otra vez tú, amigo! Esa voz sigue con tu perro en su trono de cristal. ¡Torreta lista!"}];
  W6_LINES.troeSelf="«Aquí me tuvo encerrado esa voz… ahora me toca a mí.»";
  W6_LINES.reveal=[{who:"unk",txt:V271_TX.r10},{who:"hero",txt:"¡Da la cara de una vez! ¿Quién eres?"}];
  if(typeof W6_BOSS!=="undefined"){W6_BOSS.line="¡Era YO desde el principio! Selenox, el Titán Lunar. Tu perro brillará en mi corona.";W6_BOSS.bab="Era yo Selenox";}
})();
/* the unknown speaker: «???», static portrait, distorted radio voice, never a camera target */
function v271UnkLine(txt){return {who:"boss",unk:1,name:"???",txt:txt,col:"#b9a7ff",sfx:"w6_unk"};}
if(typeof w6Line==="function"){var _v271wl=w6Line;w6Line=function(L){if(L&&L.who==="unk")return v271UnkLine(L.txt);return _v271wl.apply(this,arguments);};}
if(typeof tdDlgSfx==="function"){var _v271ds=tdDlgSfx;tdDlgSfx=function(L){if(L&&L.unk){v271Unk(0.6);return;}return _v271ds.apply(this,arguments);};}
if(typeof tdPortrait==="function"){var _v271tp=tdPortrait;tdPortrait=function(L,x,y,w,h){if(L&&L.unk){v271StaticPortrait(x,y,w,h,(TDLG&&TDLG.t)||0);return;}return _v271tp.apply(this,arguments);};}
/* static-noise silhouette: 4 cached noise frames + a hooded "?" silhouette (no real portrait, no features) */
function v271Stat(){
  if(V271.stat)return V271.stat;var fr=[],k,i,S=96;
  for(k=0;k<4;k++){var c=document.createElement("canvas");c.width=c.height=S;var g=c.getContext("2d"),im=g.createImageData(S,S),d=im.data,seed=1234+k*777;
    for(i=0;i<S*S;i++){seed=(seed*1103515245+12345)&0x7fffffff;var v=(seed>>16)&255,row=(i/S)|0,band=((row+k*7)%23<3)?50:0;v=Math.min(255,(v*0.35+band)|0);d[i*4]=v*0.8;d[i*4+1]=v*0.75;d[i*4+2]=v;d[i*4+3]=255;}
    g.putImageData(im,0,0);
    /* hooded silhouette, pure black — no face, no colours */
    g.fillStyle="rgba(4,2,10,0.94)";g.beginPath();g.moveTo(S*0.5,S*0.14);g.bezierCurveTo(S*0.78,S*0.14,S*0.82,S*0.5,S*0.74,S*0.62);g.lineTo(S*0.98,S*1.02);g.lineTo(S*0.02,S*1.02);g.lineTo(S*0.26,S*0.62);g.bezierCurveTo(S*0.18,S*0.5,S*0.22,S*0.14,S*0.5,S*0.14);g.fill();
    g.fillStyle="#b9a7ff";g.font="900 "+Math.round(S*0.36)+"px system-ui";g.textAlign="center";g.textBaseline="middle";g.fillText("?",S*0.5,S*0.44);
    fr.push(c);}
  V271.stat=fr;return fr;
}
function v271StaticPortrait(x,y,w,h,t){
  var fr=v271Stat(),k=((t*14)|0)%4;ctx.save();roundRect(ctx,x,y,w,h,10);ctx.clip();ctx.drawImage(fr[k],x,y,w,h);
  var j=Math.sin(t*37)>0.85?2:0;if(j){ctx.globalAlpha=0.35;ctx.drawImage(fr[(k+2)%4],x+j,y,w,h);}ctx.restore();
  ctx.save();ctx.strokeStyle="#7e57c2";ctx.lineWidth=2.5;roundRect(ctx,x,y,w,h,10);ctx.stroke();ctx.restore();
}
/* distorted radio voice: static crackle + ring-modulated warble (not the roar) */
function v271UnkBuf(){
  var A=audio.ctx;if(!A)return null;var sr=A.sampleRate,dur=1.15,n=(sr*dur)|0,b=A.createBuffer(1,n,sr),d=b.getChannelData(0),seed=99173,ph=0,bp=0,bp2=0,TAU=6.283185307,i,t,v,mx=0;
  function nz(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/1073741824-1;}
  for(i=0;i<n;i++){t=i/sr;var w0=nz();bp+=0.45*(w0-bp);bp2+=0.6*(bp-bp2);var st=(bp-bp2)*(t<0.12?1.4:0.25)*(Math.sin(TAU*9*t)>0.6?1:0.4);
    var syl=Math.max(0,Math.sin(Math.PI*((t-0.1)/0.24)%Math.PI));var f=150+30*Math.sin(TAU*5.5*t)+22*Math.sin(TAU*19*t);ph+=TAU*f/sr;
    var vo=Math.tanh(2.2*Math.sin(ph))*Math.sin(TAU*f*2.73*t)*(t>0.1&&t<1.05?syl:0)*0.8;v=st*0.9+vo;
    v*=Math.min(1,t/0.01)*Math.min(1,(dur-t)/0.08);d[i]=v;if(Math.abs(v)>mx)mx=Math.abs(v);}
  if(mx>0)for(i=0;i<n;i++)d[i]*=0.9/mx;return b;
}
function v271Unk(vol){try{if(!ensureAudio()||!audio.ctx)return;if(!audio.sfxBuf)audio.sfxBuf={};if(!audio.sfxBuf.w6_unk)audio.sfxBuf.w6_unk=v271UnkBuf();playSfxBuf("w6_unk",vol==null?0.6:vol,1);V271.dbg.unk=(V271.dbg.unk|0)+1;}catch(e){}}
if(typeof W6_SFX!=="undefined")W6_SFX.w6_unk=1.15;
if(typeof w6Synth==="function"){var _v271sy=w6Synth;w6Synth=function(name){if(name==="w6_unk")return v271UnkBuf();return _v271sy.apply(this,arguments);};}
/* ---------- arrival audio track: fetched early, decoded once, played on the music bus ---------- */
function v271Fetch(){if(V271.ab||V271.fetching||V271.buf)return;V271.fetching=1;
  try{fetch("assets/mus2/w6intro.mp3?v=27.1").then(function(r){return r.ok?r.arrayBuffer():null;}).then(function(ab){V271.fetching=0;if(ab){V271.ab=ab;v271Decode();}}).catch(function(){V271.fetching=0;});}catch(e){V271.fetching=0;}}
function v271Decode(){if(V271.buf||V271.dec||!V271.ab||!audio.ctx)return;V271.dec=1;var ab=V271.ab.slice(0);
  var ok=function(b){V271.buf=b;V271.dec=0;},bad=function(){V271.dec=0;V271.ab=null;};
  try{var p=audio.ctx.decodeAudioData(ab,ok,bad);if(p&&p.then)p.then(ok,bad);}catch(e){bad();}}
function v271Play(off){
  var c=audio.ctx;if(!c||!V271.buf||c.state!=="running")return 0;
  try{var s=c.createBufferSource();s.buffer=V271.buf;var g=c.createGain();g.gain.value=1.6;s.connect(g);g.connect(audio.musG||audio.master||c.destination);
    var when=c.currentTime+0.03;s.start(when,Math.max(0,off||0));V271.src=s;V271.g=g;V271.when=when-(off||0);V271.lastCT=-1;V271.dbg.audio=1;return 1;}catch(e){return 0;}}
function v271StopAudio(fade){var c=audio.ctx;if(!V271.src||!c)return;try{var t=c.currentTime,f=fade||0.35;V271.g.gain.cancelScheduledValues(t);V271.g.gain.setValueAtTime(V271.g.gain.value,t);V271.g.gain.linearRampToValueAtTime(0.0001,t+f);V271.src.stop(t+f+0.05);}catch(e){}V271.src=null;}
function v271Clock(){var c=audio.ctx,p=performance.now()/1000;if(c.currentTime!==V271.lastCT){V271.lastCT=c.currentTime;V271.lastP=p;}return V271.lastCT+Math.min(0.1,p-V271.lastP)-V271.when;}
/* ---------- cached art ---------- */
function v271Img(){if(V271.estImg)return;var im=new Image();im.onload=function(){V271.estImg=im;};im.src="assets/env/w6_establish.webp?v=27.1";V271.estImg0=im;}
function v271Canvas(w,h){var c=document.createElement("canvas");c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
function v271Capsule(open){
  var W=128,H=168,c=v271Canvas(W,H),g=c.getContext("2d"),cx=64;
  /* landing legs */
  g.strokeStyle="#37474f";g.lineWidth=6;g.lineCap="round";[[-1,1],[1,1]].forEach(function(s){g.beginPath();g.moveTo(cx+s[0]*30,118);g.lineTo(cx+s[0]*52,160);g.stroke();});
  g.fillStyle="#263238";g.fillRect(cx-60,156,20,7);g.fillRect(cx+40,156,20,7);g.strokeStyle="#90a4ae";g.lineWidth=2;g.beginPath();g.moveTo(cx-24,118);g.lineTo(cx-40,158);g.moveTo(cx+24,118);g.lineTo(cx+40,158);g.stroke();
  /* heat shield */
  var hs=g.createLinearGradient(0,118,0,140);hs.addColorStop(0,"#5d4037");hs.addColorStop(1,"#1b0f0a");g.fillStyle=hs;g.beginPath();g.ellipse(cx,124,46,14,0,0,Math.PI*2);g.fill();
  /* body: painted 3D cone */
  var bd=g.createLinearGradient(cx-46,0,cx+46,0);bd.addColorStop(0,"#3c4a5c");bd.addColorStop(0.35,"#b0bec5");bd.addColorStop(0.62,"#eceff1");bd.addColorStop(0.86,"#90a4ae");bd.addColorStop(1,"#cfe8ff");
  g.fillStyle=bd;g.beginPath();g.moveTo(cx-44,122);g.lineTo(cx-24,34);g.quadraticCurveTo(cx,18,cx+24,34);g.lineTo(cx+44,122);g.quadraticCurveTo(cx,132,cx-44,122);g.fill();
  g.strokeStyle="#1c2430";g.lineWidth=3;g.stroke();
  /* moonlight rim on the right edge */
  g.strokeStyle="rgba(200,240,255,0.95)";g.lineWidth=2.2;g.beginPath();g.moveTo(cx+24,36);g.lineTo(cx+42,118);g.stroke();
  /* orange band + panel lines */
  g.fillStyle="#ff7043";g.beginPath();g.moveTo(cx-38,98);g.lineTo(cx+38,98);g.lineTo(cx+41,108);g.lineTo(cx-41,108);g.closePath();g.fill();
  g.fillStyle="rgba(255,255,255,0.35)";g.fillRect(cx+6,99,26,3);
  g.strokeStyle="rgba(30,40,55,0.45)";g.lineWidth=1.2;g.beginPath();g.moveTo(cx-31,66);g.lineTo(cx+31,66);g.moveTo(cx-12,26);g.lineTo(cx-18,122);g.stroke();
  /* nose cap + antenna */
  g.fillStyle="#546e7a";g.beginPath();g.ellipse(cx,30,15,6,0,0,Math.PI*2);g.fill();g.strokeStyle="#90a4ae";g.lineWidth=2;g.beginPath();g.moveTo(cx+6,28);g.lineTo(cx+14,8);g.stroke();g.fillStyle="#ff5252";g.beginPath();g.arc(cx+14,8,3,0,7);g.fill();
  /* porthole */
  g.fillStyle="#102033";g.beginPath();g.arc(cx+4,56,11,0,7);g.fill();g.strokeStyle="#cfd8dc";g.lineWidth=3;g.stroke();g.fillStyle="rgba(128,222,234,0.75)";g.beginPath();g.arc(cx+8,52,4,0,7);g.fill();
  /* hatch */
  if(open){var hl=g.createLinearGradient(0,70,0,118);hl.addColorStop(0,"#fff3c4");hl.addColorStop(1,"#ffb74d");g.fillStyle=hl;g.fillRect(cx-15,72,30,44);g.fillStyle="#455a64";g.save();g.translate(cx-15,116);g.rotate(-0.15);g.fillRect(-26,-4,26,6);g.restore();}
  else{g.fillStyle="#78909c";g.fillRect(cx-15,72,30,44);g.strokeStyle="#263238";g.lineWidth=2;g.strokeRect(cx-15,72,30,44);g.fillStyle="#cfd8dc";g.fillRect(cx+8,92,4,8);}
  return c;
}
function v271Flame(){var W=40,H=110,c=v271Canvas(W,H),g=c.getContext("2d"),gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(0.18,"rgba(255,236,179,0.95)");gr.addColorStop(0.5,"rgba(255,143,0,0.7)");gr.addColorStop(1,"rgba(255,61,0,0)");
  g.fillStyle=gr;g.beginPath();g.moveTo(W*0.15,0);g.quadraticCurveTo(W*0.5,H*1.1,W*0.85,0);g.closePath();g.fill();return c;}
function v271Puff(){var S=64,c=v271Canvas(S,S),g=c.getContext("2d"),gr=g.createRadialGradient(S/2,S/2,2,S/2,S/2,S/2);gr.addColorStop(0,"rgba(214,220,230,0.95)");gr.addColorStop(0.55,"rgba(170,178,196,0.55)");gr.addColorStop(1,"rgba(140,150,170,0)");g.fillStyle=gr;g.fillRect(0,0,S,S);return c;}
/* darkness with a soft hole ("shadows that reveal") */
function v271Hole(){var S=256,c=v271Canvas(S,S),g=c.getContext("2d"),gr=g.createRadialGradient(S/2,S/2,S*0.1,S/2,S/2,S/2);gr.addColorStop(0,"rgba(3,5,18,0)");gr.addColorStop(1,"rgba(3,5,18,1)");g.fillStyle=gr;g.fillRect(0,0,S,S);return c;}
function v271Prep(){if(!V271.cap){V271.cap=v271Capsule(0);V271.capO=v271Capsule(1);V271.flame=v271Flame();V271.puff=v271Puff();V271.hole=v271Hole();}v271Stat();v271Img();}
/* ---------- the cinematic ---------- */
w6IntroStart=function(){
  var p=game.player;v271Prep();v271Fetch();try{ensureAudio();}catch(e){}v271Decode();
  var C={k:"int",v271:1,t:0,skip:!!(PROF.cine&&PROF.cine.w6int),bub:"",bubT:0,who:0,flash:0,fall:0,landed:0,wait:0,clock:"frame",hx:p.x,hy:p.y,cx:p.x,cy:p.y-30};
  w6CineGo(C);V271.C=C;V271.dust.length=0;V271.deb.length=0;V271.radio=null;
  try{if(typeof stopMusic==="function")stopMusic();}catch(e){}
  p.x=C.hx;p.y=C.hy+9999; /* hero is inside the capsule until the hatch opens */
  p.aimAng=p.facing=1.57;if(p.faceAng!=null)p.faceAng=1.57;
};
w6IntEnd=(function(orig){return function(){var C=W6B.cine,p=game.player;if(C&&C.v271){v271StopAudio(0.5);if(p){p.x=C.hx;p.y=C.hy;}V271.C=null;V271.radio=null;}return orig.apply(this,arguments);};})(w6IntEnd);
w6CineSkip=(function(orig){return function(){var C=W6B.cine;if(C&&C.v271){if(C.skip&&C.t>0.4&&C.t<V271_END-0.5){V271.dbg.skipped=1;w6IntEnd();}return;}return orig.apply(this,arguments);};})(w6CineSkip);
w6CineUpdate=(function(orig){return function(dt){var C=W6B.cine;if(C&&C.v271){v271Update(C,dt,game.player);if(typeof updateFX==="function")updateFX(dt);return;}return orig.apply(this,arguments);};})(w6CineUpdate);
w6DrawCine=(function(orig){return function(){var C=W6B.cine;if(C&&C.v271)return v271Draw(C);return orig.apply(this,arguments);};})(w6DrawCine);
function v271Ease(u){u=clamp(u,0,1);return u*u*(3-2*u);}
function v271Update(C,dt,p){
  V271.dbg.frames++;
  /* clock: audio drives the picture; wait up to 1.2 s for the track to decode, then fall back to frame time */
  var c=audio&&audio.ctx;
  if(C.clock==="frame"&&!V271.src&&c&&c.state==="running"&&!audio.mutedMus){if(!V271.buf){v271Decode();C.wait+=dt;}
    if(V271.buf&&v271Play(C.t))C.clock="audio";}
  if(C.clock==="audio"&&V271.src&&c){var at=v271Clock();C.t=Math.max(C.t,Math.min(at,C.t+0.25));}
  else if(!(C.t===0&&C.wait>0&&C.wait<1.2&&!V271.buf))C.t+=dt;
  var t=C.t,base=w6Base(),S={x:C.hx,y:C.hy};if(C.bub)C.bubT+=dt;if(C.flash>0)C.flash-=dt*2.5;
  /* camera / lens */
  var v,ty;
  if(t<3.0){v=1;ty=S.y-60;}
  else if(t<V271_IMP){var u=v271Ease((t-3.0)/(V271_IMP-3.0));v=1.32-0.37*u;ty=S.y-40-90*(1-u);}
  else if(t<V271_HATCH){v=0.95-0.08*v271Ease((t-V271_IMP)/1.1);ty=S.y-26;}
  else if(t<8.6){v=0.87-0.1*v271Ease((t-V271_HATCH)/1.6);ty=S.y-24;}
  else if(t<12.1){v=0.77-0.03*v271Ease((t-8.6)/3.5);ty=S.y-26;}
  else{v=0.69+0.31*v271Ease((t-12.1)/1.4);ty=S.y-16;}
  hellSetView(base*v);w6Cam(S.x,ty,t<3.05?1:1-Math.exp(-4*dt));
  /* capsule altitude (screen-space lift, 0 = landed) */
  C.alt=t<3.0?1:t<V271_IMP?Math.pow(1-v271Ease((t-3.0)/(V271_IMP-3.0)),1.25):0;
  C.burn=t>4.25&&t<V271_IMP+0.15?1:t>3.0&&t<4.25?0.45:0;
  if(t>=V271_IMP&&!C.landed){C.landed=1;C.flash=0.55;shake(10);v271Impact(S.x,S.y-26);}
  if(C.burn>0.9&&Math.random()<dt*40&&C.alt<0.5)v271Puff1(S.x+rand(-30,30),S.y-24+rand(-4,6),rand(-90,90),rand(-30,-5),rand(14,24),1.6);
  /* hero steps out of the hatch, then walks to the plaza */
  if(t>=V271_HATCH&&!C.out){C.out=1;C.flash=Math.max(C.flash,0.2);}
  if(C.out){var w=v271Ease((t-V271_HATCH-0.25)/1.3);p.x=S.x;p.y=(S.y-22)+(22)*w;if(w>=1)p.y=S.y;}
  if(t>7.9&&t<9.6){p.aimAng=p.facing=t<8.6?-1.57:(t<9.1?-0.3:-2.8);}else if(t>=9.6){p.aimAng=p.facing=-1.57;}
  if(p.faceAng!=null)p.faceAng=p.facing;
  if(t>7.75&&!C.h1){C.h1=1;w6Bub(C,W6_LINES.intro[0],0);}
  if(t>8.7&&C.bub)C.bub="";
  if(t>8.8&&!C.r1){C.r1=1;V271.radio={txt:V271_TX.intro,t:0,dur:3.3,cine:1};if(C.clock!=="audio")v271Unk(0.55);}
  if(V271.radio)V271.radio.t+=dt;
  if(t>12.1&&V271.radio&&V271.radio.cine)V271.radio=null;
  v271PartUpdate(dt);
  if(t>=V271_END)w6IntEnd();
}
function v271Puff1(x,y,vx,vy,r,life){if(V271.dust.length>70)return;V271.dust.push({x:x,y:y,vx:vx,vy:vy,r:r,life:life,max:life});}
function v271Impact(x,y){
  for(var i=0;i<34;i++){var a=Math.PI*2*i/34+rand(-0.1,0.1),s=rand(40,150);v271Puff1(x+Math.cos(a)*14,y+Math.sin(a)*6,Math.cos(a)*s,Math.sin(a)*s*0.45-rand(6,30),rand(14,30),rand(2.2,3.6));}
  for(var k=0;k<16;k++){var a2=rand(-Math.PI,0),s2=rand(60,170);V271.deb.push({x:x+rand(-16,16),y:y+rand(18,30),z:rand(4,12),vx:Math.cos(a2)*s2,vy:rand(-10,30),vz:rand(40,95),s:rand(1.2,2.4),life:2.2});}
  try{w6Ring(x,y+26,170,80,0,"#e0f7fa",0);}catch(e){}
}
function v271PartUpdate(dt){
  var i,d;for(i=V271.dust.length-1;i>=0;i--){d=V271.dust[i];d.life-=dt;if(d.life<=0){V271.dust.splice(i,1);continue;}var dr=Math.exp(-1.6*dt);d.vx*=dr;d.vy=d.vy*dr+6*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.r+=dt*9;}
  for(i=V271.deb.length-1;i>=0;i--){d=V271.deb[i];d.life-=dt;d.vz-=95*dt;d.z+=d.vz*dt;if(d.z<0){d.z=0;d.vz*=-0.35;d.vx*=0.6;}d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.life<=0)V271.deb.splice(i,1);}
}
function v271Draw(C){
  var t=C.t,sc=layout.scale,p=game.player,S={x:C.hx,y:C.hy},zs=w6Base()/(layout.viewW||w6Base());
  var a=clamp(t/0.4,0,1)*(t>V271_END-0.4?clamp((V271_END-t)/0.4,0,1):1);
  /* SHOT 1: wide establishing shot + push-in (screen space, covers the map) */
  if(t<3.35){v271DrawEst(t);}
  /* world shots */
  if(t>=2.9){
    var cs=toScreen(S.x,S.y-26),lift=C.alt*SH*0.85,ch=w6SprH(2.6)*Math.max(0.6,zs),cw=ch*128/168,capX=cs.x,capY=cs.y-lift;
    /* darkness with a hole lit by the thrusters, fading out after the landing (shadows reveal the scene) */
    var dk=t<V271_IMP?0.62:0.62*(1-v271Ease((t-V271_IMP-0.6)/2.2));
    if(dk>0.01){var hr=(C.burn>0?ch*(1.6+1.2*(1-C.alt)):ch*1.4)*(1+(t>V271_HATCH?(t-V271_HATCH)*0.8:0)),hx=capX,hy=cs.y;ctx.save();ctx.globalAlpha=dk;
      ctx.drawImage(V271.hole,hx-hr,hy-hr,hr*2,hr*2);ctx.fillStyle="rgb(3,5,18)";ctx.fillRect(0,0,SW,Math.max(0,hy-hr));ctx.fillRect(0,hy+hr,SW,SH);ctx.fillRect(0,hy-hr,Math.max(0,hx-hr),hr*2);ctx.fillRect(hx+hr,hy-hr,SW,hr*2);ctx.restore();}
    /* ground light pool + shadow growing as it lands */
    if(C.alt<1){ctx.save();ctx.globalAlpha=0.5*(1-C.alt);ctx.fillStyle="rgba(0,0,0,0.6)";ctx.beginPath();ctx.ellipse(capX,cs.y+ch*0.08,cw*0.55*(1.4-C.alt*0.6),cw*0.16,0,0,7);ctx.fill();ctx.restore();}
    if(C.burn>0&&t<V271_IMP+0.15){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.55*C.burn*(1-C.alt*0.7);var gr=ch*1.3;ctx.drawImage(glowSpr("#ffb74d"),capX-gr,cs.y-gr*0.35,gr*2,gr*0.7);ctx.restore();}
    v271DrawDust(false);
    if(t<V271_END){
      /* retro-rocket flames */
      if(C.burn>0){var fl=0.75+0.25*Math.sin(t*47)+0.1*Math.sin(t*91),fh=ch*0.75*C.burn*fl,fw=cw*0.34;ctx.save();ctx.globalCompositeOperation="lighter";
        [-0.28,0,0.28].forEach(function(o,i){ctx.globalAlpha=i===1?0.95:0.75;ctx.drawImage(V271.flame,capX+o*cw-fw/2,capY-ch*0.22,fw,fh*(i===1?1.1:0.85));});
        ctx.globalAlpha=0.5;ctx.drawImage(glowSpr("#fff3e0"),capX-cw*0.6,capY-ch*0.35,cw*1.2,ch*0.5);ctx.restore();}
      var im=t>=V271_HATCH?V271.capO:V271.cap,jig=C.burn>0.9?Math.sin(t*60)*1.2:0;
      ctx.drawImage(im,capX-cw/2+jig,capY-ch*0.96,cw,ch);
      if(t>=V271_HATCH&&t<V271_HATCH+1.6){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5*(1-(t-V271_HATCH)/1.6);ctx.drawImage(glowSpr("#ffe0b2"),capX-cw*0.5,capY-ch*0.55,cw,ch*0.6);ctx.restore();}
    }
    v271DrawDust(true);
    /* hero moonlight rim + white space flash out of shot 1 */
    if(C.out){var hs=toScreen(p.x,p.y);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.28;var rg=w6SprH(1.2);ctx.drawImage(glowSpr("#b3e5fc"),hs.x-rg*0.2,hs.y-rg*1.25,rg*0.9,rg*1.2);ctx.restore();}
    if(t<3.35){var wf=t<3.0?clamp((t-2.75)/0.25,0,1):clamp(1-(t-3.0)/0.35,0,1);if(wf>0){ctx.fillStyle="rgba(225,240,255,"+wf+")";ctx.fillRect(0,0,SW,SH);}}
  }
  if(C.flash>0){ctx.fillStyle="rgba(235,245,255,"+clamp(C.flash,0,1)*0.8+")";ctx.fillRect(0,0,SW,SH);}
  var hb=hellLetterbox(Math.max(0.0001,a)*1.08);
  /* hero line (bubble over the hero) */
  if(C.bub){var bsc=Math.min(1.5,Math.max(0.9,sc*0.9)),h2=toScreen(p.x,p.y),pop=C.bubT<0.15?0.6+0.4*(C.bubT/0.15):1;cabBubble(h2.x,h2.y-w6SprH(1.05)*Math.max(0.6,zs)-6*sc,C.bub,bsc*0.95,pop,"#283593",{top:hb+6,bot:SH-hb-6});}
  if(V271.radio)v271DrawRadio(V271.radio,hb);
  /* chapter card over the establishing shot / objective at the end */
  if(t<2.9){var ta=clamp((t-0.35)/0.4,0,1)*clamp((2.8-t)/0.4,0,1);
    w3NameCard("CAPÍTULO 2 · NIVEL 3","LA LUNA REMOTA",ta,SH*0.3,["#ffffff","#b3e5fc","#7c4dff"]);
    ctx.save();ctx.globalAlpha=ta*clamp((t-0.8)/0.5,0,1);var fz=Math.round(Math.min(15,SH*0.04));var l1="Seguiste a Yoshi por el Portal del Sol… y el portal te lanzó a una luna lejana.";
    fz=w6FitFont(l1,fz,SW*0.9,"italic 600");ctx.textAlign="center";ctx.fillStyle="#e3f2fd";ctx.strokeStyle="rgba(0,0,0,0.8)";ctx.lineWidth=4;ctx.strokeText(l1,SW/2,SH-hb-12);ctx.fillText(l1,SW/2,SH-hb-12);ctx.restore();}
  if(t>12.1){var tb=clamp((t-12.1)/0.35,0,1)*clamp((V271_END-t)/0.35,0,1);ctx.save();ctx.fillStyle="rgba(6,6,24,"+(0.35*tb)+")";ctx.fillRect(0,hb,SW,SH-hb*2);ctx.restore();
    w3NameCard("OBJETIVO: RESCATA A YOSHI","SIGUE LA SEÑAL… ALGUIEN LO TIENE PRISIONERO",tb,SH*0.36,["#ffffff","#b3e5fc","#00b8d4"]);}
  if(C.skip&&t>0.4&&t<V271_END-0.5){ctx.save();ctx.globalAlpha=0.65;ctx.font="12px system-ui";ctx.fillStyle="#fff";ctx.textAlign="right";ctx.fillText("Toca para saltar",SW-layout.safe.r-14,SH-Math.max(8,hb*0.4));ctx.restore();}
}
function v271DrawEst(t){
  var im=V271.estImg;ctx.fillStyle="#03040d";ctx.fillRect(0,0,SW,SH);
  var k=1.0+0.22*v271Ease(t/2.6)+0.9*Math.pow(clamp((t-2.45)/0.9,0,1),2),fx=SW*0.5,fy=SH*0.72;
  if(im){var ir=im.width/im.height,dw=Math.max(SW,SH*ir)*1.04,dh=dw/ir;ctx.save();ctx.translate(fx,fy);ctx.scale(k,k);ctx.drawImage(im,-dw/2,-dh*0.6,dw,dh);ctx.restore();}
  /* the capsule streaking in from deep space toward the horizon */
  var u=v271Ease((t-0.2)/2.7),x0=SW*0.12,y0=SH*0.16,x1=SW*0.52,y1=SH*0.6,cx=x0+(x1-x0)*u,cy=y0+(y1-y0)*u*u,s=(0.16+0.42*u)*k;
  if(t>0.2&&V271.cap){var ch=SH*0.22*s,cw=ch*128/168;ctx.save();ctx.translate(cx,cy);ctx.rotate(-0.55+0.4*u);
    ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.8;ctx.drawImage(V271.flame,-cw*0.2,-ch*0.15,cw*0.4,ch*1.1*(0.85+0.15*Math.sin(t*40)));ctx.drawImage(glowSpr("#ffcc80"),-cw*0.6,-ch*0.1,cw*1.2,ch*0.6);
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;ctx.rotate(Math.PI);ctx.drawImage(V271.cap,-cw/2,-ch*0.96,cw,ch);ctx.restore();}
  /* vignette */
  ctx.save();ctx.globalAlpha=0.55;ctx.drawImage(V271.hole,-SW*0.15,-SH*0.6,SW*1.3,SH*2.2);ctx.restore();
}
function v271DrawDust(front){
  if(!V271.dust.length&&!V271.deb.length)return;var i,d,s;ctx.save();
  for(i=0;i<V271.dust.length;i++){d=V271.dust[i];var isF=d.vy>0||d.y>(V271.C?V271.C.hy-26:0);if(isF!==front)continue;s=toScreen(d.x,d.y);var r=d.r*layout.scale*(w6Base()/(layout.viewW||w6Base()));ctx.globalAlpha=0.7*Math.min(1,d.life/d.max*1.6);ctx.drawImage(V271.puff,s.x-r,s.y-r*0.7,r*2,r*1.4);}
  if(front){ctx.fillStyle="#3a3646";for(i=0;i<V271.deb.length;i++){d=V271.deb[i];s=toScreen(d.x,d.y);var q=d.s*layout.scale;ctx.globalAlpha=Math.min(1,d.life);ctx.beginPath();ctx.arc(s.x,s.y-d.z*layout.scale,q,0,6.283);ctx.fill();}}
  ctx.restore();
}
/* the «???» radio box: no portrait, static silhouette, never pointing at a place */
function v271DrawRadio(R,hb){
  var s=layout.safe,bw=Math.min(560,SW-s.l-s.r-24),ph=Math.min(62,SH*0.16),bh=ph+14,bx=(SW-bw)/2,by=Math.max(hb,s.t)+8,a=clamp(R.t/0.25,0,1)*clamp((R.dur+0.6-R.t)/0.3,0,1);
  if(R.dur!=null&&R.t>R.dur+0.6){V271.radio=null;return;}
  var jx=(Math.sin(R.t*53)>0.93)?2:0;ctx.save();ctx.globalAlpha=a;
  ctx.fillStyle="rgba(8,6,20,0.88)";roundRect(ctx,bx+jx,by,bw,bh,12);ctx.fill();ctx.strokeStyle="rgba(149,117,205,0.85)";ctx.lineWidth=2;roundRect(ctx,bx+jx,by,bw,bh,12);ctx.stroke();
  v271StaticPortrait(bx+7+jx,by+7,ph,ph,R.t);
  var tx=bx+ph+20+jx,tw=bw-ph-32;ctx.textAlign="left";ctx.textBaseline="alphabetic";
  ctx.font="900 "+Math.round(Math.min(14,ph*0.24))+"px system-ui";ctx.fillStyle="#b9a7ff";ctx.fillText("???",tx,by+20);
  var nw=ctx.measureText("??? ").width;ctx.font="700 "+Math.round(Math.min(10,ph*0.17))+"px system-ui";ctx.fillStyle=(R.t*3|0)%2?"#ff5252":"#ef9a9a";ctx.fillText("● SEÑAL DESCONOCIDA",tx+nw+4,by+19);
  var full=R.txt,shown=full.slice(0,Math.floor(R.t*44)),fs=Math.round(Math.min(15,ph*0.24));ctx.font="600 "+fs+"px system-ui";
  while(fs>9&&tdWrap(full,tw).length>3){fs--;ctx.font="600 "+fs+"px system-ui";}
  var L=tdWrap(shown,tw);ctx.fillStyle="#ede7f6";for(var i=0;i<L.length&&i<3;i++)ctx.fillText(L[i],tx,by+22+fs*1.25*(i+1));
  R.fs=fs;R.lines=tdWrap(full,tw).length;ctx.restore();
}
/* ---------- in-game transmissions (rounds 3 and 8) + round-10 unmasking ---------- */
function v271Radio(key,dur){if(V271.said[key])return;V271.said[key]=1;V271.radio={txt:V271_TX[key],t:0,dur:dur||4.2,key:key};v271Unk(0.55);}
(function(){
  if(typeof hellDrawScreen==="function"){var _h=hellDrawScreen;hellDrawScreen=function(){var r=_h.apply(this,arguments);try{if(V271.radio&&!V271.radio.cine&&typeof w6On==="function"&&w6On()&&game&&(game.state==="playing"||game.state==="pause")){if(game.state==="playing")V271.radio.t+=1/60;v271DrawRadio(V271.radio,0);}}catch(e){}return r;};}
  if(typeof beginCombat==="function"){var _bc=beginCombat;beginCombat=function(){var r=_bc.apply(this,arguments);try{if(typeof w6On==="function"&&w6On()&&game&&game.state==="playing"){var w=game.wave|0;if(w===3)v271Radio("r3");else if(w===8)v271Radio("r8");}}catch(e){}return r;};}
  var _sg=startGame;startGame=function(){V271.said={};V271.radio=null;V271.revealed=0;V271.rev=null;var r=_sg.apply(this,arguments);try{if(WORLD.sel===6){v271Prep();v271Fetch();}}catch(e){}return r;};
  if(typeof w6BossStart==="function"){var _bs=w6BossStart;w6BossStart=function(){
    if(V271.revealing||V271.revealed||typeof tdDialog!=="function"||!game.player)return v271Unmask(_bs,arguments);
    V271.revealing=1;game.spawnQueue=[];var self=this,args=arguments,p=game.player;
    tdDialog(W6_LINES.reveal.map(w6Line),function(){v271Unmask(_bs,args,self);},{cam:{x:p.x,y:p.y}});
  };}
})();
function v271Unmask(orig,args,self){V271.revealing=0;V271.revealed=1;V271.radio=null;V271.rev={t:0};var r=orig.apply(self||this,args);try{shake(14);w6Sfx("w6b_selenox",0.9);}catch(e){}return r;}
/* white flash + violet crack lines over the boss intro = the unmasking */
(function(){if(typeof drawBossIntroUI==="function"){var _dbi=drawBossIntroUI;drawBossIntroUI=function(){var r=_dbi.apply(this,arguments);v271RevDraw(1/60);return r;};}
  if(typeof w6Load==="function"){var _w6l=w6Load;w6Load=function(){v271Prep();v271Fetch();return _w6l.apply(this,arguments);};}})();
function v271RevDraw(dt){var R=V271.rev;if(!R)return;R.t+=dt;if(R.t>1.4){V271.rev=null;return;}var a=R.t<0.12?R.t/0.12:Math.max(0,1-(R.t-0.12)/1.2);ctx.save();ctx.fillStyle="rgba(240,235,255,"+(0.85*a)+")";ctx.fillRect(0,0,SW,SH);ctx.restore();}
/* debug/test hooks */
window.__v271={state:function(){var C=W6B.cine;return{cine:C&&C.v271?{t:+C.t.toFixed(2),clock:C.clock,skip:C.skip,landed:C.landed|0,out:C.out|0,alt:C.alt}:null,audio:V271.dbg.audio,buf:!!V271.buf,radio:V271.radio?{txt:V271.radio.txt,lines:V271.radio.lines,fs:V271.radio.fs}:null,revealed:V271.revealed,said:Object.keys(V271.said),unk:V271.dbg.unk|0,skipped:V271.dbg.skipped|0,est:!!V271.estImg};},
  radio:v271Radio,tx:V271_TX,unkLine:v271UnkLine};
