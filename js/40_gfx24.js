/* v24.0 — GRAPHICS OVERHAUL (all worlds). Everything is layered on top of the existing renderer; the painted ground is
   never touched, map size / dprMax / chunkMul are unchanged. Cost control: every effect uses cached sprites (light
   pools, splats, blurred silhouettes, a baked colour-grade layer), fixed pools and no per-frame allocations beyond the
   engine's own toScreen(). Quality follows the existing Ajustes > Gráficos setting (GFX.q 2 Alta / 1 Media / 0 Baja,
   Auto steps down by measured frame time):
     q2  cast shadows + all lights + projectile bloom + light beams + ragdoll deaths + debris + sparks
     q1  no cast shadows, half the lights, no beams
     q0  only the cheap parts (graded vignette, death falls, decals)
   1) LIGHT: a per-world colour grade (sky light, shade, vignette, soft sun beams) baked once per world + screen size and
      blitted 1:1 (replaces two full-screen gradient fills per frame). Additive light pools for muzzle flashes, every
      projectile (bloom), enemy shots, explosions / novas, kills, lamps, burning wrecks, World 3 vents, Superataques and
      boss wind-ups; they light the ground and every sprite under them.
   2) SHADOWS: a dedicated shadow pass before the y-sorted actors: a soft directional cast shadow (blurred silhouette of
      the real sprite, sheared down-right like the painted trees) for the hero, enemies and bosses.
   3) ANIMATION: ragdoll-style death falls (topple away from the hit with a bounce, slide, then dissolve into ash / ice
      / embers), boss wind-up anticipation (squash + pulsing glow), footstep dust, hit sparks.
   4) VFX: bouncing debris chunks, additive spark streaks and embers, per-world blood / goo / ash decals that fade,
      smoother (noise-based) screen shake, hit-stop on heavy kills and big explosions. */
var G24={on:1,off:{},gov:2,govHi:0,govLo:0,grade:null,gradeK:"",lp:{},spl:{},fl:[],nfl:0,dust:0,stat:{sh:0,li:0}};
/* effect level = min(GFX.q, governor). In "Auto" the governor sheds the new effects as soon as the frame time
   rises above budget (and gives them back after a few calm seconds), so a struggling phone runs like v23.5. */
function g24Q(){if(typeof GFX==="undefined")return 2;var q=GFX.q|0;return GFX.lockQ?q:Math.min(q,G24.gov);}
/* the governor remembers its level between sessions (a weak phone starts light instead of re-learning it every run),
   and steps down faster when frames are clearly over budget */
try{var _g24s=localStorage.getItem("bz_g24gov");if(_g24s!=null&&/^[0-2]$/.test(_g24s))G24.gov=+_g24s;}catch(e){}
function g24GovSave(){try{localStorage.setItem("bz_g24gov",String(G24.gov));}catch(e){}}
function g24Gov(dt){if(typeof GFX==="undefined"||GFX.lockQ){G24.gov=2;return;}var ft=GFX.ft||16;
  if(ft>20){G24.govHi+=dt;G24.govLo=0;if(G24.govHi>(ft>26?0.3:0.8)&&G24.gov>0){G24.gov--;G24.govHi=0;g24GovSave();}}
  else if(ft<17.6){G24.govLo+=dt;G24.govHi=0;if(G24.govLo>4&&G24.gov<2){G24.gov++;G24.govLo=0;g24GovSave();}}
  else{G24.govHi=0;G24.govLo=0;}}
function g24W(){var w=(typeof WORLD!=="undefined"&&WORLD.cur)|0;if(typeof HELL!=="undefined"&&HELL.active)return 5;return w||1;}
/* ---------- cached sprites ---------- */
function g24LightSpr(col){
  var c=G24.lp[col];if(c)return c;
  c=document.createElement("canvas");c.width=c.height=64;var g=c.getContext("2d"),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,hexA(col,0.9));gr.addColorStop(0.3,hexA(col,0.45));gr.addColorStop(0.65,hexA(col,0.12));gr.addColorStop(1,hexA(col,0));
  g.fillStyle=gr;g.fillRect(0,0,64,64);G24.lp[col]=c;return c;
}
function g24Dark(img){
  if(!img)return null;var c=img._g24sh;if(c)return c;
  var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;if(!(iw>0&&ih>0))return null;
  /* quarter-size silhouette: stretched back up it reads as a soft shadow (no ctx.filter needed, works on iOS) */
  var w=Math.max(8,(iw/5)|0),h=Math.max(8,(ih/5)|0);
  c=document.createElement("canvas");c.width=w+4;c.height=h+4;var g=c.getContext("2d");
  g.drawImage(img,2,2,w,h);g.globalCompositeOperation="source-in";g.fillStyle="#0a0c06";g.fillRect(0,0,w+4,h+4);
  try{img._g24sh=c;}catch(e){return null;}return c;
}
function g24Splat(col,v){
  var k=col+v,c=G24.spl[k];if(c)return c;
  c=document.createElement("canvas");c.width=c.height=48;var g=c.getContext("2d"),r=seeded(v*977+col.length*31),i;
  g.fillStyle=col;g.globalAlpha=0.9;g.beginPath();g.ellipse(24,24,11+r()*4,9+r()*3,r()*3,0,7);g.fill();
  for(i=0;i<9;i++){var a=r()*6.28,d=8+r()*13,s=1.2+r()*3.6;g.globalAlpha=0.55+r()*0.4;g.beginPath();g.ellipse(24+Math.cos(a)*d,24+Math.sin(a)*d,s,s*0.8,a,0,7);g.fill();}
  g.globalAlpha=0.35;g.fillStyle="#000";g.beginPath();g.ellipse(22,22,5,4,0,0,7);g.fill();
  G24.spl[k]=c;return c;
}
/* ---------- 1) colour grade + vignette + sun beams, baked ---------- */
var G24_GRADE={
  1:{top:"rgba(255,214,150,0.07)",bot:"rgba(14,26,54,0.13)",vig:0.24,beam:"rgba(255,236,190,0.075)",tint:"rgba(28,10,6,0.035)"},
  2:{top:"rgba(210,236,255,0.08)",bot:"rgba(8,26,70,0.16)",vig:0.26,beam:"rgba(220,240,255,0.06)",tint:"rgba(6,24,58,0.05)"},
  3:{top:"rgba(20,0,0,0.20)",bot:"rgba(255,70,0,0.07)",vig:0.34,beam:null,tint:"rgba(60,6,0,0.05)"},
  4:{top:"rgba(255,248,230,0.10)",bot:"rgba(120,90,200,0.08)",vig:0.12,beam:"rgba(255,250,235,0.09)",tint:"rgba(255,220,240,0.03)"},
  5:{top:"rgba(10,0,20,0.18)",bot:"rgba(120,0,20,0.08)",vig:0.32,beam:null,tint:"rgba(30,0,10,0.05)"}
};
function g24Grade(){
  var M=ctx.getTransform();if(!(canvas&&canvas.width>0)||M.b!==0||M.c!==0||M.e!==0||M.f!==0)return null;
  var w=g24W(),q=g24Q(),k=w+"_"+q+"_"+canvas.width+"x"+canvas.height+"_"+SW+"x"+SH;
  if(G24.gradeK===k&&G24.grade)return G24.grade;
  var D=G24_GRADE[w]||G24_GRADE[1],c=G24.grade||document.createElement("canvas");c.width=canvas.width;c.height=canvas.height;
  var g=c.getContext("2d");g.setTransform(M.a,0,0,M.d,0,0);g.clearRect(0,0,SW,SH);
  g.fillStyle=D.tint;g.fillRect(0,0,SW,SH);
  var lg2=g.createLinearGradient(0,0,SW*0.35,SH);lg2.addColorStop(0,D.top);lg2.addColorStop(0.55,"rgba(0,0,0,0)");lg2.addColorStop(1,D.bot);g.fillStyle=lg2;g.fillRect(0,0,SW,SH);
  if(D.beam&&q>=2){
    var i,r=seeded(w*131+7);g.save();g.globalCompositeOperation="lighter";
    for(i=0;i<5;i++){var x0=SW*(-0.15+i*0.26+r()*0.08),bw=SW*(0.05+r()*0.07),gr=g.createLinearGradient(x0,0,x0+SH*0.55,SH);
      gr.addColorStop(0,D.beam);gr.addColorStop(0.6,D.beam.replace(/[\d.]+\)$/,"0.02)"));gr.addColorStop(1,"rgba(0,0,0,0)");
      g.fillStyle=gr;g.beginPath();g.moveTo(x0,0);g.lineTo(x0+bw,0);g.lineTo(x0+bw+SH*0.55,SH);g.lineTo(x0+SH*0.55-bw*0.4,SH);g.closePath();g.fill();}
    g.restore();
  }
  var vg=g.createRadialGradient(SW/2,SH/2,Math.min(SW,SH)*0.32,SW/2,SH/2,Math.max(SW,SH)*0.74);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(0.7,"rgba(0,0,0,"+(D.vig*0.45)+")");vg.addColorStop(1,"rgba(0,0,0,"+D.vig+")");
  g.fillStyle=vg;g.fillRect(0,0,SW,SH);
  G24.grade=c;G24.gradeK=k;return c;
}
(function(){
  var _dv=drawVignette;
  drawVignette=function(){
    if(!game||!G24.on||!(game.player)||(typeof MENU_ST!=="undefined"&&MENU_ST[game.state]))return _dv.apply(this,arguments);
    if(G24.off.grade||g24Q()<1)return _dv.apply(this,arguments);
    var c=g24Grade();if(!c)return _dv.apply(this,arguments);
    var M=ctx.getTransform();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,0,0);ctx.setTransform(M);
  };
})();
/* ---------- flash lights (pooled) ---------- */
function g24Flash(x,y,r,col,life){
  if(!G24.on||g24Q()<1)return;var f=G24.fl[G24.nfl%24];if(!f){f={};G24.fl[G24.nfl%24]=f;}G24.nfl++;
  f.x=x;f.y=y;f.r=r;f.col=col;f.life=f.max=life||0.25;
}
/* lights are accumulated in a 1/3-res buffer and composited once: the cost no longer grows with the number/size of lights (fill-rate bound on phones) */
var G24L={c:null,g:null,s:1/3};
function g24LightAt(sx,sy,r,col,a){if(a<=0.01||r<1)return;var g=G24L.g,s=G24L.s;if(!g)return;g.globalAlpha=a>1?1:a;g.drawImage(g24LightSpr(col),(sx-r)*s,(sy-r)*s,r*2*s,r*2*s);G24.stat.li++;}
/* ---------- the light pass (replaces drawLighting: same call site, no dusk fill — the grade layer does that) ---------- */
drawLighting=function(){
  if(!game||G24.off.li)return;var q=g24Q();if(q<1)return;
  var sc=layout.scale,t=game.time||0,i,s,o,fk,p=game.player,w=g24W(),n=0,cap=q>=2?60:24;G24.stat.li=0;
  var bw=Math.ceil(SW*G24L.s)+2,bh=Math.ceil(SH*G24L.s)+2;
  if(!G24L.c){G24L.c=document.createElement("canvas");}
  if(G24L.c.width!==bw||G24L.c.height!==bh){G24L.c.width=bw;G24L.c.height=bh;G24L.g=G24L.c.getContext("2d");}
  if(!G24L.g)G24L.g=G24L.c.getContext("2d");
  var LG=G24L.g;LG.setTransform(1,0,0,1,0,0);LG.globalCompositeOperation="source-over";LG.globalAlpha=1;LG.clearRect(0,0,bw,bh);LG.globalCompositeOperation="lighter";
  ctx.globalCompositeOperation="lighter";
  if(map&&map.lamps)for(i=0;i<map.lamps.length;i++){o=map.lamps[i];if(o.dead||!onScreen(o.x,o.y,80))continue;s=toScreen(o.x+o.w/2,o.y+o.d/2);fk=0.55+0.25*Math.sin(t*7+o.x*0.05);g24LightAt(s.x,s.y-6*sc,48*sc,"#ffb74d",0.32*fk);}
  if(map&&map.solids)for(i=0;i<map.solids.length;i++){o=map.solids[i];if(!o.burn&&!o.wreck)continue;if(!onScreen(o.x,o.y,60))continue;s=toScreen(o.x+o.w/2,o.y+o.d/2);fk=0.5+0.4*Math.sin(t*11+o.x);g24LightAt(s.x,s.y,56*sc,"#ff8f00",0.5*fk);}
  if(p){
    /* muzzle flash: core + a warm pool on the ground that lights the hero and anyone close */
    if(p.muzzle>0){var hs=p._handSx!=null?{x:p._handSx,y:p._handSy}:null;if(!hs){hs=toScreen(p.x,p.y);hs.y-=22*sc;}
      var ma=Math.min(1,p.muzzle*7);if(typeof ensureMuzzleSpr==="function"){var msz=14*sc;ctx.globalAlpha=0.22*ma;ctx.drawImage(ensureMuzzleSpr(),hs.x-msz,hs.y-msz,msz*2,msz*2);}
      var ps=toScreen(p.x,p.y);g24LightAt((ps.x+hs.x)/2,(ps.y+hs.y)/2,70*sc,"#ffcc66",0.30*ma);}
    /* Superataques glow */
    var sup=0,scol="#ffffff";
    if(p.laserT>0){sup=1;scol="#64b5f6";}else if(p.giantT>0||p.gRoarT>0){sup=0.8;scol="#ffab40";}else if(p.miniT>0){sup=0.55;scol="#ffd740";}else if(p.superFx>0||p.ultT>0){sup=0.8;scol="#e1bee7";}
    if(sup>0){s=toScreen(p.x,p.y);g24LightAt(s.x,s.y-14*sc,(110+Math.sin(t*14)*8)*sc,scol,0.38*sup);}
    if(p.boltFlash>0){s=toScreen(p.x,p.y);g24LightAt(s.x,s.y-20*sc,80*sc,"#82b1ff",0.5*clamp(p.boltFlash/0.16,0,1));}
  }
  /* projectile bloom: every bullet / enemy shot carries a small light */
  if(q>=1&&game.bullets)for(i=0;i<game.bullets.length&&n<cap;i++){o=game.bullets[i];if(!onScreen(o.x,o.y,20))continue;s=toScreen(o.x,o.y);if(o.lift)s.y-=o.lift;
    var bc=o.knife?"#ff7043":o.bell?"#b0bec5":o.cannon||o.gl||o.expl?"#ffab40":o.laser||o.bolt?"#82b1ff":"#ffd54f",br=(o.cannon||o.gl?34:o.bell?14:18)*sc;
    g24LightAt(s.x,s.y,br,bc,o.bell?0.12:0.42);if(q>=2&&!o.bell)g24LightAt(s.x,s.y+10*sc,br*1.6,bc,0.10);n++;}
  if(game.projectiles)for(i=0;i<game.projectiles.length&&n<cap;i++){o=game.projectiles[i];if(!onScreen(o.x,o.y,30))continue;s=toScreen(o.x,o.y);if(o.lift)s.y-=o.lift;g24LightAt(s.x,s.y,24*sc,o.col||(w===3?"#ff6d00":w===2?"#80d8ff":"#c6ff00"),0.45);n++;}
  if(game.novas)for(i=0;i<game.novas.length;i++){o=game.novas[i];if(!onScreen(o.x,o.y,(o.r||40)+40))continue;s=toScreen(o.x,o.y);var na=clamp(o.life/(o.maxLife||0.3),0,1);g24LightAt(s.x,s.y,((o.r||40)*1.5+30)*sc,"#ffcc80",0.55*na);}
  for(i=0;i<G24.fl.length;i++){o=G24.fl[i];if(!o||o.life<=0)continue;if(!onScreen(o.x,o.y,o.r+40))continue;s=toScreen(o.x,o.y);var fa=o.life/o.max;g24LightAt(s.x,s.y,o.r*sc*(1.2-0.2*fa),o.col,0.42*fa*fa);}
  /* World 3 vents breathe orange light; telegraphs flare */
  if(w===3&&typeof W3!=="undefined"&&W3.vents&&q>=1)for(i=0;i<W3.vents.length;i++){o=W3.vents[i];if(!o||!onScreen(o.x,o.y,60))continue;s=toScreen(o.x,o.y);var vt=o.tele>0?1:o.fire>0?1.4:0.35+0.12*Math.sin(t*2.3+i);g24LightAt(s.x,s.y,(46+20*vt)*sc,"#ff6d00",0.22*vt);}
  /* boss wind-ups glow */
  if(game.zombies)for(i=0;i<game.zombies.length;i++){o=game.zombies[i];if(!o.isBoss||o.dead||o.dying)continue;if(!(o.windup||o.windupT>0||o.tele>0||o.charge>0))continue;if(!onScreen(o.x,o.y,120))continue;s=toScreen(o.x,o.y);g24LightAt(s.x,s.y-10*sc,(90+20*Math.sin(t*18))*sc,w===2?"#80d8ff":"#ff5252",0.35);}
  if(G24.stat.li>0){ctx.globalAlpha=1;ctx.drawImage(G24L.c,0,0,bw/G24L.s,bh/G24L.s);}
  ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
};
/* ---------- 2) shadow pass ---------- */
var G24_SUN={c:-0.5,d:-0.22,a:0.36};
function g24CastShadow(e,s,H,a,flip){
  var sh=g24Dark(e.img);if(!sh)return;var m=e.meta,fx=m.fx!=null?m.fx:0.5,fy=m.fy!=null?m.fy:1,W=H*(m.w/m.h);
  ctx.save();ctx.globalAlpha=a;ctx.transform(flip?-1:1,0,G24_SUN.c,G24_SUN.d,s.x,s.y);
  /* sprite space: feet at (0,0), head at (0,-H); the shear lays the figure on the ground towards the lower right */
  ctx.drawImage(sh,-W*fx,-H*fy,W,H);ctx.restore();G24.stat.sh++;
}
function g24ShadowOf(o,look,ang,lift,isP){
  if(!look||!ART.ready)return;var e=artEntry(look,angDir(ang||0),"walk");
  var s=toScreen(o.x,o.y),sc=layout.scale,H=artTargetH(look,sc)*((isP&&o.scale)||1);
  var a=G24_SUN.a*clamp(1-(lift||0)/40,0.25,1);
  if(o.dying)a*=clamp((o.deathT||0)/0.45,0,1);
  if(e)g24CastShadow(e,s,H,a,e.flip);
  else{var r=(o.r||13)*sc;ctx.save();ctx.globalAlpha=a*0.9;ctx.transform(1,0,G24_SUN.c,G24_SUN.d,s.x,s.y);ctx.drawImage(softShadowSpr(),-r,-H*0.95,r*2,H*0.95);ctx.restore();}
}
function g24ShadowPass(){
  G24.stat.sh=0;if(!G24.on||G24.off.sh||g24Q()<2||!game||!game.player)return;
  if(typeof MENU_ST!=="undefined"&&MENU_ST[game.state])return;if(game.state==="hell_final")return;
  var i,z,p=game.player,zs=game.zombies;
  try{
    if(p&&!p.hidden&&p.hp>0)g24ShadowOf(p,p.look,p.bodyAng!=null?p.bodyAng:(p.faceAng!=null?p.faceAng:(p.facing||p.aimAng)),(p.grabbed?26:0)+(p.airH||0),1);
    if(zs)for(i=0;i<zs.length&&G24.stat.sh<16;i++){z=zs[i];if(z.dead||z.ghost||z.spawnT>0.3)continue;if(!onScreen(z.x,z.y,90))continue;g24ShadowOf(z,z.look,z.aimAng,z.lift||(z.leapT>0?10:0),0);}
    if(typeof YC!=="undefined"&&YC.allies)for(i=0;i<YC.allies.length;i++){z=YC.allies[i];if(z&&!z.down&&onScreen(z.x,z.y,90))g24ShadowOf(z,z.look,z.aimAng||0,0,1);}
  }catch(e){}
  ctx.globalAlpha=1;
}
/* ---------- 3) deaths, wind-ups, dust ---------- */
function g24NoFall(z){return !z||z.isBoss||z.isGorgon||z.demodog||z.bName||z.ghost||z.type==="exploder"||z.explode;}
var G24_ASH={1:["#9ccc65","#6d4c41","#cfd8dc"],2:["#e1f5fe","#b3e5fc","#ffffff"],3:["#ff9100","#ffcc80","#5d4037"],4:["#ffffff","#e1bee7","#fff9c4"],5:["#ff8a80","#b388ff","#37474f"]};
(function(){
  var _kz=killZombie;
  killZombie=function(z){
    var was=z&&!z.dying&&!z.dead;var r=_kz.apply(this,arguments);
    if(!was||!z.dying||!G24.on)return r;
    var w=g24W(),q=g24Q(),busy=game.particles&&game.particles.length>70,i;
    if(!g24NoFall(z)&&q>=1){
      var p=game.player,dx=z._kbx||(p?z.x-p.x:1),dir=dx>=0?1:-1;
      z._g24={dir:dir,sx:(z._kbx||0)*0.12,sy:(z._kby||0)*0.12,emit:0};z.deathT=0.74;
    }
    /* debris + sparks + a flash of light */
    if(q>=1&&!busy){var C=G24_ASH[w]||G24_ASH[1];for(i=0;i<(q>=2?3:2);i++){var d=addParticle(z.x,z.y,C[i%C.length],0.6+Math.random()*0.35,rand(-90,90),rand(-60,60),rand(2.2,4),12);if(d){d.lift=8+Math.random()*10;d.lv=rand(120,260);}}}
    z._g24t=game.time||0;g24Flash(z.x,z.y,z.isBoss?160:44,w===2?"#b3e5fc":w===3?"#ff9100":w===4?"#fff59d":"#ffcc80",z.isBoss?0.6:0.18);
    if((z.type==="tank"||z.type==="armored"||z.elite)&&typeof gfxHitStop==="function")gfxHitStop(0.04,"big");
    return r;
  };
  var _hz=hurtZombie;
  hurtZombie=function(z,dmg,fromX,noChain,opts){
    var ok=z&&!z.dying&&!z.dead&&!z.ghost&&!(opts&&opts.quiet);var r=_hz.apply(this,arguments);
    if(ok&&G24.on&&g24Q()>=1&&game.particles&&game.particles.length<80){
      var p=game.player,a=Math.atan2(z.y-(opts&&opts.fromY!=null?opts.fromY:p.y),z.x-(fromX!=null?fromX:p.x)),i,w=g24W(),col=w===3?"#ffab40":w===2?"#e1f5fe":w===4?"#fff8e1":"#ffe082";
      for(i=0;i<1;i++){var sp=addParticle(z.x,z.y,col,0.16+Math.random()*0.08,Math.cos(a+rand(-0.7,0.7))*rand(260,420),Math.sin(a+rand(-0.7,0.7))*rand(200,320),rand(5,9),11);if(sp)sp.lift=14+Math.random()*12;}
    }
    return r;
  };
  var _ea=explodeAt;
  explodeAt=function(x,y,r){var res=_ea.apply(this,arguments);g24Flash(x,y,(r||70)*1.8,"#ffb74d",0.45);if((r||0)>=70&&typeof gfxHitStop==="function")gfxHitStop(0.035,"big");return res;};
  if(typeof fireSuper==="function"){var _fs=fireSuper;fireSuper=function(p){var r=_fs.apply(this,arguments);try{if(p&&p===game.player)g24Flash(p.x,p.y,170,p.hero==="trueno"?"#82b1ff":p.hero==="mr"?"#ff7043":p.hero==="gompa"?"#ffab40":p.hero==="neizan"?"#ffd740":"#fff59d",0.5);}catch(e){}return r;};}
  var _dz=drawZ;
  drawZ=function(z){
    var F=z._g24;
    if(z.dying&&z.hitFlash>0&&(game.time||0)-(z._g24t||0)>0.08)z.hitFlash=0; /* dying enemies skip update(): end the kill flash here */
    if(z.dying&&F&&G24.on){
      var T=0.74,u=clamp((T-z.deathT)/0.3,0,1),b=u<1?1-Math.pow(1-u,3)+Math.sin(u*Math.PI)*0.12:1,rot=F.dir*1.32*b;
      var s=toScreen(z.x+F.sx*u,z.y+F.sy*u),sc=layout.scale;
      /* contact shadow stays on the ground (unrotated), the body topples over it */
      var fa=clamp(z.deathT/0.45,0,1);ctx.globalAlpha=0.5*fa;ctx.drawImage(softShadowSpr(),s.x-z.r*1.5*sc,s.y-z.r*0.45*sc,z.r*3*sc,z.r*0.9*sc);ctx.globalAlpha=1;
      ctx.save();ctx.translate(s.x,s.y);ctx.rotate(rot);ctx.scale(1,1-0.12*b);ctx.translate(-s.x,-s.y);
      G24.noSh=1;try{_dz.call(this,z);}finally{G24.noSh=0;ctx.restore();}
      /* dissolve: ash / ice / embers rise off the body while it fades */
      if(z.deathT<0.42&&g24Q()>=1&&F.emit<3&&game.particles.length<80){F.emit++;var C=G24_ASH[g24W()]||G24_ASH[1],ex=z.x+F.dir*rand(4,16),ap=addParticle(ex,z.y,C[F.emit%C.length],0.7,rand(-14,14),rand(-8,8),rand(1.6,2.8),13);if(ap)ap.lift=rand(4,14);}
      return;
    }
    if(z.isBoss&&!z.dying&&(z.windup||z.windupT>0||z.tele>0)&&G24.on){
      var s2=toScreen(z.x,z.y),k=0.5+0.5*Math.sin((game.time||0)*22),sq=0.04*k;
      ctx.save();ctx.translate(s2.x,s2.y);ctx.scale(1+sq,1-sq*1.2);ctx.translate(-s2.x,-s2.y);
      try{_dz.call(this,z);}finally{ctx.restore();}return;
    }
    return _dz.apply(this,arguments);
  };
  var _as=drawArtShadow;drawArtShadow=function(){if(G24.noSh)return;return _as.apply(this,arguments);};
  /* footstep dust (world-coloured puffs) */
  var _up=update;
  update=function(dt){
    var r=_up.apply(this,arguments);
    try{
      g24Gov(dt||0.016);for(var i=0;i<G24.fl.length;i++){var f=G24.fl[i];if(f&&f.life>0)f.life-=dt;}
      var p=game&&game.player;
      if(G24.on&&p&&game.state==="playing"&&g24Q()>=1&&(Math.abs(p.vx)+Math.abs(p.vy))>40){
        G24.dust-=dt;if(G24.dust<=0){G24.dust=0.24;var w=g24W(),col=w===2?"#f5fbff":w===3?"#6d5d55":w===4?"#ffffff":"#c8b48a",d=addParticle(p.x+rand(-4,4),p.y+2,col,0.5,-p.vx*0.12+rand(-10,10),rand(-6,6),rand(5,7),8);if(d)d.lift=1;}
      }
    }catch(e){}
    return r;
  };
})();
/* ---------- 4) decals: per-world splats that fade ---------- */
var G24_DEC={1:["#5e1414","#3d5a1e","#4a0c0c"],2:["#4a1020","#3b5f86","#2a0a18"],3:["#1c1210","#3a1a08","#5a2a06"],4:["#b39ddb","#d1c4e9","#90a4ae"],5:["#4a0c0c","#2a0a20","#1a1a1a"]};
addBlood=function(x,y,n){
  if(!game)return;if((typeof W2Z!=="undefined"&&W2Z.icy)||(typeof W3Z!=="undefined"&&W3Z.fire))return; /* keep the W2 ice / W3 fire creatures blood-free (their wrappers sit below this replacement) */if(!game.bloods)game.bloods=[];var i,w=g24W(),C=G24_DEC[w]||G24_DEC[1];n=Math.min(n||3,5);
  var q=g24Q(),lo=q<1;/* Baja: base-sized, short-lived splats (fill cost scales with area on weak GPUs) */
  for(i=0;i<n;i++)game.bloods.push({x:x+rand(-8,8),y:y+rand(-5,5),w:lo?rand(3,6):rand(5,10),life:lo?3.2+rand(0,1.5):7+rand(0,3),maxLife:10,a:rand(0,6.28),c:C[(Math.random()*C.length)|0],v:(Math.random()*6)|0});
  var cap=q>=2?60:q>=1?36:20;if(game.bloods.length>cap)game.bloods.splice(0,game.bloods.length-cap);
};
drawBlood=function(){
  var i,b,s,sc=layout.scale,ys=CFG.YSCALE;if(!game||!game.bloods||G24.off.dec)return;
  for(i=0;i<game.bloods.length;i++){b=game.bloods[i];if(!onScreen(b.x,b.y,30))continue;s=toScreen(b.x,b.y);
    var a=clamp(b.life/2.5,0,1)*0.5,sz=(b.w||5)*sc*(b.w<6.01&&b.life<5?1.15:1.6),spr=g24Splat(b.c||"#5e1414",b.v|0);
    ctx.globalAlpha=a;ctx.drawImage(spr,s.x-sz,s.y-sz*ys,sz*2,sz*2*ys);}
  ctx.globalAlpha=1;
};
/* ---------- particles: new kinds 11 spark streak, 12 bouncing debris, 13 rising ember / ash (drawn additively) ---------- */
function g24PartUpdate(p,dt){
  if(p.kind===12){p.lift=(p.lift||0)+(p.lv||0)*dt;p.lv=(p.lv||0)-900*dt;if(p.lift<0){p.lift=0;p.lv=-(p.lv||0)*0.35;p.vx*=0.55;p.vy*=0.55;if(Math.abs(p.lv)<30)p.lv=0;}p.rot=(p.rot||0)+(p.spin||0)*dt*(p.lift>0?1:0.2);return 1;}
  if(p.kind===13){p.lift=(p.lift||0)+34*dt;p.vx*=0.96;return 1;}
  if(p.kind===11){p.vx*=0.9;p.vy*=0.9;return 1;}
  return 0;
}
function drawParticlesG(){
  var P=game.particles,i,pt,ps,pa,sc=layout.scale,add=0;
  for(i=0;i<P.length;i++){pt=P[i];if(pt.kind===11||pt.kind===13){add++;continue;}ps=toScreen(pt.x,pt.y);if(pt.lift)ps.y-=pt.lift;if(ps.x<-30||ps.y<-30||ps.x>SW+30||ps.y>SH+30)continue;
    pa=clamp(pt.life/(pt.maxLife||0.4),0,1);ctx.globalAlpha=pa;ctx.fillStyle=pt.color;
    if(pt.kind===4){fillEllipse(ctx,ps.x,ps.y,pt.size*sc,pt.size*0.55*sc);}
    else if(pt.kind===7){ctx.save();ctx.translate(ps.x,ps.y);ctx.rotate(pt.rot||0);ctx.fillRect(-2,-1,4,2);ctx.restore();}
    else if(pt.kind===8){ctx.globalAlpha=pa*0.45;fillEllipse(ctx,ps.x,ps.y,pt.size*sc*(1.4-pa),pt.size*0.7*sc);}
    else if(pt.kind===9){ctx.save();ctx.translate(ps.x,ps.y);ctx.rotate(pt.rot||0);ctx.fillRect(-pt.size,0,pt.size*2,1.2);ctx.restore();}
    else if(pt.kind===12){var ds=pt.size*sc;ctx.globalAlpha=Math.min(1,pa*1.5);ctx.fillStyle=pt.color;ctx.save();ctx.translate(ps.x,ps.y);ctx.rotate(pt.rot||0);ctx.fillRect(-ds*0.6,-ds*0.4,ds*1.2,ds*0.8);ctx.restore();}
    else fillEllipse(ctx,ps.x,ps.y,pt.size,pt.size*0.7);}
  if(add){ctx.globalCompositeOperation="lighter";
    for(i=0;i<P.length;i++){pt=P[i];if(pt.kind!==11&&pt.kind!==13)continue;ps=toScreen(pt.x,pt.y);if(pt.lift)ps.y-=pt.lift;if(ps.x<-30||ps.y<-30||ps.x>SW+30||ps.y>SH+30)continue;
      pa=clamp(pt.life/(pt.maxLife||0.4),0,1);
      if(pt.kind===11){var vl=Math.sqrt(pt.vx*pt.vx+pt.vy*pt.vy)||1,L=pt.size*sc*pa;ctx.globalAlpha=pa;ctx.strokeStyle=pt.color;ctx.lineWidth=1.6*sc;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(ps.x,ps.y);ctx.lineTo(ps.x-pt.vx/vl*L,ps.y-pt.vy/vl*L*CFG.YSCALE);ctx.stroke();}
      else{var es=pt.size*sc*(0.7+0.3*Math.sin((game.time||0)*20+i));ctx.globalAlpha=pa*0.9;ctx.drawImage(g24LightSpr(pt.color),ps.x-es*2,ps.y-es*2,es*4,es*4);}}
    ctx.globalCompositeOperation="source-over";}
  ctx.globalAlpha=1;
}
/* ---------- smoother screen shake: two-octave noise instead of white noise (same amplitude envelope) ---------- */
function g24Shake(){if(!game||!(game.shake>0))return;var t=(game.time||0),s=game.shake;
  game.camX+=(Math.sin(t*47.3)*0.6+Math.sin(t*91.7+1.3)*0.4)*s*0.55;game.camY+=(Math.sin(t*53.9+2.1)*0.6+Math.sin(t*83.1+0.4)*0.4)*s*0.55;}
window.__g24=function(){return{q:g24Q(),gov:G24.gov,w:g24W(),sh:G24.stat.sh,li:G24.stat.li,fl:G24.nfl,dec:game&&game.bloods?game.bloods.length:0,on:G24.on};};
