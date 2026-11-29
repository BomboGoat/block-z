/* v23.2 — professional lobby (Fortnite-lobby-inspired, no third-party assets), a distinct identity per menu section,
   role-based buttons (primary / secondary / success / ghost / danger / tab / icon / nav) instead of one oval everywhere,
   screen-wipe transitions, press/pop/hover micro-animations and synthesized UI sounds routed through the AudioManager.
   Perf: every static layer is baked once per screen size (backdrops at <=1.25 px/unit, buttons cached by mButton);
   per frame only the hero, a few particles and the UI are drawn. Saves untouched (the lobby world pick lives in its own
   localStorage key). */
var V232={bg:{},bgKeys:[],tr:null,pop:null,hover:null,w:0,parts:{},snd:0,mute:0,lastSnd:{}};
var V232_TH={
  title:{a:"#ffd84a",b0:"#070b18",b1:"#16223f",pat:"none"},
  levels:{a:"#ffd84a",b0:"#0b0912",b1:"#231a36",p0:"rgba(40,30,60,0.88)",p1:"rgba(20,14,32,0.92)",pat:"dots"},
  heroes:{a:"#4fc3ff",b0:"#04101c",b1:"#0c3050",p0:"rgba(16,44,72,0.86)",p1:"rgba(8,22,40,0.92)",pat:"studio",part:"dust"},
  shop:{a:"#ff4fa3",b0:"#12041a",b1:"#3d0c4f",p0:"rgba(58,16,72,0.88)",p1:"rgba(30,8,40,0.92)",pat:"stripes",part:"spark"},
  pass:{a:"#ffc93c",b0:"#04161a",b1:"#0b4246",p0:"rgba(14,60,62,0.86)",p1:"rgba(6,30,34,0.92)",pat:"chevron",part:"spark"},
  missions:{a:"#8be36b",b0:"#061209",b1:"#173a1c",p0:"rgba(26,60,30,0.86)",p1:"rgba(12,30,16,0.92)",pat:"diag"},
  stats:{a:"#5ad1ff",b0:"#0a0e14",b1:"#1a2330",p0:"rgba(30,40,54,0.92)",p1:"rgba(18,24,34,0.95)",pat:"grid",panel:"left"},
  achievements:{a:"#ffb347",b0:"#140b03",b1:"#45270a",p0:"rgba(70,42,14,0.86)",p1:"rgba(34,20,6,0.92)",pat:"rays",part:"spark"},
  unlocks:{a:"#b388ff",b0:"#0c0720",b1:"#2a1858",p0:"rgba(44,28,92,0.86)",p1:"rgba(22,14,48,0.92)",pat:"hex"},
  profile:{a:"#6aa8ff",b0:"#060c1e",b1:"#182a58",p0:"rgba(26,42,88,0.86)",p1:"rgba(12,20,44,0.92)",pat:"diag",panel:"left"},
  settings:{a:"#ffd84a",b0:"#0e1013",b1:"#1c2026",p0:"rgba(34,38,46,0.94)",p1:"rgba(22,25,30,0.96)",pat:"none",panel:"none",part:"none"}
};
V232_TH.credits=V232_TH.settings;V232_TH.howto=V232_TH.settings;
function v232Th(st){return V232_TH[st||(game&&game.state)]||V232_TH.levels;}
function v232On(){return !!(typeof game!=="undefined"&&game&&MENU_ST[game.state]&&!(game.state==="settings"&&typeof prevSettings!=="undefined"&&prevSettings==="pause"));}
function v232K(){try{var m=ctx.getTransform();return Math.abs(m.a)||1;}catch(e){return dpr||1;}}
/* ---------- shape + text kit ---------- */
function v232Cham(g,x,y,w,h,c){c=Math.max(0,Math.min(c,h/2,w/2));g.beginPath();g.moveTo(x+c,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h-c);g.lineTo(x+w-c,y+h);g.lineTo(x,y+h);g.lineTo(x,y+c);g.closePath();}
function v232Skew(g,x,y,w,h,s){g.beginPath();g.moveTo(x+s,y);g.lineTo(x+w,y);g.lineTo(x+w-s,y+h);g.lineTo(x,y+h);g.closePath();}
function v232Font(size,weight){return (weight||"900")+" "+size+"px system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";}
function v232Fit(s,size,maxW,weight){ctx.font=v232Font(size,weight);var w=ctx.measureText(s).width;if(w>maxW&&w>0)size=Math.max(7,Math.floor(size*maxW/w));return size;}
function v232T(s,x,y,size,col,align,weight,sh,ls){
  ctx.font=v232Font(size,weight);ctx.textAlign=align||"center";ctx.textBaseline="middle";var L="letterSpacing" in ctx;if(L&&ls)ctx.letterSpacing=ls+"px";
  if(sh){ctx.fillStyle=sh===true?"rgba(0,0,0,0.55)":sh;ctx.fillText(s,x,y+Math.max(1,size*0.09));}
  ctx.fillStyle=col||"#fff";ctx.fillText(s,x,y);if(L&&ls)ctx.letterSpacing="0px";
}
function v232A(hex,a){hex=String(hex||"#ffffff").replace("#","");if(hex.length===3)hex=hex.split("").map(function(c){return c+c;}).join("");var n=parseInt(hex,16);return "rgba("+(n>>16&255)+","+(n>>8&255)+","+(n&255)+","+a+")";}
function v232Shade(h,p){try{return shadeHex(h,p);}catch(e){return h;}}
/* ---------- button roles ---------- */
function v232Role(id,label,icon,sty){
  id=id||"";var L=String(label||"");
  if(/^(play|hs_play|again|retry|continuar)$/.test(id)||sty==="play")return "primary";
  if(/tab\d*$/i.test(id)||/_tab/.test(id))return "tab";
  if(id==="back"||/close|prev$|next$|_info$/.test(id)||(!icon&&L.length<=2))return "icon";
  if(/salir|abandonar|borrar|reiniciar|resetear/i.test(L))return "danger";
  if(sty==="red")return "danger";
  if(sty==="green")return "success";
  if(sty==="dark"||sty==="grey")return "ghost";
  return "secondary";
}
function v232Label(w,h,label,icon,fs,col,sh,iconTop,ls){
  label=String(label||"");
  if(icon&&iconTop){v232T(icon,w/2,h*0.38,Math.round(h*0.34),"#fff","center","700",false);var f2=v232Fit(label.toUpperCase(),Math.round(fs*0.78),w-8);v232T(label.toUpperCase(),w/2,h*0.76,f2,col,"center","900",sh,0.4);return;}
  var up=label.length>2?label.toUpperCase():label,iw=icon?fs*1.25:0,f=v232Fit(up,fs,w-16-iw);ctx.font=v232Font(f);var tw=ctx.measureText(up).width,x0=w/2-(tw+iw)/2;
  if(icon){if(icon==="▶"){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x0+2,h/2-f*0.36);ctx.lineTo(x0+2+f*0.62,h/2);ctx.lineTo(x0+2,h/2+f*0.36);ctx.closePath();ctx.fill();}else v232T(icon,x0+iw*0.4,h/2,Math.round(f*1.0),"#fff","center","700",false);}
  v232T(up,x0+iw+tw/2,h/2+0.5,f,col,"center","900",sh,ls==null?0.5:ls);
}
var _v232BtnPaint=mButtonPaint;
mButtonPaint=function(w,h,label,icon,sty,opts){
  var role=opts&&opts._role;if(!role)return _v232BtnPaint.apply(this,arguments);
  var c=BTN_STY[sty]||BTN_STY.blue,fs=opts.fs||Math.round(Math.min(h*0.42,22)),ch=Math.min(10,h*0.3),g;
  ctx.save();
  if(role==="primary"){
    var s=Math.min(h*0.3,18);
    ctx.fillStyle="rgba(0,0,0,0.32)";v232Skew(ctx,1,4,w,h,s);ctx.fill();
    g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"#fff27a");g.addColorStop(0.5,"#ffd21f");g.addColorStop(1,"#ffae00");ctx.fillStyle=g;v232Skew(ctx,0,0,w,h,s);ctx.fill();
    ctx.save();v232Skew(ctx,0,0,w,h,s);ctx.clip();ctx.fillStyle="rgba(255,255,255,0.55)";ctx.fillRect(0,0,w,2);ctx.fillStyle="rgba(160,80,0,0.35)";ctx.fillRect(0,h-4,w,4);
    ctx.fillStyle="rgba(255,255,255,0.22)";for(var i=0;i<3;i++){var xx=w-s-16-i*8;ctx.beginPath();ctx.moveTo(xx+s,0);ctx.lineTo(xx+s+3.5,0);ctx.lineTo(xx+3.5,h);ctx.lineTo(xx,h);ctx.closePath();ctx.fill();}
    ctx.restore();
    v232Label(w-s*0.5,h,label,icon,fs,"#241400",false,false,fs*0.08);
  }else if(role==="secondary"||role==="success"){
    var cc=role==="success"?["#5ef08a","#22b85a","#0f6a33"]:c;
    ctx.fillStyle="rgba(0,0,0,0.3)";v232Cham(ctx,0,4,w,h,ch);ctx.fill();
    ctx.fillStyle=cc[2];v232Cham(ctx,0,2,w,h-2,ch);ctx.fill();
    g=ctx.createLinearGradient(0,0,0,h-3);g.addColorStop(0,cc[0]);g.addColorStop(1,cc[1]);ctx.fillStyle=g;v232Cham(ctx,0,0,w,h-3,ch);ctx.fill();
    ctx.save();v232Cham(ctx,0,0,w,h-3,ch);ctx.clip();ctx.fillStyle="rgba(255,255,255,0.4)";ctx.fillRect(0,0,w,1.5);ctx.restore();
    v232Label(w,h-2,label,icon,fs,"#fff","rgba(0,0,0,0.35)",opts.iconTop);
  }else if(role==="ghost"){
    ctx.fillStyle="rgba(8,10,18,0.62)";v232Cham(ctx,0,0,w,h,ch);ctx.fill();
    g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(255,255,255,0.12)");g.addColorStop(1,"rgba(255,255,255,0.03)");ctx.fillStyle=g;v232Cham(ctx,0,0,w,h,ch);ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,0.24)";ctx.lineWidth=1;v232Cham(ctx,0.5,0.5,w-1,h-1,ch);ctx.stroke();
    v232Label(w,h,label,icon,fs,"#eef0f6","rgba(0,0,0,0.5)",opts.iconTop);
  }else if(role==="danger"){
    ctx.fillStyle="rgba(90,10,14,0.55)";v232Cham(ctx,0,0,w,h,ch);ctx.fill();
    ctx.strokeStyle="#ff5a5a";ctx.lineWidth=1.6;v232Cham(ctx,0.8,0.8,w-1.6,h-1.6,ch);ctx.stroke();
    v232Label(w,h,label,icon,fs,"#ffb4ac","rgba(0,0,0,0.5)",opts.iconTop);
  }else if(role==="tab"){
    var on=sty!=="dark"&&sty!=="grey",acc=opts._acc||"#ffd84a";
    if(on){g=ctx.createLinearGradient(0,h*0.35,0,h);g.addColorStop(0,v232A(acc,0));g.addColorStop(1,v232A(acc,0.16));ctx.fillStyle=g;ctx.fillRect(0,h*0.35,w,h*0.65);}
    var up=String(label||"").toUpperCase(),f=v232Fit(up,fs,w-(icon?fs*1.5:0)-8);ctx.font=v232Font(f);var tw=ctx.measureText(up).width,iw=icon?f*1.3:0,x0=w/2-(tw+iw)/2;
    if(icon){ctx.globalAlpha=on?1:0.55;v232T(icon,x0+iw*0.4,h/2,f,"#fff","center","700",false);ctx.globalAlpha=1;}
    v232T(up,x0+iw+tw/2,h/2,f,on?"#ffffff":"rgba(255,255,255,0.58)","center","900",on?"rgba(0,0,0,0.4)":false,0.8);
    ctx.fillStyle=on?acc:"rgba(255,255,255,0.12)";var uw=on?tw+iw+14:w-10;ctx.fillRect(w/2-uw/2,h-(on?3:1),uw,on?3:1);
  }else if(role==="icon"){
    var S=Math.min(w,h),bx=w>h*1.6?0:(w-S)/2,bw=w>h*1.6?S:w,red=sty==="red",rr=Math.min(8,S*0.22);
    ctx.fillStyle="rgba(0,0,0,0.3)";roundRect(ctx,bx,2,bw,h,rr);ctx.fill();
    ctx.fillStyle=red?"rgba(170,28,36,0.9)":"rgba(12,14,24,0.8)";roundRect(ctx,bx,0,bw,h,rr);ctx.fill();
    ctx.strokeStyle=red?"rgba(255,140,140,0.6)":"rgba(255,255,255,0.22)";ctx.lineWidth=1;roundRect(ctx,bx+0.5,0.5,bw-1,h-1,rr);ctx.stroke();
    var gl=icon||label;v232T(String(gl),bx+bw/2,h/2+(gl==="‹"||gl==="›"?-1:0),opts.fs?Math.min(opts.fs,h*0.62):Math.round(h*0.5),"#fff","center","900",false);
  }else if(role==="nav"){
    var T=Math.min(h,w);ctx.fillStyle="rgba(0,0,0,0.28)";v232Cham(ctx,0,3,T,T,7);ctx.fill();
    ctx.fillStyle="rgba(10,12,22,0.78)";v232Cham(ctx,0,0,T,T,7);ctx.fill();
    g=ctx.createLinearGradient(0,0,0,T);g.addColorStop(0,"rgba(255,255,255,0.14)");g.addColorStop(1,"rgba(255,255,255,0.02)");ctx.fillStyle=g;v232Cham(ctx,0,0,T,T,7);ctx.fill();
    ctx.fillStyle=opts._acc||"#ffd84a";ctx.fillRect(0,T*0.25,2,T*0.5);
    v232T(icon||"",T/2,T/2+1,Math.round(T*0.46),"#fff","center","700",false);
    if(w>T+12){var nf=v232Fit(String(label).toUpperCase(),Math.min(14,fs),w-T-14);v232T(String(label).toUpperCase(),T+10,T/2+1,nf,"#ffffff","left","900","rgba(0,0,0,0.6)",0.6);}
  }
  if(opts.lock){ctx.fillStyle="rgba(10,6,16,0.55)";v232Cham(ctx,0,0,w,h,ch);ctx.fill();v232T("🔒",w-12,11,11,"#fff","center","700",false);}
  ctx.restore();
};
(function(){
  var _mb=mButton;
  mButton=function(id,x,y,w,h,label,icon,sty,opts){
    opts=opts||{};var role=opts.role||v232Role(id,label,icon,sty),o={},k;for(k in opts)o[k]=opts[k];o._role=role;
    if(role==="tab"||role==="nav")o._acc=v232On()?v232Th().a:"#ffd84a";
    if(role!=="primary")return _mb.call(this,id,x,y,w,h,label,icon,sty,o);
    var ent=o.enter!=null?o.enter:1,t=MENU.t||0,s=Math.min(h*0.3,18),pk=mPressK(id);
    if(ent>0.99&&typeof glowSpr==="function"){var gl=glowSpr("#ffc21a");if(gl){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.22+0.08*Math.sin(t*2.6);ctx.drawImage(gl,x-w*0.12,y-h*0.55,w*1.24,h*2.1);ctx.restore();}}
    var sh=o.shine;o.shine=0;_mb.call(this,id,x,y,w,h,label,icon,sty,o);
    if(sh&&ent>0.99){var sx=((t*0.5)%2.4-0.6)*w*1.3;if(sx>-w*0.4&&sx<w){ctx.save();ctx.translate(x+w/2,y+h/2);ctx.scale(pk,pk);ctx.translate(-w/2,-h/2);v232Skew(ctx,0,0,w,h,s);ctx.clip();
      ctx.globalCompositeOperation="lighter";ctx.fillStyle="rgba(255,255,255,0.35)";ctx.beginPath();ctx.moveTo(sx+h*0.4,0);ctx.lineTo(sx+h*0.4+w*0.1,0);ctx.lineTo(sx+w*0.1,h);ctx.lineTo(sx,h);ctx.closePath();ctx.fill();ctx.restore();}}
  };
  /* press 0.93, a short pop after release, slight lift on mouse hover */
  mPressK=function(id){var pr=MENU.press;if(pr&&pr.id===id)return 0.93;var P=V232.pop;if(P&&P.id===id){var u=((MENU.t||0)-P.t)/0.22;if(u>=0&&u<1){if(typeof menuDirty!=="undefined")menuDirty=1;return 1+0.06*Math.sin(u*Math.PI);}}
    return V232.hover===id?1.035:1;};
  /* pause / hero-select / legacy canvas buttons */
  drawUIButton=function(b,fill){var id=b.id||"",L=String(b.label||"");
    var role=/^(continuar|again|retry|play|start)$/i.test(id)||/jugar|continuar|otra vez|reintentar/i.test(L)?"primary":(id==="menu"||/salir|abandonar/i.test(L))?"danger":"ghost";
    var saveHits=MENU.hits;MENU.hits=[];mButton("_ui_"+role+"_"+id,b.x,b.y,b.w,b.h,L,null,role==="primary"?"play":"dark",{fs:Math.round(Math.min(b.h*0.42,19)),role:role,shine:role==="primary"});MENU.hits=saveHits;};
})();
/* end-screen buttons (28_v222 hook) */
function v232EndBtn(b,pri,fs){var saveHits=MENU.hits;MENU.hits=[];var role=pri?"primary":"ghost";mButton("_end_"+(b.id||""),b.x,b.y,b.w,b.h,b.label,null,pri?"play":"dark",{fs:fs,role:role,shine:pri});MENU.hits=saveHits;}
/* ---------- calmer, modern text in menus: soft drop shadow instead of the thick cartoon outline ---------- */
(function(){var _mt=mText;mText=function(s,x,y,size,col,align,weight,stroke){
  if(stroke===0||!v232On())return _mt.apply(this,arguments);
  ctx.font=(weight||"800")+" "+size+"px system-ui,-apple-system,sans-serif";ctx.textAlign=align||"left";ctx.textBaseline="middle";
  ctx.fillStyle="rgba(0,0,0,0.62)";ctx.fillText(s,x,y+Math.max(1,size*0.08));if(size>=18){ctx.fillStyle="rgba(0,0,0,0.28)";ctx.fillText(s,x,y+size*0.16);}
  ctx.fillStyle=col||"#fff";ctx.fillText(s,x,y);};})();
/* ---------- baked section backdrops ---------- */
function v232Pattern(g,T,W,H,M){
  var a=T.a,i,j;g.save();
  if(T.pat==="stripes"){g.fillStyle=v232A(a,0.07);for(i=-H;i<W+H;i+=44){g.beginPath();g.moveTo(i,-M);g.lineTo(i+16,-M);g.lineTo(i+16-H*0.6,H+M);g.lineTo(i-H*0.6,H+M);g.closePath();g.fill();}}
  else if(T.pat==="chevron"){g.strokeStyle=v232A(a,0.06);g.lineWidth=6;for(j=-20;j<H+40;j+=34)for(i=-20;i<W+40;i+=56){g.beginPath();g.moveTo(i,j);g.lineTo(i+14,j-10);g.lineTo(i+28,j);g.stroke();}}
  else if(T.pat==="grid"){g.strokeStyle=v232A(a,0.05);g.lineWidth=1;for(i=0;i<W;i+=32){g.beginPath();g.moveTo(i+0.5,-M);g.lineTo(i+0.5,H+M);g.stroke();}for(j=0;j<H;j+=32){g.beginPath();g.moveTo(-M,j+0.5);g.lineTo(W+M,j+0.5);g.stroke();}}
  else if(T.pat==="diag"){g.strokeStyle=v232A(a,0.045);g.lineWidth=1.2;for(i=-H;i<W+H;i+=14){g.beginPath();g.moveTo(i,-M);g.lineTo(i+H+M*2,H+M);g.stroke();}}
  else if(T.pat==="rays"){g.translate(W/2,-H*0.15);g.fillStyle=v232A(a,0.05);for(i=0;i<18;i++){g.rotate(Math.PI/9);g.beginPath();g.moveTo(0,0);g.lineTo(W*1.6,-W*0.07);g.lineTo(W*1.6,W*0.07);g.closePath();g.fill();}}
  else if(T.pat==="hex"){g.strokeStyle=v232A(a,0.06);g.lineWidth=1.2;var r=18,hx=r*1.732;for(j=0;j*r*1.5<H+r*2;j++)for(i=0;i*hx<W+hx;i++){var cx=i*hx+(j%2?hx/2:0),cy=j*r*1.5;g.beginPath();for(var q=0;q<6;q++){var an=Math.PI/3*q+Math.PI/6;g[q?"lineTo":"moveTo"](cx+Math.cos(an)*r,cy+Math.sin(an)*r);}g.closePath();g.stroke();}}
  else if(T.pat==="dots"){g.fillStyle=v232A(a,0.07);for(j=8;j<H;j+=22)for(i=8;i<W;i+=22)g.fillRect(i,j,2,2);}
  else if(T.pat==="studio"){var sg=g.createRadialGradient(W*0.27,H*0.25,10,W*0.27,H*0.5,H*0.9);sg.addColorStop(0,v232A(a,0.22));sg.addColorStop(1,v232A(a,0));g.fillStyle=sg;g.fillRect(-M,-M,W+2*M,H+2*M);
    g.fillStyle=v232A(a,0.06);g.beginPath();g.ellipse(W*0.27,H*0.86,W*0.26,H*0.07,0,0,7);g.fill();g.strokeStyle=v232A(a,0.05);g.lineWidth=1;for(i=0;i<W;i+=40){g.beginPath();g.moveTo(W*0.27+(i-W*0.27)*0.2,H*0.6);g.lineTo(i,H+M);g.stroke();}}
  g.restore();
}
function v232LobbyBlur(g,W,H,M){
  var src=(LOBBY.bg&&LOBBY.bg.width)?LOBBY.bg:(LOBBY.lq&&LOBBY.lq.width?LOBBY.lq:null);if(!src)return 0;
  var tw=Math.max(24,Math.round(W/18)),th=Math.max(12,Math.round(H/18)),t=document.createElement("canvas");t.width=tw;t.height=th;var tg=t.getContext("2d");
  var sc=Math.max(tw/src.width,th/src.height),iw=src.width*sc,ih=src.height*sc;tg.imageSmoothingEnabled=true;tg.drawImage(src,(tw-iw)/2,(th-ih)*0.6,iw,ih);
  var m=document.createElement("canvas");m.width=tw*4;m.height=th*4;var mg=m.getContext("2d");mg.imageSmoothingEnabled=true;try{mg.imageSmoothingQuality="high";}catch(e){}mg.drawImage(t,0,0,m.width,m.height);
  g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality="high";}catch(e){}g.drawImage(m,-M,-M,W+2*M,H+2*M);return 1;
}
function v232Bake(st){
  var T=v232Th(st),K=st==="title"?Math.min(2,v232K()):Math.min(1.25,v232K()),M=Math.round(Math.min(SW,SH)*0.035),G=st==="title"?v232LG():null;
  var key=[st,SW|0,SH|0,K.toFixed(2),G?[G.hx|0,G.fy|0,G.H|0,!!(LOBBY.bg&&LOBBY.bg.width),!!(LOBBY.lq&&LOBBY.lq.width)].join(","):""].join("|");
  var C=V232.bg[key];if(C)return C;
  var W=SW,H=SH,c=document.createElement("canvas");c.width=Math.ceil((W+2*M)*K);c.height=Math.ceil((H+2*M)*K);var g=c.getContext("2d");g.scale(K,K);g.translate(M,M);
  var bg=g.createLinearGradient(0,-M,W*0.6,H+M);bg.addColorStop(0,T.b1);bg.addColorStop(1,T.b0);g.fillStyle=bg;g.fillRect(-M,-M,W+2*M,H+2*M);
  if(st==="title"){
    var ok=v232LobbyBlur(g,W,H,M);
    g.fillStyle=ok?"rgba(6,10,26,0.52)":"rgba(0,0,0,0)";g.fillRect(-M,-M,W+2*M,H+2*M);
    var bt=g.createLinearGradient(0,H*0.5,0,H+M);bt.addColorStop(0,"rgba(7,11,24,0)");bt.addColorStop(1,"rgba(7,11,24,0.96)");g.fillStyle=bt;g.fillRect(-M,H*0.5,W+2*M,H*0.5+M);
    var tp=g.createLinearGradient(0,-M,0,H*0.22);tp.addColorStop(0,"rgba(4,6,16,0.6)");tp.addColorStop(1,"rgba(4,6,16,0)");g.fillStyle=tp;g.fillRect(-M,-M,W+2*M,H*0.22+M);
    var rs=g.createLinearGradient(G.colX-80,0,W+M,0);rs.addColorStop(0,"rgba(4,6,16,0)");rs.addColorStop(1,"rgba(4,6,16,0.55)");g.fillStyle=rs;g.fillRect(G.colX-80,-M,W-G.colX+80+M,H+2*M);
    var ls=g.createLinearGradient(-M,0,G.railX+G.railW+60,0);ls.addColorStop(0,"rgba(4,6,16,0.5)");ls.addColorStop(1,"rgba(4,6,16,0)");g.fillStyle=ls;g.fillRect(-M,-M,G.railX+G.railW+60+M,H+2*M);
    g.save();g.globalCompositeOperation="lighter";
    var sp=g.createRadialGradient(G.hx,G.fy-G.H*0.5,4,G.hx,G.fy-G.H*0.45,G.H*0.85);sp.addColorStop(0,"rgba(255,214,150,0.24)");sp.addColorStop(1,"rgba(255,214,150,0)");g.fillStyle=sp;g.fillRect(-M,-M,W+2*M,H+2*M);
    var cone=g.createLinearGradient(0,-M,0,G.fy);cone.addColorStop(0,"rgba(255,236,190,0.13)");cone.addColorStop(1,"rgba(255,236,190,0.02)");g.fillStyle=cone;
    g.beginPath();g.moveTo(G.hx-G.H*0.08,-M);g.lineTo(G.hx+G.H*0.08,-M);g.lineTo(G.hx+G.H*0.5,G.fy);g.lineTo(G.hx-G.H*0.5,G.fy);g.closePath();g.fill();
    var fl=g.createRadialGradient(G.hx,G.fy,2,G.hx,G.fy,G.H*0.6);fl.addColorStop(0,"rgba(255,226,170,0.32)");fl.addColorStop(1,"rgba(255,226,170,0)");g.fillStyle=fl;g.save();g.translate(G.hx,G.fy);g.scale(1,0.22);g.translate(-G.hx,-G.fy);g.beginPath();g.arc(G.hx,G.fy,G.H*0.6,0,7);g.fill();g.restore();
    g.restore();
    /* hero glow (was redrawn with the hero every refresh; static, so baked here) */
    (function(){var gH=G.H*0.92,gc=document.createElement("canvas");gc.width=gc.height=96;var gx=gc.getContext("2d"),gg=gx.createRadialGradient(48,48,0.5,48,48,48);gg.addColorStop(0,"rgba(255,200,120,0.25)");gg.addColorStop(1,"rgba(0,0,0,0)");gx.fillStyle=gg;gx.fillRect(0,0,96,96);g.drawImage(gc,G.hx-gH*0.75,G.fy-gH*1.2,gH*1.5,gH*1.5);})();
    /* pedestal disk */
    var pr=G.H*0.34;g.fillStyle="rgba(10,14,30,0.85)";g.beginPath();g.ellipse(G.hx,G.fy+5,pr,pr*0.2,0,0,7);g.fill();
    var pt=g.createLinearGradient(0,G.fy-pr*0.2,0,G.fy+pr*0.2);pt.addColorStop(0,"rgba(70,84,130,0.95)");pt.addColorStop(1,"rgba(22,28,52,0.95)");g.fillStyle=pt;g.beginPath();g.ellipse(G.hx,G.fy,pr,pr*0.19,0,0,7);g.fill();
  }else{
    g.save();g.globalCompositeOperation="lighter";
    var b1=g.createRadialGradient(W*0.82,H*0.08,10,W*0.82,H*0.08,H*1.0);b1.addColorStop(0,v232A(T.a,0.2));b1.addColorStop(1,v232A(T.a,0));g.fillStyle=b1;g.fillRect(-M,-M,W+2*M,H+2*M);
    var b2=g.createRadialGradient(W*0.08,H*1.02,10,W*0.08,H*1.02,H*0.8);b2.addColorStop(0,v232A(T.a,0.1));b2.addColorStop(1,v232A(T.a,0));g.fillStyle=b2;g.fillRect(-M,-M,W+2*M,H+2*M);
    g.restore();v232Pattern(g,T,W,H,M);
  }
  var vg=g.createRadialGradient(W/2,H*0.5,Math.min(W,H)*0.35,W/2,H*0.5,Math.max(W,H)*0.78);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,0.5)");g.fillStyle=vg;g.fillRect(-M,-M,W+2*M,H+2*M);
  C={c:c,M:M};V232.bg[key]=C;V232.bgKeys.push(key);while(V232.bgKeys.length>3){delete V232.bg[V232.bgKeys.shift()];}
  return C;
}
(function(){function wipe(){V232.bg={};V232.bgKeys=[];}document.addEventListener("visibilitychange",function(){if(!document.hidden)wipe();});window.addEventListener("pageshow",wipe);})();
function v232Parts(st){
  var T=v232Th(st),kind=st==="title"?"bokeh":(T.part||"mote");if(kind==="none")return;
  var P=V232.parts[kind],i,t=MENU.t||0,dt=MENU.dt||0.016;
  if(!P){P=V232.parts[kind]=[];var n=kind==="bokeh"?16:12;for(i=0;i<n;i++)P.push({x:Math.random(),y:Math.random(),s:0.4+Math.random(),p:Math.random()*6.3});}
  ctx.save();
  for(i=0;i<P.length;i++){var q=P[i];q.y-=dt*(kind==="bokeh"?0.012:0.02)*q.s;if(q.y<-0.05){q.y=1.05;q.x=Math.random();}
    var x=(q.x+Math.sin(t*0.25+q.p)*0.012)*SW,y=q.y*SH,a;
    if(kind==="spark"){a=Math.max(0,Math.sin(t*2.2*q.s+q.p));if(a<0.05)continue;var r=1.5+q.s*2.2*a;ctx.globalAlpha=0.55*a;ctx.fillStyle=T.a;ctx.fillRect(x-r,y-0.6,r*2,1.2);ctx.fillRect(x-0.6,y-r,1.2,r*2);}
    else if(kind==="bokeh"){a=(0.1+0.16*Math.abs(Math.sin(t*0.7+q.p)))*Math.min(1,(1.05-q.y)*2);ctx.globalAlpha=a;ctx.globalCompositeOperation="lighter";ctx.fillStyle=q.s>0.9?"#ffe2a8":"#9fc4ff";ctx.beginPath();ctx.arc(x,y,2+q.s*3.5,0,7);ctx.fill();}
    else{a=(0.18+0.3*Math.abs(Math.sin(t*1.1+q.p)))*Math.min(1,(1.05-q.y)*3);ctx.globalAlpha=a;ctx.fillStyle=kind==="dust"?"#cfeaff":T.a;var rr=1+q.s*1.3;ctx.fillRect(x-rr/2,y-rr/2,rr,rr);}
  }
  ctx.restore();ctx.globalAlpha=1;
}
function v232Bg(st,parX){
  var C=v232Bake(st),M=C.M,t=MENU.t||0,dx=parX!=null?parX:Math.sin(t*0.18)*M*0.6,dy=Math.sin(t*0.13+1.1)*M*0.3;
  if(st==="title"){var K2=v232K();if(Math.abs(C.c.width-(SW+2*M)*K2)<=2){ /* full-res lobby bake: 1:1 blit at whole device pixels (no resampling) */
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(C.c,Math.round((-M+dx)*K2),Math.round((-M+dy)*K2));ctx.restore();v232Parts(st);return;}}
  ctx.drawImage(C.c,-M+dx,-M+dy,SW+2*M,SH+2*M);
  v232Parts(st);
}
(function(){var _bg=menuBg;menuBg=function(dim){if(!v232On())return _bg.apply(this,arguments);try{v232Bg(game.state);}catch(e){return _bg.apply(this,arguments);}};})();
/* ---------- themed panels ---------- */
(function(){var _mp=mPanel;mPanel=function(x,y,w,h,r,a){
  if(!v232On())return _mp.apply(this,arguments);var T=v232Th(),c=Math.min(12,h*0.25);
  ctx.save();ctx.fillStyle="rgba(0,0,0,0.25)";v232Cham(ctx,x,y+3,w,h,c);ctx.fill();
  var g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,T.p0||"rgba(30,30,40,0.88)");g.addColorStop(1,T.p1||"rgba(16,16,24,0.92)");ctx.fillStyle=g;v232Cham(ctx,x,y,w,h,c);ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,0.09)";ctx.lineWidth=1;v232Cham(ctx,x+0.5,y+0.5,w-1,h-1,c);ctx.stroke();
  if(T.panel==="left"){ctx.fillStyle=T.a;ctx.fillRect(x,y+c,3,Math.max(0,h-2*c));}
  else if(T.panel!=="none"){ctx.fillStyle=T.a;ctx.globalAlpha=0.9;ctx.fillRect(x+c+4,y,Math.min(56,w*0.3),2);}
  ctx.restore();};})();
/* ---------- section header + slim top bar ---------- */
(function(){
  var _bk=mBack,_tt=mTitle,_tb=drawTopBar;
  mBack=function(){if(!v232On())return _bk.apply(this,arguments);var s=layout.safe;mButton("back",s.l+10,s.t+7,38,34,"‹",null,"dark",{role:"icon",fs:24});};
  mTitle=function(t){if(!v232On())return _tt.apply(this,arguments);var s=layout.safe,T=v232Th(),x=s.l+58,up=String(t||"").toUpperCase(),f=v232Fit(up,20,Math.max(120,SW*0.42));
    v232T(up,x,s.t+22,f,"#ffffff","left","900","rgba(0,0,0,0.5)",1);ctx.fillStyle=T.a;ctx.fillRect(x,s.t+35,26,3);ctx.fillStyle=v232A(T.a,0.35);ctx.fillRect(x+30,s.t+35,8,3);};
  drawTopBar=function(){if(!v232On()||game.state==="title")return _tb.apply(this,arguments);var s=layout.safe;v232Wallet(SW-s.r-12,s.t+9,true);};
})();
function v232Box(x,y,w,h,acc){ctx.fillStyle="rgba(8,10,20,0.72)";v232Cham(ctx,x,y,w,h,6);ctx.fill();ctx.strokeStyle="rgba(255,255,255,0.12)";ctx.lineWidth=1;v232Cham(ctx,x+0.5,y+0.5,w-1,h-1,6);ctx.stroke();if(acc){ctx.fillStyle=acc;ctx.fillRect(x,y+h-2,w*0.35,2);}}
function v232Wallet(right,y,withLv){
  var h=28,x=right,cw=92;x-=cw;v232Box(x,y,cw,h,"#ffc21a");v232T("🪙",x+14,y+h/2,13,"#fff","center","700",false);v232T(fmtN(PROF.coins),x+cw-9,y+h/2+0.5,13,"#ffe7a0","right","900","rgba(0,0,0,0.5)");
  if(typeof PROF.gems==="number"){var gw=80;x-=gw+6;v232Box(x,y,gw,h,"#4fe0f0");v232T("💎",x+13,y+h/2,12,"#fff","center","700",false);v232T(fmtN(PROF.gems),x+gw-9,y+h/2+0.5,13,"#c4f6fb","right","900","rgba(0,0,0,0.5)");
    if(typeof GEMFX!=="undefined"&&GEMFX.t>0){ctx.globalAlpha=Math.min(1,GEMFX.t);v232T("+"+GEMFX.n,x+gw/2,y+h+12-(1-Math.min(1,GEMFX.t))*8,12,"#80deea","center","900",true);ctx.globalAlpha=1;}}
  if(withLv){var lw=72;x-=lw+6;var k=mPressK("prof_chip");ctx.save();ctx.translate(x+lw/2,y+h/2);ctx.scale(k,k);ctx.translate(-lw/2,-h/2);v232Box(0,0,lw,h,null);
    v232T("NV",9,h/2-0.5,9,"#b9a4ff","left","900",false,0.5);v232T(String(account.level),lw-9,h/2-1,14,"#ffffff","right","900","rgba(0,0,0,0.5)");
    ctx.fillStyle="rgba(255,255,255,0.12)";ctx.fillRect(6,h-5,lw-12,2.5);ctx.fillStyle="#9b7bff";ctx.fillRect(6,h-5,(lw-12)*clamp(account.xp/Math.max(1,account.xpToNext),0,1),2.5);ctx.restore();
    mHit("prof_chip",x,y,lw,h);}
  return right-x;
}
/* ---------- lobby ---------- */
var V232_NAV=[["shop","TIENDA","🛒"],["pass","PASE","🎖️"],["missions","MISIONES","📜"],["heroes","HÉROES","🦸"],["unlocks","MEJORAS","🎁"],["achievements","LOGROS","🏆"],["stats","RÉCORDS","📊"]];
function v232LG(){
  var s=layout.safe,top=s.t+8,railW=Math.min(150,Math.max(116,SW*0.16)),railX=s.l+10;
  var colW=Math.min(280,Math.max(196,SW*0.28)),colX=SW-s.r-12-colW;
  var pH=Math.round(Math.min(62,Math.max(46,SH*0.15))),pY=SH-s.b-12-pH,wH=Math.round(Math.min(60,Math.max(46,SH*0.135))),wY=pY-10-wH;
  var cS=Math.floor(Math.min(50,(colW-18)/4)),cY=wY-12-cS;
  var navY=top+58,navH=Math.floor(Math.min(42,(SH-s.b-10-navY-6*5)/7));
  var hx=Math.round((railX+railW+colX)/2),fy=SH-s.b-30,H=Math.round(Math.min(fy-(top+60),300));
  return {s:s,top:top,railW:railW,railX:railX,colW:colW,colX:colX,pH:pH,pY:pY,wH:wH,wY:wY,cS:cS,cY:cY,navY:navY,navH:navH,hx:hx,fy:fy,H:H};
}
function v232WOk(n){if(n===1)return true;if(n===2)return typeof w2Unlocked==="function"&&w2Unlocked();if(n===3)return typeof w3Unlocked==="function"&&w3Unlocked();return false;}
function v232World(){
  if(!V232.w){var v=0;try{v=+localStorage.getItem("bz_v232_w")||0;}catch(e){}if(!v)v=(typeof WORLD!=="undefined"&&WORLD.sel)||1;V232.w=v;}
  while(V232.w>1&&!v232WOk(V232.w))V232.w--;return V232.w;
}
function v232SetWorld(n){V232.w=n;try{localStorage.setItem("bz_v232_w",String(n));}catch(e){}}
function v232Chip(x,y){
  var hero=selectedHero||"classic",sk=equippedSkin(hero),S=40,k=mPressK("prof_chip"),nm=typeof m23Name==="function"?m23Name():"Jugador";
  var ttl=PROF.eq&&PROF.eq.title&&PROF.titles&&PROF.titles[PROF.eq.title],w=Math.min(210,SW*0.27);
  ctx.save();ctx.translate(x+w/2,y+S/2);ctx.scale(k,k);ctx.translate(-w/2,-S/2);
  ctx.fillStyle="rgba(0,0,0,0.3)";v232Cham(ctx,0,3,S,S,8);ctx.fill();ctx.fillStyle="#1d2747";v232Cham(ctx,0,0,S,S,8);ctx.fill();
  var th=typeof skinThumb==="function"?skinThumb(hero,sk,64):null;if(th){ctx.save();v232Cham(ctx,0,0,S,S,8);ctx.clip();ctx.drawImage(th,1,2,S-2,S-2);ctx.restore();}
  ctx.strokeStyle="#ffd84a";ctx.lineWidth=1.5;v232Cham(ctx,0.75,0.75,S-1.5,S-1.5,8);ctx.stroke();
  var tx=S+9,f=v232Fit(nm,14,w-tx-4);v232T(nm,tx,ttl?9:12,f,"#ffffff","left","900","rgba(0,0,0,0.55)");
  if(ttl)v232T(String(ttl),tx,21,9.5,"#80d8ff","left","800","rgba(0,0,0,0.5)");
  var by=ttl?32:29;v232T("NV "+account.level,tx,by,10,"#ffd84a","left","900","rgba(0,0,0,0.5)",0.4);ctx.font=v232Font(10);var lw=ctx.measureText("NV "+account.level).width+8;
  var bw=Math.max(40,Math.min(96,w-tx-lw-6));ctx.fillStyle="rgba(255,255,255,0.14)";ctx.fillRect(tx+lw,by-2,bw,4);ctx.fillStyle="#9b7bff";ctx.fillRect(tx+lw,by-2,bw*clamp(account.xp/Math.max(1,account.xpToNext),0,1),4);
  ctx.restore();mHit("prof_chip",x,y,w,S);return w;
}
function v232Chests(G){
  var i,t=MENU.t||0,S=G.cS,gap=6,x0=G.colX+G.colW-(S*4+gap*3),y0=G.cY,n=PROF.chests.filter(function(c){return c;}).length;
  v232T("COFRES",G.colX+2,y0-11,10,"rgba(255,255,255,0.7)","left","900",true,1);v232T(n+"/4",G.colX+56,y0-11,10,"#ffd84a","left","900",true);
  mButton("chest_info",G.colX+G.colW-18,y0-20,18,16,"i",null,"dark",{role:"icon",fs:11});
  for(i=0;i<4;i++){var c=PROF.chests[i],x=x0+i*(S+gap),k=mPressK("chest"+i);
    ctx.save();ctx.translate(x+S/2,y0+S/2);ctx.scale(k,k);ctx.translate(-S/2,-S/2);
    ctx.fillStyle="rgba(8,10,20,0.72)";v232Cham(ctx,0,0,S,S,8);ctx.fill();
    if(c){var C=CHEST[c.r]||CHEST.poco,col=C.c==="rainbow"?rainbowCol(t,i*40):C.c;
      var gl=typeof glowSpr==="function"?glowSpr(C.c==="rainbow"?"#ffffff":C.c):null;if(gl){ctx.globalAlpha=0.45+0.2*Math.sin(t*3+i);ctx.drawImage(gl,-S*0.15,-S*0.1,S*1.3,S*1.2);ctx.globalAlpha=1;}
      var im=typeof chestThumb==="function"?chestThumb(c.r,S*0.8):null,bob=Math.sin(t*2.4+i*1.3)*1.2;if(im)ctx.drawImage(im,S/2-im._w/2,S*0.46-im._h/2+bob,im._w,im._h);
      ctx.strokeStyle=col;ctx.lineWidth=1.8;v232Cham(ctx,0.9,0.9,S-1.8,S-1.8,8);ctx.stroke();
      ctx.fillStyle=col;ctx.fillRect(S*0.2,S-3,S*0.6,3);
    }else{ctx.strokeStyle="rgba(255,255,255,0.14)";ctx.lineWidth=1;ctx.setLineDash([3,3]);v232Cham(ctx,1,1,S-2,S-2,8);ctx.stroke();ctx.setLineDash([]);v232T("+",S/2,S/2,S*0.36,"rgba(255,255,255,0.22)","center","700",false);}
    ctx.restore();mHit("chest"+i,x,y0,S,S,i);}
}
function v232WorldCard(G){
  var n=v232World(),W=typeof WS231_W!=="undefined"?WS231_W[n-1]:null,x=G.colX,y=G.wY,w=G.colW,h=G.wH,k=mPressK("v2_world"),t=MENU.t||0,any=v232WOk(2);
  var acc=W&&W.c1||"#ffd84a",aw=24,iw=Math.round(Math.min(h*1.4,w*0.34)),cx0=aw,cw=w-aw*2;
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.scale(k,k);ctx.translate(-w/2,-h/2);
  ctx.fillStyle="rgba(0,0,0,0.3)";v232Cham(ctx,0,3,w,h,10);ctx.fill();ctx.fillStyle="rgba(8,10,20,0.82)";v232Cham(ctx,0,0,w,h,10);ctx.fill();
  var im=typeof ws231Img==="function"?ws231Img(n-1):null;
  ctx.save();ctx.beginPath();ctx.rect(cx0,0,iw,h);ctx.clip();if(im&&(im.width||im.naturalWidth)){var sw=im.naturalWidth||im.width,sh=im.naturalHeight||im.height,sc=Math.max(iw/sw,h/sh);ctx.drawImage(im,cx0+iw/2-sw*sc/2,h/2-sh*sc/2,sw*sc,sh*sc);}else{ctx.fillStyle=W&&W.c2||"#333";ctx.fillRect(cx0,0,iw,h);}
  var fg=ctx.createLinearGradient(cx0+iw*0.45,0,cx0+iw,0);fg.addColorStop(0,"rgba(8,10,20,0)");fg.addColorStop(1,"rgba(8,10,20,0.92)");ctx.fillStyle=fg;ctx.fillRect(cx0,0,iw,h);ctx.restore();
  ctx.strokeStyle=v232A(acc,0.55);ctx.lineWidth=1;v232Cham(ctx,0.5,0.5,w-1,h-1,10);ctx.stroke();ctx.fillStyle=acc;ctx.fillRect(cx0,h-2,cw,2);
  /* edge chevrons */
  for(var q=0;q<2;q++){var ax=q?w-aw:0,pid=q?"v2_wnext":"v2_wprev",pk=mPressK(pid);ctx.save();ctx.globalAlpha=any?1:0.35;ctx.fillStyle=pk<1?"rgba(255,255,255,0.16)":"rgba(255,255,255,0.05)";ctx.fillRect(ax+(q?0:1),1,aw-1,h-2);
    ctx.fillStyle="rgba(255,255,255,0.12)";ctx.fillRect(q?ax:ax+aw-1,6,1,h-12);v232T(q?"›":"‹",ax+aw/2,h/2-1,20,"#ffffff","center","900",false);ctx.restore();}
  var tx=cx0+iw+8,tw=w-aw-tx-6;v232T("MUNDO "+n,tx,h*0.32,v232Fit("MUNDO "+n,10,tw),acc,"left","900",true,1.2);var nm=W?W.sub:"",f=v232Fit(nm,14,tw);v232T(nm,tx,h*0.63,f,"#ffffff","left","900","rgba(0,0,0,0.5)");
  if(n===3&&typeof w3Unlocked==="function"&&w3Unlocked()&&!(PROF.worlds.w3&&PROF.worlds.w3.runs)){var pu=0.8+0.2*Math.sin(t*4);ctx.globalAlpha=pu;ctx.fillStyle="#ff3d3d";v232Cham(ctx,aw+4,-8,52,15,4);ctx.fill();v232T("¡NUEVO!",aw+30,-0.5,9,"#fff","center","900",false,0.5);ctx.globalAlpha=1;}
  ctx.restore();
  mHit("v2_world",x+aw,y,cw,h);mHit("v2_wprev",x,y,aw,h);mHit("v2_wnext",x+w-aw,y,aw,h);
}
drawMenuTitle=function(){
  var G=v232LG(),s=G.s,t=MENU.t||0,par=Math.sin(t*0.18);
  v232Bg("title",par*Math.round(Math.min(SW,SH)*0.035)*0.6);
  /* hero on the lit pedestal: slow idle (rig) + counter-parallax */
  var hero=selectedHero||"classic",hx=G.hx-par*3,pr=G.H*0.34;
  ctx.save();ctx.strokeStyle="rgba(255,216,74,"+(0.45+0.2*Math.sin(t*2)).toFixed(2)+")";ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(G.hx,G.fy,pr,pr*0.19,0,0,7);ctx.stroke();
  ctx.strokeStyle="rgba(255,216,74,0.12)";ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(G.hx,G.fy,pr*1.12,pr*0.22,0,0,7);ctx.stroke();ctx.restore();
  V232.glowBaked=1;drawHeroShowcase(hero,hx,G.fy,G.H*0.92,equippedSkin(hero),"rgba(255,200,120,0.25)");V232.glowBaked=0;
  mHit("hero_show",hx-G.H*0.22,G.fy-G.H*0.9,G.H*0.44,G.H*0.9);
  var hd=(HEROES.filter(function(h){return h.id===hero;})[0]||HEROES[0]),D=typeof HSEL!=="undefined"&&HSEL[hero],nm=hd.name.toUpperCase();
  ctx.font=v232Font(13);var nw=Math.max(110,ctx.measureText(nm).width+44),ny=G.fy+14;
  ctx.fillStyle="rgba(8,10,20,0.78)";v232Cham(ctx,G.hx-nw/2,ny-11,nw,22,6);ctx.fill();ctx.fillStyle="#ffd84a";ctx.fillRect(G.hx-nw/2,ny-11,3,22);
  v232T(nm,G.hx-6,ny,13,"#ffffff","center","900",false,1.5);v232T("⇄",G.hx+nw/2-12,ny,11,"rgba(255,255,255,0.6)","center","900",false);
  /* top row */
  var cw=v232Chip(s.l+10,G.top);
  var ww=v232Wallet(SW-s.r-12-44,G.top+6,false);
  mButton("settings",SW-s.r-12-36,G.top+4,36,32,"⚙️",null,"dark",{role:"icon",fs:16});
  var free=(SW-s.r-12-44-ww)-(s.l+10+cw);if(free>190&&typeof drawMenuLogo==="function")drawMenuLogo(s.l+10+cw+free/2,G.top+20,Math.min(24,free/8));
  /* nav rail */
  for(var i=0;i<V232_NAV.length;i++){var it=V232_NAV[i],y=G.navY+i*(G.navH+5),ek=enterK(0.6+i*0.35);
    mButton(it[0],G.railX-(1-ek)*30,y,G.railW,G.navH,it[1],it[2],"dark",{role:"nav",fs:13,enter:ek});
    var b=typeof menuBadge==="function"?menuBadge(it[0]):0;if(b&&ek>0.99&&typeof drawBadgeDot==="function"){ctx.save();ctx.translate(G.railX+G.navH-2,y+3);ctx.scale(0.8,0.8);drawBadgeDot(0,0,b);ctx.restore();}}
  /* right column: chests, world, PLAY */
  v232Chests(G);v232WorldCard(G);
  mButton("play",G.colX,G.pY,G.colW,G.pH,"JUGAR","▶","play",{role:"primary",shine:1,fs:Math.round(G.pH*0.44),enter:enterK(0)});
};
/* ---------- synthesized UI sounds (original, generated at runtime) ---------- */
function v232SynthBank(ac){
  var sr=ac.sampleRate,B={};
  function mk(dur,fn){var n=Math.max(1,Math.round(dur*sr)),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0),i;for(i=0;i<n;i++)d[i]=fn(i/sr,i);var pk=0;for(i=0;i<n;i++)pk=Math.max(pk,Math.abs(d[i]));if(pk>0)for(i=0;i<n;i++)d[i]*=0.9/pk;return b;}
  var seed=12345;function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff*2-1;}
  function tone(t,f0,f1,dur){var f=f0*Math.pow(f1/f0,Math.min(1,t/dur));return Math.sin(2*Math.PI*f*t);}
  B.ui_tap=mk(0.06,function(t){var e=Math.exp(-t*70);return (Math.sin(2*Math.PI*(1500-6000*t)*t)*0.8+(t<0.004?rnd()*0.6:0))*e;});
  B.ui_back=mk(0.13,function(t){var a=t<0.05?Math.sin(2*Math.PI*760*t)*Math.exp(-t*60):0,u=t-0.05,b=u>0?Math.sin(2*Math.PI*520*u)*Math.exp(-u*45):0;return (a+b)*0.8;});
  var lp=0;B.ui_tab=mk(0.16,function(t){var x=rnd(),c=0.04+0.5*Math.sin(Math.PI*Math.min(1,t/0.13));lp+=c*(x-lp);var env=Math.sin(Math.PI*Math.min(1,t/0.13));var tick=t>0.11?Math.sin(2*Math.PI*1900*t)*Math.exp(-(t-0.11)*120)*0.5:0;return lp*env*0.9+tick;});
  B.ui_buy=mk(0.6,function(t){var s=0,notes=[1046.5,1318.5,1568,2093],i;for(i=0;i<4;i++){var u=t-i*0.07;if(u>0){var e=Math.exp(-u*7);s+=(Math.sin(2*Math.PI*notes[i]*u)+0.35*Math.sin(2*Math.PI*notes[i]*2.76*u)*Math.exp(-u*20))*e*0.5;}}return s;});
  B.ui_chest=mk(0.7,function(t){var th=t<0.16?Math.sin(2*Math.PI*(110-200*t)*t)*Math.exp(-t*18):0,u=t-0.08,sp=u>0?tone(u,600,2600,0.5)*(0.5+0.5*Math.sin(2*Math.PI*18*u))*Math.exp(-u*3)*0.45:0;return th+sp;});
  B.ui_error=mk(0.24,function(t){var on=(t<0.08)||(t>0.12&&t<0.2),f=t<0.1?190:150,x=Math.sin(2*Math.PI*f*t);x=Math.max(-0.6,Math.min(0.6,x*1.6));return on?x*Math.exp(-((t>0.12?t-0.12:t))*14):0;});
  B.ui_hover=mk(0.03,function(t){return Math.sin(2*Math.PI*2400*t)*Math.exp(-t*160)*0.4;});
  return B;
}
["ui_tap","ui_back","ui_tab","ui_buy","ui_chest","ui_error","ui_hover"].forEach(function(n){if(typeof SFX_UI!=="undefined")SFX_UI[n]=1;});
function v232SndReady(){if(V232.snd===1)return true;if(V232.snd===-1||!audio||!audio.ctx||!audio.sfxBuf)return false; /* the first tap can arrive before the audio unlock creates sfxBuf: wait, never give up for the session */
  try{var B=v232SynthBank(audio.ctx);for(var k in B)audio.sfxBuf[k]=B[k];V232.snd=1;}catch(e){V232.sndFail=(V232.sndFail||0)+1;if(V232.sndFail>=5)V232.snd=-1;}return V232.snd===1;}
function v232Snd(n,vol){var now=performance.now();if(V232.lastSnd[n]&&now-V232.lastSnd[n]<70)return;V232.lastSnd[n]=now;if(!v232SndReady())return;try{V232.snd2=1;sfx(n,vol||({ui_tap:0.55,ui_back:0.5,ui_tab:0.5,ui_buy:0.7,ui_chest:0.75,ui_error:0.55,ui_hover:0.25})[n]);}catch(e){}V232.snd2=0;V232.log=(V232.log||[]).concat([n]).slice(-20);}
(function(){var _ea=ensureAudio;ensureAudio=function(){var r=_ea.apply(this,arguments);try{v232SndReady();}catch(e){}return r;};})();
(function(){
  var _sfx=sfx;
  /* inside a menu action the old generic click/whoosh/card are replaced by the role sound; a locked "hurt" becomes the error */
  sfx=function(name,extra){if(V232.mute&&!V232.snd2){if(name==="click"||name==="whoosh"||name==="card")return;if(name==="hurt"){V232.err=1;v232Snd("ui_error");return;}}return _sfx.apply(this,arguments);};
  var _mt=menuToast;menuToast=function(txt,col){var r=_mt.apply(this,arguments);try{var s=String(txt||"");if(/^🔒|no tienes|necesitas|faltan|insuficiente/i.test(s)||/^#?f(f5|44|f1)/i.test(String(col||""))){V232.err=1;v232Snd("ui_error");}}catch(e){}return r;};
  var _co=chestOpenStart;chestOpenStart=function(){var r=_co.apply(this,arguments);try{V232.chest=1;v232Snd("ui_chest");}catch(e){}return r;};
})();
/* ---------- actions ---------- */
(function(){
  var _ma=menuAction;
  menuAction=function(h){
    var id=h&&h.id,st=game.state;
    if(st==="title"&&(id==="v2_wprev"||id==="v2_wnext")){if(!v232WOk(2)){v232Snd("ui_error");menuToast("🔒 Completa el Mundo 1","#ffd54f");return;}var n=v232World(),d=id==="v2_wnext"?1:-1,m=n;for(var q=0;q<3;q++){m=((m-1+d+3)%3)+1;if(v232WOk(m))break;}v232SetWorld(m);v232Snd("ui_tab");return;}
    if(st==="title"&&id==="v2_world"){v232Snd("ui_tab");menuGo("levels");return;}
    if(st==="title"&&id==="play"&&!V232.inPlay){var w=v232World();v232Snd("ui_tab");if(typeof WORLD!=="undefined")WORLD.sel=w;menuGo("levels");if(v232WOk(w)){V232.inPlay=1;V232.mute=1;try{menuAction({id:"l"+w,x:0,y:0,w:0,h:0});}finally{V232.inPlay=0;V232.mute=0;}}return;}
    if(st==="levels"&&/^l[123]$/.test(id||""))v232SetWorld(+id.slice(1));
    if(V232.inPlay)return _ma.apply(this,arguments);
    var c0=PROF.coins,g0=PROF.gems,back=id==="back";V232.err=0;V232.chest=0;V232.mute=1;V232.backing=back;
    var r;try{r=_ma.apply(this,arguments);}finally{V232.mute=0;V232.backing=0;}
    var st2=game.state;
    if(!V232.err&&!V232.chest){
      if(PROF.coins<c0||(typeof g0==="number"&&PROF.gems<g0))v232Snd("ui_buy");
      else if(back)v232Snd("ui_back");
      else if(st2!==st||/tab|_hero\d|hs_prev|hs_next|hs_dot/.test(id||""))v232Snd("ui_tab");
      else v232Snd("ui_tap");
    }
    return r;
  };
  /* screen-wipe transition between sections */
  var _mg=menuGo;menuGo=function(stn){var from=game&&game.state,r=_mg.apply(this,arguments);
    try{if(from!==stn&&MENU_ST[from]&&MENU_ST[stn]&&!(stn==="settings"&&prevSettings==="pause"))V232.tr={t:performance.now(),c:v232Th(from).b0,a:v232Th(stn).a,dir:V232.backing?-1:1};}catch(e){}return r;};
  var _dms=drawMenuScreen;drawMenuScreen=function(){ctx.save();var r;try{r=_dms.apply(this,arguments);}finally{ctx.restore();}try{v232TrDraw();}catch(e){}return r;};
  var _mu=menuUp;menuUp=function(p){var pr=MENU.press;var r=_mu.apply(this,arguments);if(pr)V232.pop={id:pr.id,t:MENU.t||0};return r;};
})();
function v232TrDraw(){
  var T=V232.tr;if(!T)return;var p=(performance.now()-T.t)/320;if(p>=1||!v232On()){V232.tr=null;return;}
  if(typeof menuDirty!=="undefined")menuDirty=1;var e=1-Math.pow(1-p,3),cv=ctx.canvas,W=cv.width,H=cv.height,sk=H*0.3,K=W/Math.max(1,SW);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  var ex=T.dir>0?e*(W+sk):W-e*(W+sk);
  ctx.fillStyle=T.c;ctx.beginPath();
  if(T.dir>0){ctx.moveTo(ex,0);ctx.lineTo(W+sk,0);ctx.lineTo(W+sk,H);ctx.lineTo(ex-sk,H);}else{ctx.moveTo(-sk,0);ctx.lineTo(ex,0);ctx.lineTo(ex+sk,H);ctx.lineTo(-sk,H);}
  ctx.closePath();ctx.fill();
  var bw=7*K;ctx.fillStyle=T.a;ctx.beginPath();
  if(T.dir>0){ctx.moveTo(ex,0);ctx.lineTo(ex+bw,0);ctx.lineTo(ex+bw-sk,H);ctx.lineTo(ex-sk,H);}else{ctx.moveTo(ex-bw,0);ctx.lineTo(ex,0);ctx.lineTo(ex+sk,H);ctx.lineTo(ex-bw+sk,H);}
  ctx.closePath();ctx.fill();ctx.restore();
}
/* mouse hover (desktop / tablets with a pointer) */
(function(){try{var cv=document.getElementById("gameCanvas");if(!cv)return;cv.addEventListener("pointermove",function(e){if(e.pointerType!=="mouse"||!v232On()||(typeof titleSplash!=="undefined"&&titleSplash))return;
  var p=pointerToScreen(e),u=typeof m23U==="function"?m23U():1,h=menuHitAt(p.x/u,p.y/u),id=h?h.id:null;
  if(id!==V232.hover){V232.hover=id;cv.style.cursor=id?"pointer":"";if(typeof menuDirty!=="undefined")menuDirty=1;}});}catch(e){}})();
/* ---------- settings: clean list, segmented controls, modern switches ---------- */
drawSettingsMenu=function(){
  var pause=prevSettings==="pause";menuBg(0.45);mBack();mTitle("Ajustes");if(!pause)drawTopBar();
  var s=layout.safe,w=Math.min(600,SW-s.l-s.r-24),x=(SW-w)/2,y=s.t+52,h=SH-s.b-10-y,rh=Math.min(36,(h-50)/SET_ROWS.length),i,j,acc="#ffd84a";
  mPanel(x,y,w,h,14,0.94);
  for(i=0;i<SET_ROWS.length;i++){
    var r=SET_ROWS[i],ry=y+8+i*rh,v=PROF.set[r[0]],cy=ry+rh/2,cx0=x+w*0.42,cw=w*0.58-16;
    if(i){ctx.fillStyle="rgba(255,255,255,0.06)";ctx.fillRect(x+14,ry,w-28,1);}
    v232T(r[1],x+16,cy,13,"#e9ecf2","left","800",false);
    if(r[2]==="slider"){var tw=cw-48;ctx.fillStyle="rgba(255,255,255,0.14)";ctx.fillRect(cx0,cy-2,tw,4);ctx.fillStyle=acc;ctx.fillRect(cx0,cy-2,tw*v,4);
      var kx=cx0+tw*v;ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(kx,cy,8,0,7);ctx.fill();ctx.strokeStyle=acc;ctx.lineWidth=2.5;ctx.stroke();
      v232T(Math.round(v*100)+"%",cx0+cw,cy,11,"#ffe9a0","right","900",false);mHit("sl_"+r[0],cx0-10,ry,cw-24,rh,{key:r[0],x0:cx0,w:tw});}
    else if(r[2]==="toggle"){var on=!!v,sw=44,sx=cx0+cw-sw;ctx.fillStyle=on?"#2fcf6a":"rgba(255,255,255,0.16)";roundRect(ctx,sx,cy-11,sw,22,11);ctx.fill();
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(on?sx+sw-11:sx+11,cy,8,0,7);ctx.fill();v232T(on?"Sí":"No",sx-10,cy,11,on?"#b9f6ca":"#9aa0ad","right","800",false);mHit("tg_"+r[0],sx-40,ry,sw+40,rh,{key:r[0]});}
    else{var o=r[3],ow=Math.min(84,cw/o.length),gx=cx0+cw-ow*o.length,sh=24;
      ctx.fillStyle="rgba(255,255,255,0.06)";v232Cham(ctx,gx,cy-sh/2,ow*o.length,sh,6);ctx.fill();ctx.strokeStyle="rgba(255,255,255,0.14)";ctx.lineWidth=1;v232Cham(ctx,gx+0.5,cy-sh/2+0.5,ow*o.length-1,sh-1,6);ctx.stroke();
      for(j=0;j<o.length;j++){var ox=gx+j*ow,sel=v===o[j][0];
        if(sel){ctx.fillStyle=acc;if(j===0||j===o.length-1){ctx.save();v232Cham(ctx,gx,cy-sh/2,ow*o.length,sh,6);ctx.clip();ctx.fillRect(ox,cy-sh/2,ow,sh);ctx.restore();}else ctx.fillRect(ox,cy-sh/2,ow,sh);}
        else if(j){ctx.fillStyle="rgba(255,255,255,0.1)";ctx.fillRect(ox,cy-sh/2+5,1,sh-10);}
        v232T(o[j][1],ox+ow/2,cy+0.5,v232Fit(o[j][1],10.5,ow-6),sel?"#1d1300":"#d7dbe4","center",sel?"900":"800",false);
        mHit("ch_"+r[0]+"_"+j,ox,cy-14,ow,28,{key:r[0],val:o[j][0]});}}
  }
  mButton("howto",x+w-150,y+h-34,138,28,"Cómo jugar","❔","dark",{fs:12});
  mButton("credits",x+w-150-146,y+h-34,138,28,"Créditos","🎬","dark",{fs:12});
  v232T("Versión v"+(typeof BZ_VER!=="undefined"?BZ_VER:"?"),x+16,y+h-20,11,"#8d93a3","left","700",false);
};
/* ---------- shop: rarity cards with price chips ---------- */
var V232_RAR={comun:"#7f8c99",rara:"#2f8fe0",epica:"#8e4fe8",mitica:"#e0353f",legendaria:"#f09a1a"};
function v232Card(w,h,base,t,legend){
  ctx.fillStyle="rgba(0,0,0,0.35)";v232Cham(ctx,2,4,w,h,14);ctx.fill();
  ctx.save();v232Cham(ctx,0,0,w,h,14);ctx.clip();
  var g=ctx.createRadialGradient(w/2,h*0.36,4,w/2,h*0.42,h*0.85);g.addColorStop(0,v232Shade(base,55));g.addColorStop(0.5,base);g.addColorStop(1,v232Shade(base,-62));ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  ctx.globalAlpha=0.1;ctx.fillStyle="#fff";for(var i=0;i<4;i++){var sx=w*0.1+i*w*0.36;ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx+w*0.12,0);ctx.lineTo(sx-w*0.28,h);ctx.lineTo(sx-w*0.4,h);ctx.closePath();ctx.fill();}ctx.globalAlpha=1;
  if(legend){var ph=((t*0.45)%1.6)-0.3;if(ph<1.1){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.3;ctx.fillStyle="#fff";var lx=ph*w*1.4;ctx.beginPath();ctx.moveTo(lx,0);ctx.lineTo(lx+w*0.08,0);ctx.lineTo(lx-w*0.2,h);ctx.lineTo(lx-w*0.28,h);ctx.closePath();ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";}}
}
function v232CardBottom(w,h,bh){var g=ctx.createLinearGradient(0,h-bh-18,0,h-bh+8);g.addColorStop(0,"rgba(8,6,14,0)");g.addColorStop(1,"rgba(8,6,14,0.9)");ctx.fillStyle=g;ctx.fillRect(0,h-bh-18,w,26);ctx.fillStyle="rgba(8,6,14,0.9)";ctx.fillRect(0,h-bh+8,w,bh);}
function v232Price(x,y,w,h,txt,ok,acc,own){
  if(own){ctx.fillStyle="rgba(30,140,70,0.92)";v232Cham(ctx,x,y,w,h,5);ctx.fill();v232T("✔ TIENES",x+w/2,y+h/2+0.5,11,"#eafff0","center","900",false,0.6);return;}
  ctx.fillStyle=ok?"rgba(10,14,24,0.92)":"rgba(40,40,48,0.9)";v232Cham(ctx,x,y,w,h,5);ctx.fill();ctx.strokeStyle=ok?acc:"rgba(255,255,255,0.15)";ctx.lineWidth=1.2;v232Cham(ctx,x+0.6,y+0.6,w-1.2,h-1.2,5);ctx.stroke();
  v232T(txt,x+w/2,y+h/2+0.5,12,ok?"#ffffff":"#9aa0ad","center","900",false);
}
drawShopSkinCard=function(x,y,w,h,hero,id,disc,hitId,data,ent){
  var d=skinDef(hero,id);if(!d)return;var own=!!PROF.own["skin:"+hero+":"+id],t=MENU.t||0,k=mPressK(hitId),price=skinPrice(hero,id,disc),e=ent==null?1:ent,base=V232_RAR[d.rar]||V232_RAR.comun,leg=d.rar==="legendaria";
  ctx.save();ctx.globalAlpha=e;ctx.translate(x+w/2,y+h/2+(1-e)*24);ctx.scale(k,k);ctx.translate(-w/2,-h/2);
  v232Card(w,h,base,t,leg);
  var im=skinFull(hero,id),bh=Math.max(54,h*0.28);
  if(im){var ih=h*0.68,iw=ih*(im.width/im.height);if(iw>w*0.92){iw=w*0.92;ih=iw*im.height/im.width;}ctx.drawImage(im,w/2-iw/2,h-bh+6-ih,iw,ih);}else v232T("⏳",w/2,h*0.42,20,"#fff","center","700",false);
  v232CardBottom(w,h,bh);ctx.restore();ctx.restore();
  ctx.save();ctx.globalAlpha=e;ctx.translate(x+w/2,y+h/2+(1-e)*24);ctx.scale(k,k);ctx.translate(-w/2,-h/2);
  v232T(p21HeroName(hero).toUpperCase(),9,13,8.5,"rgba(255,255,255,0.9)","left","900","rgba(0,0,0,0.5)",0.8);
  var nm=d.name.toUpperCase(),f=v232Fit(nm,12,w-16);v232T(nm,9,h-bh+10,f,"#ffffff","left","900",false,0.3);
  v232T(RAR[d.rar].n.toUpperCase(),9,h-bh+23,8,leg?rainbowCol(t,0):v232Shade(base,45),"left","900",false,1);
  var ok=PROF.gems>=price;v232Price(8,h-25,w-16,19,"💎 "+price,ok,"#4fe0f0",own);
  if(disc&&!own){v232T(String(d.gem),w-10,h-bh+23,9,"#b0b6c3","right","800",false);ctx.font=v232Font(9,"800");var dw=ctx.measureText(String(d.gem)).width;ctx.strokeStyle="#ff5252";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(w-12-dw,h-bh+23);ctx.lineTo(w-8,h-bh+23);ctx.stroke();
    ctx.fillStyle="#ff2d55";ctx.beginPath();ctx.moveTo(w-46,0);ctx.lineTo(w-14,0);ctx.lineTo(w,14);ctx.lineTo(w,30);ctx.closePath();ctx.fill();v232T("-"+disc+"%",w-18,11,9.5,"#fff","center","900",false);}
  ctx.strokeStyle=leg?rainbowCol(t,0):v232Shade(base,40);ctx.lineWidth=leg?2.4:1.6;v232Cham(ctx,0.8,0.8,w-1.6,h-1.6,14);ctx.stroke();
  ctx.restore();mHit(hitId,x,y,w,h,data);
};
drawShopChestCard=function(x,y,w,h,o,i,ent){
  var C=CHEST[o.r],t=MENU.t||0,base=C.c==="rainbow"?"#c9a24a":C.c,id="sh_chest"+i,k=mPressK(id),cur=o.cur==="gems"?"💎":"🪙",can=(o.cur==="gems"?PROF.gems:PROF.coins)>=o.p,e=ent==null?1:ent;
  ctx.save();ctx.globalAlpha=e;ctx.translate(x+w/2,y+h/2);ctx.scale(k,k);ctx.translate(-w/2,-h/2);
  v232Card(w,h,v232Shade(base,-25),t,C.c==="rainbow");
  var bh=Math.max(48,h*0.26),im=chestImg(o.r,0);if(im){var iw=Math.min(w*0.66,(h-bh)*0.7*im.width/im.height),ih=iw*im.height/im.width;ctx.drawImage(im,w/2-iw/2,(h-bh)*0.5-ih/2+Math.sin(t*2.2+i)*2,iw,ih);}
  v232CardBottom(w,h,bh);ctx.restore();ctx.restore();
  ctx.save();ctx.globalAlpha=e;ctx.translate(x+w/2,y+h/2);ctx.scale(k,k);ctx.translate(-w/2,-h/2);
  var nm=("Cofre "+C.n).toUpperCase();v232T(nm,9,h-bh+10,v232Fit(nm,12,w-16),"#fff","left","900",false,0.3);
  v232Price(8,h-25,w-16,19,cur+" "+fmtN(o.p),can,o.cur==="gems"?"#4fe0f0":"#ffc21a",false);
  ctx.strokeStyle=C.c==="rainbow"?rainbowCol(t,i*50):v232Shade(base,30);ctx.lineWidth=1.6;v232Cham(ctx,0.8,0.8,w-1.6,h-1.6,14);ctx.stroke();ctx.restore();
  mHit(id,x,y,w,h,i);
};
/* ---------- heroes: carousel strip of portraits (21_heroselect hook) ---------- */
function v232HeroStrip(cx,cy){
  var n=HEROES.length,S1=40,S0=30,gap=7,i,tot=S1+(n-1)*S0+(n-1)*gap,x=cx-tot/2,t=MENU.t||0;
  ctx.fillStyle="rgba(4,10,20,0.55)";v232Cham(ctx,x-8,cy-S1/2-5,tot+16,S1+10,8);ctx.fill();
  for(i=0;i<n;i++){var hh=HEROES[i],on=i===MENU.heroIdx,S=on?S1:S0,y=cy-S/2,col=(typeof HS_PAL!=="undefined"&&HS_PAL[hh.id])||"#4fc3ff";
    ctx.save();ctx.globalAlpha=on?1:0.62;ctx.fillStyle=on?v232A(col,0.35):"rgba(255,255,255,0.08)";v232Cham(ctx,x,y,S,S,6);ctx.fill();
    var th=typeof skinThumb==="function"?skinThumb(hh.id,equippedSkin(hh.id),64):null;if(th){ctx.save();v232Cham(ctx,x,y,S,S,6);ctx.clip();ctx.drawImage(th,x+1,y+2,S-2,S-2);ctx.restore();}
    ctx.strokeStyle=on?col:"rgba(255,255,255,0.18)";ctx.lineWidth=on?2:1;v232Cham(ctx,x+0.5,y+0.5,S-1,S-1,6);ctx.stroke();ctx.restore();
    if(hh.id===selectedHero){ctx.fillStyle="#2fcf6a";ctx.beginPath();ctx.arc(x+S-3,y+3,5,0,7);ctx.fill();v232T("✔",x+S-3,y+3.5,7,"#fff","center","900",false);}
    mHit("hs_dot",x,y,S,S,i);x+=S+gap;}
}
/* ---------- CVBZ-10: Superataques that don't aim fire with one tap (no aim stick, no preview) ---------- */
var V232_TAP={gompa:1};
function v232TapOnly(p){return !!(p&&V232_TAP[p.hero]);}
(function(){
  var _bs=beginSuperAim;
  beginSuperAim=function(e,pt){var pl=game&&game.player;
    if(v232TapOnly(pl)){if((pl.super||0)<superCost(pl)||pl.laserT>0||pl.giantT>0)return;input.super=0;input.superId=-1;input.sjx=0;input.sjy=0;input.superDragged=0;input.superCancel=0;input.superMaxMag=0;fireSuper(pl,null);V232.tapFired=(V232.tapFired|0)+1;return;}
    return _bs.apply(this,arguments);};
  var _da=drawSuperAim;drawSuperAim=function(){if(v232TapOnly(game&&game.player))return;return _da.apply(this,arguments);};
})();
window.__v232={state:function(){return{st:game&&game.state,w:v232World(),snd:V232.snd,log:V232.log||[],tr:!!V232.tr,bg:V232.bgKeys.length,hover:V232.hover};},
  role:v232Role,snd:function(n){v232Snd(n);},hits:function(){return MENU.hits.map(function(h){return h.id;});}};
/* v23.2 perf: the lobby hero (now much larger) was re-rendered 15×/s into a 1.6H×1.5H canvas together with a 1.5H radial glow.
   Now: a tight cache (sprite + weapon + shadow only, ~45% of the pixels) still refreshed at 15 fps for the idle, blitted
   axis-aligned; the static glow is drawn on its own (and baked into the lobby background on the title screen). */
(function(){
  var HS2=null;
  drawHeroShowcase=function(hero,x,footY,H,skin,glow){
    if(glow&&!V232.glowBaked){var gs=GLOW_SC[glow];if(!gs){var gc=document.createElement("canvas");gc.width=gc.height=96;var gx=gc.getContext("2d"),gg=gx.createRadialGradient(48,48,0.5,48,48,48);gg.addColorStop(0,glow);gg.addColorStop(1,"rgba(0,0,0,0)");gx.fillStyle=gg;gx.fillRect(0,0,96,96);gs=GLOW_SC[glow]=gc;}
      ctx.drawImage(gs,x-H*0.75,footY-H*1.2,H*1.5,H*1.5);}
    var K=dpr||1,bw=Math.ceil(H*1.2),bh=Math.ceil(H*1.12),ox=Math.ceil(H*0.6),oy=Math.ceil(H*1.04),key=hero+"|"+skin+"|"+H+"|"+K;
    if(!HS2||HS2.key!==key){var c=HS2&&HS2.c||document.createElement("canvas");c.width=Math.ceil(bw*K);c.height=Math.ceil(bh*K);HS2={key:key,c:c,t:-1};}
    if(HS2.t<0||MENU.t-HS2.t>=1/15||MENU.t<HS2.t){
      var g=HS2.c.getContext("2d"),saved=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,HS2.c.width,HS2.c.height);g.setTransform(K,0,0,K,0,0);
      ctx=g;try{drawHeroShowcaseRaw(hero,ox,oy,H,skin,null);}catch(e){}ctx=saved;HS2.t=MENU.t;}
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(HS2.c,Math.round((x-ox)*K),Math.round((footY-oy)*K));ctx.restore();
  };
})();
