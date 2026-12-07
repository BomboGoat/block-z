/* v24.1 — TEXTURE PASS. Painted ground is never replaced: everything here is cached sprites/overlays drawn on top.
   1) textured HUD panels (hudGlass / panel): brushed dark glass, noise grain, bevel rim, world accent edge, rivets — cached per size
   2) glossy HP / XP / boss bars with segment ticks
   3) living ground overlays, sampled once from the painted map: water glints (W1/W2), lava heat + bubbles (W3),
      cloud sparkle and crystal glints (W4). Gated by the gfx governor (g24Q) so Auto drops them first on slow phones. */
var TX={c:{},n:0,noise:null,acc:{1:"#ffd54f",2:"#81d4fa",3:"#ff8a50",4:"#e1bee7",5:"#ff5252"},pts:null,ptsKey:null,glint:null,lava:null,on:1};
function txW(){try{return typeof g24W==="function"?g24W():((typeof WORLD!=="undefined"&&WORLD.cur)|0)||1;}catch(e){return 1;}}
function txDpr(){try{return Math.min(2,ctx.getTransform().a||1);}catch(e){return 1;}}
function txNoise(){if(TX.noise)return TX.noise;var c=document.createElement("canvas");c.width=c.height=64;var g=c.getContext("2d"),d=g.createImageData(64,64),i,s=1234567;
  for(i=0;i<64*64;i++){s=(s*1103515245+12345)&0x7fffffff;var v=(s>>16)&255,str=((i%64)+((i/64)|0)*0.25)%7<1?18:0;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v>128?255:0;d.data[i*4+3]=(Math.abs(v-128)>>3)+str;}
  g.putImageData(d,0,0);TX.noise=c;return c;}
function txPanelSpr(w,h,r,acc,tone){
  var dpr=txDpr(),k=(w|0)+"x"+(h|0)+"r"+(r|0)+acc+tone+dpr;var c=TX.c[k];if(c)return c;
  if(TX.n>160){TX.c={};TX.n=0;}TX.n++;
  var pad=4;c=document.createElement("canvas");c.width=Math.ceil((w+pad*2)*dpr);c.height=Math.ceil((h+pad*2)*dpr);var g=c.getContext("2d");g.scale(dpr,dpr);g.translate(pad,pad);
  /* body */
  var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,tone?"rgba(40,32,26,0.9)":"rgba(30,34,50,0.88)");gr.addColorStop(0.5,tone?"rgba(22,16,12,0.9)":"rgba(14,16,26,0.86)");gr.addColorStop(1,tone?"rgba(12,8,6,0.92)":"rgba(6,7,12,0.9)");
  g.save();g.shadowColor="rgba(0,0,0,0.5)";g.shadowBlur=4;g.shadowOffsetY=1.5;g.fillStyle=gr;roundRect(g,0,0,w,h,r);g.fill();g.restore();
  g.save();roundRect(g,0,0,w,h,r);g.clip();
  g.globalAlpha=0.55;g.fillStyle=g.createPattern(txNoise(),"repeat");g.fillRect(0,0,w,h);g.globalAlpha=1;
  /* glass sheen (upper third) + faint diagonal light */
  var sh=g.createLinearGradient(0,0,0,h*0.5);sh.addColorStop(0,"rgba(255,255,255,0.13)");sh.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=sh;g.fillRect(0,0,w,h*0.5);
  var dg=g.createLinearGradient(0,0,w,h);dg.addColorStop(0,"rgba(255,255,255,0)");dg.addColorStop(0.45,"rgba(255,255,255,0.05)");dg.addColorStop(0.5,"rgba(255,255,255,0)");g.fillStyle=dg;g.fillRect(0,0,w,h);
  /* accent edge along the top */
  var ag=g.createLinearGradient(0,0,w,0);ag.addColorStop(0,"rgba(255,255,255,0)");ag.addColorStop(0.2,acc);ag.addColorStop(0.8,acc);ag.addColorStop(1,"rgba(255,255,255,0)");g.globalAlpha=0.85;g.fillStyle=ag;g.fillRect(r*0.6,0,w-r*1.2,1.6);g.globalAlpha=1;
  g.restore();
  /* bevel rim */
  g.lineWidth=1.4;g.strokeStyle="rgba(0,0,0,0.75)";roundRect(g,0,0,w,h,r);g.stroke();
  g.lineWidth=1;g.strokeStyle="rgba(255,255,255,0.16)";roundRect(g,1.3,1.3,w-2.6,h-2.6,Math.max(1,r-1.3));g.stroke();
  /* rivets */
  if(h>=40&&w>=60){var rv=[[5,5],[w-5,5],[5,h-5],[w-5,h-5]],i;for(i=0;i<4;i++){var rg=g.createRadialGradient(rv[i][0]-0.5,rv[i][1]-0.5,0.2,rv[i][0],rv[i][1],1.8);rg.addColorStop(0,"rgba(255,255,255,0.75)");rg.addColorStop(1,"rgba(120,120,130,0.25)");g.fillStyle=rg;g.beginPath();g.arc(rv[i][0],rv[i][1],1.7,0,6.283);g.fill();}}
  c._p=pad;TX.c[k]=c;return c;}
function txPanel(x,y,w,h,r,tone){if(w<4||h<4)return 0;var c=txPanelSpr(w,h,r||8,TX.acc[txW()]||"#ffd54f",tone|0);ctx.drawImage(c,x-c._p,y-c._p,w+c._p*2,h+c._p*2);return 1;}
/* glossy bar overlay: sheen + ticks */
function txBarGloss(x,y,w,h,ticks){ctx.save();roundRect(ctx,x,y,w,h,h/2);ctx.clip();
  var g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"rgba(255,255,255,0.42)");g.addColorStop(0.45,"rgba(255,255,255,0.06)");g.addColorStop(0.55,"rgba(0,0,0,0.05)");g.addColorStop(1,"rgba(0,0,0,0.22)");ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  if(ticks){ctx.fillStyle="rgba(0,0,0,0.28)";for(var i=1;i<ticks;i++)ctx.fillRect(x+w*i/ticks-0.5,y+1,1,h-2);}
  ctx.restore();}
/* enemy HP bars (tanks, armored, mini-bosses): framed, gradient fill, gloss, quarter ticks */
function txEnemyBar(x,y,w,h,f){f=f<0?0:f>1?1:f;var r=h/2;
  ctx.fillStyle="rgba(0,0,0,0.7)";roundRect(ctx,x-1.2,y-1.2,w+2.4,h+2.4,r+1.2);ctx.fill();
  ctx.fillStyle="#3a0b0b";roundRect(ctx,x,y,w,h,r);ctx.fill();
  if(f>0){var g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,f>0.35?"#ff7a6b":"#ffb74d");g.addColorStop(1,f>0.35?"#c62828":"#e65100");ctx.fillStyle=g;roundRect(ctx,x,y,Math.max(h,w*f),h,r);ctx.fill();}
  ctx.fillStyle="rgba(255,255,255,0.35)";ctx.fillRect(x+r,y+0.6,Math.max(0,w*f-r*2),h*0.3);
  ctx.fillStyle="rgba(0,0,0,0.35)";for(var i=1;i<4;i++)ctx.fillRect(x+w*i/4-0.5,y+0.5,1,h-1);}
(function(){
  if(typeof hudGlass==="function"){var _hg=hudGlass;hudGlass=function(x,y,w,h,r){if(TX.on&&txPanel(x,y,w,h,r||8,0))return;return _hg.apply(this,arguments);};}
  if(typeof panel==="function"){var _pn=panel;panel=function(x,y,w,h,fill){if(TX.on&&!fill&&txPanel(x,y,w,h,10,0))return;return _pn.apply(this,arguments);};}
  if(typeof drawUIButton==="function"){var _ub=drawUIButton;drawUIButton=function(b){var r=_ub.apply(this,arguments);if(TX.on&&b&&b.w>8)try{ctx.save();roundRect(ctx,b.x,b.y,b.w,b.h,14);ctx.clip();
    var g=ctx.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,"rgba(255,255,255,0.32)");g.addColorStop(0.48,"rgba(255,255,255,0.05)");g.addColorStop(0.52,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,0.2)");ctx.fillStyle=g;ctx.fillRect(b.x,b.y,b.w,b.h);
    ctx.globalAlpha=0.35;ctx.fillStyle=ctx.createPattern(txNoise(),"repeat");ctx.fillRect(b.x,b.y,b.w,b.h);ctx.restore();}catch(e){ctx.restore();}return r;};}
  if(typeof drawHUD==="function"){var _dh=drawHUD;drawHUD=function(){var r=_dh.apply(this,arguments);if(!TX.on)return r;try{
    var p=game.player,s=layout.safe;if(!p)return r;var x=s.l+10,y=s.t+8,w=Math.min(228,SW*0.34),fr=clamp(p.hp/p.maxHp,0,1);
    if(fr>0)txBarGloss(x+10,y+9,Math.max(7,(w-20)*fr),13,0);txBarGloss(x+10,y+9,w-20,13,10);
    var b=game.boss;if(b&&!b.dead&&!b.dying&&game.bossFight&&game.state!=="boss_intro"){var bw=Math.min(360,SW-200),bx=(SW-bw)/2,by=s.t+(game.eventBannerT>0?40:8);
      if(b.isThanos&&typeof HELL!=="undefined"&&HELL.active){bw=Math.min(300,SW-400);bx=(SW-bw)/2;by=SH-s.b-36;}
      if(typeof hudBossLayout==="function"){var BL2=hudBossLayout(b);bx=BL2.bx;by=BL2.by;bw=BL2.bw;}txBarGloss(bx,by+13,bw,9,8);}
  }catch(e){}return r;};}
})();
/* ---------- 3) living ground overlays ---------- */
function txGlintSpr(){if(TX.glint)return TX.glint;var c=document.createElement("canvas");c.width=c.height=32;var g=c.getContext("2d"),r=g.createRadialGradient(16,16,0,16,16,16);
  r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(0.18,"rgba(220,245,255,0.7)");r.addColorStop(1,"rgba(160,220,255,0)");g.fillStyle=r;g.fillRect(0,0,32,32);
  g.fillStyle="rgba(255,255,255,0.9)";g.beginPath();g.moveTo(16,1);g.lineTo(17.2,16);g.lineTo(16,31);g.lineTo(14.8,16);g.closePath();g.fill();g.beginPath();g.moveTo(1,16);g.lineTo(16,14.9);g.lineTo(31,16);g.lineTo(16,17.1);g.closePath();g.fill();
  TX.glint=c;return c;}
function txLavaSpr(){if(TX.lava)return TX.lava;var c=document.createElement("canvas");c.width=c.height=48;var g=c.getContext("2d"),r=g.createRadialGradient(24,24,0,24,24,24);
  r.addColorStop(0,"rgba(255,236,150,0.95)");r.addColorStop(0.3,"rgba(255,140,40,0.55)");r.addColorStop(1,"rgba(255,60,0,0)");g.fillStyle=r;g.fillRect(0,0,48,48);TX.lava=c;return c;}
/* sample the painted map at cell resolution once per map; keep up to 520 jittered points of the wanted material */
function txBuildPts(){
  var img=typeof arenaImage==="function"?arenaImage():null,D=typeof MAP_DATA!=="undefined"?MAP_DATA:null,w=txW();
  if(!img||!img.width||!D)return null;var key=img.src+"|"+w;if(TX.ptsKey===key)return TX.pts;
  TX.ptsKey=key;TX.pts=[];if(w===5)return TX.pts;
  var GW=138,GH=78,c=document.createElement("canvas");c.width=GW;c.height=GH;var g=c.getContext("2d");
  try{g.drawImage(img,0,0,GW,GH);var d=g.getImageData(0,0,GW,GH).data;}catch(e){return TX.pts;}
  var cand=[],i,j,s=97531;
  function rnd(){s=(s*16807)%2147483647;return s/2147483647;}
  for(j=0;j<GH;j++)for(i=0;i<GW;i++){var o=(j*GW+i)*4,r=d[o],gg=d[o+1],b=d[o+2],t=typeof sampleType==="function"?sampleType(i*8+4,j*8+4):1,m=0;
    if(w===1||w===2){if(b>r+28&&b>gg-6&&r<150&&t!==0)m=1;}            /* water */
    else if(w===3){if(r>190&&gg>60&&gg<200&&b<90&&t!==0)m=2;}         /* lava */
    else if(w===4){if(t!==0&&r>205&&gg>205&&b>215)m=3;                 /* cloud sea */
      else if(t!==0&&b>r+25&&b>170)m=4;}                               /* crystals */
    if(m)cand.push([i*8+rnd()*8,j*8+rnd()*8,m,rnd()*6.283,0.6+rnd()*0.9]);}
  for(i=cand.length-1;i>0;i--){j=(rnd()*(i+1))|0;var tmp=cand[i];cand[i]=cand[j];cand[j]=tmp;}
  TX.pts=cand.slice(0,520);return TX.pts;}
function txDrawGround(){
  if(!TX.on||!game||!game.player||(typeof g24Q==="function"&&g24Q()<1))return;
  var P=txBuildPts();if(!P||!P.length)return;var t=game.time||0,sc=layout.scale,i,n=0,lim=90;
  ctx.save();ctx.globalCompositeOperation="lighter";var gl=txGlintSpr(),lv=txLavaSpr();
  for(i=0;i<P.length&&n<lim;i++){var q=P[i];if(!onScreen(q[0],q[1],20))continue;n++;var s=toScreen(q[0],q[1]),m=q[2],ph=q[3],sp=q[4];
    if(m===1){var a=Math.sin(t*sp*2.2+ph);a=a>0?a*a*a*a:0;if(a<0.04)continue;var z=(3.5+3.5*a)*sc;ctx.globalAlpha=0.6*a;ctx.drawImage(gl,s.x-z,s.y-z*0.7,z*2,z*1.4);}
    else if(m===2){var b=0.5+0.5*Math.sin(t*sp*1.3+ph),z2=(10+8*b)*sc;ctx.globalAlpha=0.16+0.22*b;ctx.drawImage(lv,s.x-z2,s.y-z2*0.6,z2*2,z2*1.2);
      var u=(t*sp*0.3+ph)%1;if(u<0.07&&(i%3)===0){var k=u/0.07;ctx.globalAlpha=0.3*(1-k);ctx.strokeStyle="#ffcc80";ctx.lineWidth=1*sc;ctx.beginPath();ctx.ellipse(s.x,s.y,(2+6*k)*sc,(1+3*k)*sc,0,0,6.283);ctx.stroke();}}
    else if(m===3){var a3=Math.sin(t*sp*1.4+ph);a3=a3>0?a3*a3*a3:0;if(a3<0.05)continue;var z3=(4+4*a3)*sc;ctx.globalAlpha=0.5*a3;ctx.drawImage(gl,s.x-z3,s.y-z3,z3*2,z3*2);}
    else{var a4=Math.sin(t*sp*2.6+ph);a4=a4>0?Math.pow(a4,6):0;if(a4<0.05)continue;var z4=(6+7*a4)*sc;ctx.globalAlpha=0.9*a4;ctx.drawImage(gl,s.x-z4,s.y-z4,z4*2,z4*2);}}
  ctx.restore();TX.drawn=n;}
(function(){if(typeof drawScorches!=="function")return;var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);try{txDrawGround();}catch(e){}return r;};})();
window.__tx={on:function(v){TX.on=v?1:0;},pts:function(){return TX.pts?TX.pts.length:-1;},drawn:function(){return TX.drawn|0;}};
