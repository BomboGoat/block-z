/* v25.4 (t213u) studio intro + preloader, reworked in v25.5 (t214u/t215u).
   v25.5: real studio sting (assets/mus2/intro_bombo_goat.mp3: original, rendered offline with layered DSP, reverb,
   sub drop and chord swell; no synth bleeps, no clack), a painted neon splash background (assets/ui/intro_bg.webp)
   that stays dark and then lights up all at once on the hit, custom 3D Bombo_Goat lettering (assets/ui/bombo_goat_logo.webp,
   Titan One display face with extrusion, metallic fill and neon rim), a clean clapperboard (no scene/take text, the
   slate shows Bombo_Goat) and a chunky arcade loading bar with stripes, gloss, edge flare and a 100% burst.
   Flow kept from v25.4: titleSplash, first-gesture audio unlock, skip once preloaded, snapshot hand-off to
   "Toca para entrar". This file only wraps draw, drawTitleSplash, dismissTitleSplash and unlockAudioNonBlocking.
   Audio: the MP3 is decoded into an AudioBuffer; if the AudioContext may run on open it starts in sync with the
   picture (the intro clock follows the audio clock before the hit); if the browser blocks it, the first tap unlocks
   it (in sync if the hit is still to come, else it plays from the hit). */
(function(){
var V={phase:"intro",t0:0,t:0,lastD:0,pre:0,shown:0,taps:0,lastTap:0,jingle:0,sparks:[],ovf:0,ovfL:[],ovfK:{},
  clap:-0.5,outT0:0,readyT0:0,doneT:0,items:0,itemsDone:0,logoC:null,logoK:"",entered:0,how:"",skipped:0,maxClap:0,snapSeen:0,
  fullT:0,edge:[],wait0:0};
var T_SNAP=1.70,T_END=3.6,T_OUT=0.6,T_MAX=12,TXT="Bombo_Goat",VQ="?v=25.5";
window.V254=V;
function nowS(){return (typeof performance!=="undefined"?performance.now():Date.now())/1000;}
function cl(x,a,b){return x<a?a:x>b?b:x;}
function eOutC(k){k=cl(k,0,1);return 1-Math.pow(1-k,3);}
function eInC(k){k=cl(k,0,1);return k*k*k;}
function eOutB(k){k=cl(k,0,1);var c1=1.9,c3=c1+1;return 1+c3*Math.pow(k-1,3)+c1*Math.pow(k-1,2);}
function active(){return V.phase==="intro"||V.phase==="hold";}

/* ---------------- intro art (loaded first, the clock waits for it) ---------------- */
function li(u){var im=new Image();im.onload=function(){im.ok=1;try{if(im.decode)im.decode().then(function(){im.fin=1;},function(){im.fin=1;});else im.fin=1;}catch(e){im.fin=1;}};
  im.onerror=function(){im.bad=1;im.fin=1;};im.src=u;return im;}
var IMG={bg:li("assets/ui/intro_bg.webp"+VQ),logo:li("assets/ui/bombo_goat_logo.webp"+VQ)};
function iok(im){return !!(im&&im.ok&&im.naturalWidth>0);}
function artReady(){return IMG.bg.fin&&IMG.logo.fin;}

/* ---------------- background preload ---------------- */
var PRE_IMG=["assets/ui/menu-bg.webp?v=20","assets/ui/menu-wide.webp?v=25.5","assets/ui/lobby_bg.webp?v=20.3.1","assets/ui/lobby_fg.webp?v=20.3.1",
  "assets/ui/ws1.webp","assets/ui/ws2.webp","assets/ui/ws3.webp","assets/ui/world_chest.webp?v=25.5","assets/env/arena_mini.webp?v=25.5",
  "assets/spr/classic_f_hd.webp","assets/spr/classic_f.webp"];
V.keep=[];
function preStart(){
  V.items=PRE_IMG.length;
  PRE_IMG.forEach(function(u){
    var im=new Image(),fin=0;function d(){if(fin)return;fin=1;V.itemsDone++;}
    im.onload=function(){try{if(im.decode)im.decode().then(d,d);else d();}catch(e){d();}};im.onerror=d;
    im.src=u;V.keep.push(im);
  });
}
function preFrac(){
  var a=0,n=0;
  a+=V.itemsDone;n+=V.items||1;
  n+=2;if(typeof GFX!=="undefined"&&GFX.ready)a+=2;
  var am=0;try{if(typeof ART!=="undefined"){if(ART.ready)am=1;else if(ART.meta){var k=Object.keys(ART.meta).length;am=k?Object.keys(ART.imgs||{}).length/k:0;}}}catch(e){}
  a+=am*6;n+=6;
  n+=1;if(typeof document!=="undefined"&&document.readyState==="complete")a+=1;
  n+=1;if(SND.buf||SND.err)a+=1;
  var f=a/n;if(V.t>=T_MAX)f=1;return cl(f,0,1);
}

/* ---------------- studio sting (decoded MP3, played through WebAudio) ---------------- */
var SND={raw:null,buf:null,dec:0,err:0,src:null,g:null,t0c:0};
try{fetch("assets/mus2/intro_bombo_goat.mp3"+VQ).then(function(r){return r&&r.ok?r.arrayBuffer():null;}).then(function(ab){if(!ab){SND.err=1;return;}SND.raw=ab;decode();},function(){SND.err=1;});}catch(e){SND.err=1;}
function decode(){var c=audio.ctx;if(!c||!SND.raw||SND.dec)return;SND.dec=1;var ab=SND.raw;SND.raw=null;
  var ok=function(b){if(SND.buf)return;SND.buf=b;onRun();},bad=function(){SND.err=1;};
  try{var p=c.decodeAudioData(ab,ok,bad);if(p&&p.then)p.then(function(b){if(b)ok(b);},bad);}catch(e){bad();}}
function lat(c){return c.outputLatency||c.baseLatency||0;}
function play(off){var c=audio.ctx;if(!c||!SND.buf)return false;
  if(audio.mutedMus){return false;}
  try{var s=c.createBufferSource();s.buffer=SND.buf;var g=c.createGain();g.gain.value=0.95;s.connect(g);g.connect(audio.master||c.destination);
    var when=c.currentTime+0.02;s.start(when,Math.max(0,off));SND.src=s;SND.g=g;SND.t0c=when-off;return true;}catch(e){return false;}}
function onRun(){var c=audio.ctx;if(!c||c.state!=="running"||V.jingle||!SND.buf)return;
  if(V.phase==="done"&&nowS()-V.doneT>1.5){V.jingle=3;return;}   /* first sound long after entering: let the menu music speak */
  if(audio.mutedMus){V.jingle=4;V.how="muted";return;}
  if(active()&&V.t<T_SNAP-0.06){if(play(V.t)){V.jingle=1;V.how="sync@"+V.t.toFixed(2);}}
  else if(play(T_SNAP-0.03)){V.jingle=2;V.how="sting@"+V.t.toFixed(2)+":"+V.phase;}
}
/* before the hit the intro clock follows the sting, so a loading stall can never put sound and picture apart */
function audioSync(dt){if(V.jingle!==1||!active()||V.t>T_SNAP+0.25)return;var c=audio.ctx;if(!c||c.state!=="running")return;
  var at=c.currentTime-lat(c)-SND.t0c,err=at-V.t;if(err>0.02)V.t+=Math.min(err,dt*1.5);else if(err<-0.08)V.t+=Math.max(err,-dt*0.5);}
function fadeSting(){if(!SND.g||!audio.ctx)return;try{var t=audio.ctx.currentTime;SND.g.gain.cancelScheduledValues(t);SND.g.gain.setValueAtTime(SND.g.gain.value,t);SND.g.gain.linearRampToValueAtTime(0.0001,t+0.7);SND.src.stop(t+0.75);}catch(e){}}
function hookAudio(){
  var c=null;try{c=createAudioGraph();}catch(e){}if(!c)return;
  decode();
  if(!V.hooked){V.hooked=1;try{c.addEventListener("statechange",function(){if(c.state==="running")onRun();});}catch(e){}}
  if(c.state==="running"){onRun();return;}
  try{var p=c.resume();if(p&&p.then)p.then(function(){if(c.state==="running")onRun();},function(){});}catch(e){}
}

/* ---------------- entering the menu ---------------- */
function finish(how){
  if(V.phase==="done")return;
  V.phase="done";V.doneT=nowS();V.how2=how;V.entered=1;
  if(V.jingle===1||V.jingle===2){if(how!=="tap")fadeSting();else setTimeout(fadeSting,250);}
  if(audio.musicMode==="intro"){audio.musicMode=null;
    var go=function(){try{if(!audio.mutedMus&&audio.started&&!audio.musicMode)startMusic("menu");}catch(e){}};
    if(V.jingle===1||V.jingle===2)setTimeout(go,550);else go();}
  try{menuDirty=1;}catch(e){}
}
var _dismiss=window.dismissTitleSplash;
window.dismissTitleSplash=function(){
  if(typeof titleSplash==="undefined"||!titleSplash)return 0;
  if(active()||V.phase==="out"){
    var n=nowS();if(n-V.lastTap<0.45)return 0;   /* touchend/pointerup/click of one tap */
    V.lastTap=n;
    var hadAudio=!!(audio.ctx&&audio.ctx.state==="running");
    if(V.phase==="out"||(V.pre>=1&&V.t>0.6&&(hadAudio||V.taps>0))){V.skipped=1;if(V.phase!=="out"){V.fadeSkip=snapNow()?n:0;}finish("skip");return _dismiss();}
    V.taps++;hookAudio();return 0;
  }
  if(V.phase==="ready")finish("tap");
  var r=_dismiss();
  if(!V.jingle)setTimeout(onRun,30);   /* blocked autoplay: the entering tap unlocks audio, play the hit as a sting */
  return r;
};
var _unlock=window.unlockAudioNonBlocking;
window.unlockAudioNonBlocking=function(){
  if(V.phase!=="done"&&!audio.musicMode)audio.musicMode="intro";   /* no menu music under the sting */
  var r=_unlock.apply(this,arguments);
  hookAudio();return r;
};

/* ---------------- drawing ---------------- */
var FONT="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
function dprRaw(){try{var m=ctx.getTransform();return m.a||1;}catch(e){return 1;}}
/* cache keys use the device scale read once per frame BEFORE any local scale (clapper pop, logo push-in, zoom) */
function dprNow(){return V.d||dprRaw();}
function noteOvf(key,x0,y0,x1,y1){var s=layout&&layout.safe||{l:0,r:0,t:0,b:0};
  var bad=x0<s.l-0.5||x1>SW-s.r+0.5||y0<-0.5||y1>SH+0.5;if(bad&&!V.ovfK[key]){V.ovfK[key]=1;V.ovf++;V.ovfL.push(key+" "+[x0,y0,x1,y1].map(function(v){return Math.round(v);}).join(","));}}
function logoAspect(){return iok(IMG.logo)?IMG.logo.naturalWidth/IMG.logo.naturalHeight:4.6;}
function geo(){
  var s=layout.safe,aw=SW-s.l-s.r,ah=SH,LA=logoAspect();
  var lw=Math.min(aw*0.66,ah*0.30*LA,660),lh=lw/LA;
  var cx=s.l+aw/2,cy=ah*0.28;
  var cw=Math.min(aw*0.19,ah*0.37,215),bb=cw*0.16,bh=cw*0.5;
  var barTop=cy+lh*0.5+ah*0.10;
  var bodyTop=barTop+bb*1.05;
  var lbh=Math.max(18,Math.min(26,ah*0.058));
  return {s:s,aw:aw,lw:lw,lh:lh,fs:lh,cx:cx,cy:cy,cw:cw,bb:bb,bh:bh,barTop:barTop,bodyTop:bodyTop,x0:cx-cw/2,lbh:lbh,loadY:SH-s.b-Math.max(lbh*1.3,ah*0.095)};
}
function cv(w,h){var c=document.createElement("canvas");c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
/* text fallback if the logo image ever fails to load */
function fallbackLogo(x,W,H){var fs=H*0.62;x.font="900 "+fs+"px "+FONT;x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";
  x.lineWidth=fs*0.16;x.strokeStyle="#1a0a30";x.strokeText(TXT,W/2,H/2);var g=x.createLinearGradient(0,H*0.2,0,H*0.8);g.addColorStop(0,"#fffbe0");g.addColorStop(0.5,"#ffb21c");g.addColorStop(1,"#ffe08a");x.fillStyle=g;x.fillText(TXT,W/2,H/2);}
function logoCache(G){
  var d=dprNow(),k=G.lw.toFixed(1)+"@"+d+(iok(IMG.logo)?"i":"t");if(V.logoK===k&&V.logoC)return V.logoC;
  var W=G.lw*d,H=G.lh*d,c=cv(W,H),x=c.getContext("2d");
  if(iok(IMG.logo)){x.imageSmoothingQuality="high";x.drawImage(IMG.logo,0,0,c.width,c.height);}else fallbackLogo(x,c.width,c.height);
  /* white silhouette (shine band) */
  var w=cv(c.width,c.height),wx=w.getContext("2d");wx.drawImage(c,0,0);wx.globalCompositeOperation="source-in";wx.fillStyle="#fff";wx.fillRect(0,0,w.width,w.height);
  /* dark stage version: almost black with a thin cool rim on the top edge */
  var dk=cv(c.width,c.height),dx=dk.getContext("2d");dx.drawImage(c,0,0);dx.globalCompositeOperation="source-atop";dx.fillStyle="rgba(5,4,14,0.9)";dx.fillRect(0,0,dk.width,dk.height);
  var rim=cv(c.width,c.height),rx=rim.getContext("2d");rx.drawImage(w,0,0);rx.globalCompositeOperation="destination-out";rx.drawImage(w,0,Math.max(2,H*0.025));
  rx.globalCompositeOperation="source-in";rx.fillStyle="#9fe8ff";rx.fillRect(0,0,rim.width,rim.height);
  dx.globalCompositeOperation="source-over";dx.globalAlpha=0.55;dx.drawImage(rim,0,0);
  c.white=w;c.dark=dk;c.rim=rim;V.logoC=c;V.logoK=k;return c;
}
function sprite(key,size,stops){V.spr=V.spr||{};if(V.spr[key])return V.spr[key];var c=cv(size,size),x=c.getContext("2d"),g=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  stops.forEach(function(s){g.addColorStop(s[0],s[1]);});x.fillStyle=g;x.fillRect(0,0,size,size);V.spr[key]=c;return c;}
function spotMask(G){var d=dprNow(),k=SW+"x"+SH+"@"+d+":"+G.cw.toFixed(1);if(V.maskK===k&&V.mask)return V.mask;
  var c=cv(SW*d,SH*d),x=c.getContext("2d");x.scale(d,d);x.fillStyle="#000";x.fillRect(0,0,SW,SH);
  x.globalCompositeOperation="destination-out";x.save();x.translate(G.cx,G.bodyTop+G.bh*0.25);x.scale(1.55,1);
  var r=G.cw*0.95,g=x.createRadialGradient(0,0,r*0.15,0,0,r);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(0.55,"rgba(0,0,0,0.75)");g.addColorStop(1,"rgba(0,0,0,0)");
  x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.fill();x.restore();V.mask=c;V.maskK=k;return c;}
function beam(G){var d=dprNow(),k=SW+"x"+SH+"@"+d;if(V.beamK===k&&V.beamC)return V.beamC;
  var top=-SH*0.05,bot=G.bodyTop+G.bh,c=cv(SW*d,SH*d),x=c.getContext("2d");x.scale(d,d);
  var g=x.createLinearGradient(0,top,0,bot);g.addColorStop(0,"rgba(150,200,255,0.0)");g.addColorStop(0.35,"rgba(150,200,255,0.10)");g.addColorStop(1,"rgba(170,215,255,0.22)");
  x.fillStyle=g;x.beginPath();x.moveTo(G.cx-G.cw*0.12,top);x.lineTo(G.cx+G.cw*0.12,top);x.lineTo(G.cx+G.cw*1.05,bot);x.lineTo(G.cx-G.cw*1.05,bot);x.closePath();x.fill();
  V.beamC=c;V.beamK=k;return c;}
/* the painted splash, cover-fit with the light burst lifted toward the logo */
function bgInto(X,G,zoom,alpha){if(!iok(IMG.bg)||alpha<=0.003)return;var im=IMG.bg,S=Math.max(SW/im.naturalWidth,SH/im.naturalHeight)*zoom,w=im.naturalWidth*S,h=im.naturalHeight*S;
  var x=cl(G.cx-w/2,SW-w,0),y=cl(G.cy+G.lh*0.9-0.52*h,SH-h,0);X.save();X.globalAlpha=alpha;X.drawImage(im,x,y,w,h);X.restore();}
function drawBg(G,zoom,alpha){bgInto(ctx,G,zoom,alpha);}
var BLOOM=[[0,"rgba(255,255,255,0.9)"],[0.25,"rgba(140,220,255,0.55)"],[0.6,"rgba(200,80,255,0.18)"],[1,"rgba(120,40,255,0)"]];
function bloomInto(X,G,a,sz){var bl=sprite("bloom",128,BLOOM);X.save();X.globalCompositeOperation="lighter";X.globalAlpha=a;X.drawImage(bl,G.cx-sz/2,G.cy-sz*0.3,sz,sz*0.6);X.restore();}
/* the two static stages are baked once per screen size: one opaque blit per frame instead of 3-4 full-screen layers */
var Z_LIT=1.06;
function stage(G,lit){var d=dprNow(),k=SW+"x"+SH+"@"+d+":"+G.lw.toFixed(1)+(lit?"L":"D")+iok(IMG.bg);V.stg=V.stg||{};var o=V.stg[lit?1:0];if(o&&o.k===k)return o.c;
  var c=cv(SW*d,SH*d),x=c.getContext("2d");x.scale(d,d);x.fillStyle="#040309";x.fillRect(0,0,SW,SH);
  if(lit){bgInto(x,G,Z_LIT,1);bloomInto(x,G,0.22,G.lw*2);}
  else{bgInto(x,G,1.12,0.07);x.save();x.globalCompositeOperation="lighter";x.globalAlpha=0.9;x.drawImage(beam(G),0,0,SW,SH);x.restore();
    x.save();x.globalAlpha=0.55;x.drawImage(spotMask(G),0,0,SW,SH);x.restore();}
  V.stg[lit?1:0]={k:k,c:c};return c;}
function drawLogo(G,t,A,lit){
  var c=logoCache(G),fade=cl((t-0.35)/0.6,0,1);if(fade<=0)return;
  var sk=t-T_SNAP;
  ctx.save();ctx.translate(G.cx,G.cy);
  if(!lit){var s=0.93+0.05*eOutC(t/T_SNAP);ctx.scale(s,s);ctx.globalAlpha=A*fade;ctx.drawImage(c.dark,-G.lw/2,-G.lh/2,G.lw,G.lh);
    /* rim light sweeping slowly across the silhouette */
    var rk=cl((t-0.6)/1.05,0,1);if(rk>0&&rk<1){var bx=-G.lw/2+rk*G.lw,hw=G.lw*0.12;ctx.save();ctx.beginPath();ctx.rect(bx-hw,-G.lh,hw*2,G.lh*2);ctx.clip();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=A*0.85*Math.sin(Math.PI*rk);ctx.drawImage(c.rim,-G.lw/2,-G.lh/2,G.lw,G.lh);ctx.restore();}
  }else{
    var pk=cl(sk/0.45,0,1),s2=1.28-0.28*eOutB(pk)+0.012*Math.sin(t*3.1);ctx.scale(s2,s2);ctx.globalAlpha=A;ctx.drawImage(c,-G.lw/2,-G.lh/2,G.lw,G.lh);
    if(sk<0.18){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=A*(1-sk/0.18);ctx.drawImage(c.white,-G.lw/2,-G.lh/2,G.lw,G.lh);ctx.globalCompositeOperation="source-over";}
    var shs=[(sk-0.2)/0.6,(sk-1.55)/0.6];
    for(var q=0;q<2;q++){var k2=shs[q];if(k2<=0||k2>=1)continue;var bx2=-G.lw/2-G.lh+k2*(G.lw+G.lh*2),hw2=G.lh*0.22,sl=G.lh*0.5;
      ctx.save();ctx.beginPath();ctx.moveTo(bx2-hw2+sl,-G.lh/2);ctx.lineTo(bx2+hw2+sl,-G.lh/2);ctx.lineTo(bx2+hw2-sl,G.lh/2);ctx.lineTo(bx2-hw2-sl,G.lh/2);ctx.closePath();ctx.clip();
      ctx.globalCompositeOperation="lighter";ctx.globalAlpha=A*0.6*Math.sin(Math.PI*k2);ctx.drawImage(c.white,-G.lw/2,-G.lh/2,G.lw,G.lh);ctx.restore();}
  }
  ctx.restore();
  var ms=lit?1.28:1;noteOvf("logo",G.cx-G.lw/2,G.cy-G.lh/2,G.cx+G.lw/2,G.cy+G.lh/2);
}
function stripes(x,w,h,off,dark,light){
  x.fillStyle=light;x.fillRect(0,0,w,h);x.fillStyle=dark;var sw=h*1.15;
  for(var i=-2;i*sw<w+h;i++){if(i%2)continue;var sx=i*sw+off;x.beginPath();x.moveTo(sx,h);x.lineTo(sx+h*0.9,0);x.lineTo(sx+h*0.9+sw,0);x.lineTo(sx+sw,h);x.closePath();x.fill();}
}
function rr(x,X,Y,W,H,R){x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath();}
function clapAngle(t){
  if(t<1.0)return -0.40;
  if(t<1.45)return -0.40-0.16*eOutC((t-1.0)/0.45);
  if(t<T_SNAP)return -0.56*(1-eInC((t-1.45)/(T_SNAP-1.45)));
  if(t<T_SNAP+0.14)return -0.05*Math.sin(Math.PI*(t-T_SNAP)/0.14);
  return 0;
}
/* slate body + fixed stick baked once (gradient, keyline, logo mark, stripes) */
function slateBody(G){var d=dprNow(),k=G.cw.toFixed(1)+"@"+d+V.logoK;if(V.slK===k&&V.slC)return V.slC;
  var cw=G.cw,bb=G.bb,bh=G.bh,c=cv((cw+8)*d,(bh+14)*d),x=c.getContext("2d");x.scale(d,d);x.translate(4,2);
  x.fillStyle="rgba(0,0,0,0.4)";x.beginPath();x.ellipse(cw/2,bh+5,cw*0.5,6,0,0,Math.PI*2);x.fill();
  var g=x.createLinearGradient(0,0,0,bh);g.addColorStop(0,"#1c1c24");g.addColorStop(1,"#050507");x.fillStyle=g;rr(x,0,0,cw,bh,cw*0.045);x.fill();
  x.strokeStyle="rgba(240,243,250,0.85)";x.lineWidth=Math.max(1.2,cw*0.009);rr(x,cw*0.04,bb*1.08,cw*0.92,bh-bb*1.08-cw*0.04,cw*0.025);x.stroke();
  var lc=logoCache(G),mw=cw*0.8,mh=mw*G.lh/G.lw,my=bb*1.08+(bh-bb*1.08-cw*0.04)/2;x.imageSmoothingQuality="high";x.drawImage(lc,cw/2-mw/2,my-mh/2,mw,mh);
  x.save();rr(x,0,0,cw,bb*0.95,cw*0.02);x.clip();stripes(x,cw,bb*0.95,-bb*0.35,"#0b0b0d","#f6f6f6");x.restore();
  x.strokeStyle="#000";x.lineWidth=1.5;rr(x,0,0,cw,bb*0.95,cw*0.02);x.stroke();
  V.slC=c;V.slK=k;return c;}
function drawClapper(G,t,A){
  var ek=(t-0.25)/0.5;if(ek<=0)return;
  var e=eOutB(ek),sc=0.6+0.4*e,yo=(1-eOutC(ek))*G.cw*0.3;
  var cw=G.cw,bb=G.bb,bh=G.bh,x0=-cw/2,bt=G.bodyTop;
  ctx.save();ctx.globalAlpha=A*cl(ek*2,0,1);
  ctx.translate(G.cx,bt+bh/2+yo);ctx.scale(sc,sc);ctx.translate(0,-(bt+bh/2));
  var sb=slateBody(G);ctx.drawImage(sb,x0-4,bt-2,cw+8,bh+14);
  /* hinged clapper bar */
  var a=clapAngle(t);V.clap=a;if(t>=T_SNAP)V.snapSeen=1;if(a<V.maxClap)V.maxClap=a;
  ctx.save();ctx.translate(x0,bt);ctx.rotate(a);
  ctx.save();rr(ctx,0,-bb,cw,bb*0.95,cw*0.02);ctx.clip();ctx.translate(0,-bb);stripes(ctx,cw,bb*0.95,bb*0.2,"#0b0b0d","#f6f6f6");ctx.restore();
  ctx.strokeStyle="#000";ctx.lineWidth=1.5;rr(ctx,0,-bb,cw,bb*0.95,cw*0.02);ctx.stroke();
  ctx.restore();
  ctx.fillStyle="#d4d8e0";ctx.beginPath();ctx.arc(x0+bb*0.32,bt-bb*0.02,bb*0.2,0,Math.PI*2);ctx.fill();ctx.fillStyle="#4a505a";ctx.beginPath();ctx.arc(x0+bb*0.32,bt-bb*0.02,bb*0.08,0,Math.PI*2);ctx.fill();
  ctx.restore();
  noteOvf("clapper",G.cx-cw/2,G.barTop-cw*Math.sin(0.56)-bb,G.cx+cw/2,G.bodyTop+bh+8);
}
function spawnSparks(G){V.sparks=[];
  for(var i=0;i<46;i++){var a=Math.PI*2*((i*0.618)%1),sp=G.lh*(2.2+3.4*((i*0.383)%1)),r0=G.lw*0.3*((i*0.271)%1);
    V.sparks.push({x:G.cx+Math.cos(a)*r0,y:G.cy+Math.sin(a)*r0*0.3,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.7,l:0.45+0.5*((i*0.77)%1),age:0,c:i%3===0?"#7ff4ff":(i%3===1?"#ffe08a":"#ffffff")});}}
function drawFx(G,t,dt,A){
  var k=t-T_SNAP;if(k<0||k>1.4)return;
  if(!V.sparked){V.sparked=1;spawnSparks(G);}
  if(k<0.4){var rk=k/0.4;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=A*(1-rk)*0.8;ctx.strokeStyle="#bff6ff";ctx.lineWidth=6*(1-rk)+1;ctx.beginPath();
    ctx.ellipse(G.cx,G.cy,G.lw*(0.3+0.32*eOutC(rk)),G.lh*(0.5+0.8*eOutC(rk)),0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.lineCap="round";
  for(var i=0;i<V.sparks.length;i++){var s=V.sparks[i];s.age+=dt;if(s.age>s.l)continue;s.vx*=1-1.6*dt;s.vy=s.vy*(1-1.6*dt)+G.lh*1.2*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;var f=1-s.age/s.l;
    ctx.globalAlpha=A*f;ctx.strokeStyle=s.c;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-s.vx*0.035,s.y-s.vy*0.035);ctx.stroke();}
  ctx.restore();
}
function para(x,y,w,h,sk){ctx.beginPath();ctx.moveTo(x+sk,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-sk,y+h);ctx.lineTo(x,y+h);ctx.closePath();}
function drawLoad(G,t,dt,A){
  var a=A*cl((t-0.3)/0.3,0,1);if(a<=0.01)return;
  var lit=t>=T_SNAP?1:0.6,bw=Math.min(G.aw*0.46,400),bh=G.lbh,sk=bh*0.5,x=G.cx-bw/2,y=G.loadY-bh/2;
  ctx.save();ctx.globalAlpha=a*lit;
  /* neon glow + dark bevel frame + gold border */
  ctx.lineJoin="round";ctx.strokeStyle="rgba(80,230,255,0.28)";ctx.lineWidth=8;para(x-3,y-3,bw+6,bh+6,sk);ctx.stroke();
  ctx.fillStyle="#0c0720";para(x-3,y-3,bw+6,bh+6,sk);ctx.fill();
  var gb=ctx.createLinearGradient(0,y-3,0,y+bh+3);gb.addColorStop(0,"#fff1a8");gb.addColorStop(0.5,"#ffbf2e");gb.addColorStop(1,"#c66a06");ctx.strokeStyle=gb;ctx.lineWidth=2.5;para(x-3,y-3,bw+6,bh+6,sk);ctx.stroke();
  ctx.fillStyle="#1b1038";para(x+1,y+1,bw-2,bh-2,sk);ctx.fill();
  var fw=Math.max(0,(bw-2)*V.shown),ins=x+1;
  if(fw>0.5){
    ctx.save();para(x+1,y+1,bw-2,bh-2,sk);ctx.clip();ctx.beginPath();ctx.rect(ins,y,fw+sk*0.5,bh);ctx.clip();
    var gf=ctx.createLinearGradient(x,0,x+bw,0);gf.addColorStop(0,"#16d9ff");gf.addColorStop(0.5,"#62f0d0");gf.addColorStop(0.75,"#ffd23a");gf.addColorStop(1,"#ff9d14");ctx.fillStyle=gf;ctx.fillRect(ins,y,bw,bh);
    ctx.fillStyle="rgba(255,255,255,0.17)";var sw=bh*0.9,off=(t*bh*2.2)%(sw*2);for(var sx=x-sw*2+off;sx<x+bw+sw;sx+=sw*2){ctx.beginPath();ctx.moveTo(sx,y+bh);ctx.lineTo(sx+bh,y);ctx.lineTo(sx+bh+sw,y);ctx.lineTo(sx+sw,y+bh);ctx.closePath();ctx.fill();}
    ctx.fillStyle="rgba(255,255,255,0.30)";ctx.fillRect(ins,y+1,bw,bh*0.38);
    var swp=((t*0.8)%1.3)/1.3,bx=ins+swp*(fw+bh*2)-bh;ctx.globalCompositeOperation="lighter";ctx.fillStyle="rgba(255,255,255,0.35)";ctx.beginPath();ctx.moveTo(bx,y+bh);ctx.lineTo(bx+bh*0.7,y);ctx.lineTo(bx+bh*1.4,y);ctx.lineTo(bx+bh*0.7,y+bh);ctx.closePath();ctx.fill();
    ctx.restore();
    /* leading-edge flare + particles */
    var ex=ins+fw-((V.shown>=1)?sk*0.5:sk*0.25),ey=y+bh/2;
    if(V.shown<1){var fl=sprite("flare",64,[[0,"rgba(255,255,255,1)"],[0.18,"rgba(255,240,170,0.9)"],[0.45,"rgba(90,230,255,0.35)"],[1,"rgba(90,230,255,0)"]]);
      var fs=bh*(2.4+0.3*Math.sin(t*23));ctx.globalCompositeOperation="lighter";ctx.drawImage(fl,ex-fs/2,ey-fs/2,fs,fs);ctx.fillStyle="#fff";ctx.fillRect(ex-1.2,y+1,2.4,bh-2);
      if(V.edge.length<26&&Math.random()<dt*40)V.edge.push({x:ex,y:ey+(Math.random()-0.5)*bh*0.8,vx:-(20+Math.random()*60),vy:(Math.random()-0.5)*40-10,age:0,l:0.35+Math.random()*0.35,c:Math.random()<0.5?"#fff3b0":"#8ff3ff"});}
    ctx.globalCompositeOperation="lighter";
    for(var i=V.edge.length-1;i>=0;i--){var p=V.edge[i];p.age+=dt;if(p.age>p.l){V.edge.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=a*lit*(1-p.age/p.l);ctx.fillStyle=p.c;ctx.fillRect(p.x-1.2,p.y-1.2,2.4,2.4);}
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=a*lit;
  }
  /* 100%: flash + pop */
  if(V.shown>=1&&!V.fullT)V.fullT=t;
  var fk=V.fullT?(t-V.fullT):-1;
  if(fk>=0&&fk<0.35){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*(1-fk/0.35);ctx.fillStyle="#ffffff";para(x-3,y-3,bw+6,bh+6,sk);ctx.fill();
    var bl=sprite("burst",96,[[0,"rgba(255,255,255,0.95)"],[0.3,"rgba(255,220,120,0.6)"],[1,"rgba(255,160,40,0)"]]),bs=bh*(3+9*eOutC(fk/0.35));ctx.drawImage(bl,G.cx+bw/2-bs/2,y+bh/2-bs/2,bs,bs);ctx.restore();}
  var pct=Math.round(V.shown*100),txt=V.fullT?"¡LISTO!":pct+"%",fsz=bh*0.72,pop=fk>=0?1+0.45*(1-eOutB(cl(fk/0.3,0,1))):1;
  ctx.save();ctx.translate(G.cx,y+bh/2+1);ctx.scale(pop,pop);ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="italic 900 "+fsz+"px "+FONT;ctx.lineJoin="round";
  ctx.lineWidth=fsz*0.26;ctx.strokeStyle="#140a28";ctx.strokeText(txt,0,0);ctx.fillStyle=V.fullT?"#fff3a0":"#ffffff";ctx.fillText(txt,0,0);ctx.restore();
  ctx.restore();
  noteOvf("loading",x-8,y-8,x+bw+8,y+bh+8);
}
function drawIntro(t,dt,A,zoom){
  V.d=dprRaw();var G=geo(),sk=t-T_SNAP,lit=sk>=0;
  var shx=0,shy=0;if(sk>0&&sk<0.4){var f=Math.pow(1-sk/0.4,2)*Math.min(9,SH*0.02);shx=Math.sin(sk*95)*f;shy=Math.cos(sk*77)*f;}
  ctx.save();if(A<1){ctx.globalAlpha=A;ctx.fillStyle="#040309";ctx.fillRect(0,0,SW,SH);}ctx.restore();
  ctx.save();
  if(zoom&&zoom!==1){ctx.translate(G.cx,SH*0.45);ctx.scale(zoom,zoom);ctx.translate(-G.cx,-SH*0.45);}
  ctx.translate(shx,shy);
  if(!lit){
    /* dark stage: the splash is only a ghost, a cool beam on the clapper, two pre-ignition flickers */
    var fl=0;[[1.18,0.06],[1.43,0.05]].forEach(function(q){var d=t-q[0];if(d>0&&d<q[1])fl=Math.max(fl,0.22*(1-d/q[1]));});
    ctx.save();ctx.globalAlpha=A;ctx.drawImage(stage(G,0),0,0,SW,SH);ctx.restore();
    var gl=fl+0.06*cl((t-1.2)/0.5,0,1);if(gl>0.004)drawBg(G,1.12,A*gl);
    drawClapper(G,t,A*cl(t/0.3,0,1));
    drawLogo(G,t,A,false);
    /* dust in the beam */
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.fillStyle="#bfe3ff";
    for(var i=0;i<16;i++){var px=G.cx+(((i*0.618)%1)-0.5)*G.cw*1.4,py=G.bodyTop+G.bh-(((i*0.37+t*0.08*(1+(i%3)*0.3))%1))*(G.bodyTop+G.bh);ctx.globalAlpha=A*0.35*(0.5+0.5*Math.sin(t*3+i));ctx.fillRect(px,py,1.6,1.6);}
    ctx.restore();
  }else{
    /* BOOM: the splash lights up all at once, punch-in then a slow drift */
    var bk=Math.max(0,1-sk/1.0),bsz=G.lw*(1.1+0.9*eOutC(sk/0.5));
    if(sk<0.7){drawBg(G,1.16-(1.16-Z_LIT)*eOutC(sk/0.7),A);bloomInto(ctx,G,A*(0.22+0.6*bk),bsz);}
    else{ctx.save();ctx.globalAlpha=A;ctx.drawImage(stage(G,1),0,0,SW,SH);ctx.restore();if(bk>0)bloomInto(ctx,G,A*0.6*bk,bsz);}
    drawClapper(G,t,A);
    drawLogo(G,t,A,true);
    drawFx(G,t,dt,A);
  }
  ctx.restore();
  drawLoad(G,t,dt,A);
  if(sk>=0&&sk<0.3){ctx.save();ctx.globalAlpha=A*(sk<0.04?1:Math.pow(1-(sk-0.04)/0.26,2));ctx.fillStyle="#ffffff";ctx.fillRect(0,0,SW,SH);ctx.restore();}
  if(t<0.25){ctx.save();ctx.globalAlpha=1-t/0.25;ctx.fillStyle="#000";ctx.fillRect(0,0,SW,SH);ctx.restore();}
  ctx.textAlign="left";ctx.textBaseline="alphabetic";
}

/* the hand-off fades a snapshot of the last intro frame over the menu (one drawImage instead of redrawing the intro) */
function snapNow(){try{var cv=ctx.canvas;if(!V.snapC)V.snapC=document.createElement("canvas");var c=V.snapC;if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height;}
  var x=c.getContext("2d");x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.drawImage(cv,0,0);return true;}catch(e){V.snapC=null;return false;}}
function drawSnap(a,z){if(!V.snapC||a<=0.003)return;ctx.save();ctx.globalAlpha=a;var cx=SW/2,cy=SH*0.45;ctx.translate(cx,cy);ctx.scale(z,z);ctx.translate(-cx,-cy);ctx.drawImage(V.snapC,0,0,SW,SH);ctx.restore();}
/* ---------------- frame wrapper ---------------- */
var _draw=window.draw;
window.draw=function(){
  var n=nowS();
  if(!V.t0&&(!game||!layout||layout.isPortrait||typeof SW==="undefined"||!SW))return _draw.apply(this,arguments);   /* boot-time resize draws: wait for the title state */
  if(!V.t0){if(!V.wait0)V.wait0=n;if(!artReady()&&n-V.wait0<2.5){try{ctx.save();ctx.fillStyle="#000";ctx.fillRect(0,0,SW,SH);ctx.restore();}catch(e){}return;}}   /* intro art first (cached by the SW after the first visit) */
  if(!V.t0){
    /* first frame (screen still black): start the preload, warm the menu's first draw and the intro caches
       BEFORE the intro clock and the jingle start, so that one-off cost never shows as a hitch */
    preStart();V.warm1=1;
    try{_draw.apply(this,arguments);}catch(e){}try{V.d=dprRaw();var G0=geo();logoCache(G0);slateBody(G0);stage(G0,0);stage(G0,1);}catch(e){}
    n=nowS();V.t0=n;V.t0wall=Date.now();V.lastD=n;hookAudio();
  }
  var dt=Math.min(0.05,Math.max(0,n-V.lastD));V.lastD=n;
  if(V.phase!=="done"&&(typeof titleSplash==="undefined"||!titleSplash)){finish("external");}
  if(V.phase==="done"||!game||(layout&&layout.isPortrait)||!layout){
    var r0=_draw.apply(this,arguments);
    if(V.fadeSkip){var fk=(n-V.fadeSkip)/0.35;if(fk<1&&V.t0){drawSnap(1-eOutC(fk),1+0.06*fk);try{menuDirty=1;}catch(e){}}else{V.fadeSkip=0;V.snapC=null;}}
    if(V.phase!=="done"){V.t+=dt;}
    return r0;
  }
  V.t+=dt;audioSync(dt);
  var tgt=preFrac();V.pre=tgt;V.shown=Math.min(tgt,V.shown+dt*(V.t<T_SNAP?0.3:0.5));if(tgt>=1&&V.shown>0.985)V.shown=1;
  if(active()){
    if(V.t>=T_END&&V.shown>=1&&V.drawnAt>=T_END-0.001){if(snapNow()){V.phase="out";V.outT0=n;}else{V.phase="out";V.outT0=n;V.noSnap=1;}}
    else if(V.t>=T_END)V.phase="hold";
  }
  try{menuDirty=1;}catch(e){}
  if(active()){
    if(!V.warm2&&V.pre>=1&&V.t>=3.25){V.warm2=1;try{_draw.apply(this,arguments);}catch(e){}}   /* scene is static here: re-warm with every asset loaded */
    drawIntro(V.t,dt,1,1);V.drawnAt=V.t;return;}
  if(V.phase==="out"){var k=(n-V.outT0)/T_OUT;
    _draw.apply(this,arguments);
    if(k>=1){V.phase="ready";V.readyT0=n;V.snapC=null;}
    else if(V.noSnap)drawIntro(V.t,dt,1-eInC(k)*0.999,1+0.12*eInC(k));
    else drawSnap(1-eInC(k),1+0.12*eInC(k));
    return;}
  return _draw.apply(this,arguments);
};

/* ready state: menu behind, "Toca para entrar" */
window.drawTitleSplash=function(){
  var s=layout.safe,cx=s.l+(SW-s.l-s.r)/2,cy=SH*0.6,n=nowS(),k=V.readyT0?cl((n-V.readyT0)/0.35,0,1):1;
  ctx.save();
  ctx.fillStyle="rgba(5,4,10,"+(0.5*eOutC(k)).toFixed(3)+")";ctx.fillRect(0,0,SW,SH);
  var fs=Math.max(17,Math.min(26,SH*0.06)),label="Toca para entrar";
  ctx.font="900 "+fs+"px "+FONT;var tw=ctx.measureText(label).width,pw=tw+fs*3.2,ph=fs*2.1;
  var pul=1+0.035*Math.sin(n*4.2),sc=(0.6+0.4*eOutB(k))*pul;
  ctx.globalAlpha=eOutC(k);ctx.translate(cx,cy);ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,0.45)";rr(ctx,-pw/2,-ph/2+4,pw,ph,ph/2);ctx.fill();
  var g=ctx.createLinearGradient(0,-ph/2,0,ph/2);g.addColorStop(0,"#ffe680");g.addColorStop(0.55,"#ffc21f");g.addColorStop(1,"#f08c0a");
  ctx.fillStyle=g;rr(ctx,-pw/2,-ph/2,pw,ph,ph/2);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle="#1b0e03";ctx.stroke();
  ctx.fillStyle="rgba(255,255,255,0.35)";rr(ctx,-pw/2+6,-ph/2+3,pw-12,ph*0.36,ph*0.18);ctx.fill();
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#2a1503";
  ctx.beginPath();var ax=-tw/2-fs*0.95;ctx.moveTo(ax,-fs*0.38);ctx.lineTo(ax+fs*0.62,0);ctx.lineTo(ax,fs*0.38);ctx.closePath();ctx.fill();
  ctx.fillText(label,fs*0.25,1);
  ctx.restore();
  noteOvf("ready-pill",cx-pw*0.54,cy-ph*0.54,cx+pw*0.54,cy+ph*0.54);
  var ty=cy+ph*0.5*sc+15;
  ctx.save();ctx.globalAlpha=0.85*eOutC(k);ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="800 11px "+FONT;ctx.lineJoin="round";ctx.lineWidth=3;ctx.strokeStyle="rgba(8,4,12,0.85)";
  ctx.strokeText("un juego de Bombo_Goat",cx,ty);ctx.fillStyle="#efe9fb";ctx.fillText("un juego de Bombo_Goat",cx,ty);ctx.restore();
  ctx.textAlign="left";ctx.textBaseline="alphabetic";
  try{menuDirty=1;}catch(e){}
};

window.__v255=window.__v254={
  state:function(){return {phase:V.phase,t:+V.t.toFixed(3),pre:+V.pre.toFixed(3),shown:+V.shown.toFixed(3),clap:+V.clap.toFixed(3),maxClap:+V.maxClap.toFixed(3),snapped:!!V.snapSeen,
    jingle:V.jingle,how:V.how,how2:V.how2||"",taps:V.taps,skipped:V.skipped,ovf:V.ovf,ovfL:V.ovfL.slice(),items:V.items,itemsDone:V.itemsDone,fullT:V.fullT,
    art:{bg:iok(IMG.bg),logo:iok(IMG.logo)},snd:{buf:!!SND.buf,err:SND.err,dur:SND.buf?+SND.buf.duration.toFixed(2):0},
    actx:audio.ctx?audio.ctx.state:null,musicMode:audio.musicMode,splash:typeof titleSplash!=="undefined"?titleSplash:null};},
  T:{snap:T_SNAP,end:T_END,out:T_OUT,max:T_MAX},
  geo:function(){var G=geo();return {cx:G.cx,cy:G.cy,lw:G.lw,lh:G.lh,cw:G.cw,barTop:G.barTop,bodyTop:G.bodyTop,bh:G.bh,loadY:G.loadY,lbh:G.lbh};},
  resetOvf:function(){V.ovf=0;V.ovfL=[];V.ovfK={};},
  t0wall:function(){return V.t0wall||0;},
  sting:"assets/mus2/intro_bombo_goat.mp3"
};
})();
