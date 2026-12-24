/* A cylindrical atlas of cut glass, sampled on a rotating ellipsoid.
   The same inverse projection is used for painting, display and printing. */
(function(host){
'use strict';
const {PI,cos,sin,asin,atan2,sqrt,min,max,floor,abs,pow}=Math,TAU=PI*2;
const canvas=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
const clamp=(v,a=0,b=1)=>max(a,min(v,b));
function random(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
const colors=['#00c6ba','#ffaa1b','#f43c25','#1350d8','#ac47ef','#fff3c9'];
const rgb=colors.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
const W=900,H=950,X=450,Y=394,R=292,B=232,A=1.135;
const M=180,N=10,TW=N*M,TH=M*3;
function layout(pattern){
 const list=[],rnd=random(778);
 for(let row=0;row<3;row++)for(let col=0;col<N;col++){
  const ox=(col+.5)*M,oy=(row+.5)*M,side=row!==1, alt=col%2;
  const point=(i,r)=>[cos(i*PI/8)*r,sin(i*PI/8)*r];
  function tile(poly,c,key){
   const mx=poly.reduce((n,p)=>n+p[0],0)/poly.length,my=poly.reduce((n,p)=>n+p[1],0)/poly.length;
   list.push({poly:poly.map(([x,y])=>[ox+x,oy+y]),x:ox+mx,y:oy+my,c,key:row+'-'+key,col,row,l:.84+rnd()*.23})
  }
  const main=side?(alt?0:3):(alt?3:0),second=side?(alt?1:0):alt?2:1;
  if(pattern===0){
   // A central jewel flanked by eight-pointed stars, kites and corner fans.
   tile(Array.from({length:8},(_,k)=>point(2*k+1,16)),5,0);
   for(let j=0;j<8;j++){
    const i=2*j,p=i=>point(i,90/max(abs(cos(i*PI/8)),abs(sin(i*PI/8))));
    tile([point(i-1,33),point(i,73),point(i+1,33),point(i+1,16),point(i-1,16)],second,1+j%2);
    tile([point(i,73),point(i+1,33),point(i+1,64)],main,3);
    tile([point(i+1,64),point(i+1,33),point(i+2,73)],main,3);
    tile([point(i,73),point(i+1,64),p(i+1),p(i)],j%2?3:5,4+j%2);
    tile([p(i+1),point(i+1,64),point(i+2,73),p(i+2)],j%2?5:3,6+j%2);
   }
  }else if(pattern===1){
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){
    const px=45*k-90,py=45*j-90;
    const points=[[px,py],[px+45,py],[px+45,py+45],[px,py+45]];
    if((k>=2)!==(j>=2))points.push(points.shift());
    const set=[0,3,5,1,2,1,5,3],shift=(row+col)%2*2;
    tile([points[0],points[1],points[2]],set[(j+shift+7-k+8)%8],j*8+k*2);
    tile([points[2],points[3],points[0]],set[(j+shift+k)%8],j*8+k*2+1);
   }
  }else{
   for(let j=0;j<2;j++)for(let k=0;k<2;k++){
    let cx=k*90-45,cy=j*90-45;
    const q=(n,r)=>{const [x,y]=point(n,r);return [cx+x,cy+y]};
    tile([0,4,8,12].map(i=>q(i,20)),1,0);
    for(let b=0;b<4;b++){
     const n=b*4;
     tile([q(n,20),q(n,45),q(n+2,63.64),q(n+4,45),q(n+4,20)],(b+j+k)%2?alt?4:3:side?0:5,1+(b+j+k)%2)
    }
   }
  }
 }
 return list;
}
const glassCache=new Map();
function glass(pattern){
 if(glassCache.has(pattern))return glassCache.get(pattern);
 const list=layout(pattern),map=canvas(TW,TH),c=map.getContext('2d',{willReadFrequently:true});
 const ids=new Uint16Array(TW*TH),br=new Uint8Array(TW*TH),spec=new Uint8Array(TW*TH),rng=random(210);
 list.forEach((v,n)=>{
  const k=n+1;c.beginPath();v.poly.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
  c.fillStyle='rgb('+(k>>8)+','+(k&255)+',0)';c.fill();
  c.lineWidth=3.1;c.strokeStyle='#000';c.stroke()
 });
 const data=c.getImageData(0,0,TW,TH).data;
 for(let i=0;i<ids.length;i++){let p=i*4,t=data[p]*256+data[p+1];ids[i]=t<=list.length?t:0}
 for(let y=0;y<TH;y++)for(let x=0;x<TW;x++){
  const i=y*TW+x,t=ids[i],noise=rng();
  if(!t){br[i]=45+noise*57;continue}
  const v=list[t-1],mottled=sin(x*.15+1.5*sin(y*.14))+cos(y*.32+x*.12)+sin(.057*x+.14*y);
  const gleam=ids[i-TW]!==t||ids[i-1]!==t,bevel=ids[i+TW*2]!==t||ids[i+2]!==t;
  br[i]=clamp(v.l*181+mottled*10+noise*28-(bevel?60:0),0,255);
  spec[i]=gleam?114+noise*95:noise>.988?84:noise*12+max(0,mottled-1.6)*39;
 }
 const result={list,ids,br,spec};glassCache.set(pattern,result);return result
}
function surface(width){
 const height=Math.round(width*B/R),can=canvas(width,height),c=can.getContext('2d'),pixels=c.createImageData(width,height);
 let points=width*height,uv=new Int32Array(points),luma=new Float32Array(points),shine=new Float32Array(points),shade=new Float32Array(points);
 uv.fill(-1);
 for(let j=0;j<height;j++){
  const y=(j+.5)/height*2-1;
  if(abs(y)>sin(A))continue;
  const v=floor((asin(y)/A+1)*TH/2)*TW;
  for(let i=0;i<width;i++){
   const x=(i+.5)/width*2-1,z=sqrt(1-x*x-y*y),k=j*width+i;
   if(!z)continue;
   uv[k]=v+floor((atan2(x,z)/TAU+.5)*TW);
   luma[k]=(.24+.87*z**1.25)*(1-.37*y*y);
   shade[k]=max(0,z-.65)*.28;
   shine[k]=pow(max(0,-x*.54-y*.56+z*.628),65)*81+pow(max(0,x*.86-y*.24+z*.45),95)*62;
   pixels.data[k*4+3]=255
  }
 }
 return function(tex,palette,rot,light){
  const shift=Math.round(((rot/TAU%1)+1)%1*TW),dst=pixels.data;
  for(let i=0;i<points;i++){
   const a=uv[i];if(a<0)continue;
   const p=i*4,idx=a+shift-(a%TW+shift>=TW?TW:0),id=tex.ids[idx],shadeGlass=luma[i]*(.23+.82*light),power=shadeGlass*tex.br[idx]/192;
   const s=shine[i]+tex.spec[idx]*(.42+light*.58)+shade[i]*light*150;
   const color=id?rgb[palette[id-1]]:grout;
   dst[p]=color[0]*power+s;dst[p+1]=color[1]*power+s*.97;dst[p+2]=color[2]*power+s*.89;
  }
  c.putImageData(pixels,0,0);return can;
 }
}
const grout=[110,79,44];
function hit(tex,x,y,rot){
 x=(x-X)/R;y=(y-Y)/B;
 const z=sqrt(1-x*x-y*y);if(!z||abs(y)>=sin(A))return -1;
 const u=(floor((atan2(x,z)/TAU+.5)*TW)+Math.round(((rot/TAU%1)+1)%1*TW))%TW,v=floor((asin(y)/A+1)*TH/2);
 for(let r=0;r<=4;r++)for(let offset of [r,-r,r*TW,-r*TW,r*TW+r,-r*TW-r]){
  const n=tex.ids[u+v*TW+offset];if(n)return n-1
 }
 return -1
}
function glow(c,x,y,w,h,color,alpha=1){
 c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=alpha;
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function metal(c,lit){
 c.save();c.translate(X,0);
 const rnd=random(563),brass=c.createLinearGradient(-160,0,160,0);
 const bands=['#130d0a','#895526','#f8c575','#69381a','#2e1b12','#ad743d','#ffe19d','#8f5221','#4a2712','#a8652e','#291808','#efad54','#3e230d'];
 bands.forEach((v,i)=>brass.addColorStop(i/(bands.length-1),v));
 function body(ys){
   const path=()=>{
    c.beginPath();ys.forEach(([y,w])=>c.lineTo(w,y));ys.slice().reverse().forEach(([y,w])=>c.lineTo(-w,y));c.closePath()
   };path();c.fillStyle=brass;c.fill();c.save();c.clip();
   const top=ys[0][0],h=ys[ys.length-1][0]-top;
   let g=c.createLinearGradient(0,top,0,top+h);['#110800bd','#e7b46342','#00000018','#1b090294','#ffe5bb63','#170b00bd'].forEach((col,i)=>g.addColorStop(i/5,col));c.fillStyle=g;c.fillRect(-180,top,360,h);
   for(let j=0;j<h*9;j++){
    c.fillStyle=j%3?'#1f0a0259':'#ffdf8565';c.fillRect(300*rnd()-150,top+rnd()*h,rnd()*2.9,rnd()*1.7)
   }
   c.restore()
 }
 function bead(x,y,r,light){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=light?'#241505':'#4c280c';c.fill();
  c.beginPath();c.arc(x-r*.11,y-r*.16,r*.75,0,TAU);c.fillStyle=light&&lit?'#ffcd70':'#b9803d';c.fill();
  c.beginPath();c.arc(x-r*.22,y-r*.3,r*.34,0,TAU);c.fillStyle='#ffedb9';c.fill()
 }
 function rim(y,w,h=8,dots=false){
  c.fillStyle='#241307';c.beginPath();c.roundRect(-w-1,y-1,w*2+2,h+2,h/2);c.fill();
  c.fillStyle=brass;c.beginPath();c.roundRect(-w,y,w*2,h,h/2);c.fill();
  const g=c.createLinearGradient(0,y,0,y+h);['#fff2c183','#fff9c155','#150700aa','#140700b8'].forEach((v,i)=>g.addColorStop(i/3,v));c.fillStyle=g;c.fill();
  if(dots)for(let x=-w+5;x<w-3;x+=7)bead(x,y+h/2,3,false)
 }
 function filigree(y,w,h,n){
  for(let i=0;i<n;i++){
   const a=PI*((i+.5)/n-.5),x=sin(a)*w;
   c.save();c.translate(x,y);c.scale(cos(a),1);
   c.beginPath();c.moveTo(0,-h);c.bezierCurveTo(2,-h*.5,13,h*.47,0,h);c.bezierCurveTo(-13,h*.47,-2,-h*.5,0,-h);
   c.fillStyle='#2e1606';c.fill();c.strokeStyle='#f8c986';c.lineWidth=.94;c.stroke();bead(0,h*.25,3,lit);c.restore()
  }
 }
 body([[24,1],[39,8],[52,16],[60,14],[69,7],[78,11],[81,13]]);
 rim(73,15,7);body([[79,13],[89,19],[96,23],[104,21],[114,14],[121,36],[129,71],[134,77]]);
 rim(112,25,7);rim(130,82,9,true);
 body([[138,77],[144,87],[153,110],[169,125],[179,128],[186,135]]);
 filigree(160,105,14,20);rim(176,132,9);rim(184,139,11,true);rim(194,145,6);
 body([[590,137],[605,129],[620,122],[636,102],[650,68],[653,60]]);
 rim(589,145,8);rim(597,139,11,true);rim(609,131,7);filigree(629,99,10,19);rim(645,82,8);
 body([[652,65],[666,37],[681,27],[697,24],[704,30],[716,35],[729,28],[742,23],[763,34],[774,61],[787,101],[795,132],[804,145],[814,147],[822,155]]);
 rim(674,38);rim(690,32,8,true);rim(708,40,9);rim(726,38,7);rim(745,32,7,true);
 rim(773,69,7);rim(792,126,7);filigree(808,142,8,24);
 rim(818,154,10,true);rim(828,160,10);rim(837,164,9);
 if(lit){c.globalCompositeOperation='screen';glow(c,0,193,166,63,'#ffb13e',.47);glow(c,0,597,193,72,'#ed8622',.52)}
 c.restore()
}
function ambience(c,lit){
 const rnd=random(617);c.save();
 if(lit){glow(c,450,416,445,465,'#ffb14f',.42);glow(c,445,808,451,88,'#f19737',.27)}
 else glow(c,430,330,406,390,'#32607b',.26);
 glow(c,451,848,260,32,'#000207',.97);
 for(let j=0;j<90;j++){
  const x=rnd()*900,y=rnd()*827;let a=rnd();
  if(j%9===0)glow(c,x,y,4+a*9,4+a*9,'#ffbe53',lit*.22);
  c.fillStyle='rgba(255,215,146,'+(lit*a*.64)+')';c.beginPath();c.arc(x,y,a*1.7,0,TAU);c.fill()
 }
 for(let j=0;j<58;j++){const y=847+rnd()*95;c.fillStyle='rgba(255,200,130,'+(rnd()*.09*lit)+')';c.fillRect(275+rnd()*335,y,3+rnd()*29,.7)}
 glow(c,450,863,160,32,'#f69727',lit*.15);c.restore();
}
function create(){
 const cache=new Map(),layers=new Map();
 const sheen=canvas(610,470);glow(sheen.getContext('2d'),305,235,305,235,'#ffb237',.065);
 const glowMap=colors.map(color=>{
  const a=canvas(144,144);glow(a.getContext('2d'),72,72,72,72,color);return a;
 });
 function layer(size,lit,metalLayer){
  const key=size+'-'+lit+'-'+metalLayer;
  if(layers.has(key))return layers.get(key);
  const a=canvas(size,Math.round(H*size/W)),g=a.getContext('2d');g.scale(size/W,size/W);
  if(metalLayer)metal(g,lit);else ambience(g,lit);
  if(layers.size>=8)layers.clear();layers.set(key,a);return a
 }
 return function paint(ctx,t,palette,rot,light,res=770){
  if(!cache.has(res)){if(cache.size>=3)cache.clear();cache.set(res,surface(res))}
  const object=cache.get(res)(t,palette,rot,light),sz=res>960?1600:900;
  const drawLayer=(f)=>{ctx.save();if(light<1){ctx.globalAlpha=1-light;ctx.drawImage(layer(sz,0,f),0,0,W,H)}
   if(light>0){ctx.globalAlpha=light;ctx.drawImage(layer(sz,1,f),0,0,W,H)}ctx.restore()};
  drawLayer(false);
  if(light>0){
   ctx.save();ctx.globalCompositeOperation='screen';
   for(let j=0;j<19;j++){
    const u=j/18-.5,x=u*484,y=Y+92;
    const k=hit(t,X+x,y,rot);
    if(k<0)continue;
    ctx.save();ctx.translate(X+u*633,824+20*cos(u*5));ctx.rotate(u*.29);
    ctx.globalAlpha=light*(.19+.075*cos(j*13));
    ctx.drawImage(glowMap[palette[k]],-83,-26,166,52);
    ctx.restore()
   }
   ctx.restore()
  }
  ctx.drawImage(object,X-R,Y-B,2*R,2*B);
  if(light>0){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=light;ctx.drawImage(sheen,X-305,Y-235);ctx.restore()}
  drawLayer(true);
 }
}
function wallpaper(c,draw,tex,colors,rot,lit){
 const w=c.canvas.width,h=c.canvas.height;c.save();c.scale(w/1440,h/2560);
 const g=c.createLinearGradient(0,0,900,2560);g.addColorStop(0,'#06131e');g.addColorStop(.52,'#112e3c');g.addColorStop(1,'#060f18');
 c.fillStyle=g;c.fillRect(0,0,1440,2560);
 glow(c,720,1300,1060,1160,'#3f6585',.19);
 const rnd=random(207);
 for(let i=0;i<195;i++){
 const x=rnd()*1440,y=rnd()*2230,r=rnd()*2.2;
 c.beginPath();c.fillStyle='rgba(255,232,174,'+rnd()*.5+')';c.arc(x,y,r,0,TAU);c.fill()
 }
 c.translate(0,608);c.scale(1.6,1.6);draw(c,tex,colors,rot,lit,1232);c.restore()
}
host.Glas={glass,hit,create,layout,colors,wallpaper};
})(globalThis);
