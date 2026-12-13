/* v24.5 shop: skins are no longer all freely buyable.
   - DIARIA: 4 skins + daily gift + pass XP, refreshed at local midnight.
   - SEMANAL: 2 featured skins (-30%), a bundle of both (-45%) and an Epic chest deal, refreshed on Monday.
   - COLECCIÓN: every skin can be previewed and equipped, but bought only while it is in today's or this week's rotation.
   Rotations are seeded from the date (same result offline, on every reload and on every device) and stored once per period in PROF.shop,
   so buying one does not reroll the others. Wajallo skins only appear once he is unlocked; level / Capítulo 2 / chest-only skins have no gem
   price, so they never rotate. Chest pieces keep completing skins as before.
   - GEMAS: real-money-style packs. The web PWA cannot take payments: a pack opens a "Google Play version" dialog and NEVER grants gems.
     A billing provider plugs into BZ_BILLING.provider later; the only entry point is BZ_BILLING.purchase(packId). */
var SHOP5={tabs:[["⭐","DIARIA"],["🔥","SEMANAL"],["👕","COLECCIÓN"],["🎁","COFRES"],["💎","GEMAS"]],gem:null,gemT:0,pg:0};
var SHOP5_DW={comun:6,rara:5,epica:3,mitica:2,legendaria:1},SHOP5_WW={comun:0,rara:1,epica:4,mitica:4,legendaria:3};
var SHOP5_WCHEST={r:"epico",cur:"gems",p:60,full:90};
var GEM_PACKS=[
  {id:"gems_80",n:80,b:0,eur:"0,99 €",sku:"bz_gems_80"},
  {id:"gems_500",n:500,b:50,eur:"4,99 €",sku:"bz_gems_500"},
  {id:"gems_1200",n:1200,b:200,eur:"9,99 €",sku:"bz_gems_1200",tag:"POPULAR"},
  {id:"gems_2500",n:2500,b:500,eur:"19,99 €",sku:"bz_gems_2500"},
  {id:"gems_6500",n:6500,b:1500,eur:"49,99 €",sku:"bz_gems_6500",tag:"MEJOR VALOR"}];
function weekStart(d){d=d||new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()-((d.getDay()+6)%7));}
function weekKey(d){return "w"+dayKey(weekStart(d));}
function untilMonday(){var d=new Date(),w=weekStart(d),n=new Date(w.getFullYear(),w.getMonth(),w.getDate()+7);return (n-d)/1000;}
function shop5Pool(){var wj=typeof wjUnlocked==="function"?wjUnlocked():1;var pf=typeof pfUnlocked==="function"?pfUnlocked():1;return gemSkins().filter(function(q){return (q.hero!=="wajallo"||wj)&&(q.hero!=="capitanpf"||pf);});}
/* weighted order without replacement (key = u^(1/w)), unowned first; one per hero while possible */
function shop5Pick(seed,n,W){var rnd=shopRng(seed),pool=shop5Pool(),L=[],i;
  for(i=0;i<pool.length;i++){var w=W[pool[i].s.rar]||0,u=rnd();if(w>0)L.push({hero:pool[i].hero,id:pool[i].s.id,k:Math.pow(u,1/w)});}
  L.sort(function(a,b){return b.k-a.k||(a.hero+a.id<b.hero+b.id?-1:1);});
  var own=function(o){return !!PROF.own["skin:"+o.hero+":"+o.id];},out=[],heroes={};
  [function(o){return !own(o)&&!heroes[o.hero];},function(o){return !own(o);},function(){return true;}].forEach(function(ok){
    for(var j=0;j<L.length&&out.length<n;j++){var o=L[j];if(out.indexOf(o)>=0||!ok(o))continue;out.push(o);heroes[o.hero]=1;}});
  return out.map(function(o){return {hero:o.hero,id:o.id};});}
function shop5Daily(){var S=PROF.shop,k=dayKey();
  if(!S.d5||S.d5.k!==k||!S.d5.o){var o=shop5Pick("bzd"+k,4,SHOP5_DW),bi=0;
    o.forEach(function(q,i){if(RAR[skinDef(q.hero,q.id).rar].o>RAR[skinDef(o[bi].hero,o[bi].id).rar].o)bi=i;});if(o[bi])o[bi].disc=20;
    S.d5={k:k,o:o};profSave();}
  return S.d5.o;}
function shop5Weekly(){var S=PROF.shop,k=weekKey();
  if(!S.w5||S.w5.k!==k||!S.w5.o){var o=shop5Pick("bzw"+k,2,SHOP5_WW);o.forEach(function(q){q.disc=30;});S.w5={k:k,o:o,chest:0};profSave();}
  return S.w5.o;}
/* where (if anywhere) a skin can be bought right now: {src:"d"|"w",disc} */
function shop5Where(hero,id){var d=shop5Daily(),w=shop5Weekly(),i,best=null;
  for(i=0;i<d.length;i++)if(d[i].hero===hero&&d[i].id===id)best={src:"d",disc:d[i].disc||0};
  for(i=0;i<w.length;i++)if(w[i].hero===hero&&w[i].id===id&&(!best||w[i].disc>best.disc))best={src:"w",disc:w[i].disc};
  return best;}
function shop5Bundle(){var w=shop5Weekly();if(w.length<2)return null;var a=w[0],b=w[1];
  if(PROF.own["skin:"+a.hero+":"+a.id]||PROF.own["skin:"+b.hero+":"+b.id])return {items:w,done:1,p:0,full:0};
  var full=skinPrice(a.hero,a.id,0)+skinPrice(b.hero,b.id,0);return {items:w,p:Math.round(full*0.55/5)*5,full:full};}

/* ---------- billing hook (Play Store build plugs a provider in; the web has none) ---------- */
var BZ_BILLING={provider:null,
  available:function(){try{return !!(this.provider&&this.provider.ready&&this.provider.ready());}catch(e){return false;}},
  /* the ONLY purchase entry point. Without a provider it just shows the "coming with Google Play" dialog. */
  purchase:function(packId){var p=null;for(var i=0;i<GEM_PACKS.length;i++)if(GEM_PACKS[i].id===packId)p=GEM_PACKS[i];
    if(!p)return Promise.resolve({ok:false,reason:"pack"});
    if(!this.available()){SHOP5.gem={p:p,st:"web"};SHOP5.gemT=MENU.t||0;return Promise.resolve({ok:false,reason:"unavailable"});}
    SHOP5.gem={p:p,st:"wait"};SHOP5.gemT=MENU.t||0;
    return Promise.resolve(this.provider.purchase(p.sku)).then(function(res){var g=bzGrantVerified(p,res);SHOP5.gem={p:p,st:g.ok?"ok":"fail"};SHOP5.gemT=MENU.t||0;return g;},
      function(){SHOP5.gem={p:p,st:"fail"};SHOP5.gemT=MENU.t||0;return {ok:false,reason:"error"};});}};
/* grants only a provider-verified purchase, once per purchase token */
function bzGrantVerified(p,res){if(!res||!res.ok||!res.verified||!res.token)return {ok:false,reason:"unverified"};
  PROF.shop.tok=PROF.shop.tok||{};if(PROF.shop.tok[res.token])return {ok:false,reason:"dup"};
  PROF.shop.tok[res.token]=1;gemsAdd(p.n+p.b,"compra");profSave();try{sfx("cx_gem");}catch(e){}return {ok:true,n:p.n+p.b};}

/* ---------- drawing ---------- */
function shop5Tag(x,y,txt,col){ctx.save();ctx.font="900 9px system-ui";var w=ctx.measureText(txt).width+12;ctx.fillStyle=col;roundRect(ctx,x-w/2,y-8,w,16,8);ctx.fill();ctx.restore();mText(txt,x,y,9,"#140a1c","center","900",0);}
function shop5Card(x,y,w,h,q,hit,ent,tag,tagCol){drawShopSkinCard(x,y,w,h,q.hero,q.id,q.disc||0,hit,q,ent);if(tag)shop5Tag(x+w/2,y+h*0.86-2,tag,tagCol||"#ffd54f");mHit(hit,x,y,w,h,q);}
function shop5Gems(x,y,w,h,k){var n=[1,3,6,10,15][k],rows=[[1],[1,2],[1,2,3],[1,2,3,4],[1,2,3,4,5]][k],sz=Math.min(w*0.26,h*0.36)*(k<2?1.25:k<3?1.05:0.9),cx=x+w/2,by=y+h;
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.35+k*0.08;var gR=w*(0.45+k*0.06);ctx.drawImage(glowSpr("#4dd0e1"),cx-gR,by-gR*1.1,gR*2,gR*1.3);ctx.restore();
  var row=rows.length-1,c=0;for(var r=0;r<rows.length&&c<n;r++){var cnt=rows[rows.length-1-r],yy=by-sz*0.45-r*sz*0.42;
    for(var j=0;j<cnt&&c<n;j++,c++)gxIcon("g",cx+(j-(cnt-1)/2)*sz*0.62,yy,sz,j*0.37+r,0);}}
function drawShop(){
  menuBg(0.45);mBack();mTitle("Tienda");drawTopBar();
  var s=layout.safe,t=MENU.t||0,x0=s.l+12,gw=SW-s.l-s.r-24,y0=s.t+48,i,TB=SHOP5.tabs,nt=TB.length;
  if(SHOP.tab==null||SHOP.tab>=nt)SHOP.tab=0;
  var tw=Math.min(130,(gw-8*(nt-1))/nt);
  for(i=0;i<nt;i++){mButton("sh_tab"+i,SW/2-(tw*nt+8*(nt-1))/2+i*(tw+8),y0,tw,28,TB[i][1],TB[i][0],SHOP.tab===i?(i===4?"teal":"red"):"dark",{fs:11});}
  if(PROF.shop.gift!==dayKey())drawBadgeDot(SW/2-(tw*nt+8*(nt-1))/2+tw-6,y0+2,1);
  var cy=y0+38,ch=SH-s.b-8-cy,ent=function(j){return clamp((t-MENU.enterT)*4-j*0.2,0,1);};
  if(SHOP.tab===0){
    var D=shop5Daily(),lw=gw*0.7,cw=(lw-24)/4,cardH=Math.min(ch-18,220);
    mText("ROTACIÓN DIARIA",x0+4,cy+6,12,"#ffe08a","left","900",3);mText("⏱ Nuevas en "+fmtLeft(untilMidnight()),x0+lw,cy+6,9.5,"#cfc6df","right","800",2.2);
    for(i=0;i<D.length;i++)shop5Card(x0+i*(cw+8),cy+16,cw,cardH,D[i],"sh5_d"+i,ent(i),D[i].disc?"OFERTA":null,"#ff8a80");
    var rx=x0+lw+12,rw=gw-lw-12,gh=Math.min(70,ch*0.32),free=PROF.shop.gift!==dayKey();
    ctx.save();ctx.globalAlpha=ent(4);mPanel(rx,cy,rw,gh,12,0.92);ctx.restore();
    mText("REGALO DIARIO",rx+10,cy+gh*0.3,10.5,"#ffe08a","left","900",2.5);mText("+"+GEM.giftCoins+" 🪙  +"+GEM.gift+" 💎",rx+10,cy+gh*0.62,10.5,"#fff","left","800",2.5);
    if(free){mButton("sh_gift",rx+rw-70,cy+gh/2-14,62,28,"GRATIS",null,"green",{fs:11,shine:1});drawBadgeDot(rx+rw-10,cy+gh/2-14,1);}
    else mText("✔ "+fmtLeft(untilMidnight()),rx+rw-8,cy+gh*0.82,8.5,"#b0a8c0","right","800",2);
    var left=PROF.shop.xpDay===dayKey()?SHOP_XP.max-PROF.shop.xpN:SHOP_XP.max,oy=cy+gh+8,oh=Math.min(ch-gh-8,cardH+16-gh-8);
    ctx.save();ctx.globalAlpha=ent(5);mPanel(rx,oy,rw,oh,12,0.92);ctx.restore();
    mText("🎖️",rx+rw/2,oy+oh*0.3,30,"#fff","center","700",0);mText("+"+SHOP_XP.n+" XP de pase",rx+rw/2,oy+oh*0.58,11,"#80d8ff","center","900",2.5);mText("Quedan "+left+" hoy",rx+rw/2,oy+oh*0.7,9,"#cfc6df","center","800",2);
    mButton("sh_xp",rx+10,oy+oh-34,rw-20,26,"🪙 "+SHOP_XP.p,null,left>0&&PROF.coins>=SHOP_XP.p?"gold":"grey",{fs:12});
  }else if(SHOP.tab===1){
    var W=shop5Weekly(),B=shop5Bundle(),lw2=gw*0.5,cw2=(lw2-8)/2,cH=Math.min(ch-18,220);
    mText("DESTACADO DE LA SEMANA",x0+4,cy+6,12,"#ff9e80","left","900",3);mText("⏱ Cambia en "+fmtLeft(untilMonday()),x0+gw,cy+6,9.5,"#cfc6df","right","800",2.2);
    for(i=0;i<W.length;i++)shop5Card(x0+i*(cw2+8),cy+16,cw2,cH,W[i],"sh5_w"+i,ent(i),"-30% SEMANA","#ff9e80");
    var bx=x0+lw2+12,bw=gw-lw2-12,bh=(cH-8)*0.58,k=mPressK("sh5_bund");
    ctx.save();ctx.globalAlpha=ent(2);ctx.translate(bx+bw/2,cy+16+bh/2);ctx.scale(k,k);ctx.translate(-bw/2,-bh/2);
    var g=ctx.createLinearGradient(0,0,bw,bh);g.addColorStop(0,"rgba(90,30,60,0.97)");g.addColorStop(1,"rgba(30,12,40,0.97)");ctx.fillStyle=g;roundRect(ctx,0,0,bw,bh,12);ctx.fill();
    ctx.strokeStyle="#ff9e80";ctx.lineWidth=2;roundRect(ctx,1,1,bw-2,bh-2,12);ctx.stroke();
    if(B){for(i=0;i<2;i++){var im=skinFull(B.items[i].hero,B.items[i].id);if(im){var ih=bh*0.78,iw=ih*im.width/im.height;ctx.drawImage(im,bw*0.2+i*bw*0.2-iw/2,bh*0.9-ih,iw,ih);}}
      mText("PACK SEMANAL",bw*0.62,bh*0.2,13,"#ffe08a","left","900",3);mText("Los 2 aspectos",bw*0.62,bh*0.38,10,"#fff","left","800",2);
      if(B.done)mText("✔ Ya tienes alguno",bw*0.62,bh*0.62,10,"#b9f6ca","left","900",2);
      else{mText("💎 "+B.full,bw*0.62,bh*0.56,9.5,"#b0bec5","left","800",0);ctx.strokeStyle="#ff5252";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bw*0.62,bh*0.56);ctx.lineTo(bw*0.62+44,bh*0.56);ctx.stroke();
        ctx.fillStyle=PROF.gems>=B.p?"rgba(0,151,167,0.95)":"rgba(60,60,72,0.95)";roundRect(ctx,bw*0.6,bh*0.66,bw*0.36,22,11);ctx.fill();mText("💎 "+B.p,bw*0.78,bh*0.66+11,12,"#fff","center","900",2.5);
        ctx.save();ctx.translate(bw-24,16);ctx.rotate(0.25);ctx.fillStyle="#ff5252";roundRect(ctx,-22,-9,44,18,6);ctx.fill();mText("-45%",0,0,10,"#fff","center","900",0);ctx.restore();}}
    ctx.restore();if(B&&!B.done)mHit("sh5_bund",bx,cy+16,bw,bh,0);
    var wy=cy+16+bh+8,wh=cH-bh-8,got=PROF.shop.w5&&PROF.shop.w5.chest,k2=mPressK("sh5_wch"),ci=chestImg("epico",0);
    ctx.save();ctx.globalAlpha=ent(3);ctx.translate(bx+bw/2,wy+wh/2);ctx.scale(k2,k2);ctx.translate(-bw/2,-wh/2);mPanel(0,0,bw,wh,12,0.95);
    if(ci){var c2=wh*0.85,c2h=c2*ci.height/ci.width;ctx.drawImage(ci,10,wh/2-c2h/2,c2,c2h);}
    mText("Cofre Épico · oferta semanal",wh+8,wh*0.3,10.5,"#d1b3ff","left","900",2.5);
    if(got)mText("✔ Comprado esta semana",wh+8,wh*0.66,10,"#b9f6ca","left","900",2);
    else{mText("💎 "+SHOP5_WCHEST.full,wh+8,wh*0.66,9.5,"#b0bec5","left","800",0);ctx.strokeStyle="#ff5252";ctx.beginPath();ctx.moveTo(wh+8,wh*0.66);ctx.lineTo(wh+40,wh*0.66);ctx.stroke();
      ctx.fillStyle=PROF.gems>=SHOP5_WCHEST.p?"rgba(0,151,167,0.95)":"rgba(60,60,72,0.95)";roundRect(ctx,bw-96,wh/2-2,86,22,11);ctx.fill();mText("💎 "+SHOP5_WCHEST.p,bw-53,wh/2+9,12,"#fff","center","900",2.5);}
    ctx.restore();if(!got)mHit("sh5_wch",bx,wy,bw,wh,0);
  }else if(SHOP.tab===2){
    var hero=SHOP.hero||selectedHero||"classic",HL=HEROES,hb=Math.min(112,(gw-8*(HL.length-1))/HL.length);
    for(i=0;i<HL.length;i++){var H=HL[i],on=H.id===hero,hx=SW/2-(hb*HL.length+8*(HL.length-1))/2+i*(hb+8),kk=mPressK("sh_hero"+i),lock=(H.id==="wajallo"&&typeof wjUnlocked==="function"&&!wjUnlocked())||(H.id==="capitanpf"&&typeof pfUnlocked==="function"&&!pfUnlocked());
      ctx.save();ctx.translate(hx+hb/2,cy+15);ctx.scale(kk,kk);ctx.translate(-hb/2,-15);ctx.fillStyle=on?"rgba(255,213,79,0.22)":"rgba(255,255,255,0.07)";roundRect(ctx,0,0,hb,30,10);ctx.fill();
      ctx.strokeStyle=on?"#ffd54f":"rgba(255,255,255,0.2)";ctx.lineWidth=on?2:1.2;roundRect(ctx,0,0,hb,30,10);ctx.stroke();
      var th=skinThumb(H.id,"orig",26);if(th)ctx.drawImage(th,3,2,26,26);
      var gl=SKINS[H.id].filter(function(q){return q.gem;}),own=gl.filter(function(q){return PROF.own["skin:"+H.id+":"+q.id];}).length;
      mText(H.name,34,11,10,"#fff","left","900",2.2);mText(lock?"🔒":own+"/"+gl.length,34,22,8.5,"#80deea","left","800",2);ctx.restore();mHit("sh_hero"+i,hx,cy,hb,30,H.id);}
    var list=SKINS[hero].filter(function(q){return q.gem;}),per=6,pages=Math.max(1,Math.ceil(list.length/per));if(SHOP5.pg>=pages)SHOP5.pg=0;
    var sub=list.slice(SHOP5.pg*per,SHOP5.pg*per+per),n=sub.length,cw3=Math.min(128,(gw-60-(n-1)*8)/Math.max(1,n)),ty=cy+38,th3=Math.min(ch-50,215),sx0=SW/2-(n*cw3+(n-1)*8)/2;
    for(i=0;i<n;i++){var q={hero:hero,id:sub[i].id},wh5=shop5Where(hero,sub[i].id),own2=!!PROF.own["skin:"+hero+":"+sub[i].id],xx=sx0+i*(cw3+8);
      q.disc=wh5?wh5.disc:0;drawShopSkinCard(xx,ty,cw3,th3,hero,sub[i].id,q.disc,"sh5_c"+i,q,ent(i));mHit("sh5_c"+i,xx,ty,cw3,th3,q);
      if(!own2&&!wh5){ctx.save();ctx.globalAlpha=0.94*ent(i);ctx.fillStyle="rgba(20,14,30,1)";roundRect(ctx,xx+6,ty+th3-26,cw3-12,22,10);ctx.fill();ctx.restore();mText("🔄 Fuera de tienda",xx+cw3/2,ty+th3-15,9.5,"#cfc6df","center","900",2);}
      else if(!own2)shop5Tag(xx+cw3/2,ty+th3*0.86-2,wh5.src==="d"?"HOY":"ESTA SEMANA",wh5.src==="d"?"#ffd54f":"#ff9e80");}
    if(pages>1){mButton("sh5_pgp",x0,ty+th3/2-18,30,36,"‹",null,"dark",{fs:16});mButton("sh5_pgn",x0+gw-30,ty+th3/2-18,30,36,"›",null,"dark",{fs:16});mText((SHOP5.pg+1)+"/"+pages,SW/2,ty+th3+10,9,"#cfc6df","center","800",2);}
    else mText("Los aspectos se compran cuando salen en la rotación DIARIA o SEMANAL · 🧩 las piezas de cofre siguen valiendo",SW/2,ty+th3+10,9,"#b2ebf2","center","800",2);
  }else if(SHOP.tab===3){
    var cards=SHOP_CHESTS.length,cwc=Math.min(170,(gw-(cards-1)*10)/cards),h4=Math.min(ch-24,210),sxc=SW/2-(cards*cwc+(cards-1)*10)/2;
    for(i=0;i<cards;i++)drawShopChestCard(sxc+i*(cwc+10),cy,cwc,h4,SHOP_CHESTS[i],i,ent(i));
    mText("💎 Gemas: misiones, pase, logros, cofres… o en la pestaña GEMAS (versión Google Play)",SW/2,cy+h4+14,9.5,"#b2ebf2","center","800",2.2);
  }else{
    var np=GEM_PACKS.length,pw=Math.min(150,(gw-(np-1)*8)/np),ph=Math.min(ch-26,220),px0=SW/2-(np*pw+(np-1)*8)/2;
    mText("COMPRAR GEMAS",x0+4,cy+4,12,"#80deea","left","900",3);
    for(i=0;i<np;i++){var P=GEM_PACKS[i],xx2=px0+i*(pw+8),yy2=cy+14,kp=mPressK("sh5_gp"+i),e2=ent(i),best=P.tag==="MEJOR VALOR";
      ctx.save();ctx.globalAlpha=e2;ctx.translate(xx2+pw/2,yy2+ph/2+(1-e2)*24);ctx.scale(kp,kp);ctx.translate(-pw/2,-ph/2);
      var gg=ctx.createLinearGradient(0,0,0,ph);gg.addColorStop(0,best?"rgba(60,40,90,0.98)":"rgba(18,48,66,0.98)");gg.addColorStop(1,"rgba(8,16,28,0.98)");ctx.fillStyle=gg;roundRect(ctx,0,0,pw,ph,12);ctx.fill();
      ctx.save();roundRect(ctx,0,0,pw,ph,12);ctx.clip();shop5Gems(0,ph*0.08,pw,ph*0.5,i);ctx.restore();
      mText(fmtN(P.n),pw/2,ph*0.66,18,"#fff","center","900",3.5);
      mText(P.b?"+"+fmtN(P.b)+" de regalo":"gemas",pw/2,ph*0.76,9.5,P.b?"#b9f6ca":"#b2ebf2","center","900",2);
      ctx.fillStyle="rgba(0,151,167,0.95)";roundRect(ctx,10,ph-30,pw-20,22,11);ctx.fill();mText(P.eur,pw/2,ph-19,12.5,"#fff","center","900",2.5);
      ctx.strokeStyle=best?"#ffd54f":P.tag?"#ff80ab":"rgba(128,222,234,0.7)";ctx.lineWidth=P.tag?3:1.6;roundRect(ctx,1,1,pw-2,ph-2,12);ctx.stroke();
      ctx.restore();
      if(P.tag)shop5Tag(xx2+pw/2,yy2+2,P.tag,best?"#ffd54f":"#ff80ab");
      mHit("sh5_gp"+i,xx2,yy2,pw,ph,P.id);}
    mText("Precios de referencia de la versión de Google Play · en la web no se puede pagar nada",SW/2,cy+ph+24,9,"#b2ebf2","center","800",2);
  }
  if(SHOP.buy)drawShopBuy();
  if(SHOP5.gem)shop5GemDlg();
}
function shop5GemDlg(){var G=SHOP5.gem,u=clamp(((MENU.t||0)-SHOP5.gemT)/0.22,0,1),e=1-Math.pow(1-u,3),s=layout.safe,P=G.p;
  ctx.fillStyle="rgba(6,4,12,"+(0.78*e)+")";ctx.fillRect(0,0,SW,SH);mHit("sh5_gx",0,0,SW,SH);
  var w=Math.min(470,SW-s.l-s.r-40),h=Math.min(SH-s.t-s.b-30,236),x=(SW-w)/2,y=(SH-h)/2+(1-e)*30;
  ctx.save();ctx.globalAlpha=e;mPanel(x,y,w,h,16,0.98);
  ctx.save();roundRect(ctx,x,y,w*0.34,h,16);ctx.clip();shop5Gems(x,y+20,w*0.34,h*0.6,GEM_PACKS.indexOf(P));ctx.restore();
  var tx=x+w*0.36;mText(fmtN(P.n+P.b)+" gemas",tx,y+34,20,"#80deea","left","900",4);mText(P.eur+(P.b?" · incluye +"+fmtN(P.b)+" de regalo":""),tx,y+58,10.5,"#fff","left","800",2.5);
  var L=G.st==="wait"?["Conectando con Google Play…"]:G.st==="ok"?["¡Compra completada! Gemas añadidas."]:G.st==="fail"?["La compra no se ha completado.","No se te ha cobrado nada."]:
    ["Las compras de gemas llegarán con la versión","de Block Z en Google Play (Google Play Billing).","En la web no se cobra nada ni se pueden comprar."];
  for(var i=0;i<L.length;i++)mText(L[i],tx,y+88+i*16,10,"#cfc6df","left","700",2);
  mButton("sh5_gok",x+w-130,y+h-50,114,36,"Entendido",null,"teal",{fs:13,shine:1});
  ctx.restore();}

/* ---------- input ---------- */
(function(){var _ma=menuAction;menuAction=function(h){var id=h.id;function ok(){try{sfx("click");}catch(e){}}
  if(game.state==="shop"&&!SHOP.buy){
    if(SHOP5.gem){if(id==="sh5_gok"||id==="sh5_gx"){ok();SHOP5.gem=null;}return;}
    if(/^sh_tab\d$/.test(id)){ok();SHOP.tab=+id.slice(6);SHOP5.pg=0;MENU.enterT=MENU.t;return;}
    if(/^sh_hero\d$/.test(id)){ok();SHOP.hero=h.data;SHOP5.pg=0;MENU.enterT=MENU.t;return;}
    if(id==="sh5_pgp"||id==="sh5_pgn"){ok();var L=SKINS[SHOP.hero||selectedHero||"classic"].filter(function(q){return q.gem;}),pg=Math.max(1,Math.ceil(L.length/6));SHOP5.pg=(SHOP5.pg+(id==="sh5_pgn"?1:pg-1))%pg;MENU.enterT=MENU.t;return;}
    if(/^sh5_gp\d$/.test(id)){ok();BZ_BILLING.purchase(h.data);return;}
    if(id==="sh5_bund"){var B=shop5Bundle();if(!B||B.done)return;ok();SHOP.buy={kind:"bundle",items:B.items,cur:"gems",p:B.p};SHOP.buyT=MENU.t;return;}
    if(id==="sh5_wch"){if(PROF.shop.w5&&PROF.shop.w5.chest)return;ok();SHOP.buy={kind:"chest",r:SHOP5_WCHEST.r,cur:"gems",p:SHOP5_WCHEST.p,w5:1};SHOP.buyT=MENU.t;return;}
    if(/^sh5_[dwc]\d$/.test(id)){var q=h.data;if(!q)return;skinWarm(q.hero,q.id);
      if(PROF.own["skin:"+q.hero+":"+q.id]){ok();PROF.eq.skin[q.hero]=q.id;profSave();menuToast("👕 "+skinDef(q.hero,q.id).name+" equipado en "+p21HeroName(q.hero),"#ff80ab");return;}
      var wh=shop5Where(q.hero,q.id);
      if(!wh){try{sfx("hurt");}catch(e){}MENU.previewSkin={hero:q.hero,id:q.id};menuToast("🔄 Hoy no está en la tienda: mira la rotación DIARIA y SEMANAL","#cfc6df");return;}
      ok();SHOP.buy={kind:"skin",hero:q.hero,id:q.id,cur:"gems",p:skinPrice(q.hero,q.id,wh.disc),offer:null};SHOP.buyT=MENU.t;return;}
    if(/^sh_(off|sk)\d$/.test(id))return; /* old free-buy entry points are gone */
  }
  return _ma(h);};})();
(function(){var _db=drawShopBuy;drawShopBuy=function(){var B=SHOP.buy;if(!B||B.kind!=="bundle")return _db.apply(this,arguments);
  var u=clamp((MENU.t-SHOP.buyT)/0.22,0,1),e=1-Math.pow(1-u,3),s=layout.safe;ctx.fillStyle="rgba(6,4,12,"+(0.75*e)+")";ctx.fillRect(0,0,SW,SH);mHit("ov_buy_bg",0,0,SW,SH);
  var w=Math.min(460,SW-s.l-s.r-40),h=Math.min(SH-s.t-s.b-30,250),x=(SW-w)/2,y=(SH-h)/2+(1-e)*30,can=PROF.gems>=B.p,i;
  ctx.save();ctx.globalAlpha=e;mPanel(x,y,w,h,16,0.98);
  for(i=0;i<2;i++){var im=skinFull(B.items[i].hero,B.items[i].id);if(im){var ih=h-50,iw=ih*im.width/im.height;ctx.drawImage(im,x+40+i*90-iw/2,y+h-24-ih,iw,ih);}}
  var tx=x+w*0.5;mText("Pack Semanal",tx,y+36,20,"#ffe08a","left","900",4);
  for(i=0;i<2;i++){var d=skinDef(B.items[i].hero,B.items[i].id);mText("• "+d.name+" ("+p21HeroName(B.items[i].hero)+")",tx,y+64+i*16,10,rarCol(d.rar),"left","900",2);}
  mButton("ov_buy_no",x+w-200,y+h-50,86,36,"Cancelar",null,"dark",{fs:12});
  if(can)mButton("ov_buy_yes",x+w-106,y+h-50,100,36,"💎 "+fmtN(B.p),null,"teal",{fs:14,shine:1});
  else{mButton("ov_buy_no2",x+w-106,y+h-50,100,36,"💎 "+fmtN(B.p),null,"grey",{fs:14});mText("Te faltan "+fmtN(B.p-PROF.gems)+" 💎",x+w-56,y+h-60,9.5,"#ff8a80","center","900",2);}
  ctx.restore();};})();
(function(){var _bc=shopBuyConfirm;shopBuyConfirm=function(){var B=SHOP.buy;if(!B)return;
  if(B.kind==="skin"&&!shop5Where(B.hero,B.id)){SHOP.buy=null;try{sfx("hurt");}catch(e){}return;} /* rotation changed while the dialog was open */
  if(B.kind==="bundle"){var Bn=shop5Bundle();if(!Bn||Bn.done||PROF.gems<Bn.p){try{sfx("hurt");}catch(e){}return;}
    PROF.gems-=Bn.p;PROF.gemLog.gasto_skin=(PROF.gemLog.gasto_skin|0)+Bn.p;SHOP.buy=null;var rw=[];
    Bn.items.forEach(function(q){PROF.own["skin:"+q.hero+":"+q.id]=1;PROF.newSkin[q.hero]=1;delete PROF.pieces[q.hero+":"+q.id];skinWarm(q.hero,q.id);rw.push({k:"skin",hero:q.hero,id:q.id});});
    profSave();checkAchievements(1);giftOpenStart(rw);return;}
  var w5=B.kind==="chest"&&B.w5;if(w5&&PROF.shop.w5&&PROF.shop.w5.chest){SHOP.buy=null;return;}
  var had=B.cur==="gems"?PROF.gems:PROF.coins;_bc.apply(this,arguments);
  if(w5&&(B.cur==="gems"?PROF.gems:PROF.coins)<had){PROF.shop.w5.chest=1;profSave();}};})();
window.__shop5={daily:function(){return shop5Daily();},weekly:function(){return shop5Weekly();},bundle:function(){return shop5Bundle();},where:shop5Where,pool:function(){return shop5Pool().length;},
  packs:GEM_PACKS,billing:BZ_BILLING,pick:shop5Pick,weekKey:weekKey};
