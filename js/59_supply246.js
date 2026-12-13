/* v24.6 Block Z — supply crates redesigned (Eric t197u).
   The "caja" round event is now a crafted military supply crate (steel + brass, glowing seams, idle bob and shine),
   not a cardboard box. Picking it up grants ONE random timed modifier:
     INMORTALIDAD 5 s · MÁS VIDA (+50% vida máx.) · DAÑO ×5 10 s · VELOCIDAD +45% 8 s · SÚPER RÁPIDO ×2 10 s
   While a modifier runs, a "MODIFICADOR ACTIVO" panel on the right shows icon, name and countdown bar (stacked).
   On spawn: banner "¡Ha aparecido una caja de suministros!", a light-beam ping at the crate, and an edge arrow
   while the crate is off-screen. All sfx are synthesised (original). */
var SUP={mods:[],seen:typeof WeakSet!=="undefined"?new WeakSet():null,fx:[],last:null,crate:null,icon:{}};
var SUP_DEFS={
  imm:{name:"INMORTALIDAD",short:"5 s",dur:5,col:"#7fe7ff",col2:"#1e88e5"},
  hp:{name:"MÁS VIDA",short:"+50% vida",dur:3,col:"#69f0ae",col2:"#1b9e5a"},
  dmg:{name:"DAÑO ×5",short:"10 s",dur:10,col:"#ff8a50",col2:"#d84315"},
  spd:{name:"VELOCIDAD +45%",short:"8 s",dur:8,col:"#e6ff5c",col2:"#7cb342"},
  ult:{name:"SÚPER RÁPIDO ×2",short:"10 s",dur:10,col:"#ea80fc",col2:"#8e24aa"}
};
var SUP_ORDER=["imm","hp","dmg","spd","ult"];
function supHas(id){for(var i=0;i<SUP.mods.length;i++)if(SUP.mods[i].id===id)return SUP.mods[i];return null;}
/* ---------- crate sprite (baked once) ---------- */
function supCrateSpr(){
  if(SUP.crate)return SUP.crate;
  var S=3,W=72,H=72,c=document.createElement("canvas");c.width=W*S;c.height=H*S;var g=c.getContext("2d");g.scale(S,S);
  /* geometry: 3/4 view box, ground point at (36,60) */
  var cx=36,gy=60,hw=22,hh=9,bh=22; /* half width, half depth (screen), body height */
  var T={x:cx,y:gy-bh-hh*2},R={x:cx+hw,y:gy-bh-hh},B={x:cx,y:gy-bh},L={x:cx-hw,y:gy-bh-hh}; /* top face */
  function quad(a,b,c2,d){g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(c2.x,c2.y);g.lineTo(d.x,d.y);g.closePath();}
  function dn(p,k){return{x:p.x,y:p.y+k};}
  /* left face */
  var lg=g.createLinearGradient(cx-hw,0,cx,0);lg.addColorStop(0,"#2f4a3a");lg.addColorStop(1,"#3f6349");
  quad(L,B,dn(B,bh),dn(L,bh));g.fillStyle=lg;g.fill();
  /* right face */
  var rg=g.createLinearGradient(cx,0,cx+hw,0);rg.addColorStop(0,"#35543f");rg.addColorStop(1,"#233a2c");
  quad(B,R,dn(R,bh),dn(B,bh));g.fillStyle=rg;g.fill();
  /* top face (lid) */
  var tg=g.createLinearGradient(0,T.y,0,B.y);tg.addColorStop(0,"#7fa887");tg.addColorStop(1,"#557a5e");
  quad(T,R,B,L);g.fillStyle=tg;g.fill();
  /* lid seam line across the top */
  g.strokeStyle="rgba(10,20,14,0.55)";g.lineWidth=1;
  g.beginPath();g.moveTo((T.x+L.x)/2,(T.y+L.y)/2);g.lineTo((R.x+B.x)/2,(R.y+B.y)/2);g.stroke();
  /* brass corner bands on the side faces */
  function band(P0,P1,t0,t1){ /* vertical brass strap on a side face between P0 and P1 (top edge), fractions t0..t1 */
    var a={x:P0.x+(P1.x-P0.x)*t0,y:P0.y+(P1.y-P0.y)*t0},b={x:P0.x+(P1.x-P0.x)*t1,y:P0.y+(P1.y-P0.y)*t1};
    quad(a,b,dn(b,bh),dn(a,bh));var bg=g.createLinearGradient(a.x,0,b.x,0);bg.addColorStop(0,"#b8860b");bg.addColorStop(0.45,"#ffe082");bg.addColorStop(1,"#a8740a");g.fillStyle=bg;g.fill();}
  band(L,B,0.0,0.14);band(L,B,0.86,1.0);band(B,R,0.0,0.14);band(B,R,0.86,1.0);
  /* brass rim around the top edge */
  g.strokeStyle="#e6b93c";g.lineWidth=1.6;g.beginPath();g.moveTo(L.x,L.y);g.lineTo(B.x,B.y);g.lineTo(R.x,R.y);g.stroke();
  g.strokeStyle="rgba(255,240,180,0.8)";g.lineWidth=0.7;g.beginPath();g.moveTo(L.x,L.y-0.6);g.lineTo(B.x,B.y-0.6);g.lineTo(R.x,R.y-0.6);g.stroke();
  /* glowing cyan seams (energy core) along the bottom and vertical middle of faces */
  g.save();g.shadowColor="#5cf2ff";g.shadowBlur=4*S/1.5;g.strokeStyle="#9ff6ff";g.lineWidth=1.3;
  g.beginPath();g.moveTo(L.x+1,L.y+bh-3);g.lineTo(B.x,B.y+bh-3);g.lineTo(R.x-1,R.y+bh-3);g.stroke();
  g.restore();
  /* emblem on the front-left face: white supply cross in a circle */
  function facePt(P0,P1,u,v){return{x:P0.x+(P1.x-P0.x)*u,y:P0.y+(P1.y-P0.y)*u+v};}
  var e1=facePt(L,B,0.5,bh*0.5);
  g.save();g.translate(e1.x,e1.y);g.transform(1,(B.y-L.y)/(B.x-L.x),0,1,0,0);
  g.fillStyle="#f4f7ee";g.beginPath();g.arc(0,0,6.2,0,7);g.fill();g.strokeStyle="#c9a227";g.lineWidth=1.2;g.stroke();
  g.fillStyle="#d32f2f";g.fillRect(-1.6,-4.4,3.2,8.8);g.fillRect(-4.4,-1.6,8.8,3.2);
  g.restore();
  /* latch on the right face */
  var e2=facePt(B,R,0.5,bh*0.32);
  g.save();g.translate(e2.x,e2.y);g.transform(1,(R.y-B.y)/(R.x-B.x),0,1,0,0);
  g.fillStyle="#d9a821";g.fillRect(-2.6,-3.2,5.2,6.4);g.fillStyle="#7a5a06";g.fillRect(-1,-1,2,2.4);g.restore();
  /* outlines */
  g.strokeStyle="rgba(8,14,10,0.85)";g.lineWidth=1.2;g.lineJoin="round";
  g.beginPath();g.moveTo(T.x,T.y);g.lineTo(R.x,R.y);g.lineTo(R.x,R.y+bh);g.lineTo(B.x,B.y+bh);g.lineTo(L.x,L.y+bh);g.lineTo(L.x,L.y);g.closePath();g.stroke();
  g.beginPath();g.moveTo(L.x,L.y);g.lineTo(B.x,B.y);g.lineTo(R.x,R.y);g.moveTo(B.x,B.y);g.lineTo(B.x,B.y+bh);g.stroke();
  /* rivets */
  g.fillStyle="#f3d77a";var rv=[[L.x+3,L.y+3],[B.x-3,B.y+3],[B.x+3,B.y+3],[R.x-3,R.y+3],[L.x+3,L.y+bh-1.5],[R.x-3,R.y+bh-1.5]];
  for(var i=0;i<rv.length;i++){g.beginPath();g.arc(rv[i][0],rv[i][1],0.9,0,7);g.fill();}
  /* top highlight */
  g.globalAlpha=0.25;g.fillStyle="#ffffff";g.beginPath();g.moveTo(T.x,T.y+1.5);g.lineTo(R.x-4,R.y-1);g.lineTo(R.x-9,R.y+1);g.lineTo(T.x-3,T.y+3);g.closePath();g.fill();g.globalAlpha=1;
  SUP.crate={c:c,ax:cx,ay:gy,w:W,h:H};
  return SUP.crate;
}
/* ---------- modifier icons (baked) ---------- */
function supIcon(id){
  if(SUP.icon[id])return SUP.icon[id];
  var S=3,N=40,c=document.createElement("canvas");c.width=c.height=N*S;var g=c.getContext("2d");g.scale(S,S);
  var D=SUP_DEFS[id],gr=g.createRadialGradient(16,14,2,20,20,19);gr.addColorStop(0,D.col);gr.addColorStop(1,D.col2);
  g.fillStyle=gr;g.beginPath();g.arc(20,20,17,0,7);g.fill();g.lineWidth=2;g.strokeStyle="rgba(255,255,255,0.85)";g.stroke();
  g.fillStyle="#ffffff";g.strokeStyle="#ffffff";g.lineJoin="round";g.lineCap="round";
  if(id==="imm"){ /* shield */
    g.beginPath();g.moveTo(20,9);g.lineTo(29,12.5);g.lineTo(29,20);g.quadraticCurveTo(29,27,20,31.5);g.quadraticCurveTo(11,27,11,20);g.lineTo(11,12.5);g.closePath();g.fill();
    g.fillStyle=D.col2;g.beginPath();g.moveTo(20,13);g.lineTo(20,27.5);g.quadraticCurveTo(26,24.5,26,20);g.lineTo(26,14.6);g.closePath();g.fill();
  }else if(id==="hp"){ /* heart + plus */
    g.beginPath();g.moveTo(20,30);g.bezierCurveTo(8,22,9,12,15,12);g.bezierCurveTo(18,12,20,14.5,20,16);g.bezierCurveTo(20,14.5,22,12,25,12);g.bezierCurveTo(31,12,32,22,20,30);g.fill();
  }else if(id==="dmg"){ /* crossed blades / burst */
    g.lineWidth=3.2;g.beginPath();g.moveTo(12,28);g.lineTo(27,11);g.moveTo(28,28);g.lineTo(13,11);g.stroke();
    g.fillStyle="#fff59d";g.beginPath();g.arc(20,20,3.2,0,7);g.fill();
  }else if(id==="spd"){ /* boot-like chevrons */
    g.lineWidth=3.4;g.beginPath();g.moveTo(12,12);g.lineTo(20,20);g.lineTo(12,28);g.moveTo(21,12);g.lineTo(29,20);g.lineTo(21,28);g.stroke();
  }else if(id==="ult"){ /* lightning */
    g.beginPath();g.moveTo(22,8);g.lineTo(12,22);g.lineTo(19,22);g.lineTo(17,32);g.lineTo(28,17);g.lineTo(21,17);g.closePath();g.fill();
  }
  SUP.icon[id]=c;return c;
}
/* ---------- sfx (synth, original) ---------- */
function supSfxSpawn(){
  if(typeof gxTone!=="function")return;
  gxTone(520,780,0.18,0.10,"triangle");gxTone(780,1180,0.22,0.09,"triangle",0.14);gxTone(1560,1560,0.35,0.05,"sine",0.3);
  if(typeof gxNoise==="function")gxNoise(0.25,0.05,2400,0.05);
}
function supSfxPickup(id){
  if(typeof gxTone!=="function")return;
  var base={imm:660,hp:523,dmg:440,spd:587,ult:494}[id]||523;
  gxNoiseSafe(0.12,0.12,900);
  gxTone(base,base*2,0.16,0.12,"square");gxTone(base*1.25,base*2.5,0.18,0.08,"triangle",0.08);gxTone(base*1.5,base*3,0.3,0.07,"sine",0.16);
}
function gxNoiseSafe(d,v,f){if(typeof gxNoise==="function")try{gxNoise(d,v,f);}catch(e){}}
/* ---------- logic ---------- */
function supApply(p,id){
  var D=SUP_DEFS[id],m=supHas(id);
  if(m){m.t=D.dur;m.dur=D.dur;}else{m={id:id,t:D.dur,dur:D.dur,in:0};SUP.mods.push(m);}
  if(id==="hp"){
    var add=Math.round(p.maxHp*0.5);m.hpAdd=(m.hpAdd||0)+add;p.maxHp+=add;p.hp+=add;
    if(typeof floatText==="function")floatText(p.x,p.y-26,"+"+add+" VIDA","#69f0ae");
  }
  supSync(p);
}
function supSync(p){
  if(!p)return;
  p._supImm=supHas("imm")?1:0;
  p._supSpd=supHas("spd")?1.45:0;
  p._supUlt=supHas("ult")?2:0;
  var d=supHas("dmg");
  if(d){p._evtDmg=5;p._supDmgOn=1;}else if(p._supDmgOn){p._supDmgOn=0;if(!(p._evtDmgT>0))p._evtDmg=1;}
}
function supPickup(ev){
  var p=game.player;if(!p)return;
  var id=SUP_ORDER[(Math.random()*SUP_ORDER.length)|0];
  if(SUP.force){id=SUP.force;}
  supApply(p,id);
  supSfxPickup(id);
  SUP.fx.push({k:"burst",x:ev.x,y:ev.y,t:0,dur:0.7,col:SUP_DEFS[id].col});
  if(typeof floatText==="function")floatText(ev.x,ev.y-34,SUP_DEFS[id].name,SUP_DEFS[id].col);
}
function supTick(dt){
  var p=game&&game.player,i,ev;
  /* spawn detection (crate becomes alive) */
  if(game&&game.events&&SUP.seen)for(i=0;i<game.events.length;i++){ev=game.events[i];
    if(ev.id==="caja"&&ev.alive&&!ev.picked&&!SUP.seen.has(ev)){SUP.seen.add(ev);ev._supAge=0;SUP.fx.push({k:"ping",x:ev.x,y:ev.y,t:0,dur:2.2});supSfxSpawn();}}
  if(game&&game.events)for(i=0;i<game.events.length;i++){ev=game.events[i];if(ev.id==="caja"&&ev._supAge!=null)ev._supAge+=dt;}
  for(i=SUP.mods.length-1;i>=0;i--){var m=SUP.mods[i];m.t-=dt;m.in=Math.min(1,m.in+dt*5);
    if(m.t<=0){
      SUP.mods.splice(i,1);}}
  if(p){supSync(p);if(p._supImm)p.invuln=Math.max(p.invuln||0,0.25);}
  for(i=SUP.fx.length-1;i>=0;i--){SUP.fx[i].t+=dt;if(SUP.fx[i].t>=SUP.fx[i].dur)SUP.fx.splice(i,1);}
}
function supActiveCrate(){
  if(!game||!game.events)return null;
  for(var i=0;i<game.events.length;i++){var ev=game.events[i];if(ev.id==="caja"&&ev.alive&&!ev.picked)return ev;}
  return null;
}
/* ---------- drawing: ground glow + ping under the crate ---------- */
function supDrawCrateGround(ev,s,sc,ys){
  var t=game.time||0;
  ctx.save();
  ctx.fillStyle="rgba(0,0,0,0.32)";fillEllipse(ctx,s.x+2*sc,s.y+3*sc,20*sc,9*sc);
  ctx.globalCompositeOperation="lighter";
  var a=0.22+0.1*Math.sin(t*3);
  var gr=ctx.createRadialGradient(s.x,s.y,2,s.x,s.y,34*sc);gr.addColorStop(0,"rgba(120,240,255,"+a+")");gr.addColorStop(1,"rgba(120,240,255,0)");
  ctx.fillStyle=gr;fillEllipse(ctx,s.x,s.y,34*sc,16*sc);
  supDrawPingsUnder();
  ctx.strokeStyle="rgba(160,250,255,0.6)";ctx.lineWidth=1.4*sc;ctx.setLineDash([6*sc,5*sc]);ctx.lineDashOffset=-t*18*sc;
  ctx.beginPath();ctx.ellipse(s.x,s.y,24*sc,11*sc,0,0,7);ctx.stroke();ctx.setLineDash([]);
  ctx.restore();
}
/* ---------- drawing: crate body (y-sorted) ---------- */
function supDrawCrateSorted(ev){
  var S=supCrateSpr(),sc=layout.scale,t=game.time||0,s=toScreen(ev.x,ev.y);
  var age=ev._supAge||9,drop=age<0.55?(1-age/0.55):0;drop=drop*drop*90*sc;
  var bob=Math.sin(t*2.4)*1.6*sc;
  var k=sc*1.35;
  ctx.save();
  ctx.translate(s.x,s.y-bob-drop);
  if(age<0.55){ctx.globalAlpha=Math.min(1,age/0.25);}
  ctx.drawImage(S.c,-S.ax*k,-S.ay*k,S.w*k,S.h*k);
  /* shine sweep across the crate */
  var sw=(t*0.55)%2.2;
  if(sw<1){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.35*Math.sin(sw*Math.PI);
    ctx.beginPath();ctx.rect(-26*k,-62*k,52*k,64*k);ctx.clip();
    var x=-30*k+sw*70*k;var sg=ctx.createLinearGradient(x-6*k,0,x+6*k,0);sg.addColorStop(0,"rgba(255,255,255,0)");sg.addColorStop(0.5,"rgba(255,255,255,0.9)");sg.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=sg;ctx.translate(0,0);ctx.transform(1,0,-0.5,1,0,0);ctx.fillRect(x-7*k,-70*k,14*k,80*k);ctx.restore();}
  ctx.restore();
  /* floating marker above the crate */
  var my=s.y-bob-drop-62*k+Math.sin(t*4)*2*sc;
  ctx.save();ctx.globalAlpha=0.9;ctx.fillStyle="#9ff6ff";ctx.strokeStyle="rgba(0,30,40,0.8)";ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(s.x-5*sc,my-7*sc);ctx.lineTo(s.x+5*sc,my-7*sc);ctx.lineTo(s.x,my);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
function supSortItems(list){
  if(!game||!game.events)return;
  for(var i=0;i<game.events.length;i++){var ev=game.events[i];if(ev.id==="caja"&&ev.alive&&!ev.picked)list.push(ysItem(ev.y+6,"sup",ev));}
}
/* ---------- fx: spawn ping (drawn on the ground, UNDER the crate, so it never washes it out) ---------- */
function supDrawPing(f){
  var sc=layout.scale,ys=CFG.YSCALE,u=f.t/f.dur,s=toScreen(f.x,f.y);
  ctx.save();ctx.globalCompositeOperation="lighter";
  for(var r=0;r<2;r++){var uu=u*1.5-r*0.25;if(uu<=0||uu>=1)continue;ctx.globalAlpha=(1-uu)*0.6;ctx.strokeStyle=r===1?"#fff59d":"#9ff6ff";ctx.lineWidth=(2.5-1.5*uu)*sc;
    ctx.beginPath();ctx.ellipse(s.x,s.y,(14+uu*70)*sc,(14+uu*70)*ys*sc,0,0,7);ctx.stroke();}
  /* soft beam rising behind the crate: faint at the top */
  var ba=(u<0.1?u/0.1:1-Math.max(0,(u-0.25)/0.75))*0.3,bh=125*sc,bw0=13*sc;
  if(ba>0){ctx.globalAlpha=1;
    var vg=ctx.createLinearGradient(0,s.y-bh,0,s.y);vg.addColorStop(0,"rgba(170,250,255,0)");vg.addColorStop(0.45,"rgba(180,250,255,"+(ba*0.8).toFixed(3)+")");vg.addColorStop(1,"rgba(190,255,255,"+ba.toFixed(3)+")");
    ctx.fillStyle=vg;ctx.beginPath();ctx.moveTo(s.x-bw0,s.y);ctx.lineTo(s.x-bw0*0.55,s.y-bh);ctx.lineTo(s.x+bw0*0.55,s.y-bh);ctx.lineTo(s.x+bw0,s.y);ctx.closePath();ctx.fill();}
  ctx.restore();
}
function supDrawPingsUnder(){
  for(var i=0;i<SUP.fx.length;i++)if(SUP.fx[i].k==="ping")supDrawPing(SUP.fx[i]);
}
/* ---------- fx: pickup burst, immortality aura ---------- */
function supDrawFx(){
  var sc=layout.scale,ys=CFG.YSCALE,i,f,p=game&&game.player;
  for(i=0;i<SUP.fx.length;i++){f=SUP.fx[i];var u=f.t/f.dur,s=toScreen(f.x,f.y);
    if(f.k==="ping")continue;
    ctx.save();ctx.globalCompositeOperation="lighter";
    if(f.k==="burst"){
      ctx.globalAlpha=(1-u)*0.9;ctx.strokeStyle=f.col;ctx.lineWidth=(4-3*u)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,(10+u*60)*sc,(10+u*60)*ys*sc,0,0,7);ctx.stroke();
    }
    ctx.restore();}
  if(p&&p._supImm&&game.state==="playing"){
    var s2=toScreen(p.x,p.y),t=game.time||0,m=supHas("imm"),warn=m&&m.t<1.5?(Math.sin(t*18)>0?1:0.45):1;
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.55*warn;
    var g2=ctx.createRadialGradient(s2.x,s2.y-18*sc,4,s2.x,s2.y-18*sc,34*sc);g2.addColorStop(0,"rgba(140,235,255,0.05)");g2.addColorStop(0.75,"rgba(120,225,255,0.28)");g2.addColorStop(1,"rgba(120,225,255,0)");
    ctx.fillStyle=g2;ctx.beginPath();ctx.arc(s2.x,s2.y-18*sc,34*sc,0,7);ctx.fill();
    ctx.strokeStyle="#bdf4ff";ctx.lineWidth=2*sc;ctx.globalAlpha=0.8*warn;ctx.beginPath();ctx.ellipse(s2.x,s2.y,(26+2*Math.sin(t*6))*sc,(11+1*Math.sin(t*6))*sc,0,0,7);ctx.stroke();
    ctx.restore();
  }
}
/* ---------- HUD: modifier panel + off-screen arrow ---------- */
function supPanelRect(n){
  var s=layout.safe,w=Math.min(176,SW*0.26),rh=40,gap=5;
  var mmHidden=(typeof ARN!=="undefined"&&ARN.in&&typeof arnOn==="function"&&arnOn());
  var top=s.t+58;
  if(!mmHidden){var mw=layout.isPortrait?84:118;top=s.t+54+mw*(CFG.MAP_H/CFG.MAP_W)+12;}
  var x=SW-s.r-w-8;
  /* keep the stack above the super / fire button (bottom-right), compacting rows if several modifiers run at once */
  var sb=typeof getSuperBtn==="function"?getSuperBtn():{y:SH-s.b-90};
  var avail=sb.y-8-top;
  if(n>0&&n*(rh+gap)>avail){var k=Math.max(0.45,avail/(n*(rh+gap)));rh=Math.floor(rh*k);gap=Math.max(2,Math.floor(gap*k));}
  return{x:x,y:top,w:w,h:n*(rh+gap),rh:rh,gap:gap};
}
function supRoundRect(x,y,w,h,r){roundRect(ctx,x,y,w,h,r);}
function supDrawPanel(){
  var n=SUP.mods.length;if(!n)return;
  var R=supPanelRect(n),t=game.time||0;
  ctx.save();
  for(var i=0;i<n;i++){
    var m=SUP.mods[i],D=SUP_DEFS[m.id],y=R.y+i*(R.rh+R.gap),slide=(1-m.in)*30;
    var frac=clamp(m.t/m.dur,0,1),low=m.t<1.5;
    ctx.save();ctx.translate(slide,0);ctx.globalAlpha=Math.min(1,m.in*1.2)*(low&&m.t<0.6?0.55+0.45*Math.abs(Math.sin(t*10)):1);
    /* glass card */
    var bg=ctx.createLinearGradient(R.x,y,R.x,y+R.rh);bg.addColorStop(0,"rgba(22,28,40,0.92)");bg.addColorStop(1,"rgba(8,10,18,0.92)");
    ctx.fillStyle=bg;supRoundRect(R.x,y,R.w,R.rh,9);ctx.fill();
    ctx.strokeStyle=D.col;ctx.lineWidth=1.6;supRoundRect(R.x,y,R.w,R.rh,9);ctx.stroke();
    /* accent strip on the right edge */
    ctx.fillStyle=D.col;supRoundRect(R.x+R.w-4,y+6,3,R.rh-12,1.5);ctx.fill();
    /* icon */
    var ks=R.rh/40,ic=supIcon(m.id),isz=30*ks;ctx.drawImage(ic,R.x+5,y+(R.rh-isz)/2,isz,isz);
    var tx=R.x+5+isz+6;
    ctx.textAlign="left";ctx.textBaseline="alphabetic";
    if(ks<0.8){ /* compact row: name + countdown on one line */
      ctx.font="900 "+Math.max(9,Math.round(12*ks))+"px system-ui,Segoe UI,sans-serif";ctx.fillStyle="#ffffff";
      var nm2=D.name;while(ctx.measureText(nm2).width>R.w-(tx-R.x)-36&&nm2.length>3)nm2=nm2.slice(0,-1);
      ctx.fillText(nm2,tx,y+R.rh*0.5);
    }else{
    ctx.font="900 8.5px system-ui,Segoe UI,sans-serif";ctx.fillStyle="#ffe082";ctx.fillText("MODIFICADOR ACTIVO",tx,y+12*ks);
    ctx.font="900 12px system-ui,Segoe UI,sans-serif";ctx.fillStyle="#ffffff";
    var nm=D.name;while(ctx.measureText(nm).width>R.w-(tx-R.x)-8&&nm.length>3)nm=nm.slice(0,-1);
    ctx.fillText(nm,tx,y+25*ks);}
    /* countdown bar */
    var bx=tx,bw=R.w-(tx-R.x)-34,by=y+30*ks;
    ctx.fillStyle="rgba(255,255,255,0.14)";supRoundRect(bx,by,bw,5,2.5);ctx.fill();
    ctx.fillStyle=low?"#ff5252":D.col;supRoundRect(bx,by,Math.max(2,bw*frac),5,2.5);ctx.fill();
    ctx.font="900 10px system-ui,Segoe UI,sans-serif";ctx.fillStyle="#fff";ctx.textAlign="right";
    ctx.fillText(m.id==="hp"?"+"+(m.hpAdd||0):Math.ceil(m.t)+"s",R.x+R.w-9,y+(ks<0.8?R.rh*0.5+4:35*ks));
    ctx.textAlign="left";
    ctx.restore();
  }
  ctx.restore();
}
function supDrawArrow(){
  var ev=supActiveCrate();if(!ev||!game.player)return;
  if(game.state!=="playing")return;
  if(onScreen(ev.x,ev.y,-40))return;
  var p=game.player,s=layout.safe,t=game.time||0;
  var a=Math.atan2((ev.y-p.y)*CFG.YSCALE,ev.x-p.x);
  /* intersect ray from screen centre with an inset screen rectangle */
  var cx=SW/2,cy=SH/2,L=s.l+44,Rr=SW-s.r-44,T=s.t+84,Bm=SH-s.b-70;
  var JR=58*((typeof PROF!=="undefined"&&PROF&&PROF.set&&PROF.set.joySize)||1),JO=typeof joyOrigin==="function"?joyOrigin():{x:s.l+90,y:SH-s.b-100};
  var dx=Math.cos(a),dy=Math.sin(a),k=1e9;
  if(dx>0)k=Math.min(k,(Rr-cx)/dx);else if(dx<0)k=Math.min(k,(L-cx)/dx);
  if(dy>0)k=Math.min(k,(Bm-cy)/dy);else if(dy<0)k=Math.min(k,(T-cy)/dy);
  var x=cx+dx*k,y=cy+dy*k,pulse=1+0.06*Math.sin(t*6),BR=24;
  /* keep the badge clear of the minimap (top-right) and the modifier panel */
  var obs=[];
  var mmHidden=(typeof ARN!=="undefined"&&ARN.in&&typeof arnOn==="function"&&arnOn());
  if(!mmHidden){var mw=layout.isPortrait?84:118,mh=mw*(CFG.MAP_H/CFG.MAP_W);obs.push({x:SW-s.r-mw-18,y:s.t+48,w:mw+12,h:mh+12});}
  if(SUP.mods.length){var PR=supPanelRect(SUP.mods.length);obs.push({x:PR.x,y:PR.y,w:PR.w,h:PR.h});}
  var ext=BR+16;
  for(var oi=0;oi<obs.length;oi++){var O=obs[oi];
    if(x+ext>O.x&&x-ext<O.x+O.w&&y+ext>O.y&&y-ext<O.y+O.h){
      if(dx>0.3){x=O.x-ext-2;} /* right edge: move left of the minimap */
      else y=O.y+O.h+ext+2;
    }}
  x=clamp(x,L,Rr);y=clamp(y,T,Bm);
  /* keep clear of the movement joystick (bottom-left) */
  var jx=x-JO.x,jy=y-JO.y,jd=Math.sqrt(jx*jx+jy*jy),jmin=JR+BR+14;
  if(jd<jmin){if(jd<1){jx=1;jy=-1;jd=1.41;}x=clamp(JO.x+jx/jd*jmin,L,Rr);y=clamp(JO.y+jy/jd*jmin,T,Bm);}
  ctx.save();ctx.translate(x,y);ctx.scale(pulse,pulse);
  /* pulsing halo */
  ctx.globalAlpha=0.35+0.2*Math.sin(t*6);ctx.strokeStyle="#9ff6ff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,BR+5+2*Math.sin(t*6),0,7);ctx.stroke();ctx.globalAlpha=1;
  /* badge */
  var bgr=ctx.createRadialGradient(-6,-8,2,0,0,BR);bgr.addColorStop(0,"rgba(30,60,70,0.95)");bgr.addColorStop(1,"rgba(6,14,20,0.95)");
  ctx.fillStyle=bgr;ctx.beginPath();ctx.arc(0,0,BR,0,7);ctx.fill();
  ctx.strokeStyle="#ffe082";ctx.lineWidth=2.5;ctx.stroke();
  var S=supCrateSpr(),kk=0.56;ctx.drawImage(S.c,-S.ax*kk,-S.ay*kk+3,S.w*kk,S.h*kk);
  /* arrow head outside the badge, pointing at the crate */
  ctx.rotate(a);ctx.translate(BR+12,0);
  ctx.fillStyle="#fff176";ctx.strokeStyle="rgba(60,30,0,0.85)";ctx.lineWidth=2;ctx.lineJoin="round";
  ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-6,-11);ctx.lineTo(-2,0);ctx.lineTo(-6,11);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore();
}
/* ---------- hooks ---------- */
(function(){
  if(typeof update==="function"){var _u=update;update=function(dt){
    var p=game&&game.player,hp0=p?p.hp:0,r=_u.apply(this,arguments);
    try{supTick(dt);if(p&&p._supImm&&p.hp<hp0&&game.state!=="dead"){p.hp=hp0;}}catch(e){}
    return r;};}
  if(typeof hurtPlayer==="function"){var _hp=hurtPlayer;hurtPlayer=function(a,b){var p=typeof a==="number"?game&&game.player:a;if(p&&p._supImm)return;return _hp.apply(this,arguments);};}
  if(typeof startGame==="function"){var _sg=startGame;startGame=function(){SUP.mods=[];return _sg.apply(this,arguments);};}
  if(typeof hellDrawHUDExtra==="function"){var _hx=hellDrawHUDExtra;hellDrawHUDExtra=function(){var r=_hx.apply(this,arguments);try{if(game&&game.player&&(game.state==="playing"||game.state==="countdown")){supDrawArrow();supDrawPanel();}}catch(e){}return r;};}
  if(typeof drawEventsOver==="function"){var _deo=drawEventsOver;drawEventsOver=function(){var r=_deo.apply(this,arguments);try{supDrawFx();}catch(e){}return r;};}
})();
window.__sup={state:function(){return{mods:SUP.mods.map(function(m){return{id:m.id,t:+m.t.toFixed(2)};}),crate:(function(){var e=supActiveCrate();return e?{x:Math.round(e.x),y:Math.round(e.y),age:+(e._supAge||0).toFixed(2)}:null;})()};},
  give:function(id){supApply(game.player,id);},force:function(id){SUP.force=id;},
  spawn:function(dx,dy){var p=game.player;var ev={id:"caja",alive:1,delay:0,dur:25,t:25,col:"#ffd54f",banner:EVENT_DEFS.caja.banner,icon:"",x:p.x+(dx||120),y:p.y+(dy||0),picked:0,hp:40};game.events=game.events||[];game.events.push(ev);activateEvent(ev);return ev;}};
