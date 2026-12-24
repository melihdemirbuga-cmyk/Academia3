/* The trail has no simulation history. Returning to a chapter restores its curve. */
(function(host){
 const {sin,cos,min,PI,abs}=Math;
 function ink(ctx,w,h,p,t,accent,act=-1,u=0){
  ctx.clearRect(0,0,w,h);
  const a=min(w,h)/2,q=p*4;
  ctx.save();ctx.translate(w/2,h/2);ctx.scale(a,-a);
  ctx.strokeStyle=accent;ctx.fillStyle=accent;ctx.lineCap='round';
  function curve(n){
   let m=host.Atelier.route(q-n*.0018,t);
   const v=Math.max(0,Math.min(1,(q-.05)/.55)),k=v*v*(3-2*v);
   return [m.x*k+(-.46-.007*n)* (1-k),m.y*k+(-.19-.003*n+.17*sin(n*.04))*(1-k)]
  }
  ctx.globalAlpha=.15;ctx.lineWidth=1/a;ctx.beginPath();
  ctx.ellipse(0,0,.74,.726,0,0,PI*2);ctx.stroke();
  for(let n=0;n<11;n++){
   ctx.beginPath();ctx.globalAlpha=(1-n/11)*.72;ctx.lineWidth=(1.9-.062*n)/a;
   const v=curve(9*n+6);ctx.moveTo(...v);
   for(let j=1;j<=6;j++)ctx.lineTo(...curve(9*n+6+j));ctx.stroke();
  }
  for(let n=0;n<19;n++){
   const k=n*2.39996+.05*t,r=.81+.12*sin(2.4*n+.91*t);
   ctx.globalAlpha=.29+.22*cos(t*2.2+n);
   ctx.beginPath();ctx.arc(r*cos(k),r*sin(k),(n%4===0?2:1.04)/a,0,2*PI);ctx.fill()
  }
  if(act===2||abs(q-2)<.39){
   const b=act===2?abs(sin(PI*u)):0;
   ctx.globalAlpha=.22*(1-b)*Math.max(0,1-abs(q-2)/.39);
   ctx.beginPath();ctx.ellipse(0,-.726,.261,.029,0,0,PI*2);ctx.fill()
  }
  ctx.restore()
 }
 host.Flug={ink};
})(globalThis);
