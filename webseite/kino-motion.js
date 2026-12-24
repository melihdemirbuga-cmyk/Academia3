/* Time-based motion solver. No wheel interception, no scroll snapping.
   The same target is approached continuously at different display frame rates. */
(function(g){
 'use strict';
 const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
 const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
 function approach(value,target,dt,rate=12){
  const next=target+(value-target)*Math.exp(-rate*Math.max(0,dt));
  return Math.abs(next-target)<.00015?target:next;
 }
 function position(value,target,dt){
  target=clamp(target);value=clamp(value);
  // A fast flick catches up promptly. Slow scrolling gets a softer follow.
  const rate=11+13*clamp(Math.abs(target-value)*5);
  return clamp(approach(value,target,dt,rate));
 }
 function chapter(value,previous,count=5){
  const q=clamp(value)*(count-1),candidate=Math.round(q);
  if(previous<0||Math.abs(candidate-previous)>1)return candidate;
  if(q>previous+.54||q<previous-.54)return candidate;
  return previous;
 }
 function layers(p,count=5){
  const q=clamp(p)*(count-1),lo=Math.min(count-2,Math.floor(q)),f=q-lo;
  return {lo,hi:lo+1,f,blend:smooth(f)};
 }
 const api={clamp,smooth,approach,position,chapter,layers};
 if(typeof module!=='undefined')module.exports=api;
 g.KinoMotion=api;
})(typeof globalThis!=='undefined'?globalThis:this);
