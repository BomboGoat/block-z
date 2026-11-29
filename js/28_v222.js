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
