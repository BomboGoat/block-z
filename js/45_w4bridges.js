/* v24.1 Block Z — rainbow bridges of the new Capítulo 2 archipelago.
   Each boss lives on its own floating island. When its round arrives a rainbow bridge builds segment by segment from
   the Meseta to the arena (camera pan, sparkles, harp), its collision patch (W4_DATA.rainbow[key], baked by
   report_v241/tools/w4v2_build.py) is switched on, and the boss fight starts when the hero sets foot on the island.
   After the boss falls, the bridge stays until the hero is back on the main islands, then it dissolves and closes. */
var W4RB={st:{},base:{},open:{},pend:null,sp:[]};
var W4RB_ISLE={grifo:"G",nimbor:"N",serafin:"T",reina:"R"};
var W4RB_NAME={grifo:"NIDO DEL GRIFO",reina:"PÉRGOLA DE CELESTIA",nimbor:"OJO DE LA TORMENTA",serafin:"TRONO DE LUZ"};
var W4RB_COL=["#ff5c8a","#ffa24c","#ffe45c","#6cf0a0","#4fc3ff","#9c7bff"];
function w4rbD(){return (typeof W4_DATA!=="undefined"&&W4_DATA.rainbow&&MAP_DATA===W4_DATA)?W4_DATA:null;}
function w4rbDec(P){if(!P._d)P._d={walk:b64ToU8(P.walk),sdf:b64ToI16(P.sdf),typ:b64ToU8(P.typ)};return P._d;}
function w4rbCapture(D){var k,P,B,r,c,i,j;for(k in D.rainbow){if(W4RB.base[k])continue;P=D.rainbow[k];
  B=W4RB.base[k]={walk:new Uint8Array(P.cw*P.ch),sdf:new Int16Array(P.cw*P.ch),typ:new Uint8Array(P.cw*P.ch)};
  for(r=0;r<P.ch;r++)for(c=0;c<P.cw;c++){i=(P.r0+r)*D.cols+P.c0+c;j=r*P.cw+c;B.walk[j]=D.walk[i];B.sdf[j]=D.sdf[i];B.typ[j]=D.typemap[i];}}}
function w4rbSet(key,on){
  var D=w4rbD();if(!D)return 0;decodeMapData();w4rbCapture(D);
  var P=D.rainbow[key];if(!P)return 0;var S=on?w4rbDec(P):W4RB.base[key],r,c,i,j,G=typeof map!=="undefined"&&map&&map.grid;
  for(r=0;r<P.ch;r++)for(c=0;c<P.cw;c++){i=(P.r0+r)*D.cols+P.c0+c;j=r*P.cw+c;D.walk[i]=S.walk[j];D.sdf[i]=S.sdf[j];D.typemap[i]=S.typ[j];if(G&&G.length===D.walk.length)G[i]=S.walk[j];}
  if(on)W4RB.open[key]=1;else delete W4RB.open[key];
  if(G){if(map._flowZ)map._flowZ.wide=null;if(map._flowB)map._flowB.wide=null;if(game&&game.player)try{updateFlow(game.player.x,game.player.y);}catch(e){}}
  return 1;
}
function w4rbCloseAll(){var k;for(k in W4RB.open)w4rbSet(k,0);W4RB.open={};W4RB.st={};W4RB.pend=null;W4RB.sp=[];}
function w4rbSeg(key){var D=typeof W4_DATA!=="undefined"&&W4_DATA.rainbow&&W4_DATA.rainbow[key];return D?{x0:D.seg[0],y0:D.seg[1],x1:D.seg[2],y1:D.seg[3],w:D.w}:null;}
function w4rbOnDeck(key,x,y,pad){var s=w4rbSeg(key);if(!s)return 0;var dx=s.x1-s.x0,dy=s.y1-s.y0,L=Math.sqrt(dx*dx+dy*dy),ux=dx/L,uy=dy/L,ax=x-s.x0,ay=y-s.y0,al=ax*ux+ay*uy,pe=Math.abs(-ax*uy+ay*ux);return al>-(pad||0)&&al<L+(pad||0)&&pe<s.w/2+(pad||0);}
function w4rbOnMain(e){var k=typeof w4Isle==="function"?w4Isle(e.x,e.y):null;if(k!=="M"&&k!=="A")return 0;for(var b in W4RB.st)if(w4rbOnDeck(b,e.x,e.y,6))return 0;return 1;}
/* boss round: build the bridge (short camera pan), wait for the hero on the island */
function w4rbBossRound(key){
  var p=game.player;
  game.spawnQueue=[];game.bossSpawned=0;game.state="playing";game.spawnTimer=0.5;game.graceT=0;p.invuln=Math.max(p.invuln||0,0.9);
  W4RB.st[key]={mode:"build",u:0,t:0,f:0};W4RB.pend={key:key,t:0};
  game.message="🌈 ¡Un puente arcoíris lleva al "+W4RB_NAME[key].toLowerCase().replace(/^\w/,function(c){return c;})+"!";game.messageTimer=3;
  game.message="🌈 Un puente arcoíris se abre hacia: "+W4RB_NAME[key];
  w4Sfx("w4_harp",0.9);
  if(typeof w4CineGo==="function"){var s=w4rbSeg(key);w4CineGo({k:"rb",key:key,t:0,bub:"",bubT:0,who:0,flash:0,mx:(s.x0+s.x1)/2,my:(s.y0+s.y1)/2,px:p.x,py:p.y});}
}
function w4rbArrive(key){
  var S=W4_BOSS[key];
  w4ArenaStart(key,1);
  if(key==="serafin"){w4SerStart();return;}
  var s=w4ArenaSpot(S,0,-34,S.r*0.6),z=w4bSpawn(key,s.x,s.y);if(typeof placeOnGround==="function")placeOnGround(z);
  startBoss(z,S.line,S.bab,S.pitch);try{startMusic(S.mus);}catch(e){}w4Sfx(key==="nimbor"?"w4_thunder":"w4_roar",0.9);
  game.banner=S.arena;game.bannerT=2.4;
}
/* zombies left on a closing bridge / boss island walk back in from the main islands */
function w4rbStrand(key){
  var I=W4_DATA.islands[W4RB_ISLE[key]],sp=W4_DATA.spawns,i,z,s;
  for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(z.dead||z.dying||z.isBoss)continue;
    if(w4rbOnDeck(key,z.x,z.y,8)||(I&&w3InPoly(z.x,z.y,I))){s=sp[(Math.random()*sp.length)|0];z.x=s.x;z.y=s.y;z.spawnT=0.4;}}
}
function w4rbSpark(x,y,n,col){for(var i=0;i<n&&W4RB.sp.length<90;i++)W4RB.sp.push({x:x+rand(-10,10),y:y+rand(-8,8),vx:rand(-30,30),vy:rand(-50,-10),t:0,max:rand(0.5,1.1),c:col||W4RB_COL[(Math.random()*6)|0],s:rand(1.5,3.5)});}
function w4rbTick(dt){
  var p=game.player,k,S,s;
  for(k in W4RB.st){S=W4RB.st[k];S.t+=dt;s=w4rbSeg(k);
    if(S.mode==="build"){if(S.go){var u0=S.u;S.u=Math.min(1,S.u+dt/1.7);var hx=s.x0+(s.x1-s.x0)*S.u,hy=s.y0+(s.y1-s.y0)*S.u;w4rbSpark(hx,hy,3);
        if(Math.floor(u0*8)!==Math.floor(S.u*8))w4Sfx("w4_chime",0.25+0.05*Math.floor(S.u*8));
        if(S.u>=1){S.mode="open";w4rbSet(k,1);w4Sfx("w4_harp",0.8);w4rbSpark(s.x1,s.y1,16,"#ffffff");}}}
    else if(S.mode==="open"){if(Math.random()<dt*10){var q=Math.random();w4rbSpark(s.x0+(s.x1-s.x0)*q,s.y0+(s.y1-s.y0)*q,1);}
      if(S.done&&(game.state==="playing"||game.state==="upgrade"||game.state==="countdown")&&p&&w4rbOnMain(p)){S.mode="fade";S.f=0;w4rbStrand(k);w4rbSet(k,0);w4Sfx("w4_wipe",0.45);}}
    else if(S.mode==="fade"){S.f+=dt/1.3;if(Math.random()<dt*30){var q2=Math.random();w4rbSpark(s.x0+(s.x1-s.x0)*q2,s.y0+(s.y1-s.y0)*q2,1,"#ffffff");}if(S.f>=1)delete W4RB.st[k];}
  }
  for(var i=W4RB.sp.length-1;i>=0;i--){var o=W4RB.sp[i];o.t+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.t>=o.max)W4RB.sp.splice(i,1);}
  var P=W4RB.pend;if(P&&game.state==="playing"&&p){P.t+=dt;var B=W4RB.st[P.key];
    var IP=W4_DATA.islands&&W4_DATA.islands[W4RB_ISLE[P.key]];if(B&&B.mode==="open"&&IP&&w3InPoly(p.x,p.y,IP)){W4RB.pend=null;w4rbArrive(P.key);}}
}
function w4rbCine(C,dt,p){
  var t=C.t,S=W4RB.st[C.key];
  if(t>0.5&&S&&!S.go)S.go=1;
  var u=t<0.9?smooth01(t/0.9):t<2.7?1:1-smooth01((t-2.7)/0.7);
  w4Cam(C.px+(C.mx-C.px)*u,C.py+(C.my-C.py)*u-10,1-Math.exp(-6*dt));
  if(t>0.5)w4rbTick(dt);
  if(t>=3.4){W4B.cine=null;game.state="playing";game.camX=p.x;game.camY=p.y;}
}
/* ---------- drawing ---------- */
function w4rbQuad(a,b,c,d){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();}
function w4rbDrawOne(k,S){
  var s=w4rbSeg(k);if(!s)return;var sc=layout.scale,t=game.time||0;
  var u=S.mode==="build"?S.u:1,al=S.mode==="fade"?1-S.f:1;if(u<=0.001||al<=0)return;
  var dx=s.x1-s.x0,dy=s.y1-s.y0,L=Math.sqrt(dx*dx+dy*dy),nx=-dy/L,ny=dx/L,hw=s.w/2,ex=s.x0+dx*u,ey=s.y0+dy*u;
  if(!onScreen((s.x0+ex)/2,(s.y0+ey)/2,L*0.6+40))return;
  function W(x,y){return toScreen(x,y);}
  ctx.save();ctx.globalAlpha=al;
  /* shadow cast on the clouds far below */
  ctx.fillStyle="rgba(40,50,110,0.22)";w4rbQuad(W(s.x0+nx*hw,s.y0+ny*hw+26),W(ex+nx*hw,ey+ny*hw+26),W(ex-nx*hw,ey-ny*hw+26),W(s.x0-nx*hw,s.y0-ny*hw+26));ctx.fill();
  /* underside thickness */
  ctx.fillStyle="rgba(255,255,255,0.35)";w4rbQuad(W(s.x0+nx*hw,s.y0+ny*hw),W(ex+nx*hw,ey+ny*hw),W(ex+nx*hw,ey+ny*hw+5),W(s.x0+nx*hw,s.y0+ny*hw+5));ctx.fill();
  /* six bands */
  var i,n=W4RB_COL.length;
  for(i=0;i<n;i++){var a0=-hw+2*hw*i/n,a1=-hw+2*hw*(i+1)/n;ctx.fillStyle=W4RB_COL[i];ctx.globalAlpha=al*0.88;
    w4rbQuad(W(s.x0+nx*a0,s.y0+ny*a0),W(ex+nx*a0,ey+ny*a0),W(ex+nx*a1,ey+ny*a1),W(s.x0+nx*a1,s.y0+ny*a1));ctx.fill();}
  /* glossy sheen sweeping along the deck */
  ctx.globalCompositeOperation="lighter";
  var sw=((t*0.45)%1.4)-0.2;if(sw>0&&sw<u){var q0=Math.max(0,sw-0.08),q1=Math.min(u,sw+0.08);ctx.globalAlpha=al*0.35;ctx.fillStyle="#ffffff";
    w4rbQuad(W(s.x0+dx*q0+nx*hw,s.y0+dy*q0+ny*hw),W(s.x0+dx*q1+nx*hw,s.y0+dy*q1+ny*hw),W(s.x0+dx*q1-nx*hw,s.y0+dy*q1-ny*hw),W(s.x0+dx*q0-nx*hw,s.y0+dy*q0-ny*hw));ctx.fill();}
  /* light rails on both sides (the sides are solid) */
  ctx.globalAlpha=al*(0.75+0.25*Math.sin(t*5));ctx.strokeStyle="#ffffff";ctx.lineWidth=2.6*sc;ctx.shadowColor="#ffffff";ctx.shadowBlur=8*sc;
  var r1=W(s.x0+nx*hw,s.y0+ny*hw),r2=W(ex+nx*hw,ey+ny*hw),r3=W(s.x0-nx*hw,s.y0-ny*hw),r4=W(ex-nx*hw,ey-ny*hw);
  ctx.beginPath();ctx.moveTo(r1.x,r1.y);ctx.lineTo(r2.x,r2.y);ctx.moveTo(r3.x,r3.y);ctx.lineTo(r4.x,r4.y);ctx.stroke();ctx.shadowBlur=0;
  /* posts */
  var m=Math.max(2,Math.round(L*u/26));for(i=0;i<=m;i++){var q=i/m*u,px=s.x0+dx*q,py=s.y0+dy*q,A=W(px+nx*hw,py+ny*hw),B=W(px-nx*hw,py-ny*hw);ctx.fillStyle="rgba(255,255,255,0.9)";
    ctx.beginPath();ctx.arc(A.x,A.y-2*sc,2.2*sc,0,7);ctx.arc(B.x,B.y-2*sc,2.2*sc,0,7);ctx.fill();}
  /* building head */
  if(S.mode==="build"){var H=W(ex,ey),R=(26+8*Math.sin(t*20))*sc;var g=ctx.createRadialGradient(H.x,H.y,0,H.x,H.y,R);g.addColorStop(0,"rgba(255,255,255,0.95)");g.addColorStop(0.4,"rgba(255,240,180,0.5)");g.addColorStop(1,"rgba(255,240,180,0)");
    ctx.globalAlpha=1;ctx.fillStyle=g;ctx.beginPath();ctx.arc(H.x,H.y,R,0,7);ctx.fill();}
  ctx.restore();
}
function w4rbDraw(){
  var k;for(k in W4RB.st)w4rbDrawOne(k,W4RB.st[k]);
  /* the boss waits on its island, half in the light */
  var P=W4RB.pend;if(P&&P.key!=="serafin"&&W4RB.st[P.key]&&W4_BOSS[P.key]){var S=W4_BOSS[P.key],t=game.time||0;if(onScreen(S.cx,S.cy,120))w4DrawSpr(S.spr,S.cx,S.cy-34,w4SprH(S.H),-1,{alpha:0.92,lift:Math.sin(t*2)*3});}
}
function w4rbDrawSparks(){var sc=layout.scale,i,o,s;ctx.save();ctx.globalCompositeOperation="lighter";
  for(i=0;i<W4RB.sp.length;i++){o=W4RB.sp[i];s=toScreen(o.x,o.y);var a=1-o.t/o.max;ctx.globalAlpha=a;ctx.fillStyle=o.c;ctx.beginPath();ctx.arc(s.x,s.y,o.s*sc*(0.6+a*0.6),0,7);ctx.fill();}
  ctx.restore();}
function w4rbDrawHUD(){
  var P=W4RB.pend;if(!P||!W4RB.st[P.key])return;var S=W4_BOSS[P.key],s=w4rbSeg(P.key),p=game.player,t=game.time||0,L=layout.safe;
  var tx=s.x0,ty=s.y0;if(dist(p.x,p.y,s.x0,s.y0)<40||w4rbOnDeck(P.key,p.x,p.y,4)){tx=S.cx;ty=S.cy;}
  if(onScreen(tx,ty,-30)){var q=toScreen(tx,ty);mText("▼",q.x,q.y-26*layout.scale+Math.sin(t*6)*4,16,"#fff59d","center","900",3);return;}
  var a=Math.atan2((ty-p.y)*CFG.YSCALE,tx-p.x),cx=SW/2,cy=SH/2,R=Math.min(SW,SH)*0.42,x=clamp(cx+Math.cos(a)*R*1.4,L.l+34,SW-L.r-34),y=clamp(cy+Math.sin(a)*R,L.t+44,SH-L.b-44);
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=0.75+0.25*Math.sin(t*6);var g=ctx.createLinearGradient(-8,0,16,0);g.addColorStop(0,"#ff5c8a");g.addColorStop(0.5,"#ffe45c");g.addColorStop(1,"#4fc3ff");ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-7,-10);ctx.lineTo(-2,0);ctx.lineTo(-7,10);ctx.closePath();ctx.fill();ctx.restore();
  mText("🌈",x-Math.cos(a)*20,y-Math.sin(a)*20,13,"#fff","center","700",0);
}
/* ---------- hooks ---------- */
(function(){
  var _sg=startGame;startGame=function(){if(typeof W4_DATA!=="undefined"&&W4_DATA.rainbow&&MAP_DATA===W4_DATA)w4rbCloseAll();else{W4RB.st={};W4RB.pend=null;W4RB.sp=[];W4RB.open={};}return _sg.apply(this,arguments);};
  var _ct=createTitleState;createTitleState=function(){if(typeof W4_DATA!=="undefined"&&MAP_DATA===W4_DATA)w4rbCloseAll();W4RB.st={};W4RB.pend=null;W4RB.sp=[];return _ct.apply(this,arguments);};
  var _bm=buildMap;buildMap=function(){if(typeof W4_DATA!=="undefined"&&MAP_DATA===W4_DATA)w4rbCloseAll();return _bm.apply(this,arguments);};
  var _pre=hellPreUpdate;hellPreUpdate=function(dt){if(WORLD.cur===4&&game&&game.player&&game.state!=="w4_cine")w4rbTick(dt);return _pre.apply(this,arguments);};
  var _cu=w4CineUpdate;w4CineUpdate=function(dt){var C=W4B.cine,p=game.player;if(C&&C.k==="rb"){if(p){p.vx=p.vy=0;}C.t+=dt;w4rbCine(C,dt,p);if(typeof updateFX==="function")updateFX(dt);return;}return _cu.apply(this,arguments);};
  var _sk=w4CineSkip;w4CineSkip=function(){var C=W4B.cine;if(C&&C.k==="rb"){if(C.t<2.7){var S=W4RB.st[C.key];if(S){S.go=1;if(S.mode==="build"){S.u=1;S.mode="open";w4rbSet(C.key,1);}}C.t=2.7;}return;}return _sk.apply(this,arguments);};
  var _ae=w4ArenaEnd;w4ArenaEnd=function(){var A=W4.arena;if(A&&W4RB.st[A.k])W4RB.st[A.k].done=1;return _ae.apply(this,arguments);};
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(WORLD.cur===4&&game&&game.player)w4rbDraw();return r;};
  var _hds=hellDrawScreen;hellDrawScreen=function(){if(WORLD.cur===4&&game&&W4RB.sp.length)w4rbDrawSparks();return _hds.apply(this,arguments);};
  var _hx=hellDrawHUDExtra;hellDrawHUDExtra=function(){var r=_hx.apply(this,arguments);if(WORLD.cur===4&&game&&game.player&&game.state==="playing")w4rbDrawHUD();return r;};
})();
window.__w4rb={state:function(){var o={},k;for(k in W4RB.st)o[k]={m:W4RB.st[k].mode,u:+W4RB.st[k].u.toFixed(2),done:!!W4RB.st[k].done};return{st:o,open:Object.keys(W4RB.open),pend:W4RB.pend&&W4RB.pend.key};},
  set:w4rbSet,seg:w4rbSeg,onDeck:w4rbOnDeck};
