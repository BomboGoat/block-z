/* v25.4 (t213u): studio intro + preloader. Supercell-style title card "Bombo_Goat" with a cinema clapperboard
   ("claqueta") underneath that snaps shut with flash/sparks/punch and a synthesized CLACK, an original synth jingle
   (WebAudio only, no samples), core assets preloaded in the background with "Cargando... XX%", then a smooth
   hand-off to the existing title splash ("Toca para entrar"). The old splash flow (titleSplash, first-gesture audio
   unlock, _splashEat, SW update reloads, save loading) is kept: this file only wraps draw, drawTitleSplash,
   dismissTitleSplash and unlockAudioNonBlocking.
   Audio: if the AudioContext is allowed to run on open, the jingle plays in sync with the animation; if the browser
   blocks it, the first tap unlocks it (in sync if the snap is still to come, else a short clack+chord sting).
   Taps: the first tap during the intro only unlocks audio; a later tap skips once preloading is done. */
(function(){
var V={phase:"intro",t0:0,t:0,lastD:0,pre:0,shown:0,taps:0,lastTap:0,jingle:0,sparks:[],ovf:0,ovfL:[],ovfK:{},
  clap:-0.5,outT0:0,readyT0:0,doneT:0,items:0,itemsDone:0,bg:null,bgK:"",logoC:null,logoK:"",entered:0,how:"",skipped:0,maxClap:0,snapSeen:0};
var T_SNAP=1.70,T_END=3.3,T_OUT=0.6,T_MAX=12,TXT="Bombo_Goat";
window.V254=V;
function nowS(){return (typeof performance!=="undefined"?performance.now():Date.now())/1000;}
function cl(x,a,b){return x<a?a:x>b?b:x;}
function eOutC(k){k=cl(k,0,1);return 1-Math.pow(1-k,3);}
function eInC(k){k=cl(k,0,1);return k*k*k;}
function eOutB(k){k=cl(k,0,1);var c1=1.9,c3=c1+1;return 1+c3*Math.pow(k-1,3)+c1*Math.pow(k-1,2);}
function active(){return V.phase==="intro"||V.phase==="hold";}

/* ---------------- background preload ---------------- */
var PRE_IMG=["assets/ui/menu-bg.webp?v=20","assets/ui/menu-wide.webp?v=25.4","assets/ui/lobby_bg.webp?v=20.3.1","assets/ui/lobby_fg.webp?v=20.3.1",
  "assets/ui/ws1.webp","assets/ui/ws2.webp","assets/ui/ws3.webp","assets/ui/world_chest.webp?v=25.4","assets/env/arena_mini.webp?v=25.4",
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
  var f=a/n;if(V.t>=T_MAX)f=1;return cl(f,0,1);
}

/* ---------------- original synth jingle + clack (WebAudio, no samples) ---------------- */
function bus(c){if(!c.__bz){var g=c.createGain();g.gain.value=0.9;g.connect(c===audio.ctx&&audio.master?audio.master:c.destination);c.__bz=g;}return c.__bz;}
function nbuf(c){if(c.__nb)return c.__nb;var n=(c.sampleRate*0.6)|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),s=0x2545f491;
  for(var i=0;i<n;i++){s=(Math.imul(s,1664525)+1013904223)|0;d[i]=((s>>>0)/4294967296)*2-1;}c.__nb=b;return b;}
function env(c,g,t,att,vol,dur){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);}
function tone(c,dst,type,f,t,dur,vol,f2,att,det){var o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;
  if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur*0.9);env(c,g,t,att||0.004,vol,dur);o.connect(g);g.connect(dst);o.start(t);o.stop(t+dur+0.05);}
function noise(c,dst,t,dur,vol,ft,fq,q,f2,att){var s=c.createBufferSource();s.buffer=nbuf(c);var f=c.createBiquadFilter();f.type=ft;f.frequency.setValueAtTime(fq,t);
  if(f2)f.frequency.exponentialRampToValueAtTime(f2,t+dur);f.Q.value=q||0.8;var g=c.createGain();env(c,g,t,att||0.002,vol,dur);s.connect(f);f.connect(g);g.connect(dst);s.start(t);s.stop(t+dur+0.05);}
function sClack(c,t){var d=bus(c);
  noise(c,d,t,0.075,0.95,"bandpass",2900,0.9);       /* the slap of the sticks */
  noise(c,d,t,0.028,0.55,"highpass",6500,0.7);       /* crisp top */
  tone(c,d,"triangle",230,t,0.10,0.75,92,0.002);      /* wooden body */
  tone(c,d,"square",1450,t,0.014,0.22,0,0.001);       /* click */
  noise(c,d,t+0.012,0.32,0.07,"bandpass",1300,0.6);   /* small room */
}
function sPluck(c,t,f,v){var d=bus(c);tone(c,d,"sine",f,t,0.16,v||0.10,0,0.003);tone(c,d,"triangle",f*2,t,0.07,(v||0.10)*0.35,0,0.002);}
function sRiser(c,t,dur){var d=bus(c);noise(c,d,t,dur,0.2,"bandpass",380,1.4,5200,dur*0.85);tone(c,d,"sawtooth",196,t,dur,0.05,784,dur*0.8);}
function sPad(c,t){var d=bus(c);[146.83,220].forEach(function(f){tone(c,d,"sine",f,t,1.5,0.06,0,0.9);});}
function sChord(c,t){var d=bus(c),lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(5200,t);lp.frequency.exponentialRampToValueAtTime(900,t+1.6);lp.Q.value=0.7;lp.connect(d);
  /* bright D major add9/#11-ish voicing (original) */
  [293.66,440,554.37,659.25,739.99].forEach(function(f,i){tone(c,lp,"sawtooth",f,t,1.7-i*0.08,0.055,0,0.008,-7);tone(c,lp,"sawtooth",f,t,1.7-i*0.08,0.055,0,0.008,7);});
  tone(c,d,"sine",73.42,t,0.95,0.55,58,0.004);          /* sub boom */
  tone(c,d,"sine",146.83,t,0.7,0.18,0,0.004);
}
function sBell(c,t,f,v){var d=bus(c);tone(c,d,"sine",f,t,0.9,v,0,0.002);tone(c,d,"sine",f*2.01,t,0.45,v*0.35,0,0.002);tone(c,d,"sine",f*3.03,t,0.22,v*0.18,0,0.002);}
function sArp(c,t){[880,1174.66,1479.98,1760].forEach(function(f,i){sBell(c,t+0.08+i*0.095,f,0.11);});sBell(c,t+0.62,2349.32,0.06);sBell(c,t+0.62,1479.98,0.05);}
var EVENTS=[];
(function(){var pent=[587.33,659.25,739.99,880,987.77];
  EVENTS.push({T:0.15,m:1,f:function(c,t){sPad(c,t);}});
  for(var i=0;i<TXT.length;i+=2)(function(i){EVENTS.push({T:0.27+i*0.07,m:1,f:function(c,t){sPluck(c,t,pent[(i/2)|0],0.09);}});})(i);
  EVENTS.push({T:0.98,m:1,f:function(c,t){sRiser(c,t,T_SNAP-0.98);}});
  EVENTS.push({T:T_SNAP,m:0,f:function(c,t){sClack(c,t);}});
  EVENTS.push({T:T_SNAP,m:1,f:function(c,t){sChord(c,t);sArp(c,t);}});
})();
function canM(m){return m?!audio.mutedMus:!audio.mutedSfx;}
/* lookahead scheduler driven by the intro clock: each event is queued ~0.12 s before its frame, so a loading stall
   (which pauses the animation) never lets the sound run ahead of the picture */
function schedFrom(c,ti){V.jingle=1;V.how="sync@"+ti.toFixed(2);V.ei=0;while(V.ei<EVENTS.length&&EVENTS[V.ei].T<ti-0.03)V.ei++;audioTick();}
function audioTick(){
  if(V.jingle!==1)return;var c=audio.ctx;if(!c||c.state!=="running")return;
  while(V.ei<EVENTS.length&&EVENTS[V.ei].T<=V.t+0.12){var e=EVENTS[V.ei++];if(e.T<V.t-0.08||!canM(e.m))continue;
    try{e.f(c,c.currentTime+Math.max(0.005,e.T-V.t));}catch(er){}}
}
function sting(c){V.jingle=2;V.how="sting@"+V.t.toFixed(2)+":"+V.phase;var t=c.currentTime+0.02;
  try{if(canM(0))sClack(c,t);if(canM(1)){sChord(c,t);sArp(c,t);}}catch(e){}}
function onRun(){var c=audio.ctx;if(!c||c.state!=="running"||V.jingle)return;
  if(V.phase==="done"&&nowS()-V.doneT>1.5){V.jingle=3;return;}   /* first sound long after entering: let the menu music speak */
  if(active()&&V.t<T_SNAP-0.06)schedFrom(c,V.t);else sting(c);}
function hookAudio(){
  var c=null;try{c=createAudioGraph();}catch(e){}if(!c)return;
  if(!V.hooked){V.hooked=1;try{c.addEventListener("statechange",function(){if(c.state==="running")onRun();});}catch(e){}}
  if(c.state==="running"){onRun();return;}
  try{var p=c.resume();if(p&&p.then)p.then(function(){if(c.state==="running")onRun();},function(){});}catch(e){}
}

/* ---------------- entering the menu ---------------- */
function finish(how){
  if(V.phase==="done")return;
  V.phase="done";V.doneT=nowS();V.how2=how;V.entered=1;
  if(audio.musicMode==="intro"){audio.musicMode=null;
    var go=function(){try{if(!audio.mutedMus&&audio.started&&!audio.musicMode&&(typeof titleSplash==="undefined"||!titleSplash||1))startMusic("menu");}catch(e){}};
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
  return _dismiss();
};
var _unlock=window.unlockAudioNonBlocking;
window.unlockAudioNonBlocking=function(){
  if(V.phase!=="done"&&!audio.musicMode)audio.musicMode="intro";   /* no menu music under the jingle */
  var r=_unlock.apply(this,arguments);
  hookAudio();return r;
};

/* ---------------- drawing ---------------- */
var FONT="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
function dprNow(){try{var m=ctx.getTransform();return m.a||1;}catch(e){return 1;}}
function noteOvf(key,x0,y0,x1,y1){var s=layout&&layout.safe||{l:0,r:0,t:0,b:0};
  var bad=x0<s.l-0.5||x1>SW-s.r+0.5||y0<-0.5||y1>SH+0.5;if(bad&&!V.ovfK[key]){V.ovfK[key]=1;V.ovf++;V.ovfL.push(key+" "+[x0,y0,x1,y1].map(function(v){return Math.round(v);}).join(","));}}
function geo(){
  var s=layout.safe,aw=SW-s.l-s.r,ah=SH;
  if(!V.w100||V.w100k!==FONT){ctx.font="900 100px "+FONT;var tw=0;for(var i=0;i<TXT.length;i++)tw+=ctx.measureText(TXT[i]).width;V.w100=tw+TXT.length*2;V.w100k=FONT;}
  var fs=Math.min(ah*0.185,aw*0.74/(V.w100/100),118);
  var cx=s.l+aw/2,cy=ah*0.255;
  var cw=Math.min(aw*0.27,ah*0.5,300),bb=cw*0.15,bh=cw*0.55;
  var barTop=cy+fs*0.66+ah*0.03;
  var bodyTop=barTop+bb*1.05;
  return {s:s,fs:fs,cx:cx,cy:cy,cw:cw,bb:bb,bh:bh,barTop:barTop,bodyTop:bodyTop,x0:cx-cw/2,loadY:SH-s.b-Math.max(16,ah*0.05)};
}
function backdrop(G){
  var d=dprNow(),k=SW+"x"+SH+"@"+d;if(V.bgK===k&&V.bg)return V.bg;
  var c=document.createElement("canvas");c.width=Math.ceil(SW*d);c.height=Math.ceil(SH*d);var x=c.getContext("2d");x.scale(d,d);
  var g=x.createRadialGradient(G.cx,SH*0.42,10,G.cx,SH*0.42,Math.max(SW,SH)*0.75);
  g.addColorStop(0,"#26304f");g.addColorStop(0.45,"#141a2e");g.addColorStop(1,"#05060b");x.fillStyle=g;x.fillRect(0,0,SW,SH);
  /* soft studio light rays from the top */
  x.save();x.globalCompositeOperation="lighter";
  for(var i=0;i<7;i++){var a=-0.55+i*0.18,len=SH*1.25;x.save();x.translate(G.cx,-SH*0.12);x.rotate(a);
    var rg=x.createLinearGradient(0,0,0,len);rg.addColorStop(0,"rgba(120,150,255,0.10)");rg.addColorStop(1,"rgba(120,150,255,0)");
    x.fillStyle=rg;x.beginPath();x.moveTo(-6,0);x.lineTo(6,0);x.lineTo(SW*0.07,len);x.lineTo(-SW*0.07,len);x.closePath();x.fill();x.restore();}
  x.restore();
  /* faint floor grid glow under the clapper */
  var fg=x.createRadialGradient(G.cx,G.bodyTop+G.bh,4,G.cx,G.bodyTop+G.bh,G.cw*1.6);fg.addColorStop(0,"rgba(255,190,60,0.10)");fg.addColorStop(1,"rgba(255,190,60,0)");
  x.fillStyle=fg;x.fillRect(0,0,SW,SH);
  var vg=x.createRadialGradient(G.cx,SH/2,Math.min(SW,SH)*0.35,G.cx,SH/2,Math.max(SW,SH)*0.8);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,0.55)");
  x.fillStyle=vg;x.fillRect(0,0,SW,SH);
  V.bg=c;V.bgK=k;return c;
}
function letter(x,ch,fs){
  var ex=fs*0.085;
  x.lineJoin="round";x.textAlign="center";x.textBaseline="middle";x.font="900 "+fs+"px "+FONT;
  x.fillStyle="#2a1404";x.strokeStyle="#0d0703";x.lineWidth=fs*0.17;
  x.strokeText(ch,0,ex);x.fillText(ch,0,ex);x.strokeText(ch,0,ex*0.5);
  x.strokeText(ch,0,0);
  var g=x.createLinearGradient(0,-fs*0.42,0,fs*0.38);g.addColorStop(0,"#fff7cf");g.addColorStop(0.42,"#ffd43b");g.addColorStop(0.75,"#ffa41c");g.addColorStop(1,"#f46d0b");
  x.fillStyle=g;x.fillText(ch,0,0);
  x.save();x.beginPath();x.rect(-fs,-fs,fs*2,fs*0.88);x.clip();x.fillStyle="rgba(255,255,255,0.30)";x.fillText(ch,0,-fs*0.02);x.restore();
}
function charLayout(fs){ctx.font="900 "+fs+"px "+FONT;var ws=[],tot=0,sp=fs*0.02;for(var i=0;i<TXT.length;i++){var w=ctx.measureText(TXT[i]).width;ws.push(w);tot+=w+(i?sp:0);}return {ws:ws,tot:tot,sp:sp};}
function logoCache(G){
  var d=dprNow(),k=G.fs.toFixed(2)+"@"+d;if(V.logoK===k&&V.logoC)return V.logoC;
  var L=charLayout(G.fs),pad=G.fs*0.3,W=L.tot+pad*2,H=G.fs*1.5;
  var c=document.createElement("canvas");c.width=Math.ceil(W*d);c.height=Math.ceil(H*d);var x=c.getContext("2d");x.scale(d,d);
  var px=pad;for(var i=0;i<TXT.length;i++){x.save();x.translate(px+L.ws[i]/2,H*0.47);x.rotate((i%2?1:-1)*0.035);letter(x,TXT[i],G.fs);x.restore();px+=L.ws[i]+L.sp;}
  c.lw=W;c.lh=H;c.oy=H*0.47;
  /* white silhouette of the logo, drawn through a moving clip band for the shine (cheap: no per-frame compositing) */
  var m=document.createElement("canvas");m.width=c.width;m.height=c.height;var mx=m.getContext("2d");mx.drawImage(c,0,0);mx.globalCompositeOperation="source-in";mx.fillStyle="#fff";mx.fillRect(0,0,m.width,m.height);c.white=m;
  V.logoC=c;V.logoK=k;return c;
}
function drawLogo(G,t,A,boost){
  var L=charLayout(G.fs),fs=G.fs,cy=G.cy;
  /* warm glow behind */
  var ga=A*(0.18+0.42*boost)*eOutC((t-0.3)/0.8);
  if(ga>0.01){if(!V.glow){var gc=document.createElement("canvas");gc.width=128;gc.height=64;var gx=gc.getContext("2d");gx.translate(64,32);gx.scale(2,1);
      var gr=gx.createRadialGradient(0,0,2,0,0,32);gr.addColorStop(0,"rgba(255,196,64,0.55)");gr.addColorStop(1,"rgba(255,140,30,0)");gx.fillStyle=gr;gx.fillRect(-32,-32,64,64);V.glow=gc;}
    ctx.save();ctx.globalAlpha=Math.min(1,ga);ctx.drawImage(V.glow,G.cx-L.tot*0.66,cy-fs*1.15,L.tot*1.32,fs*2.3);ctx.restore();}
  var settled=t>0.27+TXT.length*0.07+0.32;
  if(settled){
    var c=logoCache(G),pulse=1+0.035*boost;
    ctx.save();ctx.globalAlpha=A;ctx.translate(G.cx,cy);ctx.scale(pulse,pulse);ctx.drawImage(c,-c.lw/2,-c.oy,c.lw,c.lh);
    var sk=(t-T_SNAP-0.12)/0.65;
    if(sk>0&&sk<1){var bx=-c.lw/2-c.lh+sk*(c.lw+c.lh*2),hw=c.lh*0.16,top=-c.oy,bot=c.lh-c.oy,sl=c.lh*0.45;
      ctx.globalCompositeOperation="lighter";
      for(var q=0;q<2;q++){var w2=q?hw*0.45:hw;ctx.save();ctx.beginPath();ctx.moveTo(bx-w2+sl,top);ctx.lineTo(bx+w2+sl,top);ctx.lineTo(bx+w2-sl,bot);ctx.lineTo(bx-w2-sl,bot);ctx.closePath();ctx.clip();
        ctx.globalAlpha=A*(q?0.55:0.28)*Math.sin(Math.PI*sk);ctx.drawImage(c.white,-c.lw/2,-c.oy,c.lw,c.lh);ctx.restore();}
      ctx.globalCompositeOperation="source-over";}
    ctx.restore();
  }else{
    var px=G.cx-L.tot/2;
    for(var i=0;i<TXT.length;i++){var lt=t-0.27-i*0.07,w=L.ws[i];
      if(lt>0){var k=cl(lt/0.3,0,1),s=2.5-1.5*eOutB(k),dy=-(1-eOutC(k))*fs*0.7,a=cl(lt/0.09,0,1)*A;
        ctx.save();ctx.globalAlpha=a;ctx.translate(px+w/2,cy+dy);ctx.rotate((i%2?1:-1)*0.035+(i%2?0.25:-0.25)*(1-eOutC(k)));ctx.scale(s,s);letter(ctx,TXT[i],fs);ctx.restore();}
      px+=w+L.sp;}
  }
  noteOvf("logo",G.cx-L.tot/2-fs*0.09,cy-fs*0.62,G.cx+L.tot/2+fs*0.09,cy+fs*0.62);
}
function stripes(x,w,h,off,dark,light){
  x.fillStyle=light;x.fillRect(0,0,w,h);x.fillStyle=dark;var sw=h*1.15;
  for(var i=-2;i*sw<w+h;i++){if(i%2)continue;var sx=i*sw+off;x.beginPath();x.moveTo(sx,h);x.lineTo(sx+h*0.9,0);x.lineTo(sx+h*0.9+sw,0);x.lineTo(sx+sw,h);x.closePath();x.fill();}
}
function rr(x,X,Y,W,H,R){x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath();}
function clapAngle(t){
  if(t<1.15)return -0.42;
  if(t<1.50)return -0.42-0.12*eOutC((t-1.15)/0.35);
  if(t<T_SNAP)return -0.54*(1-eInC((t-1.50)/(T_SNAP-1.50)));
  if(t<T_SNAP+0.16)return -0.07*Math.sin(Math.PI*(t-T_SNAP)/0.16);
  return 0;
}
function txtFit(s,x,y,maxW,size,col,wt,key){ctx.font=(wt||"900")+" "+size+"px "+FONT;var w=ctx.measureText(s).width;if(w>maxW){size*=maxW/w;ctx.font=(wt||"900")+" "+size+"px "+FONT;w=ctx.measureText(s).width;}
  ctx.fillStyle=col;ctx.fillText(s,x,y);if(key)noteOvf(key,x-w/2,y-size*0.6,x+w/2,y+size*0.6);return size;}
function drawClapper(G,t,A){
  var ek=(t-0.5)/0.5;if(ek<=0)return;
  var e=eOutB(ek),sc=0.55+0.45*e,yo=(1-eOutC(ek))*G.cw*0.35;
  var cw=G.cw,bb=G.bb,bh=G.bh,x0=-cw/2,top=G.barTop;
  ctx.save();ctx.globalAlpha=A*cl(ek*2,0,1);
  ctx.translate(G.cx,G.bodyTop+bh/2+yo);ctx.scale(sc,sc);ctx.translate(0,-(G.bodyTop+bh/2));
  /* shadow */
  ctx.fillStyle="rgba(0,0,0,0.35)";ctx.beginPath();ctx.ellipse(0,G.bodyTop+bh+6,cw*0.52,7,0,0,Math.PI*2);ctx.fill();
  /* slate body */
  var bt=G.bodyTop;
  ctx.fillStyle="#101114";rr(ctx,x0,bt,cw,bh,cw*0.04);ctx.fill();
  ctx.strokeStyle="#e9ecf2";ctx.lineWidth=Math.max(1.5,cw*0.011);rr(ctx,x0+cw*0.035,bt+bh*0.22,cw*0.93,bh*0.72,cw*0.02);ctx.stroke();
  /* fixed lower stick */
  ctx.save();ctx.translate(x0,bt);rr(ctx,0,0,cw,bb*0.95,cw*0.02);ctx.clip();stripes(ctx,cw,bb*0.95,-bb*0.35,"#111","#f4f4f4");ctx.restore();
  ctx.strokeStyle="#0a0a0a";ctx.lineWidth=1.5;rr(ctx,x0,bt,cw,bb*0.95,cw*0.02);ctx.stroke();
  /* slate text */
  ctx.textAlign="center";ctx.textBaseline="middle";
  var lx=x0+cw*0.035,lw=cw*0.93,r1=bt+bh*0.22,rh=bh*0.72;
  ctx.strokeStyle="rgba(233,236,242,0.7)";ctx.lineWidth=Math.max(1,cw*0.006);
  ctx.beginPath();ctx.moveTo(lx,r1+rh*0.40);ctx.lineTo(lx+lw,r1+rh*0.40);ctx.moveTo(lx,r1+rh*0.70);ctx.lineTo(lx+lw,r1+rh*0.70);ctx.moveTo(lx+lw/2,r1+rh*0.40);ctx.lineTo(lx+lw/2,r1+rh*0.70);ctx.stroke();
  var sx=G.cx;/* keys for overflow use screen coords: body is centred on G.cx */
  ctx.save();ctx.translate(0,0);
  txtFit("BLOCK Z",0,r1+rh*0.205,lw*0.9,rh*0.30,"#ffffff","900");
  txtFit("ESCENA 1",-lw/4,r1+rh*0.55,lw*0.44,rh*0.15,"#d9dde8","800");
  txtFit("TOMA 1",lw/4,r1+rh*0.55,lw*0.44,rh*0.15,"#d9dde8","800");
  var ak=t>T_SNAP?cl((t-T_SNAP)/0.28,0,1):0,as=1+0.35*(1-eOutB(ak))*(ak>0?1:0);
  ctx.save();ctx.translate(0,r1+rh*0.85);ctx.scale(ak>0?as:1,ak>0?as:1);
  txtFit("¡ACCIÓN!",0,0,lw*0.9,rh*0.2,ak>0?"#ffd43b":"#8a8f9e","900");ctx.restore();
  ctx.restore();
  /* hinged clapper bar */
  var a=clapAngle(t);V.clap=a;if(t>=T_SNAP)V.snapSeen=1;if(a<V.maxClap)V.maxClap=a;
  ctx.save();ctx.translate(x0,bt);ctx.rotate(a);
  ctx.save();rr(ctx,0,-bb,cw,bb*0.95,cw*0.02);ctx.clip();ctx.translate(0,-bb);stripes(ctx,cw,bb*0.95,bb*0.2,"#111","#f4f4f4");ctx.restore();
  ctx.strokeStyle="#0a0a0a";ctx.lineWidth=1.5;rr(ctx,0,-bb,cw,bb*0.95,cw*0.02);ctx.stroke();
  ctx.restore();
  ctx.fillStyle="#c9ced8";ctx.beginPath();ctx.arc(x0+bb*0.32,bt-bb*0.02,bb*0.2,0,Math.PI*2);ctx.fill();ctx.fillStyle="#555b66";ctx.beginPath();ctx.arc(x0+bb*0.32,bt-bb*0.02,bb*0.08,0,Math.PI*2);ctx.fill();
  ctx.restore();
  noteOvf("clapper",G.cx-cw/2,G.barTop-cw*Math.sin(0.54)-bb,G.cx+cw/2,G.bodyTop+bh+8);
  noteOvf("slate-text",G.cx-cw*0.465,G.bodyTop,G.cx+cw*0.465,G.bodyTop+bh);
}
function spawnSparks(G){var px=G.cx+G.cw*0.45,py=G.bodyTop;V.sparks=[];
  for(var i=0;i<30;i++){var a=-Math.PI*(0.05+0.9*((i*0.618)%1)),sp=G.cw*(1.2+1.8*((i*0.383)%1));
    V.sparks.push({x:px-G.cw*0.5*((i*0.271)%1),y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:0.35+0.4*((i*0.77)%1),age:0,c:i%3?"#ffe08a":"#ffffff"});}}
function drawFx(G,t,dt,A){
  var k=t-T_SNAP;if(k<0||k>1.2)return;
  if(!V.sparked){V.sparked=1;spawnSparks(G);}
  /* shockwave ring */
  if(k<0.45){var rk=k/0.45;ctx.save();ctx.globalAlpha=A*(1-rk)*0.8;ctx.strokeStyle="#fff1b8";ctx.lineWidth=3*(1-rk)+1;ctx.beginPath();ctx.ellipse(G.cx,G.bodyTop,G.cw*(0.25+1.2*eOutC(rk)),G.cw*(0.08+0.4*eOutC(rk)),0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  ctx.save();ctx.globalCompositeOperation="lighter";
  for(var i=0;i<V.sparks.length;i++){var s=V.sparks[i];s.age+=dt;if(s.age>s.l)continue;s.vy+=G.cw*4*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;var f=1-s.age/s.l;
    ctx.globalAlpha=A*f;ctx.strokeStyle=s.c;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-s.vx*0.03,s.y-s.vy*0.03);ctx.stroke();}
  ctx.restore();
  /* comic CLACK! burst */
  if(k<0.55){var ck=k/0.55,cs=Math.min(22,G.cw*0.11)*(0.7+0.5*eOutB(cl(ck*3,0,1)));ctx.save();ctx.globalAlpha=A*(ck<0.7?1:1-(ck-0.7)/0.3);
    ctx.translate(G.cx+G.cw*0.62,G.bodyTop-G.bb*0.9);ctx.rotate(-0.18);ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="900 "+cs+"px "+FONT;ctx.lineJoin="round";
    ctx.strokeStyle="#1a0d02";ctx.lineWidth=cs*0.22;ctx.strokeText("¡CLACK!",0,0);ctx.fillStyle="#fff3c4";ctx.fillText("¡CLACK!",0,0);ctx.restore();
    var cw2=cs*4.2;noteOvf("clack",G.cx+G.cw*0.62-cw2/2,G.bodyTop-G.bb*0.9-cs,G.cx+G.cw*0.62+cw2/2,G.bodyTop-G.bb*0.9+cs);}
}
function drawLoad(G,t,A){
  var a=A*cl((t-0.35)/0.3,0,1);if(a<=0.01)return;
  var bw=Math.min((SW-G.s.l-G.s.r)*0.42,320),bh=6,x=G.cx-bw/2,y=G.loadY;
  ctx.save();ctx.globalAlpha=a;
  ctx.fillStyle="rgba(255,255,255,0.10)";rr(ctx,x,y,bw,bh,3);ctx.fill();
  var w=Math.max(bh,bw*V.shown);var g=ctx.createLinearGradient(x,0,x+bw,0);g.addColorStop(0,"#ffb11f");g.addColorStop(1,"#ffe27a");ctx.fillStyle=g;rr(ctx,x,y,w,bh,3);ctx.fill();
  var pct=Math.round(V.shown*100),s=pct>=100?"¡Listo!":"Cargando... "+pct+"%";
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="800 12px "+FONT;ctx.fillStyle="rgba(222,226,240,0.85)";ctx.fillText(s,G.cx,y-11);
  var tw=ctx.measureText("Cargando... 100%").width;noteOvf("loading",G.cx-Math.max(tw,bw)/2,y-19,G.cx+Math.max(tw,bw)/2,y+bh);
  ctx.restore();
}
function drawIntro(t,dt,A,zoom){
  var G=geo();
  var sk=t-T_SNAP,shx=0,shy=0;if(sk>0&&sk<0.35){var f=Math.pow(1-sk/0.35,2)*Math.min(8,SH*0.018);shx=Math.sin(sk*95)*f;shy=Math.cos(sk*77)*f;}
  var boost=sk>0?Math.max(0,1-sk/0.9):0;
  ctx.save();ctx.globalAlpha=A;var bg=backdrop(G);ctx.drawImage(bg,0,0,SW,SH);ctx.restore();
  var fin=cl(t/0.3,0,1);
  ctx.save();
  if(zoom&&zoom!==1){ctx.translate(G.cx,SH*0.45);ctx.scale(zoom,zoom);ctx.translate(-G.cx,-SH*0.45);}
  ctx.translate(shx,shy);
  drawClapper(G,t,A*fin);
  drawLogo(G,t,A*fin,boost);
  drawFx(G,t,dt,A);
  ctx.restore();
  drawLoad(G,t,A);
  if(sk>0&&sk<0.24){ctx.save();ctx.globalAlpha=A*0.72*(1-sk/0.24);ctx.fillStyle="#fffbe8";ctx.fillRect(0,0,SW,SH);ctx.restore();}
  if(t<0.3){ctx.save();ctx.globalAlpha=1-t/0.3;ctx.fillStyle="#000";ctx.fillRect(0,0,SW,SH);ctx.restore();}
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
  if(!V.t0){
    /* first frame (screen still black): start the preload, warm the menu's first draw and the intro caches
       BEFORE the intro clock and the jingle start, so that one-off cost never shows as a hitch */
    preStart();V.warm1=1;
    try{_draw.apply(this,arguments);}catch(e){}try{var G0=geo();backdrop(G0);logoCache(G0);}catch(e){}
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
  V.t+=dt;audioTick();
  var tgt=preFrac();V.pre=tgt;V.shown=Math.min(tgt,V.shown+dt*1.25);if(tgt>=1&&V.shown>0.985)V.shown=1;
  if(active()){
    if(V.t>=T_END&&V.shown>=1&&V.drawnAt>=T_END-0.001){if(snapNow()){V.phase="out";V.outT0=n;}else{V.phase="out";V.outT0=n;V.noSnap=1;}}
    else if(V.t>=T_END)V.phase="hold";
  }
  try{menuDirty=1;}catch(e){}
  if(active()){
    if(!V.warm2&&V.pre>=1&&V.t>=2.62){V.warm2=1;try{_draw.apply(this,arguments);}catch(e){}}   /* scene is static here: re-warm with every asset loaded */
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

window.__v254={
  state:function(){return {phase:V.phase,t:+V.t.toFixed(3),pre:+V.pre.toFixed(3),shown:+V.shown.toFixed(3),clap:+V.clap.toFixed(3),maxClap:+V.maxClap.toFixed(3),snapped:!!V.snapSeen,
    jingle:V.jingle,how:V.how,how2:V.how2||"",taps:V.taps,skipped:V.skipped,ovf:V.ovf,ovfL:V.ovfL.slice(),items:V.items,itemsDone:V.itemsDone,
    actx:audio.ctx?audio.ctx.state:null,musicMode:audio.musicMode,splash:typeof titleSplash!=="undefined"?titleSplash:null};},
  T:{snap:T_SNAP,end:T_END,out:T_OUT,max:T_MAX},
  geo:function(){var G=geo(),L=charLayout(G.fs);return {cx:G.cx,cy:G.cy,fs:G.fs,logoW:L.tot,cw:G.cw,barTop:G.barTop,bodyTop:G.bodyTop,bh:G.bh,loadY:G.loadY};},
  resetOvf:function(){V.ovf=0;V.ovfL=[];V.ovfK={};},
  t0wall:function(){return V.t0wall||0;},
  /* offline render of the full intro soundtrack (for the release clip): resolves to a 16-bit WAV as base64 */
  renderJingle:function(secs){secs=secs||4;var sr=44100,OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new OC(2,Math.ceil(sr*secs),sr);
    var m=c.createGain();m.gain.value=0.7;var cp=c.createDynamicsCompressor();cp.threshold.value=-18;cp.knee.value=8;cp.ratio.value=10;cp.attack.value=0.003;cp.release.value=0.12;
    m.connect(cp);cp.connect(c.destination);var g=c.createGain();g.gain.value=0.9;g.connect(m);c.__bz=g;
    EVENTS.forEach(function(e){e.f(c,e.T);});
    return c.startRendering().then(function(buf){var n=buf.length,L=buf.getChannelData(0),R=buf.getChannelData(1),dv=new DataView(new ArrayBuffer(44+n*4));
      function ws(o,t){for(var i=0;i<t.length;i++)dv.setUint8(o+i,t.charCodeAt(i));}
      ws(0,"RIFF");dv.setUint32(4,36+n*4,true);ws(8,"WAVE");ws(12,"fmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);ws(36,"data");dv.setUint32(40,n*4,true);
      for(var i=0;i<n;i++){dv.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]))*32767,true);dv.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i]))*32767,true);}
      var u=new Uint8Array(dv.buffer),str="",CH=0x8000;for(var j=0;j<u.length;j+=CH)str+=String.fromCharCode.apply(null,u.subarray(j,j+CH));return btoa(str);});}
};
})();
