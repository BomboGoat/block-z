/* v25.1 Block Z — Eric t209u.
   1) W5 intro: the hero used to fall out of the rainbow portal drawn ABOVE the top edge of the jungle map, against the
      black void. Now a full-screen illustrated cinematic (sky -> clouds -> jungle canopy -> rainbow portal -> hero diving
      -> leaves -> landing in the jungle clearing) covers the whole screen until the hero has landed, so no black void
      is ever visible. The story beats after landing are unchanged.
   2) The "tesoro" round event (the flat yellow/orange box, banner "¡Tesoro en las ruinas!") becomes a crafted golden
      treasure chest with emerald gems, gives a random power-up shown in the right-side MODIFICADOR ACTIVO panel, and
      announces itself once with "¡Ha aparecido un tesoro!" plus a ping and an edge arrow while off-screen. */
(function(){
"use strict";
/* ======================= 1) W5 intro cinematic ======================= */
var V251={sky:null,cloud:null,leaf:null,canopy:null,rays:null};
function cv(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c;}
function v251Sky(){
  if(V251.sky)return V251.sky;
  var W=256,H=256,c=cv(W,H),g=c.getContext("2d");
  var lg=g.createLinearGradient(0,0,0,H);
  lg.addColorStop(0,"#1b5fb8");lg.addColorStop(0.28,"#3f93e0");lg.addColorStop(0.55,"#8fd0f2");lg.addColorStop(0.78,"#d9f1ea");lg.addColorStop(1,"#bfe6a8");
  g.fillStyle=lg;g.fillRect(0,0,W,H);
  V251.sky=c;return c;
}
function v251Cloud(){
  if(V251.cloud)return V251.cloud;
  var W=192,H=96,c=cv(W,H),g=c.getContext("2d");
  var blobs=[[50,60,30],[80,46,36],[112,50,32],[140,62,26],[96,66,34],[66,66,26]];
  for(var i=0;i<blobs.length;i++){var b=blobs[i];var rg=g.createRadialGradient(b[0],b[1]-b[2]*0.3,2,b[0],b[1],b[2]);
    rg.addColorStop(0,"rgba(255,255,255,0.98)");rg.addColorStop(0.7,"rgba(250,253,255,0.85)");rg.addColorStop(1,"rgba(225,240,250,0)");
    g.fillStyle=rg;g.beginPath();g.arc(b[0],b[1],b[2],0,7);g.fill();}
  /* soft underside shade */
  g.globalCompositeOperation="source-atop";var sg=g.createLinearGradient(0,40,0,H);sg.addColorStop(0,"rgba(150,190,225,0)");sg.addColorStop(1,"rgba(120,165,205,0.55)");g.fillStyle=sg;g.fillRect(0,0,W,H);
  V251.cloud=c;return c;
}
/* one big canopy leaf cluster used for the jungle seen from above and for foreground leaves */
function leafShape(g,len,wid,col,col2){
  g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(wid,-len*0.45,0,-len);g.quadraticCurveTo(-wid,-len*0.45,0,0);g.closePath();
  var lg=g.createLinearGradient(0,0,0,-len);lg.addColorStop(0,col2);lg.addColorStop(1,col);g.fillStyle=lg;g.fill();
  g.strokeStyle="rgba(10,40,12,0.55)";g.lineWidth=Math.max(1,len*0.025);g.stroke();
  g.strokeStyle="rgba(220,255,180,0.35)";g.lineWidth=Math.max(0.8,len*0.02);g.beginPath();g.moveTo(0,-len*0.05);g.lineTo(0,-len*0.92);g.stroke();
}
function v251Canopy(){
  if(V251.canopy)return V251.canopy;
  var N=512,c=cv(N,N),g=c.getContext("2d");
  g.fillStyle="#1d4d1c";g.fillRect(0,0,N,N);
  var rnd=(function(s){return function(){s=(s*16807)%2147483647;return s/2147483647;};})(9173);
  var cols=[["#3f8f2c","#1f5a1a"],["#56a834","#276b1e"],["#2f7a26","#174616"],["#6fbf3a","#2f7a22"],["#88cc44","#3d8a26"]];
  for(var i=0;i<190;i++){
    var x=rnd()*N,y=rnd()*N,r=26+rnd()*40,k=cols[(rnd()*cols.length)|0];
    for(var rep=0;rep<2;rep++){var ox=rep&&x<80?-N:rep&&x>N-80?N:0;var oy=rep&&y<80?-N:rep&&y>N-80?N:0;if(rep&&!ox&&!oy)continue;
      g.save();g.translate(x+ox,y+oy);
      var rg=g.createRadialGradient(-r*0.3,-r*0.35,r*0.1,0,0,r);rg.addColorStop(0,k[0]);rg.addColorStop(1,k[1]);
      g.fillStyle=rg;g.beginPath();
      for(var a=0;a<14;a++){var an=a/14*6.283,rr=r*(0.78+0.22*Math.sin(a*2.7+i));var px=Math.cos(an)*rr,py=Math.sin(an)*rr*0.85;if(a)g.lineTo(px,py);else g.moveTo(px,py);}
      g.closePath();g.fill();g.strokeStyle="rgba(8,30,8,0.45)";g.lineWidth=2;g.stroke();
      g.strokeStyle="rgba(230,255,190,0.18)";g.lineWidth=1.5;for(var v=0;v<5;v++){var va=v/5*6.283+i;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(va)*r*0.7,Math.sin(va)*r*0.6);g.stroke();}
      g.restore();}
  }
  V251.canopy=c;return c;
}
function v251Leaf(){
  if(V251.leaf)return V251.leaf;
  var S=3,W=64,H=40,c=cv(W*S,H*S),g=c.getContext("2d");g.scale(S,S);
  g.translate(4,20);g.rotate(-0.0);
  g.save();g.translate(0,0);g.rotate(Math.PI/2);leafShape(g,56,15,"#7ccf3e","#2f7a22");g.restore();
  V251.leaf={c:c,w:W,h:H};return V251.leaf;
}
function ease(u){return u<0?0:u>1?1:u*u*(3-2*u);}
function w5IntroCineOn(){var C=typeof W5B!=="undefined"&&W5B.cine;return !!(C&&C.k==="int"&&WORLD.cur===5&&C.t<4.0);}
/* timeline (C.t): 0-0.8 sky + portal opening | 0.55 hero drops out of the portal | 0.8-2.2 dive through clouds
   2.0-2.9 canopy rushes up | 2.8-4.0 hero falls to the plaza (game) | 3.95-4.45 cross-fade to the jungle clearing */
var IC={clouds:null,fg:null};
function initParts(){
  if(IC.clouds)return;var i;IC.clouds=[];IC.fg=[];
  for(i=0;i<9;i++)IC.clouds.push({x:(i*0.137+0.05)%1,y:0.18+(i*0.29)%0.62,s:0.7+(i%3)*0.35,v:0.02+(i%4)*0.012,front:i%3===0});
  for(i=0;i<12;i++)IC.fg.push({x:(i*0.618)%1,o:(i*0.381)%1,s:0.6+(i%4)*0.3,r:(i*1.7)%6.28,sp:(i%2?1:-1)*(0.8+(i%3)*0.5),side:i%2});
  IC.edge=[];for(i=0;i<9;i++)IC.edge.push({sd:i%2,y:0.02+(i*0.37)%0.9,s:0.8+(i%3)*0.35,r:(i*1.3)%6.28});
}
function drawRainbowPortal(cx,cy,R,open,t,vert){
  var cols=["#ff3b3b","#ff9a2e","#ffe83d","#4ce06a","#33b5ff","#8a5cff"];
  ctx.save();
  ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.55*open;var G=R*1.8;ctx.drawImage(glowSpr("#fff6c8"),cx-G,cy-G,G*2,G*2);
  ctx.globalCompositeOperation="source-over";
  for(var k=0;k<cols.length;k++){var rr=R*(1-k*0.085);ctx.globalAlpha=0.92*open;ctx.strokeStyle=cols[k];ctx.lineWidth=R*0.085;
    ctx.beginPath();if(vert)ctx.ellipse(cx,cy,rr*0.62,rr,0,0,7);else ctx.ellipse(cx,cy,rr,rr*0.6,0,0,7);ctx.stroke();}
  /* swirling inner vortex */
  var ir=R*0.48;ctx.save();ctx.beginPath();if(vert)ctx.ellipse(cx,cy,ir*0.62,ir,0,0,7);else ctx.ellipse(cx,cy,ir,ir*0.6,0,0,7);ctx.clip();
  var vg=ctx.createRadialGradient(cx,cy,1,cx,cy,ir);vg.addColorStop(0,"#ffffff");vg.addColorStop(0.45,"#d8f4ff");vg.addColorStop(1,"#7fb6ff");
  ctx.globalAlpha=open;ctx.fillStyle=vg;ctx.fillRect(cx-ir,cy-ir,ir*2,ir*2);
  ctx.globalAlpha=0.35*open;ctx.strokeStyle="#ffffff";ctx.lineWidth=2;
  for(var s=0;s<4;s++){ctx.beginPath();var a0=t*3+s*1.57;ctx.ellipse(cx,cy,ir*(0.25+s*0.18),ir*(0.18+s*0.12),a0,a0,a0+2.2);ctx.stroke();}
  ctx.restore();
  /* sparkles around the rim */
  ctx.globalCompositeOperation="lighter";
  for(var q=0;q<10;q++){var qa=t*1.3+q*0.628,qx=cx+Math.cos(qa)*R*(vert?0.66:1.04),qy=cy+Math.sin(qa)*R*(vert?1.04:0.64),qs=(2+2*Math.abs(Math.sin(t*5+q)))*open;
    ctx.globalAlpha=0.8*open;ctx.drawImage(glowSpr("#ffffff"),qx-qs*2,qy-qs*2,qs*4,qs*4);}
  ctx.restore();
}
var SKYB=null;
/* sky + sun glow baked once at the real backing-store resolution: a 1:1 blit costs ~1/3 of a scaled full-screen drawImage on weak phones */
function skyBake(){
  var cw=ctx.canvas.width,ch=ctx.canvas.height;
  if(SKYB&&SKYB.width===cw&&SKYB.height===ch&&SKYB._sw===SW&&SKYB._sh===SH)return SKYB;
  var c=cv(cw,ch),g=c.getContext("2d");g.drawImage(v251Sky(),0,0,cw,ch);
  g.save();g.globalCompositeOperation="lighter";g.globalAlpha=0.55;var sg=ch*0.55;g.drawImage(glowSpr("#fff3b0"),cw*0.82-sg,ch*0.12-sg,sg*2,sg*2);g.restore();
  c._sw=SW;c._sh=SH;SKYB=c;return c;
}
function drawIntroCine(C){
  initParts();
  var t=C.t,p=game.player,i,o;
  var fade=1; /* v25.1: no alpha cross-fade (it looked milky); the landing flash covers the cut to the clearing */
  var dive=ease((t-0.55)/2.35);          /* hero travel through the sky */
  var skyScroll=Math.max(0,t-0.5)*0.55;   /* sky/clouds rushing upward while diving */
  var canopyIn=ease((t-1.9)/0.95);       /* jungle canopy coming up from below */
  var U=Math.min(SW,SH*1.9)/420;          /* size unit */
  ctx.save();ctx.globalAlpha=fade;
  /* sky */
  ctx.drawImage(skyBake(),0,0,SW,SH);
  var cloud=v251Cloud();
  function clouds(front){var cf=front?1-canopyIn:1;if(cf<=0)return;for(i=0;i<IC.clouds.length;i++){o=IC.clouds[i];if(!!o.front!==front)continue;
    var cw=SW*0.33*o.s,ch=cw*0.5,cx=((o.x+t*o.v)%1.3-0.15)*SW,cy=(((o.y-skyScroll*(front?1.35:1.0))%1.4)+1.4)%1.4*SH-0.2*SH;
    ctx.globalAlpha=fade*cf*(front?0.95:0.8);ctx.drawImage(cloud,cx-cw/2,cy-ch/2,cw,ch);}ctx.globalAlpha=fade;}
  clouds(false);
  /* canopy from above, rising into view and zooming as we approach */
  if(canopyIn>0){
    var can=v251Canopy(),zs=0.55+1.25*canopyIn,tw=512*zs*(SW/900+0.25),top=SH*(1.15-1.25*canopyIn);
    ctx.save();ctx.beginPath();ctx.rect(0,0,SW,SH);ctx.clip();
    var off=(t*18)%tw, scr=(t*90)%tw;
    for(var yy=top-scr;yy<SH+tw;yy+=tw)for(var xx=-off-tw;xx<SW+tw;xx+=tw){if(xx+tw<=0||xx>=SW||yy+tw<=0||yy>=SH)continue;ctx.drawImage(can,xx,yy,tw+1,tw+1);}
    /* mist at the canopy edge */
    var mg=ctx.createLinearGradient(0,top-SH*0.18,0,top+SH*0.08);mg.addColorStop(0,"rgba(225,245,235,0)");mg.addColorStop(1,"rgba(215,240,220,0.55)");
    ctx.fillStyle=mg;ctx.fillRect(0,top-SH*0.18,SW,SH*0.26);
    ctx.restore();
  }
  /* landing clearing glow on the canopy (where the hero will land) */
  if(t>2.5){var la=ease((t-2.5)/0.6);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.45*la;var lr=SH*0.45;ctx.drawImage(glowSpr("#fff4b8"),SW/2-lr,SH*0.66-lr*0.6,lr*2,lr*1.2);ctx.restore();}
  /* rainbow portal: opens in the sky, then recedes upward as we dive */
  var open=ease(t/0.5),rec=ease((t-1.3)/1.3);
  var pR=SH*0.19*(1-0.45*rec)*(0.3+0.7*open),pY=SH*(0.2-0.42*rec);
  if(pY+pR>0&&open>0)drawRainbowPortal(SW/2,pY,pR,open*(1-ease((t-2.4)/0.5)),t,false);
  /* light column from the portal */
  if(t>0.4&&t<2.6){var ca=(1-ease((t-2.0)/0.6))*ease((t-0.4)/0.3);ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.28*ca;
    var cg=ctx.createLinearGradient(0,Math.max(0,pY),0,SH*0.8);cg.addColorStop(0,"rgba(255,255,230,0.9)");cg.addColorStop(1,"rgba(255,255,230,0)");
    ctx.fillStyle=cg;ctx.beginPath();ctx.moveTo(SW/2-pR*0.5,Math.max(0,pY));ctx.lineTo(SW/2+pR*0.5,Math.max(0,pY));ctx.lineTo(SW/2+pR*1.6,SH*0.85);ctx.lineTo(SW/2-pR*1.6,SH*0.85);ctx.closePath();ctx.fill();ctx.restore();}
  /* hero */
  if(p&&t>0.5&&!C.landed){
    var hy,hs,land=0;
    if(t<2.8){var pYr=SH*(0.2-0.42*ease((t-1.3)/1.3));hy=Math.max(pYr+SH*0.1,SH*0.2)+SH*0.34*dive+Math.sin(t*5)*2;hs=0.7+0.6*dive;}
    else{var u=clamp((t-2.8)/1.2,0,1);land=u*u;var ps=toScreen(p.x,p.y);hy=(SH*0.56)*(1-land)+ps.y*land;hs=1.3+( (layout.scale*1.0)/Math.max(0.01,layout.scale) -1.3)*land;}
    var hx=SW/2;if(t>=2.8){var ps2=toScreen(p.x,p.y);hx=SW/2+(ps2.x-SW/2)*land;}
    /* speed streaks */
    if(t>1.0&&t<3.8){ctx.save();ctx.globalAlpha=0.35*fade;ctx.strokeStyle="#ffffff";ctx.lineWidth=2;
      for(i=0;i<7;i++){var sx=hx+((i*53)%160-80)*U*1.2,sy=((t*900+i*97)%(SH+80))-40;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx,sy+26+i*4);ctx.stroke();}ctx.restore();}
    /* trail glow */
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.35*fade;ctx.drawImage(glowSpr("#ffffff"),hx-40*U*hs,-0+hy-120*U*hs,80*U*hs,130*U*hs);ctx.restore();
    var wx=game.camX+(hx-(layout.gameX+layout.gameDrawW/2))/layout.scale;
    var wy=game.camY+(hy-(layout.gameY+layout.gameDrawH/2))/(CFG.YSCALE*layout.scale);
    var baseH=1;try{baseH=artTargetH(p.look,layout.scale);}catch(e){}
    var want=t<2.8?SH*0.24*hs:SH*0.26*(1-land)+baseH*land;
    ctx.save();
    if(t<3.6){ctx.translate(hx,hy-want*0.5);ctx.rotate(Math.sin(t*4)*0.18*(1-land));ctx.translate(-hx,-(hy-want*0.5));}
    try{tryDrawArt(wx,wy,p.look,1.57,t,{noShadow:1,scale:(p.scale||1)*(want/Math.max(1,baseH)),pose:"hurt"});}catch(e){}
    ctx.restore();
  }
  clouds(true);
  /* foreground leaves: frame the edges, rush upward while diving, never cover the centre */
  var lf=v251Leaf(),rush=t<0.6?0.25:1.4,lbase=SH/412*1.25;
  var lfade=1-ease((t-3.3)/0.6);
  for(i=0;i<IC.edge.length&&lfade>0;i++){o=IC.edge[i];
    var ex=o.sd?SW+10*lbase:-10*lbase, ey=(((o.y-t*0.12*rush)%1)+1)%1*(SH+120)-60;
    var es=lbase*(1.3+o.s*0.6);
    ctx.save();ctx.globalAlpha=fade*lfade;ctx.translate(ex,ey);ctx.rotate((o.sd?1:-1)*(1.2+Math.sin(t*1.5+i)*0.08)+o.r*0.1);ctx.drawImage(lf.c,-lf.w*es/2,-lf.h*es/2,lf.w*es,lf.h*es);ctx.restore();}
  for(i=0;i<IC.fg.length&&lfade>0;i++){o=IC.fg[i];
    var ly=(((o.o-t*0.5*rush)%1)+1)%1, yy=(1-ly)*(SH+120)-60;
    var lx=o.side?SW*(0.8+0.16*o.x):SW*(0.04+0.16*o.x);
    var ls=lbase*(0.7+o.s*0.35);
    ctx.save();ctx.globalAlpha=fade*lfade*0.95;ctx.translate(lx,yy);ctx.rotate(o.r+t*o.sp);ctx.drawImage(lf.c,-lf.w*ls/2,-lf.h*ls/2,lf.w*ls,lf.h*ls);ctx.restore();}
  /* vignette */
  var vg2=ctx.createRadialGradient(SW/2,SH/2,Math.min(SW,SH)*0.35,SW/2,SH/2,Math.max(SW,SH)*0.75);vg2.addColorStop(0,"rgba(0,20,10,0)");vg2.addColorStop(1,"rgba(0,25,12,0.38)");
  ctx.fillStyle=vg2;ctx.fillRect(0,0,SW,SH);
  ctx.restore();
  /* title card + story subtitle on top of the cinematic */
  if(t<2.9){var ta=clamp(t/0.4,0,1)*clamp((2.9-t)/0.4,0,1);
    ctx.save();var tbg=ctx.createLinearGradient(0,SH*0.26,0,SH*0.72);tbg.addColorStop(0,"rgba(4,32,12,0)");tbg.addColorStop(0.25,"rgba(4,32,12,"+(0.34*ta)+")");tbg.addColorStop(0.75,"rgba(4,32,12,"+(0.34*ta)+")");tbg.addColorStop(1,"rgba(4,32,12,0)");ctx.fillStyle=tbg;ctx.fillRect(0,SH*0.26,SW,SH*0.46);ctx.restore();
    w3NameCard("CAPÍTULO 2 · NIVEL 2","LA JUNGLA TROPICAL",ta,SH*0.4,["#ffffff","#ccff90","#64dd17"]);
    ctx.save();ctx.globalAlpha=ta*clamp((t-0.6)/0.5,0,1);ctx.font="italic 600 "+Math.round(Math.min(15,SH*0.04))+"px system-ui";ctx.textAlign="center";ctx.fillStyle="#f1f8e9";ctx.strokeStyle="rgba(0,0,0,0.8)";ctx.lineWidth=4;
    var l1="Las huellas de Yoshi subían por el portal arcoíris… y el portal te escupió en mitad de la selva.";
    var fs=Math.min(15,SH*0.04);while(ctx.measureText(l1).width>SW-40&&fs>9){fs-=0.5;ctx.font="italic 600 "+Math.round(fs)+"px system-ui";}
    ctx.strokeText(l1,SW/2,SH*0.64);ctx.fillText(l1,SW/2,SH*0.64);ctx.restore();}
}
function drawIntroFlash(C){
  var t=C.t;if(!(C.k==="int"&&t>=3.9&&t<4.45))return;
  var a=t<4.0?(t-3.9)/0.1*0.85:0.85*(1-ease((t-4.0)/0.45));
  ctx.save();ctx.globalAlpha=clamp(a,0,1);ctx.fillStyle="#fffbe6";ctx.fillRect(0,0,SW,SH);ctx.restore();
}
if(typeof w5DrawCine==="function"){
  var _wdc=w5DrawCine;
  w5DrawCine=function(){
    var C=W5B.cine;
    if(!w5IntroCineOn()){var rr0=_wdc.apply(this,arguments);if(C&&C.k==="int"&&WORLD.cur===5){drawIntroFlash(C);var t2=C.t;hellLetterbox(clamp(t2/0.5,0,1)*(t2>12?clamp((12.4-t2)/0.4,0,1):1));}return rr0;}
    var t=C.t,end=12.4;
    var a=clamp(t/0.5,0,1)*(t>end-0.4?clamp((end-t)/0.4,0,1):1);
    try{drawIntroCine(C);}catch(e){if(!V251.err){V251.err=1;console.error(e);}}
    drawIntroFlash(C);
    var hb=hellLetterbox(a);
    var canSkip=C.skip&&t>0.4&&t<9.8;
    if(canSkip){ctx.save();ctx.globalAlpha=0.6;ctx.font="12px system-ui";ctx.fillStyle="#fff";ctx.textAlign="right";ctx.fillText("Toca para saltar",SW-layout.safe.r-14,SH-8);ctx.restore();}
  };
}
/* dive whoosh (synth) */
if(typeof w5IntUpdate==="function"){
  var _wiu=w5IntUpdate;
  w5IntUpdate=function(C,dt,p){
    if(C.t+dt>1.0&&!C._v251w){C._v251w=1;try{w5Sfx("w5_whoosh",0.9);}catch(e){}}
    if(C.t+dt>2.3&&!C._v251w2){C._v251w2=1;try{w5Sfx("w5_whoosh",0.7,1.3);}catch(e){}}
    return _wiu.apply(this,arguments);
  };
}

/* ======================= 2) treasure chest ======================= */
var TR={spr:null,open:null,seen:typeof WeakSet!=="undefined"?new WeakSet():null,fx:[],last:null,force:null};
var TR_BANNER="¡Ha aparecido un tesoro!";
var TR_POOL=["hp","heal","dmg","spd","imm"];
if(typeof SUP_DEFS!=="undefined"&&!SUP_DEFS.heal)SUP_DEFS.heal={name:"VIDA COMPLETA",short:"curado",dur:3,col:"#b9f6ca",col2:"#00a152"};
function trBannerFix(){if(typeof EVENT_DEFS!=="undefined"&&EVENT_DEFS.tesoro){EVENT_DEFS.tesoro.banner=TR_BANNER;EVENT_DEFS.tesoro.icon="";}}
trBannerFix();
/* v25.2 (t212u): painted 3D chest sprite, ~0.6x the v25.1 size; the procedural chest below is only a fallback */
var TR3={img:null,ok:0};
(function(){var tries=0;function go(){var im=new Image();im.onload=function(){TR3.img=im;TR3.ok=1;var w=35,h=w*im.height/im.width;TR3.S={c:im,ax:w/2,ay:h-1,w:w,h:h};};im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);};im.src="assets/ui/world_chest.webp?v=26.1";}go();})();
var TR3_W=27; /* world draw width: ~0.6x the v25.1 chest body (44) */
function trChestSpr(){
  if(TR3.ok)return TR3.S;
  if(TR.spr)return TR.spr;
  var S=3,W=80,H=72,c=cv(W*S,H*S),g=c.getContext("2d");g.scale(S,S);
  var x0=12,x1=68,cx=40,top=30,bot=62,lidTop=12;
  function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();}
  /* glow behind */
  /* body: deep emerald lacquer with gold frame */
  var bg=g.createLinearGradient(0,top,0,bot);bg.addColorStop(0,"#1f8f55");bg.addColorStop(0.5,"#136b3f");bg.addColorStop(1,"#0a3f26");
  rr(x0,top,x1-x0,bot-top,4);g.fillStyle=bg;g.fill();
  /* body panels */
  g.strokeStyle="rgba(255,230,140,0.35)";g.lineWidth=1;rr(x0+7,top+4,x1-x0-14,bot-top-8,2);g.stroke();
  /* gold bottom trim and feet */
  var gg=g.createLinearGradient(0,bot-6,0,bot);gg.addColorStop(0,"#ffe89a");gg.addColorStop(0.5,"#e0a92a");gg.addColorStop(1,"#9a6a0c");
  g.fillStyle=gg;g.fillRect(x0,bot-5,x1-x0,5);g.fillStyle="#b8860b";g.fillRect(x0+3,bot,6,3);g.fillRect(x1-9,bot,6,3);
  /* lid: domed, gold */
  var lg=g.createLinearGradient(0,lidTop,0,top+2);lg.addColorStop(0,"#fff3b0");lg.addColorStop(0.35,"#f6c945");lg.addColorStop(0.8,"#d99a1e");lg.addColorStop(1,"#a86f0c");
  g.beginPath();g.moveTo(x0-1,top+2);g.lineTo(x0-1,top-4);g.quadraticCurveTo(x0-1,lidTop,cx,lidTop);g.quadraticCurveTo(x1+1,lidTop,x1+1,top-4);g.lineTo(x1+1,top+2);g.closePath();
  g.fillStyle=lg;g.fill();
  /* lid ribs */
  g.strokeStyle="rgba(120,70,0,0.45)";g.lineWidth=1.2;
  for(var i=-2;i<=2;i++){var rx=cx+i*11;g.beginPath();g.moveTo(rx,top+1);g.quadraticCurveTo(rx*0.92+cx*0.08,lidTop+3,cx+(rx-cx)*0.7,lidTop+1);g.stroke();}
  /* lid highlight */
  g.strokeStyle="rgba(255,255,240,0.8)";g.lineWidth=1.6;g.beginPath();g.moveTo(x0+6,top-7);g.quadraticCurveTo(cx-8,lidTop+2.5,cx+4,lidTop+2.5);g.stroke();
  /* gold band between lid and body */
  var bgd=g.createLinearGradient(0,top,0,top+5);bgd.addColorStop(0,"#fff0a0");bgd.addColorStop(0.5,"#e6b02e");bgd.addColorStop(1,"#9c6a0a");
  g.fillStyle=bgd;g.fillRect(x0-2,top,x1-x0+4,5);
  /* vertical gold straps */
  function strap(x){var s=g.createLinearGradient(x,0,x+6,0);s.addColorStop(0,"#a86f0c");s.addColorStop(0.4,"#ffe58a");s.addColorStop(1,"#b07a10");g.fillStyle=s;g.fillRect(x,top+5,6,bot-top-9);
    g.fillStyle="#fff4c0";g.beginPath();g.arc(x+3,top+9,1.1,0,7);g.fill();g.beginPath();g.arc(x+3,bot-9,1.1,0,7);g.fill();}
  strap(x0+3);strap(x1-9);
  /* lock plate with emerald gem */
  var pg=g.createLinearGradient(0,top+1,0,top+17);pg.addColorStop(0,"#fff0a0");pg.addColorStop(1,"#c08a14");
  rr(cx-7,top+1,14,16,3);g.fillStyle=pg;g.fill();g.strokeStyle="#7a5206";g.lineWidth=1;g.stroke();
  g.save();g.shadowColor="#5dffb0";g.shadowBlur=6;g.beginPath();g.moveTo(cx,top+4);g.lineTo(cx+4,top+8);g.lineTo(cx,top+13.5);g.lineTo(cx-4,top+8);g.closePath();
  var eg=g.createLinearGradient(cx-4,top+4,cx+4,top+13);eg.addColorStop(0,"#b9ffd9");eg.addColorStop(0.5,"#1fd67a");eg.addColorStop(1,"#067a42");g.fillStyle=eg;g.fill();g.restore();
  g.strokeStyle="rgba(255,255,255,0.8)";g.lineWidth=0.8;g.beginPath();g.moveTo(cx-2,top+7);g.lineTo(cx,top+5.5);g.stroke();
  /* small emeralds on the lid corners */
  g.fillStyle="#23d67f";g.beginPath();g.arc(x0+6,top-4,2,0,7);g.fill();g.beginPath();g.arc(x1-6,top-4,2,0,7);g.fill();
  /* outlines */
  g.strokeStyle="rgba(40,20,0,0.9)";g.lineWidth=1.4;g.lineJoin="round";
  g.beginPath();g.moveTo(x0-1,top+2);g.lineTo(x0-1,top-4);g.quadraticCurveTo(x0-1,lidTop,cx,lidTop);g.quadraticCurveTo(x1+1,lidTop,x1+1,top-4);g.lineTo(x1+1,top+2);g.stroke();
  rr(x0,top,x1-x0,bot-top,4);g.stroke();
  TR.spr={c:c,ax:cx,ay:bot+3,w:W,h:H};return TR.spr;
}
function trActive(){if(!game||!game.events)return null;for(var i=0;i<game.events.length;i++){var e=game.events[i];if(e.id==="tesoro"&&e.alive&&!e.picked)return e;}return null;}
function trSfxSpawn(){if(typeof gxTone!=="function")return;gxTone(880,1320,0.16,0.08,"sine");gxTone(1320,1760,0.2,0.07,"triangle",0.1);gxTone(1760,2640,0.4,0.05,"sine",0.22);if(typeof gxNoise==="function")gxNoise(0.3,0.04,5000,0.1);}
function trSfxOpen(){if(typeof gxTone!=="function")return;if(typeof gxNoise==="function")gxNoise(0.12,0.1,1200);gxTone(140,70,0.18,0.14,"sine");
  [523,659,784,1046,1318].forEach(function(f,i){gxTone(f,f*1.01,0.35,0.07,"triangle",0.05+i*0.06);});}
function trApply(p,id){
  if(id==="heal"){
    var before=p.hp;p.hp=p.maxHp;
    var m=typeof supHas==="function"?supHas("heal"):null;if(m){m.t=3;}else if(typeof SUP!=="undefined")SUP.mods.push({id:"heal",t:3,dur:3,in:0});
    if(typeof floatText==="function")floatText(p.x,p.y-26,"VIDA COMPLETA +"+(Math.round(p.maxHp-before)),"#b9f6ca");
    return;
  }
  if(typeof supApply==="function"){supApply(p,id);if(id!=="hp"&&typeof floatText==="function")floatText(p.x,p.y-34,SUP_DEFS[id].name,SUP_DEFS[id].col);}
}
function trPickup(ev){
  var p=game.player;if(!p)return null;
  var id=TR_POOL[(Math.random()*TR_POOL.length)|0];if(TR.force)id=TR.force;
  if(id==="heal"&&p.hp>=p.maxHp-0.5)id="hp";
  trApply(p,id);trSfxOpen();
  TR.fx.push({k:"burst",x:ev.x,y:ev.y,t:0,dur:0.8});
  TR.fx.push({k:"open",x:ev.x,y:ev.y,t:0,dur:0.9,id:id});
  TR.last=id;ev._trGot=id;
  return id;
}
function trTick(dt){
  trBannerFix();
  if(!game||!game.events)return;var i,e;
  for(i=0;i<game.events.length;i++){e=game.events[i];
    if(e.id!=="tesoro")continue;
    if(e.alive&&!e.picked&&TR.seen&&!TR.seen.has(e)){TR.seen.add(e);e._trAge=0;TR.fx.push({k:"ping",x:e.x,y:e.y,t:0,dur:2.2});trSfxSpawn();
      /* banner exactly once per treasure, brief */
      e._trBannerShown=1;
      game.eventBanner=TR_BANNER;game.eventIcon="";game.eventBannerT=2.4;}
    if(e._trAge!=null&&!e.picked)e._trAge+=dt;
    if(e._trWasPicked==null)e._trWasPicked=0;
    if(e.picked&&!e._trWasPicked){e._trWasPicked=1;
      if(game.eventBanner===TR_BANNER){game.eventBannerT=Math.min(game.eventBannerT,0.25);}
      var p=game.player;
      if(p&&e._trNear){trPickup(e);}
    }
  }
  for(i=TR.fx.length-1;i>=0;i--){TR.fx[i].t+=dt;if(TR.fx[i].t>=TR.fx[i].dur)TR.fx.splice(i,1);}
}
/* mark proximity before the original pickup check so a zombie-destroyed chest gives nothing */
if(typeof updateEvents==="function"){
  var _ue=updateEvents;
  updateEvents=function(dt){
    var p=game&&game.player;
    if(game&&game.events&&p)for(var i=0;i<game.events.length;i++){var e=game.events[i];if(e.id==="tesoro"&&!e.picked)e._trNear=dist(p.x,p.y,e.x,e.y)<22+p.r?1:0;}
    var hp0=p?p.hp:0,mx0=p?p.maxHp:0,dg0=p?p._evtDmg:1,dt0=p?p._evtDmgT:0;
    /* v25.1: a finished pickup event (picked up, destroyed or timed out) used to be re-activated on the next
       frame because its delay was already <= 0 -> the banner came back again and again ("todo el rato"). Retire it. */
    if(game&&game.events)for(var q=0;q<game.events.length;q++){var qe=game.events[q];
      if((qe.id==="caja"||qe.id==="tesoro")&&qe._trStarted&&!qe.alive){qe.delay=1e9;qe._trRetired=1;}}
    var r=_ue.apply(this,arguments);
    if(game&&game.events)for(var q2=0;q2<game.events.length;q2++){var qe2=game.events[q2];if((qe2.id==="caja"||qe2.id==="tesoro")&&qe2.alive)qe2._trStarted=1;}
    /* the old treasure reward (+40 hp / potencia 1.35) is replaced by the chest power-up */
    if(p&&game.events)for(var j=0;j<game.events.length;j++){var ev=game.events[j];
      if(ev.id==="tesoro"&&ev.picked&&ev._trNear&&!ev._trUndo){ev._trUndo=1;p.maxHp=mx0;p.hp=Math.min(hp0,mx0);p._evtDmg=dg0;p._evtDmgT=dt0;}}
    try{trTick(dt);}catch(err){if(!TR.err){TR.err=String(err&&err.stack||err);console.error(err);}}
    return r;
  };
}
/* ground: shadow, emerald glow, dashed ring, ping */
function trDrawGround(ev){
  var s=toScreen(ev.x,ev.y),sc=layout.scale,ys=CFG.YSCALE,t=game.time||0;
  ctx.save();
  ctx.fillStyle="rgba(0,0,0,0.22)";fillEllipse(ctx,s.x+1*sc,s.y+1.2*sc,13*sc,5*sc);
  ctx.fillStyle="rgba(0,0,0,0.3)";fillEllipse(ctx,s.x+0.5*sc,s.y+0.8*sc,9*sc,3.2*sc);
  ctx.globalCompositeOperation="lighter";
  var a=0.2+0.08*Math.sin(t*3),gr=ctx.createRadialGradient(s.x,s.y,1,s.x,s.y,22*sc);gr.addColorStop(0,"rgba(255,214,90,"+a+")");gr.addColorStop(1,"rgba(255,214,90,0)");ctx.fillStyle=gr;fillEllipse(ctx,s.x,s.y,22*sc,10*sc);
  for(var i=0;i<TR.fx.length;i++){var f=TR.fx[i];if(f.k!=="ping")continue;var u=f.t/f.dur,fs=toScreen(f.x,f.y);
    for(var r=0;r<2;r++){var uu=u*1.5-r*0.25;if(uu<=0||uu>=1)continue;ctx.globalAlpha=(1-uu)*0.6;ctx.strokeStyle=r?"#b9ffd9":"#ffe082";ctx.lineWidth=(2.2-1.4*uu)*sc;ctx.beginPath();ctx.ellipse(fs.x,fs.y,(9+uu*44)*sc,(9+uu*44)*ys*sc,0,0,7);ctx.stroke();}
    var ba=(u<0.1?u/0.1:1-Math.max(0,(u-0.25)/0.75))*0.28,bh=80*sc;ctx.globalAlpha=1;
    if(ba>0){var vg=ctx.createLinearGradient(0,fs.y-bh,0,fs.y);vg.addColorStop(0,"rgba(255,236,150,0)");vg.addColorStop(1,"rgba(255,226,120,"+ba+")");ctx.fillStyle=vg;ctx.beginPath();ctx.moveTo(fs.x-8*sc,fs.y);ctx.lineTo(fs.x-4*sc,fs.y-bh);ctx.lineTo(fs.x+4*sc,fs.y-bh);ctx.lineTo(fs.x+8*sc,fs.y);ctx.closePath();ctx.fill();}}
  ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";ctx.strokeStyle="rgba(255,224,130,0.55)";ctx.lineWidth=1.2*sc;ctx.setLineDash([4*sc,4*sc]);ctx.lineDashOffset=-t*14*sc;
  ctx.beginPath();ctx.ellipse(s.x,s.y,13*sc,5.6*sc,0,0,7);ctx.stroke();ctx.setLineDash([]);
  ctx.restore();
}
function trSparkle(x,y,r,a){ctx.save();ctx.globalAlpha=a;ctx.fillStyle="#fffbe6";ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.quadraticCurveTo(x,y,x,y+r);ctx.quadraticCurveTo(x,y,x-r,y);ctx.quadraticCurveTo(x,y,x,y-r);ctx.fill();ctx.restore();}
function trDrawSorted(ev){
  var sc=layout.scale,t=game.time||0,s=toScreen(ev.x,ev.y);
  var age=ev._trAge||9,drop=age<0.6?(1-age/0.6):0;drop=drop*drop*80*sc;var bob=Math.sin(t*2.2)*1.0*sc;
  ctx.save();ctx.translate(s.x,s.y-bob-drop);if(age<0.6)ctx.globalAlpha=Math.min(1,age/0.25);
  var sq=age>=0.6&&age<0.8?0.08*Math.sin((age-0.6)/0.2*Math.PI):0;ctx.scale(1+sq*0.6,1-sq);
  var W=TR3_W*sc,H;
  if(TR3.img){H=W*TR3.img.height/TR3.img.width;
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha*=0.22+0.1*Math.sin(t*3);ctx.drawImage(glowSpr("#ffd54f"),-W*0.75,-H*1.05,W*1.5,H*1.2);ctx.restore();
    ctx.drawImage(TR3.img,-W/2,-H+2*sc,W,H);
    var sw=(t*0.5)%2.4;if(sw<1){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.3*Math.sin(sw*Math.PI);ctx.beginPath();ctx.rect(-W/2,-H,W,H);ctx.clip();ctx.transform(1,0,-0.5,1,0,0);
      var x=-W*0.6+sw*W*1.4,sg=ctx.createLinearGradient(x-4*sc,0,x+4*sc,0);sg.addColorStop(0,"rgba(255,255,255,0)");sg.addColorStop(0.5,"rgba(255,250,220,0.9)");sg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=sg;ctx.fillRect(x-5*sc,-H*1.1,10*sc,H*1.3);ctx.restore();}}
  else{var S=trChestSpr(),k=sc*0.47;H=S.h*k;ctx.drawImage(S.c,-S.ax*k,-S.ay*k,S.w*k,S.h*k);}
  ctx.restore();
  for(var i=0;i<2;i++){var ph=(t*0.8+i*0.5)%1,sx=s.x+[-14,15][i]*sc,sy=s.y-bob-drop-[22,30][i]*sc-ph*6*sc;trSparkle(sx,sy,(1.5+2.2*Math.sin(ph*Math.PI))*sc,Math.sin(ph*Math.PI)*0.85);}
  var my=s.y-bob-drop-(H||36*sc)-10*sc+Math.sin(t*4)*2*sc;
  ctx.save();ctx.globalAlpha=0.92;ctx.fillStyle="#ffe082";ctx.strokeStyle="rgba(70,40,0,0.85)";ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(s.x-4*sc,my-6*sc);ctx.lineTo(s.x+4*sc,my-6*sc);ctx.lineTo(s.x,my);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
function trDrawFx(){
  var sc=layout.scale,ys=CFG.YSCALE;
  for(var i=0;i<TR.fx.length;i++){var f=TR.fx[i];if(f.k==="ping")continue;var u=f.t/f.dur,s=toScreen(f.x,f.y);
    ctx.save();ctx.globalCompositeOperation="lighter";
    if(f.k==="burst"){ctx.globalAlpha=(1-u)*0.9;ctx.strokeStyle="#ffe082";ctx.lineWidth=(4-3*u)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,(10+u*64)*sc,(10+u*64)*ys*sc,0,0,7);ctx.stroke();}
    if(f.k==="open"){var S=trChestSpr(),k=sc*0.78;ctx.globalAlpha=(1-u);ctx.drawImage(S.c,s.x-S.ax*k,s.y-S.ay*k-u*10*sc,S.w*k,S.h*k);
      ctx.globalAlpha=(1-u)*0.8;var G=(20+u*50)*sc;ctx.drawImage(glowSpr("#fff3b0"),s.x-G,s.y-30*sc-G,G*2,G*2);
      for(var q=0;q<8;q++){var a=q/8*6.283,d=u*46*sc;trSparkle(s.x+Math.cos(a)*d,s.y-26*sc+Math.sin(a)*d*0.7-u*20*sc,3.5*sc*(1-u),(1-u));}}
    ctx.restore();}
}
/* off-screen arrow (same layout rules as the supply crate arrow) */
function trDrawArrow(){
  var ev=trActive();if(!ev||!game.player||game.state!=="playing")return;
  if(onScreen(ev.x,ev.y,-40))return;
  var p=game.player,s=layout.safe,t=game.time||0;
  var a=Math.atan2((ev.y-p.y)*CFG.YSCALE,ev.x-p.x);
  var cx=SW/2,cy=SH/2,L=s.l+44,Rr=SW-s.r-44,T=s.t+84,Bm=SH-s.b-70;
  var JR=58*((typeof PROF!=="undefined"&&PROF&&PROF.set&&PROF.set.joySize)||1),JO=typeof joyOrigin==="function"?joyOrigin():{x:s.l+90,y:SH-s.b-100};
  var dx=Math.cos(a),dy=Math.sin(a),k=1e9;
  if(dx>0)k=Math.min(k,(Rr-cx)/dx);else if(dx<0)k=Math.min(k,(L-cx)/dx);
  if(dy>0)k=Math.min(k,(Bm-cy)/dy);else if(dy<0)k=Math.min(k,(T-cy)/dy);
  var x=cx+dx*k,y=cy+dy*k,pulse=1+0.06*Math.sin(t*6),BR=24;
  /* if a supply crate is also off-screen on the same side, nudge below it */
  if(typeof supActiveCrate==="function"&&supActiveCrate()){y=clamp(y+BR*2+8,T,Bm);}
  var obs=[],mmHidden=(typeof ARN!=="undefined"&&ARN.in&&typeof arnOn==="function"&&arnOn());
  if(!mmHidden){var mw=layout.isPortrait?84:118,mh=mw*(CFG.MAP_H/CFG.MAP_W);obs.push({x:SW-s.r-mw-18,y:s.t+48,w:mw+12,h:mh+12});}
  if(typeof SUP!=="undefined"&&SUP.mods.length&&typeof supPanelRect==="function"){var PR=supPanelRect(SUP.mods.length);obs.push({x:PR.x,y:PR.y,w:PR.w,h:PR.h});}
  var ext=BR+16;
  for(var oi=0;oi<obs.length;oi++){var O=obs[oi];if(x+ext>O.x&&x-ext<O.x+O.w&&y+ext>O.y&&y-ext<O.y+O.h){if(dx>0.3){x=O.x-ext-2;}else y=O.y+O.h+ext+2;}}
  x=clamp(x,L,Rr);y=clamp(y,T,Bm);
  var jx=x-JO.x,jy=y-JO.y,jd=Math.sqrt(jx*jx+jy*jy),jmin=JR+BR+14;
  if(jd<jmin){if(jd<1){jx=1;jy=-1;jd=1.41;}x=clamp(JO.x+jx/jd*jmin,L,Rr);y=clamp(JO.y+jy/jd*jmin,T,Bm);}
  ctx.save();ctx.translate(x,y);ctx.scale(pulse,pulse);
  ctx.globalAlpha=0.35+0.2*Math.sin(t*6);ctx.strokeStyle="#ffe082";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,BR+5+2*Math.sin(t*6),0,7);ctx.stroke();ctx.globalAlpha=1;
  var bgr=ctx.createRadialGradient(-6,-8,2,0,0,BR);bgr.addColorStop(0,"rgba(40,80,50,0.95)");bgr.addColorStop(1,"rgba(6,18,10,0.95)");
  ctx.fillStyle=bgr;ctx.beginPath();ctx.arc(0,0,BR,0,7);ctx.fill();ctx.strokeStyle="#ffd54f";ctx.lineWidth=2.5;ctx.stroke();
  var S=trChestSpr(),kk=0.56;ctx.drawImage(S.c,-S.ax*kk,-S.ay*kk+3,S.w*kk,S.h*kk);
  ctx.rotate(a);ctx.translate(BR+12,0);
  ctx.fillStyle="#fff176";ctx.strokeStyle="rgba(60,30,0,0.85)";ctx.lineWidth=2;ctx.lineJoin="round";
  ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-6,-11);ctx.lineTo(-2,0);ctx.lineTo(-6,11);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore();
}
/* hooks */
if(typeof drawEventsUnder==="function"){
  var _deu=drawEventsUnder;
  drawEventsUnder=function(){
    /* temporarily mark treasures as picked for the original flat-rectangle drawing, then restore */
    var list=[],i,e;
    if(game&&game.events)for(i=0;i<game.events.length;i++){e=game.events[i];if(e.id==="tesoro"&&e.alive&&!e.picked){list.push(e);e.picked=1;}}
    var r=_deu.apply(this,arguments);
    for(i=0;i<list.length;i++){list[i].picked=0;try{trDrawGround(list[i]);}catch(err){}}
    return r;
  };
}
if(typeof supDrawCrateSorted==="function"){
  var _sdcs=supDrawCrateSorted;
  supDrawCrateSorted=function(ev){if(ev&&ev.id==="tesoro"){try{trDrawSorted(ev);}catch(e){if(!TR.err)TR.err=String(e&&e.stack||e);}return;}return _sdcs.apply(this,arguments);};
  var _ssi2=supSortItems;
  supSortItems=function(list){_ssi2.apply(this,arguments);
    /* convert our "trs" entries into "sup" entries so the existing dispatch draws them (routed above) */
    if(game&&game.events)for(var i=0;i<game.events.length;i++){var e=game.events[i];if(e.id==="tesoro"&&e.alive&&!e.picked)list.push(ysItem(e.y+6,"sup",e));}};
}
if(typeof drawEventsOver==="function"){var _deo=drawEventsOver;drawEventsOver=function(){var r=_deo.apply(this,arguments);try{trDrawFx();}catch(e){}return r;};}
if(typeof hellDrawHUDExtra==="function"){var _hx=hellDrawHUDExtra;hellDrawHUDExtra=function(){var r=_hx.apply(this,arguments);try{if(game&&game.player)trDrawArrow();}catch(e){}return r;};}
if(typeof startGame==="function"){var _sg=startGame;startGame=function(){var r=_sg.apply(this,arguments);trBannerFix();TR.fx=[];return r;};}
window.__v251dbg={draw:function(C){drawIntroCine(C);},sky:v251Sky,cloud:v251Cloud,canopy:v251Canopy,leaf:v251Leaf};
window.__tr={state:function(){var e=trActive();return{banner:EVENT_DEFS.tesoro.banner,eb:game&&game.eventBanner,ebT:game&&+(+game.eventBannerT).toFixed(2),chest:e?{x:Math.round(e.x),y:Math.round(e.y),age:+(e._trAge||0).toFixed(2)}:null,last:TR.last,mods:typeof SUP!=="undefined"?SUP.mods.map(function(m){return m.id;}):[],err:TR.err||null,bn:TR.bn,stk:TR.bnStack,cineErr:V251.err||0};},
  force:function(id){TR.force=id;},
  spawn:function(dx,dy){var p=game.player;var ev={id:"tesoro",alive:0,delay:0.01,dur:25,t:25,col:"#ffe082",banner:TR_BANNER,icon:"",x:p.x+(dx==null?90:dx),y:p.y+(dy||0),picked:0,hp:40};game.events=game.events||[];game.events.push(ev);return ev;}};
})();
