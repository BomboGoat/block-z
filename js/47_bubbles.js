/* v24.1 speech bubbles — one renderer for every world (W1–W4, cinematics, boss intros, allies, Wajallo).
   cabBubble(ax,ay,txt,bsc,pop,col,o): (ax,ay) = SCREEN point just above the speaker's head (world pos projected
   with the live camera, so cinematic zoom/pan is included). The body is placed above it, clamped inside the screen
   (and letterbox: o.top/o.bot), the tail always points at the speaker; bubbles drawn in the same frame are stacked
   so they never overlap; if the speaker is off screen an edge marker points at them. o.dark = dark boss style. */
var BZB={t:-1,r:[]};
function bzbWrap(txt,maxW){var w=String(txt).split(" "),out=[],cur="",i;for(i=0;i<w.length;i++){var t=cur?cur+" "+w[i]:w[i];if(ctx.measureText(t).width>maxW&&cur){out.push(cur);cur=w[i];}else cur=t;}if(cur)out.push(cur);return out;}
function bzbHit(a,b){return a.x<b.x+b.w+4&&a.x+a.w+4>b.x&&a.y<b.y+b.h+4&&a.y+a.h+4>b.y;}
function cabBubble(ax,ay,txt,bsc,pop,col,o){
  if(!txt)return;o=o||{};col=col||"#3e2723";pop=pop==null?1:pop;
  var now=performance.now();if(now-BZB.t>6)BZB.r=[];BZB.t=now; /* new frame → forget last frame's boxes */
  var S=layout.safe||{l:0,r:0,t:0,b:0},s=Math.max(0.75,Math.min(1.45,bsc||1)),fs=Math.round(15*s),pad=10*s,tail=12*s,rad=12*s;
  var L=S.l+8,R=SW-S.r-8,T=Math.max(S.t+6,o.top||0),B=Math.min(SH-S.b-6,o.bot||SH);
  ctx.save();ctx.font="800 "+fs+"px system-ui";
  var lines=bzbWrap(txt,Math.min(SW*0.5,330*s)),lh=fs*1.25,tw=0,i;for(i=0;i<lines.length;i++)tw=Math.max(tw,ctx.measureText(lines[i]).width);
  var w=tw+pad*2.2,h=lines.length*lh+pad*1.3;
  /* off-screen speaker → edge marker, the bubble hangs from the marker */
  var fy=o.fy==null?ay:o.fy; /* feet: a tall speaker whose head is above the screen but whose body shows still gets a normal bubble */
  if(ay<T+h+tail&&fy>=T+12)ay=Math.max(ay,Math.min(T+h+tail,fy-6));
  var off=ax<L-4||ax>R+4||ay<T-4||ay>B+30,mx=clamp(ax,L+16*s,R-16*s),my=clamp(ay,T+16*s+h+tail,B-16*s);
  var tx=off?mx:ax,ty=off?my-16*s:ay; /* tail tip */
  var bx=clamp(tx-w/2,L,R-w),by=ty-tail-h,side=0;
  if(by<T){by=T;if(by+h>ty-4){side=tx-L>R-tx?-1:1;bx=side<0?tx-w-tail-6*s:tx+tail+6*s;bx=clamp(bx,L,R-w);by=clamp(ty-h*0.5-10*s,T,B-h);}}
  if(by+h>B)by=B-h;
  var me={x:bx,y:by,w:w,h:h},k,tries=0;
  for(k=0;k<BZB.r.length&&tries<12;k++){var q=BZB.r[k];if(bzbHit(me,q)){tries++;var up=q.y-h-6;if(up>=T)me.y=up;else me.y=q.y+q.h+6;if(me.y+h>B){me.y=clamp(me.y,T,B-h);me.x=clamp(q.x+q.w+6,L,R-w);}k=-1;}}
  bx=me.x;by=me.y;BZB.r.push(me);
  /* tail base on the edge facing the speaker */
  var cx=bx+w/2,cy=by+h/2,dxs=tx-cx,dys=ty-cy,b1x,b1y,b2x,b2y,bw=Math.min(9*s,w*0.2);
  if(Math.abs(dys)*w>=Math.abs(dxs)*h||side===0&&ty>by+h){var ex=clamp(tx,bx+rad+bw,bx+w-rad-bw),ey=ty>cy?by+h:by;b1x=ex-bw;b2x=ex+bw;b1y=b2y=ey;}
  else{var ey2=clamp(ty,by+rad+bw,by+h-rad-bw),ex2=tx>cx?bx+w:bx;b1y=ey2-bw;b2y=ey2+bw;b1x=b2x=ex2;}
  /* pop animation around the tail tip */
  var ps=0.6+0.4*clamp((pop-0.6)/0.4,0,1);ctx.translate(tx,ty);ctx.scale(ps,ps);ctx.translate(-tx,-ty);ctx.globalAlpha=clamp(pop*1.4-0.4,0,1)*(o.alpha==null?1:o.alpha);
  var fill=o.dark?"rgba(20,14,18,0.88)":"#fffdf7",edge=o.dark?"rgba(255,224,130,0.85)":col;
  function shape(){roundRect(ctx,bx,by,w,h,rad);ctx.moveTo(b1x,b1y);ctx.lineTo(tx,ty);ctx.lineTo(b2x,b2y);ctx.closePath();}
  ctx.save();ctx.shadowColor="rgba(0,0,0,0.35)";ctx.shadowBlur=10*s;ctx.shadowOffsetY=3*s;ctx.fillStyle=fill;ctx.beginPath();shape();ctx.fill();ctx.restore();
  ctx.lineWidth=2.4*s;ctx.lineJoin="round";ctx.strokeStyle=edge;ctx.beginPath();roundRect(ctx,bx,by,w,h,rad);ctx.stroke();
  ctx.fillStyle=fill;ctx.beginPath();var ix=(b1x+b2x)/2,iy=(b1y+b2y)/2,nx=(tx-ix),ny=(ty-iy),nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;
  ctx.moveTo(b1x-nx*2.5*s,b1y-ny*2.5*s);ctx.lineTo(tx,ty);ctx.lineTo(b2x-nx*2.5*s,b2y-ny*2.5*s);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(b1x,b1y);ctx.lineTo(tx,ty);ctx.lineTo(b2x,b2y);ctx.stroke();
  if(!o.dark){ctx.globalAlpha*=0.5;ctx.fillStyle="#ffffff";roundRect(ctx,bx+3*s,by+2.5*s,w-6*s,h*0.32,rad*0.7);ctx.fill();ctx.globalAlpha/=0.5;} /* soft top sheen */
  ctx.fillStyle=o.dark?"#ffe082":col;ctx.textAlign="center";ctx.textBaseline="middle";
  for(i=0;i<lines.length;i++)ctx.fillText(lines[i],bx+w/2,by+pad*0.65+lh*(i+0.5));
  ctx.restore();
  if(off)bzbEdge(ax,ay,mx,my,o.dark?"#ffb300":col,s);
}
/* edge marker for an off-screen speaker: a coloured disc with an arrow towards them */
function bzbEdge(ax,ay,mx,my,col,s){var a=Math.atan2(ay-my,ax-mx),r=11*s,t=(game&&game.time)||0,p=1+0.08*Math.sin(t*8);
  ctx.save();ctx.translate(mx,my);ctx.scale(p,p);ctx.shadowColor="rgba(0,0,0,0.4)";ctx.shadowBlur=6*s;ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,6.283);ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle="#fff";ctx.lineWidth=2*s;ctx.stroke();ctx.rotate(a);ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(r+7*s,0);ctx.lineTo(r-1*s,-5*s);ctx.lineTo(r-1*s,5*s);ctx.closePath();ctx.fill();
  ctx.font="900 "+Math.round(11*s)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.rotate(-a);ctx.fillText("💬",0,0.5*s);ctx.restore();}
/* screen anchor above a world point: projected with the live camera (zoom + pan), lift in world px, head height in screen px */
function bzbHead(wx,wy,headPx,lift){var s=toScreen(wx,wy);return{x:s.x,y:s.y-(lift||0)*layout.scale-(headPx||0)};}
/* the portrait dialogue box (tdDialog: W3 doors, Yoshi cave, W4 bosses, Wajallo) gets a world marker over whoever is talking */
function bzbSpeaker(L){if(!L||!game)return null;var p=game.player,sh=31*layout.scale*(CFG.CHAR||1);
  if(L.at)return L.at;
  if(L.who==="hero"&&L.hero==="wajallo"&&!(p&&p.hero==="wajallo")){var W=typeof W4_CAGE!=="undefined"?W4_CAGE:null;return W?{x:W.x,y:W.y+18,h:sh*1.1}:null;}
  if(L.who==="hero"&&p)return{x:p.x,y:p.y,h:sh*1.1};
  var b=game.boss;if(L.who==="boss"&&b&&!b.dying){var H=sh*1.6;try{if(b.w4b&&W4_BOSS[b.w4b])H=w4SprH(W4_BOSS[b.w4b].H)*0.92;else if(b.w3b&&typeof W3_BOSS!=="undefined"&&W3_BOSS[b.w3b])H=w3SprH(W3_BOSS[b.w3b].H||2)*0.92;}catch(e){}return{x:b.x,y:b.y,h:H,lift:b.lift||0};}
  return null;}
(function(){
  if(typeof tdDlgDraw!=="function")return;var _d=tdDlgDraw;
  tdDlgDraw=function(){var r=_d.apply(this,arguments);try{var D=TDLG;if(!D)return r;var L=D.lines[Math.min(D.i,D.lines.length-1)],P=bzbSpeaker(L);if(!P)return r;
    var s=Math.max(0.8,Math.min(1.3,layout.scale*0.9)),A=bzbHead(P.x,P.y,P.h,P.lift),S=layout.safe,col=L.col||(L.who==="hero"?"#4fc3ff":"#ff9e40"),bob=Math.sin(D.t*6)*3*s;
    var ph=Math.min(92,SH*0.24),boxTop=SH-S.b-ph-24;
    if(A.x<S.l+8||A.x>SW-S.r-8||A.y<S.t+8||A.y>boxTop){bzbEdge(A.x,A.y,clamp(A.x,S.l+24,SW-S.r-24),clamp(A.y,S.t+24,boxTop-16),col,s);return r;}
    ctx.save();ctx.globalAlpha=D.a;ctx.translate(A.x,A.y-8*s+bob);ctx.shadowColor="rgba(0,0,0,0.45)";ctx.shadowBlur=6*s;ctx.fillStyle=col;ctx.strokeStyle="#fff";ctx.lineWidth=2*s;
    ctx.beginPath();ctx.moveTo(-9*s,-12*s);ctx.lineTo(9*s,-12*s);ctx.lineTo(0,0);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.stroke();
    ctx.font="900 "+Math.round(10*s)+"px system-ui";ctx.textAlign="center";ctx.lineWidth=3*s;ctx.strokeStyle="rgba(0,0,0,0.8)";var nm=(L.name||"").toUpperCase();ctx.strokeText(nm,0,-17*s);ctx.fillStyle="#fff";ctx.fillText(nm,0,-17*s);ctx.restore();}catch(e){}return r;};
})();
window.__bzb={rects:function(){return BZB.r.slice();}};
