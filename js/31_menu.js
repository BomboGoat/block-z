/* v23.0 — MENU REDESIGN + PROFILE.
   - new main menu: profile chip (name, level ring), currency pills, hero on a glowing pedestal, JUGAR + a 3×3 tile grid,
     chest slots, animated light (motes, shafts, vignette)
   - PERFIL screen: editable name (sanitised, 14 chars max, saved in the v8 profile), account level + XP, and every
     statistic: general totals, per world (1/2/3) and per hero
   - RÉCORDS rebuilt so every hero (Neizan included) fits at any aspect ratio
   - menu screens scale up on tablets (one virtual layout for every menu screen), headers never run into the top bar
   - new layered menu music played from a decoded buffer with sample-exact loop points (no gap at the loop) */
var M23={mus:{url:"assets/mus/menu23.mp3",pre:0.5,len:60,buf:null,ab:null,src:null,loading:0,fail:0},tab:0,inp:null,nameRect:null,motes:null,vig:null,u:1};
/* ---------- music: decoded buffer, loopStart/loopEnd exactly one loop apart (pre/post-roll in the file absorbs decoder offsets) ---------- */
function m23FetchMusic(){var M=M23.mus;if(M.ab||M.loading||M.fail)return;M.loading=1;
  try{fetch(M.url+"?v=24.5.1").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).then(function(ab){M.ab=ab;M.loading=0;m23DecodeMusic();}).catch(function(){M.loading=0;M.fail=1;});}catch(e){M.loading=0;M.fail=1;}}
function m23DecodeMusic(){var M=M23.mus;if(M.buf||!M.ab||!audio.ctx||M.decoding)return;M.decoding=1;var ab=M.ab;M.ab=null;
  function ok(b){M.buf=b;M.decoding=0;m23InstallBed();}function bad(){M.decoding=0;M.fail=1;}
  try{var pr=audio.ctx.decodeAudioData(ab,ok,bad);if(pr&&pr.catch)pr.catch(bad);}catch(e){bad();}}
function m23StopSrc(){var M=M23.mus;if(M.src){try{M.src.stop();}catch(e){}try{M.src.disconnect();}catch(e){}M.src=null;}}
function m23StartSrc(){var M=M23.mus,b=audio.beds&&audio.beds.menu;if(!M.buf||!audio.ctx||!b||!b.gain)return;m23StopSrc();
  var s=audio.ctx.createBufferSource();s.buffer=M.buf;s.loop=true;var st=Math.min(M.pre,Math.max(0,M.buf.duration-M.len-0.01));s.loopStart=st;s.loopEnd=st+M.len;s.connect(b.gain);s.start(0,st);M.src=s;}
function m23InstallBed(){
  var M=M23.mus;if(!M.buf||!audio.ctx||!audio.musG)return;ensureMusicBeds();
  var old=audio.beds.menu;if(old&&old.fake)return;
  var g=audio.ctx.createGain();g.gain.value=0;g.connect(audio.musG);
  var fake={fake:1,paused:true,muted:false,volume:0,currentTime:0,loop:true,preload:"auto",
    play:function(){if(this.paused){this.paused=false;m23StartSrc();}return Promise.resolve();},
    pause:function(){if(!this.paused){this.paused=true;m23StopSrc();}},setAttribute:function(){},load:function(){}};
  var wanted=old?old.wanted:0,gv=old&&old.gain?old.gain.gain.value:0;
  if(old){try{old.el.pause();}catch(e){}try{if(old.gain)old.gain.disconnect();}catch(e){}}
  audio.beds.menu={el:fake,gain:g,wanted:wanted,src:{fake:1},fake:1};
  if(wanted){g.gain.value=gv;fake.play();fadeBed(audio.beds.menu,0.85,0.6);}
}
MUS_BEDS.menu="assets/mus/menu23.mp3";
(function(){var _ea=ensureAudio;ensureAudio=function(){var r=_ea.apply(this,arguments);try{m23FetchMusic();if(audio.ctx)m23DecodeMusic();}catch(e){}return r;};})();
try{m23FetchMusic();}catch(e){}
/* ---------- tablet scaling: menu screens are laid out in a virtual landscape screen and scaled up ---------- */
function m23U(){if(typeof game==="undefined"||!game)return 1;if(game.state==="settings"&&typeof prevSettings!=="undefined"&&prevSettings==="pause")return 1;var u=Math.min(SW/760,SH/392);return u>1.08?Math.min(u,1.8):1;}
function m23Virt(fn,scaleCtx,self,args){
  var u=m23U();if(u===1)return fn.apply(self,args);
  var sw=SW,sh=SH,sf=layout.safe,dp=dpr;SW=sw/u;SH=sh/u;layout.safe={l:sf.l/u,t:sf.t/u,r:sf.r/u,b:sf.b/u};dpr=dp*u;M23.u=u;
  if(scaleCtx){ctx.save();ctx.scale(u,u);}
  try{return fn.apply(self,args);}finally{if(scaleCtx)ctx.restore();SW=sw;SH=sh;layout.safe=sf;dpr=dp;M23.u=1;}
}
(function(){
  var _dms=drawMenuScreen;drawMenuScreen=function(){return m23Virt(_dms,1,this,arguments);};
  function wrapIn(name){var f=window[name];window[name]=function(p){var u=m23U();if(u===1)return f.apply(this,arguments);var q={};for(var k in p)q[k]=p[k];q.x=p.x/u;q.y=p.y/u;return m23Virt(f,0,this,[q]);};}
  wrapIn("menuDown");wrapIn("menuMove");wrapIn("menuUp");
})();
/* headers: shrink / shift so they never collide with the back button or the top-bar pills */
mTitle=function(t){
  var s=layout.safe,left=s.l+112,right=SW-s.r-12-(typeof PROF.gems==="number"?96+8+84+8+74+10:96+8+74+10),fs=24,tw;
  ctx.font="900 "+fs+"px system-ui,-apple-system,sans-serif";tw=ctx.measureText(t).width;
  while(fs>14&&tw>right-left){fs--;ctx.font="900 "+fs+"px system-ui,-apple-system,sans-serif";tw=ctx.measureText(t).width;}
  var cx=clamp(SW/2,left+tw/2,Math.max(left+tw/2,right-tw/2));
  mText(t,cx,s.t+26,fs,"#ffe08a","center","900",fs>18?5:4);
};
/* ---------- shared bits ---------- */
function m23Name(){return (PROF.name&&String(PROF.name).trim())||"Jugador";}
function m23SanName(s){
  s=String(s==null?"":s).replace(/<[^>]*>/g,"");try{s=s.normalize("NFC");}catch(e){}
  s=s.replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff<>&"`\\{}\[\]]/g,"").replace(/\s+/g," ").trim();
  var a=Array.from(s);if(a.length>14)a=a.slice(0,14);return a.join("").trim();
}
function m23Pills(y,withLv){
  var s=layout.safe,cw=96,cx=SW-s.r-12-cw,cy=y+4;
  ctx.fillStyle="rgba(14,8,20,0.78)";roundRect(ctx,cx,cy,cw,26,13);ctx.fill();ctx.strokeStyle="rgba(255,213,79,0.7)";ctx.lineWidth=1.5;roundRect(ctx,cx,cy,cw,26,13);ctx.stroke();
  mText("🪙",cx+15,cy+13.5,15,"#fff","center","700",0);mText(fmtN(PROF.coins),cx+cw-12,cy+13.5,14,"#ffe082","right","900",3);
  var gw=84,gx=cx-gw-8;
  ctx.fillStyle="rgba(14,8,20,0.78)";roundRect(ctx,gx,cy,gw,26,13);ctx.fill();ctx.strokeStyle="rgba(128,222,234,0.8)";ctx.lineWidth=1.5;roundRect(ctx,gx,cy,gw,26,13);ctx.stroke();
  mText("💎",gx+14,cy+13.5,13,"#fff","center","700",0);mText(fmtN(PROF.gems|0),gx+gw-12,cy+13.5,14,"#b2ebf2","right","900",3);
  if(typeof GEMFX!=="undefined"&&GEMFX.t>0){ctx.globalAlpha=Math.min(1,GEMFX.t);mText("+"+GEMFX.n,gx+gw/2,cy+40-(1-Math.min(1,GEMFX.t))*8,12,"#80deea","center","900",3);ctx.globalAlpha=1;}
  return gx;
}
function m23Avatar(cx,cy,R,hero,ring){
  var t=MENU.t||0;
  ctx.save();ctx.fillStyle="#1b1226";ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
  var th=typeof skinThumb==="function"?skinThumb(hero,equippedSkin(hero),Math.round(R*2)):null;
  if(th){ctx.save();ctx.beginPath();ctx.arc(cx,cy,R-1,0,7);ctx.clip();var bg=ctx.createLinearGradient(0,cy-R,0,cy+R);bg.addColorStop(0,"#5d3b8a");bg.addColorStop(1,"#20142e");ctx.fillStyle=bg;ctx.fillRect(cx-R,cy-R,R*2,R*2);ctx.drawImage(th,cx-R,cy-R,R*2,R*2);ctx.restore();}
  else mText("🙂",cx,cy,R,"#fff","center","700",0);
  var f=clamp(account.xp/Math.max(1,account.xpToNext),0,1),lw=Math.max(3,R*0.16);
  ctx.lineWidth=lw;ctx.strokeStyle="rgba(0,0,0,0.55)";ctx.beginPath();ctx.arc(cx,cy,R+lw*0.6,0,7);ctx.stroke();
  if(ring!==0){var g=ctx.createLinearGradient(cx-R,cy-R,cx+R,cy+R);g.addColorStop(0,"#b388ff");g.addColorStop(1,"#7c4dff");ctx.strokeStyle=g;ctx.lineCap="round";ctx.beginPath();ctx.arc(cx,cy,R+lw*0.6,-Math.PI/2,-Math.PI/2+Math.max(0.02,f)*Math.PI*2);ctx.stroke();}
  var br=Math.max(9,R*0.42),bx=cx+R*0.72,by=cy+R*0.72,gg=ctx.createRadialGradient(bx-2,by-3,1,bx,by,br);gg.addColorStop(0,"#ffe082");gg.addColorStop(1,"#e08a00");
  ctx.fillStyle=gg;ctx.beginPath();ctx.arc(bx,by,br,0,7);ctx.fill();ctx.strokeStyle="#3a1c00";ctx.lineWidth=2;ctx.stroke();
  mText(""+account.level,bx,by+0.5,Math.round(br*(account.level>=100?0.8:1.05)),"#3a1c00","center","900",0);
  ctx.restore();
}
function m23Chip(x,y){
  var w=Math.min(236,SW*0.29),h=48,R=18,hero=selectedHero||"classic",k=mPressK("prof_chip");
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.scale(k,k);ctx.translate(-w/2,-h/2);
  ctx.fillStyle="rgba(0,0,0,0.25)";roundRect(ctx,0,3,w,h,h/2);ctx.fill();
  var g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(46,30,64,0.92)");g.addColorStop(1,"rgba(20,12,30,0.92)");ctx.fillStyle=g;roundRect(ctx,0,0,w,h,h/2);ctx.fill();
  ctx.strokeStyle="rgba(255,214,140,0.45)";ctx.lineWidth=1.5;roundRect(ctx,0.75,0.75,w-1.5,h-1.5,h/2);ctx.stroke();
  m23Avatar(h/2,h/2,R,hero);
  var tx=h+8,nm=m23Name();ctx.font="900 14px system-ui";while(nm.length>3&&ctx.measureText(nm).width>w-tx-26)nm=nm.slice(0,-1);
  mText(nm,tx,h*0.33,14,"#fff","left","900",3);
  var ttl=PROF.eq&&PROF.eq.title&&PROF.titles&&PROF.titles[PROF.eq.title];
  if(ttl)mText(ttl,tx,h*0.7,10,"#80d8ff","left","800",2.5);
  else{var bw=w-tx-30;mBar(tx,h*0.62,bw,7,account.xp/Math.max(1,account.xpToNext),"#7c4dff");mText("Nv "+account.level,tx+bw+4,h*0.66,9,"#e1d4ff","left","900",2);}
  mText("›",w-13,h/2,18,"#ffe08a","center","900",3);
  ctx.restore();mHit("prof_chip",x,y,w,h);
  return w;
}
function m23TitleFx(){
  /* perf (v23.0): vignette + light shafts are baked once into the title's background cache (see the lobbyLayer wrapper
     below), so per frame only ~26 tiny motes are drawn (plain source-over, no full-screen fills) */
  var t=MENU.t||0,i;
  if(!M23.motes){M23.motes=[];for(i=0;i<26;i++)M23.motes.push({x:Math.random(),y:Math.random(),s:0.4+Math.random(),p:Math.random()*6.3});}
  for(i=0;i<M23.motes.length;i++){var m=M23.motes[i];m.y-=(MENU.dt||0.016)*0.018*m.s;if(m.y<-0.05){m.y=1.05;m.x=Math.random();}
    var mx=(m.x+Math.sin(t*0.3+m.p)*0.015)*SW,my=m.y*SH,r=1.1+m.s*1.3,al=(0.25+0.35*Math.abs(Math.sin(t*1.3+m.p)))*Math.min(1,(1.05-m.y)*3);
    ctx.globalAlpha=al;ctx.fillStyle=m.s>1?"#ffe0a0":"#ffb070";ctx.fillRect(mx-r/2,my-r/2,r,r);}
  ctx.globalAlpha=1;
}
function m23BakeTitle(C){
  /* draws the title's vignette, bottom/right shade and three warm light shafts straight into the cached lobby layer
     (device pixels, margins included); only the dim-0 layer is used by the title, every other screen is dimmed */
  try{
    var c=C.bg,g=c.getContext("2d"),W=c.width,H=c.height;g.save();g.setTransform(1,0,0,1,0,0);
    var r=g.createRadialGradient(W*0.45,H*0.42,H*0.25,W*0.5,H*0.5,W*0.75);r.addColorStop(0,"rgba(0,0,0,0)");r.addColorStop(1,"rgba(8,3,10,0.55)");g.fillStyle=r;g.fillRect(0,0,W,H);
    var b=g.createLinearGradient(0,H*0.62,0,H);b.addColorStop(0,"rgba(0,0,0,0)");b.addColorStop(1,"rgba(10,4,14,0.55)");g.fillStyle=b;g.fillRect(0,0,W,H);
    var rt=g.createLinearGradient(W*0.55,0,W,0);rt.addColorStop(0,"rgba(0,0,0,0)");rt.addColorStop(1,"rgba(10,4,14,0.38)");g.fillStyle=rt;g.fillRect(0,0,W,H);
    g.globalCompositeOperation="lighter";
    for(var i=0;i<3;i++){var x0=W*(0.18+i*0.2),a=0.045,w0=W*(0.05+i*0.015);
      var g2=g.createLinearGradient(0,0,0,H*0.9);g2.addColorStop(0,"rgba(255,214,150,"+a+")");g2.addColorStop(1,"rgba(255,214,150,0)");g.fillStyle=g2;
      g.beginPath();g.moveTo(x0,0);g.lineTo(x0+w0,0);g.lineTo(x0+w0*2.6+W*0.08,H*0.9);g.lineTo(x0+W*0.08,H*0.9);g.closePath();g.fill();}
    g.restore();C.m23=1;
  }catch(e){}
}
(function(){var _ll=lobbyLayer;lobbyLayer=function(dim){var C=_ll.apply(this,arguments);if(C&&!dim&&!C.m23&&C.bg&&C.bg.getContext)m23BakeTitle(C);return C;};})();
/* perf (v23.0): the profile chip is rendered into a cached bitmap and only redrawn when its contents change */
(function(){
  var _raw=m23Chip,CH=null;
  m23Chip=function(x,y){
    var w=Math.min(236,SW*0.29),h=48,K=dpr||1,hero=selectedHero||"classic",k=Math.round(mPressK("prof_chip")*100)/100;
    var ttl=PROF.eq&&PROF.eq.title&&PROF.titles&&PROF.titles[PROF.eq.title];
    var key=[m23Name(),account.level,account.xp,account.xpToNext,hero,equippedSkin(hero),ttl||"",Math.round(w),K,k].join("|");
    if(!CH||CH.key!==key){
      var c=CH&&CH.c||document.createElement("canvas"),pad=6;c.width=Math.ceil((w+pad*2)*K);c.height=Math.ceil((h+pad*2)*K);
      var g=c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(K,0,0,K,0,0);
      var saved=ctx,_mh=mHit;ctx=g;mHit=function(){};
      try{_raw(pad,pad);}catch(e){}finally{ctx=saved;mHit=_mh;}
      /* a thumbnail still loading must not be frozen into the cache */
      var th=typeof skinThumb==="function"?skinThumb(hero,equippedSkin(hero),36):null;
      CH={key:th?key:"",c:c,pad:pad};
    }
    ctx.drawImage(CH.c,x-CH.pad,y-CH.pad,CH.c.width/K,CH.c.height/K);
    mHit("prof_chip",x,y,w,h);
    return w;
  };
})();
/* ---------- new main menu ---------- */
var M23_TILES=[["shop","TIENDA","🛒","red"],["pass","PASE","🎖️","teal"],["missions","MISIONES","📜","gold"],["heroes","HÉROES","🦸","blue"],["unlocks","MEJORAS","🎁","purple"],["achievements","LOGROS","🏆","gold"],["stats","RÉCORDS","📊","teal"],["profile","PERFIL","👤","blue"],["settings","AJUSTES","⚙️","dark"]];
function m23ColGeom(){var s=layout.safe,colW=Math.min(330,Math.max(250,SW*0.37)),colX=SW-s.r-12-colW;return {colW:colW,colX:colX};}
chestSlotsGeom=function(){
  var s=layout.safe,G=m23ColGeom(),hero=selectedHero||"classic",H=Math.min(SH*0.6,250),hx=s.l+Math.min(SW*0.19,165);
  var lx0=hx+H*0.27,lmax=G.colX-lx0-12,n=4,gap=8,S=Math.max(40,Math.min(62,(lmax-gap*(n-1))/n)),W=S*n+gap*(n-1),x0=lx0+lmax/2-W/2,y0=SH-s.b-S-12;
  return {x0:x0,y0:y0,S:S,gap:gap,W:W};
};
drawMenuTitle=function(){
  menuBg(0);m23TitleFx();
  var s=layout.safe,G=m23ColGeom(),top=s.t+8,t=MENU.t||0;
  m23Chip(s.l+10,top);m23Pills(top);
  /* hero on a glowing pedestal */
  var hero=selectedHero||"classic",H=Math.min(SH*0.6,250),hx=s.l+Math.min(SW*0.19,165),fy=SH-s.b-18;
  ctx.save();ctx.globalCompositeOperation="lighter";var pg=typeof glowSpr==="function"?glowSpr("#ffb74d"):null;if(pg){ctx.globalAlpha=0.35+0.08*Math.sin(t*2);ctx.drawImage(pg,hx-H*0.42,fy-H*0.1,H*0.84,H*0.22);}ctx.restore();
  ctx.save();ctx.strokeStyle="rgba(255,213,79,"+(0.35+0.15*Math.sin(t*2)).toFixed(2)+")";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(hx,fy+2,H*0.24,H*0.055,0,0,7);ctx.stroke();
  ctx.strokeStyle="rgba(255,213,79,0.15)";ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(hx,fy+2,H*0.3,H*0.07,0,0,7);ctx.stroke();ctx.restore();
  drawHeroShowcase(hero,hx,fy,H,equippedSkin(hero),"rgba(255,170,80,0.28)");
  mHit("hero_show",hx-H*0.25,fy-H,H*0.5,H);
  var hn=(HEROES.filter(function(h){return h.id===hero;})[0]||HEROES[0]).name;
  ctx.font="900 13px system-ui";var nw=ctx.measureText(hn).width+30,ny=Math.max(top+62,fy-H-12);
  ctx.fillStyle="rgba(14,8,20,0.7)";roundRect(ctx,hx-nw/2,ny-11,nw,22,11);ctx.fill();ctx.strokeStyle="rgba(255,213,79,0.5)";ctx.lineWidth=1.2;roundRect(ctx,hx-nw/2,ny-11,nw,22,11);ctx.stroke();
  mText(hn,hx,ny,13,"#ffe08a","center","900",0);
  /* logo */
  var lx0=hx+H*0.22,lmax=G.colX-lx0-14,ly=Math.max(top+80,SH*0.3);
  drawMenuLogo(lx0+lmax/2,ly,Math.max(30,Math.min(60,lmax/4.6)));
  if(typeof w3Unlocked==="function"&&w3Unlocked()&&!(PROF.worlds.w3&&PROF.worlds.w3.runs)){var pu=0.85+0.15*Math.sin(t*4);ctx.save();ctx.globalAlpha=pu;var bt="🔥 ¡NUEVO: MUNDO 3!";ctx.font="900 12px system-ui";var bw2=ctx.measureText(bt).width+22,by2=ly+Math.max(30,Math.min(60,lmax/4.6))*0.95;
    ctx.fillStyle="#d84315";roundRect(ctx,lx0+lmax/2-bw2/2,by2-11,bw2,22,11);ctx.fill();ctx.strokeStyle="#ffcc80";ctx.lineWidth=1.5;roundRect(ctx,lx0+lmax/2-bw2/2,by2-11,bw2,22,11);ctx.stroke();mText(bt,lx0+lmax/2,by2,12,"#fff","center","900",0);ctx.restore();}
  /* JUGAR + tiles */
  var y0=Math.max(top+44,SH*0.15),pH=Math.min(64,SH*0.17),pulse=1+Math.sin(t*3.2)*0.02;
  ctx.save();ctx.translate(G.colX+G.colW/2,y0+pH/2);ctx.scale(pulse,pulse);ctx.translate(-(G.colX+G.colW/2),-(y0+pH/2));
  mButton("play",G.colX,y0,G.colW,pH,"JUGAR","▶","play",{shine:1,fs:Math.round(pH*0.45),enter:enterK(0)});
  ctx.restore();
  var gap=7,gy0=y0+pH+10,gw=(G.colW-gap*2)/3,gh=Math.max(36,Math.min(62,(SH-s.b-10-gy0-gap*2)/3)),i;
  for(i=0;i<M23_TILES.length;i++){
    var it=M23_TILES[i],x=G.colX+(i%3)*(gw+gap),y=gy0+Math.floor(i/3)*(gh+gap),ek=enterK(1+i*0.3);
    mButton(it[0],x,y,gw,gh,it[1],it[2],it[3],{iconTop:1,fs:Math.round(Math.min(15,gh*0.3)),enter:ek});
    var badge=typeof menuBadge==="function"?menuBadge(it[0]):0;
    if(badge&&ek>0.99)drawBadgeDot(x+gw-4,y+3,badge);
  }
  drawChestBar();
};
/* the Nv pill on other screens opens the profile */
(function(){var _tb=drawTopBar;drawTopBar=function(){_tb.apply(this,arguments);if(game.state!=="title"){var s=layout.safe,cw0=96,cx0=SW-s.r-12-cw0-(typeof PROF.gems==="number"?92:0),lx=cx0-82;mHit("prof_chip",lx,s.t+10,74,28);}};})();
/* ---------- profile ---------- */
MENU_ST.profile=1;
function m23Totals(){
  var P=PROF.pst||{},T={games:0,wins:0,kills:0,bosses:0,time:0,coins:0,xp:0,best:0},k;
  ["w1","w2","w3","w4"].forEach(function(w){var r=P[w];if(!r)return;T.games+=r.games|0;T.wins+=r.wins|0;T.kills+=r.kills|0;T.bosses+=r.bosses|0;T.time+=+r.time||0;T.coins+=r.coins|0;T.xp+=r.xp|0;T.best=Math.max(T.best,r.bestRound|0);});
  var L=P.legacy||{};T.kills+=L.kills|0;T.bosses+=L.bosses|0;T.time+=+L.time||0;
  T.best=Math.max(T.best,PROF.stats&&PROF.stats.bestRound|0);
  return T;
}
function m23HeroTot(id){var P=PROF.pst||{},R={games:0,wins:0,kills:0,bestRound:0,bosses:0,time:0,bestTime:0};["w1","w2","w3","w4"].forEach(function(w){var h=P[w]&&P[w].heroes&&P[w].heroes[id];if(!h)return;R.games+=h.games|0;R.wins+=h.wins|0;R.kills+=h.kills|0;R.bosses+=h.bosses|0;R.time+=+h.time||0;R.bestRound=Math.max(R.bestRound,h.bestRound|0);if(h.bestTime&&(!R.bestTime||h.bestTime<R.bestTime))R.bestTime=h.bestTime;});return R;}
function m23Clock(s){s=Math.round(s||0);if(!s)return "—";var m=Math.floor(s/60),ss=s%60;return m+":"+(ss<10?"0":"")+ss;}
function m23Cells(x,y,w,h,cells,cols){
  var gap=6,rows=Math.ceil(cells.length/cols),cw=(w-gap*(cols-1))/cols,ch=Math.min(48,(h-gap*(rows-1))/rows),i;
  for(i=0;i<cells.length;i++){var c=cells[i],cx=x+(i%cols)*(cw+gap),cy=y+Math.floor(i/cols)*(ch+gap);
    ctx.fillStyle="rgba(255,255,255,0.06)";roundRect(ctx,cx,cy,cw,ch,9);ctx.fill();ctx.strokeStyle="rgba(255,255,255,0.08)";ctx.lineWidth=1;roundRect(ctx,cx+0.5,cy+0.5,cw-1,ch-1,9);ctx.stroke();
    var fsI=Math.min(16,ch*0.4);mText(c[0],cx+fsI*0.95,cy+ch/2,fsI,"#fff","center","700",0);
    var lx=cx+fsI*1.9,lab=c[1];ctx.font="700 "+Math.round(Math.min(10,ch*0.24))+"px system-ui";while(lab.length>4&&ctx.measureText(lab).width>cw-(lx-cx)-4)lab=lab.slice(0,-2)+"…";
    mText(lab,lx,cy+ch*0.32,Math.round(Math.min(10,ch*0.24)),"#cfc6df","left","700",2);
    var v=String(c[2]),fv=Math.round(Math.min(cw>130?16:14,ch*0.36));ctx.font="900 "+fv+"px system-ui";while(fv>9&&ctx.measureText(v).width>cw-(lx-cx)-4){fv--;ctx.font="900 "+fv+"px system-ui";}
    mText(v,lx,cy+ch*0.68,fv,c[3]||"#ffe08a","left","900",3);}
  return rows*(ch+gap);
}
function m23HeroBars(x,y,w,wins,col){
  var n=HEROES.length,perRow=Math.max(1,Math.min(n,Math.floor((w+10)/112))),rows=Math.ceil(n/perRow),bw=(w-10*(perRow-1))/perRow,maxW=1;
  HEROES.forEach(function(h){maxW=Math.max(maxW,wins[h.id]||0);});
  HEROES.forEach(function(h,j){var r=Math.floor(j/perRow),c=j%perRow,bx=x+c*(bw+10),by=y+r*30,v=wins[h.id]||0;
    mText(h.name,bx,by,11,"#fff","left","800",2.5);mText(""+v,bx+bw,by,11,"#b9f6ca","right","800",2.5);
    mBar(bx,by+8,bw,9,v/maxW,col||(h.col==="#37474f"?"#90a4ae":h.col));});
  return rows*30;
}
function drawProfile(){
  menuBg(0.5);mBack();mTitle("Perfil");drawTopBar();
  var s=layout.safe,x=s.l+12,y=s.t+52,W=SW-s.l-s.r-24,H=SH-s.b-10-y,lw=Math.min(250,Math.max(196,W*0.3)),t=MENU.t||0,hero=selectedHero||"classic";
  /* left: identity */
  mPanel(x,y,lw,H,14,0.9);
  var R=Math.min(36,H*0.13),ax=x+lw/2,ay=y+R+16;
  m23Avatar(ax,ay,R,hero);
  var nm=m23Name(),fs=20;ctx.font="900 "+fs+"px system-ui";while(fs>12&&ctx.measureText(nm).width>lw-24){fs--;ctx.font="900 "+fs+"px system-ui";}
  var ny=ay+R+18;mText(nm,ax,ny,fs,"#fff","center","900",4);
  M23.nameRect={x:x+12,y:ny-14,w:lw-24,h:28};
  var ttl=PROF.eq&&PROF.eq.title&&PROF.titles&&PROF.titles[PROF.eq.title];if(ttl)mText(ttl,ax,ny+17,10.5,"#80d8ff","center","800",2.5);
  var by=ny+(ttl?30:20);mButton("prof_name",x+lw/2-62,by,124,26,"Cambiar nombre","✏️","purple",{fs:11,r:13});
  var ly=by+38;mText("Nivel "+account.level,x+14,ly,13,"#ffe08a","left","900",3);mText(fmtN(account.xp)+" / "+fmtN(account.xpToNext)+" XP",x+lw-14,ly,10,"#e1d4ff","right","800",2.5);
  mBar(x+14,ly+9,lw-28,10,account.xp/Math.max(1,account.xpToNext),"#7c4dff");
  var T=m23Totals(),sy=ly+30,mini=[["🏆",fmtN(T.wins),"Victorias"],["💀",fmtN(T.kills),"Bajas"],["⏱️",fmtTime(T.time),"Jugado"]],mw=(lw-28-12)/3,i;
  if(sy+40<y+H)for(i=0;i<3;i++){var mx=x+14+i*(mw+6);ctx.fillStyle="rgba(255,255,255,0.06)";roundRect(ctx,mx,sy,mw,Math.min(44,y+H-sy-8),9);ctx.fill();mText(mini[i][0]+" "+mini[i][1],mx+mw/2,sy+14,11,"#fff","center","900",2.5);mText(mini[i][2],mx+mw/2,sy+30,9,"#cfc6df","center","700",2);}
  /* right: tabs + stats */
  var rx=x+lw+10,rw=W-lw-10;mPanel(rx,y,rw,H,14,0.9);
  var tabs=["GENERAL","MUNDO 1","MUNDO 2","MUNDO 3","HÉROES"],tg=5,tw=(rw-16-tg*(tabs.length-1))/tabs.length,th=24;
  for(i=0;i<tabs.length;i++){var tx=rx+8+i*(tw+tg),on=M23.tab===i;
    if(typeof v232Role==="function"){mButton("pf_tab"+i,tx,y+6,tw,th+4,tabs[i],null,on?"blue":"dark",{fs:Math.min(11,tw/6.2),role:"tab"});continue;}
    ctx.fillStyle=on?"#ff8f00":"rgba(255,255,255,0.08)";roundRect(ctx,tx,y+8,tw,th,12);ctx.fill();if(on){ctx.strokeStyle="#ffe082";ctx.lineWidth=1.5;roundRect(ctx,tx,y+8,tw,th,12);ctx.stroke();}
    var lab=tabs[i],tf=Math.min(11,tw/6.2);mText(lab,tx+tw/2,y+8+th/2,tf,on?"#fff":"#cfc6df","center","900",on?2.5:0);mHit("pf_tab"+i,tx,y+6,tw,th+4);}
  var cy=y+8+th+10,ch=y+H-cy-8,cx=rx+10,cw=rw-20,cols=cw>520?4:3,P=PROF.pst||{};
  if(M23.tab===0){
    var achN=typeof ACHS!=="undefined"?ACHS.filter(function(a){return PROF.ach&&PROF.ach[a.id];}).length:0,achT=typeof ACHS!=="undefined"?ACHS.length:0,skins=0,k;for(k in (PROF.own||{}))if(k.indexOf("skin:")===0&&PROF.own[k])skins++;
    var wd=(PROF.worlds&&PROF.worlds.w1done?1:0)+(PROF.worlds&&PROF.worlds.w2done?1:0)+(PROF.worlds&&PROF.worlds.w3&&PROF.worlds.w3.wins?1:0);
    m23Cells(cx,cy,cw,ch,[["🎮","Partidas",fmtN(T.games)],["🏆","Victorias",fmtN(T.wins)],["📈","% victorias",T.games?Math.round(T.wins/T.games*100)+"%":"—"],["💀","Bajas",fmtN(T.kills)],
      ["🏁","Mejor ronda",T.best+" / 10"],["⏱️","Tiempo jugado",fmtTime(T.time)],["👹","Jefes derrotados",fmtN(T.bosses)],["🌍","Mundos completados",wd+" / 3"],
      ["🎁","Cofres abiertos",fmtN(P.chests|0)],["💎","Gemas ganadas",fmtN(P.gems|0)],["🪙","Monedas ganadas",fmtN(P.coins|0)],["⭐","Nivel de cuenta",""+account.level],
      ["🏅","Logros",achN+" / "+achT],["👕","Aspectos",""+skins],["🫰","Vorgath",PROF.stats&&PROF.stats.hell?PROF.stats.hell+" ×":"—"],["🐶","Yoshi rescatado",PROF.worlds&&PROF.worlds.w3&&PROF.worlds.w3.yoshi?PROF.worlds.w3.yoshi+" ×":"—"]],cols);
  }else if(M23.tab>=1&&M23.tab<=3){
    var wi=M23.tab,r=P["w"+wi]||{},L=wi===1?(P.legacy||{}):{},extra=[];
    if(wi===1)extra=[["🫰","Vorgath derrotado",PROF.stats&&PROF.stats.hell?PROF.stats.hell+" ×":"—"]];
    if(wi===2)extra=[["❄️","Ymir derrotado",PROF.worlds&&PROF.worlds.w2&&PROF.worlds.w2.ymir?PROF.worlds.w2.ymir+" ×":"—"]];
    if(wi===3){var B=(PROF.worlds&&PROF.worlds.w3&&PROF.worlds.w3.bosses)||{};extra=[["🐺","Cancerbero",(B.cerbero|0)+" ×"],["⛓️","La Carcelera",(B.carcelera|0)+" ×"],["🌋","El Behemot",(B.behemot|0)+" ×"],["🐶","Yoshi rescatado",(B.yoshi|0)+" ×"]];}
    var cells=[["🎮","Partidas",fmtN(r.games|0)],["🏆","Victorias",fmtN(r.wins|0)],["🏁","Mejor ronda",(r.bestRound|0)+" / 10"],["⚡","Mejor tiempo",m23Clock(r.bestTime)],
      ["💀","Bajas",fmtN((r.kills|0)+(L.kills|0))],["👹","Jefes",fmtN((r.bosses|0)+(L.bosses|0))],["⏱️","Tiempo jugado",fmtTime((+r.time||0)+(+L.time||0))],["🪙","Monedas",fmtN(r.coins|0)]].concat(extra);
    var locked=(wi===2&&!(typeof w2Unlocked==="function"&&w2Unlocked()))||(wi===3&&!(typeof w3Unlocked==="function"&&w3Unlocked()));
    var used=m23Cells(cx,cy,cw,Math.min(ch*0.62,ch-50),cells,cols);
    var hy=cy+used+6;if(hy+40<y+H){mText("Victorias por héroe",cx,hy+4,11,"#ffe08a","left","900",3);var wins={};HEROES.forEach(function(h){var hh=r.heroes&&r.heroes[h.id];wins[h.id]=hh?hh.wins|0:0;});m23HeroBars(cx,hy+22,cw,wins);}
    if(locked){ctx.fillStyle="rgba(10,6,16,0.6)";roundRect(ctx,rx+4,cy-4,rw-8,ch+8,12);ctx.fill();mText("🔒 "+(wi===2?"Completa el Mundo 1":"Completa el Mundo 2"),rx+rw/2,cy+ch/2,15,"#fff","center","900",4);}
  }else{
    /* per-hero table */
    var colsH=[["Héroe",0],["🎮",1],["🏆",1],["💀",1],["🏁",1],["👹",1],["⏱️",1]],nameW=Math.min(110,cw*0.24),rest=(cw-nameW)/(colsH.length-1),rh=Math.min(30,(ch-26)/HEROES.length);
    var hdr=["Héroe","Partidas","Victorias","Bajas","Mejor ronda","Jefes","Tiempo"];
    for(i=0;i<hdr.length;i++){var hx2=i===0?cx+4:cx+nameW+rest*(i-1)+rest/2;mText(rest<70&&i>0?colsH[i][0]:hdr[i],hx2,cy+8,rest<70&&i>0?12:10,"#ffe08a",i===0?"left":"center","900",2.5);}
    HEROES.forEach(function(h,j){var ry=cy+22+j*rh,R2=m23HeroTot(h.id);
      ctx.fillStyle=j%2?"rgba(255,255,255,0.04)":"rgba(255,255,255,0.08)";roundRect(ctx,cx,ry,cw,rh-3,7);ctx.fill();
      ctx.fillStyle=h.col||"#888";ctx.fillRect(cx+2,ry+4,3,rh-11);
      mText(h.name,cx+10,ry+(rh-3)/2,12,"#fff","left","900",2.5);
      var v=[fmtN(R2.games),fmtN(R2.wins),fmtN(R2.kills),(R2.bestRound||0)+"/10",fmtN(R2.bosses),R2.time?fmtTime(R2.time):"—"],q;
      for(q=0;q<v.length;q++)mText(v[q],cx+nameW+rest*q+rest/2,ry+(rh-3)/2,rest<60?10:12,q===1?"#b9f6ca":"#fff","center","800",2.5);});
  }
  if(game.state!=="profile")m23CloseName();
}
function m23EditName(){
  if(M23.inp){try{M23.inp.focus();}catch(e){}return;}
  var r=M23.nameRect;if(!r)return;var u=M23.u||m23U(),cv=typeof canvas!=="undefined"&&canvas?canvas.getBoundingClientRect():{left:0,top:0};
  var inp=document.createElement("input");inp.type="text";inp.maxLength=20;inp.value=PROF.name||"";inp.placeholder="Tu nombre";inp.autocomplete="off";inp.spellcheck=false;inp.setAttribute("enterkeyhint","done");inp.id="bzNameInput";
  var st=inp.style;st.position="fixed";st.left=(cv.left+r.x*u)+"px";st.top=(cv.top+r.y*u)+"px";st.width=(r.w*u)+"px";st.height=(r.h*u)+"px";st.zIndex=60;st.font="900 "+Math.round(16*u)+"px system-ui";st.textAlign="center";
  st.borderRadius=(14*u)+"px";st.border="2px solid #ffd54f";st.background="#1b1226";st.color="#fff";st.outline="none";st.boxSizing="border-box";st.padding="0 8px";
  var done=0;function commit(){if(done)return;done=1;var v=m23SanName(inp.value);var old=PROF.name||"";PROF.name=v;profSave();m23CloseName();if(v!==old)menuToast(v?"✏️ ¡Hola, "+v+"!":"✏️ Nombre borrado","#ffe08a");}
  inp.addEventListener("keydown",function(e){e.stopPropagation();if(e.key==="Enter"){commit();}else if(e.key==="Escape"){done=1;m23CloseName();}});
  inp.addEventListener("blur",commit);inp.addEventListener("pointerdown",function(e){e.stopPropagation();});
  document.body.appendChild(inp);M23.inp=inp;setTimeout(function(){try{inp.focus();inp.select();}catch(e){}},0);try{inp.focus();}catch(e){}
}
function m23CloseName(){var i=M23.inp;if(!i)return;M23.inp=null;try{i.remove();}catch(e){}}
/* ---------- RÉCORDS (all heroes fit, any aspect ratio) ---------- */
drawStats=function(){
  menuBg(0.45);mBack();mTitle("Récords");drawTopBar();
  var s=layout.safe,x=s.l+12,w=SW-s.l-s.r-24,y=s.t+52,h=SH-s.b-10-y,T=m23Totals(),st=PROF.stats||{};
  var wd=(PROF.worlds&&PROF.worlds.w1done?1:0)+(PROF.worlds&&PROF.worlds.w2done?1:0)+(PROF.worlds&&PROF.worlds.w3&&PROF.worlds.w3.wins?1:0);
  var cards=[["🏁","Mejor ronda",T.best+" / 10"],["💀","Zombis eliminados",fmtN(T.kills)],["🏆","Victorias",fmtN(T.wins)],["🎮","Partidas",fmtN(T.games)],
    ["⏱️","Tiempo jugado",fmtTime(T.time)],["👹","Jefes derrotados",fmtN(T.bosses)],["🌍","Mundos completados",wd+" / 3"],["⭐","Nivel de cuenta",""+account.level]];
  var cols=4,gap=8,cw=(w-gap*(cols-1))/cols,ch=Math.min(64,(h*0.56-gap)/2),i;
  for(i=0;i<cards.length;i++){
    var cx=x+(i%cols)*(cw+gap),cy=y+Math.floor(i/cols)*(ch+gap),ent=enterK(i*0.2);
    ctx.save();ctx.globalAlpha=ent;mPanel(cx,cy+(1-ent)*20,cw,ch,12,0.9);
    mText(cards[i][0],cx+20,cy+ch/2,18,"#fff","center","700",0);
    var lab=cards[i][1];ctx.font="700 10px system-ui";while(lab.length>4&&ctx.measureText(lab).width>cw-44)lab=lab.slice(0,-2)+"…";
    mText(lab,cx+38,cy+ch*0.34,10,"#cfc6df","left","700",2.5);
    var v=cards[i][2],fv=cw>150?18:15;ctx.font="900 "+fv+"px system-ui";while(fv>10&&ctx.measureText(v).width>cw-44){fv--;ctx.font="900 "+fv+"px system-ui";}
    mText(v,cx+38,cy+ch*0.66,fv,"#ffe08a","left","900",3.5);
    ctx.restore();
  }
  ctx.globalAlpha=1;
  var py=y+2*(ch+gap)+2,ph=SH-s.b-10-py;mPanel(x,py,w,ph,12,0.88);
  mText("Victorias por héroe (todos los mundos)",x+12,py+14,12,"#ffe08a","left","900",3);
  mButton("st_prof",x+w-128,py+5,120,22,"Ver perfil","👤","blue",{fs:11,r:11});
  var wins={};HEROES.forEach(function(hh){wins[hh.id]=m23HeroTot(hh.id).wins;});
  m23HeroBars(x+12,py+40,w-24,wins);
};
/* ---------- actions ---------- */
(function(){
  var _ma=menuAction;
  menuAction=function(h){
    var id=h.id,st=game.state;function ok(){try{sfx("click");}catch(e){}}
    if(id==="prof_chip"||(st==="title"&&id==="profile")||(st==="stats"&&id==="st_prof")){ok();try{sfx("card");}catch(e){}M23.from=st;menuGo("profile");return;}
    if(st==="profile"){
      if(id==="back"){ok();m23CloseName();var f=M23.from;M23.from=null;menuGo(f&&f!=="profile"&&MENU_ST[f]&&f!=="settings"?f:"title");return;}
      if(/^pf_tab\d$/.test(id)){ok();M23.tab=+id.slice(6);MENU.enterT=MENU.t;return;}
      if(id==="prof_name"){ok();m23EditName();return;}
    }
    return _ma(h);
  };
  var _mg=menuGo;menuGo=function(st){if(st!=="profile")m23CloseName();return _mg.apply(this,arguments);};
  var _dms=drawMenuScreen;
  drawMenuScreen=function(){
    if(game&&game.state==="profile"){MENU.hits=[];var now=performance.now();MENU.dt=Math.min(0.05,(now-(MENU._last||now))/1000);MENU._last=now;MENU.t+=MENU.dt;
      return m23Virt(function(){drawProfile();drawToasts();},1);}
    if(M23.inp)m23CloseName();
    return _dms.apply(this,arguments);
  };
})();
/* ---------- counters the profile shows ---------- */
(function(){
  var _co=chestOpenStart;chestOpenStart=function(){try{if(PROF.pst)PROF.pst.chests=(PROF.pst.chests|0)+1;}catch(e){}return _co.apply(this,arguments);};
  var _ga=gemsAdd;gemsAdd=function(n){var r=_ga.apply(this,arguments);try{if(PROF.pst&&r>0)PROF.pst.gems=(PROF.pst.gems|0)+r;}catch(e){}return r;};
  var _pa=w3PstAdd;w3PstAdd=function(rec){_pa.apply(this,arguments);try{if(rec.win&&rec.time>0){var H=PROF.pst["w"+rec.w].heroes[rec.hero];if(H&&(!H.bestTime||rec.time<H.bestTime))H.bestTime=Math.round(rec.time);}}catch(e){}};
})();
window.__m23={san:m23SanName,tot:m23Totals,u:m23U,mus:function(){var M=M23.mus,b=audio.beds&&audio.beds.menu;return{buf:!!M.buf,dur:M.buf&&M.buf.duration,src:!!M.src,fake:!!(b&&b.fake),wanted:b&&b.wanted,gain:b&&b.gain&&b.gain.gain.value,ls:M.src&&M.src.loopStart,le:M.src&&M.src.loopEnd,fail:M.fail};}};
