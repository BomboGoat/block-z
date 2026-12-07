/* v24.2 — EPIC chest opening layer (on top of the v22 sequence, which keeps its phases/tests):
   landing dust + shock ring + thump, tap-to-charge build-up (each tap: shake, punch, glow step, rising synth tick, ring),
   lid burst with a rarity-coloured light column, rotating god rays and a lens star, coins/gems fly to the wallet,
   final loot summary with count-up. Original synth sfx only. "Saltar todo" still jumps to the summary. */
var CX2={need:{poco:2,epico:3,asombroso:4},dust:[]};
function cx2Tick(k,need){var f=220*Math.pow(2,k/Math.max(1,need)*1.25);gxTone(f,f*1.06,0.12,0.16,"square");gxTone(f*2,f*2.02,0.18,0.06,"triangle",0.01);gxNoise(0.05,0.18,3000);}
function cx2Thump(){gxTone(120,38,0.32,0.5,"sine");gxNoise(0.22,0.35,500);}
function cx2Boom(r){var rb=r==="asombroso";gxTone(80,28,0.8,0.55,"sine");gxNoise(0.5,0.4,1400);
  var sc=rb?[523,659,784,1047,1319,1568]:r==="epico"?[523,659,784,1047]:[659,880];for(var i=0;i<sc.length;i++)gxTone(sc[i],sc[i]*1.003,0.5,0.07,"triangle",0.12+i*0.07);}
function cx2Riser(dur,r){gxTone(r==="asombroso"?150:200,r==="asombroso"?1100:800,Math.max(0.3,dur),0.05,"sawtooth");}
function cx2Fanfare(){var s=[784,988,1175,1568];for(var i=0;i<s.length;i++)gxTone(s[i],s[i],0.35,0.06,"triangle",i*0.09);}
function cx2Geo(){var S=Math.min(SH*0.44,200),cy=SH*0.44;return{cx:SW/2,cy:cy,S:S,ly:cy-S*0.12};}
function cx2Col(O,MT){var r=O.r;if(!r)return "#ffd54f";return r==="asombroso"?rainbowCol(MT):CHEST[r].c;}
/* --- taps during the charge = build-up steps ---
   v24.5: the chest opens ONLY after all the taps (2/3/4 by rarity). The old charge timer (O.B) no longer auto-bursts:
   it is parked at Infinity until the last tap. Taps closer than 60 ms (pointer+touch twins, same frame) are ignored. */
(function(){var _t=chestOpenTap;chestOpenTap=function(skipAll){var O=P21.open;
  if(O&&O.v2&&O.r&&!skipAll){var TL=CH_TL[O.r],need=CX2.need[O.r]||3;
    if(O.ph==="drop"||O.ph==="idle"){_t.apply(this,arguments);if(O.ph==="charge"){O.taps=1;O.tapT=O.t;O.B=need<=1?O.t+0.08:Infinity;cx2TapFx(O,need);}return;}
    if(O.ph==="charge"){if(O.tapT!=null&&O.t-O.tapT<0.06)return;if((O.taps||1)>=need)return;
      O.taps=(O.taps||1)+1;O.tapT=O.t;cx2TapFx(O,need);
      if(O.taps>=need){O.B=O.t+0.1;O.cxFinal=1;}else O.B=Infinity;return;}}
  return _t.apply(this,arguments);};})();
/* charge glow/zoom follow the taps, not the clock: progress is capped at taps/need */
function cx2Cap(O){if(!O||!O.r||O.ph!=="charge")return;var TL=CH_TL[O.r],need=CX2.need[O.r]||3,cap=TL.C*Math.min(1,(O.taps||1)/need)*(O.cxFinal?1:0.92);if(O.t-O.tC>cap)O.tC=O.t-cap;if(!O.cxFinal&&O.B<1e9)O.B=Infinity;}
/* per-tap sound: punchy thump + magical shimmer, rising in pitch and weight with every tap */
function cx2Tap(k,need){var u=k/Math.max(1,need),f=200*Math.pow(2,u*1.3);
  gxTone(150+u*40,40,0.22+u*0.12,0.42+u*0.25,"sine");gxNoise(0.07+u*0.05,0.22+u*0.2,1800+u*2200);
  gxTone(f,f*1.5,0.16,0.07+u*0.05,"square");
  var sh=[1,1.25,1.5,2,2.5];for(var i=0;i<2+k;i++){var q=f*2*sh[i%5]*(i>=5?2:1);gxTone(q,q*1.004,0.22,0.035+u*0.02,"triangle",0.03+i*0.035);}}
function cx2TapFx(O,need){var G=cx2Geo(),k=O.taps||1,col=O.r==="asombroso"?"#ffffff":CHEST[O.r].c,u=k/need;
  O.pT=O.t;O.pA=0.03+0.035*k;SHAKE.a=Math.max(SHAKE.a,3+k*3);cx2Tap(k,need);chVib(20+k*18);
  if(k>=need){gxTone(90,30,0.9,0.5,"sine",0.06);gxTone(300,2400,0.35,0.05,"sawtooth");gxNoise(0.45,0.3,5000);}
  try{cfxBurst(0,12+k*10,G.cx,G.ly,90,260+k*60,0.6,6+k,[col,"#ffffff"],1,40);}catch(e){}
  O.cxCr=k;O.cxCrT=O.t;}
/* --- coins/gems fly to the wallet when they land --- */
(function(){var _a=rwArrive;rwArrive=function(O,w,cx,cy){_a.apply(this,arguments);try{if(w.k==="coins")gxFly("c",Math.min(14,5+Math.round(w.n/60)),cx,cy,w.n);else if(w.k==="gems")gxFly("g",Math.min(12,3+Math.round(w.n/3)),cx,cy,w.n);}catch(e){}};})();
(function(){var _s=chestOpenStart;chestOpenStart=function(){GX.add={c:0,g:0};GX.fl.length=0;CX2.dust.length=0;return _s.apply(this,arguments);};
  if(typeof giftOpenStart==="function"){var _g=giftOpenStart;giftOpenStart=function(){GX.add={c:0,g:0};GX.fl.length=0;return _g.apply(this,arguments);};}})();
/* --- overlay extras --- */
(function(){var _d=drawChestOpen;drawChestOpen=function(){var O=P21.open;cx2Cap(O);_d.apply(this,arguments);if(!O||!O.v2||P21.open!==O)return;try{cx2Draw(O);}catch(e){}};})();
function cx2Draw(O){var G=cx2Geo(),MT=MENU.t||0,t=O.t,r=O.r,col=cx2Col(O,MT),dt=Math.min(0.05,MENU.dt||0.016),i;
  /* landing: dust ring + thump */
  if(r&&O.landT!=null&&!O.cxL){O.cxL=1;cx2Thump();for(i=0;i<22;i++){var a=Math.random()*6.283,sp=60+Math.random()*170;CX2.dust.push({x:G.cx+Math.cos(a)*G.S*0.3,y:G.cy+G.S*0.36+Math.sin(a)*G.S*0.06,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.25-20,r:G.S*(0.1+Math.random()*0.12),l:0,L:0.7+Math.random()*0.5});}}
  if(CX2.dust.length){ctx.save();var gs=glowSpr("#cbbba0");for(i=CX2.dust.length-1;i>=0;i--){var d=CX2.dust[i];d.l+=dt;if(d.l>=d.L){CX2.dust.splice(i,1);continue;}d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=0.94;d.vy*=0.94;var u=d.l/d.L,rr=d.r*(1+u*1.4);ctx.globalAlpha=0.55*(1-u);ctx.drawImage(gs,d.x-rr,d.y-rr*0.6,rr*2,rr*1.2);}ctx.restore();}
  if(r&&O.landT!=null){var lk=t-O.landT;if(lk<0.45){var u2=lk/0.45;ctx.save();ctx.globalAlpha=(1-u2)*0.7;ctx.strokeStyle="#fff3d6";ctx.lineWidth=5*(1-u2)+1;ctx.beginPath();ctx.ellipse(G.cx,G.cy+G.S*0.38,G.S*(0.3+u2*0.9),G.S*(0.06+u2*0.17),0,0,6.283);ctx.stroke();ctx.restore();}}
  /* idle aura per rarity */
  if(r&&(O.ph==="idle"||O.ph==="charge")&&r!=="poco"){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(r==="asombroso"?0.28:0.2)*(0.75+0.25*Math.sin(MT*3));var RR=G.S*1.25;ctx.translate(G.cx,G.ly);ctx.rotate(MT*0.35);ctx.drawImage(cfxRays(r==="asombroso"?"rainbow":CHEST[r].c,CH_TL[r].nR),-RR,-RR,RR*2,RR*2);ctx.restore();}
  /* charge: tap ring + progress pips */
  if(r&&O.ph==="charge"){var need=CX2.need[r]||3,tk=O.taps||1;
    if(O.tapT!=null&&t-O.tapT<0.5){var u3=(t-O.tapT)/0.5;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-u3)*0.9;ctx.strokeStyle=col;ctx.lineWidth=8*(1-u3)+2;ctx.beginPath();ctx.ellipse(G.cx,G.ly,G.S*(0.35+u3*0.8),G.S*(0.28+u3*0.6),0,0,6.283);ctx.stroke();ctx.restore();}
    {var ug=tk/need;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.18+0.42*ug+0.1*Math.sin(MT*(10+tk*4));var gR=G.S*(0.7+0.5*ug);ctx.drawImage(glowSpr(r==="asombroso"?"#ffffff":CHEST[r].c),G.cx-gR,G.ly-gR*0.8,gR*2,gR*1.6);
      ctx.strokeStyle=r==="asombroso"?rainbowCol(MT):"#fffbe6";ctx.lineCap="round";var nc=tk*3;for(var ci=0;ci<nc;ci++){var a0=ci*2.399+0.6,L0=G.S*(0.14+0.05*(ci%3))*(0.8+0.35*ug),x0=G.cx+Math.cos(a0)*G.S*0.06,y0=G.ly+G.S*0.16+Math.sin(a0)*G.S*0.05;
        ctx.globalAlpha=(0.55+0.45*Math.sin(MT*18+ci))*(0.5+0.5*ug);ctx.lineWidth=1.5+ug*2;ctx.beginPath();ctx.moveTo(x0,y0);for(var sg=1;sg<=3;sg++){var aa=a0+((ci*7+sg*3)%5-2)*0.12;ctx.lineTo(x0+Math.cos(aa)*L0*sg/3,y0+Math.sin(aa)*L0*sg/3*0.7);}ctx.stroke();}
      ctx.restore();}
    var py=G.cy+G.S*0.64,pw=18;ctx.save();for(i=0;i<need;i++){var on=i<tk,px=G.cx+(i-(need-1)/2)*pw*1.6;ctx.fillStyle=on?col:"rgba(255,255,255,0.18)";ctx.strokeStyle="rgba(0,0,0,0.6)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,on?7+1.5*Math.sin(MT*12):6,0,6.283);ctx.fill();ctx.stroke();}ctx.restore();
    mText(tk>=need?"¡AHORA!":"¡TOCA, TOCA!  "+tk+"/"+need,G.cx,py+22,Math.min(16,SW*0.026),"#ffffff","center","900",4);}
  /* burst: light column + god rays + lens star + extra boom */
  if(r&&O.boom){var sB=t-O.boomT;if(!O.cxB){O.cxB=1;cx2Boom(r);}
    if(sB<1.8){var e=1-sB/1.8,bc=r==="asombroso"?CHFX.HUES[((MT*6)|0)%12]:CHEST[r].c,bw=G.S*(0.45+0.55*Math.min(1,sB*5))*(0.6+0.4*e),H=G.ly+40;
      ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=Math.pow(e,1.3);ctx.drawImage(cfxBeam(bc),G.cx-bw/2,G.ly-H+20,bw,H);ctx.globalAlpha=Math.pow(e,1.6)*0.9;ctx.drawImage(cfxBeam("#ffffff"),G.cx-bw*0.18,G.ly-H+20,bw*0.36,H);
      var RG=Math.max(SW,SH)*0.95;ctx.globalAlpha=0.55*e;ctx.translate(G.cx,G.ly);ctx.rotate(-MT*0.25);ctx.drawImage(cfxRays(r==="asombroso"?"rainbow":CHEST[r].c,CH_TL[r].nR+6),-RG,-RG,RG*2,RG*2);ctx.restore();
      if(sB<0.7){var ls=G.S*2.2*Math.exp(-sB*3.2)*(1+0.1*Math.sin(sB*40));ctx.save();ctx.globalCompositeOperation="lighter";ctx.translate(G.cx,G.ly);ctx.rotate(sB*1.5);ctx.drawImage(cfxStar("#ffffff"),-ls/2,-ls/2,ls,ls);ctx.restore();}}}
  /* summary */
  var n=O.rw.length;if(n>0&&O.ri>=n){if(O.cxS==null){O.cxS=t;cx2Fanfare();}cx2Summary(O,t-O.cxS,MT);}
  /* wallet (shows the amounts arriving) + flyers */
  cx2Wallet(O);gxDrawFly();}
function cx2Tot(O){var c=0,g=0;for(var i=0;i<O.rw.length;i++){var w=O.rw[i];if(w.k==="coins")c+=w.n;else if(w.k==="gems")g+=w.n;}return{c:c,g:g};}
function cx2Wallet(O){var T=cx2Tot(O);if(!T.c&&!T.g)return;var s=layout.safe,done=O.ri>=O.rw.length,c0=PROF.coins,g0=PROF.gems;
  var ac=done?T.c:Math.min(T.c,Math.round(GX.add.c)),ag=done?T.g:Math.min(T.g,Math.round(GX.add.g));
  ctx.save();ctx.fillStyle="rgba(6,6,14,0.92)";ctx.fillRect(SW-s.r-12-92-6-80-4,s.t+9-3,92+6+80+8,34);
  try{PROF.coins=c0-T.c+ac;PROF.gems=g0-T.g+ag;v232Wallet(SW-s.r-12,s.t+9,false);}finally{PROF.coins=c0;PROF.gems=g0;}ctx.restore();}
function cx2Summary(O,k,MT){var a=Math.min(1,k/0.35),r=O.r,col=r?cx2Col(O,MT):"#ffd54f",n=O.rw.length,T=cx2Tot(O);
  ctx.save();ctx.globalAlpha=a*0.95;ctx.fillStyle="#07050f";ctx.fillRect(-40,-40,SW+80,SH+80);ctx.restore();
  var cx=SW/2,top=layout.safe.t+24,ts=1+0.5*Math.exp(-k*7)*Math.cos(k*18);
  ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation="lighter";var RR=Math.min(SW,SH)*0.75;ctx.translate(cx,SH*0.45);ctx.rotate(MT*0.2);ctx.globalAlpha=a*0.22;ctx.drawImage(cfxRays(r==="asombroso"?"rainbow":(r?CHEST[r].c:"#ffd54f"),14),-RR,-RR,RR*2,RR*2);ctx.restore();
  ctx.save();ctx.globalAlpha=a;ctx.translate(cx,top+10);ctx.scale(ts,ts);mText("¡BOTÍN CONSEGUIDO!",0,0,Math.min(30,SW*0.045),col,"center","900",6);ctx.restore();
  /* reward cards grid, popping in one by one */
  var cols=Math.min(n,5),rows=Math.ceil(n/cols),cw=Math.min(150,(SW-80)/cols-12),ch=cw*0.82,gw=cols*cw+(cols-1)*12,y0=top+40;
  var avail=SH-layout.safe.b-y0-80;if(rows*(ch+10)>avail){ch=Math.max(50,avail/rows-10);cw=ch/0.82;gw=cols*cw+(cols-1)*12;}y0+=Math.max(0,(avail-rows*(ch+10))*0.35);
  for(var j=0;j<n;j++){var ap=Math.min(1,Math.max(0,(k-0.15-j*0.08)/0.25));if(ap<=0)continue;var col2=j%cols,row=(j/cols)|0,x=cx-gw/2+col2*(cw+12),y=y0+row*(ch+10),sc=0.6+0.4*ap+0.12*Math.sin(ap*3.1416);
    ctx.save();ctx.globalAlpha=ap;ctx.translate(x+cw/2,y+ch/2);ctx.scale(sc,sc);drawRewardCard(O.rw[j],-cw/2,-ch/2,cw,ch,1);ctx.restore();}
  /* totals with count-up */
  var cu=Math.min(1,Math.max(0,(k-0.4)/0.9)),e=1-Math.pow(1-cu,3),ty=y0+rows*(ch+10)+24,parts=[];
  if(T.c)parts.push("🪙 +"+fmtN(T.c*e));if(T.g)parts.push("💎 +"+Math.round(T.g*e));
  if(parts.length){ctx.save();ctx.globalAlpha=a;mText(parts.join("     "),cx,ty,Math.min(28,SW*0.04),"#fff3c4","center","900",5);ctx.restore();
    if(cu>0&&cu<1&&((k*16)|0)!==O.cxTk){O.cxTk=(k*16)|0;gxTone(1500+cu*900,1600+cu*900,0.04,0.04,"square");}}
  if(k>1.2){ctx.save();ctx.globalAlpha=0.6+0.4*Math.sin(MT*5);mText("Toca para continuar",cx,SH-layout.safe.b-18,Math.min(15,SW*0.024),"#e8e0f0","center","800",3);ctx.restore();}}
window.__cx2={state:function(){var O=P21.open;return O?{ph:O.ph,taps:O.taps||0,ri:O.ri,n:O.rw.length,sum:O.cxS!=null,dust:CX2.dust.length,fl:GX.fl.length}:null;}};
