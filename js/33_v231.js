/* v23.1 — walkability + world select.
   1) The hero's TERRAIN footprint is his feet: at most PLAYER_R*1.08 against lava / water / cliffs, whatever his body size
      (giant skin, Gompa's Superataque growth). His body still collides with props and enemies at full size.
      Bridges and the gaps between structures were traced for this footprint (tests/walk_test.js sweeps them). */
var V231_FEET=CFG.PLAYER_R; /* bigger skins (giant, grown Gompa) walk on the hero's own footprint */
(function(){
  var _tr=terrR;
  terrR=function(ent,rad){var r=_tr.apply(this,arguments);if(typeof game!=="undefined"&&game&&ent&&ent===game.player&&r>V231_FEET)return V231_FEET;return r;};
})();
