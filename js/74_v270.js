/* v27.0 — glue for the Block Z 27.0 release (t219u–t221u):
   1) Troe's v26 progression: 2 gadgets, 2 star powers, 1 hypercharge (+ glyphs, ally/rescue, hero card, sprites)
   2) seamless world chaining: the level-done screen of Worlds 1-5 gets «Siguiente mundo ▶», which goes straight
      into the next world with the same hero (the old "to be continued / coming soon" end cards are gone for good)
   3) controls: one pointer manager that owns the exact pointerIds of the joystick and the Super stick.
      Root causes of the "stuck" joystick / Super / gadget (see report_v270/NOTES.md):
        a) pointerup was routed to the menu when the state changed mid-press, so input.joy / input.super stayed 1;
        b) pointercancel was treated as pointerup and FIRED the Super;
        c) a second finger overwrote joyId / superId, orphaning the first finger;
        d) no blur / visibilitychange / pagehide / lostpointercapture handling;
        e) the gadget + hyper buttons sat inside the 54 px Super-stick ring, so a drag over them grabbed the wrong control.
      Fix: active-pointer set (window capture), id-exact release, cancel never fires, ids are never stolen while
      their finger is down, resets on blur/hidden/pagehide/lost capture and a per-frame watchdog that clears any
      control whose finger is gone or whose state left gameplay (round end, pause, dialog, cutscene).
   4) sleeker joystick / Super / gadget / hyper buttons drawn from cached sprites (no per-frame gradients or text). */
var V270={act:{},n:0,st:{resets:0,cancels:0,stolen:0,watch:0,next:0},c:{}};

/* ===================== 1) TROE · v26 progression ===================== */
(function(){
  if(typeof V26_AB==="undefined")return;
  V26_AB.troe={g:[{id:"troe_roll",n:"Rodada táctica",d:"Rueda hacia delante, es invulnerable 0,5 s y sus 6 próximos disparos hacen +50 % de daño.",ic:"troll"},
                  {id:"troe_mini",n:"Torreta de bolsillo",d:"Lanza una minitorreta que dispara 7 s (mitad de vida, 60 % de daño).",ic:"tmini"}],
               s:[{id:"troe_trigger",n:"Gatillo fácil",d:"Sus pistolas disparan un 12 % más rápido.",ic:"trigger"},
                  {id:"troe_armor",n:"Torreta blindada",d:"La torreta tiene +40 % de vida y sus balas ralentizan a los zombis.",ic:"tarmor"}],
               h:{id:"troe_hc",n:"Torreta Supernova",d:"La torreta dispara balas explosivas de cian un 50 % más rápido.",ic:"tnova"}};
  var A=V26_AB.troe;A.g.forEach(function(a,i){a.k="g";a.hero="troe";a.i=i;V26_BYID[a.id]=a;});A.s.forEach(function(a,i){a.k="s";a.hero="troe";a.i=i;V26_BYID[a.id]=a;});A.h.k="h";A.h.hero="troe";A.h.i=0;V26_BYID[A.h.id]=A.h;
})();
function v270Glyph(g,key,R){
  var W="#ffffff",D="rgba(20,10,30,0.9)";
  function paint(f){g.fillStyle=f||W;g.fill();g.lineWidth=R*0.085;g.strokeStyle=D;g.lineJoin="round";g.stroke();}
  function gun(x,y,s,f,flip){g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.beginPath();g.moveTo(-0.5*s,-0.22*s);g.lineTo(0.55*s,-0.22*s);g.lineTo(0.55*s,0.02*s);g.lineTo(-0.1*s,0.02*s);g.lineTo(-0.18*s,0.5*s);g.lineTo(-0.48*s,0.5*s);g.lineTo(-0.36*s,0.02*s);g.lineTo(-0.5*s,0.02*s);g.closePath();paint(f);g.restore();}
  function turret(x,y,s,f){g.beginPath();g.moveTo(x-0.5*s,y+0.5*s);g.lineTo(x-0.3*s,y+0.05*s);g.lineTo(x+0.3*s,y+0.05*s);g.lineTo(x+0.5*s,y+0.5*s);g.closePath();paint("#90a4ae");
    g.beginPath();g.arc(x,y-0.05*s,0.32*s,0,7);paint(f);g.beginPath();if(g.roundRect)g.roundRect(x,y-0.17*s,0.75*s,0.12*s,0.04*s);else g.rect(x,y-0.17*s,0.75*s,0.12*s);paint(f);
    g.beginPath();if(g.roundRect)g.roundRect(x,y+0.0*s,0.75*s,0.12*s,0.04*s);else g.rect(x,y,0.75*s,0.12*s);paint(f);}
  if(key==="troll"){g.beginPath();g.arc(-R*0.1,R*0.05,R*0.42,0,7);paint("#4dd0e1");g.beginPath();g.arc(-R*0.1,R*0.05,R*0.2,0,7);paint("#006064");
    for(var i=0;i<3;i++){g.beginPath();g.moveTo(R*0.4,-R*0.3+i*R*0.3);g.lineTo(R*0.85,-R*0.3+i*R*0.3);g.lineWidth=R*0.12;g.strokeStyle="#fff";g.lineCap="round";g.stroke();}return true;}
  if(key==="tmini"){turret(-R*0.15,R*0.05,R*1.05,"#4dd0e1");return true;}
  if(key==="trigger"){gun(-R*0.05,-R*0.18,R*1.05,"#ffd54f");gun(R*0.05,R*0.22,R*1.05,"#ffca28",1);return true;}
  if(key==="tarmor"){g.beginPath();g.moveTo(0,-R*0.8);g.lineTo(R*0.7,-R*0.5);g.lineTo(R*0.6,R*0.3);g.lineTo(0,R*0.85);g.lineTo(-R*0.6,R*0.3);g.lineTo(-R*0.7,-R*0.5);g.closePath();paint("#80cbc4");turret(-R*0.15,R*0.05,R*0.8,"#26c6da");return true;}
  if(key==="tnova"){for(var k=0;k<8;k++){var a=k*0.785;g.beginPath();g.moveTo(Math.cos(a)*R*0.5,Math.sin(a)*R*0.5);g.lineTo(Math.cos(a+0.2)*R*0.92,Math.sin(a+0.2)*R*0.92);g.lineTo(Math.cos(a+0.39)*R*0.5,Math.sin(a+0.39)*R*0.5);paint("#80deea");}
    turret(-R*0.12,R*0.05,R*0.9,"#e0f7fa");return true;}
  return false;
}
(function(){
  if(typeof v26Glyph==="function"){var _g=v26Glyph;v26Glyph=function(g,key,R){if(v270Glyph(g,key,R))return;return _g.apply(this,arguments);};}
  if(typeof v26HeroOk==="function"){var _ok=v26HeroOk;v26HeroOk=function(h){if(h==="troe")return typeof troeUnlocked==="function"?troeUnlocked():false;return _ok.apply(this,arguments);};}
  /* gadgets: the base does cooldown/uses bookkeeping and returns true for ids it does not know */
  if(typeof v26Gadget==="function"){var _gd=v26Gadget;v26Gadget=function(){var p=typeof V26!=="undefined"&&V26.pl,id=p&&p.v26&&p.v26.g;var r=_gd.apply(this,arguments);
    if(r&&p&&p.hero==="troe"&&id){try{v270TroeGadget(p,id);}catch(e){V270.err=String(e&&e.message);}}return r;};}
  if(typeof v26HyperSuper==="function"){var _hs=v26HyperSuper;v26HyperSuper=function(p,ang){var r=_hs.apply(this,arguments);
    if(p&&p.hero==="troe"&&typeof TR!=="undefined"){for(var i=TR.turs.length-1;i>=0;i--){var T=TR.turs[i];if(T.owner===p&&!T.dead&&!T.mini){T.hyper=1;T.rate=TR_TURRET.rate*0.67;break;}}}return r;};}
  if(typeof RA_DEF!=="undefined"&&!RA_DEF.troe)RA_DEF.troe={pref:150,melee:0,col:"#80deea",tag:"TROE"};
  if(typeof raSpawn==="function"){var _rs=raSpawn;raSpawn=function(id){if(id==="troe"&&typeof troeLoad==="function")troeLoad();return _rs.apply(this,arguments);};}
  if(typeof V253_SUP!=="undefined"&&!V253_SUP.troe)V253_SUP.troe={ic:"🔫",dur:"20 s",type:"Torreta",aim:"Arrastra para elegir dónde plantarla",dmg:"Dispara muy rápido · los zombis la atacan"};
  if(typeof v253Locked==="function"){var _lk=v253Locked;v253Locked=function(h){if(h==="troe")return !(typeof troeUnlocked==="function"&&troeUnlocked());return _lk.apply(this,arguments);};}
  if(typeof v253HeroReq==="function"){var _rq=v253HeroReq;v253HeroReq=function(h){if(h==="troe")return "Libéralo en el Mundo 6 · Luna Remota";return _rq.apply(this,arguments);};}
  if(typeof V261_SPR!=="undefined"&&!V261_SPR.troe)V261_SPR.troe="troe_f";
})();
function v270TroeGadget(p,id){
  var a=typeof v26Ang==="function"?v26Ang(p):(p.aimAng||0);
  if(id==="troe_roll"){var mx=0,my=0;if(input&&input.joy&&Math.abs(input.jx)+Math.abs(input.jy)>0.15){mx=input.jx;my=input.jy;}else{mx=Math.cos(a);my=Math.sin(a);}
    var m=Math.sqrt(mx*mx+my*my)||1;mx/=m;my/=m;var D=118,st=8,x=p.x,y=p.y;
    for(var i=1;i<=st;i++){var nx=p.x+mx*D*i/st,ny=p.y+my*D*i/st;if(typeof circleHitSolid==="function"&&circleHitSolid(nx,ny,12,"solid"))break;x=nx;y=ny;}
    try{for(var k=0;k<4;k++)v26Burst(p.x+(x-p.x)*k/4,p.y+(y-p.y)*k/4,["#b2ebf2","#ffffff"],3,90,0.3,3);}catch(e){}
    p.x=x;p.y=y;p.inv=Math.max(p.inv||0,0.5);p.invT=Math.max(p.invT||0,0.5);p.trCharged=6;p.trPose="shoot";p.trPoseT=0.25;
    try{troeSnd("troe_roll",0.8);setTimeout(function(){troeSnd("troe_reload",0.6);},260);}catch(e){}
    game.banner="💨 ¡RODADA TÁCTICA! +50 % daño";game.bannerT=1.2;V270.st.roll=(V270.st.roll|0)+1;return;}
  if(id==="troe_mini"){var tx=p.x+Math.cos(a)*48,ty=p.y+Math.sin(a)*34;if(typeof circleHitSolid==="function"&&circleHitSolid(tx,ty,12,"solid")){tx=p.x;ty=p.y+4;}
    for(var j=TR.turs.length-1;j>=0;j--)if(TR.turs[j].owner===p&&TR.turs[j].mini&&!TR.turs[j].dead)troeTurretKill(TR.turs[j],1);
    var T=troeTurretMake(p,tx,ty,{mini:1,T:7});T.ang=a;TR.turs.push(T);
    try{troeSnd("troe_deploy",0.6,1.25);}catch(e){}game.banner="🔫 ¡TORRETA DE BOLSILLO!";game.bannerT=1.2;V270.st.mini=(V270.st.mini|0)+1;return;}
}
/* invulnerability for the roll: wrap the player damage entry if the base uses p.inv */
(function(){if(typeof hurtPlayer==="function"){var _hp=hurtPlayer;hurtPlayer=function(p){var pl=p&&p.hp!=null?p:(game&&game.player);if(pl&&pl.hero==="troe"&&(pl.invT||0)>0)return;return _hp.apply(this,arguments);};}
  var _up=update;update=function(dt){var p=game&&game.player;if(p&&p.invT>0)p.invT=Math.max(0,p.invT-dt);return _up.apply(this,arguments);};})();

/* ===================== 2) next world ===================== */
function v270EndWorld(){var h=game&&game.hell;if(!h)return 0;return h.w6?6:h.w5?5:h.w4?4:h.w3?3:h.w2?2:1;}
function bzHasNext(){if(!game||game.state!=="level_done")return false;var w=v270EndWorld();return w>=1&&w<=5;}
(function(){
  var _lm=layoutMenuButtons;
  layoutMenuButtons=function(){_lm.apply(this,arguments);
    if(bzHasNext()&&menuBtns&&!menuBtns.some(function(b){return b.id==="next";})){
      var n=v270EndWorld()+1;menuBtns.push({id:"next",label:"Mundo "+n+" ▶"});
      if(typeof v22EndGeom==="function"){var G=v22EndGeom(),k=menuBtns.length,gap=12,bw=Math.min(G.bw,(G.cw-gap*(k-1))/k),tot=bw*k+gap*(k-1),x0=G.cx-tot/2;
        for(var i=0;i<k;i++){var b=menuBtns[i];b.x=x0+i*(bw+gap);b.y=G.btnY;b.w=bw;b.h=G.bh;}}
      else{var b0=menuBtns[0];menuBtns[2].x=b0.x;menuBtns[2].y=b0.y-b0.h-12;menuBtns[2].w=b0.w*2+14;menuBtns[2].h=b0.h;}
      try{v270Preload(n);}catch(e){}
    }};
  var _mc=handleMenuClick;
  handleMenuClick=function(id,st){if(id==="next"){if(V270.going)return;try{sfx("click");}catch(e){}bzNextWorld();return;}return _mc.apply(this,arguments);};
})();
function v270Preload(n){if(V270["pre"+n])return;V270["pre"+n]=1;
  try{if(n===2&&typeof cabLoad==="function")cabLoad();if(n===5&&typeof w5Load==="function")w5Load();if(n===6){if(typeof w6LoadSpr==="function")w6LoadSpr();if(typeof w6LoadImg==="function")w6LoadImg();if(typeof troeLoad==="function")troeLoad();}}catch(e){}}
function bzNextWorld(){
  var n=v270EndWorld()+1;if(n<2||n>6)return false;V270.going=1;V270.st.next++;
  var hero=selectedHero;
  try{handleMenuClick("menu","level_done");}catch(e){}
  try{if(game.state!=="title"&&game.state!=="levels")menuGo("title");menuGo("levels");}catch(e){}
  var t0=Date.now(),fired=0,iv=setInterval(function(){
    try{
      if(game.state==="levels"&&!fired){fired=1;menuAction({id:"l"+n});}
      else if(game.state==="levels"&&fired&&Date.now()-t0>1500&&((Date.now()-t0)%1500)<120){menuAction({id:"l"+n});}
      if(game.state==="heroes"&&MENU.heroMode==="play"){var i=HEROES.findIndex(function(h){return h.id===hero;});if(i>=0)MENU.heroIdx=i;menuAction({id:"hs_play"});clearInterval(iv);V270.going=0;return;}
      if(game.state==="countdown"||game.state==="playing"||Date.now()-t0>15000){clearInterval(iv);V270.going=0;}
    }catch(e){clearInterval(iv);V270.going=0;V270.err=String(e&&e.message);}
  },100);
  return true;
}

/* ===================== 3) pointer manager (sticky-controls fix) ===================== */
function v270PlayState(s){return s==="playing"||s==="countdown"||s==="boss_intro";}
function v270ResetJoy(why){if(input.joy||input.jx||input.jy){V270.st.resets++;V270.last=why||"";}input.joy=0;input.jx=0;input.jy=0;input.joyId=-1;}
function v270ResetSuper(why){if(input.super){V270.st.resets++;V270.last=why||"";}input.super=0;input.superId=-1;input.sjx=0;input.sjy=0;input.superDragged=0;input.superCancel=0;input.superMaxMag=0;}
function v270ResetAll(why){v270ResetJoy(why);v270ResetSuper(why);V270.act={};}
(function(){
  function down(e){if(e.pointerId!=null)V270.act[e.pointerId]=1;}
  function up(e){if(e.pointerId!=null)delete V270.act[e.pointerId];}
  window.addEventListener("pointerdown",down,true);
  window.addEventListener("pointerup",function(e){up(e);},true);
  window.addEventListener("pointercancel",function(e){up(e);},true);
  window.addEventListener("blur",function(){v270ResetAll("blur");});
  document.addEventListener("visibilitychange",function(){if(document.hidden)v270ResetAll("hidden");});
  window.addEventListener("pagehide",function(){v270ResetAll("pagehide");});
  function lost(e){var id=e.pointerId;
    /* lostpointercapture also follows a normal pointerup; only act if the finger is really gone and still owns a control */
    setTimeout(function(){if(V270.act[id])return;if(input.super&&input.superId===id){V270.st.cancels++;v270ResetSuper("lost");}if(input.joy&&input.joyId===id)v270ResetJoy("lost");},0);}
  if(typeof canvas!=="undefined"&&canvas)canvas.addEventListener("lostpointercapture",lost);
  else window.addEventListener("load",function(){try{canvas.addEventListener("lostpointercapture",lost);}catch(e){}});

  var _d=onPointerDown;
  onPointerDown=function(e){
    var j={joy:input.joy,id:input.joyId,x:input.joyX,y:input.joyY,jx:input.jx,jy:input.jy},s={on:input.super,id:input.superId,x:input.superX,y:input.superY,sx:input.sjx,sy:input.sjy,dr:input.superDragged,mm:input.superMaxMag,cc:input.superCancel};
    var r=_d.apply(this,arguments);
    /* a second finger must never steal a control whose finger is still down */
    if(j.joy&&j.id!==-1&&V270.act[j.id]&&input.joyId!==j.id&&e.pointerId!==j.id){input.joy=1;input.joyId=j.id;input.joyX=j.x;input.joyY=j.y;input.jx=j.jx;input.jy=j.jy;V270.st.stolen++;}
    if(s.on&&s.id!==-1&&V270.act[s.id]&&input.superId!==s.id&&e.pointerId!==s.id){input.super=1;input.superId=s.id;input.superX=s.x;input.superY=s.y;input.sjx=s.sx;input.sjy=s.sy;input.superDragged=s.dr;input.superMaxMag=s.mm;input.superCancel=s.cc;V270.st.stolen++;}
    /* the same finger can't drive both controls */
    if(input.joy&&input.super&&input.joyId===input.superId)v270ResetJoy("dup");
    return r;
  };
  var _u=onPointerUp;
  onPointerUp=function(e){
    var id=e.pointerId,cancel=e.type==="pointercancel",st=game&&game.state;
    if(id!=null&&input.super&&input.superId===id){
      if(cancel||st!=="playing"){if(cancel)V270.st.cancels++;v270ResetSuper(cancel?"cancel":"state");if(input.joy&&input.joyId===id)v270ResetJoy("cancel");return;}
      var r=_u.apply(this,arguments);v270ResetSuper("");return r;
    }
    if(id!=null&&input.joy&&input.joyId===id){v270ResetJoy("");if(!v270PlayState(st))return;return;}
    /* a finger that owns nothing: never let it clear someone else's control */
    if(id!=null&&(input.joy||input.super)&&v270PlayState(st))return;
    return _u.apply(this,arguments);
  };
  var _m=onPointerMove;
  onPointerMove=function(e){
    if(e.pointerId!=null&&v270PlayState(game&&game.state)){
      if(input.super&&e.pointerId===input.superId){if(typeof updateSuperStick==="function")updateSuperStick(pointerToScreen(e));return;}
      if(input.joy&&e.pointerId!==input.joyId)return;
    }
    return _m.apply(this,arguments);
  };
  /* per-frame watchdog */
  var _up=update;
  update=function(dt){
    try{var st=game&&game.state,pl=game&&game.player;
      if(input.joy&&(!v270PlayState(st)||(input.joyId!==-1&&!V270.act[input.joyId])||(pl&&pl.grabbed))){V270.st.watch++;v270ResetJoy("watch:"+st);}
      if(input.super&&(st!=="playing"||(input.superId!==-1&&!V270.act[input.superId]))){V270.st.watch++;v270ResetSuper("watch:"+st);}
    }catch(e){}
    return _up.apply(this,arguments);
  };
})();

/* ===================== 4) sleek controls (cached sprites) ===================== */
function v270K(){return Math.min(2,(typeof dpr!=="undefined"&&dpr)||1);}
function v270Spr(key,size,fn){var K=v270K(),k=key+"|"+Math.round(size)+"|"+K,c=V270.c[k];if(c)return c;
  c=document.createElement("canvas");c.width=c.height=Math.ceil(size*K);var g=c.getContext("2d");g.scale(K,K);g.translate(size/2,size/2);fn(g,size/2);return (V270.c[k]=c);}
function v270Base(R,tint){return v270Spr("base"+tint,R*2+18,function(g,h){
  var sh=g.createRadialGradient(0,3,R*0.85,0,3,R+8);sh.addColorStop(0,"rgba(0,0,0,0.38)");sh.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=sh;g.beginPath();g.arc(0,3,R+8,0,7);g.fill();
  var gr=g.createRadialGradient(0,-R*0.45,R*0.1,0,0,R);
  if(tint==="g"){gr.addColorStop(0,"rgba(70,60,40,0.62)");gr.addColorStop(1,"rgba(14,10,6,0.78)");}
  else if(tint==="h"){gr.addColorStop(0,"rgba(80,40,110,0.62)");gr.addColorStop(1,"rgba(16,6,26,0.8)");}
  else if(tint==="r"){gr.addColorStop(0,"rgba(120,30,30,0.7)");gr.addColorStop(1,"rgba(40,6,6,0.82)");}
  else if(tint==="s"){gr.addColorStop(0,"rgba(56,66,84,0.6)");gr.addColorStop(1,"rgba(8,12,22,0.78)");}
  else{gr.addColorStop(0,"rgba(80,110,150,0.34)");gr.addColorStop(1,"rgba(10,16,30,0.5)");}
  g.fillStyle=gr;g.beginPath();g.arc(0,0,R,0,7);g.fill();
  g.strokeStyle="rgba(255,255,255,0.78)";g.lineWidth=1.6;g.beginPath();g.arc(0,0,R-0.8,0,7);g.stroke();
  g.strokeStyle="rgba(255,255,255,0.14)";g.lineWidth=1;g.beginPath();g.arc(0,0,R-6,0,7);g.stroke();
  var hi=g.createLinearGradient(0,-R,0,0);hi.addColorStop(0,"rgba(255,255,255,0.22)");hi.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=hi;g.beginPath();g.ellipse(0,-R*0.48,R*0.72,R*0.4,0,0,7);g.fill();
  if(tint==="j"){g.fillStyle="rgba(255,255,255,0.42)";for(var i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.beginPath();g.moveTo(0,-R+7);g.lineTo(5,-R+13);g.lineTo(-5,-R+13);g.closePath();g.fill();g.restore();}}
});}
function v270Knob(r,col){return v270Spr("knob"+col,r*2+12,function(g){
  g.fillStyle="rgba(0,0,0,0.3)";g.beginPath();g.ellipse(0,r*0.28,r*0.95,r*0.8,0,0,7);g.fill();
  var gr=g.createRadialGradient(-r*0.32,-r*0.38,r*0.08,0,0,r);
  if(col==="gold"){gr.addColorStop(0,"#fffde7");gr.addColorStop(0.55,"#ffe082");gr.addColorStop(1,"#c79100");}
  else if(col==="red"){gr.addColorStop(0,"#ffebee");gr.addColorStop(0.55,"#ef9a9a");gr.addColorStop(1,"#b71c1c");}
  else{gr.addColorStop(0,"#ffffff");gr.addColorStop(0.6,"#e3edf6");gr.addColorStop(1,"#90a4b8");}
  g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.strokeStyle="rgba(10,20,35,0.55)";g.lineWidth=1.4;g.stroke();
  g.strokeStyle="rgba(255,255,255,0.7)";g.lineWidth=1.2;g.beginPath();g.arc(0,0,r*0.55,3.6,5.2);g.stroke();});}
function v270Icon(kind,s){return v270Spr("ic_"+kind,s,function(g,h){
  if(kind==="turret"){g.scale(s/44,s/44);g.translate(-2,1);v270Glyph(g,"tmini",24);return;}
  var ic={laser:"⚡",knives:"🔥",giant:"🦍",cannon:"💥",dash:"💨",flex:"💪"}[kind]||"💣";
  g.font="bold "+Math.round(s*0.52)+"px system-ui";g.textAlign="center";g.textBaseline="middle";g.shadowColor="rgba(0,0,0,0.5)";g.shadowOffsetY=1.5;g.shadowBlur=2;g.fillText(ic,0,1);});}
function v270Draw(c,x,y,size){ctx.drawImage(c,x-size/2,y-size/2,size,size);}
drawJoystick=function(){
  if(!game||!v270PlayState(game.state))return;
  var o=typeof joyOrigin==="function"?joyOrigin():{x:90,y:SH-90},ox=input.joy?input.joyX:o.x,oy=input.joy?input.joyY:o.y,rad=58*((typeof PROF!=="undefined"&&PROF&&PROF.set.joySize)||1);
  ctx.save();ctx.globalAlpha=input.joy?0.92:0.5;v270Draw(v270Base(rad,"j"),ox,oy,rad*2+18);
  var m=Math.min(1,Math.sqrt(input.jx*input.jx+input.jy*input.jy));
  if(input.joy&&m>0.18){var a=Math.atan2(input.jy,input.jx);ctx.globalAlpha=0.35+0.6*m;ctx.strokeStyle="#80deea";ctx.lineWidth=3.5;ctx.lineCap="round";ctx.beginPath();ctx.arc(ox,oy,rad-1,a-0.5,a+0.5);ctx.stroke();}
  ctx.globalAlpha=input.joy?1:0.75;var kr=20;v270Draw(v270Knob(kr,"w"),ox+input.jx*rad*0.62,oy+input.jy*rad*0.62,kr*2+12);
  ctx.restore();
};
drawSuperBtn=function(){
  var b=getSuperBtn(),p=game.player;if(!p)return;var cost=superCost(p),ch=clamp((p.super||0)/cost,0,1),cx=b.x+b.w/2,cy=b.y+b.h/2,R=b.w/2;
  var laserOn=p.laserT>0,ready=ch>=1||laserOn,aiming=!!(input.super&&ready),cancel=aiming&&input.superCancel,kind=typeof superKind==="function"?superKind(p):"",t=game.time||0;
  var col=cancel?"#ff5252":(kind==="laser"||laserOn?"#81d4fa":kind==="turret"?"#4dd0e1":"#ffd54f");
  ctx.save();
  if(aiming){var rad=54;v270Draw(v270Base(rad,cancel?"r":"s"),cx,cy,rad*2+18);
    ctx.strokeStyle=col;ctx.lineWidth=3;ctx.globalAlpha=0.9;ctx.beginPath();ctx.arc(cx,cy,rad-5,0,7);ctx.stroke();
    ctx.globalAlpha=0.25;v270Draw(v270Icon(kind,R*1.1),cx,cy,R*1.1);ctx.globalAlpha=1;
    if(cancel){ctx.fillStyle="#ffcdd2";ctx.font="900 22px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("✕",cx,cy-rad-12);}
    v270Draw(v270Knob(20,cancel?"red":"gold"),cx+(input.sjx||0)*rad*0.62,cy+(input.sjy||0)*rad*0.62,52);
  }else{
    if(ready&&typeof glowSpr==="function"){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.35+0.25*Math.sin(t*6);var gg=R*3.2;ctx.drawImage(glowSpr(col),cx-gg/2,cy-gg/2,gg,gg);ctx.restore();}
    v270Draw(v270Base(R,"s"),cx,cy,R*2+18);
    ctx.globalAlpha=ready?1:0.55;v270Draw(v270Icon(kind,R*1.15),cx,cy,R*1.15);ctx.globalAlpha=1;
    ctx.lineCap="round";ctx.strokeStyle="rgba(0,0,0,0.45)";ctx.lineWidth=5;ctx.beginPath();ctx.arc(cx,cy,R+3,0,7);ctx.stroke();
    ctx.strokeStyle=col;ctx.lineWidth=3.5;var e=-Math.PI/2+(laserOn?1:ch)*Math.PI*2;ctx.beginPath();ctx.arc(cx,cy,R+3,-Math.PI/2,e);ctx.stroke();
    if(!ready&&ch>0.02){ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(cx+Math.cos(e)*(R+3),cy+Math.sin(e)*(R+3),2.6,0,7);ctx.fill();}
  }
  ctx.restore();ctx.textAlign="left";ctx.textBaseline="alphabetic";
};
/* gadget + hyper: outside the Super stick ring (54 px + margin) so a drag can't land on them */
if(typeof v26Btns==="function")v26Btns=function(){var b=getSuperBtn(),right=b.x+b.w/2>SW/2,cx=b.x+b.w/2,cy=b.y+b.h/2,s=right?-1:1,g={r:26},h={r:24};
  if(layout.isPortrait){g.x=cx+s*94;g.y=cy+10;h.x=cx+s*80;h.y=cy-66;}
  else{g.x=cx+s*94;g.y=cy+b.h/2-g.r;h.x=g.x+s*(g.r+16+h.r);h.y=cy+b.h/2-h.r-2;}
  return {g:g,h:h};};
if(typeof v26DrawBtns==="function")v26DrawBtns=function(){if(!game||!V26.pl||game.player!==V26.pl)return;var B=v26Btns(),t=game.time||0,p=V26.pl;
  if(v26ShowG()){var G=B.g,ok=V26.uses>0&&V26.cd<=0,ic=v26Icon(p.v26.g,G.r*2);ctx.save();ctx.globalAlpha=V26.uses>0?1:0.45;
    v270Draw(v270Base(G.r+3,"g"),G.x,G.y,(G.r+3)*2+18);if(ic)ctx.drawImage(ic,G.x-G.r*0.9,G.y-G.r*0.9,G.r*1.8,G.r*1.8);
    if(V26.cd>0){ctx.fillStyle="rgba(0,0,0,0.55)";ctx.beginPath();ctx.moveTo(G.x,G.y);ctx.arc(G.x,G.y,G.r,-Math.PI/2,-Math.PI/2+6.283*V26.cd/V26_GADGET_CD);ctx.closePath();ctx.fill();v232T(Math.ceil(V26.cd)+"",G.x,G.y+1,15,"#fff","center","900","rgba(0,0,0,0.8)");}
    ctx.strokeStyle=ok?"#3ddc84":"rgba(255,255,255,0.3)";ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(G.x,G.y,G.r+3,0,7);ctx.stroke();
    for(var i=0;i<V26_GADGET_USES;i++){var px=G.x+(i-(V26_GADGET_USES-1)/2)*10,py=G.y+G.r+9;ctx.fillStyle=i<V26.uses?"#3ddc84":"rgba(0,0,0,0.55)";ctx.beginPath();ctx.arc(px,py,3.2,0,7);ctx.fill();}
    ctx.restore();}
  if(v26ShowH()){var H=B.h,rdy=V26.meter>=1&&V26.hyT<=0,act=V26.hyT>0,icH=v26Icon(p.v26.h,H.r*2),pl=0.5+0.5*Math.sin(t*7);ctx.save();
    if((rdy||act)&&typeof glowSpr==="function"){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.35+0.3*pl;var gg=H.r*3.2;ctx.drawImage(glowSpr("#b040ff"),H.x-gg/2,H.y-gg/2,gg,gg);ctx.restore();}
    v270Draw(v270Base(H.r+3,"h"),H.x,H.y,(H.r+3)*2+18);ctx.globalAlpha=rdy||act?1:0.55;if(icH)ctx.drawImage(icH,H.x-H.r*0.88,H.y-H.r*0.88,H.r*1.76,H.r*1.76);ctx.globalAlpha=1;
    var fr=act?V26.hyT/V26_HYPER_T:V26.meter;ctx.lineCap="round";ctx.strokeStyle="rgba(0,0,0,0.5)";ctx.lineWidth=4.5;ctx.beginPath();ctx.arc(H.x,H.y,H.r+3,0,7);ctx.stroke();
    ctx.strokeStyle=act?"#ffffff":rdy?"#e040fb":"#9c4dcc";ctx.lineWidth=3.2;ctx.beginPath();ctx.arc(H.x,H.y,H.r+3,-Math.PI/2,-Math.PI/2+6.283*Math.max(0.001,fr));ctx.stroke();
    if(!rdy&&!act)v232T(Math.floor(V26.meter*100)+"%",H.x,H.y+H.r+10,9.5,"#e1bee7","center","900","rgba(0,0,0,0.85)");
    else v232T(act?V26.hyT.toFixed(1)+" s":"¡LISTA!",H.x,H.y+H.r+10,9.5,"#ffffff","center","900","rgba(60,0,90,0.9)");
    ctx.restore();}
};

/* ===================== test hooks ===================== */
window.__v270={ver:function(){return typeof BZ_VER!=="undefined"?BZ_VER:null;},
  ctl:function(){return {joy:input.joy,joyId:input.joyId,jx:input.jx,jy:input.jy,sup:input.super,supId:input.superId,act:Object.keys(V270.act).map(Number),st:V270.st,last:V270.last};},
  reset:function(){v270ResetAll("test");},btns:function(){var B=v26Btns(),b=getSuperBtn();return {g:B.g,h:B.h,sup:b};},
  hasNext:bzHasNext,next:bzNextWorld,endWorld:v270EndWorld,ab:function(){return V26_AB.troe;},err:function(){return V270.err||null;}};
