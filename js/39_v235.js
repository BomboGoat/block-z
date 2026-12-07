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
      fetch(SFX_FILES[k]+"?v=24.5.1").then(function(r){return r&&r.ok?r.arrayBuffer():null;}).then(function(ab){if(ab){audio.sfxRaw[k]=ab;if(audio.ctx)decodeFetchedSfx();}}).catch(function(){});});}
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

/* ---------- WORLD SELECT (v23.5): chapters ----------
   "CAPÍTULO 1" header over the three playable worlds (same painted v23.1 cards, unlock rules untouched) and a
   locked "CAPÍTULO 2 · PRÓXIMAMENTE" card: greyscale collage of the three paintings behind fog and chains with a
   padlock. It can't be entered: a tap shakes it, plays the UI error blip and shows a toast. The chapter-2 card
   is baked once per size into an offscreen canvas like the world cards (per frame: one bitmap + a few motes). */
var WS235={bake:null,shakeT:-9};
function ws235Bake(cw,ch){
  var k=Math.max(1,Math.min(3,(dpr||1)*(M23&&M23.u||1))),ims=[ws231Img(0),ws231Img(1),ws231Img(2)],nIm=ims.filter(function(m){return m&&m.width;}).length;
  var key=Math.round(cw)+"x"+Math.round(ch)+"|"+k+"|"+nIm;if(WS235.bake&&WS235.bake.key===key)return WS235.bake.c;
  var c=document.createElement("canvas");c.width=Math.ceil(cw*k);c.height=Math.ceil(ch*k);var g=c.getContext("2d");g.scale(k,k);g.imageSmoothingQuality="high";
  var R=18;roundRect(g,0,0,cw,ch,R);g.save();g.clip();
  g.fillStyle="#14121a";g.fillRect(0,0,cw,ch);
  /* three diagonal slices of the chapter-1 paintings */
  for(var i=0;i<3;i++){var im=ims[i];if(!(im&&im.width))continue;g.save();g.beginPath();
    var a=ch*0.18;g.moveTo(-10,ch*i/3-a+ (i?0:-40));g.lineTo(cw+10,ch*i/3+a+(i?0:-40));g.lineTo(cw+10,ch*(i+1)/3+a+(i===2?60:0));g.lineTo(-10,ch*(i+1)/3-a+(i===2?60:0));g.closePath();g.clip();
    var ar=im.width/im.height,cr=cw/(ch*0.6),sw,sh;if(ar>cr){sh=im.height;sw=sh*cr;}else{sw=im.width;sh=sw/cr;}
    g.drawImage(im,im.width/2-sw/2,im.height/2-sh/2,sw,sh,0,ch*i/3-ch*0.14,cw,ch*0.62);g.restore();}
  /* fog + dark fade */
  var fg=g.createLinearGradient(0,0,0,ch);fg.addColorStop(0,"rgba(20,18,28,0.35)");fg.addColorStop(0.5,"rgba(20,18,28,0.25)");fg.addColorStop(1,"rgba(8,6,12,0.96)");g.fillStyle=fg;g.fillRect(0,0,cw,ch);
  var vg=g.createRadialGradient(cw/2,ch*0.38,Math.min(cw,ch)*0.2,cw/2,ch*0.5,Math.max(cw,ch)*0.7);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,0.6)");g.fillStyle=vg;g.fillRect(0,0,cw,ch);
  g.restore();
  /* greyscale + darken (manual, works on every mobile canvas) */
  try{var id=g.getImageData(0,0,c.width,c.height),d=id.data;for(var p=0;p<d.length;p+=4){var l=(d[p]*0.3+d[p+1]*0.59+d[p+2]*0.11)*0.62;d[p]=l*0.97;d[p+1]=l*0.97;d[p+2]=l*1.08;}g.putImageData(id,0,0);}catch(e){}
  /* chains crossing the card */
  g.save();roundRect(g,0,0,cw,ch,R);g.clip();
  function chain(x0,y0,x1,y1){var L=Math.hypot(x1-x0,y1-y0),n=Math.ceil(L/13),ang=Math.atan2(y1-y0,x1-x0);
    for(var j=0;j<=n;j++){var u=j/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u;g.save();g.translate(x,y);g.rotate(ang+(j%2?Math.PI/2:0)*0.0);
      g.lineWidth=3.2;g.strokeStyle="rgba(10,10,14,0.85)";g.beginPath();g.ellipse(0,0,j%2?7.5:7.5,j%2?2.6:4.4,0,0,Math.PI*2);g.stroke();
      g.lineWidth=1.8;g.strokeStyle=j%2?"#8d8f99":"#b9bcc6";g.beginPath();g.ellipse(0,0,7.5,j%2?2.6:4.4,0,0,Math.PI*2);g.stroke();g.restore();}}
  chain(-8,ch*0.14,cw+8,ch*0.58);chain(cw+8,ch*0.14,-8,ch*0.58);
  g.restore();
  /* frame: dark outer line, steel inner line, faint gold hairline */
  g.lineWidth=3;g.strokeStyle="rgba(6,3,10,0.9)";roundRect(g,1.5,1.5,cw-3,ch-3,R);g.stroke();
  g.lineWidth=2;g.strokeStyle="rgba(170,172,186,0.55)";roundRect(g,4,4,cw-8,ch-8,R-3);g.stroke();
  g.lineWidth=1;g.strokeStyle="rgba(255,226,160,0.18)";roundRect(g,6.5,6.5,cw-13,ch-13,R-5);g.stroke();
  WS235.bake={key:key,c:c};return c;}
function ws235Padlock(x,y,s){
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="rgba(8,6,12,0.72)";ctx.beginPath();ctx.arc(0,0,30*s,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="rgba(200,202,214,0.45)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,30*s,0,Math.PI*2);ctx.stroke();
  /* shackle */
  ctx.lineWidth=5*s;ctx.lineCap="round";ctx.strokeStyle="#20202a";ctx.beginPath();ctx.arc(0,-5*s,10*s,Math.PI,0);ctx.lineTo(10*s,2*s);ctx.moveTo(-10*s,-5*s);ctx.lineTo(-10*s,2*s);ctx.stroke();
  ctx.lineWidth=3*s;ctx.strokeStyle="#c9ccd6";ctx.stroke();
  /* body */
  var bg=ctx.createLinearGradient(0,0,0,20*s);bg.addColorStop(0,"#d9dce6");bg.addColorStop(1,"#7d8090");
  ctx.fillStyle="#1a1a22";roundRect(ctx,-15*s,-1*s,30*s,23*s,5*s);ctx.fill();
  ctx.fillStyle=bg;roundRect(ctx,-13.5*s,0,27*s,20.5*s,4*s);ctx.fill();
  ctx.fillStyle="#2a2a34";ctx.beginPath();ctx.arc(0,8*s,3.2*s,0,Math.PI*2);ctx.fill();ctx.fillRect(-1.3*s,8*s,2.6*s,7*s);
  ctx.restore();}
function ws235Header(x,w,y,txt,sub,col,line,fs,lock){
  var tx=x+4;ctx.save();
  if(lock){mText("🔒",tx+7*fs,y,11*fs,"#fff","center","700",0);tx+=17*fs;}
  ctx.font="900 "+Math.round(13*fs)+"px system-ui,sans-serif";var tw=ctx.measureText(txt).width;ctx.restore();
  mText(txt,tx,y,13*fs,col,"left","900",3);
  var lx=tx+tw+10;
  if(sub){mText(sub,x+w-4,y,10*fs,line,"right","800",3);ctx.save();ctx.font="800 "+Math.round(10*fs)+"px system-ui,sans-serif";var sw=ctx.measureText(sub).width;ctx.restore();var ex=x+w-sw-14;
    if(ex>lx+8){var lg=ctx.createLinearGradient(lx,0,ex,0);lg.addColorStop(0,line);lg.addColorStop(1,"rgba(255,255,255,0.05)");ctx.fillStyle=lg;ctx.fillRect(lx,y-0.75,ex-lx,1.5);}}
  else if(x+w-4>lx+8){var lg2=ctx.createLinearGradient(lx,0,x+w-4,0);lg2.addColorStop(0,line);lg2.addColorStop(1,"rgba(255,255,255,0.03)");ctx.fillStyle=lg2;ctx.fillRect(lx,y-0.75,x+w-4-lx,1.5);}
}
function drawLevels(){
  menuBg(0.42);mBack();mTitle("Elige mundo");drawTopBar();
  var s=layout.safe,gap=SW<700?9:14,sep=gap*2.2,hdr=22,top=s.t+50+hdr,bot=SH-s.b-10,c2k=0.86;
  var cw=Math.min(224,(SW-s.l-s.r-24-gap*2-sep)/(3+c2k)),c2w=cw*c2k,ch=Math.min(bot-top,cw*1.8);
  var tot=cw*3+gap*2+sep+c2w,x0=Math.max(s.l+12,(SW-tot)/2),y=top+Math.max(0,(bot-top-ch)/2);
  var t=MENU.t,fs=Math.max(0.78,Math.min(1.15,cw/190));
  if(typeof w2LoadImg==="function"&&!ws231ImgMap(1)&&typeof w2Unlocked==="function"&&w2Unlocked())w2LoadImg();
  if(typeof w3LoadImg==="function"&&!ws231ImgMap(2)&&typeof w3Unlocked==="function"&&w3Unlocked())w3LoadImg();
  /* chapter headers */
  var done=0;for(var i=0;i<3;i++)if(ws231State(i).won)done++;
  var he=enterK(0),hy=y-hdr*0.55;ctx.save();ctx.globalAlpha=he;
  ws235Header(x0,cw*3+gap*2,hy,"CAPÍTULO 1",done+"/3 COMPLETADOS","#ffe08a","rgba(255,214,120,0.75)",fs,0);
  var x2=x0+cw*3+gap*2+sep;
  ws235Header(x2,c2w,hy,"CAPÍTULO 2",null,"#a9a6b4","rgba(190,190,205,0.55)",fs,1);
  /* thin divider between the chapters */
  var dx=x2-sep/2,dg=ctx.createLinearGradient(0,y,0,y+ch);dg.addColorStop(0,"rgba(255,255,255,0)");dg.addColorStop(0.5,"rgba(255,255,255,0.22)");dg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=dg;ctx.fillRect(dx-0.75,y+10,1.5,ch-20);
  ctx.restore();
  for(i=0;i<3;i++)ws231Card(i,x0+i*(cw+gap),y,cw,ch,fs,t);
  /* chapter 2: locked */
  var ent=enterK(3*0.55),e2=1-Math.pow(1-ent,3),sh=t-WS235.shakeT<0.45?Math.sin((t-WS235.shakeT)*60)*6*(1-(t-WS235.shakeT)/0.45):0;
  ctx.save();ctx.globalAlpha=ent;ctx.translate(x2+sh,y+(1-e2)*46);
  ctx.fillStyle="rgba(0,0,0,0.35)";roundRect(ctx,-2,5,c2w+4,ch+3,20);ctx.fill();
  ctx.drawImage(ws235Bake(c2w,ch),0,0,c2w,ch);
  ctx.save();roundRect(ctx,4,4,c2w-8,ch-8,15);ctx.clip();
  for(var m=0;m<9;m++){var u=((m*0.618)+t*0.035)%1,mx=c2w*((m*0.37+0.1)%1)+Math.sin(t*0.7+m)*8,my=ch*(0.15+0.7*u);
    ctx.fillStyle="rgba(210,210,225,"+(0.18*Math.sin(u*Math.PI))+")";ctx.beginPath();ctx.arc(mx,my,9+(m%3)*5,0,Math.PI*2);ctx.fill();}
  ctx.restore();
  ws235Padlock(c2w/2,ch*0.36,fs*(0.95+0.04*Math.sin(t*2)));
  var ty=ch*0.62;
  mText("Capítulo 2",c2w/2,ty,19*fs,"#c9c6d4","center","900",4);
  mText("Nuevos mundos",c2w/2,ty+19*fs,12*fs,"#9d99aa","center","800",3);
  mText("en camino…",c2w/2,ty+34*fs,10*fs,"#8a8698","center","700",3);
  var py=ch-26*fs,lw=Math.min(c2w-18,118*fs),q=0.75+0.25*Math.sin(t*2.4);
  ctx.fillStyle="rgba(255,255,255,0.08)";roundRect(ctx,c2w/2-lw/2,py-12*fs,lw,24*fs,12*fs);ctx.fill();
  ctx.strokeStyle="rgba(255,213,79,"+(0.35*q)+")";ctx.lineWidth=1.2;roundRect(ctx,c2w/2-lw/2,py-12*fs,lw,24*fs,12*fs);ctx.stroke();
  mText("PRÓXIMAMENTE",c2w/2,py+0.5,10.5*fs,"#ffd54f","center","900",3);
  ctx.restore();ctx.globalAlpha=1;
  mHit("l4",x2,y,c2w,ch);
}
(function(){
  var _ma=menuAction;
  menuAction=function(h){
    if(game&&game.state==="levels"&&h&&h.id==="l4"){
      WS235.shakeT=MENU.t;try{if(typeof v232Snd==="function")v232Snd("ui_error");}catch(e){}
      menuToast("🔒 Capítulo 2: próximamente","#ffd54f");return;}
    return _ma.apply(this,arguments);};
})();
window.__ws235={layout:function(){return {hits:MENU.hits.filter(function(h){return /^l\d$/.test(h.id);}).map(function(h){return {id:h.id,x:Math.round(h.x),y:Math.round(h.y),w:Math.round(h.w),h:Math.round(h.h)};}),st:game.state};}};
