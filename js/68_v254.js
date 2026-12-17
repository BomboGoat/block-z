/* v25.4 (t213u) studio intro + preloader; v25.5 (t214u/t215u) studio sting; reworked in v25.6 (t216u).
   v25.6:
   - Tap gate first ("Toca para empezar"): mobile browsers only let audio play after a gesture, so the intro waits for
     a tap. Behind the gate the art, the menu assets and the sting MP3 (fetched + decodeAudioData) preload. On the tap
     the AudioContext is resumed and, once it runs and the buffer is decoded (spinner if not yet), the sting is
     scheduled with source.start(when) and the intro clock is DRIVEN BY THE AUDIO CLOCK (getOutputTimestamp /
     currentTime), so picture and sound start together and can never drift. No audio at all -> silent intro.
   - Bombo_Goat lettering is hand-built: every glyph is a grid of cubes drawn as vector faces (front, top, side,
     outline) plus a pair of goat horns on the G. No font is used for the logo.
   - No clapperboard (no slate, stripes or clack).
   - Background built in-engine from real Block Z art: the five world maps (ice, hell, island, jungle, sky, strip in
     assets/ui/intro_worlds.webp made from assets/env/*) laid out as a perspective floor, the seven heroes in a line
     and a zombie horde behind them. Dark stage with silhouettes and glowing zombie eyes, then everything lights up
     on the hit at 1.70 s.
   Flow after the intro unchanged: arcade loading bar to 100% -> "Toca para entrar" -> menu + menu music. */
(function(){
var V={phase:"gate",t0:0,t:0,lastD:0,pre:0,shown:0,taps:0,lastTap:0,jingle:0,sparks:[],ovf:0,ovfL:[],ovfK:{},
  outT0:0,readyT0:0,doneT:0,items:0,itemsDone:0,entered:0,how:"",skipped:0,snapSeen:0,fullT:0,edge:[],
  clk:"",perf0:0,lastT:0,lastCT:-1,lastCTp:0,stallP:0,tapP:0,waitP:0,gateP:0,animP:0,audP:0,syncMax:0,syncN:0,embers:[]};
var T_SNAP=1.70,T_END=3.6,T_OUT=0.6,T_MAX=12,VQ="?v=27.0";
window.V256=V;
function nowS(){return (typeof performance!=="undefined"?performance.now():Date.now())/1000;}
function cl(x,a,b){return x<a?a:x>b?b:x;}
function eOutC(k){k=cl(k,0,1);return 1-Math.pow(1-k,3);}
function eInC(k){k=cl(k,0,1);return k*k*k;}
function eOutB(k){k=cl(k,0,1);var c1=1.9,c3=c1+1;return 1+c3*Math.pow(k-1,3)+c1*Math.pow(k-1,2);}
function active(){return V.phase==="intro"||V.phase==="hold";}
function prePhase(){return V.phase==="gate"||V.phase==="wait";}


/* Hand-built voxel letterforms for "Bombo_Goat": every glyph is a grid of cubes drawn as vector faces (no font). */
var BZL=(function(){
var ROWS=10,CAP=9;
var G={
 B:["######.","#######","##...##","##...##","######.","##...##","##...##","#######","######."],
 o:[".####.","######","##..##","##..##","######",".####."],
 m:["#########.","##########","##..##..##","##..##..##","##..##..##","##..##..##"],
 b:["##....","##....","##....","#####.","######","##..##","##..##","######","#####."],
 _:["######","######"],
 Gc:[".######","#######","##.....","##.....","##..###","##..###","##...##","#######",".######"],
 a:[".####.","....##",".#####","##..##","######",".#####"],
 t:[".##..",".##..","#####","#####",".##..",".##..",".####","..###"]
};
/* glyph, top row, per-letter lift (cells), tilt (rad) */
var SEQ=[["B",0,0,-0.05],["o",3,0.25,0.04],["m",3,0,-0.03],["b",0,0.3,0.05],["o",3,0,-0.04],["_",8,0.1,0],["Gc",0,-0.15,-0.05],["o",3,0.3,0.05],["a",3,0,-0.04],["t",1,0.2,0.06]];
var DX=0.48,DY=-0.4,GAP=1.0;
function layout(){var x=0,L=[];SEQ.forEach(function(s){var g=G[s[0]],w=g[0].length;L.push({g:g,x:x,top:s[1],lift:s[2],rot:s[3],w:w,h:g.length,k:s[0]});x+=w+GAP;});return {L:L,W:x-GAP};}
var LY=layout();
/* bounds in cells incl. extrusion, outline and horns */
var B0={x0:-0.9,y0:-4.9,x1:LY.W+DX+0.9,y1:ROWS+0.9};
function aspect(){return (B0.x1-B0.x0)/(B0.y1-B0.y0);}
function cells(g){var c=[];for(var r=0;r<g.length;r++)for(var q=0;q<g[r].length;q++)if(g[r][q]==="#")c.push([q,r]);return c;}
function on(g,q,r){return r>=0&&r<g.length&&q>=0&&q<g[r].length&&g[r][q]==="#";}
function letterPath(l,withExt){var p=new Path2D(),g=l.g;cells(g).forEach(function(c){var x=c[0],y=c[1];
  if(withExt){p.moveTo(x,y);p.lineTo(x+DX,y+DY);p.lineTo(x+1+DX,y+DY);p.lineTo(x+1+DX,y+1+DY);p.lineTo(x+1,y+1);p.lineTo(x,y+1);p.closePath();}
  else p.rect(x-0.015,y-0.015,1.03,1.03);});return p;}
var HP=[[0.3,0.4],[-0.1,-2.7],[-1.5,-4.5],[-3.6,-3.9]],HQ=[[-3.6,-3.9],[-2.0,-3.5],[0.9,-2.8],[2.7,0.4]];
function hT(side,pt){var o=side?2.6:0,s=side?0.8:1;return [o+pt[0]*s,pt[1]*s];}
function bz(P,t){var u=1-t;return [u*u*u*P[0][0]+3*u*u*t*P[1][0]+3*u*t*t*P[2][0]+t*t*t*P[3][0],u*u*u*P[0][1]+3*u*u*t*P[1][1]+3*u*t*t*P[2][1]+t*t*t*P[3][1]];}
function hornPath(side){var p=new Path2D(),a=HP.map(function(q){return hT(side,q);}),b=HQ.map(function(q){return hT(side,q);});
  p.moveTo(a[0][0],a[0][1]);p.bezierCurveTo(a[1][0],a[1][1],a[2][0],a[2][1],a[3][0],a[3][1]);
  p.bezierCurveTo(b[1][0],b[1][1],b[2][0],b[2][1],b[3][0],b[3][1]);p.closePath();return p;}
function draw(x,W,H,opt){opt=opt||{};
  var cs=Math.min(W/(B0.x1-B0.x0),H/(B0.y1-B0.y0)),ox=(W-(B0.x1-B0.x0)*cs)/2-B0.x0*cs,oy=(H-(B0.y1-B0.y0)*cs)/2-B0.y0*cs;
  x.save();x.translate(ox,oy);x.scale(cs,cs);x.lineJoin="round";x.lineCap="round";
  var px=1/cs;
  function each(fn){LY.L.forEach(function(l,i){x.save();var cx=l.x+l.w/2,cy=l.top+l.h/2-l.lift;x.translate(cx,cy);x.rotate(l.rot);x.translate(-l.w/2,-l.h/2);fn(l,i);x.restore();});}
  function horns(fn){var l=LY.L[6];x.save();var cx=l.x+l.w/2,cy=l.top+l.h/2-l.lift;x.translate(cx,cy);x.rotate(l.rot);x.translate(-l.w/2,-l.h/2);fn(l);x.restore();}
  /* 0. soft drop shadow */
  each(function(l){var p=letterPath(l,1);x.save();x.translate(0.25,0.55);x.fillStyle="rgba(0,0,0,0.35)";x.strokeStyle="rgba(0,0,0,0.35)";x.lineWidth=0.7;x.stroke(p);x.fill(p);x.restore();});
  /* 1. outer glow + thick outline under everything */
  var OL=opt.outline||"#2b0a12";
  each(function(l){var p=letterPath(l,1);x.strokeStyle=opt.rim||"rgba(255,226,150,0.55)";x.lineWidth=0.86;x.stroke(p);});
  horns(function(){[0,1].forEach(function(s){x.strokeStyle=opt.rim||"rgba(255,226,150,0.55)";x.lineWidth=0.26;x.stroke(hornPath(s));});});
  horns(function(){[0,1].forEach(function(s){var p=hornPath(s);x.strokeStyle=OL;x.lineWidth=0.42;x.stroke(p);});});
  each(function(l){var p=letterPath(l,1);x.strokeStyle=OL;x.lineWidth=0.62;x.stroke(p);x.fillStyle=OL;x.fill(p);});
  /* 2. horns (behind the G faces) */
  horns(function(){[0,1].forEach(function(s){var p=hornPath(s),g=x.createLinearGradient(0,-3,0,0.5);g.addColorStop(0,"#fff6dc");g.addColorStop(0.45,"#e8c98f");g.addColorStop(1,"#94622f");x.fillStyle=g;x.fill(p);
    x.save();x.clip(p);x.strokeStyle="rgba(95,60,30,0.55)";x.lineWidth=0.1;
    for(var i=1;i<11;i++){var k=i/11,O=hT(s,bz(HP,k)),I=hT(s,bz(HQ,1-k)),mx=(O[0]+I[0])/2,my=(O[1]+I[1])/2;x.beginPath();x.moveTo(O[0],O[1]);x.quadraticCurveTo(mx+0.25,my+0.3,I[0],I[1]);x.stroke();}
    var sh=x.createLinearGradient(-3,-4,3,0);sh.addColorStop(0,"rgba(255,255,255,0)");sh.addColorStop(0.5,"rgba(255,255,255,0.35)");sh.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=sh;x.fill(p);
    x.restore();
    x.strokeStyle=OL;x.lineWidth=0.18;x.stroke(p);});});
  /* 3. extrusion faces (top + right), back to front */
  each(function(l){var g=l.g,cl=cells(g).sort(function(a,b){return a[1]-b[1]||b[0]-a[0];});
    var top=opt.top||"#fff1a6",sd=x.createLinearGradient(0,0,0,l.h);sd.addColorStop(0,opt.side0||"#d96a10");sd.addColorStop(1,opt.side1||"#7a2a06");
    cl.forEach(function(c){var q=c[0],r=c[1];
      if(!on(g,q+1,r)){x.fillStyle=sd;x.beginPath();x.moveTo(q+1,r);x.lineTo(q+1+DX,r+DY);x.lineTo(q+1+DX,r+1+DY);x.lineTo(q+1,r+1);x.closePath();x.fill();}
      if(!on(g,q,r-1)){x.fillStyle=top;x.beginPath();x.moveTo(q,r);x.lineTo(q+DX,r+DY);x.lineTo(q+1+DX,r+DY);x.lineTo(q+1,r);x.closePath();x.fill();}
    });
    /* face edges of the extrusion */
    x.strokeStyle="rgba(60,15,5,0.35)";x.lineWidth=px*1.2;cl.forEach(function(c){var q=c[0],r=c[1];if(!on(g,q,r-1)&&!on(g,q+1,r)){x.beginPath();x.moveTo(q+1,r);x.lineTo(q+1+DX,r+DY);x.stroke();}});
  });
  /* 4. front faces: gold gradient, voxel bevels, seams, gloss */
  each(function(l){var g=l.g,p=letterPath(l,0),fg=x.createLinearGradient(0,0,0,l.h);
    var st=opt.front||[[0,"#fff3a0"],[0.35,"#ffc928"],[0.7,"#ff9512"],[1,"#e2580b"]];
    if(l.k==="_")st=opt.under||[[0,"#b9fbff"],[0.5,"#36d6ff"],[1,"#1677d6"]];
    st.forEach(function(s){fg.addColorStop(s[0],s[1]);});x.fillStyle=fg;x.fill(p);
    x.save();x.clip(p);
    var seam=function(o,col,w){x.strokeStyle=col;x.lineWidth=w;x.beginPath();for(var sq=2;sq<l.w;sq+=2){x.moveTo(sq+o,0);x.lineTo(sq+o,l.h);}for(var sr=(l.h%2?1:2);sr<l.h;sr+=2){x.moveTo(0,sr+o);x.lineTo(l.w,sr+o);}x.stroke();};
    seam(0,"rgba(120,32,0,0.38)",0.07);seam(0.08,"rgba(255,250,220,0.35)",0.06);
    cells(g).forEach(function(c){var q=c[0],r=c[1],b=0.2;
      x.fillStyle="rgba(255,255,255,0.5)";if(!on(g,q,r-1))x.fillRect(q,r,1,b);if(!on(g,q-1,r))x.fillRect(q,r,b,1);
      x.fillStyle="rgba(130,35,0,0.35)";if(!on(g,q,r+1))x.fillRect(q,r+1-b,1,b);if(!on(g,q+1,r))x.fillRect(q+1-b,r,b,1);});
    x.fillStyle="rgba(255,255,255,0.13)";x.fillRect(-1,-1,l.w+2,l.h*0.42+1);
    x.restore();
  });
  x.restore();
  return cs;
}
return {draw:draw,aspect:aspect,B0:B0,LY:LY};
})();


/* ---------------- intro art: real game sprites + the world-map strip ---------------- */
function li(u){var im=new Image();im.onload=function(){im.ok=1;try{if(im.decode)im.decode().then(function(){im.fin=1;},function(){im.fin=1;});else im.fin=1;}catch(e){im.fin=1;}};
  im.onerror=function(){im.bad=1;im.fin=1;};im.src=u;return im;}
function iok(im){return !!(im&&im.ok&&im.naturalWidth>0);}
/* v27.0: no heroes on the entry screen (adding a hero never needs a new intro): the whole horde of every world */
var HEROES=[];
/* zombie horde: [sprite, x (0..1 of the safe width), depth 0 far .. 2 near, flip] — every zombie type of Worlds 1-6 */
var ZOMBIES=[["w5_gorila_f",0.05,0.0,0],["w3_behemot_f",0.15,0.08,0],["w4_grifo_f",0.26,0.02,0],["w2_brute_f",0.36,0.1,0],["w6_coloso_f",0.45,0.04,0],
  ["w3_golem_f",0.55,0.06,1],["w4_gargola_f",0.64,0.0,1],["w5_jabali_f",0.74,0.1,1],["w2_thrower_f",0.84,0.03,1],["w6_lanzador_f",0.94,0.08,1],
  ["z_tank_f",0.04,0.7,0],["w3_hound_f",0.13,0.6,0],["w4_arpia_f",0.23,0.66,0],["w5_rana_f",0.32,0.58,0],["w6_saltador_f",0.41,0.72,0],
  ["z_spitter_f",0.59,0.6,1],["w2_skater_f",0.67,0.7,1],["w3_imp_f",0.76,0.58,1],["w4_duende_f",0.85,0.66,1],["w5_mono_f",0.95,0.72,1],
  ["z_normal_f",0.07,1.55,0],["w2_walker_f",0.19,1.75,0],["w5_explorador_f",0.31,1.6,0],["w6_astronauta_f",0.43,1.85,0],
  ["w6_cristal_f",0.57,1.85,1],["w3_damned_f",0.69,1.6,1],["w4_hincha_f",0.81,1.75,1],["z_fast_f",0.93,1.55,1]];
var IMG={worlds:li("assets/ui/intro_worlds.webp"+VQ),h:{},z:{}};
HEROES.forEach(function(h){IMG.h[h[0]]=li(h[1]);});
ZOMBIES.forEach(function(z){if(!IMG.z[z[0]])IMG.z[z[0]]=li("assets/spr/"+z[0]+".webp");});
function allArt(){var a=[IMG.worlds];for(var k in IMG.h)a.push(IMG.h[k]);for(var q in IMG.z)a.push(IMG.z[q]);return a;}
function artReady(){return allArt().every(function(im){return im.fin;});}
function artOk(){var a=allArt(),n=0;a.forEach(function(im){if(iok(im))n++;});return n+"/"+a.length;}

/* ---------------- background preload (starts behind the tap gate) ---------------- */
var PRE_IMG=["assets/ui/menu-bg.webp?v=20","assets/ui/menu-wide.webp?v=27.0","assets/ui/lobby_bg.webp?v=20.3.1","assets/ui/lobby_fg.webp?v=20.3.1",
  "assets/ui/ws1.webp","assets/ui/ws2.webp","assets/ui/ws3.webp","assets/ui/world_chest.webp?v=27.0","assets/env/arena_mini.webp?v=27.0","assets/spr/classic_f.webp"];
V.keep=[];
function preStart(){if(V.preOn)return;V.preOn=1;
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

/* ---------------- studio sting: fetched + decoded before the intro may start ---------------- */
var SND={raw:null,buf:null,dec:0,err:0,src:null,g:null,when:0};
try{fetch("assets/mus2/intro_bombo_goat.mp3"+VQ).then(function(r){return r&&r.ok?r.arrayBuffer():null;}).then(function(ab){if(!ab){SND.err=1;return;}SND.raw=ab;decode();},function(){SND.err=1;});}catch(e){SND.err=1;}
function decode(){var c=audio.ctx;if(!c||!SND.raw||SND.dec)return;SND.dec=1;var ab=SND.raw;SND.raw=null;
  var ok=function(b){if(SND.buf||!b)return;SND.buf=b;if(V.phase==="wait")tryStart();},bad=function(){SND.err=1;if(V.phase==="wait")tryStart();};
  try{var p=c.decodeAudioData(ab,ok,bad);if(p&&p.then)p.then(ok,bad);}catch(e){bad();}}
function ensureCtx(){var c=null;try{c=createAudioGraph();}catch(e){}if(!c)return null;decode();
  if(!V.hooked){V.hooked=1;try{c.addEventListener("statechange",function(){if(c.state==="running"){if(V.phase==="wait")tryStart();else lateJoin();}});}catch(e){}}
  return c;}
function resumeCtx(){var c=ensureCtx();if(!c)return;if(c.state==="running")return;
  try{var p=c.resume();if(p&&p.then)p.then(function(){if(V.phase==="wait")tryStart();else lateJoin();},function(){});}catch(e){}}
/* audio clock -> context time of the sample reaching the speakers right now: currentTime, smoothed between its
   coarse steps with performance.now(), minus ONE output-latency estimate taken at the start (from getOutputTimestamp
   when the browser has it), so the picture clock never jumps between two different estimates */
function smoothCT(c){var p=nowS();if(c.currentTime!==V.lastCT){V.lastCT=c.currentTime;V.lastCTp=p;}return V.lastCT+Math.min(0.1,p-V.lastCTp);}
function measureLat(c){var l=Math.min(0.25,c.outputLatency||c.baseLatency||0);
  try{if(c.getOutputTimestamp){var ts=c.getOutputTimestamp();if(ts&&ts.contextTime>0&&ts.performanceTime>0){var v=ts.contextTime+(nowS()*1000-ts.performanceTime)/1000,d=c.currentTime-v;if(d>=0&&d<0.3)l=d;}}}catch(e){}
  return l;}
function ctxNow(c){return smoothCT(c)-(V.lat||0);}
/* performance.now() (ms) at which a given context time reaches the speakers */
function perfAtCtx(c,when){return nowS()*1000+(when-ctxNow(c))*1000;}
function clockNow(){
  if(V.clk==="audio"){var c=audio.ctx;if(!c)return V.lastT;var t=ctxNow(c)-SND.when,p=nowS();
    if(t>V.lastT+0.0005){V.stallP=p;}else if(c.state!=="running"||document.hidden){V.stallP=p;}
    else if(V.stallP&&p-V.stallP>0.8){V.clk="perf";V.perf0=p-V.lastT;V.how+="|stall";return V.lastT;}   /* audio clock frozen while visible: carry on silently */
    return Math.max(V.lastT,Math.max(0,t));}
  if(V.clk==="perf")return Math.max(V.lastT,nowS()-V.perf0);
  return 0;}
function playAt(off){var c=audio.ctx;if(!c||!SND.buf)return false;
  try{var s=c.createBufferSource();s.buffer=SND.buf;var g=c.createGain();g.gain.value=0.95;s.connect(g);g.connect(audio.master||c.destination);
    var when=c.currentTime+0.04;s.start(when,Math.max(0,off));SND.src=s;SND.g=g;SND.when=when-off;return when;}catch(e){return false;}}
function begin(){V.phase="intro";V.t=0;V.lastT=0;V.t0=nowS();V.t0wall=Date.now();V.lastD=V.t0;V.stallP=V.t0;V.animP=0;try{menuDirty=1;}catch(e){}}
function startSilent(why){if(V.phase!=="wait")return;V.clk="perf";V.perf0=nowS();V.jingle=0;V.how="silent:"+why;begin();}
/* the one place picture and sound start: same instant, picture clock = audio clock */
function tryStart(){
  if(V.phase!=="wait")return;
  var c=audio.ctx,w=nowS()-V.tapP;
  if(audio.mutedMus){startSilent("muted");return;}
  if(!c){c=ensureCtx();if(!c){startSilent("noctx");return;}}
  if(SND.err||(!SND.buf&&!SND.raw&&!SND.dec&&w>4)){startSilent("nosting");return;}
  if(!SND.buf){decode();if(w>4)startSilent("decode");return;}
  if(c.state!=="running"){if(w>2.5)startSilent("blocked");return;}
  V.lat=measureLat(c);V.lastCT=-1;
  var when=playAt(0);if(when===false){startSilent("play");return;}
  V.clk="audio";V.jingle=1;V.how="sync";V.audP=perfAtCtx(c,when);V.audCall=nowS()*1000;begin();
}
/* audio that only becomes available after a silent start joins in sync if the hit is still ahead */
function lateJoin(){var c=audio.ctx;if(!c||c.state!=="running"||!SND.buf||V.jingle||audio.mutedMus)return;
  if(!active()||V.clk!=="perf"||V.t>T_SNAP-0.15)return;
  V.lat=measureLat(c);V.lastCT=-1;var off=V.t+0.04+V.lat,when=playAt(off);if(when===false)return;V.clk="audio";V.jingle=1;V.how+="|late@"+V.t.toFixed(2);V.stallP=nowS();}
function fadeSting(){if(!SND.g||!audio.ctx)return;try{var t=audio.ctx.currentTime;SND.g.gain.cancelScheduledValues(t);SND.g.gain.setValueAtTime(SND.g.gain.value,t);SND.g.gain.linearRampToValueAtTime(0.0001,t+0.7);SND.src.stop(t+0.75);}catch(e){}}

/* ---------------- gestures ---------------- */
function finish(how){
  if(V.phase==="done")return;
  V.phase="done";V.doneT=nowS();V.how2=how;V.entered=1;
  if(V.jingle===1){if(how!=="tap")fadeSting();else setTimeout(fadeSting,250);}
  if(audio.musicMode==="intro"){audio.musicMode=null;
    var go=function(){try{if(!audio.mutedMus&&audio.started&&!audio.musicMode)startMusic("menu");}catch(e){}};
    if(V.jingle===1)setTimeout(go,550);else go();}
  try{menuDirty=1;}catch(e){}
}
var _dismiss=window.dismissTitleSplash;
window.dismissTitleSplash=function(){
  if(typeof titleSplash==="undefined"||!titleSplash)return 0;
  var n=nowS();
  if(prePhase()){
    resumeCtx();   /* every event of the tap (pointerup, touchend, click) may unlock audio on iOS */
    if(V.phase==="gate"&&V.gateP&&!(layout&&layout.isPortrait)){V.phase="wait";V.tapP=n;V.lastTap=n;V.taps++;tryStart();}
    return 0;
  }
  if(active()||V.phase==="out"){
    if(n-V.lastTap<0.45)return 0;   /* touchend/pointerup/click of one tap */
    V.lastTap=n;
    if(V.phase==="out"||(V.pre>=1&&V.t>0.6)){V.skipped=1;if(V.phase!=="out"){V.fadeSkip=snapNow()?n:0;}finish("skip");return _dismiss();}
    V.taps++;return 0;
  }
  if(V.phase==="ready")finish("tap");
  return _dismiss();
};
var _unlock=window.unlockAudioNonBlocking;
window.unlockAudioNonBlocking=function(){
  if(V.phase!=="done"&&!audio.musicMode)audio.musicMode="intro";   /* no menu music under the sting */
  var r=_unlock.apply(this,arguments);
  if(V.phase!=="done")resumeCtx();
  return r;
};

/* ---------------- drawing helpers ---------------- */
var FONT="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
function dprRaw(){try{var m=ctx.getTransform();return m.a||1;}catch(e){return 1;}}
function dprNow(){return V.d||dprRaw();}
function noteOvf(key,x0,y0,x1,y1){var s=layout&&layout.safe||{l:0,r:0,t:0,b:0};
  var bad=x0<s.l-0.5||x1>SW-s.r+0.5||y0<-0.5||y1>SH+0.5;if(bad&&!V.ovfK[key]){V.ovfK[key]=1;V.ovf++;V.ovfL.push(key+" "+[x0,y0,x1,y1].map(function(v){return Math.round(v);}).join(","));}}
function cv(w,h){var c=document.createElement("canvas");c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
function geo(){
  var s=layout.safe,aw=SW-s.l-s.r,LA=BZL.aspect();
  var lw=Math.min(aw*0.6,SH*0.31*LA,620),lh=lw/LA;
  var cx=s.l+aw/2,cy=lh/2+SH*0.03;
  var lbh=Math.max(18,Math.min(26,SH*0.058)),loadY=SH-s.b-Math.max(lbh*1.3,SH*0.075);
  var hh=SH*0.40,feet=Math.min(SH*0.85,loadY-lbh*0.5-SH*0.035),hy=SH*0.46;
  return {s:s,aw:aw,lw:lw,lh:lh,cx:cx,cy:cy,lbh:lbh,loadY:loadY,hh:hh,feet:feet,hy:hy};
}
function sprite(key,size,stops){V.spr=V.spr||{};if(V.spr[key])return V.spr[key];var c=cv(size,size),x=c.getContext("2d"),g=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  stops.forEach(function(s){g.addColorStop(s[0],s[1]);});x.fillStyle=g;x.fillRect(0,0,size,size);V.spr[key]=c;return c;}
function rr(x,X,Y,W,H,R){x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath();}

/* logo: drawn once per size from the vector letterforms, plus a white silhouette, a dark-stage version and a rim */
function logoCache(G,slot){slot=slot||"m";V.lc=V.lc||{};
  var d=dprNow(),k=G.lw.toFixed(1)+"@"+d,o=V.lc[slot];if(o&&o.k===k)return o.c;
  var c=cv(G.lw*d,G.lh*d),x=c.getContext("2d");BZL.draw(x,c.width,c.height);
  var w=cv(c.width,c.height),wx=w.getContext("2d");wx.drawImage(c,0,0);wx.globalCompositeOperation="source-in";wx.fillStyle="#fff";wx.fillRect(0,0,w.width,w.height);
  var dk=cv(c.width,c.height),dx=dk.getContext("2d");dx.drawImage(c,0,0);dx.globalCompositeOperation="source-atop";dx.fillStyle="rgba(5,4,14,0.9)";dx.fillRect(0,0,dk.width,dk.height);
  var rim=cv(c.width,c.height),rx=rim.getContext("2d");rx.drawImage(w,0,0);rx.globalCompositeOperation="destination-out";rx.drawImage(w,0,Math.max(2,c.height*0.025));
  rx.globalCompositeOperation="source-in";rx.fillStyle="#9fe8ff";rx.fillRect(0,0,rim.width,rim.height);
  dx.globalCompositeOperation="source-over";dx.globalAlpha=0.55;dx.drawImage(rim,0,0);
  c.white=w;c.dark=dk;c.rim=rim;V.lc[slot]={k:k,c:c};V.logoBuilds=(V.logoBuilds||0)+1;return c;
}
/* a game sprite scaled once to its on-screen size, plus a black silhouette with a cool rim light for the dark stage */
function sprC(im,h,key){var d=dprNow(),k=key+"@"+h.toFixed(1)+"@"+d;V.sc=V.sc||{};var o=V.sc[key];if(o&&o.k===k)return o;V.sprBuilds=(V.sprBuilds||0)+1;
  if(!iok(im))return null;var w=h*im.naturalWidth/im.naturalHeight,c=cv(w*d,h*d),x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(im,0,0,c.width,c.height);
  var s=cv(c.width,c.height),sx=s.getContext("2d");sx.drawImage(c,0,0);sx.globalCompositeOperation="source-in";sx.fillStyle="#06050d";sx.fillRect(0,0,s.width,s.height);
  var r=cv(c.width,c.height),rx=r.getContext("2d");rx.drawImage(c,0,0);rx.globalCompositeOperation="source-in";rx.fillStyle="#8fdcff";rx.fillRect(0,0,r.width,r.height);
  rx.globalCompositeOperation="destination-out";rx.drawImage(c,Math.max(1.5,d*1.4),Math.max(1.5,d*1.6));
  sx.globalCompositeOperation="source-over";sx.drawImage(r,0,0);
  o={k:k,c:c,s:s,w:w,h:h};V.sc[key]=o;return o;}
/* the five worlds as a perspective floor (mode-7 style rows from the real map strip), baked once per screen size */
function floorBake(G){var d=dprNow(),k=SW+"x"+SH+"@"+d;if(V.flK===k&&V.flC)return V.flC;
  var c=cv(SW*d,SH*d),x=c.getContext("2d");x.scale(d,d);
  var g=x.createLinearGradient(0,0,0,G.hy);g.addColorStop(0,"#0a0d26");g.addColorStop(0.55,"#2a1a4a");g.addColorStop(0.85,"#7a3a5c");g.addColorStop(1,"#ff9a52");x.fillStyle=g;x.fillRect(0,0,SW,G.hy+2);
  /* stars */
  x.fillStyle="#fff";for(var i=0;i<70;i++){var sx=((i*0.6180339)%1)*SW,sy=((i*0.3819)%1)*G.hy*0.7;x.globalAlpha=0.25+0.5*((i*0.77)%1);x.fillRect(sx,sy,1.2,1.2);}x.globalAlpha=1;
  var im=IMG.worlds;
  if(iok(im)){var Ws=im.naturalWidth,Hs=im.naturalHeight,band=Math.max(1,1.5),zN=1,zF=3.0,span0=Ws/zF*0.98,cxs=Ws*0.5;
    var top=G.hy,H=SH-top;
    for(var y=top;y<SH;y+=band){var f=(y-top+band*0.5)/H,z=1/(1/zF+(1-1/zF)*f),v=cl((zF-z)/(zF-zN),0,1)*(Hs-1),sw=span0*z;
      x.drawImage(im,cl(cxs-sw/2,0,Ws-1),v,Math.min(sw,Ws),1,0,y,SW,band+0.6);}
  }else{x.fillStyle="#2d4a2a";x.fillRect(0,G.hy,SW,SH-G.hy);}
  /* horizon haze, warm rim, vignette */
  var hz=x.createLinearGradient(0,G.hy-SH*0.04,0,G.hy+SH*0.16);hz.addColorStop(0,"rgba(255,170,100,0)");hz.addColorStop(0.25,"rgba(255,160,100,0.85)");hz.addColorStop(1,"rgba(120,60,110,0)");x.fillStyle=hz;x.fillRect(0,G.hy-SH*0.04,SW,SH*0.2);
  var vg=x.createRadialGradient(SW/2,SH*0.55,SH*0.25,SW/2,SH*0.55,SW*0.62);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(5,3,14,0.45)");x.fillStyle=vg;x.fillRect(0,0,SW,SH);
  var bt=x.createLinearGradient(0,SH*0.8,0,SH);bt.addColorStop(0,"rgba(6,4,16,0)");bt.addColorStop(1,"rgba(6,4,16,0.4)");x.fillStyle=bt;x.fillRect(0,SH*0.8,SW,SH*0.2);
  V.flC=c;V.flK=k;V.floorBuilds=(V.floorBuilds||0)+1;return c;}
/* the two static stages, baked once per size and blitted 1:1 (no full-screen resampling per frame) */
function stage(G,lit){var d=dprNow(),k=SW+"x"+SH+"@"+d+(lit?"L":"D");V.stg=V.stg||{};var o=V.stg[lit?1:0];if(o&&o.k===k)return o.c;
  var c=cv(SW*d,SH*d),x=c.getContext("2d"),fb=floorBake(G);x.fillStyle="#040309";x.fillRect(0,0,c.width,c.height);
  if(lit){x.drawImage(fb,0,0);x.scale(d,d);
    x.save();x.globalCompositeOperation="lighter";x.translate(G.cx,G.cy+G.lh*0.1);var R=Math.max(SW,SH)*0.8;
    for(var i=0;i<14;i++){x.rotate(Math.PI*2/14);var g=x.createLinearGradient(0,0,R,0);g.addColorStop(0,"rgba(255,220,140,0.16)");g.addColorStop(1,"rgba(255,220,140,0)");x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.lineTo(R,-R*0.07);x.lineTo(R,R*0.07);x.closePath();x.fill();}
    x.restore();bloomInto(x,G,0.18,G.lw*2);}
  else{x.globalAlpha=0.07;x.drawImage(fb,0,0);x.globalAlpha=1;x.scale(d,d);
    var sp=sprite("spot",128,[[0,"rgba(140,190,255,0.30)"],[0.5,"rgba(110,150,255,0.10)"],[1,"rgba(80,100,255,0)"]]);x.globalCompositeOperation="lighter";
    x.drawImage(sp,G.cx-G.aw*0.42,G.feet-G.hh*1.1,G.aw*0.84,G.hh*1.4);}
  V.stg[lit?1:0]={k:k,c:c};V.stageBuilds=(V.stageBuilds||0)+1;return c;}
function heroPos(G,i,t){var n=HEROES.length,m=(n-1)/2,o=i-m,sc=HEROES[i][2]*(1-Math.abs(o)*0.025),h=G.hh*sc,gap=Math.min(G.aw*0.092,G.hh*0.5);
  return {x:G.cx+o*gap,y:G.feet-Math.abs(o)*SH*0.012,h:h};}
function zPos(G,i,t){var z=ZOMBIES[i],dep=z[2],h=G.hh*(0.42+0.22*dep),y=G.hy+SH*(0.06+0.11*dep);
  var dir=z[1]<0.5?1:-1,walk=Math.min(t,6)*SH*0.004*dir,x=G.s.l+G.aw*z[1]+walk;return {x:x,y:y,h:h,dep:dep};}
/* the horde (left / right groups) and the hero line baked into three layers per stage (lit / silhouette):
   three 1:1 blits per frame instead of 17 transformed sprites; the groups advance as wholes */
function layers(G,lit){var d=dprNow(),k=SW+"x"+SH+"@"+d+(lit?"L":"D");V.lay=V.lay||{};var o=V.lay[lit?1:0];if(o&&o.k===k)return o;
  var ok=true;HEROES.forEach(function(h){if(!iok(IMG.h[h[0]]))ok=false;});
  function bake(items){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;items.forEach(function(it){x0=Math.min(x0,it.x-it.o.w/2-4);x1=Math.max(x1,it.x+it.o.w/2+4);y0=Math.min(y0,it.y-it.o.h-4);y1=Math.max(y1,it.y+it.o.w*0.12+4);});
    if(!items.length)return null;x0=Math.floor(x0*d)/d;y0=Math.floor(y0*d)/d;var c=cv((x1-x0)*d,(y1-y0)*d),x=c.getContext("2d");x.scale(d,d);x.translate(-x0,-y0);
    items.forEach(function(it){var oo=it.o;x.save();x.translate(it.x,it.y);
      if(lit){x.globalAlpha=it.sa;x.fillStyle="#000";x.beginPath();x.ellipse(0,0,oo.w*0.4,oo.w*0.1,0,0,Math.PI*2);x.fill();x.globalAlpha=it.a;}
      else x.globalAlpha=it.da;
      if(it.flip)x.scale(-1,1);if(it.rot)x.rotate(it.rot);x.drawImage(lit?oo.c:oo.s,-oo.w/2,-oo.h*0.99,oo.w,oo.h);x.restore();});
    return {c:c,x:x0,y:y0,w:c.width/d,h:c.height/d};}
  var zl=[],zr=[],he=[],eyes=[];
  ZOMBIES.map(function(z,i){return i;}).sort(function(a,b){return ZOMBIES[a][2]-ZOMBIES[b][2];}).forEach(function(i){var z=ZOMBIES[i],p=zPos(G,i,0),oo=sprC(IMG.z[z[0]],p.h,"z"+i);if(!oo)return;
    var it={x:p.x,y:p.y,o:oo,flip:z[3],rot:((i*0.37)%1-0.5)*0.1,a:0.82+0.18*p.dep,sa:0.35,da:0.9};(z[1]<0.5?zl:zr).push(it);
    var m=(typeof ART!=="undefined"&&ART.meta&&ART.meta[z[0]])||null,ex=(m&&m.ex)||0.49,ey=(m&&m.ey)||0.2;
    eyes.push({g:z[1]<0.5?0:1,x:p.x+(z[3]?-1:1)*(ex-0.5)*oo.w,y:p.y-oo.h*0.99+ey*oo.h,sep:oo.w*0.09,s:oo.h*0.075,i:i});});
  HEROES.forEach(function(h,i){var p=heroPos(G,i,0),oo=sprC(IMG.h[h[0]],p.h,"h"+i);if(!oo)return;he.push({x:p.x,y:p.y,o:oo,a:1,sa:0.5,da:1,ord:Math.abs(i-3)});
    noteOvf("hero"+i,p.x-oo.w/2,p.y-oo.h,p.x+oo.w/2,p.y);});
  he.sort(function(a,b){return b.ord-a.ord;});
  o={k:k,zl:bake(zl),zr:bake(zr),he:bake(he),eyes:eyes,ok:ok};if(ok)V.lay[lit?1:0]=o;V.layBuilds=(V.layBuilds||0)+1;return o;}
function drawScene(G,t,lit,A){
  var L=layers(G,lit),d=dprNow(),rd=function(v){return Math.round(v*d)/d;},walk=Math.min(t,6)*SH*0.004,bobz=Math.abs(Math.sin(t*4.2))*SH*0.003;
  var gx=[rd(walk),rd(-walk)];
  ctx.globalAlpha=A;
  if(L.zl)ctx.drawImage(L.zl.c,rd(L.zl.x+gx[0]),rd(L.zl.y-bobz),L.zl.w,L.zl.h);
  if(L.zr)ctx.drawImage(L.zr.c,rd(L.zr.x+gx[1]),rd(L.zr.y-bobz),L.zr.w,L.zr.h);
  if(!lit){var eg=sprite("eye",32,[[0,"rgba(255,240,200,1)"],[0.2,"rgba(255,60,40,0.95)"],[0.55,"rgba(255,20,20,0.35)"],[1,"rgba(255,0,0,0)"]]);
    ctx.globalCompositeOperation="lighter";
    L.eyes.forEach(function(e){var fl=0.6+0.4*Math.sin(t*9+e.i*2.3),es=e.s*(0.8+0.3*fl),ex=e.x+gx[e.g],ey=e.y-bobz;ctx.globalAlpha=A*cl((t-0.25-e.i*0.05)/0.4,0,1)*fl;
      ctx.drawImage(eg,ex-e.sep-es/2,ey-es/2,es,es);ctx.drawImage(eg,ex+e.sep-es/2,ey-es/2,es,es);});
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=A;}
  if(L.he)ctx.drawImage(L.he.c,rd(L.he.x),rd(L.he.y),L.he.w,L.he.h);
  ctx.globalAlpha=1;
}
function drawLogo(G,t,A,lit){
  var c=logoCache(G),fade=cl((t-0.3)/0.6,0,1);if(fade<=0)return;
  var sk=t-T_SNAP;
  ctx.save();ctx.translate(G.cx,G.cy);
  if(!lit){var s=0.93+0.05*eOutC(t/T_SNAP);ctx.scale(s,s);ctx.globalAlpha=A*fade;ctx.drawImage(c.dark,-G.lw/2,-G.lh/2,G.lw,G.lh);
    var rk=cl((t-0.6)/1.05,0,1);if(rk>0&&rk<1){var bx=-G.lw/2+rk*G.lw,hw=G.lw*0.12;ctx.save();ctx.beginPath();ctx.rect(bx-hw,-G.lh,hw*2,G.lh*2);ctx.clip();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=A*0.85*Math.sin(Math.PI*rk);ctx.drawImage(c.rim,-G.lw/2,-G.lh/2,G.lw,G.lh);ctx.restore();}
  }else{
    var pk=cl(sk/0.45,0,1),s2=sk<0.8?1.12-0.12*eOutB(pk):1;ctx.scale(s2,s2);ctx.globalAlpha=A;ctx.drawImage(c,-G.lw/2,-G.lh/2,G.lw,G.lh);
    if(sk<0.18){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=A*(1-sk/0.18);ctx.drawImage(c.white,-G.lw/2,-G.lh/2,G.lw,G.lh);ctx.globalCompositeOperation="source-over";}
    var shs=[(sk-0.2)/0.6,(sk-1.55)/0.6];
    for(var q=0;q<2;q++){var k2=shs[q];if(k2<=0||k2>=1)continue;var bx2=-G.lw/2-G.lh+k2*(G.lw+G.lh*2),hw2=G.lh*0.22,sl=G.lh*0.5;
      ctx.save();ctx.beginPath();ctx.moveTo(bx2-hw2+sl,-G.lh/2);ctx.lineTo(bx2+hw2+sl,-G.lh/2);ctx.lineTo(bx2+hw2-sl,G.lh/2);ctx.lineTo(bx2-hw2-sl,G.lh/2);ctx.closePath();ctx.clip();
      ctx.globalCompositeOperation="lighter";ctx.globalAlpha=A*0.6*Math.sin(Math.PI*k2);ctx.drawImage(c.white,-G.lw/2,-G.lh/2,G.lw,G.lh);ctx.restore();}
  }
  ctx.restore();
  noteOvf("logo",G.cx-G.lw/2,G.cy-G.lh/2,G.cx+G.lw/2,G.cy+G.lh/2);
}
function spawnSparks(G){V.sparks=[];
  for(var i=0;i<46;i++){var a=Math.PI*2*((i*0.618)%1),sp=G.lh*(2.2+3.4*((i*0.383)%1)),r0=G.lw*0.3*((i*0.271)%1);
    V.sparks.push({x:G.cx+Math.cos(a)*r0,y:G.cy+Math.sin(a)*r0*0.3,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.7,l:0.45+0.5*((i*0.77)%1),age:0,c:i%3===0?"#7ff4ff":(i%3===1?"#ffe08a":"#ffffff")});}}
function drawFx(G,t,dt,A){
  var k=t-T_SNAP;if(k<0)return;
  /* god rays behind everything bright */
  if(k<1.4){if(!V.sparked){V.sparked=1;spawnSparks(G);}
    if(k<0.4){var rk=k/0.4;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=A*(1-rk)*0.8;ctx.strokeStyle="#bff6ff";ctx.lineWidth=6*(1-rk)+1;ctx.beginPath();
      ctx.ellipse(G.cx,G.cy,G.lw*(0.3+0.32*eOutC(rk)),G.lh*(0.5+0.8*eOutC(rk)),0,0,Math.PI*2);ctx.stroke();ctx.restore();}
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.lineCap="round";
    for(var i=0;i<V.sparks.length;i++){var s=V.sparks[i];s.age+=dt;if(s.age>s.l)continue;s.vx*=1-1.6*dt;s.vy=s.vy*(1-1.6*dt)+G.lh*1.2*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;var f=1-s.age/s.l;
      ctx.globalAlpha=A*f;ctx.strokeStyle=s.c;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-s.vx*0.035,s.y-s.vy*0.035);ctx.stroke();}
    ctx.restore();}
  /* embers rising from the battlefield */
  if(V.embers.length<34&&Math.random()<dt*30)V.embers.push({x:G.s.l+Math.random()*G.aw,y:SH*(0.75+Math.random()*0.25),vy:-(18+Math.random()*30),vx:(Math.random()-0.5)*14,age:0,l:1.4+Math.random()*1.4,c:Math.random()<0.6?"#ffb347":"#fff0a0"});
  ctx.save();ctx.globalCompositeOperation="lighter";
  for(var j=V.embers.length-1;j>=0;j--){var e=V.embers[j];e.age+=dt;if(e.age>e.l){V.embers.splice(j,1);continue;}e.x+=e.vx*dt+Math.sin(e.age*3+j)*0.3;e.y+=e.vy*dt;ctx.globalAlpha=A*0.8*Math.sin(Math.PI*e.age/e.l);ctx.fillStyle=e.c;ctx.fillRect(e.x-1,e.y-1,2,2);}
  ctx.restore();
}
function rays(G,t,A){ctx.save();ctx.globalCompositeOperation="lighter";ctx.translate(G.cx,G.cy+G.lh*0.1);ctx.rotate(t*0.12);
  var R=Math.max(SW,SH)*0.8;for(var i=0;i<12;i++){ctx.rotate(Math.PI*2/12);var g=ctx.createLinearGradient(0,0,R,0);g.addColorStop(0,"rgba(255,220,140,"+(0.16*A).toFixed(3)+")");g.addColorStop(1,"rgba(255,220,140,0)");ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(R,-R*0.07);ctx.lineTo(R,R*0.07);ctx.closePath();ctx.fill();}ctx.restore();}
var BLOOM=[[0,"rgba(255,255,255,0.9)"],[0.25,"rgba(255,220,140,0.55)"],[0.6,"rgba(255,120,60,0.18)"],[1,"rgba(255,80,40,0)"]];
function bloomInto(X,G,a,sz){var bl=sprite("bloom",128,BLOOM);X.save();X.globalCompositeOperation="lighter";X.globalAlpha=a;X.drawImage(bl,G.cx-sz/2,G.cy-sz*0.3,sz,sz*0.6);X.restore();}
function para(x,y,w,h,sk){ctx.beginPath();ctx.moveTo(x+sk,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-sk,y+h);ctx.lineTo(x,y+h);ctx.closePath();}
function drawLoad(G,t,dt,A){
  var a=A*cl((t-0.3)/0.3,0,1);if(a<=0.01)return;
  var lit=t>=T_SNAP?1:0.6,bw=Math.min(G.aw*0.46,400),bh=G.lbh,sk=bh*0.5,x=G.cx-bw/2,y=G.loadY-bh/2;
  ctx.save();ctx.globalAlpha=a*lit;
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
    var ex=ins+fw-((V.shown>=1)?sk*0.5:sk*0.25),ey=y+bh/2;
    if(V.shown<1){var fl=sprite("flare",64,[[0,"rgba(255,255,255,1)"],[0.18,"rgba(255,240,170,0.9)"],[0.45,"rgba(90,230,255,0.35)"],[1,"rgba(90,230,255,0)"]]);
      var fs=bh*(2.4+0.3*Math.sin(t*23));ctx.globalCompositeOperation="lighter";ctx.drawImage(fl,ex-fs/2,ey-fs/2,fs,fs);ctx.fillStyle="#fff";ctx.fillRect(ex-1.2,y+1,2.4,bh-2);
      if(V.edge.length<26&&Math.random()<dt*40)V.edge.push({x:ex,y:ey+(Math.random()-0.5)*bh*0.8,vx:-(20+Math.random()*60),vy:(Math.random()-0.5)*40-10,age:0,l:0.35+Math.random()*0.35,c:Math.random()<0.5?"#fff3b0":"#8ff3ff"});}
    ctx.globalCompositeOperation="lighter";
    for(var i=V.edge.length-1;i>=0;i--){var p=V.edge[i];p.age+=dt;if(p.age>p.l){V.edge.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=a*lit*(1-p.age/p.l);ctx.fillStyle=p.c;ctx.fillRect(p.x-1.2,p.y-1.2,2.4,2.4);}
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=a*lit;
  }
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
var Z_PUNCH=1.07;V.off={};
function drawIntro(t,dt,A,zoom){
  V.d=dprRaw();var G=geo(),sk=t-T_SNAP,lit=sk>=0;
  var shx=0,shy=0;if(sk>0&&sk<0.4){var f=Math.pow(1-sk/0.4,2)*Math.min(9,SH*0.02);shx=Math.sin(sk*95)*f;shy=Math.cos(sk*77)*f;}
  ctx.save();
  if(zoom&&zoom!==1){ctx.fillStyle="#040309";ctx.fillRect(0,0,SW,SH);ctx.translate(G.cx,SH*0.45);ctx.scale(zoom,zoom);ctx.translate(-G.cx,-SH*0.45);}
  if(shx||shy){ctx.fillStyle="#040309";ctx.fillRect(0,0,SW,SH);}
  ctx.translate(shx,shy);
  if(!lit){
    /* dark stage: a faint ghost of the world floor, silhouettes with a cool rim, zombie eyes, two pre-ignition flickers */
    var fl=0;[[1.18,0.06],[1.43,0.05]].forEach(function(q){var d=t-q[0];if(d>0&&d<q[1])fl=Math.max(fl,0.28*(1-d/q[1]));});
    var push=1+0.035*eOutC(t/T_SNAP);
    if(A<1){ctx.fillStyle="#040309";ctx.fillRect(0,0,SW,SH);}
    ctx.globalAlpha=A;ctx.drawImage(stage(G,0),0,0,SW,SH);
    var gl=fl+0.05*cl((t-1.2)/0.5,0,1);if(gl>0.004){ctx.globalAlpha=A*gl;ctx.drawImage(floorBake(G),0,0,SW,SH);}ctx.globalAlpha=1;
    if(!V.off.scene)drawScene(G,t,false,A*cl((t-0.1)/0.5,0,1));
    if(!V.off.logo)drawLogo(G,t,A,false);
  }else{
    /* BOOM: the Block Z world lights up all at once, punch-in then a slow drift */
    var zk=eOutC(sk/0.7),z=sk<0.7?Z_PUNCH-(Z_PUNCH-1)*zk:1,bk=Math.max(0,1-sk/1.0);
    if(A<1){ctx.fillStyle="#040309";ctx.fillRect(0,0,SW,SH);}
    ctx.globalAlpha=A;ctx.drawImage(stage(G,1),0,0,SW,SH);ctx.globalAlpha=1;
    if(bk>0&&!V.off.rays)rays(G,t,A*0.9*bk);
    ctx.save();ctx.translate(G.cx,SH*0.55);ctx.scale(z,z);ctx.translate(-G.cx,-SH*0.55);
    if(!V.off.scene)drawScene(G,t,true,A);
    ctx.restore();
    if(bk>0&&!V.off.bloom)bloomInto(ctx,G,A*0.6*bk,G.lw*(1.1+0.9*eOutC(sk/0.5)));
    if(!V.off.logo)drawLogo(G,t,A,true);
    if(!V.off.fx)drawFx(G,t,dt,A);
  }
  ctx.restore();
  if(!V.off.load)drawLoad(G,t,dt,A);
  if(sk>=0&&sk<0.3){ctx.save();ctx.globalAlpha=A*(sk<0.04?1:Math.pow(1-(sk-0.04)/0.26,2));ctx.fillStyle="#ffffff";ctx.fillRect(0,0,SW,SH);ctx.restore();}
  ctx.textAlign="left";ctx.textBaseline="alphabetic";
}
/* tap gate: dark screen, small pulsing Bombo_Goat mark, "Toca para empezar" (spinner while the sting finishes decoding) */
function drawGate(n){
  V.d=dprRaw();var s=layout.safe,aw=SW-s.l-s.r,cx=s.l+aw/2,k=cl((n-V.gateP)/0.5,0,1);
  ctx.save();ctx.fillStyle="#040309";ctx.fillRect(0,0,SW,SH);
  var gl=sprite("gglow",128,[[0,"rgba(255,170,60,0.22)"],[0.5,"rgba(255,120,40,0.07)"],[1,"rgba(255,90,30,0)"]]),pul=0.5+0.5*Math.sin(n*3.2);
  var lw=Math.min(aw*0.3,SH*0.62,270),lh=lw/BZL.aspect(),cy=SH*0.42;
  ctx.globalCompositeOperation="lighter";ctx.globalAlpha=k*(0.6+0.4*pul);ctx.drawImage(gl,cx-lw*0.9,cy-lw*0.45,lw*1.8,lw*0.9);ctx.globalCompositeOperation="source-over";
  var G={lw:lw,lh:lh},c=logoCache(G,"g"),sc=(0.92+0.08*eOutC(k))*(1+0.025*pul);
  ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);ctx.globalAlpha=k*(0.82+0.18*pul);ctx.drawImage(c,-lw/2,-lh/2,lw,lh);ctx.restore();
  var fs=Math.max(14,Math.min(19,SH*0.045)),ty=cy+lh*0.5+fs*2.2,label="Toca para empezar";
  ctx.font="800 "+fs+"px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";
  if(V.phase==="wait"){var r=fs*0.55;ctx.globalAlpha=k;ctx.strokeStyle="rgba(255,255,255,0.18)";ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,ty,r,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle="#ffd45a";ctx.lineCap="round";ctx.beginPath();ctx.arc(cx,ty,r,n*7,n*7+Math.PI*1.2);ctx.stroke();V.spinShown=1;}
  else{ctx.globalAlpha=k*(0.55+0.45*pul);ctx.fillStyle="#f4efff";ctx.fillText(label,cx,ty);
    var tw=ctx.measureText(label).width;ctx.globalAlpha=k*0.35;ctx.fillStyle="#ffd45a";ctx.fillRect(cx-tw*0.18,ty+fs*0.85,tw*0.36,2);}
  ctx.restore();ctx.textAlign="left";ctx.textBaseline="alphabetic";
  noteOvf("gate-logo",cx-lw*0.52,cy-lh*0.52,cx+lw*0.52,cy+lh*0.52);
}

/* the hand-off fades a snapshot of the last intro frame over the menu */
function snapNow(){try{var cv0=ctx.canvas;if(!V.snapC)V.snapC=document.createElement("canvas");var c=V.snapC;if(c.width!==cv0.width||c.height!==cv0.height){c.width=cv0.width;c.height=cv0.height;}
  var x=c.getContext("2d");x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.drawImage(cv0,0,0);return true;}catch(e){V.snapC=null;return false;}}
function drawSnap(a,z){if(!V.snapC||a<=0.003)return;ctx.save();ctx.globalAlpha=a;var cx=SW/2,cy=SH*0.45;ctx.translate(cx,cy);ctx.scale(z,z);ctx.translate(-cx,-cy);ctx.drawImage(V.snapC,0,0,SW,SH);ctx.restore();}
function warm(){try{V.d=dprRaw();var G=geo();logoCache(G);floorBake(G);stage(G,0);stage(G,1);HEROES.forEach(function(h,i){sprC(IMG.h[h[0]],heroPos(G,i,0).h,"h"+i);});ZOMBIES.forEach(function(z,i){sprC(IMG.z[z[0]],zPos(G,i,0).h,"z"+i);});layers(G,0);layers(G,1);}catch(e){}}
/* ---------------- frame wrapper ---------------- */
var _draw=window.draw;
window.draw=function(){
  var n=nowS();
  if(!V.gateP&&(!game||!layout||layout.isPortrait||typeof SW==="undefined"||!SW))return _draw.apply(this,arguments);   /* boot-time resize draws: wait for the title state */
  if(V.phase!=="done"&&(typeof titleSplash==="undefined"||!titleSplash)){finish("external");}
  if(V.phase==="done"||!game||(layout&&layout.isPortrait)||!layout){
    var r0=_draw.apply(this,arguments);
    if(V.fadeSkip){var fk=(n-V.fadeSkip)/0.35;if(fk<1&&V.t0){drawSnap(1-eOutC(fk),1+0.06*fk);try{menuDirty=1;}catch(e){}}else{V.fadeSkip=0;V.snapC=null;}}
    if(active())V.t=clockNow(),V.lastT=V.t;
    return r0;
  }
  if(prePhase()){
    if(!V.gateP){V.gateP=n;preStart();ensureCtx();try{_draw.apply(this,arguments);}catch(e){}V.warm1=1;}
    if(V.phase==="wait")tryStart();
    if(prePhase()){
      if(!V.warmed&&artReady()){V.warmed=1;warm();}
      drawGate(n);try{menuDirty=1;}catch(e){}return;}
    if(!V.warmed){V.warmed=1;warm();}
  }
  var dt=Math.min(0.05,Math.max(0,n-V.lastD));V.lastD=n;
  if(active()){var t1=clockNow();if(V.clk==="perf"&&V.jingle===0)lateJoin();V.t=t1;V.lastT=t1;}
  else V.t+=dt;
  /* sync instrumentation: the wall time this frame shows vs the sting time reaching the speakers */
  if(active()&&V.jingle===1&&V.t>0&&V.t<T_SNAP+0.5&&audio.ctx){var e=Math.abs(ctxNow(audio.ctx)-SND.when-V.t)*1000;if(e>V.syncMax)V.syncMax=e;V.syncN++;}
  if(active()&&!V.animP&&V.t>0){V.animP=n*1000-V.t*1000;}   /* perf time of animation t=0 */
  var tgt=preFrac();V.pre=tgt;V.shown=Math.min(tgt,V.shown+dt*(V.t<T_SNAP?0.3:0.5));if(tgt>=1&&V.shown>0.985)V.shown=1;
  if(active()){
    if(V.t>=T_END&&V.shown>=1&&V.drawnAt>=T_END-0.001){if(snapNow()){V.phase="out";V.outT0=n;}else{V.phase="out";V.outT0=n;V.noSnap=1;}}
    else if(V.t>=T_END)V.phase="hold";
  }
  try{menuDirty=1;}catch(e){}
  if(active()){
    if(!V.warm2&&V.pre>=1&&V.t>=3.25){V.warm2=1;try{_draw.apply(this,arguments);}catch(e){}}
    drawIntro(V.t,dt,1,1);V.drawnAt=V.t;if(V.t>=T_SNAP)V.snapSeen=1;return;}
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
  if(prePhase())return;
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

window.__v256=window.__v255=window.__v254={
  state:function(){return {phase:V.phase,t:+V.t.toFixed(3),pre:+V.pre.toFixed(3),shown:+V.shown.toFixed(3),snapped:!!V.snapSeen,
    jingle:V.jingle,how:V.how,how2:V.how2||"",clk:V.clk,taps:V.taps,skipped:V.skipped,ovf:V.ovf,ovfL:V.ovfL.slice(),items:V.items,itemsDone:V.itemsDone,fullT:V.fullT,
    art:artOk(),artReady:artReady(),snd:{buf:!!SND.buf,err:SND.err,dur:SND.buf?+SND.buf.duration.toFixed(2):0},spin:!!V.spinShown,
    sync:{lat:+((V.lat||0)*1000).toFixed(1),tapP:+(V.tapP*1000).toFixed(1),audP:+V.audP.toFixed(1),animP:+V.animP.toFixed(1),startDiff:V.audP&&V.animP?+(V.animP-V.audP).toFixed(1):null,driftMax:+V.syncMax.toFixed(2),n:V.syncN,gateToStart:V.t0&&V.tapP?+((V.t0-V.tapP)*1000).toFixed(1):null},
    builds:{logo:V.logoBuilds||0,floor:V.floorBuilds||0,stage:V.stageBuilds||0,spr:V.sprBuilds||0,layers:V.layBuilds||0},
    actx:audio.ctx?audio.ctx.state:null,musicMode:audio.musicMode,splash:typeof titleSplash!=="undefined"?titleSplash:null};},
  T:{snap:T_SNAP,end:T_END,out:T_OUT,max:T_MAX},
  geo:function(){var G=geo();return {cx:G.cx,cy:G.cy,lw:G.lw,lh:G.lh,loadY:G.loadY,lbh:G.lbh,hh:G.hh,feet:G.feet,hy:G.hy};},
  resetOvf:function(){V.ovf=0;V.ovfL=[];V.ovfK={};},
  t0wall:function(){return V.t0wall||0;},
  logo:BZL,
  sting:"assets/mus2/intro_bombo_goat.mp3"
};
})();
