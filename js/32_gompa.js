/* v23.0 — GOMPA SUPERATAQUE REDESIGN.
   Tap: Gompa plants his feet (rooted), raises both arms and ROARS (scream + arms-up pose), growing while he roars —
   a little less than the old giant (×1.65–1.8 instead of ×2–2.15). When he reaches full size a SHOCKWAVE bursts out:
   it damages and knocks back every zombi around him (pushed with wall sliding, never through walls; bosses take
   half damage and are not moved). While big he stomps as he walks, dealing area damage. Cards still apply:
   Flex plus (bigFlex) widens the wave and stomps and stuns longer; damage cards scale everything via damageMul. */
var GP={ROAR:0.85,BIG:5,SHOCK_R:150,SHOCK_DMG:42,STOMP_R:62,STOMP_DMG:18,PUSH:78};
function gpNum(v,d){return (typeof v==="number"&&isFinite(v))?v:d;}
startGigante=function(p,ang){
  if(!p)return;
  p.giantPreScale=(p.scale&&p.giantT>0)?(p.giantPreScale||1):(p.scale||1);
  p.giantPreR=(p.r&&p.giantT>0)?(p.giantPreR||CFG.PLAYER_R):(p.r||CFG.PLAYER_R);
  p.giantMax=GP.ROAR+GP.BIG;p.giantT=p.giantMax;p.giantLanded=0;p.giantLeapT=0;p.airH=0;p.stompCd=0.25;
  p.gRoarT=GP.ROAR;p.gRootX=p.x;p.gRootY=p.y;p.gShock=0;p.vx=0;p.vy=0;
  p.invuln=Math.max(p.invuln||0,GP.ROAR+0.15);
  shake(5);try{sfx("growl");}catch(e){}try{if(typeof w3Sfx==="function")w3Sfx("w3_roar",0.85);}catch(e){}
  floatText(p.x,p.y-30,"¡GRAAAH!","#ffe0b2");
  GP.fx=GP.fx||[];
};
function gpTarget(p){var pre=gpNum(p.giantPreScale,1);return Math.min(1.8,Math.max(1.65,pre*1.35));}
function gpShockwave(p){
  var R=GP.SHOCK_R*(p.bigFlex?1.2:1),dmg=GP.SHOCK_DMG*gpNum(p.damageMul,1),i,z,d,a,push,k,steps=4;
  for(i=0;i<game.zombies.length;i++){
    z=game.zombies[i];if(!z||z.dead||z.dying)continue;
    d=dist(p.x,p.y,z.x,z.y);if(!(d<R+(z.r||10)))continue;
    var boss=z.isBoss||z.isHome||z.isColossus||z.isGorgon;
    hurtZombie(z,boss?dmg*0.5:dmg,p.x,1,{noCrit:1});
    if(boss)continue;
    z.stun=Math.max(z.stun||0,p.bigFlex?0.75:0.5);
    a=d>0.5?Math.atan2(z.y-p.y,z.x-p.x):Math.random()*6.283;
    push=GP.PUSH*(1-Math.min(1,d/R))+26;if(z.type==="tank"||z.armor)push*=0.6;
    for(k=0;k<steps;k++){var ox=z.x,oy=z.y;moveWithSlide(z,Math.cos(a)*push/steps,Math.sin(a)*push/steps);if(!isFinite(z.x)||!isFinite(z.y)){z.x=ox;z.y=oy;break;}}
  }
  pushNova(p.x,p.y,24,R*2.6,0.5,"#ffcc80");
  GP.fx.push({x:p.x,y:p.y,t:0,R:R});
  shake(12);try{sfx("stomp");}catch(e){}try{sfx("explode",0.5);}catch(e){}
  for(k=0;k<16;k++){var pa=k/16*6.283;addParticle(p.x+Math.cos(pa)*20,p.y+Math.sin(pa)*10,k%2?"#ffcc80":"#bcaaa4",0.45,Math.cos(pa)*240,Math.sin(pa)*130,rand(4,8),3);}
}
updateGigante=function(p,dt){
  if(!p)return;
  if(!(p.giantT>0)){if(p.gRoarT>0)p.gRoarT=0;return;}
  if(p.grabbed||(game&&game.state!=="playing"&&game.state!=="countdown")){stopGigante(p);return;}
  p.giantT-=dt;
  var pre=gpNum(p.giantPreScale,1),target=gpTarget(p),tLeft=Math.max(0,p.giantT),shrink=0.45,sc;
  if(p.gRoarT>0){
    p.gRoarT-=dt;
    /* rooted: undo any movement this frame */
    if(isFinite(p.gRootX)){p.x=p.gRootX;p.y=p.gRootY;}p.vx=0;p.vy=0;
    var u=1-Math.max(0,p.gRoarT)/GP.ROAR,gu=Math.max(0,(u-0.35)/0.65);sc=pre+(target-pre)*gu*gu*(3-2*gu);
    if(Math.random()<0.5)shake(1.5+3*u);
    if(Math.random()<0.4)addParticle(p.x+rand(-14,14),p.y-rand(0,10),"#d7ccc8",0.35,rand(-60,60),rand(-40,-5),rand(3,6),3);
    if(p.gRoarT<=0){p.gRoarT=0;sc=target;gpShockwave(p);p.giantLanded=1;}
  }else if(tLeft<shrink)sc=pre+(target-pre)*Math.max(0,tLeft/shrink);
  else sc=target;
  p.scale=gpNum(sc,pre);p.r=CFG.PLAYER_R*p.scale;
  if(p.giantT<=0){stopGigante(p);return;}
  if(p.gRoarT>0)return;
  p.stompCd=(p.stompCd||0)-dt;
  if(p.stompCd<=0&&Math.abs(p.vx)+Math.abs(p.vy)>24){p.stompCd=0.38;giantSlam(p,GP.STOMP_R*(p.bigFlex?1.15:1)/(p.bigFlex?1.2:1),GP.STOMP_DMG*gpNum(p.damageMul,1),0);}
  if(p.scale>1.45)crushSmallZombies(p);
};
(function(){
  var _sg=stopGigante;stopGigante=function(p){if(p){p.gRoarT=0;}return _sg.apply(this,arguments);};
  /* shockwave ring on the ground */
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);
    if(GP.fx&&GP.fx.length&&game){var sc=layout.scale,ys=CFG.YSCALE,i,f;
      for(i=GP.fx.length-1;i>=0;i--){f=GP.fx[i];f.t+=(game._gpDt||0.016);var u=f.t/0.45;if(u>=1){GP.fx.splice(i,1);continue;}
        var s=toScreen(f.x,f.y),R=f.R*(0.25+0.75*Math.sqrt(u))*sc;ctx.save();ctx.globalAlpha=(1-u)*0.9;ctx.strokeStyle="#ffe0b2";ctx.lineWidth=(10*(1-u)+2)*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,R,R*ys,0,0,7);ctx.stroke();
        ctx.globalAlpha=(1-u)*0.35;ctx.fillStyle="#ffcc80";ctx.beginPath();ctx.ellipse(s.x,s.y,R,R*ys,0,0,7);ctx.fill();ctx.restore();}}
    return r;};
  var _ug=updateGigante;
  if(typeof hellPreUpdate==="function"){var _hp=hellPreUpdate;hellPreUpdate=function(dt){if(game)game._gpDt=dt;return _hp.apply(this,arguments);};}
})();
window.__gp={state:function(){var p=game&&game.player;return p?{roar:p.gRoarT||0,giant:p.giantT||0,scale:p.scale,r:p.r,x:p.x,y:p.y}:null;}};
