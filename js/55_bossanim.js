/* v24.4: boss animation. Painted pose frames (wind-up / strike / roar / death) driven by each boss's own attack state,
   plus a cached part rig on the base painting (breathing idle, real gait with stepping legs and swinging arms, wing flaps, flinch).
   All images are pre-cut offline (assets/spr/banim); per frame we only issue a few drawImage calls (no allocations). */
var BANIM={cur:null,img:{},ok:{},tint:{},on:1,noEyes:0,dbg:null};
var BANIM_CFG={
  colossus_f:{bfx:0.563,bfy:0.986,sk:{charge:"run",slam:"atk",throw:"atk"},wk:{charge:"roar"},gait:{la:0.30,aa:0.20,st:26,lean:0.07,bob:0.02,heavy:1}},
  icaro_f:{bfx:0.537,bfy:0.992,sk:{grab:"atk",dive:"atk",sweep:"roar",burst:"roar",cross:"roar",spin:"roar"},gait:{la:0.10,aa:0.10,st:40,lean:0.12,bob:0,fly:1}},
  gorgon_f:{bfx:0.5,bfy:0.994,alt:{roar:"gorgon_open_f"},sk:{lunge:"atk",claw:"atk",claw2:"atk",screech:"roar",roar:"roar",vine:"roar",dog:"roar"},wk:{roar:"roar",screech:"roar",vine:"roar",dog:"roar"},gait:{la:0.30,aa:0.18,st:26,lean:0.08,bob:0.02}},
  vorgath_walk_f:{bfx:0.518,bfy:0.99,alt:{cast:"vorgath_cast_f",snap:"vorgath_snap_f"},sk:{punch:"atk",wind:"cast",snap:"snap",soul:"roar"},wk:{punch:"wind",wind:"cast",snap:"snap"},gait:{la:0.28,aa:0.18,st:28,lean:0.06,bob:0.018,heavy:1}},
  final_f:{bfx:0.576,bfy:0.992,sk:{slam:"atk"},gait:{la:0.26,aa:0.18,st:28,lean:0.06,bob:0.02,heavy:1}},
  sugar_mut_f:{bfx:0.431,bfy:0.901,sk:{bark:"roar",howl:"roar",charge:"atk",lunge:"atk",jump:"atk"},wk:{bark:"roar",howl:"roar"},gait:{la:0.42,aa:0,st:22,lean:0.03,bob:0.018}},
  reina_f:{bfx:0.451,bfy:0.991,sk:{blink:"roar",clone:"roar",fan:"atk",slash:"atk",nova:"roar",rain:"atk",bliz:"roar"},gait:{la:0,aa:0.10,st:34,lean:0.05,bob:0.012}},
  mamut_f:{bfx:0.44,bfy:0.991,sk:{stomp:"atk",charge:"atk",jump:"atk",sum:"roar"},wk:{charge:"wind",stomp:"wind",sum:"roar"},gait:{la:0.30,aa:0,st:30,lean:0.02,bob:0.012,heavy:1}},
  w3_cerbero_f:{bfx:0.516,bfy:0.992,sk:{bark:"roar",howl:"roar",breath:"roar",lunge:"atk",dash:"atk",charge:"atk"},wk:{howl:"roar",bark:"roar"},gait:{la:0.36,aa:0,st:24,lean:0.03,bob:0.02}},
  w3_carcelera_f:{bfx:0.497,bfy:0.992,sk:{hook:"atk",spin:"atk",fan:"atk",sum:"roar",phase:"roar"},wk:{sum:"roar"},gait:{la:0.20,aa:0.14,st:30,lean:0.05,bob:0.014}},
  w3_behemot_f:{bfx:0.478,bfy:0.992,sk:{stomp:"atk",charge:"atk",jump:"atk",rain:"roar",pil:"roar",phase:"roar"},wk:{rain:"roar",pil:"roar"},gait:{la:0.26,aa:0.16,st:30,lean:0.04,bob:0.02,heavy:1}},
  yoshi_demon_f:{bfx:0.527,bfy:0.992,sk:{bark:"roar",howl:"roar",breath:"roar",lunge:"atk",dash:"atk",charge:"atk",jump:"atk"},wk:{howl:"roar",bark:"roar"},gait:{la:0.40,aa:0,st:20,lean:0.03,bob:0.02}},
  w4_grifo_f:{bfx:0.511,bfy:0.992,sk:{dive:"atk",dash:"atk",slam:"atk",gust:"roar",scream:"roar",call:"roar"},wk:{gust:"roar",scream:"roar"},gait:{la:0.26,aa:0.16,st:28,lean:0.06,bob:0.02}},
  w4_reina_f:{bfx:0.417,bfy:0.992,sk:{storm:"roar",fan:"atk",dash:"atk",dive:"atk",volley:"atk",scream:"roar",call:"roar",blink:"roar",ring:"roar"},wk:{scream:"roar",call:"roar",storm:"roar"},gait:{la:0,aa:0.12,st:34,lean:0.05,bob:0.014,fly:1}},
  w4_nimbor_f:{bfx:0.433,bfy:0.992,sk:{slam:"atk",dash:"atk",storm:"roar",storm2:"roar",ring:"roar",beam:"roar",call:"roar"},wk:{storm:"roar",ring:"roar",beam:"roar"},gait:{la:0,aa:0.14,st:36,lean:0.04,bob:0.016,fly:1}},
  w4_serafin_f:{bfx:0.334,bfy:0.992,sk:{dash:"atk",dive:"atk",fan:"atk",volley:"atk",halo:"roar",beam:"roar",ring:"roar",call:"roar",blink:"roar"},wk:{halo:"roar",beam:"roar"},gait:{la:0,aa:0.12,st:34,lean:0.05,bob:0.014,fly:1}},
  ymir_f:{bfx:0.551,bfy:0.992,alt:{cast:"ymir_cast_f"},sk:{fist:"atk",sweep:"atk",spk:"atk",raise:"cast",ava:"cast",beam:"cast",bliz:"roar",rain:"cast",phase:"roar"},wk:{fist:"cast",raise:"cast",ava:"cast",beam:"cast",sweep:"wind",spk:"wind",bliz:"cast",rain:"cast"},gait:{la:0.24,aa:0.14,st:32,lean:0.05,bob:0.016,heavy:1}}
};
/* sprite key used by a draw call -> rig base */
var BANIM_KEY={"vorgath_cast_f":"vorgath_walk_f","vorgath_snap_f":"vorgath_walk_f","gorgon_open_f":"gorgon_f","ymir_cast":"ymir_f","ymir":"ymir_f","sugar_mut":"sugar_mut_f","reina":"reina_f","mamut":"mamut_f"};
function banimBase(key){var b=BANIM_KEY[key]||key;if(BANIM_RIG[b]&&BANIM_CFG[b])return b;if(BANIM_RIG[b+"_f"]&&BANIM_CFG[b+"_f"])return b+"_f";return null;}
function banimLoad(base){
  var st=BANIM.ok[base];if(st===2)return true;if(st===1)return false;
  BANIM.ok[base]=1;var C=BANIM_CFG[base]||{},list=[base+"__rig"],k;
  for(k in BANIM_FRM)if(k.indexOf(base+"__")===0)list.push(k);
  if(C.alt)for(k in C.alt)list.push("@"+C.alt[k]);
  var left=list.length;
  list.forEach(function(nm){var tries=0;function go(){var im=new Image();
    im.onload=function(){var fin=function(){BANIM.img[nm]=im;if(--left<=0)BANIM.ok[base]=2;};if(im.decode)im.decode().then(fin,fin);else fin();}; /* decode off the main thread: no hitch on the boss's first frame */
    im.onerror=function(){if(++tries<4)setTimeout(go,1500*tries);else if(--left<=0)BANIM.ok[base]=2;};
    im.src=nm.charAt(0)==="@"?"assets/spr/"+nm.slice(1)+".webp":"assets/spr/banim/"+nm+".webp";}go();});
  return false;
}
function banimImg(nm,tint){
  var im=BANIM.img[nm];if(!im)return null;if(!tint||typeof artTint!=="function")return im;
  var k=nm+"|"+tint,c=BANIM.tint[k];if(!c){try{c=artTint("banim:"+nm,im,tint);}catch(e){c=im;}BANIM.tint[k]=c;}return c;
}
/* rig prep: sorted parts + hip pivot, once per base */
function banimPrep(base){
  var R=BANIM_RIG[base];if(R._p)return R;
  var P=R.parts.slice().sort(function(a,b){return a[2]-b[2];}),hx=0,hy=0,n=0,i;
  for(i=0;i<P.length;i++)if(P[i][1]==="leg"){hx+=P[i][10];hy+=P[i][11];n++;}
  if(n){hx/=n;hy/=n;}else{hx=R.W*0.5;hy=R.H*0.6;}
  R._p=P;R.hx=hx;R.hy=hy;return R;
}
/* ---------- state: what the boss is doing right now (read-only on the boss) ---------- */
function banimRaw(z){
  var st;
  if(z.isThanos){st=z.ts||"";if(st==="punch_wind")return "w:punch";if(st==="wind")return "w:wind";if(st==="snap_wind")return "w:snap";if(st==="soul")return "s:soul";if(st==="stun")return "stun";if(st==="recover")return "rec";return "";}
  if(z.isGorgon){st=z.gs||"";if(/_wind$/.test(st))return "w:"+st.slice(0,-5);if(st==="lunge"||st==="screech")return "s:"+st;if(z.roarT>0)return "s:roar";return "";}
  if(z.isColossus){if(z.phase==="intro")return "intro";if(z.chargeT>0)return "s:charge";if(z.windup)return "w:"+z.windup;return "";}
  if(z.isHome){if(z.phase==="intro")return "intro";if(z.grabT>0||z.grabDash>0)return "s:grab";if(z.diveT>0)return "s:dive";if(z.windup)return "w:"+z.windup;if(z.stun>0)return "stun";return "";}
  if(z.st!=null){st=z.st;if(!st||st==="idle")return "";if(st==="rec")return "rec";if(/_w$/.test(st))return "w:"+st.slice(0,-2);return "s:"+st;}
  if(z.windup)return "w:"+z.windup;
  return "";
}
var BANIM_ATK=/slam|stomp|fist|smash|punch|claw|lunge|bite|charge|dash|dive|grab|jump|hook|sweep|slash|spin|throw|chain|whip|tail|pounce|ram/;
var BANIM_ROAR=/howl|roar|scream|screech|call|sum|phase|cine|nova|bliz|rain|storm|ring|clone|blink|halo|bark|soul|intro|quake|pil/;
function banimHasF(base,f){var C=BANIM_CFG[base];return !!(BANIM_FRM[base+"__"+f]||(C.alt&&C.alt[f]));}
function banimSK(base,C,kind){
  var f=C.sk&&C.sk[kind];if(!f){f=BANIM_ATK.test(kind)?"atk":BANIM_ROAR.test(kind)?"roar":(banimHasF(base,"cast")?"cast":"atk");}
  if(f!=="run"&&!banimHasF(base,f)){f=banimHasF(base,"atk")?"atk":banimHasF(base,"roar")?"roar":null;}
  return f;
}
function banimWK(base,C,kind){
  var f=(C.wk&&C.wk[kind])||"wind";
  if(!banimHasF(base,f))f=banimHasF(base,"wind")?"wind":banimHasF(base,"cast")?"cast":null;
  return f;
}
function banimState(z,base,t){
  var A=z._ba,C=BANIM_CFG[base];
  if(!A){A=z._ba={x:z.x,y:z.y,t:t,g:0,spd:0,key:"",k0:t,T0:0.8,hold:null,holdT:-9,hit:-9,hf:0,die:0,vis:"",pvis:"",vt:-9,m:"idle",f:null,p:0,hu:0,base:base};}
  var dt=t-A.t;
  if(dt>0){var d=Math.sqrt((z.x-A.x)*(z.x-A.x)+(z.y-A.y)*(z.y-A.y));if(d>80)d=0;var v=d/dt;A.spd=A.spd+(v-A.spd)*Math.min(1,dt*8);A.g+=d;A.x=z.x;A.y=z.y;A.t=t;}
  else if(dt<0){A.t=t;}
  var hf=z.hitFlash>0;if(hf&&!A.hf)A.hit=t;A.hf=hf;
  var raw=banimRaw(z);
  if(raw!==A.key){var prev=A.key,c0=raw.charAt(0);A.key=raw;A.k0=t;
    A.T0=Math.max(0.15,(c0==="w"?(z.windupMax||z.windupT||z.ttMax||z.tt||z.stT):(z.stT||z.tt||z.chargeT||z.diveT||0.5))||0.6);
    if(prev.charAt(0)==="w"&&c0!=="s"&&c0!=="w"){A.hold=prev.slice(2);A.holdT=t;}else if(raw)A.hold=null;}
  var m="idle",f=null,p=0,kind="";
  if(z.dying||z.ts==="dying"){if(!A.die)A.die=t;m="die";f=banimHasF(base,"die")?"die":null;p=Math.min(1,(t-A.die)/1.0);}
  else{A.die=0;
    if(raw==="intro"){m="roar";f=banimHasF(base,"roar")?"roar":null;p=Math.min(1,(t-A.k0)/1.5);}
    else if(raw.charAt(0)==="w"){kind=raw.slice(2);m="wind";f=banimWK(base,C,kind);p=Math.min(1,(t-A.k0)/A.T0);}
    else if(raw.charAt(0)==="s"){kind=raw.slice(2);m=BANIM_ROAR.test(kind)?"roar":"atk";f=banimSK(base,C,kind);p=Math.min(1,(t-A.k0)/A.T0);}
    else if(A.hold!=null&&t-A.holdT<0.4){kind=A.hold;m="atk";f=banimSK(base,C,kind);p=(t-A.holdT)/0.4;}
    else if(raw==="stun")m="stun";
    else if(raw==="rec")m="rec";
    else m=A.spd>9?"walk":"idle";
    if(f==="run"){m="run";f=null;}
    if(m==="walk"&&A.spd>C.gait.st*7)m="run";
  }
  A.m=m;A.f=f;A.p=p;A.kind=kind;A.hu=Math.max(0,1-(t-A.hit)/0.24);
  return A;
}
/* ---------- drawing ---------- */
function banimFrame(base,f,k,A,t,tint,sc){
  var C=BANIM_CFG[base],alt=C.alt&&C.alt[f],nm=alt?"@"+alt:base+"__"+f,M=alt?BANIM_ALT[alt]:BANIM_FRM[nm],im=banimImg(nm,tint);
  if(!im||!M)return false;
  var w=M.w*k,h=M.h*k,sx=1,sy=1,dx=0,dy=0,rot=0,u=A.p,m=A.m;
  if(m==="wind"){var e=u<1?u:1;sy=1-0.035*e;sx=1+0.025*e;dx=Math.sin(t*57)*1.1*e*sc;rot=-0.035*e;}
  else if(m==="atk"){var pop=Math.max(0,1-u*4);sx=1+0.09*pop;sy=1-0.07*pop;dx=7*pop*sc;}
  else if(m==="roar"){dx=Math.sin(t*47)*1.5*sc;sy=1+0.022*Math.sin(t*21);sx=1-0.012*Math.sin(t*21);}
  else if(m==="die"){var d=u*u*(3-2*u);rot=-0.22*d;dy=d*0.06*h;sy=1-0.12*d;}
  if(A.hu>0){dx-=A.hu*4*sc;sx*=1-0.04*A.hu;}
  ctx.save();ctx.translate(dx,dy);if(rot)ctx.rotate(rot);ctx.scale(sx,sy);ctx.drawImage(im,-M.fx*w,-M.fy*h,w,h);ctx.restore();
  return true;
}
function banimRig(base,k,fx,fy,A,t,tint){
  var R=banimPrep(base),C=BANIM_CFG[base],G=C.gait,im=banimImg(base+"__rig",tint);if(!im)return false;
  var P=R._p,W=R.W,H=R.H,hx=R.hx,hy=R.hy,m=A.m,quad=R.kind==="quad",run=m==="run"?1:0,walk=(m==="walk"||run)?1:0,fly=G.fly||R.kind==="flyer";
  var g=A.g/(G.st||28)*Math.PI,br=Math.sin(t*2.3+(A.x*0.01)),la=G.la*(run?1.45:1),aa=G.aa*(run?1.5:1);
  var lean=0,bob=0,headA=0,armOut=0,armUp=0,breath=0.011*br,hu=A.hu,wingF=fly?Math.sin(t*(walk?10:7)):Math.sin(t*2.6),wingA=fly?0.28:0.09;
  if(walk){lean=G.lean*(run?2:1);bob=-Math.abs(Math.cos(g))*G.bob*H*(run?1.3:1);breath*=0.4;}
  else if(m==="stun"){headA=Math.sin(t*3.1)*0.13;lean=Math.sin(t*2.2)*0.05;armOut=0.1;}
  else if(m==="rec"){lean=-0.03;armOut=0.05;}
  else if(m==="wind"){var e=Math.min(1,A.p*1.6);armUp=e;lean=-0.06*e;headA=-0.08*e;wingA*=1+e;}   /* rig-only fallback poses */
  else if(m==="atk"){var q=Math.max(0,1-A.p*2);armUp=-0.5*q;lean=0.12*q;headA=0.08*q;}
  else if(m==="roar"){armUp=0.55;headA=-0.18+Math.sin(t*40)*0.02;lean=-0.05;wingA*=2;}
  else if(m==="die"){var d=Math.min(1,A.p);lean=-0.35*d;headA=-0.3*d;armOut=0.4*d;bob=0.04*H*d;}
  if(hu>0){lean-=0.15*hu;headA-=0.14*hu;armOut+=0.22*hu;bob+=0.012*H*hu;}
  if(fly&&!walk)bob+=Math.sin(t*3.4)*0.012*H;
  ctx.save();ctx.translate(-fx*W*k,-fy*H*k);ctx.scale(k,k);
  var cl=Math.cos(lean),sl=Math.sin(lean),i,p,a,dx,dy,tp,s,ph,px,py;
  for(i=0;i<P.length;i++){p=P[i];tp=p[1];s=p[3];a=0;dx=0;dy=0;px=p[10];py=p[11];
    if(tp==="leg"||tp==="skirt"){
      if(tp==="skirt"){a=walk?0.045*Math.sin(g)*(run?1.5:1):0.014*Math.sin(t*1.8);if(m==="roar")a+=Math.sin(t*30)*0.02;if(hu>0)a-=0.05*hu;}
      else if(fly){a=Math.sin(t*2.2+s)*0.07+(walk?0.1:0);}
      else{ph=g+(p[12]||(s<0?0:Math.PI));if(walk){a=la*Math.sin(ph);dy=-Math.max(0,Math.cos(ph))*(quad?0.025:0.035)*H*(run?1.4:1);}
        else if(m==="wind"&&quad){a=-0.12*Math.min(1,A.p*2)*(p[12]>1?1:-1);}
        if(m==="die")a=(quad?0.35:s*0.25)*Math.min(1,A.p);}
    }else{
      if(tp==="arm"){ph=g+(s<0?Math.PI:0);
        a=walk?aa*Math.sin(ph):(-s*0.035*br);
        a+=-s*(armOut+armUp*2.0);}
      else if(tp==="head"){a=headA+(walk?Math.sin(g*2)*0.025:Math.sin(t*1.7)*0.022);dy=walk?-bob*0.25:0;}
      else if(tp==="wing"){a=-s*wingA*wingF;}
      else if(tp==="tail"){a=Math.sin(t*(walk?7:3.5)+(p[12]||0))*0.16;}
      else if(tp==="jaw"){a=(m==="roar"||m==="atk"?0.25:0.03*Math.max(0,br));}
      /* upper body follows the hip lean + bob + breathing */
      ctx.save();ctx.translate(hx,hy+bob);ctx.rotate(lean);ctx.translate(-hx,-hy);
      if(tp==="body"){ctx.translate(0,hy);ctx.scale(1,1+breath);ctx.translate(0,-hy);}
      else if(py<hy)dy-=(hy-py)*breath;
      if(a){ctx.translate(px,py+dy);ctx.rotate(a);ctx.translate(-px,-py);}else if(dy)ctx.translate(0,dy);
      ctx.drawImage(im,p[4],p[5],p[6],p[7],p[8],p[9],p[6],p[7]);ctx.restore();continue;
    }
    ctx.save();if(a){ctx.translate(px,py+dy);ctx.rotate(a);ctx.translate(-px,-py);}else if(dy)ctx.translate(0,dy);
    ctx.drawImage(im,p[4],p[5],p[6],p[7],p[8],p[9],p[6],p[7]);ctx.restore();
  }
  ctx.restore();return true;
}
function banimVis(base,H,fx,fy,A,vis,t,tint,sc){
  var R=BANIM_RIG[base],k=H/R.H;
  if(vis!=="rig"&&banimFrame(base,vis,k,A,t,tint,sc))return;
  banimRig(base,k,fx,fy,A,t,tint);
}
/* draw boss z (ctx already at the feet, facing applied). flash: 0/1/2 */
function banimDraw(base,z,H,flash,tint){
  var t=(game&&game.time)||0,C=BANIM_CFG[base],sc=(typeof layout!=="undefined"&&layout.scale)||1,A=z?banimState(z,base,t):banimIdle(base,t);
  var vis=A.f||"rig";if(vis!==A.vis){A.pvis=A.vis;A.vis=vis;A.vt=t;}
  BANIM.noEyes=vis!=="rig"?1:0;
  var a0=ctx.globalAlpha,u=(t-A.vt)/0.08;
  if(u<1&&A.pvis){ctx.globalAlpha=a0*(1-u);banimVis(base,H,C.bfx,C.bfy,A,A.pvis,t,tint,sc);ctx.globalAlpha=a0*u;}
  banimVis(base,H,C.bfx,C.bfy,A,vis,t,tint,sc);
  if(flash){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a0*(flash===2?0.85:0.5);banimVis(base,H,C.bfx,C.bfy,A,vis,t,tint,sc);ctx.globalCompositeOperation="source-over";}
  ctx.globalAlpha=a0;
}
var _banimIdleA={};
function banimIdle(base,t){var A=_banimIdleA[base];if(!A)A=_banimIdleA[base]={x:0,y:0,g:0,spd:0,m:"idle",f:null,p:0,hu:0,vis:"",pvis:"",vt:-9};return A;}
/* W1 art path (tryDrawArt): returns the rig base when this boss should be drawn by banim */
function banimArt(e,look,opts){
  if(!BANIM.on||!e||!look||look.kind==="player")return null;
  var z=BANIM.cur;if(!z||!z.isBoss||z.look!==look)return null;
  var base=banimBase(e.name);if(!base||!banimLoad(base))return null;
  return base;
}
/* hooks */
(function(){
  var _dz=drawZ;drawZ=function(z){var pc=BANIM.cur;BANIM.cur=z;try{return _dz.apply(this,arguments);}finally{BANIM.cur=pc;BANIM.noEyes=0;}};
  function wrapSpr(fn,MET){
    var orig=window[fn];if(typeof orig!=="function")return;
    window[fn]=function(key,x,y,h,face,o){
      var z=BANIM.cur,base=BANIM.on?banimBase(key):null;
      if(base&&z&&!z.isBoss&&!(z.w3b||z.w4b||z.cab))base=null;
      if(!base||!banimLoad(base))return orig.apply(this,arguments);
      o=o||{};var s=toScreen(x,y),sc=layout.scale;
      ctx.save();ctx.translate(s.x+(o.dx||0),s.y-(o.lift||0)*sc+(o.dy||0));if(o.rot)ctx.rotate(o.rot);if(face<0)ctx.scale(-1,1);
      ctx.globalAlpha=o.alpha==null?1:o.alpha;
      var M=MET&&MET()[key],hh=h;if(M&&BANIM_RIG[base]&&key!==base&&BANIM_KEY[key])hh=h*BANIM_RIG[base].H/M.h;
      banimDraw(base,z,hh,o.flash?(o.flash===2?2:1):0,null);
      if(o.dark){var R=BANIM_RIG[base],k=hh/R.H,C=BANIM_CFG[base];ctx.globalCompositeOperation="source-atop";ctx.globalAlpha=o.dark;ctx.fillStyle="#0d0820";ctx.fillRect(-R.W*k*C.bfx,-R.H*k*C.bfy,R.W*k,R.H*k);}
      ctx.restore();
    };
  }
  wrapSpr("cabDrawSpr",function(){return typeof CAB_META!=="undefined"?CAB_META:{};});
  wrapSpr("w3DrawSpr",function(){return typeof W3_META!=="undefined"?W3_META:{};});
  wrapSpr("w4DrawSpr",function(){return typeof W4_META!=="undefined"?W4_META:{};});
  if(typeof ymEyes==="function"){var _ye=ymEyes;ymEyes=function(){if(BANIM.noEyes)return;return _ye.apply(this,arguments);};}
  /* W1 bosses vanish 0.45 s after the kill: give animated bosses 1.2 s so the collapse reads (visual only, the kill/score/XP happen as before) */
  if(typeof killZombie==="function"){var _kz=killZombie;killZombie=function(z){var was=z&&!z.dying&&!z.dead,r=_kz.apply(this,arguments);if(was&&z.dying&&BANIM.on&&z.isBoss&&z._ba&&!z.cab&&!z.w3b&&!z.w4b&&!z.isThanos&&z.deathT<1.2)z.deathT=1.2;return r;};}
  /* preload this world's boss art a moment after the run starts (lazy-load stays as the fallback) */
  var BANIM_WB={1:["colossus_f","icaro_f","gorgon_f","final_f","vorgath_walk_f"],2:["sugar_mut_f","reina_f","mamut_f","ymir_f","final_f"],3:["w3_cerbero_f","w3_carcelera_f","w3_behemot_f","yoshi_demon_f"],4:["w4_grifo_f","w4_reina_f","w4_nimbor_f","w4_serafin_f"]};
  if(typeof startGame==="function"){var _sg=startGame;startGame=function(){var r=_sg.apply(this,arguments);try{var w=(typeof WORLD!=="undefined"&&WORLD.cur)||1,L=BANIM_WB[w]||[];setTimeout(function(){L.forEach(function(b,i){setTimeout(function(){if(BANIM_RIG[b])banimLoad(b);},i*400);});},1500);}catch(e){}return r;};}
  window.__banim={state:function(){var z=game&&game.boss;return z&&z._ba?{m:z._ba.m,f:z._ba.f,p:z._ba.p,key:z._ba.key,spd:z._ba.spd}:null;},on:function(v){BANIM.on=v?1:0;},load:banimLoad,ok:BANIM.ok};
})();
