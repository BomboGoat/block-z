/* v22.2 "game feel + stability" pass.
   - knockback with real (wall-aware) displacement, light for normal zombies, none for bosses
   - horde separation through a per-frame spatial hash (linked cells, zero allocations)
   - unstick failsafe: a zombie that ends up inside water / walls / outside the arena for a moment is moved to the
     nearest walkable spot, so nothing can stay trapped and block the end of a round
   - NaN guards for zombies and hero stats
   - controlled camera shake (smooth, capped, applied as a render offset so it never drifts the camera)
   All of it is plain arithmetic on existing data; no per-frame garbage. */
var V22={cell:40,head:null,next:null,cols:0,rows:0,ids:[],sepK:10,shakeMax:12,shkX:0,shkY:0};
function v22Rigid(z){
  return !z||z.isBoss||z.isHome||z.isColossus||z.isThanos||z.isGorgon||z.cab||z.cabClone||z.cabPup||z.ymir||z.isYmir||(z.r||13)>24;
}
/* called from hurtZombie on direct (non-chained, non-quiet) hits */
function v22Knock(z,dmg,fromX,fromY,crit){
  if(v22Rigid(z)||z.dying||z.dead||z.spawnT>0||z.vaultT>0||z.leapT>0)return;
  var p=game&&game.player;if(!p)return;
  var sx=fromX!=null&&isFinite(fromX)?fromX:p.x,sy=fromY!=null&&isFinite(fromY)?fromY:p.y;
  if(Math.abs(sx-z.x)<0.5&&Math.abs(sy-z.y)<0.5){sx=p.x;sy=p.y;}
  var dx=z.x-sx,dy=z.y-sy,l=Math.sqrt(dx*dx+dy*dy);if(!(l>0.001)){dx=z.x-p.x;dy=z.y-p.y;l=Math.sqrt(dx*dx+dy*dy)||1;}
  var heavy=z.type==="tank"||z.type==="brute"||z.type==="armored"||z.armor||z.elite||z.type==="icebrute";
  var imp=(55+Math.min(70,(dmg||0)*1.4))*(heavy?0.4:1)*(crit?1.35:1);
  z._kbx=(z._kbx||0)+dx/l*imp;z._kby=(z._kby||0)+dy/l*imp;
  var v=Math.sqrt(z._kbx*z._kbx+z._kby*z._kby),cap=heavy?90:170;if(v>cap){z._kbx*=cap/v;z._kby*=cap/v;}
}
function v22Eligible(z){
  return z&&!z.dead&&!z.dying&&!(z.spawnT>0)&&!(z.vaultT>0)&&!(z.leapT>0)&&!(z.lift>0.5)&&!z.ghost&&!z.grabbed;
}
function v22WalkOK(z,x,y){
  var tr=terrR(z,z._sqR||z.r||13);
  if(typeof sampleSDF==="function"&&sampleSDF(x,y)<tr-0.2)return 0;
  return !circleHitSolid(x,y,z._sqR||z.r||13,z);
}
function v22ArenaSize(){var D=typeof decodeMapData==="function"?decodeMapData():null;if(D&&D.cols&&D.cell)return{w:D.cols*D.cell,h:D.rows*D.cell};return{w:CFG.MAP_W,h:CFG.MAP_H};}
function v22FindFree(z,x0,y0){
  var A=v22ArenaSize(),r,k,a,x,y,rad=z.r||13,tr=terrR(z,rad);
  for(r=10;r<=260;r+=10){
    for(k=0;k<16;k++){a=k*0.3927+r*0.05;x=x0+Math.cos(a)*r;y=y0+Math.sin(a)*r;
      if(x<rad+4||y<rad+4||x>A.w-rad-4||y>A.h-rad-4)continue;
      if(typeof sampleType==="function"&&sampleType(x,y)!==0)continue;
      if(sampleSDF(x,y)<tr+2)continue;
      if(circleHitSolid(x,y,rad,z))continue;
      return{x:x,y:y};}
  }
  return null;
}
function v22Relocate(z){
  var bx=isFinite(z.x)?z.x:(game.player?game.player.x:0),by=isFinite(z.y)?z.y:(game.player?game.player.y:0);
  var A=v22ArenaSize();bx=clamp(bx,0,A.w);by=clamp(by,0,A.h);
  var pt=v22FindFree(z,bx,by);
  if(!pt&&game.player&&typeof pickSpawn==="function"){try{pt=pickSpawn(game.player,Math.max(14,z.r||13));}catch(e){pt=null;}}
  if(pt){z.x=pt.x;z.y=pt.y;z._gx=pt.x;z._gy=pt.y;z._kbx=z._kby=0;z._qx=null;V22.relocs=(V22.relocs||0)+1;return 1;}
  return 0;
}
function v22ZombiePost(dt){
  var zs=game.zombies;if(!zs||!zs.length)return;
  var i,j,z,o,A=v22ArenaSize(),cs=V22.cell,cols=Math.ceil(A.w/cs)+1,rows=Math.ceil(A.h/cs)+1,n=zs.length;
  /* 1) NaN guard + unstick + knockback */
  for(i=0;i<n;i++){z=zs[i];if(!z||z.dead)continue;
    if(z.hp!==z.hp){z.hp=0;if(!z.dying&&typeof killZombie==="function")killZombie(z);continue;}
    if(z.dying)continue;
    var bad=!(isFinite(z.x)&&isFinite(z.y));
    if(!bad&&!v22Rigid(z)&&v22Eligible(z)){
      var out=z.x<0||z.y<0||z.x>A.w||z.y>A.h;
      bad=out||(typeof sampleSDF==="function"&&sampleSDF(z.x,z.y)<Math.min(1,terrR(z,z.r||13)*0.3));
    }
    if(bad){z._v22bad=(z._v22bad||0)+dt;if(z._v22bad>0.75||!(isFinite(z.x)&&isFinite(z.y))){z._v22bad=0;if(!v22Relocate(z)&&!isFinite(z.x)){z.x=game.player.x+300;z.y=game.player.y;}}}
    else if(z._v22bad)z._v22bad=Math.max(0,z._v22bad-dt*2);
    if(z._kbx||z._kby){
      var kv=Math.abs(z._kbx)+Math.abs(z._kby);
      if(kv<6||!v22Eligible(z)){z._kbx=z._kby=0;}
      else{if(typeof moveWithSlide==="function")moveWithSlide(z,z._kbx*dt,z._kby*dt);var dmp=Math.exp(-11*dt);z._kbx*=dmp;z._kby*=dmp;}
    }
  }
  /* 2) separation: linked-cell spatial hash, O(N) build + local pairs only */
  if(n<2)return;
  if(!V22.head||V22.cols!==cols||V22.rows!==rows){V22.cols=cols;V22.rows=rows;V22.head=new Int32Array(cols*rows);}
  if(!V22.next||V22.next.length<n){V22.next=new Int32Array(Math.max(64,n*2));V22.px=new Float32Array(V22.next.length);V22.py=new Float32Array(V22.next.length);}
  var head=V22.head,next=V22.next,px=V22.px,py=V22.py,c,r,cc,rr,k,used=V22.ids;used.length=0;
  for(i=0;i<n;i++){px[i]=0;py[i]=0;z=zs[i];if(!v22Eligible(z)||v22Rigid(z)||!isFinite(z.x))continue;
    c=(z.x/cs)|0;r=(z.y/cs)|0;if(c<0||r<0||c>=cols||r>=rows)continue;k=r*cols+c;
    if(head[k]===0)used.push(k);next[i]=head[k]-1;head[k]=i+1;}
  for(var u=0;u<used.length;u++){k=used[u];c=k%cols;r=(k/cols)|0;
    for(i=head[k]-1;i>=0;i=next[i]){z=zs[i];
      for(rr=r;rr<=r+1&&rr<rows;rr++)for(cc=(rr===r?c:c-1);cc<=c+1;cc++){if(cc<0||cc>=cols)continue;var kk=rr*cols+cc;
        for(j=head[kk]-1;j>=0;j=next[j]){if(kk===k&&j>=i)continue;o=zs[j];
          var dx=z.x-o.x,dy=z.y-o.y,md=((z.r||13)+(o.r||13))*0.82,d2=dx*dx+dy*dy;if(d2>=md*md)continue;
          var d=Math.sqrt(d2);if(d<0.01){dx=((i*7919)%13)-6;dy=((j*104729)%13)-6;d=Math.sqrt(dx*dx+dy*dy)||1;}
          var push=(md-d)*0.5/d;px[i]+=dx*push;py[i]+=dy*push;px[j]-=dx*push;py[j]-=dy*push;}}}}
  for(u=0;u<used.length;u++)head[used[u]]=0;
  var kmul=Math.min(1,dt*V22.sepK),maxStep=70*dt;
  for(i=0;i<n;i++){if(!px[i]&&!py[i])continue;z=zs[i];
    var mx=px[i]*kmul,my=py[i]*kmul,ml=Math.sqrt(mx*mx+my*my);if(ml<0.05)continue;if(ml>maxStep){mx*=maxStep/ml;my*=maxStep/ml;}
    var nx=z.x+mx,ny=z.y+my;
    if(v22WalkOK(z,nx,ny)){z.x=nx;z.y=ny;}
    else if(v22WalkOK(z,nx,z.y)){z.x=nx;}
    else if(v22WalkOK(z,z.x,ny)){z.y=ny;}
  }
}
(function(){
  var _uz=updateZombies;
  updateZombies=function(dt){var r=_uz.apply(this,arguments);try{v22ZombiePost(Math.min(0.05,dt||0));}catch(e){if(!V22.err){V22.err=1;console.warn("v22 post",e);}}return r;};
  /* controlled shake: the camera chain runs with shake=0 (no random drift baked into camX), then a smooth capped
     offset is added and removed again next frame */
  var _uc=updateCam;
  updateCam=function(dt){
    if(V22.shkX||V22.shkY){game.camX-=V22.shkX;game.camY-=V22.shkY;V22.shkX=V22.shkY=0;}
    var s=game.shake||0;game.shake=0;
    try{_uc.apply(this,arguments);}finally{game.shake=s;}
    if(s>0.05&&isFinite(game.camX)){
      var a=Math.min(s,V22.shakeMax)*0.5,t=performance.now()/1000;
      V22.shkX=a*(Math.sin(t*61.3)*0.62+Math.sin(t*37.1+1.3)*0.38);V22.shkY=a*0.8*(Math.sin(t*53.7+0.7)*0.6+Math.sin(t*29.3+2.1)*0.4);
      game.camX+=V22.shkX;game.camY+=V22.shkY;
    }
    if(!isFinite(game.camX)||!isFinite(game.camY)){game.camX=game.player?game.player.x:0;game.camY=game.player?game.player.y:0;V22.shkX=V22.shkY=0;}
  };
  /* hero stat sanitiser after every upgrade card (no NaN / Infinity can reach the simulation) */
  if(typeof applyUpgrade==="function"){var _au=applyUpgrade;applyUpgrade=function(p){var r=_au.apply(this,arguments);v22SanePlayer(p);return r;};}
})();
var V22_STAT_DEF={maxHp:100,hp:100,speed:1,damageMul:1,fireRate:1,rangeMul:1,critChance:0,critMul:2,lifesteal:0,extraShots:0,armor:0,regen:0,luck:0,magnet:1};
function v22SanePlayer(p){
  if(!p)return 0;var k,v,fixed=0;
  for(k in p){v=p[k];if(typeof v==="number"&&!isFinite(v)){p[k]=V22_STAT_DEF[k]!=null?V22_STAT_DEF[k]:0;fixed++;}}
  if(p.hp>p.maxHp)p.hp=p.maxHp;
  if(fixed){V22.statFix=(V22.statFix||0)+fixed;}
  return fixed;
}

/* ======================= v22.2 end-of-level screen ======================= *
   One clean grid for World 1 / World 2 "level done" and the victory screen:
     title + subtitle  ·  boss-loot ribbon  ·  [ RESUMEN | COFRE | PASE DE BATALLA ]  ·  hint  ·  buttons
   Everything is laid out from the safe area, so nothing overlaps at any landscape ratio (16:9 … 21:9) and portrait
   stacks the same cards in one column. Staggered entry (fade + rise), no per-frame allocations beyond a few strings. */
var V22END={t0:0,st:""};
function v22EndK(){return clamp(Math.min(SW/880,SH/400),0.7,1.15);}
function v22EndGeom(){
  var s=layout.safe||{l:0,t:0,r:0,b:0},L=s.l+14,R=SW-s.r-14,T=s.t+6,B=SH-s.b-10,cw=R-L,k=v22EndK(),por=!!layout.isPortrait,g={k:k,L:L,R:R,cw:cw,cx:(L+R)/2,por:por};
  g.titleY=T+24*k;g.subY=g.titleY+25*k;g.ribH=Math.round(24*k);g.ribY=g.subY+23*k;
  g.bh=Math.round(clamp(40*k,34,46));g.bw=Math.round(Math.min(220,(cw-16)/2));g.btnY=B-g.bh;g.hintY=g.btnY-12*k;
  var top=g.ribY+g.ribH/2+12*k,bot=g.hintY-13*k,gap=Math.round(12*k);
  if(!por){
    var cwid=Math.min(260*k,(cw-2*gap)/3),tot=cwid*3+gap*2,x0=g.cx-tot/2,h=Math.min(196*k,bot-top),y=top+Math.max(0,(bot-top-h)*0.5);
    g.cards=[{x:x0,y:y,w:cwid,h:h},{x:x0+cwid+gap,y:y,w:cwid,h:h},{x:x0+2*(cwid+gap),y:y,w:cwid,h:h}];
  }else{
    var w=Math.min(380,cw),ah=bot-top-2*gap,h1=Math.min(150,ah*0.36),h2=Math.min(150,ah*0.36),h3=Math.max(70,Math.min(110,ah-h1-h2)),xx=g.cx-w/2;
    g.cards=[{x:xx,y:top,w:w,h:h1},{x:xx,y:top+h1+gap,w:w,h:h2},{x:xx,y:top+h1+h2+2*gap,w:w,h:h3}];
  }
  return g;
}
function v22Ease(t,d){var u=clamp((t-d)/0.38,0,1);return 1-Math.pow(1-u,3);}
function v22Panel(x,y,w,h,acc,title,k){
  ctx.fillStyle="rgba(0,0,0,0.35)";roundRect(ctx,x+2,y+4,w,h,14);ctx.fill();
  ctx.fillStyle="rgba(16,11,28,0.93)";roundRect(ctx,x,y,w,h,14);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,0.05)";roundRect(ctx,x+3,y+3,w-6,Math.min(26*k,h*0.25),11);ctx.fill();
  ctx.strokeStyle=acc;ctx.lineWidth=2;roundRect(ctx,x,y,w,h,14);ctx.stroke();
  if(title){mText(title,x+14,y+15*k,Math.round(10.5*k),acc,"left","900",2.5);ctx.fillStyle=acc;ctx.globalAlpha*=0.35;ctx.fillRect(x+14,y+27*k,w-28,1);ctx.globalAlpha/=0.35;}
}
function v22FitFont(txt,px,maxW,weight,minPx){ctx.font=(weight||"900")+" "+px+"px system-ui,-apple-system,sans-serif";var w=ctx.measureText(txt).width;return w>maxW?Math.max(minPx||10,Math.floor(px*maxW/w*10)/10):px;}
/* v22.2: shrink to minPx, then ellipsize, so a long value can never run over its label or out of its card */
function v22FitText(txt,px,maxW,weight,minPx){var f=v22FitFont(txt,px,maxW,weight,minPx);ctx.font=(weight||"900")+" "+f+"px system-ui,-apple-system,sans-serif";
  if(ctx.measureText(txt).width<=maxW)return {s:txt,px:f};var t=txt;while(t.length>1&&ctx.measureText(t+"…").width>maxW)t=t.slice(0,-1);return {s:t.replace(/\s+$/,"")+"…",px:f};}
function v22EndData(kind){
  var p=game.player||{},h=game.hell,r=(typeof MENU!=="undefined"&&MENU.lastRun)||null,w2d=!!(h&&h.w2),d={kind:kind,w2:w2d,r:r};
  var hero=(HEROES.filter(function(x){return x.id===p.hero;})[0]||{}).name||"—";
  var tt=(h&&h.doneTime)||game.time||0,mm=Math.floor(tt/60),ss=Math.floor(tt%60);
  if(kind==="victory"){
    d.title="¡VICTORIA!";d.sub="Has sobrevivido a la horda.";d.acc="#69f0ae";d.g=["#e8ffe9","#2ecc71"];d.stroke="#04220f";
    d.rows=[["💀","Bajas",""+(game.kills||0)],["🏆","Puntos",""+(game.score||0)],["🌊","Ronda",(game.wave+1)+"/10"],["⭐","Nivel",""+(p.runLevel||1)],["🦸","Héroe",hero]];
    d.hint="";
  }else{
    d.title=w2d?"¡SEGUNDO MUNDO COMPLETADO!":"¡PRIMER MUNDO COMPLETADO!";
    d.sub=w2d?"El Lugar del Hielo es libre. La horda helada ha caído.":"Has derrotado a Vorgath. El Brazal del Abismo es tuyo.";
    d.acc=w2d?"#4fc3f7":"#ffb300";d.g=w2d?["#ffffff","#4fc3f7"]:["#fff59d","#ffb300"];d.stroke=w2d?"#021226":"#1a0f00";
    d.rows=[["💀","Bajas",""+(game.kills||0)],["⏱","Tiempo",mm+":"+(ss<10?"0":"")+ss],["🦸","Héroe",hero]];
    if(!w2d)d.rows.push(["⚡","Megapoder",p.mega&&typeof MEGA!=="undefined"&&MEGA[p.mega]?MEGA[p.mega].n:"—"]);
    d.hint=w2d?"¡Mundo 3 desbloqueado: El Infierno!":"¡Mundo 2 desbloqueado: El Lugar del Hielo!";
  }
  if(r){if(r.xp)d.rows.push(["✨","XP de cuenta","+"+fmtN(r.xp)]);if(r.coins)d.rows.push(["🪙","Monedas","+"+fmtN(r.coins)]);}
  /* boss loot ribbon */
  var R=typeof YM!=="undefined"?YM.reward:null;
  if(w2d&&R)d.rib="❄ BOTÍN DE YMIR   "+(R.chest?"🌈 Cofre Asombroso   ":R.full?"(ranuras llenas)   ":"")+"💎 +"+R.gems+" gemas";
  else if(!w2d&&kind!=="victory"&&r&&r.gems)d.rib="⚔ BOTÍN DE VORGATH   💎 +"+r.gems+" gemas"+(typeof GEM!=="undefined"&&r.gems>=GEM.vorgathFirst?"   · ¡primera victoria!":"");
  else if(r&&r.lvUp)d.rib="⭐ ¡Cuenta nivel "+r.lvUp+"!";
  d.rainbow=!!(R&&R.chest&&w2d);
  return d;
}
function v22DrawEnd(kind){
  var now=performance.now()/1000,key=kind+"|"+(game.hell&&game.hell.doneTime||0)+"|"+(game.kills||0);
  if(V22END.st!==key){V22END.st=key;V22END.t0=now;}
  var t=kind==="victory"?now-V22END.t0:((game.hell&&game.hell.t)||0),G=v22EndGeom(),k=G.k,D=v22EndData(kind),r=D.r,a=clamp(t/0.5,0,1),i,e;
  /* backdrop */
  ctx.fillStyle="rgba(8,5,16,"+(0.84*a)+")";ctx.fillRect(0,0,SW,SH);
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.3*a;ctx.drawImage(glowSpr(D.w2?"#29b6f6":kind==="victory"?"#2ecc71":"#ffb300"),SW/2-SW*0.45,-SH*0.12,SW*0.9,SH*0.6);ctx.restore();
  ctx.save();
  /* title */
  e=v22Ease(t,0);ctx.globalAlpha=e;
  var pu=t<0.5?1.25-0.25*e:1+0.015*Math.sin(t*3),fs=v22FitFont(D.title,Math.round(Math.min(40,SW*0.05)*Math.min(1.1,k+0.15)),G.cw*0.92);
  ctx.save();ctx.translate(G.cx,G.titleY);ctx.scale(pu,pu);ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
  ctx.font="900 "+fs+"px system-ui,-apple-system,sans-serif";ctx.strokeStyle=D.stroke;ctx.lineWidth=Math.max(5,fs*0.2);ctx.strokeText(D.title,0,0);
  var gr=ctx.createLinearGradient(0,-fs*0.6,0,fs*0.4);gr.addColorStop(0,D.g[0]);gr.addColorStop(1,D.g[1]);ctx.fillStyle=gr;ctx.fillText(D.title,0,0);ctx.restore();
  e=v22Ease(t,0.15);ctx.globalAlpha=e;var sfs=v22FitFont(D.sub,Math.round(13.5*k),G.cw*0.9,"italic 700");
  mText(D.sub,G.cx,G.subY+(1-e)*6,sfs,D.w2?"#b3e5fc":kind==="victory"?"#c8f7d4":"#ffe0b2","center","italic 700",3);
  /* loot ribbon */
  if(D.rib){e=v22Ease(t,0.32);if(e>0){ctx.globalAlpha=e;var rfs=Math.round(12.5*k);ctx.font="900 "+rfs+"px system-ui,-apple-system,sans-serif";
    var rw=Math.min(G.cw,ctx.measureText(D.rib).width+40*k),rx=G.cx-rw/2,ry=G.ribY-G.ribH/2,sc=0.85+0.15*e;
    ctx.save();ctx.translate(G.cx,G.ribY);ctx.scale(sc,sc);ctx.translate(-G.cx,-G.ribY);
    ctx.fillStyle=D.w2?"rgba(4,22,44,0.94)":"rgba(36,20,4,0.94)";roundRect(ctx,rx,ry,rw,G.ribH,G.ribH/2);ctx.fill();
    ctx.strokeStyle=D.rainbow&&typeof rainbowCol==="function"?rainbowCol(now):D.acc;ctx.lineWidth=2;roundRect(ctx,rx,ry,rw,G.ribH,G.ribH/2);ctx.stroke();
    var shp=(now*0.6)%1.8;if(shp<1){ctx.save();ctx.beginPath();roundRect(ctx,rx,ry,rw,G.ribH,G.ribH/2);ctx.clip();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.35*e;var sx=rx+shp*rw*1.2-rw*0.1;ctx.fillStyle="rgba(255,255,255,0.5)";ctx.beginPath();ctx.moveTo(sx,ry);ctx.lineTo(sx+14*k,ry);ctx.lineTo(sx+4*k,ry+G.ribH);ctx.lineTo(sx-10*k,ry+G.ribH);ctx.fill();ctx.restore();}
    mText(D.rib,G.cx,G.ribY+1,v22FitFont(D.rib,rfs,rw-24),"#fff8e1","center","900",0);ctx.restore();}}
  /* cards */
  var C=G.cards,order=G.por?[0,1,2]:[0,1,2],names=["stats","chest","pass"];
  for(i=0;i<3;i++){var c=C[order[i]],d0=0.45+i*0.12;e=v22Ease(t,d0);if(e<=0)continue;
    ctx.save();ctx.globalAlpha=e;ctx.translate(0,(1-e)*18*k);
    if(names[i]==="stats")v22StatsCard(c,D,k);else if(names[i]==="chest")v22ChestCard(c,D,k,t-d0);else v22PassCard(c,D,k,t-d0);
    ctx.restore();}
  /* hint + buttons */
  e=v22Ease(t,0.85);
  if(D.hint&&e>0){ctx.globalAlpha=e*(0.75+0.25*Math.sin(t*3));mText(D.hint,G.cx,G.hintY,Math.round(12*k),"#ffcc80","center","italic 800",2.5);}
  ctx.globalAlpha=e;
  for(i=0;i<menuBtns.length;i++){var b=menuBtns[i],pri=b.id==="next"||((b.id==="again"||b.id==="retry"||b.id==="play")&&!(typeof bzHasNext==="function"&&bzHasNext()));
    if(typeof v232EndBtn==="function"){v232EndBtn(b,pri,v22FitFont(b.label,Math.round(15*Math.min(1.05,k+0.1)),b.w-16,"900"));continue;}
    ctx.fillStyle="rgba(0,0,0,0.35)";roundRect(ctx,b.x+1,b.y+3,b.w,b.h,12);ctx.fill();
    if(pri){var bg=ctx.createLinearGradient(0,b.y,0,b.y+b.h);bg.addColorStop(0,"#ffd54f");bg.addColorStop(1,"#ff9800");ctx.fillStyle=bg;}else ctx.fillStyle="rgba(255,255,255,0.12)";
    roundRect(ctx,b.x,b.y,b.w,b.h,12);ctx.fill();ctx.strokeStyle=pri?"#5d3a00":"rgba(255,255,255,0.42)";ctx.lineWidth=2;roundRect(ctx,b.x,b.y,b.w,b.h,12);ctx.stroke();
    mText(b.label,b.x+b.w/2,b.y+b.h/2+1,v22FitFont(b.label,Math.round(15*Math.min(1.05,k+0.1)),b.w-16,"900"),pri?"#2a1600":"#fff","center","900",pri?0:2.5);}
  ctx.restore();ctx.textAlign="left";ctx.textBaseline="alphabetic";
  if(kind!=="victory"&&typeof HELL!=="undefined"&&HELL.finWhite){var wa=1-clamp(t/1.2,0,1);if(wa<=0)HELL.finWhite=0;else{ctx.fillStyle="rgba(255,255,255,"+wa+")";ctx.fillRect(0,0,SW,SH);}}
}
function v22StatsCard(c,D,k){
  v22Panel(c.x,c.y,c.w,c.h,D.acc,"RESUMEN",k);
  var rows=D.rows,n=rows.length,top=c.y+34*k,rh=Math.min(24*k,(c.h-top+c.y-8)/n),fs=Math.round(Math.min(13*k,rh*0.62)),i,y;
  for(i=0;i<n;i++){y=top+rh*(i+0.5);
    if(i%2===0){ctx.fillStyle="rgba(255,255,255,0.04)";ctx.fillRect(c.x+8,y-rh/2,c.w-16,rh);}
    mText(rows[i][0],c.x+16,y,fs,"#fff","left","700",0);
    mText(rows[i][1],c.x+20+fs*1.3,y,fs,"#bcb3cc","left","800",0);
    var vw=c.w-(fs*1.3+20)-ctx.measureText(rows[i][1]).width-34,ft=v22FitText(""+rows[i][2],fs,Math.max(24,vw),"900",Math.max(7,fs*0.6));
    mText(ft.s,c.x+c.w-16,y,ft.px,"#fff8e1","right","900",0);}
}
function v22ChestCard(c,D,k,t){
  var r=D.r;
  if(r&&(r.chest||r.chestFull)&&typeof drawEndChest==="function"){
    /* the existing reveal (drop into slot, rays, sfx) inside its own card; its 0.35 s lead-in starts when the card appears */
    drawEndChest(c.x,c.y,c.w,c.h,r);return;
  }
  v22Panel(c.x,c.y,c.w,c.h,"#b39ddb","COFRES",k);
  var ss=Math.min(38*k,(c.w-40)/4),sg=6,sx0=c.x+c.w/2-(ss*4+sg*3)/2,sy=c.y+c.h-ss-14*k,i;
  mText("Sin cofre nuevo esta vez",c.x+c.w/2,c.y+c.h*0.42,Math.round(12*k),"#d1c4e9","center","800",2);
  for(i=0;i<4;i++){var ch=PROF.chests&&PROF.chests[i],xx=sx0+i*(ss+sg);ctx.fillStyle="rgba(0,0,0,0.45)";roundRect(ctx,xx,sy,ss,ss,8);ctx.fill();ctx.strokeStyle="rgba(255,255,255,0.18)";ctx.lineWidth=1.2;roundRect(ctx,xx,sy,ss,ss,8);ctx.stroke();
    if(ch&&typeof chestThumb==="function"){var ti=chestThumb(ch.r,ss*0.8);if(ti)ctx.drawImage(ti,xx+ss/2-ti._w/2,sy+ss/2-ti._h/2,ti._w,ti._h);}}
}
function v22PassCard(c,D,k,t){
  var r=D.r||{},acc="#80d8ff";v22Panel(c.x,c.y,c.w,c.h,acc,"PASE DE BATALLA",k);
  var tier=typeof passTier==="function"?passTier():0,maxT=typeof PASS_TIERS!=="undefined"?PASS_TIERS:30,per=typeof PASS_TIER_XP!=="undefined"?PASS_TIER_XP:100;
  var pr=tier>=maxT?1:clamp(((PROF.pass&&PROF.pass.xp)||0)-tier*per,0,per)/per,u=clamp(t/0.8,0,1),fs=Math.round(13*k);
  /* tier badge */
  var bR=Math.min(22*k,c.h*0.16),bx=c.x+16+bR,by=c.y+34*k+bR+2;
  ctx.fillStyle="rgba(64,196,255,0.16)";ctx.beginPath();ctx.arc(bx,by,bR,0,7);ctx.fill();ctx.strokeStyle=acc;ctx.lineWidth=2;ctx.beginPath();ctx.arc(bx,by,bR,0,7);ctx.stroke();
  mText(""+tier,bx,by-1,Math.round(bR*0.85),"#ffe08a","center","900",3);mText("NIVEL",bx,by+bR+8*k,Math.round(8.5*k),"#9fd8f5","center","900",2);
  var tx=bx+bR+12*k,tw=c.x+c.w-16-tx;
  mText("🎖️ +"+fmtN(Math.round((r.pxp||0)*u))+" XP",tx,by-9*k,v22FitFont("🎖️ +"+fmtN(r.pxp||0)+" XP",fs+1,tw,"900"),"#fff","left","900",0);
  if(typeof mBar==="function")mBar(tx,by+3*k,tw,Math.max(7,9*k),pr*u,"#40c4ff");
  mText(tier>=maxT?"¡Pase completo!":Math.round(pr*100)+"% al nivel "+(tier+1),tx,by+21*k,Math.round(10*k),"#b3e5fc","left","800",0);
  var ly=by+bR+26*k,lines=[];
  if(r.gems)lines.push(["💎 +"+r.gems+" gema"+(r.gems>1?"s":"")+" de la partida","#80deea"]);
  if(r.lvUp)lines.push(["⭐ ¡Cuenta nivel "+r.lvUp+"!","#ffe082"]);
  for(var i=0;i<lines.length&&ly+i*16*k<c.y+c.h-8;i++)mText(lines[i][0],c.x+16,ly+i*17*k,v22FitFont(lines[i][0],fs,c.w-32,"900"),lines[i][1],"left","900",0);
}
(function(){
  /* the redesigned screen replaces the stacked overlays (base panel + gems text + pass card + chest card + Ymir pill) */
  drawLevelDone=function(){v22DrawEnd("level_done");};
  if(typeof drawEndScreen==="function"){var _de=drawEndScreen;drawEndScreen=function(won){if(won){layoutMenuButtons();v22DrawEnd("victory");return;}return _de.apply(this,arguments);};}
  if(typeof drawRunRewards==="function"){var _rr=drawRunRewards;drawRunRewards=function(){if(game&&game.state==="victory")return;return _rr.apply(this,arguments);};}
  var _lm=layoutMenuButtons;
  layoutMenuButtons=function(){
    _lm.apply(this,arguments);
    if(game&&(game.state==="level_done"||game.state==="victory")&&menuBtns&&menuBtns.length){
      var G=v22EndGeom(),n=menuBtns.length,gap=14,bw=Math.min(G.bw,(G.cw-gap*(n-1))/n),tot=bw*n+gap*(n-1),x0=G.cx-tot/2;
      for(var i=0;i<n;i++){var b=menuBtns[i];b.x=x0+i*(bw+gap);b.y=G.btnY;b.w=bw;b.h=G.bh;}
    }
  };
  window.addEventListener("resize",function(){try{if(game&&(game.state==="level_done"||game.state==="victory"))setTimeout(layoutMenuButtons,60);}catch(e){}});
})();

/* ======================= v22.2 gameplay audio hooks ======================= */
var V22_HERO_SND={classic:{hurt:1.0,step:1.0,pw:1.0,lay:"sx_tr_revolver"},trueno:{hurt:1.1,step:1.08,pw:1.25,lay:"sx_zap"},mr:{hurt:0.93,step:1.05,pw:0.92,lay:"sx_swish"},
  gompa:{hurt:0.8,step:0.78,pw:0.72,lay:"sx_punch"},neizan:{hurt:1.15,step:1.0,pw:0.85,lay:"sx_tr_neizan"}};
function v22HeroSnd(p){return (p&&V22_HERO_SND[p.hero])||V22_HERO_SND.classic;}
(function(){
  var _sfx=sfx;
  sfx=function(name,extra){
    /* per-hero hurt voice: same recording, each hero at its own pitch (+-3 % variation) */
    if(name==="hurt"&&game&&game.player&&game.state==="playing"&&typeof playSfxBuf==="function"&&audio&&audio.sfxBuf&&audio.sfxBuf.hurt){
      var H=v22HeroSnd(game.player);playSfxBuf("hurt",typeof extra==="number"?extra:0.85,H.hurt*(1+(sfxRand()-0.5)*0.06));return;}
    return _sfx.apply(this,arguments);
  };
  var _sz=spawnZombie;
  spawnZombie=function(type,x,y,wave,elite){var z=_sz.apply(this,arguments);try{if(z&&z.elite&&game&&game.state==="playing")sfx("sx_elite",0.6);}catch(e){}return z;};
  var _uo=upgradeOpened;
  upgradeOpened=function(){var r=_uo.apply(this,arguments);try{sfx("sx_open",0.55);}catch(e){}return r;};
})();
function v22AudioTick(dt){
  var p=game&&game.player;if(!p||game.state!=="playing"||typeof playSfxBuf!=="function")return;
  /* soft footsteps: one tick every ~34 world units walked (Gompa heavier, all quiet) */
  if(p._v22lx==null){p._v22lx=p.x;p._v22ly=p.y;p._v22st=0;}
  var d=Math.hypot(p.x-p._v22lx,p.y-p._v22ly);p._v22lx=p.x;p._v22ly=p.y;
  if(d>0.2&&d<40){p._v22st+=d;if(p._v22st>34){p._v22st=0;var H=v22HeroSnd(p);if(audio&&audio.ctx)playSfxBuf("sx_step",(p.hero==="gompa"?0.16:0.1)*(typeof WORLD!=="undefined"&&WORLD.cur===2?0.85:1),H.step*(1+(sfxRand()-0.5)*0.12));}}
  /* hero ability: the super bar emptying = ability fired -> per-hero power whoosh + its signature layer */
  var sp=p.super||0;if(p._v22sp!=null&&p._v22sp>=superCost(p)*0.98&&sp<p._v22sp*0.25&&audio&&audio.ctx){var Hs=v22HeroSnd(p);playSfxBuf("sx_power",0.6,Hs.pw);playSfxBuf(Hs.lay,0.5,Hs.pw);}
  p._v22sp=sp;
}
(function(){var _uz=updateZombies;updateZombies=function(dt){var r=_uz.apply(this,arguments);try{v22AudioTick(dt);}catch(e){}return r;};})();

/* ---------- save: profile v7 (master volume), versioned with a backup of the v6 profile ---------- */
PROF_DEF.v=7;PROF_DEF.set.master=1;
function profMigrate7(p){
  if(!p)return p;
  if((p.v|0)<7){
    /* backup = the v6 save exactly as stored before this page loaded (falls back to the loaded copy) */
    try{var raw=BZ_PROF_RAW?JSON.parse(BZ_PROF_RAW):null;if(!localStorage.getItem("bz_profile_v6_backup"))lsSet("bz_profile_v6_backup",raw&&(raw.v|0)===6?raw:JSON.parse(JSON.stringify(p)));}catch(e){}
    p.set=p.set&&typeof p.set==="object"?p.set:{};
    if(!(p.set.master>=0&&p.set.master<=1))p.set.master=1;
    p.v=7;p._migratedFrom6=Date.now();
  }
  if(!p.set)p.set={};if(!(p.set.master>=0&&p.set.master<=1))p.set.master=1;
  return p;
}
PROF=profMigrate7(PROF);profSave();
(function(){var _pl=profLoad;profLoad=function(){_pl();PROF=profMigrate7(PROF);return PROF;};})();
try{if(typeof applyAudioLevels==="function")applyAudioLevels();}catch(e){}
