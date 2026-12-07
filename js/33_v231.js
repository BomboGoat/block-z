/* v23.1 — walkability + world select.
   1) The hero's TERRAIN footprint is his feet: at most PLAYER_R*1.08 against lava / water / cliffs, whatever his body size
      (giant skin, Gompa's Superataque growth). His body still collides with props and enemies at full size.
      Bridges and the gaps between structures were traced for this footprint (tests/walk_test.js sweeps them). */
var V231_FEET=CFG.PLAYER_R; /* bigger skins (giant, grown Gompa) walk on the hero's own footprint */
(function(){
  var _tr=terrR;
  terrR=function(ent,rad){var r=_tr.apply(this,arguments);if(typeof game!=="undefined"&&game&&ent&&ent===game.player&&r>V231_FEET)return V231_FEET;return r;};
})();

/* ---------- WORLD SELECT (v23.1): big painted world cards ----------
   Each card's static part (painted map art, themed wash, vignette, borders, locked greyscale) is baked once per
   size/state into an offscreen canvas; per frame we only draw that bitmap plus a few themed motes (leaves, snow,
   embers), a light sweep, the texts and the badges. Tablet scaling comes from the v23 menu wrapper (m23Virt). */
var WS231={bake:{},t0:0};
var WS231_W=[
  {id:"l1",n:1,name:"Mundo 1",sub:"La Isla",tag:"Bosque y ruinas",c1:"#7cf29a",c2:"#1f8f4a",btn:["#66e07a","#2fb24a","#14602a"],mote:"leaf"},
  {id:"l2",n:2,name:"Mundo 2",sub:"El Lugar del Hielo",tag:"Nieve y cabañas",c1:"#9fe3ff",c2:"#1f74c4",btn:["#6fc8ff","#2c8ae0","#164f86"],mote:"snow",lock:"Completa el Mundo 1"},
  {id:"l3",n:3,name:"Mundo 3",sub:"El Infierno",tag:"Lava y demonios",c1:"#ffab70",c2:"#c4231a",btn:["#ff7a50","#d6331f","#7a150c"],mote:"ember",lock:"Completa el Mundo 2"},
  {id:"l4",n:4,name:"Mundo 4",sub:"Próximamente",tag:"Un nuevo destino…",c1:"#cdb6ff",c2:"#5b3ab8",btn:null,mote:"star",soon:1}];
/* card art: small portrait crops of each painted map (assets/ui/ws1-3.webp, precached), so locked worlds show their painting too */
var WS231_IMG=[null,null,null];
function ws231Img(i){
  if(i<3){var im=WS231_IMG[i];if(!im){im=WS231_IMG[i]=new Image();im.src="assets/ui/ws"+(i+1)+".webp?v=24.5.1";}if(im.complete&&im.naturalWidth)return im;}
  return ws231ImgMap(i);}
function ws231ImgMap(i){
  if(i===0)return (typeof WORLD!=="undefined"&&WORLD.w1Img)||(typeof W3!=="undefined"&&W3.w1Img)||(typeof ART!=="undefined"&&ART.arena)||(typeof GFX!=="undefined"&&GFX.arena)||null;
  if(i===1)return typeof WORLD!=="undefined"?WORLD.img:null;
  if(i===2)return typeof W3!=="undefined"?W3.img:null;return null;}
function ws231State(i){
  var w=PROF.worlds||{};
  if(i===0)return {ok:1,won:(w.w1done||(PROF.stats.wins|0)>0)?1:0,wins:PROF.stats.wins|0,best:PROF.stats.bestRound|0,isNew:0};
  if(i===1){var a=typeof w2Unlocked==="function"&&w2Unlocked(),s=w.w2||{};return {ok:a?1:0,won:(w.w2done||(s.wins|0)>0)?1:0,wins:s.wins|0,best:s.best|0,isNew:!!w._w1doneNew};}
  if(i===2){var b=typeof w3Unlocked==="function"&&w3Unlocked(),s3=w.w3||{};return {ok:b?1:0,won:(s3.wins|0)>0?1:0,wins:s3.wins|0,best:s3.best|0,isNew:!!w._w2doneNew};}
  return {ok:0,won:0,wins:0,best:0,soon:1};}
function ws231Bake(i,cw,ch,ok){
  var D=WS231_W[i],img=ws231Img(i),k=Math.max(1,Math.min(3,(dpr||1)*(M23&&M23.u||1)));
  var key=i+"|"+Math.round(cw)+"x"+Math.round(ch)+"|"+ok+"|"+k+"|"+(img&&img.width?img.width:0);
  var B=WS231.bake[i];if(B&&B.key===key)return B.c;
  var c=document.createElement("canvas");c.width=Math.ceil(cw*k);c.height=Math.ceil(ch*k);var g=c.getContext("2d");g.scale(k,k);g.imageSmoothingQuality="high";
  var R=18;roundRect(g,0,0,cw,ch,R);g.save();g.clip();
  if(img&&img.width){
    /* cover-fit a slightly zoomed centre crop of the painted map */
    var thumb=img.width<img.height,zz=thumb?1:0.78,ar=img.width/img.height,cr=cw/ch,sw,sh;if(ar>cr){sh=img.height*zz;sw=sh*cr;}else{sw=img.width*zz;sh=sw/cr;}
    var fx=0.5,fy=thumb?0.5:i===2?0.47:0.5;
    g.drawImage(img,img.width*fx-sw/2,img.height*fy-sh/2,sw,sh,0,0,cw,ch);
  }else{
    var bg=g.createRadialGradient(cw*0.5,ch*0.35,4,cw*0.5,ch*0.4,ch*0.8);
    if(D.soon){bg.addColorStop(0,"#3b2a6e");bg.addColorStop(0.55,"#1a1236");bg.addColorStop(1,"#07050f");}
    else{bg.addColorStop(0,D.c2);bg.addColorStop(1,"#0a0710");}
    g.fillStyle=bg;g.fillRect(0,0,cw,ch);
    if(D.soon){/* starfield + a mystery planet */
      var sd=7;for(var s=0;s<60;s++){sd=(sd*9301+49297)%233280;var sx=sd/233280*cw;sd=(sd*9301+49297)%233280;var sy=sd/233280*ch*0.8;sd=(sd*9301+49297)%233280;
        g.fillStyle="rgba(255,255,255,"+(0.25+0.6*sd/233280)+")";g.fillRect(sx,sy,1.2,1.2);}
      var px=cw*0.5,py=ch*0.36,pr=Math.min(cw,ch)*0.24,pg=g.createRadialGradient(px-pr*0.35,py-pr*0.35,pr*0.1,px,py,pr);
      pg.addColorStop(0,"#8f72e8");pg.addColorStop(0.6,"#3e2a8a");pg.addColorStop(1,"#120a2a");g.fillStyle=pg;g.beginPath();g.arc(px,py,pr,0,Math.PI*2);g.fill();
      g.strokeStyle="rgba(205,182,255,0.55)";g.lineWidth=2;g.beginPath();g.ellipse(px,py,pr*1.55,pr*0.38,-0.25,0,Math.PI*2);g.stroke();
    }
  }
  /* themed wash at the top, dark fade at the bottom for the texts */
  var tw=g.createLinearGradient(0,0,0,ch*0.45);tw.addColorStop(0,D.c2+"66");tw.addColorStop(1,D.c2+"00");g.fillStyle=tw;g.fillRect(0,0,cw,ch*0.45);
  var bf=g.createLinearGradient(0,ch*0.42,0,ch);bf.addColorStop(0,"rgba(8,5,14,0)");bf.addColorStop(0.45,"rgba(8,5,14,0.72)");bf.addColorStop(1,"rgba(8,5,14,0.96)");g.fillStyle=bf;g.fillRect(0,ch*0.42,cw,ch*0.58);
  var vg=g.createRadialGradient(cw/2,ch*0.42,Math.min(cw,ch)*0.3,cw/2,ch*0.5,Math.max(cw,ch)*0.75);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,0.45)");g.fillStyle=vg;g.fillRect(0,0,cw,ch);
  g.restore();
  if(!ok&&!D.soon){/* locked: greyscale + darken (manual, works on every mobile canvas) */
    try{var id=g.getImageData(0,0,c.width,c.height),d=id.data;for(var p=0;p<d.length;p+=4){var l=(d[p]*0.3+d[p+1]*0.59+d[p+2]*0.11)*0.5;d[p]=l*0.95;d[p+1]=l*0.95;d[p+2]=l*1.1;}g.putImageData(id,0,0);}catch(e){}
  }
  /* frame: dark outer line, themed inner line, gold hairline */
  g.lineWidth=3;g.strokeStyle="rgba(6,3,10,0.9)";roundRect(g,1.5,1.5,cw-3,ch-3,R);g.stroke();
  g.lineWidth=2;g.strokeStyle=ok||D.soon?D.c1+"cc":"rgba(150,150,170,0.5)";roundRect(g,4,4,cw-8,ch-8,R-3);g.stroke();
  g.lineWidth=1;g.strokeStyle="rgba(255,226,160,0.35)";roundRect(g,6.5,6.5,cw-13,ch-13,R-5);g.stroke();
  WS231.bake[i]={key:key,c:c};return c;}
function ws231Motes(i,cw,ch,t){
  var D=WS231_W[i],n=7;ctx.save();
  for(var m=0;m<n;m++){var ph=(m*0.618+i*0.31)%1,sp=D.mote==="ember"?0.16:D.mote==="snow"?0.11:D.mote==="star"?0.05:0.09,u=(ph+t*sp)%1;
    var x=cw*(0.1+0.8*((m*0.37+i*0.13)%1))+Math.sin(t*1.3+m)*6,y;
    if(D.mote==="ember"){y=ch*(1-u)*0.9;ctx.fillStyle="rgba(255,"+(120+((m*40)%100))+",40,"+(0.85*(1-u))+")";ctx.beginPath();ctx.arc(x,y,1.6+(m%3)*0.6,0,Math.PI*2);ctx.fill();}
    else if(D.mote==="snow"){y=ch*u*0.9;ctx.fillStyle="rgba(255,255,255,"+(0.8*Math.sin(u*Math.PI))+")";ctx.beginPath();ctx.arc(x,y,1.4+(m%3)*0.7,0,Math.PI*2);ctx.fill();}
    else if(D.mote==="leaf"){y=ch*u*0.85;ctx.save();ctx.translate(x,y);ctx.rotate(t*2+m);ctx.fillStyle=(m%2?"rgba(140,230,90,":"rgba(255,210,90,")+(0.75*Math.sin(u*Math.PI))+")";ctx.beginPath();ctx.ellipse(0,0,3.2,1.6,0,0,Math.PI*2);ctx.fill();ctx.restore();}
    else{y=ch*(0.1+0.6*((m*0.53)%1));ctx.fillStyle="rgba(220,200,255,"+(0.3+0.5*Math.abs(Math.sin(t*1.5+m*1.7)))+")";ctx.fillRect(x-1,y-1,2,2);}
  }ctx.restore();}
function ws231Pips(cx,y,best,won,col,w){
  var n=10,gp=2,pw=Math.min(12,(w-gp*(n-1))/n),x=cx-(pw*n+gp*(n-1))/2;
  for(var q=0;q<n;q++){ctx.fillStyle=won||q<best?col:"rgba(255,255,255,0.16)";roundRect(ctx,x+q*(pw+gp),y,pw,5,2.5);ctx.fill();}}
function ws231Pill(cx,cy,w,h,cols,label,fs){
  var g=ctx.createLinearGradient(0,cy-h/2,0,cy+h/2);g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);
  ctx.fillStyle=cols[2];roundRect(ctx,cx-w/2,cy-h/2+2.5,w,h,h/2);ctx.fill();
  ctx.fillStyle=g;roundRect(ctx,cx-w/2,cy-h/2,w,h,h/2);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,0.28)";roundRect(ctx,cx-w/2+4,cy-h/2+2,w-8,h*0.38,h*0.2);ctx.fill();
  mText(label,cx,cy+0.5,fs,"#fff","center","900",3);}
function drawLevels(){
  menuBg(0.42);mBack();mTitle("Elige mundo");drawTopBar();
  var s=layout.safe,n=4,gap=SW<700?9:14,top=s.t+52,bot=SH-s.b-10;
  var cw=Math.min(232,(SW-s.l-s.r-24-gap*(n-1))/n),ch=Math.min(bot-top,cw*1.8),x0=(SW-(cw*n+gap*(n-1)))/2,y=top+Math.max(0,(bot-top-ch)/2);
  var t=MENU.t,fs=Math.max(0.78,Math.min(1.15,cw/190));
  /* warm the big map of an unlocked world while the player looks at the cards (same as before) */
  if(typeof w2LoadImg==="function"&&!ws231ImgMap(1)&&typeof w2Unlocked==="function"&&w2Unlocked())w2LoadImg();
  if(typeof w3LoadImg==="function"&&!ws231ImgMap(2)&&typeof w3Unlocked==="function"&&w3Unlocked())w3LoadImg();
  for(var i=0;i<n;i++)ws231Card(i,x0+i*(cw+gap),y,cw,ch,fs,t);
}
/* v23.5: one world card (used by the chapter layout in 39_v235.js too) */
function ws231Card(i,x,y,cw,ch,fs,t){
  {
    var D=WS231_W[i],S=ws231State(i),ent=enterK(i*0.55),e2=1-Math.pow(1-ent,3),k=mPressK(D.id)*(0.9+0.1*e2);
    var bob=S.ok?Math.sin(t*1.6+i*1.3)*1.5:0,yy=y+(1-e2)*46+bob;
    ctx.save();ctx.globalAlpha=ent;ctx.translate(x+cw/2,yy+ch/2);ctx.scale(k,k);ctx.translate(-cw/2,-ch/2);
    /* soft themed glow under unlocked cards (cheap: two offset fills, no shadowBlur) */
    ctx.fillStyle="rgba(0,0,0,0.35)";roundRect(ctx,-2,5,cw+4,ch+3,20);ctx.fill();
    if(S.ok){var pu=0.5+0.5*Math.sin(t*2.2+i);ctx.globalAlpha=ent*(0.25+0.25*pu);ctx.fillStyle=D.c1;roundRect(ctx,-4,-4,cw+8,ch+8,22);ctx.fill();ctx.globalAlpha=ent;}
    ctx.drawImage(ws231Bake(i,cw,ch,S.ok),0,0,cw,ch);
    ctx.save();roundRect(ctx,4,4,cw-8,ch-8,15);ctx.clip();
    if(S.ok||S.soon)ws231Motes(i,cw,ch,t);
    if(S.ok){/* light sweep every ~5 s */var sw=((t*0.2+i*0.23)%1)*2.4-0.7;if(sw>-0.4&&sw<1.4){var lg=ctx.createLinearGradient(cw*sw-40,0,cw*sw+40,ch*0.5);lg.addColorStop(0,"rgba(255,255,255,0)");lg.addColorStop(0.5,"rgba(255,255,255,0.13)");lg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=lg;ctx.fillRect(0,0,cw,ch);}}
    ctx.restore();
    /* world number badge */
    var bx=20,by=20,br=13*fs;ctx.fillStyle="rgba(8,5,14,0.8)";ctx.beginPath();ctx.arc(bx,by,br+2,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=S.ok||S.soon?D.c2:"#555a6a";ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=S.ok||S.soon?D.c1:"#9a9aaa";ctx.lineWidth=1.5;ctx.stroke();mText(String(D.n),bx,by+0.5,14*fs,"#fff","center","900",0);
    /* completed ribbon (top-right corner) */
    if(S.won){ctx.save();roundRect(ctx,0,0,cw,ch,18);ctx.clip();ctx.translate(cw,0);ctx.rotate(Math.PI/4);
      var rg=ctx.createLinearGradient(0,18,0,40);rg.addColorStop(0,"#ffe082");rg.addColorStop(1,"#f0a020");ctx.fillStyle=rg;ctx.fillRect(-110,38*fs,220,15*fs);
      mText("✔ COMPLETADO",0,45.5*fs,7.6*fs,"#5a3300","center","900",0);ctx.restore();}
    if(S.isNew){var nb=0.75+0.25*Math.sin(t*5);ctx.globalAlpha=ent*nb;ws231Pill(cw-36*fs,22,58*fs,19*fs,D.btn,"¡NUEVO!",9.5*fs);ctx.globalAlpha=ent;}
    var ty=ch*0.62;
    if(!S.ok&&!S.soon){/* lock emblem */
      var lx=cw/2,ly=ch*0.36,lr=24*fs;ctx.fillStyle="rgba(8,5,14,0.7)";ctx.beginPath();ctx.arc(lx,ly,lr+4,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle="rgba(255,214,140,0.55)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(lx,ly,lr,0,Math.PI*2);ctx.stroke();
      mText("🔒",lx,ly+1,24*fs,"#fff","center","700",0);}
    if(S.soon){var q=0.6+0.4*Math.sin(t*2.4);ctx.globalAlpha=ent*q;mText("?",cw/2,ch*0.36,38*fs,"#efe6ff","center","900",4);ctx.globalAlpha=ent;}
    mText(D.name,cw/2,ty,21*fs,S.ok?"#ffe08a":S.soon?"#d9c8ff":"#b4adc0","center","900",4);
    mText(D.sub,cw/2,ty+19*fs,13*fs,S.ok?"#fff":"#9d97aa","center","800",3);
    mText(D.tag,cw/2,ty+35*fs,10*fs,S.ok?D.c1:"#7f7a8c","center","700",3);
    var py=ch-26*fs;
    if(S.ok){
      ws231Pips(cw/2,ty+46*fs,S.best,S.won,D.c1,cw*0.72);
      ws231Pill(cw/2,py,Math.min(cw-28,96*fs),24*fs,D.btn,"JUGAR ▶",12*fs);
    }else{
      var lt=S.soon?"Próximamente":D.lock,lw=Math.min(cw-20,(S.soon?112:136)*fs);
      ctx.fillStyle="rgba(255,255,255,0.1)";roundRect(ctx,cw/2-lw/2,py-11*fs,lw,22*fs,11*fs);ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,0.18)";ctx.lineWidth=1;roundRect(ctx,cw/2-lw/2,py-11*fs,lw,22*fs,11*fs);ctx.stroke();
      mText(lt,cw/2,py+0.5,10.5*fs,S.soon?"#ffd54f":"#ffccbc","center","800",3);
    }
    ctx.restore();ctx.globalAlpha=1;
    mHit(D.id,x,y,cw,ch);
  }
}

/* ---------- MUSIC (v23.1): a theme per world and an epic theme per boss ----------
   New tracks (CC0, see CREDITS.txt) live in assets/mus2/ and are precached by the SW. Each file is a seamless loop
   with 0.5 s of pre/post-roll, played from a decoded buffer with sample-exact loopStart/loopEnd (no MP3 loop gap).
   They plug into the AudioManager as "beds", so startMusic() crossfades them like every other track (0.7 s).
   Memory: compressed files are fetched for the current world only; at most 2 tracks are kept decoded (current
   bed + the boss that is up next, decoded one round ahead so the boss theme starts with its intro). */
var V231M={tr:{
  w1bed:{f:"w1",len:85.33,w:1},w2bed:{f:"w2",len:49.54898,w:2},w3bed:{f:"w3",len:57.56923,w:3},
  b_sugar:{f:"sugar",len:46.67274,w:2,r:3},b_reina:{f:"reina",len:78.90422,w:2,r:6},b_mamut:{f:"mamut",len:74.17601,w:2,r:8},
  b_cerbero:{f:"cerbero",len:88.79893,w:3,r:3},b_carcelera:{f:"carcelera",len:70.01243,w:3,r:6},b_behemot:{f:"behemot",len:111.42447,w:3,r:8},b_yoshi:{f:"yoshi",len:63.07295,w:3,r:10}},
  pre:0.5,ab:{},buf:{},fetching:{},decoding:{},lastWave:-1,tk:0};
/* loop lengths (s) come from report_v231/tools/make_loops.py (bar-aligned loop points, see CREDITS.txt) */
function v231World(){return typeof WORLD!=="undefined"&&WORLD.cur===3?3:typeof WORLD!=="undefined"&&WORLD.cur===2?2:1;}
function v231Fetch(k){var T=V231M.tr[k];if(!T||V231M.ab[k]||V231M.buf[k]||V231M.fetching[k])return;V231M.fetching[k]=1;
  try{fetch("assets/mus2/"+T.f+".mp3?v=24.5.1").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).then(function(ab){V231M.fetching[k]=0;V231M.ab[k]=ab;if(audio.beds&&audio.beds[k]&&audio.beds[k].wanted)v231Decode(k);}).catch(function(){V231M.fetching[k]=0;});}catch(e){V231M.fetching[k]=0;}}
function v231Keep(){/* which decoded buffers may stay: the playing/wanted ones + the next boss */
  var keep={},b=audio.beds||{};for(var k in V231M.tr)if(b[k]&&(b[k].wanted||b[k].src2))keep[k]=1;var nb=v231NextBoss();if(nb)keep[nb]=1;return keep;}
function v231Decode(k){
  if(V231M.buf[k]||V231M.decoding[k]||!audio.ctx)return;if(!V231M.ab[k]){v231Fetch(k);return;}
  var keep=v231Keep();keep[k]=1;for(var o in V231M.buf)if(!keep[o]){delete V231M.buf[o];} /* release memory */
  V231M.decoding[k]=1;var ab=V231M.ab[k].slice(0); /* keep the compressed copy for later re-decodes */
  function ok(buf){V231M.decoding[k]=0;V231M.buf[k]=buf;var b=audio.beds&&audio.beds[k];if(b&&b.wanted&&!b.el.paused)v231Start(k,1);}
  function bad(){V231M.decoding[k]=0;}
  try{var pr=audio.ctx.decodeAudioData(ab,ok,bad);if(pr&&pr.catch)pr.catch(bad);}catch(e){bad();}}
function v231Stop(k){var b=audio.beds&&audio.beds[k];if(b&&b.src2){try{b.src2.stop();}catch(e){}try{b.src2.disconnect();}catch(e){}b.src2=null;}}
function v231Start(k,late){
  var b=audio.beds&&audio.beds[k],buf=V231M.buf[k],T=V231M.tr[k];if(!b||!buf||!audio.ctx)return;v231Stop(k);
  var s=audio.ctx.createBufferSource();s.buffer=buf;s.loop=true;var st=Math.min(V231M.pre,Math.max(0,buf.duration-T.len-0.01));
  s.loopStart=st;s.loopEnd=st+T.len;s.connect(b.gain);s.start(0,st);b.src2=s;
  if(late){/* the buffer arrived after the crossfade began: fade in from silence instead of popping in */
    var t=audio.ctx.currentTime,to=b.tgt==null?0.95:b.tgt;try{b.gain.gain.cancelScheduledValues(t);b.gain.gain.setValueAtTime(0.0001,t);b.gain.gain.linearRampToValueAtTime(to,t+0.6);}catch(e){}}}
function v231MakeBed(k){
  if(!audio.ctx||!audio.musG)return null;var g=audio.ctx.createGain();g.gain.value=0;g.connect(audio.musG);
  var bed={gain:g,wanted:0,src:{fake:1},fake:1,v231:1,key:k};
  bed.el={fake:1,paused:true,muted:false,volume:0,currentTime:0,loop:true,preload:"auto",
    play:function(){this.paused=false;if(bed.wanted&&!bed.src2){if(V231M.buf[k])v231Start(k,0);else v231Decode(k);}return Promise.resolve();},
    pause:function(){if(!this.paused){this.paused=true;v231Stop(k);}},setAttribute:function(){},load:function(){}};
  return bed;}
function v231EnsureBeds(){if(!audio.beds||!audio.ctx)return;for(var k in V231M.tr)if(!audio.beds[k]){var b=v231MakeBed(k);if(b)audio.beds[k]=b;}}
/* next boss of this run (decoded one round ahead) */
function v231NextBoss(){
  if(typeof game==="undefined"||!game||!game.player)return null;var w=v231World(),rd=(game.wave|0)+1,best=null,br=99;
  for(var k in V231M.tr){var T=V231M.tr[k];if(T.w===w&&T.r&&T.r>=rd&&T.r<br){br=T.r;best=k;}}
  return best&&br-rd<=1?best:null;}
(function(){
  var _mbk=musicBedKey;musicBedKey=function(mode){if(mode&&V231M.tr[mode])return mode;return _mbk.apply(this,arguments);};
  var _emb=ensureMusicBeds;ensureMusicBeds=function(){var r=_emb.apply(this,arguments);v231EnsureBeds();return r;};
  var _fb=fadeBed;fadeBed=function(b,to,dur){if(b)b.tgt=to;return _fb.apply(this,arguments);};
  /* unlockBeds() may have "played" a bed before it became wanted (so startBed skips play()): start it here */
  var _sb=startBed;startBed=function(k){var r=_sb.apply(this,arguments);var b=audio.beds&&audio.beds[k];
    if(b&&b.v231&&b.wanted&&!b.src2){b.el.paused=false;if(V231M.buf[k])v231Start(k,0);else v231Decode(k);}return r;};
  /* route the generic modes to the world/boss themes */
  var _sm=startMusic;startMusic=function(mode){
    var w=v231World();
    if(mode==="play")mode=w===3?"w3bed":w===2?"w2bed":"w1bed";
    else if(mode==="final"&&w===3)mode="b_yoshi";
    if(V231M.tr[mode]){try{if(audio.ctx){ensureMusicBeds();v231EnsureBeds();}v231Fetch(mode);}catch(e){}}
    return _sm.call(this,mode);};
  /* per-boss themes (W1 bosses keep their own tracks: Colossus, Ícaro 1/2, Gorgon, Vorgath; Ymir keeps "final") */
  try{CAB_BOSS.sugar.mus="b_sugar";CAB_BOSS.reina.mus="b_reina";CAB_BOSS.mamut.mus="b_mamut";}catch(e){}
  try{W3_BOSS.cerbero.mus="b_cerbero";W3_BOSS.carcelera.mus="b_carcelera";W3_BOSS.behemot.mus="b_behemot";W3_BOSS.yoshi.mus="b_yoshi";}catch(e){}
  /* during a run: fetch this world's tracks (compressed, ~0.6 MB each) and decode the next boss one round early */
  var _mt=menuGameTick;menuGameTick=function(dt){_mt.apply(this,arguments);
    try{if(!game||!game.player||!audio.ctx)return;V231M.tk+=dt||0;if(V231M.tk<1)return;V231M.tk=0;
      var w=v231World();for(var k in V231M.tr)if(V231M.tr[k].w===w)v231Fetch(k);
      var nb=v231NextBoss();if(nb&&!V231M.buf[nb])v231Decode(nb);
      var keep=v231Keep();for(var o in V231M.buf)if(!keep[o]&&!V231M.decoding[o])delete V231M.buf[o]; /* free tracks that faded out */
    }catch(e){}};
})();
window.__v231m={state:function(){var b=audio.beds||{},o={};for(var k in V231M.tr)o[k]={ab:!!V231M.ab[k],buf:!!V231M.buf[k],wanted:b[k]?b[k].wanted:0,playing:!!(b[k]&&b[k].src2),g:b[k]&&b[k].gain?+b[k].gain.gain.value.toFixed(3):0};return {mode:audio.musicMode,world:v231World(),next:v231NextBoss(),tr:o};}};
