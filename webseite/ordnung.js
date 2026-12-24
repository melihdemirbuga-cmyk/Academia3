"use strict";
(() => {
 function revealHash(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target)return;
  const details=target.matches("details")?target:target.closest("details");
  if(details){details.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));}
 }
 window.addEventListener("hashchange",revealHash);
 if(location.hash)revealHash();
 const prior=new Map();
 window.addEventListener("beforeprint",()=>document.querySelectorAll(".yearChapter").forEach(d=>{prior.set(d,d.open);d.open=true;}));
 window.addEventListener("afterprint",()=>{prior.forEach((v,d)=>d.open=v);prior.clear();});
})();