/* v24.2 — GEMS & COINS. Faceted gem with shine + sparkle, minted coin with a spin and a glint.
   Every "💎" / "🪙" drawn with fillText/strokeText anywhere in the game (HUD wallet, shop, menus, end screens, reward cards)
   is swapped for these sprites (the surrounding text keeps its own layout); the chest particles use the same art.
   Sprites are cached once (3 mip sizes), animation = frame pick + one cached sparkle: no per-frame gradients. */
var GX={add:{c:0,g:0},ok:0,coin:null,gem:null,spark:null,big:{coin:null,gem:null},fl:[],pulse:{coin:0,gem:0},wal:null,N:16};
function gxCan(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c;}
function gxPoly(g,p,f,s){g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=1.2;g.stroke();}}
/* gem: classic brilliant profile, 8 facets, rim light + gloss. hue = [light, mid, dark, deep] */
function gxGemSpr(S,pal){pal=pal||["#e6fcff","#6fe3f2","#18b8d0","#0a7f95"];var c=gxCan(S,S),g=c.getContext("2d"),k=S/96;g.scale(k,k);
  var sh=g.createRadialGradient(48,50,6,48,50,48);sh.addColorStop(0,"rgba(120,240,255,0.55)");sh.addColorStop(1,"rgba(120,240,255,0)");g.fillStyle=sh;g.fillRect(0,0,96,96);
  var F=[[[8,36,26,10,40,36],pal[1]],[[26,10,70,10,56,36,40,36],pal[0]],[[70,10,88,36,56,36],pal[1]],[[8,36,40,36,48,90],pal[2]],[[40,36,56,36,48,90],pal[0]],[[56,36,88,36,48,90],pal[3]]];
  for(var i=0;i<F.length;i++){var p=F[i][0],gr=g.createLinearGradient(p[0],p[1],p[p.length-2],p[p.length-1]);gr.addColorStop(0,F[i][1]);gr.addColorStop(1,pal[i%2?3:2]);gxPoly(g,p,i===1||i===4?F[i][1]:gr,"rgba(0,60,80,0.55)");}
  /* inner table + crown highlight */
  gxPoly(g,[32,13,64,13,54,33,42,33],"rgba(255,255,255,0.55)");gxPoly(g,[10,36,26,12,36,34],"rgba(255,255,255,0.35)");gxPoly(g,[44,40,52,40,48,70],"rgba(255,255,255,0.28)");
  g.strokeStyle="rgba(0,50,70,0.9)";g.lineWidth=2;g.lineJoin="round";g.beginPath();g.moveTo(8,36);g.lineTo(26,10);g.lineTo(70,10);g.lineTo(88,36);g.lineTo(48,90);g.closePath();g.stroke();
  g.strokeStyle="rgba(255,255,255,0.75)";g.lineWidth=1.4;g.beginPath();g.moveTo(28,12);g.lineTo(68,12);g.stroke();
  return c;}
/* coin frame: a = 0..1 turn. Face squashes with cos, a gold edge appears as it turns. */
function gxCoinFrame(S,a){var c=gxCan(S,S),g=c.getContext("2d"),k=S/96;g.scale(k,k);var cs=Math.cos(a*6.2832),sn=Math.sin(a*6.2832),w=Math.abs(cs),R=42,cx=48,cy=48,th=7*Math.abs(sn),back=cs<0;
  var sg=g.createRadialGradient(cx,cy+40,4,cx,cy+40,40);sg.addColorStop(0,"rgba(0,0,0,0.0)");
  /* edge (thickness) */
  if(th>0.3){var steps=Math.ceil(th*2);for(var i=steps;i>=1;i--){var o=th*i/steps*(sn>0?1:-1);g.fillStyle=i%2?"#9a6b0a":"#b98412";g.beginPath();g.ellipse(cx+o,cy,Math.max(1,R*w),R,0,0,6.2832);g.fill();}}
  var rx=Math.max(0.8,R*w);
  var fg=g.createLinearGradient(cx-R,cy-R,cx+R,cy+R);fg.addColorStop(0,back?"#ffe9a3":"#fff3b8");fg.addColorStop(0.45,"#ffd23f");fg.addColorStop(1,"#d9961a");
  g.fillStyle=fg;g.beginPath();g.ellipse(cx,cy,rx,R,0,0,6.2832);g.fill();
  g.strokeStyle="#8a5a06";g.lineWidth=2.2;g.beginPath();g.ellipse(cx,cy,rx,R,0,0,6.2832);g.stroke();
  /* milled rim + inner ring */
  g.strokeStyle="rgba(255,248,200,0.9)";g.lineWidth=2.4;g.beginPath();g.ellipse(cx,cy,Math.max(0.6,rx*0.9),R*0.9,0,0,6.2832);g.stroke();
  g.strokeStyle="rgba(150,95,10,0.8)";g.lineWidth=1.6;g.beginPath();g.ellipse(cx,cy,Math.max(0.5,rx*0.74),R*0.74,0,0,6.2832);g.stroke();
  if(rx>6){g.save();g.beginPath();g.ellipse(cx,cy,rx*0.7,R*0.7,0,0,6.2832);g.clip();
    var ig=g.createRadialGradient(cx-8*w,cy-10,2,cx,cy,R*0.75);ig.addColorStop(0,"#fff0a0");ig.addColorStop(1,"#f2b628");g.fillStyle=ig;g.fillRect(0,0,96,96);
    /* embossed 5-point star */
    g.translate(cx,cy+1);g.scale(w*(back?-1:1),1);g.beginPath();for(var j=0;j<10;j++){var r=j%2?9:21,an=-1.5708+j*0.6283;g.lineTo(Math.cos(an)*r,Math.sin(an)*r);}g.closePath();
    g.fillStyle="#d9961a";g.fill();g.lineWidth=1.4;g.strokeStyle="#7a4e05";g.stroke();g.translate(-1.2,-1.2);g.strokeStyle="rgba(255,250,210,0.9)";g.lineWidth=1;g.stroke();g.restore();}
  /* gloss band */
  g.save();g.beginPath();g.ellipse(cx,cy,rx*0.97,R*0.97,0,0,6.2832);g.clip();var gl=g.createLinearGradient(cx-R,cy-R,cx+R*0.2,cy+R*0.2);gl.addColorStop(0,"rgba(255,255,255,0.65)");gl.addColorStop(0.4,"rgba(255,255,255,0.1)");gl.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gl;g.fillRect(0,0,96,96);g.restore();
  return c;}
function gxSparkSpr(){var c=gxCan(48,48),g=c.getContext("2d"),r=g.createRadialGradient(24,24,0,24,24,24);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(0.2,"rgba(255,255,255,0.55)");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,48,48);
  g.fillStyle="#fff";g.beginPath();g.moveTo(24,0);g.lineTo(26,22);g.lineTo(24,48);g.lineTo(22,22);g.closePath();g.fill();g.beginPath();g.moveTo(0,24);g.lineTo(22,22);g.lineTo(48,24);g.lineTo(26,26);g.closePath();g.fill();return c;}
function gxMips(c){var o=[c],s=c.width;while(s>24){s=s>>1;var m=gxCan(s,s),g=m.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(o[o.length-1],0,0,s,s);o.push(m);}return o;}
function gxInit(){if(GX.ok)return;GX.ok=1;
  GX.coin=[];for(var i=0;i<GX.N;i++)GX.coin.push(gxMips(gxCoinFrame(128,i/GX.N)));
  GX.gem=gxMips(gxGemSpr(128));GX.spark=gxSparkSpr();
  GX.big.coin=GX.coin[0][0];GX.big.gem=GX.gem[0];
  try{if(typeof CHFX!=="undefined"){CHFX.spr.coin=GX.big.coin;CHFX.spr.gem=GX.big.gem;}}catch(e){}}
function gxPick(m,px){var i=0;while(i<m.length-1&&m[i+1].width>=px)i++;return m[i];}
function gxDpr(){try{return ctx.getTransform().a||1;}catch(e){return 1;}}
/* one icon, centred at (cx,cy), size sz (css px). kind "c"|"g". ph = per-icon phase so a row of icons does not blink in unison. */
function gxIcon(kind,cx,cy,sz,ph,still){gxInit();var t=performance.now()/1000+(ph||0),px=sz*gxDpr();
  if(kind==="c"){var cyc=t%3.6,k=0;if(!still&&cyc<1.0)k=Math.min(GX.N-1,(cyc/1.0*GX.N)|0);var im=gxPick(GX.coin[k],px);ctx.drawImage(im,cx-sz/2,cy-sz/2,sz,sz);
    if(!still&&cyc>1.15&&cyc<1.7){var u=(cyc-1.15)/0.55,s=sz*0.6*Math.sin(u*3.1416);ctx.save();ctx.globalCompositeOperation="lighter";ctx.drawImage(GX.spark,cx-sz*0.18-s/2,cy-sz*0.22-s/2,s,s);ctx.restore();}}
  else{var bob=still?0:Math.sin(t*2.2)*sz*0.035,im2=gxPick(GX.gem,px);ctx.drawImage(im2,cx-sz/2,cy-sz/2+bob,sz,sz);
    var cy2=(t*0.8)%2.6;if(!still&&cy2<0.55){var u2=cy2/0.55,s2=sz*0.7*Math.sin(u2*3.1416);ctx.save();ctx.globalCompositeOperation="lighter";ctx.drawImage(GX.spark,cx-sz*0.22-s2/2,cy-sz*0.25-s2/2+bob,s2,s2);ctx.restore();}}}
/* ---- hook: emoji in any canvas text -> sprite ---- */
(function(){var P=CanvasRenderingContext2D.prototype,_f=P.fillText,_s=P.strokeText,RE=/(\uD83D\uDC8E|\uD83E\uDE99)/;
  function fsOf(c){var m=/(\d+(?:\.\d+)?)px/.exec(c.font);return m?+m[1]:14;}
  function run(self,fn,t,x,y,mw,isFill){var fs=fsOf(self),iw=fs*1.18,parts=t.split(RE),w=0,i,ws=[];
    for(i=0;i<parts.length;i++){var s=parts[i];if(s==="")ws.push(0);else if(RE.test(s))ws.push(iw);else ws.push(self.measureText(s).width);w+=ws[i];}
    var al=self.textAlign,x0=al==="center"?x-w/2:(al==="right"||al==="end")?x-w:x,bl=self.textBaseline,cy=bl==="middle"?y:bl==="top"||bl==="hanging"?y+fs*0.5:bl==="bottom"?y-fs*0.5:y-fs*0.34;
    self.textAlign="left";var off=0;
    for(i=0;i<parts.length;i++){var s2=parts[i];if(s2!==""){if(RE.test(s2)){if(isFill)gxIcon(s2.charCodeAt(1)===0xDC8E?"g":"c",x0+off+iw/2,cy,iw*0.98,x*0.011+y*0.007);}else fn.call(self,s2,x0+off,y);}off+=ws[i];}
    self.textAlign=al;}
  P.fillText=function(t,x,y,mw){if(typeof t==="string"&&t.length<60&&(t.indexOf("\uD83D\uDC8E")>=0||t.indexOf("\uD83E\uDE99")>=0))return run(this,_f,t,x,y,mw,1);return _f.apply(this,arguments);};
  P.strokeText=function(t,x,y,mw){if(typeof t==="string"&&t.length<60&&(t.indexOf("\uD83D\uDC8E")>=0||t.indexOf("\uD83E\uDE99")>=0))return run(this,_s,t,x,y,mw,0);return _s.apply(this,arguments);};
})();
/* big sprites for the chest particles / reward cards */
try{var _cc=cfxCoin,_cg=cfxGem;cfxCoin=function(){gxInit();return GX.big.coin;};cfxGem=function(){gxInit();return GX.big.gem;};}catch(e){}
/* ---- wallet position (for the fly-to-counter feedback) ---- */
(function(){if(typeof v232Wallet!=="function")return;var _w=v232Wallet;v232Wallet=function(right,y,withLv){var r=_w.apply(this,arguments);try{var cx=right-92+14,gx=right-92-6-80+13;GX.wal={coin:{x:cx,y:y+14},gem:{x:gx,y:y+14},t:performance.now()};}catch(e){}return r;};})();
/* ---- synth sfx (original, no samples) ---- */
function gxTone(f0,f1,dur,vol,type,delay){try{var a=audio&&audio.ctx;if(!a||a.state==="suspended"||!audio.sfxG)return;var t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(audio.sfxG);o.start(t);o.stop(t+dur+0.02);}catch(e){}}
function gxNoise(dur,vol,fq,delay){try{var a=audio&&audio.ctx;if(!a||!audio.sfxG)return;var n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);var s=a.createBufferSource();s.buffer=b;var f=a.createBiquadFilter();f.type="lowpass";f.frequency.value=fq||900;var g=a.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(audio.sfxG);s.start(a.currentTime+(delay||0));}catch(e){}}
function gxChime(kind,n){var base=kind==="g"?1180:880,s=Math.pow(1.0595,Math.min(12,n|0)*1.5);gxTone(base*s,base*s*1.5,0.16,0.12,"triangle");gxTone(base*s*2,base*s*2,0.22,0.05,"sine",0.03);}
/* ---- juicy collection: reward coins/gems fly to the wallet counter with a sparkle trail, pop + chime on arrival ---- */
function gxFly(kind,n,sx,sy,amt){if(!GX.wal)return;var T=GX.wal[kind==="g"?"gem":"coin"];if(!T)return;var now=performance.now()/1000;
  for(var i=0;i<n&&GX.fl.length<60;i++){var a=Math.random()*6.283,r=10+Math.random()*34;GX.fl.push({k:kind,t0:now+0.06*i+Math.random()*0.05,sx:sx+Math.cos(a)*r,sy:sy+Math.sin(a)*r*0.7,cx:sx+(Math.random()-0.5)*200,cy:sy-60-Math.random()*120,T:T,d:0.62+Math.random()*0.18,i:i,tr:[],amt:(amt||0)/n});}}
function gxDrawFly(){if(!GX.fl.length)return;var now=performance.now()/1000,i,sz=Math.max(18,Math.min(30,SW*0.034));
  for(i=GX.fl.length-1;i>=0;i--){var f=GX.fl[i],u=(now-f.t0)/f.d;if(u<0)continue;
    if(u>=1){GX.add[f.k]+=f.amt;GX.pulse[f.k==="g"?"gem":"coin"]=1;gxChime(f.k,f.i);GX.fl.splice(i,1);continue;}
    var e=u*u*(3-2*u),mx=(1-e),x=mx*mx*f.sx+2*mx*e*f.cx+e*e*f.T.x,y=mx*mx*f.sy+2*mx*e*f.cy+e*e*f.T.y;
    f.tr.push(x,y);if(f.tr.length>14)f.tr.splice(0,2);
    ctx.save();ctx.globalCompositeOperation="lighter";for(var j=0;j<f.tr.length;j+=2){var q=j/f.tr.length,s=sz*0.5*q;ctx.globalAlpha=0.5*q;ctx.drawImage(GX.spark,f.tr[j]-s/2,f.tr[j+1]-s/2,s,s);}ctx.restore();
    gxIcon(f.k,x,y,sz*(1-0.25*e),f.i*0.3,1);}
  /* counter pop */
  var P=GX.pulse;for(var k in P){if(P[k]>0.01&&GX.wal&&GX.wal[k]){var W=GX.wal[k],a=P[k];ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a*0.9;var s3=sz*(1.6+1.4*(1-a));ctx.drawImage(GX.spark,W.x-s3/2,W.y-s3/2,s3,s3);ctx.restore();P[k]=a*0.88;}else P[k]=0;}}
window.__gx={icon:gxIcon,fly:gxFly,state:function(){return{ok:GX.ok,fl:GX.fl.length,wal:!!GX.wal};}};
