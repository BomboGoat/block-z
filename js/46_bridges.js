/* v24.1 Block Z — stone bridges of World 1 and World 2.
   Collision around both bridges was re-traced (report_v241/tools/bridge_patch.py):
   - World 1: the river runs under the arch, so only the bridge top is walkable; the arch face, pillars and the water
     under it are solid (you can no longer walk "over" the front of the bridge).
   - World 2: the snow path runs through the arch, so heroes and zombies really pass UNDER the bridge: the masonry
     above the opening is redrawn over them and the tunnel is shaded. */
var BR241={occ:{br241:1},w2:{poly:[[529,468],[595,468],[595,562],[588,562],[588,516],[582,509],[570,503],[554,503],[542,509],[536,516],[536,562],[529,562]],
  box:[524,462,600,572],shade:[538,506,586,556]}};
function br241W2(){return typeof WORLD!=="undefined"&&WORLD.cur===2&&typeof W2_DATA!=="undefined"&&MAP_DATA===W2_DATA&&WORLD.img&&!(typeof HELL!=="undefined"&&HELL.active);}
function br241Busy(B){var b=B.box,i,z,p=game.player;if(p&&p.x>b[0]&&p.x<b[2]&&p.y>b[1]&&p.y<b[3])return 1;
  for(i=0;i<game.zombies.length;i++){z=game.zombies[i];if(!z.dead&&z.x>b[0]&&z.x<b[2]&&z.y>b[1]&&z.y<b[3])return 1;}return 0;}
function br241DrawShade(){
  if(!br241W2())return;var B=BR241.w2,s=B.shade,a=toScreen(s[0],s[1]),b=toScreen(s[2],s[3]);if(b.x<0||a.x>SW||b.y<0||a.y>SH)return;
  var g=ctx.createLinearGradient(0,a.y,0,b.y);g.addColorStop(0,"rgba(10,20,45,0.42)");g.addColorStop(0.7,"rgba(10,20,45,0.18)");g.addColorStop(1,"rgba(10,20,45,0)");
  ctx.save();ctx.fillStyle=g;ctx.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);ctx.restore();
}
function br241DrawOver(){
  if(!br241W2())return;var B=BR241.w2;if(!br241Busy(B))return;
  var im=WORLD.img,k=im.naturalWidth/CFG.MAP_W,P=B.poly,i,q,bx=B.box,a=toScreen(bx[0],bx[1]),b=toScreen(bx[2],bx[3]);
  ctx.save();ctx.beginPath();for(i=0;i<P.length;i++){q=toScreen(P[i][0],P[i][1]);if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);}ctx.closePath();ctx.clip();
  ctx.drawImage(im,bx[0]*k,bx[1]*k,(bx[2]-bx[0])*k,(bx[3]-bx[1])*k,a.x,a.y,b.x-a.x,b.y-a.y);
  ctx.restore();
}
(function(){
  var _ds=drawScorches;drawScorches=function(){var r=_ds.apply(this,arguments);if(typeof game!=="undefined"&&game&&game.player)br241DrawShade();return r;};
  /* the masonry above the arch joins the y-sort: units inside the tunnel (feet above its mouth) are drawn first */
  var _ro=ruinOccItems;ruinOccItems=function(list){if(br241W2()&&br241Busy(BR241.w2))list.push(ysItem(556,"occ",BR241.occ));return _ro.apply(this,arguments);};
  var _dro=drawRuinOcc;drawRuinOcc=function(o){if(o&&o.br241){br241DrawOver();return;}return _dro.apply(this,arguments);};
})();
window.__br241={busy:function(){return br241W2()?br241Busy(BR241.w2):-1;}};
