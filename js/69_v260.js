/* v26.0 — NIVELES, FICHAS DE PODER, GADGETS, HABILIDADES ESTELARES E HIPERCARGAS (t217u + t218u).
   - Every hero has a level 1..10 (PROF.v26.lv). Level 1 = the old baseline; each level multiplies the hero's HP and ALL the
     damage he deals (attack, Super, gadgets) by V26_MUL[lv-1] (L10 = x1.65). Rescued allies use their own hero level.
   - Level-ups cost that hero's Fichas de poder (PROF.v26.tok[hero]) + coins (V26_COST). Fichas drop at the end of every run
     (for the hero you played), from chests (random unlocked hero) and can be bought in small packs in TIENDA > HABILIDADES.
     Public API for v26.1 (pass / new chests): bzGrantTokens(hero,n,why), bzRollTokenReward(src,opts), bzTokenLabel(w).
   - Per hero: 2 gadgets (from L6, equip 1, 3 uses per round, 6 s cooldown), 2 star powers (from L8, equip 1, passive) and
     1 hypercharge (from L10: meter fills with damage and Supers; when full, 5 s of hypercharged Super + speed/damage/shield).
   - UI: TIENDA tab «HABILIDADES», hero screen tab «HABILIDADES», level header with token bar on ESTADÍSTICAS, level badges
     on the hero strip, glass lock cards (never speech bubbles), in-match gadget + hypercharge buttons beside the Super.
   Save: PROF.v26 is new; nothing else in the profile is touched. The welcome gift is claimed by hand (never auto-added). */
var V26_MUL=[1,1.06,1.12,1.19,1.26,1.33,1.40,1.48,1.56,1.65];
var V26_COST=[null,null,{t:20,c:40},{t:30,c:70},{t:50,c:120},{t:80,c:190},{t:130,c:290},{t:210,c:430},{t:340,c:620},{t:550,c:880},{t:800,c:1250}]; /* index = level you reach */
var V26_PRICE={g:{c:600,g:40,lv:6},s:{c:1200,g:80,lv:8},h:{c:2500,g:160,lv:10}};
var V26_KIND={g:{n:"GADGET",col:"#3ddc84",col2:"#0b7a3e"},s:{n:"HABILIDAD ESTELAR",col:"#ffd23f",col2:"#a86400"},h:{n:"HIPERCARGA",col:"#c86bff",col2:"#4a0f8f"}};
var V26_PACK=[{id:"tp_c",n:25,cur:"coins",p:150,max:3},{id:"tp_g",n:100,cur:"gems",p:30,max:0}];
var V26_GIFT={coins:300,tok:20};
var V26_GADGET_USES=3,V26_GADGET_CD=6,V26_HYPER_T=5;
var V26_AB={
 classic:{g:[{id:"eric_flash",n:"Granada cegadora",d:"Lanza una granada al zombi más cercano: explota en área y los deja aturdidos 2 s.",ic:"grenade"},
            {id:"eric_mag",n:"Cargador ampliado",d:"Durante 4 s dispara un 60 % más rápido.",ic:"mag"}],
          s:[{id:"eric_eye",n:"Ojo de halcón",d:"+15 % de daño a los zombis que están lejos.",ic:"eye"},
            {id:"eric_pockets",n:"Bolsillos llenos",d:"El Cañonazo se carga un 20 % más rápido.",ic:"clock"}],
          h:{id:"eric_hc",n:"Cañonazo Supremo",d:"El Cañonazo dispara balas gigantes que hacen más del doble de daño, en un abanico más ancho.",ic:"fan"}},
 trueno:{g:[{id:"tro_pulse",n:"Pulso estático",d:"Descarga a tu alrededor: daña y frena 1,5 s a los zombis cercanos.",ic:"pulse"},
            {id:"tro_rod",n:"Pararrayos",d:"Clava un pararrayos 5 s que electrocuta al zombi más cercano cada medio segundo.",ic:"rod"}],
          s:[{id:"tro_surge",n:"Sobretensión",d:"Cada 5.º golpe hace el doble de daño.",ic:"bolt2"},
            {id:"tro_rubber",n:"Aislante",d:"Recibe un 15 % menos de daño.",ic:"shieldbolt"}],
          h:{id:"tro_hc",n:"Tormenta Perfecta",d:"Con el láser caen rayos del cielo sobre los zombis durante 3 s.",ic:"storm"}},
 mr:{g:[{id:"mr_smoke",n:"Bomba de humo",d:"Desaparece en el humo: 1,5 s invulnerable y +40 % de velocidad 3 s.",ic:"smoke"},
        {id:"mr_ring",n:"Corona de cuchillas",d:"Lanza 10 cuchillos en círculo que dañan a todos los que te rodean.",ic:"ring"}],
     s:[{id:"mr_finish",n:"Remate",d:"+25 % de daño a los zombis con menos de la mitad de vida.",ic:"skull"},
        {id:"mr_ghost",n:"Paso fantasma",d:"Cada baja le da +20 % de velocidad durante 2 s.",ic:"boot"}],
     h:{id:"mr_hc",n:"Infierno de Acero",d:"Los cuchillos en llamas salen en tres direcciones: 360°.",ic:"knives"}},
 gompa:{g:[{id:"gompa_shake",n:"Batido de proteínas",d:"Se bebe un batido y recupera el 30 % de la vida.",ic:"shake"},
           {id:"gompa_stomp",n:"Pisotón sísmico",d:"Golpea el suelo: una onda daña y aparta a todos los cercanos.",ic:"stomp"}],
        s:[{id:"gompa_steel",n:"Músculos de acero",d:"Con menos de la mitad de vida recibe un 20 % menos de daño.",ic:"dumbbell"},
           {id:"gompa_pump",n:"Bombeo",d:"Si pasa 3 s sin recibir daño, recupera un 2 % de vida por segundo.",ic:"heart"}],
        h:{id:"gompa_hc",n:"Coloso Dorado",d:"El Gigante suelta tres ondas expansivas más.",ic:"crown"}},
 neizan:{g:[{id:"neizan_mine",n:"Mina de proximidad",d:"Deja una mina que explota cuando se acerca un zombi.",ic:"mine"},
            {id:"neizan_plate",n:"Placas reactivas",d:"Durante 3 s recibe la mitad de daño.",ic:"plate"}],
         s:[{id:"neizan_lead",n:"Perdigones de plomo",d:"+15 % de daño a los zombis que están cerca.",ic:"pellets"},
            {id:"neizan_armor",n:"Blindaje reforzado",d:"Recibe un 10 % menos de daño.",ic:"armor"}],
         h:{id:"neizan_hc",n:"Minigun Infernal",d:"Cada bala de la minigun salpica fuego a los zombis de al lado.",ic:"minigun"}},
 wajallo:{g:[{id:"wj_kick",n:"Patada voladora",d:"Salta hacia delante: daña y lanza lejos a todo lo que pilla.",ic:"kick"},
             {id:"wj_med",n:"Botiquín militar",d:"Se cura un 25 % de vida y es invulnerable 1 s.",ic:"medkit"}],
          s:[{id:"wj_disc",n:"Disciplina",d:"La Bomba nuclear se carga un 25 % más rápido.",ic:"medal"},
             {id:"wj_iron",n:"Puños de hierro",d:"+20 % de daño a jefes y zombis élite.",ic:"fist"}],
          h:{id:"wj_hc",n:"Lluvia Nuclear",d:"Tras la bomba caen 5 bombas pequeñas sobre los zombis.",ic:"nuke"}},
 capitanpf:{g:[{id:"pf_bread",n:"Migas de pan",d:"Tira pan: las palomas frenan 2,5 s a los zombis de la zona y les picotean.",ic:"bread"},
               {id:"pf_triple",n:"Lanza triple",d:"Lanza 3 lanzas a los 3 zombis más cercanos.",ic:"spears"}],
            s:[{id:"pf_eagle",n:"Ojo de águila",d:"+12 % de alcance.",ic:"scope"},
               {id:"pf_dove",n:"Paloma guardiana",d:"Una paloma bloquea un golpe cada 8 s.",ic:"dove"}],
            h:{id:"pf_hc",n:"Bandada Real",d:"Palomas doradas atacan a los zombis durante 4 s.",ic:"goldbird"}}
};
var V26_HC_COMMON="Durante 5 s: +20 % de velocidad, +15 % de daño y −20 % de daño recibido.";
var V26_BYID={};(function(){for(var h in V26_AB){var A=V26_AB[h];A.g.forEach(function(a,i){a.k="g";a.hero=h;a.i=i;V26_BYID[a.id]=a;});A.s.forEach(function(a,i){a.k="s";a.hero=h;a.i=i;V26_BYID[a.id]=a;});A.h.k="h";A.h.hero=h;A.h.i=0;V26_BYID[A.h.id]=A.h;}})();
function v26List(hero){var A=V26_AB[hero];return A?A.g.concat(A.s,[A.h]):[];}
var V26={card:null,tab:0,fx:[],tasks:[],buffs:[],hyT:0,meter:0,uses:V26_GADGET_USES,cd:0,lvT:-9,lvHero:"",ic:{},st:{gadgets:0,hypers:0,hyperSupers:0,lvUps:0,tokGrants:0},flash:0,pl:null,doveCd:0,lastHurt:0,surge:0,heroShop:null,pack:null};

/* ---------------- profile ---------------- */
function v26HeroIds(){return HEROES.map(function(h){return h.id;});}
function v26HeroOk(id){try{if(id==="wajallo")return typeof wjUnlocked!=="function"||wjUnlocked();if(id==="capitanpf")return typeof pfUnlocked!=="function"||pfUnlocked();}catch(e){}return true;}
function v26P(){if(!PROF)return null;var P=PROF.v26;
  if(!P||typeof P!=="object"){P=PROF.v26={ver:1,lv:{},tok:{},own:{},eq:{},gift:"pending",packDay:"",packN:0,log:{}};}
  if(!P.lv)P.lv={};if(!P.tok)P.tok={};if(!P.own)P.own={};if(!P.eq)P.eq={};if(!P.log)P.log={};
  return P;}
function v26Level(hero){var P=v26P();var l=P&&P.lv[hero]|0;return Math.max(1,Math.min(10,l||1));}
function v26LvMul(lv){return V26_MUL[Math.max(1,Math.min(10,lv|0||1))-1];}
function v26HeroMul(hero){return v26LvMul(v26Level(hero));}
function v26Tok(hero){var P=v26P();return P?(P.tok[hero]|0):0;}
function v26Owns(id){var P=v26P();return !!(P&&P.own[id]);}
function v26Eq(hero,k){var P=v26P(),e=P&&P.eq[hero];var id=e&&e[k];if(id&&v26Owns(id))return id;
  /* first owned one is equipped by default */
  var A=V26_AB[hero];if(!A)return null;if(k==="h")return v26Owns(A.h.id)?A.h.id:null;var L=A[k];for(var i=0;i<L.length;i++)if(v26Owns(L[i].id))return L[i].id;return null;}
function v26NextCost(hero){var lv=v26Level(hero);return lv>=10?null:V26_COST[lv+1];}
/* ---- token API (documented in NOTES; used by v26.1 pass + chests) ---- */
function bzGrantTokens(hero,n,why){var P=v26P();n=Math.round(n)|0;if(!P||n<=0||!V26_AB[hero])return 0;P.tok[hero]=(P.tok[hero]|0)+n;P.log[why||"?"]=(P.log[why||"?"]|0)+n;V26.st.tokGrants+=n;return n;}
/* picks the hero for a token drop: opts.hero wins; else a random unlocked hero, weighted towards the ones that still need fichas */
function bzTokenHero(opts){opts=opts||{};if(opts.hero&&V26_AB[opts.hero])return opts.hero;var L=v26HeroIds().filter(v26HeroOk),W=[],t=0,i;
  for(i=0;i<L.length;i++){var lv=v26Level(L[i]),need=lv>=10?0:Math.max(0,V26_COST[lv+1].t-v26Tok(L[i]));var w=lv>=10?0.2:1+Math.min(2,need/60);W.push(w);t+=w;}
  var r=Math.random()*t;for(i=0;i<L.length;i++){r-=W[i];if(r<=0)return L[i];}return L[0]||"classic";}
/* a reward object {k:"tok",hero,n} the chest/pass UI can show and rewardApply() grants */
var V26_TOKROLL={poco:[12,24],epico:[30,55],asombroso:[80,120],run:[0,0],pass:[20,40],passPlus:[40,80]};
function bzRollTokenReward(src,opts){opts=opts||{};var R=V26_TOKROLL[src]||[10,20],n=opts.n||Math.round(R[0]+Math.random()*(R[1]-R[0]));return {k:"tok",hero:bzTokenHero(opts),n:n,src:src};}
function bzTokenLabel(w){var h=HEROES.filter(function(q){return q.id===w.hero;})[0];return ["⚡","+"+w.n+" fichas","Fichas de poder · "+(h?h.name:w.hero)+" ("+v26Tok(w.hero)+"/"+(v26NextCost(w.hero)?v26NextCost(w.hero).t:"MÁX")+")","#ffb74d"];}
/* tokens for the hero you played, at the end of a run */
function v26RunTokens(round,kills,win){return Math.min(60,Math.round(round*2+kills/25+(win?20:0)));}

/* ---------------- actions (menu) ---------------- */
function v26CanLevel(hero){var c=v26NextCost(hero);if(!c)return {ok:0,why:"max"};if(!v26HeroOk(hero))return {ok:0,why:"lock"};
  if(v26Tok(hero)<c.t)return {ok:0,why:"tok",need:c.t-v26Tok(hero)};if(PROF.coins<c.c)return {ok:0,why:"coins",need:c.c-PROF.coins};return {ok:1,c:c};}
function v26LevelUp(hero){var q=v26CanLevel(hero);if(!q.ok)return false;var P=v26P();P.tok[hero]-=q.c.t;PROF.coins-=q.c.c;P.lv[hero]=v26Level(hero)+1;profSave();
  V26.lvT=MENU.t||0;V26.lvHero=hero;V26.st.lvUps++;try{if(typeof V253!=="undefined")V253.st={};}catch(e){}v26Snd("v26_lvup",0.9);return true;}
function v26BuyState(a){var lv=v26Level(a.hero),pr=V26_PRICE[a.k];if(v26Owns(a.id))return {own:1};if(lv<pr.lv)return {lock:1,need:pr.lv,lv:lv};return {buy:1,c:pr.c,g:pr.g};}
function v26Buy(id,cur){var a=V26_BYID[id];if(!a)return false;var B=v26BuyState(a);if(!B.buy)return false;var P=v26P();
  if(cur==="gems"){if((PROF.gems|0)<B.g)return false;PROF.gems-=B.g;}else{if(PROF.coins<B.c)return false;PROF.coins-=B.c;}
  P.own[id]=1;if(a.k!=="h"){P.eq[a.hero]=P.eq[a.hero]||{};P.eq[a.hero][a.k]=id;}profSave();v26Snd("v26_unlock",0.9);try{checkAchievements(0);}catch(e){}return true;}
function v26Equip(id){var a=V26_BYID[id];if(!a||!v26Owns(id)||a.k==="h")return false;var P=v26P();P.eq[a.hero]=P.eq[a.hero]||{};P.eq[a.hero][a.k]=id;profSave();return true;}
function v26BuyPack(i,hero){var K=V26_PACK[i],P=v26P();if(!K||!V26_AB[hero])return false;var day=typeof dayKey==="function"?dayKey():"";
  if(P.packDay!==day){P.packDay=day;P.packN=0;}if(K.max&&P.packN>=K.max)return false;
  if(K.cur==="gems"){if((PROF.gems|0)<K.p)return false;PROF.gems-=K.p;}else{if(PROF.coins<K.p)return false;PROF.coins-=K.p;}
  if(K.max)P.packN++;bzGrantTokens(hero,K.n,"tienda");profSave();v26Snd("v26_unlock",0.7);return true;}
function v26PackLeft(i){var K=V26_PACK[i],P=v26P(),day=typeof dayKey==="function"?dayKey():"";if(!K.max)return 99;return P.packDay===day?Math.max(0,K.max-P.packN):K.max;}
function v26ClaimGift(){var P=v26P();if(P.gift!=="pending")return false;P.gift="done";PROF.coins+=V26_GIFT.coins;v26HeroIds().filter(v26HeroOk).forEach(function(h){bzGrantTokens(h,V26_GIFT.tok,"bienvenida");});profSave();v26Snd("v26_unlock",0.9);try{sfx("cx_coin");}catch(e){}return true;}

/* ---------------- sounds (synthesised for Block Z: assets/sfx/v26_*.mp3, layered, see tools/v26_sfx.py) ---------------- */
var V26_SFX=["v26_gadget","v26_hyper_on","v26_hyper_super","v26_hyper_ready","v26_lvup","v26_unlock","v26_boom"];
(function(){V26_SFX.forEach(function(k){SFX_FILES[k]="assets/sfx/"+k+".mp3";});
  function load(){audio.sfxRaw=audio.sfxRaw||{};V26_SFX.forEach(function(k){if(audio.sfxRaw[k]||(audio.sfxBuf&&audio.sfxBuf[k]))return;
    fetch(SFX_FILES[k]+"?v=26.1").then(function(r){return r&&r.ok?r.arrayBuffer():null;}).then(function(ab){if(ab){audio.sfxRaw[k]=ab;if(audio.ctx&&typeof decodeFetchedSfx==="function")decodeFetchedSfx();}}).catch(function(){});});}
  try{load();}catch(e){}})();
function v26Snd(k,vol,rate){try{if(typeof playSfxBuf==="function"&&playSfxBuf(k,vol||0.8,rate||1)){V26.st["snd_"+k]=(V26.st["snd_"+k]|0)+1;return 1;}}catch(e){}return 0;}

/* ---------------- icons (drawn in-engine, cached per size) ---------------- */
function v26Path(g,pts){g.beginPath();g.moveTo(pts[0],pts[1]);for(var i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();}
function v26Glyph(g,key,R){
  var W="#ffffff",D="rgba(20,10,30,0.9)",i,a;
  function paint(fill){g.fillStyle=fill||W;g.fill();g.lineWidth=R*0.085;g.strokeStyle=D;g.lineJoin="round";g.stroke();}
  function circ(x,y,r,f){g.beginPath();g.arc(x,y,r,0,7);paint(f);}
  function rr(x,y,w,h,r,f){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);paint(f);}
  function bolt(x,y,s,f){v26Path(g,[x+0.1*s,y-0.55*s,x-0.32*s,y+0.08*s,x-0.02*s,y+0.08*s,x-0.12*s,y+0.55*s,x+0.32*s,y-0.1*s,x+0.02*s,y-0.1*s]);paint(f||"#fff59d");}
  function knife(x,y,ang,s){g.save();g.translate(x,y);g.rotate(ang);v26Path(g,[-0.5*s,-0.07*s,0.25*s,-0.1*s,0.5*s,0,0.25*s,0.1*s,-0.5*s,0.07*s]);paint("#eceff1");rr(-0.75*s,-0.09*s,0.28*s,0.18*s,0.05*s,"#8d6e63");g.restore();}
  function bird(x,y,s,f){g.beginPath();g.ellipse(x,y,0.42*s,0.26*s,0,0,7);paint(f||"#cfd8dc");v26Path(g,[x-0.1*s,y-0.05*s,x-0.55*s,y-0.55*s,x+0.15*s,y-0.12*s]);paint(f||"#b0bec5");circ(x+0.38*s,y-0.12*s,0.16*s,f||"#cfd8dc");v26Path(g,[x+0.52*s,y-0.14*s,x+0.68*s,y-0.08*s,x+0.52*s,y-0.04*s]);paint("#ffb300");}
  switch(key){
  case "grenade":circ(0,R*0.12,R*0.5,"#7cb342");rr(-R*0.18,-R*0.5,R*0.36,R*0.2,R*0.05,"#9e9e9e");g.beginPath();g.arc(R*0.3,-R*0.5,R*0.14,0,7);g.lineWidth=R*0.08;g.strokeStyle=W;g.stroke();g.fillStyle="rgba(255,255,255,0.5)";g.beginPath();g.arc(-R*0.15,0,R*0.12,0,7);g.fill();break;
  case "mag":rr(-R*0.28,-R*0.55,R*0.56,R*1.1,R*0.1,"#455a64");for(i=0;i<4;i++)rr(-R*0.16,-R*0.42+i*R*0.24,R*0.32,R*0.14,R*0.06,"#ffca28");break;
  case "eye":g.beginPath();g.moveTo(-R*0.7,0);g.quadraticCurveTo(0,-R*0.62,R*0.7,0);g.quadraticCurveTo(0,R*0.62,-R*0.7,0);paint();circ(0,0,R*0.26,"#29b6f6");circ(0,0,R*0.11,"#102027");break;
  case "clock":circ(0,0,R*0.6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-R*0.4);g.moveTo(0,0);g.lineTo(R*0.3,R*0.12);g.lineWidth=R*0.1;g.strokeStyle="#4a148c";g.lineCap="round";g.stroke();bolt(R*0.45,R*0.42,R*0.5);break;
  case "fan":for(i=-2;i<=2;i++){a=-Math.PI/2+i*0.36;g.beginPath();g.moveTo(0,R*0.55);g.lineTo(Math.cos(a)*R*0.75,R*0.55+Math.sin(a)*R*1.1);g.lineWidth=R*0.13;g.strokeStyle=D;g.lineCap="round";g.stroke();g.lineWidth=R*0.06;g.strokeStyle="#ffe082";g.stroke();circ(Math.cos(a)*R*0.75,R*0.55+Math.sin(a)*R*1.1,R*0.11,"#fff");}break;
  case "pulse":for(i=0;i<2;i++){g.beginPath();g.arc(0,0,R*(0.42+i*0.22),0,7);g.lineWidth=R*0.08;g.strokeStyle=i?"rgba(255,255,255,0.6)":"#80d8ff";g.stroke();}bolt(0,0,R*0.75);break;
  case "rod":rr(-R*0.07,-R*0.35,R*0.14,R*0.9,R*0.04,"#b0bec5");v26Path(g,[0,-R*0.62,-R*0.14,-R*0.32,R*0.14,-R*0.32]);paint("#eceff1");bolt(R*0.38,-R*0.3,R*0.55);bolt(-R*0.38,-R*0.15,R*0.4);break;
  case "bolt2":bolt(-R*0.2,0,R*1.0);bolt(R*0.28,R*0.05,R*0.7,"#80d8ff");break;
  case "shieldbolt":g.beginPath();g.moveTo(0,-R*0.62);g.lineTo(R*0.52,-R*0.4);g.quadraticCurveTo(R*0.48,R*0.35,0,R*0.65);g.quadraticCurveTo(-R*0.48,R*0.35,-R*0.52,-R*0.4);g.closePath();paint("#5c6bc0");bolt(0,0,R*0.7);break;
  case "storm":circ(-R*0.25,-R*0.2,R*0.28,"#b39ddb");circ(R*0.12,-R*0.3,R*0.34,"#b39ddb");circ(R*0.38,-R*0.12,R*0.24,"#b39ddb");bolt(-R*0.15,R*0.35,R*0.55);bolt(R*0.25,R*0.38,R*0.45);break;
  case "smoke":circ(-R*0.3,R*0.15,R*0.3,"#b0bec5");circ(R*0.25,R*0.2,R*0.27,"#cfd8dc");circ(0,-R*0.18,R*0.36,"#eceff1");break;
  case "ring":for(i=0;i<8;i++){a=i*Math.PI/4;knife(Math.cos(a)*R*0.45,Math.sin(a)*R*0.45,a,R*0.42);}break;
  case "skull":circ(0,-R*0.1,R*0.5);rr(-R*0.25,R*0.2,R*0.5,R*0.32,R*0.08);circ(-R*0.2,-R*0.1,R*0.13,"#d50000");circ(R*0.2,-R*0.1,R*0.13,"#d50000");break;
  case "boot":g.beginPath();g.moveTo(-R*0.25,-R*0.55);g.lineTo(R*0.12,-R*0.55);g.lineTo(R*0.12,R*0.15);g.lineTo(R*0.6,R*0.25);g.lineTo(R*0.6,R*0.5);g.lineTo(-R*0.3,R*0.5);g.closePath();paint("#37474f");for(i=0;i<3;i++){g.beginPath();g.moveTo(-R*0.45,-R*0.3+i*R*0.25);g.lineTo(-R*0.8,-R*0.3+i*R*0.25);g.lineWidth=R*0.07;g.strokeStyle=W;g.stroke();}break;
  case "knives":for(i=-1;i<=1;i++)knife(0,R*0.1,-Math.PI/2+i*0.6,R*0.7);circ(0,R*0.45,R*0.16,"#ff7043");break;
  case "shake":v26Path(g,[-R*0.38,-R*0.4,R*0.38,-R*0.4,R*0.26,R*0.6,-R*0.26,R*0.6]);paint("#f8bbd0");rr(-R*0.42,-R*0.5,R*0.84,R*0.16,R*0.06,"#ec407a");g.beginPath();g.moveTo(R*0.1,-R*0.5);g.lineTo(R*0.3,-R*0.85);g.lineWidth=R*0.09;g.strokeStyle="#fff";g.stroke();break;
  case "stomp":g.beginPath();g.ellipse(0,-R*0.15,R*0.3,R*0.45,0,0,7);paint("#d7a574");for(i=0;i<5;i++)circ(-R*0.22+i*R*0.11,-R*0.66,R*0.07,"#d7a574");for(i=-1;i<=1;i+=2){g.beginPath();g.moveTo(i*R*0.35,R*0.4);g.lineTo(i*R*0.55,R*0.55);g.lineTo(i*R*0.48,R*0.7);g.lineWidth=R*0.08;g.strokeStyle=W;g.stroke();}break;
  case "dumbbell":rr(-R*0.5,-R*0.08,R*1.0,R*0.16,R*0.05,"#b0bec5");rr(-R*0.68,-R*0.35,R*0.22,R*0.7,R*0.06,"#455a64");rr(R*0.46,-R*0.35,R*0.22,R*0.7,R*0.06,"#455a64");break;
  case "heart":g.beginPath();g.moveTo(0,R*0.55);g.bezierCurveTo(-R*0.9,-R*0.05,-R*0.35,-R*0.75,0,-R*0.25);g.bezierCurveTo(R*0.35,-R*0.75,R*0.9,-R*0.05,0,R*0.55);paint("#ff5252");g.fillStyle="rgba(255,255,255,0.55)";g.beginPath();g.arc(-R*0.25,-R*0.2,R*0.1,0,7);g.fill();break;
  case "crown":v26Path(g,[-R*0.6,R*0.4,-R*0.6,-R*0.3,-R*0.3,R*0.0,0,-R*0.5,R*0.3,0,R*0.6,-R*0.3,R*0.6,R*0.4]);paint("#ffd54f");circ(0,R*0.15,R*0.1,"#e040fb");break;
  case "mine":g.beginPath();g.arc(0,R*0.2,R*0.55,Math.PI,0);g.closePath();paint("#546e7a");rr(-R*0.65,R*0.15,R*1.3,R*0.18,R*0.06,"#37474f");circ(0,-R*0.15,R*0.12,"#ff1744");break;
  case "plate":for(i=0;i<3;i++){var px=(i-1)*R*0.42,py=i===1?-R*0.25:R*0.15;v26Path(g,[px,py-R*0.3,px+R*0.26,py-R*0.15,px+R*0.26,py+R*0.15,px,py+R*0.3,px-R*0.26,py+R*0.15,px-R*0.26,py-R*0.15]);paint("#90a4ae");}break;
  case "pellets":for(i=0;i<6;i++){a=i*1.05;circ(Math.cos(a)*R*0.38,Math.sin(a)*R*0.38,R*0.15,"#78909c");}circ(0,0,R*0.17,"#cfd8dc");break;
  case "armor":g.beginPath();g.moveTo(0,-R*0.62);g.lineTo(R*0.55,-R*0.42);g.quadraticCurveTo(R*0.5,R*0.35,0,R*0.65);g.quadraticCurveTo(-R*0.5,R*0.35,-R*0.55,-R*0.42);g.closePath();paint("#78909c");for(i=0;i<4;i++)circ((i%2?1:-1)*R*0.28,(i<2?-1:1)*R*0.22,R*0.06,"#eceff1");break;
  case "minigun":for(i=0;i<3;i++)rr(-R*0.6,-R*0.3+i*R*0.2,R*1.1,R*0.14,R*0.05,"#78909c");rr(-R*0.7,-R*0.36,R*0.3,R*0.72,R*0.08,"#37474f");circ(R*0.62,-R*0.02,R*0.16,"#ff6d00");break;
  case "kick":g.save();g.rotate(-0.6);v26Glyph(g,"boot",R);g.restore();break;
  case "medkit":rr(-R*0.6,-R*0.4,R*1.2,R*0.85,R*0.12,"#eceff1");g.fillStyle="#e53935";g.fillRect(-R*0.1,-R*0.28,R*0.2,R*0.6);g.fillRect(-R*0.3,-R*0.08,R*0.6,R*0.2);rr(-R*0.2,-R*0.55,R*0.4,R*0.16,R*0.05,"#607d8b");break;
  case "medal":v26Path(g,[-R*0.3,-R*0.65,-R*0.05,-R*0.65,0,-R*0.15,R*0.05,-R*0.65,R*0.3,-R*0.65,R*0.1,-R*0.1]);paint("#e53935");for(i=0,a=[];i<10;i++){var rad=i%2?R*0.18:R*0.42,an=-Math.PI/2+i*Math.PI/5;a.push(Math.cos(an)*rad,R*0.22+Math.sin(an)*rad);}v26Path(g,a);paint("#ffd54f");break;
  case "fist":rr(-R*0.45,-R*0.35,R*0.9,R*0.75,R*0.2,"#d7a574");for(i=0;i<3;i++){g.beginPath();g.moveTo(-R*0.15+i*R*0.22,-R*0.35);g.lineTo(-R*0.15+i*R*0.22,R*0.0);g.lineWidth=R*0.06;g.strokeStyle=D;g.stroke();}rr(-R*0.45,R*0.3,R*0.9,R*0.22,R*0.06,"#455a64");break;
  case "nuke":circ(0,0,R*0.62,"#ffeb3b");for(i=0;i<3;i++){a=-Math.PI/2+i*2*Math.PI/3;g.beginPath();g.moveTo(Math.cos(a-0.5)*R*0.16,Math.sin(a-0.5)*R*0.16);g.arc(0,0,R*0.52,a-0.5,a+0.5);g.lineTo(Math.cos(a+0.5)*R*0.16,Math.sin(a+0.5)*R*0.16);g.closePath();g.fillStyle="#212121";g.fill();}circ(0,0,R*0.1,"#212121");break;
  case "bread":g.beginPath();g.ellipse(0,R*0.05,R*0.62,R*0.36,-0.2,0,7);paint("#e0a458");for(i=-1;i<=1;i++){g.beginPath();g.moveTo(i*R*0.25-R*0.08,-R*0.12);g.lineTo(i*R*0.25+R*0.08,R*0.12);g.lineWidth=R*0.06;g.strokeStyle="#8d5524";g.stroke();}circ(R*0.6,-R*0.45,R*0.08,"#e0a458");circ(R*0.45,-R*0.62,R*0.06,"#e0a458");break;
  case "spears":for(i=-1;i<=1;i++){g.save();g.rotate(i*0.35);g.fillStyle="#8d6e63";g.fillRect(-R*0.04,-R*0.3,R*0.08,R*0.9);v26Path(g,[0,-R*0.72,-R*0.13,-R*0.3,R*0.13,-R*0.3]);paint("#cfd8dc");g.restore();}break;
  case "scope":circ(0,0,R*0.52,"rgba(255,255,255,0.15)");g.beginPath();g.arc(0,0,R*0.52,0,7);g.lineWidth=R*0.1;g.strokeStyle=W;g.stroke();g.beginPath();g.moveTo(-R*0.7,0);g.lineTo(R*0.7,0);g.moveTo(0,-R*0.7);g.lineTo(0,R*0.7);g.lineWidth=R*0.07;g.stroke();circ(0,0,R*0.1,"#ff5252");break;
  case "dove":bird(0,R*0.1,R*1.0,"#eceff1");g.beginPath();g.arc(0,R*0.05,R*0.72,0,7);g.lineWidth=R*0.06;g.strokeStyle="rgba(128,216,255,0.9)";g.stroke();break;
  case "goldbird":bird(-R*0.1,R*0.15,R*0.95,"#ffd54f");v26Path(g,[R*0.1,-R*0.62,R*0.18,-R*0.42,R*0.38,-R*0.4,R*0.22,-R*0.28,R*0.28,-R*0.08,R*0.1,-R*0.2,-R*0.08,-R*0.08,-R*0.02,-R*0.28,-R*0.18,-R*0.4,R*0.02,-R*0.42]);paint("#fff59d");break;
  default:circ(0,0,R*0.4);}
}
function v26Frame(g,k,R,hc){var K=V26_KIND[k];g.save();
  if(k==="s"){var pts=[];for(var i=0;i<16;i++){var rad=i%2?R*0.8:R,a=-Math.PI/2+i*Math.PI/8;pts.push(Math.cos(a)*rad,Math.sin(a)*rad);}v26Path(g,pts);}
  else if(k==="h"){v26Path(g,[0,-R,R*0.87,-R*0.5,R*0.87,R*0.5,0,R,-R*0.87,R*0.5,-R*0.87,-R*0.5]);}
  else{g.beginPath();if(g.roundRect)g.roundRect(-R*0.9,-R*0.9,R*1.8,R*1.8,R*0.4);else g.rect(-R*0.9,-R*0.9,R*1.8,R*1.8);}
  var gr=g.createRadialGradient(-R*0.3,-R*0.4,R*0.1,0,0,R*1.1);gr.addColorStop(0,"#ffffff");gr.addColorStop(0.22,K.col);gr.addColorStop(1,K.col2);g.fillStyle=gr;g.fill();
  g.lineWidth=R*0.1;g.strokeStyle="rgba(10,4,18,0.95)";g.stroke();g.clip();
  g.fillStyle="rgba(255,255,255,0.22)";g.beginPath();g.ellipse(-R*0.2,-R*0.55,R*0.75,R*0.35,-0.3,0,7);g.fill();
  g.fillStyle=hc?v232A(hc,0.35):"rgba(0,0,0,0.12)";g.beginPath();g.ellipse(0,R*0.9,R*1.1,R*0.45,0,0,7);g.fill();g.restore();}
function v26Icon(id,size){var a=V26_BYID[id];if(!a)return null;var K=Math.min(2,(typeof dpr!=="undefined"&&dpr)||1),key=id+"|"+Math.round(size)+"|"+K,c=V26.ic[key];if(c)return c;
  c=document.createElement("canvas");c.width=c.height=Math.ceil(size*K);var g=c.getContext("2d");g.scale(K,K);g.translate(size/2,size/2);var R=size*0.44;
  v26Frame(g,a.k,R,(typeof HS_PAL!=="undefined"&&HS_PAL[a.hero])||null);g.save();g.scale(0.62,0.62);g.shadowColor="rgba(0,0,0,0.45)";g.shadowOffsetY=R*0.06;v26Glyph(g,a.ic,R);g.restore();
  return (V26.ic[key]=c);}
/* Ficha de poder icon: orange hex chip with a fist-bolt */
function v26TokIcon(size){var K=Math.min(2,(typeof dpr!=="undefined"&&dpr)||1),key="tok|"+Math.round(size)+"|"+K,c=V26.ic[key];if(c)return c;
  c=document.createElement("canvas");c.width=c.height=Math.ceil(size*K);var g=c.getContext("2d");g.scale(K,K);g.translate(size/2,size/2);var R=size*0.45;
  v26Path(g,[0,-R,R*0.87,-R*0.5,R*0.87,R*0.5,0,R,-R*0.87,R*0.5,-R*0.87,-R*0.5]);var gr=g.createLinearGradient(0,-R,0,R);gr.addColorStop(0,"#ffe0a3");gr.addColorStop(0.45,"#ff9f1c");gr.addColorStop(1,"#b34700");g.fillStyle=gr;g.fill();g.lineWidth=R*0.12;g.strokeStyle="#2a1200";g.stroke();
  v26Path(g,[0,-R*0.68,R*0.59,-R*0.34,R*0.59,R*0.34,0,R*0.68,-R*0.59,R*0.34,-R*0.59,-R*0.34]);g.lineWidth=R*0.06;g.strokeStyle="rgba(255,255,255,0.55)";g.stroke();
  v26Path(g,[R*0.12,-R*0.55,-R*0.3,R*0.08,-R*0.02,R*0.08,-R*0.14,R*0.55,R*0.32,-R*0.12,R*0.04,-R*0.12]);g.fillStyle="#fffde7";g.fill();g.lineWidth=R*0.07;g.strokeStyle="#5d2a00";g.stroke();
  return (V26.ic[key]=c);}

/* ---------------- in-match ---------------- */
function v26Real(p){return !!(p&&game&&p===V26.pl&&!p.isAlly&&!p.raAlly);}
function v26Eqd(p,k){return p&&p.v26?p.v26[k]:null;}
function v26Has(p,id){return !!(p&&p.v26&&(p.v26.g===id||p.v26.s===id||p.v26.h===id));}
function v26WaveK(){try{return typeof waveDifficulty==="function"?Math.max(1,waveDifficulty((game&&game.wave)||0).hp):1;}catch(e){return 1;}}
function v26Buff(p,field,k,t,tag){var i,b;for(i=0;i<V26.buffs.length;i++){b=V26.buffs[i];if(b.p===p&&b.tag===tag){b.t=Math.max(b.t,t);return;}}
  if(field==="fireCooldown"){p.fireCooldown/=k;}else p[field]=(p[field]||1)*k;V26.buffs.push({p:p,field:field,k:k,t:t,tag:tag,val:p[field]});}
function v26BuffTick(dt){for(var i=V26.buffs.length-1;i>=0;i--){var b=V26.buffs[i];b.t-=dt;if(b.t>0&&b.p===V26.pl)continue;
    if(b.p===V26.pl){if(b.field==="fireCooldown"){if(Math.abs(b.p.fireCooldown-b.val)<1e-6)b.p.fireCooldown*=b.k;}else b.p[b.field]=(b.p[b.field]||1)/b.k;}
    V26.buffs.splice(i,1);}}
function v26BuffOn(tag){for(var i=0;i<V26.buffs.length;i++)if(V26.buffs[i].tag===tag&&V26.buffs[i].p===V26.pl)return V26.buffs[i].t;return 0;}
function v26Later(t,fn){V26.tasks.push({t:t,fn:fn});}
function v26Live(z){return z&&!z.dead&&!z.dying&&!z.ghost&&z.hp>0;}
function v26Near(x,y,r,n){var L=[],i,z;for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(!v26Live(z))continue;var d=dist(x,y,z.x,z.y);if(d<r+z.r)L.push({z:z,d:d});}L.sort(function(a,b){return a.d-b.d;});return n?L.slice(0,n):L;}
function v26Aoe(x,y,r,dmg,knock,extra){var L=v26Near(x,y,r),n=0;for(var i=0;i<L.length;i++){var z=L[i].z;hurtZombie(z,dmg,x,0,{fromY:y});if(knock&&typeof zKnock==="function"&&v26Live(z)&&!z.isBoss)zKnock(z,{vx:z.x-x,vy:z.y-y,knock:knock});if(extra)extra(z);n++;}return n;}
function v26Fx(o){V26.fx.push(o);if(V26.fx.length>24)V26.fx.shift();return o;}
function v26Burst(x,y,cols,n,sp,life,size){for(var i=0;i<n;i++){var a=Math.random()*6.283,s=sp*(0.4+Math.random()*0.6);addParticle(x,y,cols[i%cols.length],life||0.4,Math.cos(a)*s,Math.sin(a)*s,size||rand(3,6),2);}}
function v26Ang(p){var z=findNearestZombie(p,320,true);if(z)return Math.atan2(z.y-p.y,z.x-p.x);if(input&&input.joy&&Math.abs(input.jx)+Math.abs(input.jy)>0.15)return Math.atan2(input.jy,input.jx);return p.aimAng||0;}

/* level + passives on every hero object (player and allies) */
(function(){var _ah=applyHero;applyHero=function(p,id){var r=_ah.apply(this,arguments);try{if(p&&PROF){var hero=p.hero||id||"classic",lv=v26Level(hero),m=v26LvMul(lv);
    p.maxHp=Math.round((p.maxHp||100)*m);p.hp=p.maxHp;p.v26={lv:lv,mul:m,g:v26Eq(hero,"g"),s:v26Eq(hero,"s"),h:v26Eq(hero,"h")};
    if(p.v26.s==="pf_eagle")p.rangeMul=(p.rangeMul||1)*1.12;}}catch(e){}return r;};})();
function v26MatchReset(){var p=game&&game.player;V26.pl=p;V26.fx.length=0;V26.tasks.length=0;V26.buffs.length=0;V26.hyT=0;V26.meter=0;V26.uses=V26_GADGET_USES;V26.cd=0;V26.doveCd=0;V26.lastHurt=game?game.time:0;V26.surge=0;V26.hyReadyT=-9;V26.mines=0;}
(function(){var _sg=startGame;startGame=function(){var r=_sg.apply(this,arguments);try{v26MatchReset();}catch(e){}return r;};
  var _sw=startWave;startWave=function(idx){var r=_sw.apply(this,arguments);try{if(game&&game.player&&V26.pl!==game.player&&!game.player.isAlly&&!game.player.raAlly)v26MatchReset();V26.uses=V26_GADGET_USES;V26.cd=0;}catch(e){}return r;};})();

/* damage dealt: level multiplier for everyone; star powers, hypercharge and meter only for the player */
(function(){var _hz=hurtZombie;hurtZombie=function(z,dmg,fromX,noChain,opts){
  var p=game&&game.player;if(!p||!z||z.dead||z.dying||z.ghost||!(dmg>0))return _hz.apply(this,arguments);
  var m=v26HeroMul(p.hero),real=v26Real(p),S=real&&p.v26?p.v26.s:null;
  if(real){if(S==="eric_eye"&&dist(p.x,p.y,z.x,z.y)>150)m*=1.15;else if(S==="neizan_lead"&&dist(p.x,p.y,z.x,z.y)<110)m*=1.15;else if(S==="mr_finish"&&z.hp<z.maxHp*0.5)m*=1.25;else if(S==="wj_iron"&&(z.isBoss||z.elite))m*=1.2;
    else if(S==="tro_surge"){V26.surge++;if(V26.surge>=5){V26.surge=0;m*=2;V26.st.surge=(V26.st.surge|0)+1;}}
    if(V26.hyT>0)m*=1.15;}
  var h0=z.hp,s0=p.super||0,r=_hz.call(this,z,dmg*m,fromX,noChain,opts);
  if(real){var dealt=Math.max(0,Math.min(h0,h0-Math.max(0,z.hp||0)));
    if(p.v26&&p.v26.h&&V26.hyT<=0&&V26.meter<1){V26.meter=Math.min(1,V26.meter+dealt/(1100*v26WaveK()));if(V26.meter>=1){V26.hyReadyT=game.time;v26Snd("v26_hyper_ready",0.7);}}
    var gain=(p.super||0)-s0;if(gain>0&&(S==="eric_pockets"||S==="wj_disc"))p.super=Math.min(superCost(p),p.super+gain*(S==="wj_disc"?0.25:0.2));
    if(S==="mr_ghost"&&(z.dying||z.dead||z.hp<=0)&&h0>0)v26Buff(p,"speedMul",1.2,2,"ghost");
    if(V26.hyT>0&&p.hero==="neizan"&&!noChain&&!(opts&&opts.v26)){var L=v26Near(z.x,z.y,52,3);for(var i=0;i<L.length;i++)if(L[i].z!==z){hurtZombie(L[i].z,dmg*0.3,z.x,1,{quiet:1,noCrit:1,v26:1});L[i].z.burn=Math.max(L[i].z.burn||0,1.4);addParticle(L[i].z.x,L[i].z.y,"#ff6d00",0.3,rand(-40,40),-60,5,2);}}}
  return r;};})();

/* damage taken */
(function(){var _hp=hurtPlayer;hurtPlayer=function(a,b){var p=typeof a==="number"?game&&game.player:a,dmg=typeof a==="number"?a:b;
  if(v26Real(p)&&dmg>0&&!(p.invuln>0)&&game.state!=="countdown"&&game.state!=="boss_intro"){var S=p.v26?p.v26.s:null,k=1;
    if(S==="pf_dove"&&V26.doveCd<=0){V26.doveCd=8;p.invuln=Math.max(p.invuln||0,0.35);v26Burst(p.x,p.y-14,["#ffffff","#b3e5fc"],10,140,0.45,4);floatText(p.x,p.y-20,"¡BLOQUEADO!","#b3e5fc");try{sfx("block");}catch(e){}V26.st.dove=(V26.st.dove|0)+1;return;}
    if(S==="tro_rubber")k*=0.85;else if(S==="neizan_armor")k*=0.9;else if(S==="gompa_steel"&&p.hp<p.maxHp*0.5)k*=0.8;
    if(v26BuffOn("plate")>0)k*=0.5;if(V26.hyT>0)k*=0.8;V26.lastHurt=game.time;
    if(typeof a==="number")return _hp.call(this,dmg*k);return _hp.call(this,a,dmg*k);}
  return _hp.apply(this,arguments);};})();

/* Super fired -> meter + hypercharged Super */
(function(){var _fs=fireSuper;fireSuper=function(p,ang){var real=v26Real(p),s0=p&&p.super||0,c=p&&typeof superCost==="function"?superCost(p):1e9;var r=_fs.apply(this,arguments);
  try{if(real&&s0>=c&&(p.super||0)<s0*0.5){V26.st.supers=(V26.st.supers|0)+1;if(p.v26&&p.v26.h&&V26.hyT<=0&&V26.meter<1)V26.meter=Math.min(1,V26.meter+0.2);
    if(V26.hyT>0)v26HyperSuper(p,ang!=null&&isFinite(ang)?ang:(p.aimAng||0));}}catch(e){}return r;};})();

/* hyper Cañonazo: the Super's own pellets become giant piercing pellets (x2.2 damage, x1.4 size, fan 1.8x wider; no pierce: extra hits cost frame time).
   Same pellet count as a normal Super, so it costs the same to draw (v26.0 perf check). */
function v26BigCannon(p,ang){var B=game.bullets,L0=(CFG.BULLET_LIFE||1.05)*(p.rangeMul||1)-0.03,i,b;for(i=B.length-1;i>=0&&i>=B.length-40;i--){b=B[i];if(!b||!b.cannon||b._v26||b.life<L0||(b.hit&&b.hit.size))continue;
  b._v26=1;b.damage*=2.2;b.r*=1.4;var sp=Math.hypot(b.vx,b.vy),va=Math.atan2(b.vy,b.vx),d=Math.atan2(Math.sin(va-ang),Math.cos(va-ang)),na=ang+d*1.8;b.vx=Math.cos(na)*sp;b.vy=Math.sin(na)*sp;}}
function v26HyperSuper(p,ang){V26.st.hyperSupers++;v26Snd("v26_hyper_super",0.95);pushNova(p.x,p.y,14,420,0.45,"#d58cff");v26Burst(p.x,p.y,["#e1bee7","#c86bff","#ffffff"],8,240,0.4,5);var K=v26WaveK(),h=p.hero,i;
  if(h==="classic"){v26BigCannon(p,ang);}
  else if(h==="mr"){v26Later(0.06,function(){if(typeof fireFlameKnives==="function"){fireFlameKnives(p,ang+2.094);fireFlameKnives(p,ang-2.094);}});}
  else if(h==="trueno"){for(i=0;i<9;i++)v26Later(0.25+i*0.33,function(){var L=v26Near(p.x,p.y,280);if(!L.length)return;var z=L[(Math.random()*Math.min(4,L.length))|0].z;v26SkyBolt(z,26*K);});}
  else if(h==="gompa"){for(i=0;i<3;i++)v26Later(0.6+i*0.7,function(){pushNova(p.x,p.y,20,520,0.5,"#ffd54f");v26Aoe(p.x,p.y,165,30*K,300);shake(7);try{sfx("foot_heavy");}catch(e){}});}
  else if(h==="neizan"){/* splash handled in hurtZombie while V26.hyT > 0 */V26.hyT=Math.max(V26.hyT,4);}
  else if(h==="wajallo"){for(i=0;i<5;i++)v26Later(1.4+i*0.3,function(){var L=v26Near(p.x,p.y,330);var x,y;if(L.length){var z=L[(Math.random()*L.length)|0].z;x=z.x;y=z.y;}else{var a=Math.random()*6.283;x=p.x+Math.cos(a)*120;y=p.y+Math.sin(a)*90;}explodeAt(x,y,92,55*K,{friendly:1,knock:220});pushNova(x,y,10,300,0.35,"#d58cff");});}
  else if(h==="capitanpf"){for(i=0;i<12;i++)v26Later(0.3+i*0.3,function(){var L=v26Near(p.x,p.y,300);if(!L.length)return;var z=L[(Math.random()*Math.min(5,L.length))|0].z;v26Fx({k:"gbird",x:z.x,y:z.y,t:0,life:0.45,z:z});hurtZombie(z,14*K,z.x,1,{noCrit:1});v26Burst(z.x,z.y-10,["#ffd54f","#fff59d"],5,110,0.35,3);});}
}
function v26SkyBolt(z,dmg){if(!v26Live(z))return;var pts=typeof zigPts==="function"?zigPts(z.x+rand(-10,10),z.y-170,z.x,z.y,7):null;if(pts&&typeof pushBolt==="function")pushBolt({pts:pts,life:0.28,maxLife:0.28,lift:0});
  hurtZombie(z,dmg,z.x,1,{noCrit:1});z.slow=Math.max(z.slow||0,0.8);pushNova(z.x,z.y,6,200,0.25,"#b388ff");try{sfx("zap");}catch(e){}}

/* hypercharge */
function v26HyperReady(){var p=game&&game.player;return !!(p&&v26Real(p)&&p.v26&&p.v26.h&&V26.meter>=1&&V26.hyT<=0);}
function v26Hyper(){var p=game.player;if(!v26HyperReady()||game.state!=="playing")return false;V26.meter=0;V26.hyT=V26_HYPER_T;V26.st.hypers++;v26Buff(p,"speedMul",1.2,V26_HYPER_T,"hyper");
  p.super=Math.max(p.super||0,superCost(p));v26Snd("v26_hyper_on",1);pushNova(p.x,p.y,10,520,0.6,"#c86bff");pushNova(p.x,p.y,10,300,0.45,"#ffffff");v26Burst(p.x,p.y,["#c86bff","#e1bee7","#ffffff","#7c4dff"],26,320,0.6,6);shake(6);
  V26.flash=0.35;floatText(p.x,p.y-30,"¡HIPERCARGA!","#e1bee7");return true;}

/* gadgets */
function v26Gadget(){var p=game&&game.player;if(!p||!v26Real(p)||game.state!=="playing"||!p.v26||!p.v26.g||V26.uses<=0||V26.cd>0)return false;
  var id=p.v26.g,K=v26WaveK(),ang=v26Ang(p),z,L,i;V26.uses--;V26.cd=V26_GADGET_CD;V26.st.gadgets++;V26.st["g_"+id]=(V26.st["g_"+id]|0)+1;v26Snd("v26_gadget",0.9);
  if(id==="eric_flash"){z=findNearestZombie(p,300,true);var tx=z?z.x:p.x+Math.cos(ang)*140,ty=z?z.y:p.y+Math.sin(ang)*140;v26Fx({k:"nade",x0:p.x,y0:p.y,x:tx,y:ty,t:0,life:0.38});
    v26Later(0.38,function(){v26Aoe(tx,ty,95,28*K,180,function(q){q.stun=Math.max(q.stun||0,2);});pushNova(tx,ty,10,380,0.35,"#ffffff");v26Burst(tx,ty,["#ffffff","#fff59d","#ffe082"],16,260,0.4,6);v26Snd("v26_boom",0.8);shake(4);});}
  else if(id==="eric_mag"){v26Buff(p,"fireCooldown",1.6,4,"mag");v26Fx({k:"ring",x:p.x,y:p.y,t:0,life:4,col:"#ffe082",follow:1});}
  else if(id==="tro_pulse"){pushNova(p.x,p.y,10,420,0.35,"#80d8ff");v26Aoe(p.x,p.y,130,22*K,120,function(q){q.slow=Math.max(q.slow||0,1.5);if(typeof pushBolt==="function"&&typeof zigPts==="function")pushBolt({pts:zigPts(p.x,p.y-14,q.x,q.y-14,5),life:0.2,maxLife:0.2,lift:0});});try{sfx("zap");}catch(e){}}
  else if(id==="tro_rod"){v26Fx({k:"rod",x:p.x+Math.cos(ang)*24,y:p.y+Math.sin(ang)*18,t:0,life:5,nx:0,dmg:11*K});}
  else if(id==="mr_smoke"){p.invuln=Math.max(p.invuln||0,1.5);v26Buff(p,"speedMul",1.4,3,"smoke");for(i=0;i<14;i++)addParticle(p.x+rand(-20,20),p.y+rand(-12,12),i%2?"#90a4ae":"#cfd8dc",0.9,rand(-30,30),rand(-50,-10),rand(8,14),0);v26Fx({k:"smoke",x:p.x,y:p.y,t:0,life:1.5,follow:1});}
  else if(id==="mr_ring"){v26Aoe(p.x,p.y,140,25*K,140);for(i=0;i<10;i++){var a=i*0.628;addParticle(p.x,p.y,"#eceff1",0.32,Math.cos(a)*420,Math.sin(a)*420,5,2);}pushNova(p.x,p.y,12,430,0.3,"#eceff1");try{sfx("slash");}catch(e){}}
  else if(id==="gompa_shake"){var hh=Math.round(p.maxHp*0.3);p.hp=Math.min(p.maxHp,p.hp+hh);floatText(p.x,p.y-24,"+"+hh,"#69f0ae");v26Burst(p.x,p.y,["#69f0ae","#f8bbd0","#ffffff"],14,150,0.6,5);}
  else if(id==="gompa_stomp"){pushNova(p.x,p.y,14,460,0.4,"#ffcc80");v26Aoe(p.x,p.y,135,24*K,320);shake(8);try{sfx("foot_heavy");}catch(e){}}
  else if(id==="neizan_mine"){var mc=0;for(i=0;i<V26.fx.length;i++)if(V26.fx[i].k==="mine")mc++;if(mc>=3){for(i=0;i<V26.fx.length;i++)if(V26.fx[i].k==="mine"){V26.fx.splice(i,1);break;}}v26Fx({k:"mine",x:p.x,y:p.y,t:0,life:25,dmg:38*K});}
  else if(id==="neizan_plate"){v26Buff(p,"speedMul",1,3,"plate");v26Fx({k:"plate",x:p.x,y:p.y,t:0,life:3,follow:1});}
  else if(id==="wj_kick"){var ca=Math.cos(ang),sa=Math.sin(ang),hit={};p.invuln=Math.max(p.invuln||0,0.35);for(i=0;i<10;i++){p.x+=ca*13;p.y+=sa*13;if(typeof resolveCircle==="function")resolveCircle(p);
      L=v26Near(p.x,p.y,34);for(var j=0;j<L.length;j++){var q=L[j].z;if(hit[q.x+"_"+q.y])continue;hit[q.x+"_"+q.y]=1;hurtZombie(q,30*K,p.x,0,{fromY:p.y});if(v26Live(q)&&!q.isBoss&&typeof zKnock==="function")zKnock(q,{vx:ca,vy:sa,knock:380});}
      if(i%2===0)addParticle(p.x,p.y,"#ffcc80",0.3,-ca*60,-sa*60,6,2);}
    p.facing=ang;p.aimAng=ang;pushNova(p.x,p.y,10,300,0.3,"#ffcc80");try{sfx("dash");}catch(e){}}
  else if(id==="wj_med"){var h2=Math.round(p.maxHp*0.25);p.hp=Math.min(p.maxHp,p.hp+h2);p.invuln=Math.max(p.invuln||0,1);floatText(p.x,p.y-24,"+"+h2,"#69f0ae");v26Burst(p.x,p.y,["#ffffff","#ff5252","#69f0ae"],14,150,0.6,5);}
  else if(id==="pf_bread"){z=findNearestZombie(p,260,true);var bx=z?z.x:p.x+Math.cos(ang)*120,by=z?z.y:p.y+Math.sin(ang)*120;v26Fx({k:"nade",x0:p.x,y0:p.y,x:bx,y:by,t:0,life:0.32,bread:1});
    v26Later(0.32,function(){v26Aoe(bx,by,150,8*K,0,function(q){q.slow=Math.max(q.slow||0,2.5);});v26Fx({k:"flock",x:bx,y:by,t:0,life:2.5});v26Burst(bx,by,["#e0a458","#ffffff"],10,120,0.4,4);});}
  else if(id==="pf_triple"){L=v26Near(p.x,p.y,260,3);for(i=0;i<L.length;i++){var zz=L[i].z;v26Fx({k:"spear",x0:p.x,y0:p.y,x:zz.x,y:zz.y,t:0,life:0.22});hurtZombie(zz,30*K,p.x,0,{fromY:p.y});}if(!L.length)v26Fx({k:"spear",x0:p.x,y0:p.y,x:p.x+Math.cos(ang)*200,y:p.y+Math.sin(ang)*200,t:0,life:0.22});try{sfx("whoosh");}catch(e){}}
  return true;}

/* per-frame */
function v26Tick(dt){if(!game||!game.player)return;var p=game.player;if(p!==V26.pl&&!p.isAlly&&!p.raAlly&&game.state==="playing"&&V26.pl&&V26.pl!==p)v26MatchReset();
  if(game.state!=="playing")return;p=V26.pl;if(!p)return;
  if(V26.cd>0)V26.cd=Math.max(0,V26.cd-dt);if(V26.doveCd>0)V26.doveCd-=dt;if(V26.flash>0)V26.flash-=dt;
  if(V26.hyT>0){V26.hyT-=dt;if(Math.random()<dt*9)addParticle(p.x+rand(-14,14),p.y+rand(-6,6),Math.random()<0.5?"#c86bff":"#e1bee7",0.5,rand(-20,20),rand(-90,-50),rand(3,5),2);}
  if(p.v26&&p.v26.s==="gompa_pump"&&game.time-V26.lastHurt>3&&p.hp>0&&p.hp<p.maxHp)p.hp=Math.min(p.maxHp,p.hp+p.maxHp*0.02*dt);
  v26BuffTick(dt);
  for(var i=V26.tasks.length-1;i>=0;i--){var T=V26.tasks[i];T.t-=dt;if(T.t<=0){V26.tasks.splice(i,1);try{T.fn();}catch(e){}}}
  for(i=V26.fx.length-1;i>=0;i--){var f=V26.fx[i];f.t+=dt;if(f.follow){f.x=p.x;f.y=p.y;}
    if(f.k==="rod"){f.nx-=dt;if(f.nx<=0){f.nx=0.5;var L=v26Near(f.x,f.y,170,1);if(L.length){var z=L[0].z;if(typeof pushBolt==="function")pushBolt({pts:zigPts(f.x,f.y-34,z.x,z.y-12,6),life:0.22,maxLife:0.22,lift:0});hurtZombie(z,f.dmg,f.x,1,{noCrit:1});z.slow=Math.max(z.slow||0,0.5);try{sfx("zap");}catch(e){}}}}
    else if(f.k==="mine"&&f.t>0.5){var M=v26Near(f.x,f.y,40,1);if(M.length||f.t>=f.life-0.05){explodeAt(f.x,f.y,100,f.dmg,{friendly:1,knock:240});v26Snd("v26_boom",0.7);V26.fx.splice(i,1);continue;}}
    else if(f.k==="flock"&&Math.random()<dt*6){var F=v26Near(f.x,f.y,150);if(F.length){var q=F[(Math.random()*F.length)|0].z;hurtZombie(q,4*v26WaveK(),f.x,1,{quiet:1,noCrit:1});addParticle(q.x,q.y-12,"#cfd8dc",0.3,rand(-50,50),-50,3,2);}}
    if(f.t>=f.life)V26.fx.splice(i,1);}}
(function(){var _u=update;update=function(dt){var r=_u.apply(this,arguments);try{v26Tick(dt);}catch(e){V26.err=(V26.err|0)+1;V26.errMsg=String(e&&e.message);}return r;};})();

/* ---------------- match drawing ---------------- */
function v26DrawFx(){if(!game||!game.player)return;var sc=layout.scale||1,i,f,s,t=game.time||0,p=V26.pl;
  ctx.save();
  for(i=0;i<V26.fx.length;i++){f=V26.fx[i];var u=f.t/f.life;
    if(f.k==="nade"||f.k==="spear"){var x=f.x0+(f.x-f.x0)*u,y=f.y0+(f.y-f.y0)*u;s=toScreen(x,y);var arc=f.k==="nade"?Math.sin(u*Math.PI)*40*sc:10*sc;
      if(f.k==="spear"){var s0=toScreen(f.x0,f.y0),s1=toScreen(f.x,f.y);var px=s0.x+(s1.x-s0.x)*u,py=s0.y+(s1.y-s0.y)*u-arc,a=Math.atan2(s1.y-s0.y,s1.x-s0.x);ctx.save();ctx.translate(px,py);ctx.rotate(a);ctx.fillStyle="#8d6e63";ctx.fillRect(-18*sc,-1.2*sc,26*sc,2.4*sc);ctx.fillStyle="#eceff1";ctx.beginPath();ctx.moveTo(14*sc,0);ctx.lineTo(7*sc,-3.5*sc);ctx.lineTo(7*sc,3.5*sc);ctx.closePath();ctx.fill();ctx.restore();}
      else{ctx.fillStyle="rgba(0,0,0,0.25)";ctx.beginPath();ctx.ellipse(s.x,s.y,5*sc,2*sc,0,0,7);ctx.fill();ctx.fillStyle=f.bread?"#e0a458":"#7cb342";ctx.strokeStyle="#1b1b1b";ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(s.x,s.y-arc,(f.bread?4.5:4)*sc,0,7);ctx.fill();ctx.stroke();}}
    else if(f.k==="rod"){s=toScreen(f.x,f.y);var hh=34*sc*Math.min(1,f.t*6);ctx.fillStyle="rgba(0,0,0,0.3)";ctx.beginPath();ctx.ellipse(s.x,s.y,7*sc,2.6*sc,0,0,7);ctx.fill();ctx.fillStyle="#90a4ae";ctx.fillRect(s.x-1.6*sc,s.y-hh,3.2*sc,hh);ctx.fillStyle="#eceff1";ctx.beginPath();ctx.moveTo(s.x,s.y-hh-7*sc);ctx.lineTo(s.x-3.5*sc,s.y-hh);ctx.lineTo(s.x+3.5*sc,s.y-hh);ctx.closePath();ctx.fill();
      ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5+0.4*Math.sin(t*30);var gs=26*sc;ctx.drawImage(glowSpr("#80d8ff"),s.x-gs/2,s.y-hh-gs/2,gs,gs);ctx.restore();}
    else if(f.k==="mine"){s=toScreen(f.x,f.y);var on=f.t>0.5&&Math.sin(t*10)>0;ctx.fillStyle="rgba(0,0,0,0.3)";ctx.beginPath();ctx.ellipse(s.x,s.y+1,8*sc,3*sc,0,0,7);ctx.fill();ctx.fillStyle="#455a64";ctx.beginPath();ctx.ellipse(s.x,s.y,7*sc,4*sc,0,0,7);ctx.fill();ctx.fillStyle="#263238";ctx.fillRect(s.x-7*sc,s.y,14*sc,1.6*sc);
      ctx.fillStyle=on?"#ff1744":"#7f0000";ctx.beginPath();ctx.arc(s.x,s.y-1.5*sc,1.8*sc,0,7);ctx.fill();if(on){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.7;var g2=16*sc;ctx.drawImage(glowSpr("#ff1744"),s.x-g2/2,s.y-1.5*sc-g2/2,g2,g2);ctx.restore();}}
    else if(f.k==="ring"||f.k==="plate"||f.k==="smoke"){s=toScreen(f.x,f.y);var R=(f.k==="plate"?20:16)*sc,a2=Math.min(1,(f.life-f.t)*3,f.t*6);ctx.save();ctx.globalAlpha=a2*(f.k==="smoke"?0.35:0.8);
      if(f.k==="plate"){for(var k=0;k<6;k++){var aa=t*1.6+k*1.047,hx=s.x+Math.cos(aa)*R,hy=s.y-12*sc+Math.sin(aa)*R*0.55;ctx.fillStyle=k%2?"#b0bec5":"#78909c";ctx.strokeStyle="#263238";ctx.lineWidth=1;ctx.beginPath();for(var q=0;q<6;q++){var qa=q*1.047;ctx.lineTo(hx+Math.cos(qa)*4.5*sc,hy+Math.sin(qa)*4.5*sc);}ctx.closePath();ctx.fill();ctx.stroke();}}
      else if(f.k==="smoke"){ctx.fillStyle="#cfd8dc";for(var k2=0;k2<5;k2++){ctx.beginPath();ctx.arc(s.x+Math.cos(t*2+k2*1.3)*R,s.y-10*sc+Math.sin(t*2+k2*1.3)*R*0.5,9*sc,0,7);ctx.fill();}}
      else{ctx.strokeStyle=f.col||"#ffe082";ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.ellipse(s.x,s.y,R,R*0.45,0,0,7);ctx.stroke();ctx.setLineDash([]);}
      ctx.restore();}
    else if(f.k==="flock"||f.k==="gbird"){var n=f.k==="flock"?6:1;for(var b=0;b<n;b++){var ba=t*4+b*1.05,bx,by;if(f.k==="flock"){bx=f.x+Math.cos(ba)*60;by=f.y+Math.sin(ba)*30;}else{bx=f.x+(1-u)*40;by=f.y-(1-u)*60;}s=toScreen(bx,by);var fl=Math.sin(t*24+b*2);
        ctx.fillStyle=f.k==="gbird"?"#ffd54f":"#cfd8dc";ctx.beginPath();ctx.ellipse(s.x,s.y-18*sc,4*sc,2.6*sc,0,0,7);ctx.fill();ctx.strokeStyle=f.k==="gbird"?"#ffb300":"#90a4ae";ctx.lineWidth=1.6*sc;ctx.beginPath();ctx.moveTo(s.x-6*sc,s.y-18*sc-3*sc*fl);ctx.lineTo(s.x,s.y-18*sc);ctx.lineTo(s.x+6*sc,s.y-18*sc-3*sc*fl);ctx.stroke();}}}
  /* hypercharge aura (cached glow sprite, additive) */
  if(V26.hyT>0&&p){s=toScreen(p.x,p.y);var pulse=0.75+0.25*Math.sin(t*9),gs2=70*sc*pulse;ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.55*Math.min(1,V26.hyT*2);ctx.drawImage(glowSpr("#b040ff"),s.x-gs2/2,s.y-18*sc-gs2/2,gs2,gs2);
    ctx.globalAlpha=0.8*Math.min(1,V26.hyT*2);ctx.strokeStyle="#e1bee7";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(s.x,s.y,18*sc*pulse,7*sc*pulse,0,0,7);ctx.stroke();ctx.restore();}
  ctx.restore();
  if(V26.flash>0){ctx.save();ctx.globalAlpha=Math.min(0.35,V26.flash);ctx.fillStyle="#b040ff";ctx.fillRect(0,0,SW,SH);ctx.restore();}
}
function v26Btns(){var b=getSuperBtn(),right=b.x+b.w/2>SW/2,gs=54,hs=50,gap=10,g={},h={};var cy=b.y+b.h/2;
  g.r=gs/2;h.r=hs/2;g.y=cy+b.h/2-g.r;h.y=cy+b.h/2-h.r-2;
  if(right){g.x=b.x-gap-g.r;h.x=g.x-g.r-gap-h.r;}else{g.x=b.x+b.w+gap+g.r;h.x=g.x+g.r+gap+h.r;}
  return {g:g,h:h};}
function v26ShowG(){var p=V26.pl;return !!(p&&p.v26&&p.v26.g&&game&&(game.state==="playing"||game.state==="countdown"));}
function v26ShowH(){var p=V26.pl;return !!(p&&p.v26&&p.v26.h&&game&&(game.state==="playing"||game.state==="countdown"));}
function v26DrawBtns(){if(!game||!V26.pl||game.player!==V26.pl)return;var B=v26Btns(),t=game.time||0,p=V26.pl;
  if(v26ShowG()){var G=B.g,ok=V26.uses>0&&V26.cd<=0,ic=v26Icon(p.v26.g,G.r*2);ctx.save();ctx.globalAlpha=V26.uses>0?1:0.45;
    ctx.fillStyle="rgba(8,12,10,0.55)";ctx.beginPath();ctx.arc(G.x,G.y,G.r+3,0,7);ctx.fill();if(ic)ctx.drawImage(ic,G.x-G.r,G.y-G.r,G.r*2,G.r*2);
    if(V26.cd>0){ctx.fillStyle="rgba(0,0,0,0.55)";ctx.beginPath();ctx.moveTo(G.x,G.y);ctx.arc(G.x,G.y,G.r,-Math.PI/2,-Math.PI/2+6.283*V26.cd/V26_GADGET_CD);ctx.closePath();ctx.fill();v232T(Math.ceil(V26.cd)+"",G.x,G.y+1,15,"#fff","center","900","rgba(0,0,0,0.8)");}
    ctx.strokeStyle=ok?"#3ddc84":"rgba(255,255,255,0.35)";ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(G.x,G.y,G.r+2,0,7);ctx.stroke();
    for(var i=0;i<V26_GADGET_USES;i++){var px=G.x+(i-1)*11,py=G.y+G.r+7;ctx.fillStyle=i<V26.uses?"#3ddc84":"rgba(0,0,0,0.6)";ctx.strokeStyle="#0b2a16";ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(px,py,4,0,7);ctx.fill();ctx.stroke();}
    ctx.restore();}
  if(v26ShowH()){var H=B.h,rdy=V26.meter>=1&&V26.hyT<=0,act=V26.hyT>0,icH=v26Icon(p.v26.h,H.r*2),pl=0.5+0.5*Math.sin(t*7);ctx.save();
    if(rdy||act){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.45+0.35*pl;var gg=H.r*3.4;ctx.drawImage(glowSpr("#b040ff"),H.x-gg/2,H.y-gg/2,gg,gg);ctx.restore();}
    ctx.fillStyle="rgba(14,6,24,0.7)";ctx.beginPath();ctx.arc(H.x,H.y,H.r+3,0,7);ctx.fill();ctx.globalAlpha=rdy||act?1:0.55;if(icH)ctx.drawImage(icH,H.x-H.r*0.92,H.y-H.r*0.92,H.r*1.84,H.r*1.84);ctx.globalAlpha=1;
    var fr=act?V26.hyT/V26_HYPER_T:V26.meter;ctx.strokeStyle="rgba(0,0,0,0.6)";ctx.lineWidth=5;ctx.beginPath();ctx.arc(H.x,H.y,H.r+2,0,7);ctx.stroke();
    ctx.strokeStyle=act?"#ffffff":rdy?"#e040fb":"#9c4dcc";ctx.lineWidth=4;ctx.beginPath();ctx.arc(H.x,H.y,H.r+2,-Math.PI/2,-Math.PI/2+6.283*fr);ctx.stroke();
    if(!rdy&&!act)v232T(Math.floor(V26.meter*100)+"%",H.x,H.y+H.r+9,9.5,"#e1bee7","center","900","rgba(0,0,0,0.85)");
    else v232T(act?V26.hyT.toFixed(1)+" s":"¡LISTA!",H.x,H.y+H.r+9,9.5,"#ffffff","center","900","rgba(60,0,90,0.9)");
    ctx.restore();}
}
(function(){var _dh=drawHUD;drawHUD=function(){try{if(game&&V26.pl&&(game.state==="playing"||game.state==="countdown"||game.state==="pause"))v26DrawFx();}catch(e){V26.err=(V26.err|0)+1;V26.errMsg=String(e&&e.message);}
  var r=_dh.apply(this,arguments);try{v26DrawBtns();}catch(e){V26.err=(V26.err|0)+1;V26.errMsg=String(e&&e.message);}return r;};})();
function v26BtnAt(x,y){if(!game||game.state!=="playing"||!V26.pl||game.player!==V26.pl)return null;var B=v26Btns();
  if(v26ShowG()&&dist(x,y,B.g.x,B.g.y)<B.g.r+8)return "g";if(v26ShowH()&&dist(x,y,B.h.x,B.h.y)<B.h.r+8)return "h";return null;}
(function(){var _pd=onPointerDown;onPointerDown=function(e){try{if(game&&game.state==="playing"&&!(typeof titleSplash!=="undefined"&&titleSplash)){var pt=pointerToScreen(e),w=v26BtnAt(pt.x,pt.y);
    if(w){if(w==="g"){if(!v26Gadget()){try{sfx("click");}catch(er){}}}else{if(!v26Hyper()){try{sfx("click");}catch(er){}}}return;}}}catch(err){}
  return _pd.apply(this,arguments);};})();
window.addEventListener("keydown",function(e){if(!game||game.state!=="playing")return;if(e.key==="g"||e.key==="G")v26Gadget();if(e.key==="h"||e.key==="H")v26Hyper();});

/* ---------------- menus ---------------- */
function v26HeroName(id){var h=HEROES.filter(function(q){return q.id===id;})[0];return h?h.name:id;}
function v26TokBar(x,y,w,h,hero,showTxt){var c=v26NextCost(hero),have=v26Tok(hero),f=c?Math.min(1,have/c.t):1,full=c&&have>=c.t;
  ctx.fillStyle="rgba(0,0,0,0.55)";v232Skew(ctx,x,y,w,h,3);ctx.fill();if(f>0){var g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,full?"#43a047":"#e65100");g.addColorStop(1,full?"#b9f6ca":"#ffb74d");ctx.fillStyle=g;v232Skew(ctx,x,y,Math.max(5,w*f),h,3);ctx.fill();ctx.fillStyle="rgba(255,255,255,0.28)";ctx.fillRect(x+3,y+1,Math.max(0,w*f-7),Math.max(1,h*0.25));}
  if(showTxt){var tk=v26TokIcon(h+8);ctx.drawImage(tk,x-h*0.5-4,y+h/2-(h+8)/2,h+8,h+8);v253T(c?have+"/"+c.t:"MÁX",x+w/2+h*0.3,y+h/2+0.5,Math.min(10,h-1),w-h,"#fff","center","900");}}
function v26LvBadge(x,y,s,lv,glow){ctx.save();ctx.translate(x,y);var R=s/2;v26Path(ctx,[0,-R,R*0.87,-R*0.5,R*0.87,R*0.5,0,R,-R*0.87,R*0.5,-R*0.87,-R*0.5]);var g=ctx.createLinearGradient(0,-R,0,R);
  g.addColorStop(0,lv>=10?"#fff59d":"#b3e5fc");g.addColorStop(0.5,lv>=10?"#ffb300":"#3d7bff");g.addColorStop(1,lv>=10?"#a65d00":"#152a7a");ctx.fillStyle=g;ctx.fill();ctx.lineWidth=Math.max(1.5,s*0.07);ctx.strokeStyle="#0a0a1e";ctx.stroke();
  if(glow){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=glow;ctx.drawImage(glowSpr("#80d8ff"),-s,-s,s*2,s*2);ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;}
  v253T(String(lv),0,1,s*0.5,s*0.8,"#fff","center","900","rgba(0,0,0,0.7)");ctx.restore();}
/* level header on ESTADÍSTICAS */
function v26LevelHeader(h,x,y,w,hh,pal,pre){var hero=h.id,lv=v26Level(hero),c=v26NextCost(hero),locked=v253Locked(hero),since=(MENU.t||0)-V26.lvT,pop=V26.lvHero===hero&&since<0.7?Math.sin(Math.min(1,since/0.7)*Math.PI):0;
  ctx.fillStyle="rgba(255,255,255,0.06)";v232Cham(ctx,x,y,w,hh,6);ctx.fill();ctx.strokeStyle=v232A("#ffb74d",0.45);ctx.lineWidth=1;v232Cham(ctx,x+0.5,y+0.5,w-1,hh-1,6);ctx.stroke();
  v26LvBadge(x+hh/2+2,y+hh/2,hh-6+pop*8,lv,pop*0.8);
  var bw=Math.min(150,w*0.32),bx=x+w-bw-6,mx=x+hh+8,mw=bx-mx-10;
  v253T("NIVEL "+lv+(lv>=10?" · MÁXIMO":" → "+(lv+1)),mx,y+8,9,mw,"#ffe0b2","left","900",0);
  v26TokBar(mx+10,y+15,mw-10,10,hero,1);
  var m0=v26LvMul(lv),m1=c?v26LvMul(lv+1):m0,hp=Math.round(((pre&&pre.hp0)||h.hp)),dm=h.dmg||100;
  v253T("❤️ "+Math.round(hp*m0)+(c?" → "+Math.round(hp*m1):"")+"   💥 "+Math.round(dm*m0)+(c?" → "+Math.round(dm*m1):"")+"   (+"+Math.round((m0-1)*100)+" %)",mx,y+hh-5.5,8,mw,"#b9f6ca","left","800",0);
  if(locked)mButton("v26_lvl",bx,y+(hh-30)/2,bw,30,"BLOQUEADO","🔒","grey",{fs:11});
  else if(!c)mButton("v26_lvl",bx,y+(hh-30)/2,bw,30,"NIVEL MÁX","⭐","gold",{fs:12});
  else{var q=v26CanLevel(hero);mButton("v26_lvl",bx,y+(hh-30)/2,bw,30,"MEJORAR 🪙"+fmtN(c.c),null,q.ok?"green":"grey",{fs:11,shine:q.ok?1:0});}
  if(pop>0&&typeof cfxSoft==="function"){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=pop*0.7;ctx.drawImage(cfxSoft("#80d8ff"),x-20,y-30,hh*2.4,hh*2.4);ctx.restore();}}
(function(){
  var _st=v253Stats;v253Stats=function(id){var S=_st.apply(this,arguments);var m=v26HeroMul(id),k=id+"|"+m,C=V26.stc||(V26.stc={});if(C[k])return C[k];var o={};for(var q in S)o[q]=S[q];o.dmg=Math.round(S.dmg*m);o.v=S.v.slice();o.v[0]=Math.min(1,S.hp/200);o.v[1]=Math.min(1,o.dmg/170);return (C[k]=o);};
  var _ds=v253DrawStats;v253DrawStats=function(h,D,x,y,w,hh,pal){var H=40;try{var base=HEROES.filter(function(q){return q.id===h.id;})[0]||h;var sc={x:0,y:0,vx:0,vy:0,hp:100,maxHp:100,speedMul:1,damageMul:1,armorMul:1,rangeMul:1,upgrades:{},weapons:[],cards:{}};
      var P=v26P(),sv=P.lv[h.id];P.lv[h.id]=1;try{applyHero(sc,h.id);}catch(e){}P.lv[h.id]=sv;if(sv==null)delete P.lv[h.id];v26LevelHeader(base,x,y,w,H,pal,{hp0:sc.maxHp});}catch(e){V26.err=(V26.err|0)+1;V26.errMsg=String(e&&e.message);}
    return _ds.call(this,h,D,x,y+H+6,w,hh-H-6,pal);};
  V253_TABS.push(["⚡","HABILIDADES"]);
  v253Tabs=function(x,y,w,pal,nOwn){var n=V253_TABS.length,gap=4,tw=(w-gap*(n-1))/n,hh=28;
    for(var i=0;i<n;i++){var on=V253.tab===i,xx=x+i*(tw+gap),k=mPressK("v3_tab"+i);ctx.save();ctx.translate(xx+tw/2,y+hh/2);ctx.scale(k,k);ctx.translate(-tw/2,-hh/2);
      if(on){var g=ctx.createLinearGradient(0,0,0,hh);g.addColorStop(0,v232A(pal,0.95));g.addColorStop(1,v232A(v232Shade(pal,-35),0.95));ctx.fillStyle=g;}else ctx.fillStyle="rgba(255,255,255,0.07)";
      v232Skew(ctx,0,0,tw,hh,6);ctx.fill();if(on){ctx.fillStyle="rgba(255,255,255,0.22)";v232Skew(ctx,3,2,tw-6,hh*0.42,5);ctx.fill();}
      ctx.strokeStyle=on?"rgba(255,255,255,0.65)":"rgba(255,255,255,0.14)";ctx.lineWidth=1.2;v232Skew(ctx,0.5,0.5,tw-1,hh-1,6);ctx.stroke();
      var lab=V253_TABS[i][1]+(i===2?" ("+nOwn+")":"");v253T(V253_TABS[i][0],12,hh/2,11,0,"#fff","center","700",0);v253T(lab,21,hh/2+0.5,9.5,tw-25,on?"#10081a":"#e6e0f0","left","900",0);
      ctx.restore();mHit("v3_tab"+i,xx,y,tw,hh,i);}
    return y+hh;};
  var _dsk=v253DrawSkins;v253DrawSkins=function(h,x,y,w,hh,pal){if(V253.tab===3)return v26DrawAbTab(h,x,y,w,hh,pal);return _dsk.apply(this,arguments);};
})();
function v26KindPill(x,y,k,size){var K=V26_KIND[k];return v253Pill(x,y,K.n,K.col,"#10081a",size||7.5);}
function v26RowBtn(a,x,y,w,h,idp){var B=v26BuyState(a),eq=v26Eq(a.hero,a.k)===a.id;
  if(B.own){if(a.k==="h")mButton(idp,x,y,w,h,"✔ TUYA",null,"purple",{fs:10});else mButton(idp,x,y,w,h,eq?"EQUIPADO ✔":"EQUIPAR",null,eq?"gold":"green",{fs:10});}
  else if(B.lock)mButton(idp,x,y,w,h,"🔒 NIVEL "+B.need,null,"grey",{fs:10});
  else mButton(idp,x,y,w,h,"🪙 "+fmtN(B.c),null,PROF.coins>=B.c||(PROF.gems|0)>=B.g?"teal":"grey",{fs:10,shine:1});}
/* hero screen: HABILIDADES tab */
function v26DrawAbTab(h,x,y,w,hh,pal){var L=v26List(h.id),n=L.length,gap=4,rh=Math.min(50,(hh-gap*(n-1))/n),i;
  for(i=0;i<n;i++){var a=L[i],yy=y+i*(rh+gap),B=v26BuyState(a),K=V26_KIND[a.k],eq=B.own&&(a.k==="h"||v26Eq(a.hero,a.k)===a.id);
    ctx.fillStyle=eq?v232A(K.col,0.16):"rgba(255,255,255,0.05)";v232Cham(ctx,x,yy,w,rh,6);ctx.fill();ctx.fillStyle=K.col;ctx.fillRect(x,yy+5,3,rh-10);
    if(eq){ctx.strokeStyle=v232A(K.col,0.8);ctx.lineWidth=1.3;v232Cham(ctx,x+0.6,yy+0.6,w-1.2,rh-1.2,6);ctx.stroke();}
    var isz=rh-6,ic=v26Icon(a.id,isz);ctx.save();if(B.lock)ctx.globalAlpha=0.5;if(ic)ctx.drawImage(ic,x+6,yy+3,isz,isz);ctx.restore();if(B.lock)v253T("🔒",x+6+isz-4,yy+8,8,0,"#fff","center","700",0);
    var tx=x+isz+12,bw=Math.min(104,w*0.27),tw=w-isz-12-bw-10,pw=v26KindPill(tx,yy+4,a.k,6.5);
    v253T(a.n,tx+pw+5,yy+9.5,10.5,tw-pw-5,"#fff","left","900");
    v253T(v253Ell(a.d,tw,8.5,"700"),tx,yy+rh-11,8.5,tw,"#cfc6df","left","700",0);
    v26RowBtn(a,x+w-bw-5,yy+(rh-26)/2,bw,26,"v26_ab"+i);MENU.hits[MENU.hits.length-1].data=a.id;
    mHit("v26_abrow"+i,x,yy,w-bw-10,rh,a.id);}
}
/* glass card: details, lock requirement, buy / equip */
function v26OpenCard(id){V26.card={id:id,t:MENU.t||0};try{sfx("card");}catch(e){}}
function v26DrawCard(){var C=V26.card;if(!C)return;var a=V26_BYID[C.id];if(!a){V26.card=null;return;}
  var u=clamp(((MENU.t||0)-C.t)/0.24,0,1),e=1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2),al=clamp(u*1.6,0,1),s=layout.safe,K=V26_KIND[a.k],B=v26BuyState(a),lv=v26Level(a.hero);
  ctx.save();ctx.globalAlpha=al*0.8;ctx.fillStyle="#05040b";ctx.fillRect(0,0,SW,SH);ctx.restore();mHit("v26_card_bg",0,0,SW,SH,null);
  var w=Math.min(SW-s.l-s.r-40,460);ctx.font=v232Font(10.5,"700");var wr0=v253Wrap(a.d+(a.k==="h"?" "+V26_HC_COMMON:""),w-24,10.5,"700",4),hh=Math.min(SH-s.t-s.b-20,82+wr0.l.length*wr0.f*1.3+6+40+60),x=(SW-w)/2,y=(SH-hh)/2;
  ctx.save();ctx.globalAlpha=al;ctx.translate(x+w/2,y+hh/2);ctx.scale(e,e);ctx.translate(-w/2,-hh/2);
  ctx.fillStyle="rgba(0,0,0,0.35)";v232Cham(ctx,-2,4,w+4,hh+2,12);ctx.fill();var g=ctx.createLinearGradient(0,0,0,hh);g.addColorStop(0,"rgba(34,30,56,0.97)");g.addColorStop(1,"rgba(14,12,26,0.98)");ctx.fillStyle=g;v232Cham(ctx,0,0,w,hh,12);ctx.fill();
  var hg=ctx.createLinearGradient(0,0,w,0);hg.addColorStop(0,v232A(K.col,0.35));hg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=hg;ctx.fillRect(0,0,w,70);ctx.strokeStyle=K.col;ctx.lineWidth=1.6;v232Cham(ctx,0.8,0.8,w-1.6,hh-1.6,12);ctx.stroke();
  var ic=v26Icon(a.id,64),bob=Math.sin((MENU.t||0)*2.4)*2;if(typeof cfxSoft==="function"){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.45;ctx.drawImage(cfxSoft(K.col),-6,-14,100,100);ctx.restore();}
  if(ic)ctx.drawImage(ic,12,8+bob,64,64);if(B.lock)v253T("🔒",70,16,13,0,"#fff","center","700",0);
  var tx=86,tw=w-86-46,pw=v26KindPill(tx,12,a.k,8);v253T(v26HeroName(a.hero).toUpperCase(),tx+pw+8,19,9,tw-pw-8,"#cfc6df","left","900",0);
  v253T(a.n,tx,40,17,tw,"#fff","left","900");
  var wr=v253Wrap(a.d+(a.k==="h"?" "+V26_HC_COMMON:""),w-24,10.5,"700",4),dy=82;for(var i=0;i<wr.l.length;i++)v253T(wr.l[i],12,dy+i*wr.f*1.3,wr.f,w-24,"#e6e0f0","left","700",0);
  var ry=dy+wr.l.length*wr.f*1.3+6;
  ctx.fillStyle="rgba(255,255,255,0.06)";v232Cham(ctx,12,ry,w-24,40,6);ctx.fill();ctx.fillStyle=K.col;ctx.fillRect(12,ry+6,3,28);
  if(B.own){v253T(a.k==="h"?"✔ Desbloqueada: úsala en partida con el botón morado":(v26Eq(a.hero,a.k)===a.id?"✔ Equipada: "+(a.k==="g"?"botón verde en partida · 3 usos por ronda":"activa siempre"):"Ya es tuya · toca EQUIPAR"),22,ry+20,10.5,w-44,"#b9f6ca","left","900");}
  else if(B.lock){v253T("Sube a "+v26HeroName(a.hero)+" a nivel "+B.need,22,ry+13,11.5,w-44,"#fff","left","900");v253T("Tú: nivel "+lv,22,ry+29,9,90,"#cfc6df","left","800",0);
    ctx.fillStyle="rgba(0,0,0,0.5)";v232Skew(ctx,112,ry+24,w-150,9,3);ctx.fill();ctx.fillStyle=K.col;v232Skew(ctx,112,ry+24,Math.max(6,(w-150)*Math.min(1,lv/B.need)),9,3);ctx.fill();}
  else{v253T("Elige cómo pagar:",22,ry+13,9,w-44,"#cfc6df","left","800",0);v253T("🪙 "+fmtN(B.c)+" monedas  ·  💎 "+fmtN(B.g)+" gemas",22,ry+29,11.5,w-44,"#fff","left","900");}
  ctx.restore();
  ctx.save();ctx.globalAlpha=al;var by=y+hh-46,bh=34;mButton("v26_card_x",x+w-40,y+8,32,30,"✕",null,"dark",{fs:15,r:6,enter:al});
  mButton("v26_card_no",x+12,by,96,bh,"CERRAR",null,"dark",{fs:12,enter:al});
  var bw=Math.min(150,(w-132)/2);
  if(B.buy){mButton("v26_buy_g",x+w-12-bw,by,bw,bh,"💎 "+fmtN(B.g),null,(PROF.gems|0)>=B.g?"teal":"grey",{fs:13,enter:al});mButton("v26_buy_c",x+w-12-bw*2-8,by,bw,bh,"🪙 "+fmtN(B.c),null,PROF.coins>=B.c?"green":"grey",{fs:13,shine:PROF.coins>=B.c?1:0,enter:al});}
  else if(B.lock)mButton("v26_card_hero",x+w-12-170,by,170,bh,"SUBIR DE NIVEL","⬆","purple",{fs:12,enter:al});
  else if(a.k!=="h"&&v26Eq(a.hero,a.k)!==a.id)mButton("v26_card_eq",x+w-12-150,by,150,bh,"EQUIPAR",null,"green",{fs:13,shine:1,enter:al});
  ctx.restore();}
/* missing tokens / coins card for the level button */
function v26LvlInfo(hero){var q=v26CanLevel(hero),c=v26NextCost(hero);if(q.why==="tok")menuToast("⚡ Te faltan "+q.need+" fichas de poder de "+v26HeroName(hero)+": juega con él, abre cofres o mira la TIENDA","#ffb74d");
  else if(q.why==="coins")menuToast("🪙 Te faltan "+fmtN(q.need)+" monedas para subir a nivel "+(v26Level(hero)+1),"#ffd54f");else if(q.why==="lock")menuToast("🔒 Primero tienes que liberar a "+v26HeroName(hero),"#ffd54f");try{sfx("hurt");}catch(e){}}

/* hero strip: level badge + token progress on each hero card */
(function(){var _dh=drawHeroes;drawHeroes=function(){var h0=MENU.hits.length;var r=_dh.apply(this,arguments);try{for(var i=h0;i<MENU.hits.length;i++){var q=MENU.hits[i];if(q.id!=="hs_dot"||!HEROES[q.data])continue;var hid=HEROES[q.data].id;if(v253Locked(hid))continue;
      var c=v26NextCost(hid),f=c?Math.min(1,v26Tok(hid)/c.t):1;ctx.fillStyle="rgba(0,0,0,0.65)";ctx.fillRect(q.x+3,q.y+q.h-5,q.w-6,3);ctx.fillStyle=c&&v26Tok(hid)>=c.t?"#69f0ae":"#ffb74d";ctx.fillRect(q.x+3,q.y+q.h-5,(q.w-6)*f,3);
      v26LvBadge(q.x+7,q.y+8,13,v26Level(hid),0);}
    if(V26.card)v26DrawCard();}catch(e){V26.err=(V26.err|0)+1;V26.errMsg=String(e&&e.message);}return r;};})();

/* ---------------- TIENDA › HABILIDADES ---------------- */
SHOP5.tabs.push(["⚡","HABILIDADES"]);
var V26_SHOPTAB=SHOP5.tabs.length-1;
function v26ShopHero(){var h=V26.heroShop||selectedHero||"classic";if(!V26_AB[h])h="classic";return h;}
function v26DrawShopTab(){var s=layout.safe,t=MENU.t||0,x0=s.l+12,gw=SW-s.l-s.r-24,y0=s.t+48,cy=y0+38,ch=SH-s.b-8-cy,hero=v26ShopHero(),i;
  /* hero chips */
  var HL=HEROES,hb=Math.min(118,(gw-6*(HL.length-1))/HL.length),hx0=SW/2-(hb*HL.length+6*(HL.length-1))/2;
  for(i=0;i<HL.length;i++){var H=HL[i],on=H.id===hero,hx=hx0+i*(hb+6),kk=mPressK("v26_sh_hero"+i),lock=v253Locked(H.id);
    ctx.save();ctx.translate(hx+hb/2,cy+17);ctx.scale(kk,kk);ctx.translate(-hb/2,-17);ctx.fillStyle=on?"rgba(255,183,77,0.24)":"rgba(255,255,255,0.07)";roundRect(ctx,0,0,hb,34,9);ctx.fill();
    ctx.strokeStyle=on?"#ffb74d":"rgba(255,255,255,0.2)";ctx.lineWidth=on?2:1.1;roundRect(ctx,0,0,hb,34,9);ctx.stroke();
    var th=typeof skinThumb==="function"?skinThumb(H.id,"orig",28):null;if(th)ctx.drawImage(th,3,3,28,28);if(lock)v253T("🔒",24,9,8,0,"#fff","center","700",0);
    v253T(H.name,35,10,9.5,hb-38,"#fff","left","900");if(!lock){v253T("Nv "+v26Level(H.id),35,21.5,8,30,"#80d8ff","left","900",0);var c=v26NextCost(H.id);ctx.fillStyle="rgba(0,0,0,0.55)";ctx.fillRect(35,26,hb-40,4);ctx.fillStyle=c&&v26Tok(H.id)>=c.t?"#69f0ae":"#ffb74d";ctx.fillRect(35,26,(hb-40)*(c?Math.min(1,v26Tok(H.id)/c.t):1),4);}
    ctx.restore();mHit("v26_sh_hero"+i,hx,cy,hb,34,H.id);}
  var py=cy+42,ph=ch-42,lw=Math.min(250,gw*0.3),rx=x0+lw+10,rw=gw-lw-10;
  /* left: level + fichas + packs */
  mPanel(x0,py,lw,ph,12,0.92);var lv=v26Level(hero),c2=v26NextCost(hero),lockH=v253Locked(hero);
  v26LvBadge(x0+28,py+28,38,lv,V26.lvHero===hero&&t-V26.lvT<0.6?0.8*(1-(t-V26.lvT)/0.6):0);
  v253T(v26HeroName(hero).toUpperCase(),x0+54,py+18,13,lw-60,"#fff","left","900");v253T(lv>=10?"NIVEL MÁXIMO":"NIVEL "+lv+" → "+(lv+1),x0+54,py+35,9,lw-60,"#ffe0b2","left","900",0);
  v26TokBar(x0+24,py+56,lw-36,12,hero,1);
  v253T((lw<190?"Fichas: juega con ":"FICHAS DE PODER: juega con ")+v26HeroName(hero)+" o abre cofres",x0+lw/2,py+78,7.5,lw-10,"#cfc6df","center","800",0);
  var by=py+88;if(lockH)mButton("v26_lvl",x0+10,by,lw-20,30,"BLOQUEADO","🔒","grey",{fs:11});else if(!c2)mButton("v26_lvl",x0+10,by,lw-20,30,"NIVEL MÁX","⭐","gold",{fs:12});
  else mButton("v26_lvl",x0+10,by,lw-20,30,"SUBIR A NV "+(lv+1)+" · 🪙"+fmtN(c2.c),null,v26CanLevel(hero).ok?"green":"grey",{fs:11,shine:v26CanLevel(hero).ok?1:0});
  var oy=by+38,nItems=V26_PACK.length+(v26P().gift==="pending"?1:0),oh=Math.max(22,Math.min(30,(py+ph-oy-8-5*(nItems-1))/nItems));
  for(i=0;i<V26_PACK.length;i++){var K=V26_PACK[i],left=v26PackLeft(i),can=!lockH&&left>0&&(K.cur==="gems"?(PROF.gems|0)>=K.p:PROF.coins>=K.p);
    mButton("v26_pack"+i,x0+10,oy+i*(oh+5),lw-20,oh,"+"+K.n+" ⚡  ·  "+(K.cur==="gems"?"💎 ":"🪙 ")+K.p+(K.max?"  ("+left+"/"+K.max+" hoy)":""),null,can?(K.cur==="gems"?"teal":"gold"):"grey",{fs:10});}
  if(v26P().gift==="pending")mButton("v26_gift",x0+10,oy+V26_PACK.length*(oh+5),lw-20,oh,"REGALO: 🪙"+V26_GIFT.coins+" + ⚡"+V26_GIFT.tok+" c/u","🎁","purple",{fs:10,shine:1});
  /* right: 5 ability cards */
  var L=v26List(hero),n=L.length,gap=7,cw=(rw-gap*(n-1))/n,chh=ph;
  for(i=0;i<n;i++){var a=L[i],xx=rx+i*(cw+gap),B=v26BuyState(a),KD=V26_KIND[a.k],e2=clamp((t-MENU.enterT)*4-i*0.15,0,1),kp=mPressK("v26_card"+i),eq=B.own&&(a.k==="h"||v26Eq(a.hero,a.k)===a.id);
    ctx.save();ctx.globalAlpha=e2;ctx.translate(xx+cw/2,py+chh/2+(1-e2)*20);ctx.scale(kp,kp);ctx.translate(-cw/2,-chh/2);
    var g=ctx.createLinearGradient(0,0,0,chh);g.addColorStop(0,v232A(KD.col,0.32));g.addColorStop(0.45,"rgba(26,20,40,0.96)");g.addColorStop(1,"rgba(12,10,22,0.98)");ctx.fillStyle=g;v232Cham(ctx,0,0,cw,chh,10);ctx.fill();
    ctx.strokeStyle=eq?"#ffffff":v232A(KD.col,0.75);ctx.lineWidth=eq?2.2:1.4;v232Cham(ctx,0.7,0.7,cw-1.4,chh-1.4,10);ctx.stroke();
    v253T(KD.n,cw/2,10,7.5,cw-8,KD.col,"center","900",0);
    var isz=Math.min(cw*0.62,chh*0.3),ic=v26Icon(a.id,isz);if(a.k==="h"&&typeof cfxSoft==="function"){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.35+0.15*Math.sin(t*3);ctx.drawImage(cfxSoft(KD.col),cw/2-isz,18,isz*2,isz*1.4);ctx.restore();}
    ctx.save();if(B.lock)ctx.globalAlpha=e2*0.55;if(ic)ctx.drawImage(ic,cw/2-isz/2,19+Math.sin(t*2+i)*1.5,isz,isz);ctx.restore();if(B.lock)v253T("🔒",cw/2+isz/2-4,24,11,0,"#fff","center","700",0);
    var ny=19+isz+6,nw=v253Wrap(a.n,cw-10,10.5,"900",2);for(var q=0;q<nw.l.length;q++)v253T(nw.l[q],cw/2,ny+5+q*(nw.f+2),nw.f,cw-10,"#fff","center","900");
    var dy=ny+nw.l.length*(nw.f+2)+8,dmax=Math.max(1,Math.floor((chh-dy-40)/10.5)),dw=v253Wrap(a.d,cw-10,8.5,"700",Math.min(5,dmax));for(q=0;q<dw.l.length;q++)v253T(dw.l[q],cw/2,dy+q*dw.f*1.25,dw.f,cw-10,"#cfc6df","center","700",0);
    ctx.restore();mHit("v26_card"+i,xx,py,cw,chh-36,a.id);
    v26RowBtn(a,xx+5,py+chh-33,cw-10,27,"v26_cb"+i);MENU.hits[MENU.hits.length-1].data=a.id;}
}
(function(){var _ds=drawShop;drawShop=function(){if(SHOP.tab!==V26_SHOPTAB)return _ds.apply(this,arguments);
  var gp=GEM_PACKS,mt=mText,sb=SHOP.buy;GEM_PACKS=[];SHOP.buy=null;mText=function(s){if(typeof s==="string"&&(s==="COMPRAR GEMAS"||s.indexOf("Precios de referencia")===0))return;return mt.apply(this,arguments);};
  try{_ds.apply(this,arguments);}finally{GEM_PACKS=gp;mText=mt;SHOP.buy=sb;}
  try{v26DrawShopTab();}catch(e){V26.err=(V26.err|0)+1;V26.errMsg=String(e&&e.message);}
  if(V26.card)v26DrawCard();};})();

/* ---------------- input (menus) ---------------- */
(function(){function ok(){try{sfx("click");}catch(e){}}
  var _ma=menuAction;menuAction=function(h){var st=game&&game.state,id=h&&h.id||"";
    if((st==="heroes"||st==="shop")&&V26.card){var C=V26.card,a=V26_BYID[C.id];
      if(id==="v26_card_x"||id==="v26_card_no"||id==="v26_card_bg"){ok();V26.card=null;return;}
      if(id==="v26_buy_c"||id==="v26_buy_g"){if(v26Buy(C.id,id==="v26_buy_g"?"gems":"coins")){V26.card=null;menuToast("✨ ¡"+a.n+" desbloqueada!",V26_KIND[a.k].col);}else{try{sfx("hurt");}catch(e){}menuToast(id==="v26_buy_g"?"💎 No tienes gemas suficientes":"🪙 No tienes monedas suficientes","#ffd54f");}return;}
      if(id==="v26_card_eq"){v26Equip(C.id);ok();V26.card=null;return;}
      if(id==="v26_card_hero"){ok();V26.card=null;if(st==="shop"){MENU.heroIdx=Math.max(0,HEROES.findIndex(function(q){return q.id===a.hero;}));menuGo("heroes");V253.tab=0;}else V253.tab=0;return;}
      return;}
    if(st==="heroes"||st==="shop"){var hero=st==="heroes"?(HEROES[MENU.heroIdx]||HEROES[0]).id:v26ShopHero();
      if(id==="v26_lvl"){if(v253Locked(hero)){if(st==="heroes")v253OpenHeroCard(hero);return;}if(v26LevelUp(hero)){menuToast("⬆ ¡"+v26HeroName(hero)+" sube a nivel "+v26Level(hero)+"!","#80d8ff");}else if(v26NextCost(hero))v26LvlInfo(hero);return;}
      if(/^v26_(ab|abrow|card|cb)\d$/.test(id)){var a2=V26_BYID[h.data];if(!a2)return;var B=v26BuyState(a2);
        if(B.own&&/^v26_(ab|cb)\d$/.test(id)&&a2.k!=="h"){if(v26Eq(a2.hero,a2.k)!==a2.id){v26Equip(a2.id);ok();}return;}
        v26OpenCard(a2.id);return;}
      if(/^v26_sh_hero\d$/.test(id)){ok();V26.heroShop=h.data;MENU.enterT=MENU.t;return;}
      if(/^v26_pack\d$/.test(id)){var i=+id.slice(8);if(v253Locked(hero))return;if(v26BuyPack(i,hero))menuToast("⚡ +"+V26_PACK[i].n+" fichas de poder para "+v26HeroName(hero),"#ffb74d");else{try{sfx("hurt");}catch(e){}menuToast(v26PackLeft(i)<=0?"⏱ Vuelve mañana: máximo "+V26_PACK[i].max+" al día":"No te llega para este paquete","#ffd54f");}return;}
      if(id==="v26_gift"){if(v26ClaimGift())menuToast("🎁 ¡Regalo de bienvenida: +"+V26_GIFT.coins+" 🪙 y +"+V26_GIFT.tok+" fichas por héroe!","#ffb74d");return;}}
    return _ma.apply(this,arguments);};
  var _mgo=menuGo;menuGo=function(st){V26.card=null;var r=_mgo.apply(this,arguments);try{var P=v26P();if(P&&P.gift==="pending"&&!V26.giftToast&&(st==="title"||st==="levels"||st==="heroes")){V26.giftToast=1;menuToast("🎁 Nuevo: niveles y habilidades. Regalo en TIENDA › HABILIDADES","#ffb74d");}}catch(e){}return r;};
  var _md=menuDown;menuDown=function(p){if(game&&game.state==="heroes"&&V26.card){MENU.hsSwipe=null;}return _md.apply(this,arguments);};
})();

/* ---------------- rewards: chests + end of run ---------------- */
(function(){var _cr=chestRewards;chestRewards=function(r){var out=_cr.apply(this,arguments);try{var w=bzRollTokenReward(r in V26_TOKROLL?r:"poco");var i=out.length;for(var k=0;k<out.length;k++)if(out[k].k==="skin"||out[k].k==="pieces"){i=k;break;}out.splice(i,0,w);}catch(e){}return out;};
  var _ra=rewardApply;rewardApply=function(w){if(w&&w.k==="tok"){bzGrantTokens(w.hero,w.n,"cofre");return w;}return _ra.apply(this,arguments);};
  var _rl=p21RewardLabel;p21RewardLabel=function(w){if(w&&w.k==="tok")return bzTokenLabel(w);return _rl.apply(this,arguments);};
  if(typeof rwAmount==="function"){var _am=rwAmount;rwAmount=function(w,e){if(w&&w.k==="tok")return "+"+Math.round(w.n*e);return _am.apply(this,arguments);};}
  var _pe=profRunEnd;profRunEnd=function(kind){var g=game,before=MENU.runDone;var r=_pe.apply(this,arguments);try{var p=g&&g.player;if(p&&!before&&MENU.runDone&&!g._v26tok&&V26_AB[p.hero]){g._v26tok=1;var L=MENU.lastRun||{},n=v26RunTokens(L.round||((g.wave|0)+1),L.kills||g.kills||0,!!L.win);
      if(n>0){bzGrantTokens(p.hero,n,"partida");L.tok={hero:p.hero,n:n};profSave();menuToast("⚡ +"+n+" fichas de poder para "+v26HeroName(p.hero),"#ffb74d");}}}catch(e){}return r;};})();

window.__v260={V:V26,AB:V26_AB,MUL:V26_MUL,COST:V26_COST,PRICE:V26_PRICE,PACK:V26_PACK,
  state:function(){var p=game&&game.player;return {lv:JSON.parse(JSON.stringify((v26P()||{}).lv||{})),tok:JSON.parse(JSON.stringify((v26P()||{}).tok||{})),own:Object.keys((v26P()||{}).own||{}),gift:(v26P()||{}).gift,
    uses:V26.uses,cd:+V26.cd.toFixed(2),meter:+V26.meter.toFixed(3),hyT:+V26.hyT.toFixed(2),st:JSON.parse(JSON.stringify(V26.st)),err:V26.err|0,errMsg:V26.errMsg||"",card:V26.card?V26.card.id:null,
    pl:p&&p.v26?{hero:p.hero,lv:p.v26.lv,g:p.v26.g,s:p.v26.s,h:p.v26.h,maxHp:p.maxHp,speedMul:+(p.speedMul||1).toFixed(3),fireCooldown:+(p.fireCooldown||0).toFixed(4),rangeMul:+(p.rangeMul||1).toFixed(3)}:null,fx:V26.fx.length,buffs:V26.buffs.map(function(b){return b.tag;})};},
  btns:function(){var B=v26Btns(),b=getSuperBtn();return {g:B.g,h:B.h,sup:b,showG:v26ShowG(),showH:v26ShowH()};},
  hit:function(id,data){var H=MENU.hits.filter(function(q){return q.id===id&&(data==null||q.data===data);});var q=H[H.length-1];if(!q)return null;return{x:q.x+q.w/2,y:q.y+q.h/2,w:q.w,h:q.h,x0:q.x,y0:q.y};},
  hits:function(re){var R=new RegExp(re);return MENU.hits.filter(function(q){return R.test(q.id);}).map(function(q){return {id:q.id,x:q.x,y:q.y,w:q.w,h:q.h,data:q.data};});},
  gadget:v26Gadget,hyper:v26Hyper,fill:function(){V26.meter=1;},levelUp:v26LevelUp,buy:v26Buy,equip:v26Equip,grant:bzGrantTokens,roll:bzRollTokenReward,canLevel:v26CanLevel,level:v26Level,mul:v26LvMul,runTokens:v26RunTokens,claimGift:v26ClaimGift,buyPack:v26BuyPack};
