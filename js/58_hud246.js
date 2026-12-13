/* v24.6: HUD layout — the boss bar keeps the same design but is placed in the free space between the player panel
   (top-left) and the pause button / minimap (top-right), honouring safe-area (notch) insets. If that gap is too narrow
   the bar drops just below the player panel instead of overlapping it. Also used by the 48_tex241 gloss overlay. */
function hudPlayerRect(){
  var s=layout.safe,w=Math.min(228,SW*0.34);
  return{x:s.l+10,y:s.t+8,w:w,h:58};
}
function hudBossLayout(boss){
  var s=layout.safe,P=hudPlayerRect(),pb=getPauseBtn(),gap=10,bw,bx,by;
  var banner=game&&game.eventBannerT>0;
  if(boss&&boss.isThanos&&typeof HELL!=="undefined"&&HELL.active){
    bw=Math.min(300,SW-400);return{bx:(SW-bw)/2,by:SH-s.b-36,bw:bw,mode:"thanos"};
  }
  var freeL=P.x+P.w+gap, freeR=pb.x-gap, LR,RR;
  var E=banner?hudBannerRect():null;
  if(E&&E.y<P.y+P.h){
    /* event banner shares the top row: keep the boss bar beside it if there is room, else under it */
    LR=Math.min(freeR,E.x-gap)-freeL; RR=freeR-Math.max(freeL,E.x+E.w+gap);
    by=s.t+8;
    if(Math.max(LR,RR)>=208){if(RR>=LR)freeL=Math.max(freeL,E.x+E.w+gap);else freeR=Math.min(freeR,E.x-gap);}
    else by=E.y+E.h+6;
  }else by=s.t+8;
  var outer=Math.min(368,freeR-freeL);
  if(outer-8>=200){
    bw=outer-8;
    /* keep the bar on the screen centre whenever it fits in the free gap; otherwise shift it just enough */
    var sc=SW/2,c=Math.min(Math.max(sc,freeL+bw/2+4),freeR-bw/2-4);bx=c-bw/2;
    return{bx:bx,by:by,bw:bw,mode:"top"};
  }
  /* not enough room on the top row: sit just under the player panel, centred on screen but clear of the minimap */
  bw=Math.min(360,SW-s.l-s.r-24);
  bx=(SW-bw)/2;
  var mmL=SW-s.r-118-12-6;
  if(bx+bw+4>mmL-gap&&!(typeof ARN!=="undefined"&&ARN.in)){bx=Math.max(s.l+8,mmL-gap-bw-4);}
  by=P.y+P.h+6;if(E&&E.y>=P.y+P.h)by=E.y+E.h+6;
  return{bx:bx,by:by,bw:bw,mode:"below"};
}
/* event banner rect: top-centre like before; if it would cover the player panel or the pause button it drops just under the panel */
function hudBannerRect(){
  var s=layout.safe,P=hudPlayerRect(),pb=getPauseBtn(),bh=36,lab=(game.eventIcon?game.eventIcon+"  ":"")+(game.eventBanner||"");
  ctx.save();ctx.font="bold 16px system-ui,Segoe UI,sans-serif";var bw=Math.min(SW-48,Math.max(220,ctx.measureText(lab).width+40));ctx.restore();
  var x=(SW-bw)/2,y=s.t+8;
  if(x<P.x+P.w+8||x+bw>pb.x-8)y=P.y+P.h+6;
  return{x:x,y:y,w:bw,h:bh};
}
