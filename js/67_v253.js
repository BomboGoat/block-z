/* v25.3 — HÉROES Y ASPECTOS (t211u).
   One new hero screen that replaces the old drawHeroes (and the floating "BLOQUEADO" boxes the W4/W5 heroes drew on top):
   - Stage: the hero on a pedestal with a rarity aura (rotating rays + rising sparkles), idle bob, weapon glint, and a pop +
     flash ring whenever the shown outfit changes. Locked heroes get an inline lock chip instead of a floating box.
   - Right panel with 3 tabs: ESTADÍSTICAS (weapon + passive chips, 6 stat bars with real numbers read from applyHero),
     SUPERATAQUE (emblem, description, duration/charge/type chips and a looping animated mini preview for each hero) and
     ASPECTOS (only "Mis aspectos" by default; "Por desbloquear" lists the rest with rarity, price or requirement).
   - Tapping anything locked opens a clean lock card over the panel (the stage keeps showing the animated preview) with
     the requirement, progress, and a working action: buy with 🪙, buy with 💎 when it is in today's shop, go to the shop,
     or go play. No more text toasts on this screen; the global menu toasts are restyled into a glass banner.
   Save data untouched: PROF.own / PROF.eq.skin / PROF.coins / PROF.gems / PROF.pieces / PROF.unl keep their shape. */
var V253={tab:0,skv:0,pg:0,card:null,swT:-9,lastSk:"",pickT:-9,ovf:0,ovfL:[],tabT:0,frames:0,st:{}};
var V253_TABS=[["📊","ESTADÍSTICAS"],["🌟","SUPERATAQUE"],["👕","ASPECTOS"]];
var V253_SUP={
  classic:{ic:"💥",dur:"Instantáneo",type:"Abanico",aim:"Arrastra el botón para apuntar",dmg:"Muchas balas"},
  trueno:{ic:"⚡",dur:"3 s",type:"Rayo dirigido",aim:"Arrastra el botón para apuntar",dmg:"52 daño/s"},
  mr:{ic:"🔥",dur:"Instantáneo",type:"6 cuchillos",aim:"Arrastra el botón para apuntar",dmg:"Atraviesan"},
  gompa:{ic:"🦍",dur:"6 s",type:"Onda de área",aim:"Toca el botón para activarlo",dmg:"Empuja a todos"},
  neizan:{ic:"🔩",dur:"10 s",type:"Ráfaga continua",aim:"Arrastra el botón para apuntar",dmg:"Cadencia máxima"},
  wajallo:{ic:"☢️",dur:"Instantáneo",type:"Toda la pantalla",aim:"Arrastra el botón para apuntar",dmg:"Enorme a jefes"},
  capitanpf:{ic:"🕊️",dur:"8 s",type:"Bandada",aim:"Arrastra el botón para apuntar",dmg:"Picotean a todos"}
};
var V253_STL=[["❤️","VIDA","#ff5a6e"],["💥","DAÑO","#ffb02e"],["⚡","CADENCIA","#ffe14d"],["👟","VELOCIDAD","#4fb8ff"],["🎯","ALCANCE","#5fe08a"],["🌟","CARGA SÚPER","#d58cff"]];
function v253Locked(id){try{if(id==="wajallo")return typeof wjUnlocked==="function"&&!wjUnlocked();if(id==="capitanpf")return typeof pfUnlocked==="function"&&!pfUnlocked();}catch(e){}return false;}
function v253HeroReq(id){if(id==="wajallo")return["Libéralo en el Capítulo 2","Reino de las Nubes · Mundo 4"];if(id==="capitanpf")return["Libéralo en el Mundo 5","Jungla Tropical · tras la Reina Liana"];return["",""];}
/* real numbers from the game itself (applyHero on a scratch player) */
function v253Stats(id){var S=V253.st[id];if(S)return S;var h=HEROES.filter(function(q){return q.id===id;})[0]||HEROES[0],q={x:0,y:0,vx:0,vy:0,hp:100,maxHp:100,speedMul:1,damageMul:1,armorMul:1,rangeMul:1,upgrades:{},weapons:[],cards:{}};
  try{applyHero(q,id);}catch(e){}var rg=326,sc=100;try{rg=heroRange(q);}catch(e){}try{sc=superCost(q);}catch(e){}
  var cd=q.fireCooldown||0.4,hp=q.maxHp||h.hp,dm=h.dmg||100,sp=Math.round((q.speedMul||1)*100);
  S=V253.st[id]={hp:hp,dmg:dm,rate:1/cd,spd:sp,rg:Math.round(rg),sc:sc,arm:Math.round((1-(q.armorMul||1))*100),
    v:[hp/200,dm/130,(1/cd)/3.6,sp/122,rg/330,100/sc]};return S;}
function v253Num(n,d){return String(n.toFixed(d||0)).replace(".",",");}
function v253StatTxt(S,i){return i===0?S.hp+" PV":i===1?String(S.dmg):i===2?v253Num(S.rate,1)+"/s":i===3?String(S.spd):i===4?(S.rg<120?"Cuerpo a cuerpo":S.rg+""):("×"+v253Num(S.sc/100,1)+(S.sc<=100?" rápida":S.sc<200?" media":" lenta"));}
function v253Rar(s){return s&&s.rar&&RAR[s.rar]?s.rar:"comun";}
function v253Col(r,o){return typeof rarCol==="function"?rarCol(r,null,o||0):"#fff";}
/* text that always fits: shrinks to maxW, counts anything that still would not fit */
function v253T(s,x,y,size,maxW,col,align,weight,sh){s=String(s);var f=size;if(maxW>0){ctx.font=v232Font(f,weight||"900");var w=ctx.measureText(s).width;if(w>maxW){f=Math.max(7,Math.floor(f*maxW/w*10)/10);ctx.font=v232Font(f,weight||"900");if(ctx.measureText(s).width>maxW+0.6){V253.ovf++;if(V253.ovfL.length<20)V253.ovfL.push(s);}}}
  v232T(s,x,y,f,col||"#fff",align||"left",weight||"900",sh===0?null:(sh||"rgba(0,0,0,0.55)"));return f;}
function v253Wrap(s,maxW,size,weight,maxL){var f=size,lines;for(var k=0;k<8;k++){ctx.font=v232Font(f,weight||"700");lines=[];var w=String(s).split(" "),cur="";for(var i=0;i<w.length;i++){var t=cur?cur+" "+w[i]:w[i];if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w[i];}else cur=t;}if(cur)lines.push(cur);
    var wide=lines.some(function(l){return ctx.measureText(l).width>maxW;});if(lines.length<=maxL&&!wide)return{l:lines,f:f};if(f<=7.5)break;f-=0.5;}
  if(lines.length>maxL){V253.ovf++;if(V253.ovfL.length<20)V253.ovfL.push(s);lines=lines.slice(0,maxL);}return{l:lines,f:f};}
function v253Ell(s,maxW,size,weight){s=String(s);ctx.font=v232Font(size,weight||"700");if(ctx.measureText(s).width<=maxW)return s;var a=0,b=s.length;while(a<b){var m=(a+b+1)>>1;if(ctx.measureText(s.slice(0,m).trim()+"…").width<=maxW)a=m;else b=m-1;}return s.slice(0,a).trim()+"…";}
function v253Diamond(x,y,r,col){ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*0.8,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*0.8,y);ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle="rgba(0,0,0,0.55)";ctx.lineWidth=1;ctx.stroke();ctx.fillStyle="rgba(255,255,255,0.55)";ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*0.35,y-r*0.1);ctx.lineTo(x,y);ctx.lineTo(x-r*0.35,y-r*0.1);ctx.closePath();ctx.fill();}
function v253Pill(x,y,txt,bg,fg,size,maxW){ctx.font=v232Font(size||9,"900");var w=Math.min(maxW||999,ctx.measureText(txt).width+12),h=(size||9)+7;ctx.fillStyle=bg;v232Cham(ctx,x,y,w,h,3);ctx.fill();v253T(txt,x+w/2,y+h/2+0.5,size||9,w-8,fg||"#fff","center","900",0);return w;}
function v253RarPill(x,y,r,size,maxW){var R=RAR[r]||RAR.comun,c=v253Col(r),txt=R.n.toUpperCase();ctx.font=v232Font(size||8,"900");var w=Math.min(maxW||999,ctx.measureText(txt).width+12),h=(size||8)+6;
  if(R.c==="rainbow"){var g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,rainbowCol(MENU.t,0));g.addColorStop(0.5,rainbowCol(MENU.t,120));g.addColorStop(1,rainbowCol(MENU.t,240));ctx.fillStyle=g;}else ctx.fillStyle=c;
  v232Cham(ctx,x,y,w,h,3);ctx.fill();v253T(txt,x+w/2,y+h/2+0.5,size||8,w-6,"#10081a","center","900",0);return w;}
/* skin lists */
function v253Lists(hero){var L=SKINS[hero]||[],own=[],lock=[],i;for(i=0;i<L.length;i++){var s=L[i],o={s:s,i:i,ok:skinOk(hero,s)};(o.ok?own:lock).push(o);}
  lock.sort(function(a,b){return ((RAR[v253Rar(a.s)]||{}).o||0)-((RAR[v253Rar(b.s)]||{}).o||0);});return{own:own,lock:lock};}
/* how a locked outfit is obtained */
function v253Req(hero,s){var pc=(PROF.pieces&&PROF.pieces[hero+":"+s.id])||0,R={pc:pc,pcN:s.pc||0};
  if(s.cap2){R.ic="🏆";R.t="Completa el Capítulo 2";R.sub="Recompensa por terminar el Reino de las Nubes";R.chip="🏆 Cap. 2";R.act="play";}
  else if(s.w5){R.ic="🏆";R.t="Completa el Mundo 5";R.sub="Recompensa por terminar la Jungla Tropical";R.chip="🏆 Mundo 5";R.act="play";}
  else if(s.ex){R.ic="🎁";R.t="Exclusiva de cofres y pase";R.sub="Sale en cofres o en el pase; junta piezas 🧩";R.chip="🎁 Cofres";R.act="play";}
  else if(s.gem){var wh=typeof shop5Where==="function"?shop5Where(hero,s.id):null,p=typeof skinPrice==="function"?skinPrice(hero,s.id,wh&&wh.disc):s.gem;R.ic="💎";R.price=p;R.cur="gems";R.chip="💎 "+fmtN(p);
    if(wh){R.t=fmtN(p)+" gemas";R.sub="¡Hoy a la venta en la tienda"+(wh.disc?" con −"+wh.disc+" %":"")+"!";R.act=PROF.gems>=p?"buy":"shop";R.inShop=1;}
    else{R.t=fmtN(s.gem)+" gemas en la tienda";R.sub="Hoy no está a la venta: la tienda rota cada día";R.act="shop";}}
  else if(s.cost){R.ic="🪙";R.price=s.cost;R.cur="coins";R.t=fmtN(s.cost)+" monedas";R.sub=PROF.coins>=s.cost?"¡Puedes comprarla ya!":"Tienes "+fmtN(PROF.coins)+" 🪙 · te faltan "+fmtN(s.cost-PROF.coins);R.chip="🪙 "+fmtN(s.cost);R.act=PROF.coins>=s.cost?"buy":"poor";}
  else if(s.lv){R.ic="⭐";R.t="Nivel "+s.lv+" de cuenta";R.sub="Tú: nivel "+account.level+(s.pc?" · o "+s.pc+" piezas de cofre":"");R.chip="⭐ Nv "+s.lv;R.act="play";R.lvP=Math.min(1,account.level/s.lv);}
  else{R.ic="🔒";R.t="Bloqueada";R.sub="";R.chip="🔒";R.act="play";}
  return R;}

/* ---------- stage ---------- */
function v253Spark(x,y,r,col,a){ctx.globalAlpha=a;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*0.28,y-r*0.28);ctx.lineTo(x+r,y);ctx.lineTo(x+r*0.28,y+r*0.28);ctx.lineTo(x,y+r);ctx.lineTo(x-r*0.28,y+r*0.28);ctx.lineTo(x-r,y);ctx.lineTo(x-r*0.28,y-r*0.28);ctx.closePath();ctx.fill();}
function v253Stage(h,D,cx,fy,H,sk,locked,slide,dir,stageW){
  var t=MENU.t||0,skDef=skinDef(h.id,sk)||{},rr=sk==="orig"?null:v253Rar(skDef),R=rr?RAR[rr]:null,rc=rr?(R.c==="rainbow"?"rainbow":R.c):(D.rc||"#90a4ae"),solid=rc==="rainbow"?rainbowCol(t,0):rc;
  var key=h.id+"|"+sk;if(key!==V253.lastSk){if(V253.lastSk&&V253.lastSk.split("|")[0]===h.id)V253.swT=t;V253.lastSk=key;}
  var su=(t-V253.swT)/0.45;
  /* aura: soft glow + rotating rays (rare+) */
  ctx.save();ctx.globalCompositeOperation="lighter";
  if(typeof cfxSoft==="function"){ctx.globalAlpha=0.32+0.08*Math.sin(t*2.2);var gs=H*1.25;ctx.drawImage(cfxSoft(rc==="rainbow"?"#ffffff":solid),cx-gs/2,fy-H*0.62-gs/2,gs,gs);}
  if(rr&&rr!=="comun"&&typeof cfxRays==="function"){var rs=H*(rr==="legendaria"?1.55:rr==="mitica"?1.4:1.2);ctx.globalAlpha=(rr==="rara"?0.13:0.2)*(locked?0.6:1);ctx.translate(cx,fy-H*0.55);ctx.rotate(t*0.25);ctx.drawImage(cfxRays(rc,14),-rs/2,-rs/2,rs,rs);}
  ctx.restore();
  /* pedestal */
  var pw=Math.min(stageW*0.86,H*1.2),pc=hsPedestal(rc==="rainbow"?"#ffd54f":(h.col==="#37474f"?"#90a4ae":solid.charAt(0)==="#"?solid:"#ffd54f"),Math.round(pw));
  ctx.save();ctx.globalAlpha=0.85+0.15*Math.sin(t*2.4);ctx.drawImage(pc,cx-pw/2,fy-pw*0.21,pw,pw*0.42);ctx.restore();
  /* rising sparkles */
  var n=rr==="legendaria"?16:rr==="mitica"?13:rr==="epica"?10:rr==="rara"?8:5;ctx.save();ctx.globalCompositeOperation="lighter";
  for(var i=0;i<n;i++){var ph=(t*0.28+i*0.618)%1,ang=i*2.399,px=cx+Math.cos(ang+t*0.4)*pw*0.36*(0.5+0.5*((i*37)%10)/10),py=fy-ph*H*1.05,a=Math.sin(ph*Math.PI)*0.85,col=rc==="rainbow"?rainbowCol(t,i*40):(i%3?solid:"#ffffff");v253Spark(px,py,2+((i*13)%5)*0.6,col,a);}
  ctx.restore();ctx.globalAlpha=1;
  /* hero (idle bob; pop when the outfit changes) */
  var bob=Math.sin(t*2.1)*2.2,pop=su>=0&&su<1?Math.sin(su*Math.PI)*0.07:0,HH=Math.round(H*(1+pop)),ox=dir*(1-slide)*stageW*0.45;
  ctx.save();ctx.globalAlpha=slide;if(locked)ctx.globalAlpha=slide*0.92;drawHeroShowcase(h.id,cx+ox,fy+bob*0.4,HH,sk,null);ctx.restore();
  /* switch flash ring */
  if(su>=0&&su<1){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-su)*0.9;ctx.strokeStyle=rc==="rainbow"?rainbowCol(t,0):solid;ctx.lineWidth=3*(1-su)+1;ctx.beginPath();ctx.ellipse(cx,fy,pw*0.2+pw*0.35*su,(pw*0.2+pw*0.35*su)*0.36,0,0,7);ctx.stroke();
    if(typeof cfxSoft==="function"){ctx.globalAlpha=(1-su)*0.55;var fs=H*0.9;ctx.drawImage(cfxSoft("#ffffff"),cx-fs/2,fy-H*0.55-fs/2,fs,fs);}ctx.restore();}
  /* weapon glint every 2.6 s */
  var gq=(t%2.6)/0.42;if(gq<1&&typeof cfxStar==="function"){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=Math.sin(gq*Math.PI);var gx=cx+H*0.2,gy=fy-H*0.42+bob*0.4,ss=H*0.16*(0.6+0.4*Math.sin(gq*Math.PI));ctx.translate(gx,gy);ctx.rotate(gq*1.2);ctx.drawImage(cfxStar("#fff6c0"),-ss/2,-ss/2,ss,ss);ctx.restore();}
  V253.frames++;
}

/* ---------- superataque mini previews (looping, procedural, cheap) ---------- */
function v253Zom(x,y,s,hit,dead){if(dead>=1)return;ctx.save();ctx.globalAlpha=1-Math.max(0,dead);ctx.fillStyle="rgba(0,0,0,0.3)";ctx.beginPath();ctx.ellipse(x,y,7*s,2.5*s,0,0,7);ctx.fill();
  ctx.fillStyle=hit?"#ffffff":"#6fae4b";ctx.beginPath();ctx.ellipse(x,y-9*s,6*s,8*s,0,0,7);ctx.fill();ctx.fillStyle=hit?"#ffffff":"#8bc34a";ctx.beginPath();ctx.arc(x,y-19*s,5.5*s,0,7);ctx.fill();
  ctx.fillStyle="#d50000";ctx.fillRect(x-3.2*s,y-20*s,2*s,1.6*s);ctx.fillRect(x+1.2*s,y-20*s,2*s,1.6*s);ctx.restore();}
function v253SupPrev(hero,x,y,w,h,pal){
  var t=MENU.t||0,P=2.6,u=(t%P)/P,K=Math.min(w,h*1.5)/150;
  ctx.save();v232Cham(ctx,x,y,w,h,8);ctx.clip();
  var g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"#0b1424");g.addColorStop(1,"#17243a");ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  ctx.strokeStyle="rgba(120,170,255,0.08)";ctx.lineWidth=1;for(var gx=x+((t*10)%18);gx<x+w;gx+=18){ctx.beginPath();ctx.moveTo(gx,y+h*0.62);ctx.lineTo(gx-(gx-x-w/2)*0.6,y+h);ctx.stroke();}
  ctx.fillStyle="rgba(255,255,255,0.05)";ctx.fillRect(x,y+h*0.62,w,1);
  var hx=x+w*0.2,hy=y+h*0.84,zs=[[0.68,0.7],[0.8,0.86],[0.88,0.66],[0.74,0.95]],i,col=pal||"#ffd54f",fx=[];
  var hs=1;if(hero==="gompa"){hs=1+0.55*Math.min(1,u*5)*(u<0.85?1:Math.max(0,(1-u)/0.15));}
  /* hero */
  var im=typeof skinFull==="function"?skinFull(hero,equippedSkin(hero)):null;
  if(hero==="gompa"&&u>0.1&&u<0.9){ctx.save();ctx.globalAlpha=0.5;ctx.fillStyle="#c6ff00";ctx.beginPath();ctx.ellipse(hx,hy,16*K*hs,5*K*hs,0,0,7);ctx.fill();ctx.restore();}
  if(im){var ih=h*0.62*hs,iw=ih*im.width/im.height;ctx.drawImage(im,hx-iw/2,hy-ih,iw,ih);}else{ctx.fillStyle=col;ctx.beginPath();ctx.arc(hx,hy-h*0.3,h*0.12,0,7);ctx.fill();}
  var ex=hx+h*0.12,ey=hy-h*0.36;
  /* per-hero effect */
  ctx.globalCompositeOperation="lighter";
  if(hero==="classic"){for(i=0;i<11;i++){var a=-0.45+i*0.09,d=(u*1.6-((i*7)%3)*0.06);if(d<0||d>1)continue;var bx=ex+Math.cos(a)*d*w*0.9,by=ey+Math.sin(a)*d*w*0.9;ctx.strokeStyle="#ffe082";ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx-Math.cos(a)*12,by-Math.sin(a)*12);ctx.stroke();ctx.fillStyle="#fff";ctx.fillRect(bx-1.2,by-1.2,2.4,2.4);}
    if(u<0.12){ctx.globalAlpha=1-u/0.12;ctx.drawImage(cfxSoft("#ffb300"),ex-18,ey-18,36,36);ctx.globalAlpha=1;}}
  else if(hero==="trueno"){var tz=zs[Math.floor(t/P)%zs.length],tx=x+w*tz[0],ty=y+h*tz[1]-12*K,on=u<0.75;
    if(on){ctx.strokeStyle="#40c4ff";ctx.lineWidth=5;ctx.globalAlpha=0.45;ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(tx,ty);ctx.stroke();ctx.globalAlpha=1;
      for(var k2=0;k2<2;k2++){ctx.strokeStyle=k2?"#ffffff":"#80d8ff";ctx.lineWidth=k2?1.2:2.4;ctx.beginPath();ctx.moveTo(ex,ey);var seg=7;for(i=1;i<=seg;i++){var f=i/seg,jx=(Math.sin(t*40+i*3.1+k2)*6)*(i<seg?1:0);ctx.lineTo(ex+(tx-ex)*f,ey+(ty-ey)*f+jx);}ctx.stroke();}
      var bz=zs[(Math.floor(t/P)+1)%zs.length],bx2=x+w*bz[0],by2=y+h*bz[1]-12*K;ctx.strokeStyle="#b3e5fc";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo((tx+bx2)/2+Math.sin(t*33)*5,(ty+by2)/2);ctx.lineTo(bx2,by2);ctx.stroke();
      ctx.globalAlpha=0.8;ctx.drawImage(cfxSoft("#40c4ff"),tx-16,ty-16,32,32);ctx.drawImage(cfxSoft("#80d8ff"),ex-12,ey-12,24,24);ctx.globalAlpha=1;}}
  else if(hero==="mr"){for(i=0;i<6;i++){var a2=-0.38+i*0.15,d2=u*1.4;if(d2>1)continue;var kx=ex+Math.cos(a2)*d2*w*0.85,ky=ey+Math.sin(a2)*d2*w*0.85;
      ctx.globalAlpha=0.7;ctx.drawImage(cfxSoft("#ff6d00"),kx-12-Math.cos(a2)*10,ky-12-Math.sin(a2)*10,24,24);ctx.globalAlpha=1;
      ctx.save();ctx.translate(kx,ky);ctx.rotate(t*18+i);ctx.fillStyle="#eceff1";ctx.fillRect(-6,-1.2,9,2.4);ctx.fillStyle="#5d4037";ctx.fillRect(-9,-1.5,3,3);ctx.restore();}}
  else if(hero==="gompa"){if(u>0.18&&u<0.95){var ru=(u-0.18)/0.6;for(i=0;i<2;i++){var rr2=(ru-i*0.18);if(rr2<0||rr2>1)continue;ctx.globalAlpha=(1-rr2)*0.9;ctx.strokeStyle=i?"#ffffff":"#c6ff00";ctx.lineWidth=4*(1-rr2)+1;ctx.beginPath();ctx.ellipse(hx,hy,rr2*w*0.8,rr2*w*0.8*0.32,0,0,7);ctx.stroke();}ctx.globalAlpha=1;}}
  else if(hero==="neizan"){if(u<0.85){for(i=0;i<9;i++){var d3=((t*3.2+i/9)%1),a3=-0.08+Math.sin(i*7.3+Math.floor(t*3.2))*0.12,mx=ex+Math.cos(a3)*d3*w*0.9,my=ey+Math.sin(a3)*d3*w*0.9;ctx.strokeStyle=i%2?"#ffab40":"#fff59d";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(mx-Math.cos(a3)*14,my-Math.sin(a3)*14);ctx.stroke();}
      ctx.globalAlpha=0.6+0.4*Math.sin(t*60);ctx.drawImage(cfxSoft("#ff9100"),ex-14,ey-14,28,28);ctx.globalAlpha=1;}}
  else if(hero==="wajallo"){var bxw=x+w*0.72,byw=y+h*0.8;
    if(u<0.45){var fu=u/0.45,byy=y-10+(byw-y)*fu*fu;ctx.globalCompositeOperation="source-over";ctx.fillStyle="#455a64";ctx.beginPath();ctx.ellipse(bxw,byy,3.5,8,0,0,7);ctx.fill();ctx.fillStyle="#ffeb3b";ctx.fillRect(bxw-3.5,byy-9,7,2);ctx.globalCompositeOperation="lighter";}
    else{var eu=(u-0.45)/0.55,R2=(0.2+eu*0.9)*h*0.7;ctx.globalAlpha=Math.max(0,1-eu*0.9);ctx.drawImage(cfxSoft("#ff6d00"),bxw-R2,byw-R2*1.3,R2*2,R2*2);ctx.drawImage(cfxSoft("#fff59d"),bxw-R2*0.5,byw-R2*0.9,R2,R2);
      ctx.strokeStyle="#ffcc80";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(bxw,byw,R2*1.4,R2*0.4,0,0,7);ctx.stroke();ctx.globalAlpha=Math.max(0,0.4-eu*1.4);ctx.fillStyle="#ffffff";ctx.fillRect(x,y,w,h);ctx.globalAlpha=1;}}
  else if(hero==="capitanpf"){for(i=0;i<3;i++){var wr=((u*2.2-i*0.2));if(wr<0||wr>1)continue;ctx.globalAlpha=(1-wr)*0.8;ctx.strokeStyle="#c6ff00";ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(ex-4,ey-6,6+wr*30,-1.2,0.3);ctx.stroke();}ctx.globalAlpha=1;
    ctx.globalCompositeOperation="source-over";if(u>0.15){var bu=(u-0.15)/0.85;for(i=0;i<7;i++){var ang=bu*6+i*0.9,rx=w*0.22,ry=h*0.16,tz2=zs[i%4],cxp=x+w*tz2[0],cyp=y+h*tz2[1]-h*0.35*(1-bu),px2=cxp+Math.cos(ang)*rx*(1-bu*0.7),py2=cyp+Math.sin(ang)*ry*(1-bu*0.7)-h*0.05,fl=Math.sin(t*22+i*1.7);
      ctx.fillStyle="#cfd8dc";ctx.beginPath();ctx.ellipse(px2,py2,4,2.6,0,0,7);ctx.fill();ctx.strokeStyle="#90a4ae";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(px2-6,py2-3*fl);ctx.lineTo(px2,py2);ctx.lineTo(px2+6,py2-3*fl);ctx.stroke();ctx.fillStyle="#607d8b";ctx.beginPath();ctx.arc(px2+3.5,py2-1,1.6,0,7);ctx.fill();}}
    ctx.globalCompositeOperation="lighter";if(u<0.4){ctx.fillStyle="#c6ff00";ctx.font=v232Font(11,"900");ctx.fillText("♪",ex+6+u*30,ey-10-u*40);ctx.fillText("♫",ex-6+u*20,ey-18-u*30);}}
  ctx.globalCompositeOperation="source-over";
  /* zombies (hit flash while the effect lands) */
  for(i=0;i<zs.length;i++){var zx=x+w*zs[i][0],zy=y+h*zs[i][1],hit=0,dead=0;
    if(hero==="wajallo"){dead=u>0.5?Math.min(1,(u-0.5)*4):0;}else if(hero==="gompa"){var pu=Math.max(0,(u-0.25)*1.4);zx+=pu*w*0.08;hit=u>0.25&&u<0.45;}
    else{var lu=hero==="capitanpf"?0.55:hero==="trueno"?0.1:0.28+i*0.06;hit=u>lu&&u<lu+0.12;dead=u>0.82?Math.min(1,(u-0.82)*6):0;}
    v253Zom(zx,zy,K*1.05,hit&&((t*20|0)%2===0),dead);}
  ctx.restore();
  ctx.strokeStyle=v232A(col,0.55);ctx.lineWidth=1.5;v232Cham(ctx,x+0.75,y+0.75,w-1.5,h-1.5,8);ctx.stroke();
  v253Pill(x+6,y+6,"▶ VISTA PREVIA","rgba(0,0,0,0.55)",col,7.5);
}

/* ---------- right panel tabs ---------- */
function v253Tabs(x,y,w,pal,nOwn){var n=3,gap=4,tw=(w-gap*(n-1))/n,hh=28;
  for(var i=0;i<n;i++){var on=V253.tab===i,xx=x+i*(tw+gap),k=mPressK("v3_tab"+i);ctx.save();ctx.translate(xx+tw/2,y+hh/2);ctx.scale(k,k);ctx.translate(-tw/2,-hh/2);
    if(on){var g=ctx.createLinearGradient(0,0,0,hh);g.addColorStop(0,v232A(pal,0.95));g.addColorStop(1,v232A(v232Shade(pal,-35),0.95));ctx.fillStyle=g;}else ctx.fillStyle="rgba(255,255,255,0.07)";
    v232Skew(ctx,0,0,tw,hh,6);ctx.fill();if(on){ctx.fillStyle="rgba(255,255,255,0.22)";v232Skew(ctx,3,2,tw-6,hh*0.42,5);ctx.fill();}
    ctx.strokeStyle=on?"rgba(255,255,255,0.65)":"rgba(255,255,255,0.14)";ctx.lineWidth=1.2;v232Skew(ctx,0.5,0.5,tw-1,hh-1,6);ctx.stroke();
    var lab=V253_TABS[i][1]+(i===2?" ("+nOwn+")":"");v253T(V253_TABS[i][0],14,hh/2,12,0,"#fff","center","700",0);v253T(lab,24,hh/2+0.5,10.5,tw-30,on?"#10081a":"#e6e0f0","left","900",0);
    ctx.restore();mHit("v3_tab"+i,xx,y,tw,hh,i);}
  return y+hh;}
function v253DrawStats(h,D,x,y,w,hh,pal){
  var S=v253Stats(h.id),since=MENU.hsT!=null?MENU.t-MENU.hsT:9,i;
  /* weapon + passive chips */
  var cw=(w-8)/2,ch=Math.min(44,Math.max(36,hh*0.2));
  [[HS_WI[h.id]||"🔫","ARMA PRINCIPAL",h.wpn,D.wDesc,pal],["🛡️","PASIVA · RASGO",D.pas,D.pDesc,"#69f0ae"]].forEach(function(r,j){var xx=x+j*(cw+8);
    ctx.fillStyle="rgba(255,255,255,0.06)";v232Cham(ctx,xx,y,cw,ch,6);ctx.fill();ctx.fillStyle=r[4];ctx.fillRect(xx,y+6,3,ch-12);
    ctx.strokeStyle=v232A(r[4],0.45);ctx.lineWidth=1;v232Cham(ctx,xx+0.5,y+0.5,cw-1,ch-1,6);ctx.stroke();
    v253T(r[0],xx+17,y+ch/2,16,0,"#fff","center","700",0);v253T(r[1],xx+32,y+9,7.5,cw-38,r[4],"left","900",0);v253T(r[2],xx+32,y+21,12,cw-38,"#fff","left","900");
    v253T(v253Ell(r[3],cw-38,8,"700"),xx+32,y+ch-8,8,cw-38,"#b9b2c8","left","700",0);});
  y+=ch+8;
  var rows=6,avail=hh-ch-8,rowH=Math.max(17,Math.min(27,avail/rows)),lw=Math.min(118,w*0.32),vw=Math.min(92,w*0.24),bx=x+lw,bw=w-lw-vw-6;
  for(i=0;i<rows;i++){var L=V253_STL[i],v=clamp(S.v[i],0.06,1),f=v*hsEase((since-0.05-i*0.06)/0.55),yy=y+i*rowH,cy=yy+rowH/2;
    if(i%2===0){ctx.fillStyle="rgba(255,255,255,0.035)";ctx.fillRect(x,yy,w,rowH);}
    ctx.fillStyle=v232A(L[2],0.22);ctx.beginPath();ctx.arc(x+10,cy,8.5,0,7);ctx.fill();v253T(L[0],x+10,cy+0.5,10,0,"#fff","center","700",0);
    v253T(L[1],x+23,cy+0.5,9.5,lw-26,"#eae4f4","left","900");
    ctx.fillStyle="rgba(0,0,0,0.5)";v232Skew(ctx,bx,cy-5,bw,10,3);ctx.fill();
    if(f>0.001){var g=ctx.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,v232Shade(L[2],-25));g.addColorStop(1,L[2]);ctx.fillStyle=g;v232Skew(ctx,bx,cy-5,Math.max(6,bw*f),10,3);ctx.fill();
      ctx.fillStyle="rgba(255,255,255,0.3)";ctx.fillRect(bx+3,cy-4,Math.max(0,bw*f-8),2);}
    for(var q=1;q<10;q++){ctx.fillStyle="rgba(0,0,0,0.35)";ctx.fillRect(bx+bw*q/10,cy-5,1,10);}
    v253T(v253StatTxt(S,i),x+w,cy+0.5,11,vw,"#ffffff","right","900");}
  if(S.arm>0){v253T("🛡️ Recibe un "+S.arm+" % menos de daño",x+w,y+rows*rowH+9,8.5,w,"#9be7b4","right","800",0);}
}
function v253DrawSuper(h,D,x,y,w,hh,pal){
  var U=V253_SUP[h.id]||V253_SUP.classic,S=v253Stats(h.id),t=MENU.t||0;
  var pw=Math.min(w*0.46,hh*1.25),ph=hh;v253SupPrev(h.id,x,y,pw,ph,pal);
  var rx=x+pw+12,rw=w-pw-12,ey=y+20;
  /* emblem */
  var er=17,ecx=rx+er+1;ctx.save();ctx.translate(ecx,ey);ctx.rotate(t*0.6);ctx.strokeStyle=v232A(pal,0.85);ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.beginPath();ctx.arc(0,0,er+3,0,7);ctx.stroke();ctx.setLineDash([]);ctx.restore();
  var eg=ctx.createRadialGradient(ecx-5,ey-6,2,ecx,ey,er);eg.addColorStop(0,"#ffffff");eg.addColorStop(0.25,pal);eg.addColorStop(1,v232Shade(pal,-55));ctx.fillStyle=eg;ctx.beginPath();ctx.arc(ecx,ey,er,0,7);ctx.fill();
  v253T(U.ic,ecx,ey+1,17,0,"#fff","center","700",0);
  v253T("SUPERATAQUE",rx+er*2+10,ey-8,8.5,rw-er*2-12,"#e1bee7","left","900",0);v253T(D.ulti,rx+er*2+10,ey+7,15,rw-er*2-12,"#ffffff","left","900");
  var dy=ey+er+12,dsz=Math.max(28,hh-(dy-y)-70),maxL=Math.max(2,Math.floor(dsz/13)),wr=v253Wrap(D.uDesc,rw,10.5,"700",maxL);
  for(var i=0;i<wr.l.length;i++)v253T(wr.l[i],rx,dy+i*wr.f*1.28,wr.f,rw,"#ddd6ea","left","700",0);
  /* stat chips */
  var cy=y+hh-62,cw=(rw-8)/3,chips=[["⏱️","DURACIÓN",U.dur],["🔋","CARGA",v253StatTxt(S,5)],["🎯","TIPO",U.type]];
  for(i=0;i<3;i++){var cx=rx+i*(cw+4);ctx.fillStyle="rgba(255,255,255,0.07)";v232Cham(ctx,cx,cy,cw,36,5);ctx.fill();ctx.fillStyle=v232A(pal,0.8);ctx.fillRect(cx,cy+34,cw*0.4,2);
    v253T(chips[i][0]+" "+chips[i][1],cx+cw/2,cy+10,7.5,cw-6,"#b8b0c8","center","900",0);v253T(chips[i][2],cx+cw/2,cy+25,10.5,cw-6,"#fff","center","900");}
  ctx.fillStyle="rgba(206,147,216,0.12)";v232Cham(ctx,rx,y+hh-20,rw,20,4);ctx.fill();v253T("👆 "+U.aim,rx+rw/2,y+hh-10,9,rw-8,"#e1bee7","center","800",0);
}
function v253SkinGeom(n,x,y,w,hh){var gap=6,cols=Math.max(3,Math.floor((w+gap)/(66+gap))),cw=(w-gap*(cols-1))/cols,ch=Math.min(cw*1.22,98),rows=Math.floor((hh+gap)/(ch+gap));
  if(rows<2&&(hh-gap)/2>=72){rows=2;ch=(hh-gap)/2;}if(rows<1){rows=1;ch=Math.max(40,hh);}return{cols:cols,rows:rows,cw:cw,ch:ch,per:cols*rows,gap:gap};}
function v253Card(h,o,x,y,cw,chh,foc,eq){
  var s=o.s,r=v253Rar(s),R=RAR[r],rc=v253Col(r,o.i*40),t=MENU.t||0,k=mPressK("v3_sk"+o.i),lift=foc?-2:0;
  ctx.save();ctx.translate(x+cw/2,y+chh/2+lift);ctx.scale(k,k);ctx.translate(-cw/2,-chh/2);
  var g=ctx.createLinearGradient(0,0,0,chh);g.addColorStop(0,"rgba(255,255,255,0.08)");g.addColorStop(1,v232A(R.c==="rainbow"?"#ffd54f":R.c,0.28));ctx.fillStyle=g;v232Cham(ctx,0,0,cw,chh,7);ctx.fill();
  var th=typeof skinThumb==="function"?skinThumb(h.id,s.id,64):null,ts=Math.min(cw-8,chh-38);
  if(th){ctx.save();v232Cham(ctx,(cw-ts)/2,4,ts,ts,5);ctx.clip();ctx.fillStyle="rgba(0,0,0,0.35)";ctx.fillRect((cw-ts)/2,4,ts,ts);var bb=o.ok?0:Math.sin(t*2+o.i)*0;ctx.drawImage(th,(cw-ts)/2,4+bb,ts,ts);if(!o.ok){ctx.fillStyle="rgba(8,6,16,0.38)";ctx.fillRect((cw-ts)/2,4,ts,ts);}ctx.restore();}
  else{ctx.fillStyle="rgba(255,255,255,0.08)";v232Cham(ctx,(cw-ts)/2,4,ts,ts,5);ctx.fill();v253T("👕",cw/2,4+ts/2,16,0,"#fff","center","700",0);}
  /* shine sweep for épica+ */
  if(R.o>=2){var sx=((t*0.5+o.i*0.37)%1.6-0.3)*cw*1.6;ctx.save();v232Cham(ctx,0,0,cw,chh,7);ctx.clip();var sg=ctx.createLinearGradient(sx,0,sx+cw*0.35,chh);sg.addColorStop(0,"rgba(255,255,255,0)");sg.addColorStop(0.5,"rgba(255,255,255,0.22)");sg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=sg;ctx.fillRect(0,0,cw,chh);ctx.restore();}
  v253RarPill(4,4+ts-12,r,7,cw-8);
  ctx.font=v232Font(9.5,"900");if(ctx.measureText(s.name).width<=cw-6)v253T(s.name,cw/2,ts+14,9.5,cw-6,"#fff","center","900");else{var nw2=v253Wrap(s.name,cw-6,8,"900",2);for(var q2=0;q2<nw2.l.length;q2++)v253T(nw2.l[q2],cw/2,ts+(nw2.l.length>1?10+q2*(nw2.f+1):14),nw2.f,cw-6,"#fff","center","900");}
  var st,sc;if(o.ok){st=eq?"✔ EQUIPADA":"EQUIPAR";sc=eq?"#ffd54f":"#b9f6ca";}else{var Q=v253Req(h.id,s);st=Q.chip;sc=Q.cur==="gems"?"#80deea":Q.cur==="coins"?"#ffe082":"#d1c4e9";}
  ctx.fillStyle="rgba(0,0,0,0.45)";v232Cham(ctx,4,chh-15,cw-8,12,3);ctx.fill();v253T(st,cw/2,chh-8.5,8,cw-12,sc,"center","900",0);
  ctx.strokeStyle=eq?"#ffd54f":foc?"#ffffff":rc;ctx.lineWidth=eq||foc?2.2:1.4;v232Cham(ctx,0.7,0.7,cw-1.4,chh-1.4,7);ctx.stroke();
  if(!o.ok)v253T("🔒",cw-10,11,9,0,"#fff","center","700",0);
  ctx.restore();mHit("v3_sk"+o.i,x,y,cw,chh,o.i);
}
function v253DrawSkins(h,x,y,w,hh,pal){
  var Ls=v253Lists(h.id),list=V253.skv?Ls.lock:Ls.own,eqId=equippedSkin(h.id),foc=(MENU.previewSkin&&MENU.previewSkin.hero===h.id)?MENU.previewSkin.id:eqId;
  /* owned / unlockable toggle */
  var tw=Math.min(170,(w-70)/2),th=24;[["✔ MIS ASPECTOS ("+Ls.own.length+")",0],["🔓 POR DESBLOQUEAR ("+Ls.lock.length+")",1]].forEach(function(q,j){var on=V253.skv===j,xx=x+j*(tw+5);
    ctx.fillStyle=on?v232A(pal,0.9):"rgba(255,255,255,0.07)";v232Cham(ctx,xx,y,tw,th,5);ctx.fill();ctx.strokeStyle=on?"#ffffff":"rgba(255,255,255,0.16)";ctx.lineWidth=1;v232Cham(ctx,xx+0.5,y+0.5,tw-1,th-1,5);ctx.stroke();
    v253T(q[0],xx+tw/2,y+th/2+0.5,9.5,tw-10,on?"#10081a":"#e6e0f0","center","900",0);mHit("v3_skv"+j,xx,y,tw,th,j);});
  var gy=y+th+8,gh=hh-th-8-22,G=v253SkinGeom(list.length,x,gy,w,gh),pages=Math.max(1,Math.ceil(list.length/G.per));V253.pg=Math.min(V253.pg,pages-1);
  if(pages>1){var px=x+w-62;mButton("v3_pgp",px,y,24,th,"‹",null,"dark",{fs:15,r:6});v253T((V253.pg+1)+"/"+pages,px+31,y+th/2,9,22,"#fff","center","900",0);mButton("v3_pgn",px+38,y,24,th,"›",null,"dark",{fs:15,r:6});}
  if(!list.length){ctx.fillStyle="rgba(255,255,255,0.05)";v232Cham(ctx,x,gy,w,Math.min(gh,90),8);ctx.fill();v253T(V253.skv?"🏆 ¡Tienes todos los aspectos!":"Aún no tienes aspectos",x+w/2,gy+Math.min(gh,90)/2,12,w-20,"#e6e0f0","center","900");}
  var off=V253.pg*G.per,gw=G.cols*G.cw+(G.cols-1)*G.gap,gx=x+(w-gw)/2;
  for(var i=off;i<Math.min(list.length,off+G.per);i++){var j=i-off,cx=gx+(j%G.cols)*(G.cw+G.gap),cy=gy+Math.floor(j/G.cols)*(G.ch+G.gap);v253Card(h,list[i],cx,cy,G.cw,G.ch,list[i].s.id===foc,list[i].s.id===eqId&&list[i].ok);}
  if(!V253.skv&&Ls.lock.length){var nOn=Math.min(list.length,off+G.per)-off;if(nOn<G.per){var gj=nOn,gx2=gx+(gj%G.cols)*(G.cw+G.gap),gy2=gy+Math.floor(gj/G.cols)*(G.ch+G.gap),kk=mPressK("v3_more");
    ctx.save();ctx.translate(gx2+G.cw/2,gy2+G.ch/2);ctx.scale(kk,kk);ctx.translate(-G.cw/2,-G.ch/2);ctx.setLineDash([4,3]);ctx.strokeStyle=v232A(pal,0.7);ctx.lineWidth=1.4;v232Cham(ctx,0.7,0.7,G.cw-1.4,G.ch-1.4,7);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=v232A(pal,0.08);v232Cham(ctx,0,0,G.cw,G.ch,7);ctx.fill();v253T("🔓",G.cw/2,G.ch*0.36,18,0,"#fff","center","700",0);v253T("+"+Ls.lock.length,G.cw/2,G.ch*0.6,13,G.cw-8,"#fff","center","900");v253T("POR DESBLOQUEAR",G.cw/2,G.ch*0.78,7.5,G.cw-8,"#d1c4e9","center","900",0);
    ctx.restore();mHit("v3_skv1",gx2,gy2,G.cw,G.ch,1);}}
  /* focused outfit line */
  var fd=skinDef(h.id,foc);if(fd){var iy=y+hh-9,fok=skinOk(h.id,fd),nm=fd.name,wN=v253T(nm,x,iy,11,w*0.4,"#fff","left","900");ctx.font=v232Font(wN,"900");var nw=Math.min(w*0.4,ctx.measureText(nm).width);
    var pwid=v253RarPill(x+nw+8,iy-7,v253Rar(fd),8,90);var Q=fok?null:v253Req(h.id,fd),st=fok?(fd.id===eqId?"✔ Equipado":"Toca para equipar"):Q.chip+" · "+(Q.act==="buy"?"¡Puedes comprarla!":"toca para ver cómo");
    v253T(st,x+w,iy,9,w-nw-pwid-20,fok?"#b9f6ca":"#cfc6df","right","800",0);}
}

/* ---------- lock card (replaces every toast on this screen) ---------- */
function v253OpenSkinCard(hero,s){if(s.real&&typeof skinWarm==="function")skinWarm(hero,s.id);MENU.previewSkin={hero:hero,id:s.id};V253.card={kind:"skin",hero:hero,id:s.id,t:MENU.t};try{sfx("card");}catch(e){}}
function v253OpenHeroCard(hero){V253.card={kind:"hero",hero:hero,t:MENU.t};try{if(typeof v232Snd==="function")v232Snd("ui_error");else sfx("hurt");}catch(e){}}
function v253DrawCard(px,py,pw,ph){
  var C=V253.card;if(!C)return;var u=clamp((MENU.t-C.t)/0.24,0,1),e=1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2),a=clamp(u*1.6,0,1);
  ctx.save();ctx.globalAlpha=a*0.86;ctx.fillStyle="#05040b";v232Cham(ctx,px,py,pw,ph,12);ctx.fill();ctx.restore();
  mHit("v3_card_bg",0,0,SW,SH,null);
  var hero=C.hero,h=HEROES.filter(function(q){return q.id===hero;})[0],s=C.kind==="skin"?skinDef(hero,C.id):null,Q0=s?v253Req(hero,s):null,nb=Q0?((Q0.lvP!=null?1:0)+(Q0.pcN&&(Q0.pc>0||s.ex||s.lv)?1:0)):0;
  var w=Math.min(pw-20,430),hh=Math.min(ph-16,74+56+nb*17+(nb?8:4)+46),x=px+(pw-w)/2,y=py+(ph-hh)/2;
  var r=s?v253Rar(s):"legendaria",rc=s?v253Col(r):(HS_PAL[hero]||"#ffd54f");
  ctx.save();ctx.globalAlpha=a;ctx.translate(x+w/2,y+hh/2);ctx.scale(e,e);ctx.translate(-w/2,-hh/2);
  ctx.fillStyle="rgba(0,0,0,0.35)";v232Cham(ctx,-2,4,w+4,hh+2,12);ctx.fill();
  var g=ctx.createLinearGradient(0,0,0,hh);g.addColorStop(0,"rgba(34,30,56,0.97)");g.addColorStop(1,"rgba(14,12,26,0.98)");ctx.fillStyle=g;v232Cham(ctx,0,0,w,hh,12);ctx.fill();
  var hg=ctx.createLinearGradient(0,0,w,0);hg.addColorStop(0,v232A(rc.charAt(0)==="#"?rc:"#ffd54f",0.35));hg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=hg;ctx.fillRect(0,0,w,46);
  ctx.strokeStyle=rc;ctx.lineWidth=1.6;v232Cham(ctx,0.8,0.8,w-1.6,hh-1.6,12);ctx.stroke();
  /* header */
  var th=s?(typeof skinThumb==="function"?skinThumb(hero,s.id,64):null):(typeof skinThumb==="function"?skinThumb(hero,"orig",64):null);
  ctx.fillStyle="rgba(0,0,0,0.4)";v232Cham(ctx,12,10,52,52,6);ctx.fill();if(th){ctx.save();v232Cham(ctx,12,10,52,52,6);ctx.clip();ctx.drawImage(th,12,10,52,52);ctx.restore();}ctx.strokeStyle=rc;ctx.lineWidth=1.5;v232Cham(ctx,12.5,10.5,51,51,6);ctx.stroke();
  v253T("🔒",58,14,11,0,"#fff","center","700",0);
  var tx=74,tw=w-74-44;
  if(s){v253T(s.name,tx,22,16,tw,"#fff","left","900");var pwd=v253RarPill(tx,34,r,8.5,110);v253T("Aspecto para "+(h?h.name:hero),tx+pwd+8,41,9.5,tw-pwd-8,"#cfc6df","left","800",0);}
  else{v253T((h?h.name:hero).toUpperCase(),tx,22,16,tw,"#fff","left","900");v253Pill(tx,34,"🔒 HÉROE BLOQUEADO","#ffd54f","#1a1000",8.5,150);}
  /* requirement */
  var ry=74,Q=s?v253Req(hero,s):null,ic=s?Q.ic:"🗝️",t1=s?Q.t:v253HeroReq(hero)[0],t2=s?Q.sub:v253HeroReq(hero)[1];
  ctx.fillStyle="rgba(255,255,255,0.06)";v232Cham(ctx,12,ry,w-24,50,6);ctx.fill();ctx.fillStyle=rc;ctx.fillRect(12,ry+8,3,34);
  ctx.fillStyle=v232A(rc.charAt(0)==="#"?rc:"#ffd54f",0.2);ctx.beginPath();ctx.arc(38,ry+25,15,0,7);ctx.fill();v253T(ic,38,ry+26,16,0,"#fff","center","700",0);
  v253T(s?"CÓMO CONSEGUIRLA":"CÓMO DESBLOQUEARLO",62,ry+11,7.5,w-90,"#b8b0c8","left","900",0);v253T(t1,62,ry+26,13,w-86,"#fff","left","900");v253T(t2,62,ry+41,9,w-86,Q&&Q.act==="buy"?"#b9f6ca":"#cfc6df","left","700",0);
  var by2=ry+60;
  if(Q&&(Q.lvP!=null||Q.pcN)){var bw=w-24,bars=[];if(Q.lvP!=null)bars.push(["⭐ NIVEL",Q.lvP,account.level+"/"+s.lv,"#ffd54f"]);if(Q.pcN&&(Q.pc>0||s.ex||s.lv))bars.push(["🧩 PIEZAS",Math.min(1,Q.pc/Q.pcN),Q.pc+"/"+Q.pcN,"#80deea"]);
    bars.forEach(function(b){v253T(b[0],12,by2+6,8,70,"#d1c4e9","left","900",0);ctx.fillStyle="rgba(0,0,0,0.5)";v232Skew(ctx,84,by2,bw-140,11,3);ctx.fill();if(b[1]>0){ctx.fillStyle=b[3];v232Skew(ctx,84,by2,Math.max(6,(bw-140)*b[1]),11,3);ctx.fill();}v253T(b[2],w-14,by2+6,9.5,50,"#fff","right","900",0);by2+=17;});}
  ctx.restore();
  /* actions (absolute coords: mButton blits in screen space) */
  mHit("v3_card_body",x,y,w,hh,null);
  ctx.save();ctx.globalAlpha=a;
  var bh=34,bw2=Math.min(190,(w-36)/2),bx=x+w-12-bw2,byy=y+hh-bh-12;
  mButton("v3_card_x",x+w-40,y+8,32,30,"✕",null,"dark",{fs:15,r:6,enter:a});
  mButton("v3_cardno",x+12,byy,Math.min(110,w-bw2-36),bh,"CERRAR",null,"dark",{fs:13,enter:a});
  if(s){if(Q.act==="buy")mButton("v3_buy",bx,byy,bw2,bh,"COMPRAR "+(Q.cur==="gems"?"💎":"🪙")+" "+fmtN(Q.price),null,Q.cur==="gems"?"teal":"green",{fs:13,shine:1,enter:a});
    else if(Q.act==="poor")mButton("v3_poor",bx,byy,bw2,bh,"TE FALTAN "+fmtN(Q.price-PROF.coins)+" 🪙",null,"grey",{fs:12,enter:a});
    else if(Q.act==="shop")mButton("v3_shop",bx,byy,bw2,bh,"IR A LA TIENDA","🛒","purple",{fs:13,enter:a});
    else mButton("v3_play",bx,byy,bw2,bh,"¡A JUGAR!","▶","play",{fs:13,enter:a});}
  else mButton("v3_play",bx,byy,bw2,bh,"¡A JUGAR!","▶","play",{fs:13,enter:a});
  ctx.restore();
}

/* ---------- the screen ---------- */
drawHeroes=function(){
  menuBg(0.35);mBack();mTitle(MENU.heroMode==="play"?"Elige tu héroe":"Héroes");drawTopBar();
  var s=layout.safe,h=HEROES[MENU.heroIdx]||HEROES[0],D=HSEL[h.id]||HSEL.classic,pal=HS_PAL[h.id]||"#ff8f00",locked=v253Locked(h.id),i;
  if(h.id==="capitanpf"&&typeof pfLoad==="function")pfLoad();if(h.id==="wajallo"&&typeof wjLoad==="function")wjLoad();
  var aw=SW-s.l-s.r,stageW=Math.min(aw*0.4,380),x0=s.l+6,cx=x0+stageW/2,top=s.t+46,fy=SH-s.b-56,H=Math.max(120,Math.min((fy-top-46)*1.0,232));
  var since=MENU.hsT!=null?MENU.t-MENU.hsT:9,slide=hsEase(since/0.32),dir=MENU.hsDir||1;
  var sk=MENU.previewSkin&&MENU.previewSkin.hero===h.id?MENU.previewSkin.id:equippedSkin(h.id);
  v253Stage(h,D,cx,fy,H,sk,locked,slide,dir,stageW);
  /* name + tags */
  var nf=v232Fit(h.name.toUpperCase(),24,stageW-90);v253T(h.name.toUpperCase(),cx,top+10,nf,stageW-90,"#fff","center","900");
  ctx.font=v232Font(9.5,"900");var t1=D.role,t2=locked?"🔒 BLOQUEADO":D.rar,w1=ctx.measureText(t1).width+16,w2=ctx.measureText(t2).width+16,tx=cx-(w1+w2+6)/2,ty=top+25;
  v253Pill(tx,ty,t1,pal,"#160a00",9.5);v253Pill(tx+w1+6,ty,t2,locked?"#ffd54f":D.rc,locked?"#1a1000":"#fff",9.5);if(locked)mHit("v3_hlock",tx+w1+6,ty,w2,17,null);
  var sd=skinDef(h.id,sk);if(sd&&sk!=="orig"){var pv=MENU.previewSkin&&MENU.previewSkin.hero===h.id&&!skinOk(h.id,sd);v253T((pv?"👁 Vista previa: ":"👕 ")+sd.name,cx,ty+30,9.5,stageW-20,pv?"#ffe082":"#e6e0f0","center","800");}
  /* arrows */
  var ay=(top+fy)/2,ab=36;mButton("hs_prev",x0+2,ay-ab/2,ab,ab,"‹",null,"dark",{fs:22,r:8});mButton("hs_next",x0+stageW-ab-2,ay-ab/2,ab,ab,"›",null,"dark",{fs:22,r:8});
  /* hero strip + lock badges */
  var h0=MENU.hits.length;if(typeof v232HeroStrip==="function")v232HeroStrip(cx,SH-s.b-24);
  for(i=h0;i<MENU.hits.length;i++){var q=MENU.hits[i];if(q.id==="hs_dot"&&HEROES[q.data]&&v253Locked(HEROES[q.data].id)){ctx.fillStyle="rgba(6,4,12,0.45)";v232Cham(ctx,q.x,q.y,q.w,q.h,6);ctx.fill();v253T("🔒",q.x+q.w-7,q.y+8,8,0,"#fff","center","700",0);}}
  MENU.hits.unshift({id:"hs_stage",x:x0,y:top,w:stageW,h:fy-top+10,data:null});
  /* right panel */
  var px=x0+stageW+8,pw=SW-s.r-10-px,py=s.t+50,ph=SH-s.b-10-py;mPanel(px,py,pw,ph,12,0.92);
  var ix=px+12,iw=pw-24,Ls=v253Lists(h.id),y=v253Tabs(ix,py+10,iw,pal,Ls.own.length)+10,cb=py+ph-48,ch=cb-y-4;
  if(V253.tab===0)v253DrawStats(h,D,ix,y,iw,ch,pal);else if(V253.tab===1)v253DrawSuper(h,D,ix,y,iw,ch,pal);else v253DrawSkins(h,ix,y,iw,ch,pal);
  /* bottom row */
  var by=py+ph-42,play=MENU.heroMode==="play",isSel=selectedHero===h.id,mbw=Math.min(180,iw*0.5);
  ctx.fillStyle="rgba(255,255,255,0.08)";ctx.fillRect(ix,by-6,iw,1);
  var esk=skinDef(h.id,equippedSkin(h.id));v253T("👕 ASPECTO",ix,by+9,8,iw-mbw-14,"#b8b0c8","left","900",0);v253T(esk?esk.name:"Original",ix,by+24,12,iw-mbw-14,"#fff","left","900");
  if(locked)mButton("v3_hlock",ix+iw-mbw,by,mbw,34,"BLOQUEADO","🔒","grey",{fs:14});
  else if(play)mButton("hs_play",ix+iw-mbw,by,mbw,34,"¡JUGAR!",null,"play",{fs:16,shine:1});
  else mButton("pickhero",ix+iw-mbw,by,mbw,34,isSel?"ELEGIDO ✔":"ELEGIR",null,isSel?"green":"play",{fs:15});
  var pu=(MENU.t-V253.pickT)/0.5;if(pu>=0&&pu<1&&typeof cfxSoft==="function"){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-pu)*0.8;ctx.drawImage(cfxSoft("#69f0ae"),ix+iw-mbw/2-mbw*0.6,by+17-mbw*0.6,mbw*1.2,mbw*1.2);ctx.restore();}
  if(V253.card)v253DrawCard(px,py,pw,ph);
  if(MENU.hsInfo)hsDrawInfo(h,D,pal);
};

/* ---------- input ---------- */
(function(){
  function ok(){try{sfx("click");}catch(e){}}
  var _ma=menuAction;
  menuAction=function(h){
    var st=game&&game.state,id=h&&h.id;
    if(st==="heroes"&&!MENU.hsInfo&&id!=="back"){
      var hero=(HEROES[MENU.heroIdx]||HEROES[0]).id;
      if(V253.card){var C=V253.card;
        if(id==="v3_card_x"||id==="v3_cardno"||id==="v3_card_bg"){ok();V253.card=null;if(C.kind==="skin"&&MENU.previewSkin&&MENU.previewSkin.id===C.id){}return;}
        if(id==="v3_buy"&&C.kind==="skin"){var s=skinDef(C.hero,C.id),Q=v253Req(C.hero,s);
          if(Q.act==="buy"){if(Q.cur==="coins"){if(PROF.coins<Q.price)return;PROF.coins-=Q.price;PROF.own["skin:"+C.hero+":"+s.id]=1;PROF.eq.skin[C.hero]=s.id;if(PROF.pieces)delete PROF.pieces[C.hero+":"+s.id];profSave();try{sfx("rarity3");}catch(e){}try{checkAchievements(0);}catch(e){}}
            else{SHOP.buy={kind:"skin",hero:C.hero,id:s.id,cur:"gems",p:Q.price,offer:null};shopBuyConfirm();}
            MENU.previewSkin=null;V253.card=null;V253.skv=0;V253.pg=0;V253.swT=MENU.t;V253.bought=(V253.bought|0)+1;}
          return;}
        if(id==="v3_shop"){ok();var c2=V253.card;V253.card=null;if(typeof SHOP!=="undefined"){SHOP.buy=null;SHOP.hero=c2.hero;SHOP.tab=1;}try{sfx("card");}catch(e){}menuGo("shop");return;}
        if(id==="v3_play"){ok();V253.card=null;try{sfx("whoosh");}catch(e){}MENU.heroMode=null;menuGo("levels");return;}
        if(id==="v3_poor"){try{sfx("hurt");}catch(e){}return;}
        return;}
      if(/^v3_tab\d$/.test(id)){if(V253.tab!==h.data){ok();V253.tab=h.data;V253.tabT=MENU.t;}return;}
      if(/^v3_skv\d$/.test(id)){if(V253.skv!==h.data){ok();V253.skv=h.data;V253.pg=0;}return;}
      if(id==="v3_pgp"||id==="v3_pgn"){ok();V253.pg+=id==="v3_pgn"?1:-1;var Ls=v253Lists(hero),n=(V253.skv?Ls.lock:Ls.own).length,G=v253SkinGeom(n,0,0,1,1);V253.pg=Math.max(0,V253.pg);return;}
      if(/^v3_sk\d+$/.test(id)){var sk=SKINS[hero][h.data];if(!sk)return;
        if(skinOk(hero,sk)){ok();if(sk.real&&typeof skinWarm==="function")skinWarm(hero,sk.id);PROF.eq.skin[hero]=sk.id;profSave();MENU.previewSkin=null;V253.swT=MENU.t;return;}
        v253OpenSkinCard(hero,sk);return;}
      if(id==="v3_hlock"){v253OpenHeroCard(hero);return;}
      if((id==="hs_play"||id==="pickhero")&&v253Locked(hero)){v253OpenHeroCard(hero);return;}
      if(id==="pickhero"){try{sfx("rarity2");}catch(e){}selectedHero=hero;saveHeroChoice();V253.pickT=MENU.t;return;}
    }
    return _ma.apply(this,arguments);
  };
  var _hg=hsGo;hsGo=function(){V253.card=null;V253.pg=0;MENU.previewSkin=null;return _hg.apply(this,arguments);};
  var _mgo=menuGo;menuGo=function(st){if(st==="heroes"){V253.card=null;V253.skv=0;V253.pg=0;}else V253.card=null;return _mgo.apply(this,arguments);};
  /* swipe on the stage is disabled while the lock card is open */
  var _md=menuDown;menuDown=function(p){if(game&&game.state==="heroes"&&V253.card){MENU.hsSwipe=null;var hh=menuHitAt(p.x,p.y);if(hh&&hh.id==="hs_stage"){return;}}return _md.apply(this,arguments);};
})();

/* ---------- menu toasts → glass banner (top centre, icon badge, fitted text, never over the bottom bars) ---------- */
drawToasts=function(){
  var i,t,s=layout.safe;
  if(MENU.lvToast){menuToast("⭐ ¡Subes a nivel "+MENU.lvToast+"!","#b388ff");MENU.lvToast=0;try{sfx("level");}catch(e){}}
  for(i=0;i<MENU.toasts.length;i++){
    t=MENU.toasts[i];t.t+=MENU.dt;if(t.t>3.4){MENU.toasts.splice(i,1);i--;continue;}
    var a=clamp(Math.min(t.t*5,(3.4-t.t)*2.5),0,1),e=1-Math.pow(1-clamp(t.t*4,0,1),3);
    var txt=String(t.txt),m=txt.match(/^(\S+)\s+(.*)$/),ic=m&&!/[A-Za-zÁÉÍÓÚáéíóúÑñ0-9]/.test(m[1])?m[1]:"",body=ic?m[2]:txt,lock=ic==="🔒";
    var maxW=Math.min(520,SW-s.l-s.r-80),bw=0;ctx.font=v232Font(12,"800");bw=Math.min(maxW,ctx.measureText(body).width+(ic?56:28)+(lock?0:0));
    var wr=v253Wrap(body,bw-(ic?56:28),12,"800",2),hh=wr.l.length>1?46:34,x=SW/2-bw/2,y=s.t+48+i*(hh+6)-(1-e)*16;
    ctx.save();ctx.globalAlpha=a;ctx.fillStyle="rgba(0,0,0,0.35)";v232Cham(ctx,x,y+3,bw,hh,8);ctx.fill();
    var g=ctx.createLinearGradient(0,y,0,y+hh);g.addColorStop(0,"rgba(30,26,48,0.96)");g.addColorStop(1,"rgba(14,12,24,0.97)");ctx.fillStyle=g;v232Cham(ctx,x,y,bw,hh,8);ctx.fill();
    ctx.fillStyle=t.col;ctx.fillRect(x,y+6,3,hh-12);ctx.strokeStyle=v232A(t.col.charAt(0)==="#"?t.col:"#ffffff",0.55);ctx.lineWidth=1;v232Cham(ctx,x+0.5,y+0.5,bw-1,hh-1,8);ctx.stroke();
    var tx=x+14;if(ic){ctx.fillStyle=v232A(t.col.charAt(0)==="#"?t.col:"#ffffff",0.2);ctx.beginPath();ctx.arc(x+24,y+hh/2,12,0,7);ctx.fill();v253T(ic,x+24,y+hh/2+1,13,0,"#fff","center","700",0);tx=x+44;}
    for(var k=0;k<wr.l.length;k++)v253T(wr.l[k],tx,y+hh/2+(k-(wr.l.length-1)/2)*(wr.f+3),wr.f,bw-(tx-x)-10,k===0?"#ffffff":"#e6e0f0","left","800",0);
    ctx.restore();}
};

window.__v253={state:function(){return{tab:V253.tab,skv:V253.skv,pg:V253.pg,card:V253.card?{kind:V253.card.kind,hero:V253.card.hero,id:V253.card.id||null}:null,ovf:V253.ovf,ovfL:V253.ovfL.slice(),frames:V253.frames,hero:(HEROES[MENU.heroIdx]||{}).id,bought:V253.bought|0,toasts:MENU.toasts.length};},
  lists:function(hero){var L=v253Lists(hero||(HEROES[MENU.heroIdx]||{}).id);return{own:L.own.map(function(o){return{id:o.s.id,rar:v253Rar(o.s),i:o.i};}),lock:L.lock.map(function(o){var Q=v253Req(hero||(HEROES[MENU.heroIdx]||{}).id,o.s);return{id:o.s.id,rar:v253Rar(o.s),i:o.i,chip:Q.chip,act:Q.act};})};},
  stats:function(id){return v253Stats(id);},resetOvf:function(){V253.ovf=0;V253.ovfL=[];},
  hit:function(id,data){var H=MENU.hits.filter(function(q){return q.id===id&&(data==null||q.data===data);});var q=H[H.length-1];if(!q)return null;return{x:q.x+q.w/2,y:q.y+q.h/2,w:q.w,h:q.h};}};
