/* v24.5.1 — HOTFIX: every world renders its own painted ground after any world/arena transition.
   Bug (live, v24.5): W4 -> menu -> W1 drew the W4 cloud map (sky2.webp) while MAP_DATA stayed the island (W1 hitboxes).
   Root cause: the W2/W3/W4 buildMap wrappers "remember the island art" by copying ART.arena. While W4 is built,
   ART.arena is sky2.webp, so W3.w1Img (and later WORLD.w1Img) were overwritten with the W4 image. The next World 1
   build then restored sky2.webp as "the island art".
   Fix: pin the W1 island image once (identified by its file name arena.webp, captured at load) and, after every
   overworld buildMap, make ART.arena and the remembered island images match the current world. Sub-arenas
   (hell arena, W2 cabins, W3 temple rooms, Yoshi cave, W4 mega arenas) are left alone: their builds run with
   HELL.building=1 or their "inside" flag set. No painted ground is modified; only which image is used. */
var WF={w1Img:null,fixes:0};
function wfName(im){return im&&im.src?String(im.src).split("/").pop().split("?")[0]:"";}
function wfPinW1(){
  if(WF.w1Img)return WF.w1Img;
  var c=[typeof ART!=="undefined"&&ART.arena,typeof WORLD!=="undefined"&&WORLD.w1Img,typeof W3!=="undefined"&&W3.w1Img,typeof HELL!=="undefined"&&HELL.islandImg],i;
  for(i=0;i<c.length;i++)if(wfName(c[i])==="arena.webp"){WF.w1Img=c[i];break;}
  return WF.w1Img;
}
(function(){try{var im=new Image();im.onload=function(){if(!WF.w1Img)WF.w1Img=im;};im.src="assets/env/arena.webp?v=24.5.1";}catch(e){}})();
function wfSubArena(){
  if(typeof HELL!=="undefined"&&(HELL.building||HELL.active))return 1;
  if(typeof CAB!=="undefined"&&CAB.inside>=0)return 1;
  if(typeof TD!=="undefined"&&TD.inside>=0)return 1;
  if(typeof YC!=="undefined"&&YC.inside)return 1;
  if(typeof ARN!=="undefined"&&ARN.in)return 1;
  return 0;
}
function wfWorldImg(){
  var cur=(typeof WORLD!=="undefined"&&WORLD.cur)|0;
  if(cur!==4&&typeof W4!=="undefined"&&W4.want)cur=4;
  if(cur!==3&&cur!==4&&typeof W3!=="undefined"&&W3.want)cur=3;
  if(cur===2)return (WORLD.img)||null;
  if(cur===3)return (typeof W3!=="undefined"&&W3.img)||null;
  if(cur===4)return (typeof W4!=="undefined"&&W4.img)||null;
  return wfPinW1();
}
function wfEnforce(){
  if(wfSubArena()||typeof ART==="undefined")return;
  var w1=wfPinW1(),img=wfWorldImg();
  /* the remembered "island art" must be the W1 island image, never another world's */
  if(w1){
    if(typeof WORLD!=="undefined"&&WORLD.w1Img&&WORLD.w1Img!==w1&&wfName(WORLD.w1Img)!=="ice.webp")WORLD.w1Img=w1;
    if(typeof W3!=="undefined"&&W3.w1Img&&W3.w1Img!==w1)W3.w1Img=w1;
    if(typeof HELL!=="undefined"&&HELL.islandImg&&HELL.islandImg!==w1&&wfName(HELL.islandImg)!=="hell.webp")HELL.islandImg=w1;
  }
  if(img&&ART.arena!==img){ART.arena=img;WF.fixes++;if(typeof map!=="undefined"&&map){map.chunks={};map.dirty=1;}}
}
(function(){
  var _bm=buildMap;buildMap=function(){var r=_bm.apply(this,arguments);try{wfEnforce();}catch(e){}return r;};
})();
