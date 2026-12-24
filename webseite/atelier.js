/* Academia Berlin | local WebGL 2 model workshop. Coordinates in object space.
   Each vertex has position, normal, surface coordinates, pigment, material and occlusion. */
(function(host){
'use strict';
const {sin,cos,sqrt,PI,abs,pow,min,max}=Math,T=2*PI;
const color=h=>h.match(/../g).map(a=>parseInt(a,16)/255);
const norm=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const cream=color('fff2da'),gold=color('e6b36a'),deep=color('183e4c'),teal=color('078c9b'),ink=color('183343'),red=color('d8492b'),honey=color('ffa921');
function geometry(id){
 const data=[];
 function put(p,n,uv,c,m,ao){data.push(...p,...n,...uv,...c,m,ao)}
 function tri(a,b,c,col,mat=0,occ=1){
  const n=norm(cross(sub(b,a),sub(c,a)));
  for(const p of [a,b,c])put(p,n,[p[0],p[1]],col,mat,occ)
 }
 function patch(U,V,fn,c,m){
  const a=[];for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
   const u=i/U,v=j/V,[p,n,uv,ao]=fn(u,v);a.push([p,n,uv||[u,v],c,m,ao??1]);
  }
  for(let j=0;j<V;j++)for(let i=0;i<U;i++){const k=j*(U+1)+i,l=k+U+1;
   for(const t of [k,k+1,l,l,k+1,l+1])put(...a[t])}
 }
 function lathe(profile,col,m,N=128,off=[0,0,0]){
  for(let j=1;j<profile.length;j++){
   const [r,z]=profile[j-1],[R,Z]=profile[j],dr=R-r,dz=Z-z;
   patch(N,1,(u,v)=>{let a=u*T,b=r+dr*v;
    return [[off[0]+b*cos(a),off[1]+b*sin(a),off[2]+z+v*dz],norm([dz*cos(a),dz*sin(a),-dr]),[u,b],profile[j][2]||1]},col,m)
  }
 }
 function torus(r,b,z,col,m,x=0,y=0){
  patch(112,12,(u,v)=>{let a=T*u,t=T*v,k=r+b*cos(t);return [[x+k*cos(a),y+k*sin(a),z+b*sin(t)],[cos(t)*cos(a),cos(t)*sin(a),sin(t)]]},col,m)
 }
 if(id===0){
  // A dart folded in six connected paper panels. Inner folds are darker.
  const tip=[1.54,.12,.02];
  for(let s of [-1,1]){
   const fold=[-.97,.10,.08],outer=[-1.21,1.16*s+.03,.29],inner=[-1.09,.14*s+.03,.17],spine=[-.88,.025,-.30];
   const sample=(a,b,u,v)=>tip.map((f,i)=>f*(1-u)+u*((1-v)*a[i]+v*b[i]));
   patch(24,36,(u,v)=>{let p=sample(inner,outer,u,v);
    p[2]+=u*(.038*sin(v*PI)+.061*max(0,(v-.916)*12)+.008*sin(v*10)*u*u);
    return [p,norm([.05,-s*(.13+.11*cos(v*PI)+(v>.916?.73:0)+.075*cos(v*10)*u*u),1]),[u,v],.73+.27*min(1,v*6)]},id===4?color('fff4cd'):color('fffaf0'),s>0?1:2);
   tri(tip,spine,inner,color('ebd5a5'),0,.92);
   tri(tip,fold,spine,color('b78850'),0,.74);
   tri(spine,inner,fold,color('a98253'),0,.75);
   const edge=outer.map((x,i)=>x+[.012,-.015*s,.026][i]);
   const flap=sample(inner,outer,1,.913);flap[2]+=.011;
   const lip=outer.slice();lip[2]+=.057;
   tri(tip,lip,edge,deep);tri(tip,edge,flap,teal);
   patch(24,2,(u,v)=>{const p=sample(inner,outer,u,0);
    return [[p[0],p[1]+s*v*.045*u,p[2]+(.005-.055*v)*u],norm([0,-s,.4]),[u,v],.77]},cream,0);
   tri(tip,outer,edge,teal);tri(tip,inner,fold,cream,0,.74)
  }
 }else if(id===1){
  // Bent hardback, individually profiled sheets and a loose leaf at the binding.
  for(const s of [-1,1]){
   function sheet(width,height,offset,bend,col,mat,ao=1){
    function pos(u,v){return [s*(.014+width*u),(v-.5)*height,
     .09+offset+.22*(1-Math.exp(-u*10))-.18*u+bend*u*u*(.66+.34*cos(v*PI))+.026*sin(PI*v)*u]}
    patch(42,8,(u,v)=>{const p=pos(u,v),n=norm(cross(sub(pos(u+.0002,v),p),sub(pos(u,v+.0002),p)));
     return [p,n,[s<0?1-u:u,v],ao*(.49+.51*(1-Math.exp(-u*13)))]},col,mat)
   }
   sheet(1.34,2.03,-.254,0,deep,8);sheet(1.34,2.03,-.20,0,teal,8);
   for(let j=0;j<=11;j++)sheet(1.266+.003*sin(j*6),1.914,-.175+j*.015,j*.001,cream,0,.89+.01*j);
   sheet(1.27,1.91,.013,.055,cream,s===1?13:0);
   sheet(1.267,1.91,.024,s===1?.18:.10,cream,s===1?4:3);
   for(let e of [-1,1]){
    patch(36,1,(u,v)=>[[s*(.014+1.34*u),e*1.015,.09-.254+.054*v+.22*(1-Math.exp(-u*10))-.18*u],[0,e,0]],teal,8);
    patch(32,1,(u,v)=>[[s*(.014+1.266*u),e*.957,.09-.175+.173*v+.22*(1-Math.exp(-u*10))-.18*u],[0,e,0],[u,v]],cream,5)
   }
   patch(12,1,(u,v)=>[[s*1.28,(u-.5)*1.914,-.045+.174*v+.026*sin(PI*u)],[s,0,0],[u,v]],cream,5);
   patch(12,1,(u,v)=>[[s*1.354,(u-.5)*2.03,-.124+.054*v+.026*sin(PI*u)],[s,0,0]],teal,8)
  }
  for(let k=0;k<11;k++){
   let yy=-.87+.173*k;
   patch(14,6,(u,v)=>{const phi=PI*u,b=v*T,rad=.049+.008*cos(b);
    return [[rad*cos(phi),yy+.008*sin(b),.137+rad*sin(phi)],[cos(phi)*cos(b),sin(b),sin(phi)*cos(b)]]},gold,7)
  }
  patch(24,1,(u,v)=>[[.092*cos(u*PI),2.02*(v-.5),-.11-.085*sin(u*PI)],[cos(u*PI),0,-sin(u*PI)]],deep,8);
  patch(2,20,(u,v)=>[[.74+.145*u+.03*sin(v*4),-.79-.48*v+.06*(1-abs(u*2-1))*v,.138-.118*v*v],[0,-.3*v,1]],honey,8)
 }else if(id===2){
  patch(144,80,(u,v)=>{const a=T*u,b=(v-.5)*PI;let n=[cos(a)*cos(b),sin(b),sin(a)*cos(b)];return [n.map(k=>k*1.14),n,[u,v]]},color('d57630'),6)
 }else if(id===4){
  const black=color('13232b'),rim=color('394652'),body=color('f4e3bf');
  function block(x,y,z,w,h,d,r,c,m=0){
   const H=[w*.5,h*.5,d*.5];
   for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){
    let a=(axis+1)%3,b=(axis+2)%3;
    const k=(u,l)=>u<.5?-l+r*min(1,u*2.5):l-r*min(1,(1-u)*2.5);
    patch(10,10,(u,v)=>{
     let p=[0,0,0];p[axis]=sign*H[axis];p[a]=k(u,H[a]);p[b]=k(v,H[b]);
     let q=p.map((t,i)=>max(-H[i]+r,min(H[i]-r,t))),n=norm(sub(p,q));
     return [q.map((t,i)=>t+n[i]*r+[x,y,z][i]),n,[u,v]]
    },c,m)
   }
  }
  block(0,0,0,2.38,1.66,.86,.175,body);
  block(0,-.364,.002,2.398,.915,.873,.094,deep,8);
  block(0,-.644,.405,2.132,.206,.139,.058,black,8);
  block(0,-.634,.480,1.871,.044,.024,.009,rim);
  block(0,-.625,.495,1.811,.012,.008,.003,cream);
  block(-.76,.47,.426,.62,.385,.088,.042,black,8);
  block(-.76,.47,.474,.53,.293,.042,.019,cream);
  for(let i=0;i<10;i++)block(-.986+.05*i,.47,.50,.014,.254,.014,.005,color('cab994'),7);
  block(.736,.47,.418,.544,.392,.11,.050,black);
  block(.736,.47,.47,.413,.264,.05,.024,teal,12);
  block(.736,.47,-.428,.39,.255,.046,.017,black);
  block(0,.01,-.435,1.78,.74,.035,.017,black);
  for(let i=0;i<4;i++)block(-.125+.077*i,.58,.435,.076,.465,.023,.005,[red,honey,teal,deep][i]);
  const lens=[.012,.024,.445];
  lathe([[0,0],[.51,0],[.556,.02],[.58,.08],[.58,.156],[.54,.20],[.493,.217],[.49,.309],[.46,.344],[0,.344]],black,8,96,lens);
  torus(.539,.023,.629,gold,7,.012,.024);
  torus(.453,.023,.778,rim,7,.012,.024);
  torus(.381,.018,.792,deep,7,.012,.024);
  for(let r=.28;r<.37;r+=.023)torus(r,.008,.797,rim,7,.012,.024);
  lathe([[.278,.36],[.271,.376],[.19,.411],[.092,.423],[0,.426]],color('0d2731'),12,96,lens);
  lathe([[0,0],[.159,0],[.159,.062],[0,.062]],black,8,64,[-.837,-.066,.432]);
  lathe([[.133,0],[.133,.06],[.108,.08],[0,.086]],red,0,64,[-.837,-.066,.494]);
  for(let i=0;i<3;i++)lathe([[.046,0],[.046,.029],[0,.029]],i===0?red:gold,7,24,[.754+i*.122,-.048,.437]);
  const screw=color('84939b');
  for(let j=0;j<76;j++){
   let a=j*T/76;
   const dot=(i,z,r)=>[.012+r*cos(a+i),.024+r*sin(a+i),z];
   for(let v of [-1,1]){
    let A=dot(.023*v,.676,.494),B=dot(0,.676,.508),C=dot(0,.74,.508),D=dot(.023*v,.74,.494);
    tri(A,B,C,rim,7);tri(C,D,A,rim,7)
   }
  }
  for(const x of [-.99,.99])for(const y of [-.67,.67]){
   lathe([[0,0],[.035,0],[.035,.007],[.029,.014],[0,.014]],screw,7,24,[x,y,-.432]);
   block(x,y,-.448,.04,.008,.005,.002,black)
  }
  for(let i=0;i<8;i++)block(.65+i*.043,-.328,.442,.014,.146,.012,.005,black);
  torus(.119,.006,.56,color('952d19'),8,-.837,-.066);
  torus(.245,.007,.834,color('3b8095'),7,.012,.024);
  block(0,-.28,-.45,1.92,.556,.07,.032,deep,8);
  block(0,-.254,-.492,.384,.096,.021,.009,gold,7)
 }else{
  lathe([[0,-.21],[1.05,-.21],[1.12,-.20],[1.16,-.16],[1.17,-.11],[1.17,.09],[1.15,.16],[1.10,.21],[1.04,.215],[1,.18],[.976,.12],[.976,.05]],gold,7);
  torus(1.13,.031,.166,gold,7);torus(1.15,.027,-.152,gold,7);torus(.98,.024,.115,gold,7);
  torus(1.025,.012,.196,deep,8);torus(1.065,.017,-.206,gold,7);
  for(let i=0;i<132;i++){
    let a=T*i/132,F=(t,z,r)=>[r*cos(a+t),r*sin(a+t),z];
    for(let d of [-1,1]){let A=F(d*.017,-.095,1.17),B=F(0,-.095,1.183),C=F(0,.086,1.183),D=F(d*.017,.086,1.17);
    tri(A,B,C,gold,7);tri(C,D,A,gold,7)}
  }
  lathe([[0,.054],[.977,.054]],deep,9);
  lathe([[0,-.218],[1,-.218]],color('b08342'),10);
  torus(.208,.046,0,gold,7,0,1.34);
  lathe([[0,-.105],[.105,-.095],[.119,.05],[.095,.09],[0,.09]],gold,7,48,[0,1.15,0]);
  for(let s of [-1,1]){
    const tip=[0,s*.789,.128],mid=[0,0,.186];
    tri(tip,mid,[-.112,0,.11],s>0?red:cream,11);
    tri(tip,mid,[.112,0,.11],s>0?color('ff7350'):color('aec0bd'),11)
  }
  lathe([[0,.186],[.098,.185],[.089,.21],[.068,.235],[0,.235]],gold,7,48);
  torus(.049,.009,.235,deep,7);
  for(let i=0;i<4;i++){let a=PI*.25+i*PI*.5;
   lathe([[0,.062],[.036,.062],[.036,.076],[.025,.087],[0,.087]],gold,7,24,[.76*cos(a),.76*sin(a),0])
  }
  torus(.76,.008,-.221,deep,7);
  torus(.713,.006,-.221,gold,7)
 }
 return new Float32Array(data)
}
const vs=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec3 base;
layout(location=4) in float kind;
layout(location=5) in float occlusion;
uniform vec3 angle;
uniform vec4 frame;
uniform vec2 aspect;
uniform float time;
out vec3 P,N,B,L;
out vec2 U;
out float ao;
flat out int type;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
void main(){
 type=int(kind+.5);L=position;U=uv;B=base;ao=occlusion;vec3 n=normal;
 if(type==11){mat3 m=rz(.37*sin(time*1.22)+.078*sin(time*3.)+frame.w*6.2831853); L=m*L;n=m*n;}
 if(type==4){
  float f=.055*(1.+sin(time*1.5));L.z+=U.x*U.x*f;n.x-=.14*f*U.x*10.;
  float a=frame.w;float arc=sin(a*3.141593);
  float flap=arc*.36*sin(3.14*U.x);
  float oldZ=L.z;
  vec3 page=ry(-a*3.141593+arc*.35*(U.x-.5))*vec3(L.x,0.,0.);
  L.x=page.x;
  L.z=oldZ+page.z+flap+.04*a;
  n=ry(-a*3.141593+arc*.55*(U.x-.5))*n;
 }
 mat3 rot=rz(angle.z)*ry(angle.y)*rx(angle.x);
 P=rot*L;N=rot*n;
 float w=6.8-P.z;
 gl_Position=vec4((P.xy*frame.z*6.8+frame.xy*w)*aspect,-P.z,w);
}`;
const fs=`#version 300 es
precision highp float;
precision highp int;
in vec3 P,N,B,L;
in vec2 U;
in float ao;
flat in int type;
uniform sampler2D atlas;
uniform vec4 frame;
uniform vec3 angle;
uniform float time;
out vec4 outColor;
float sat(float v){return clamp(v,0.,1.);}
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
vec3 atlasAt(vec2 uv,vec2 cell){return texture(atlas,(clamp(uv,.002,.998)+cell)*.5).rgb;}
float shine(vec3 n,vec3 v,vec3 l,float k){return pow(sat(dot(normalize(v+l),n)),k);}
void main(){
 vec3 n=normalize(N),v=normalize(vec3(0,0,6.8)-P);
 if(dot(v,n)<0.)n=-n;
 vec3 c=B;
 vec3 key=normalize(vec3(-.69,.96,.78)),rim=normalize(vec3(1.,.50,-.22));
 float metal=0.,r=.7,occ=ao,grain=0.;
 if(type==1||type==2){
  float u=(1.54-L.x)/2.75;float vv=clamp(((L.y-.12+.09*u)*(type==1?1.:-1.)/max(.004,u)-.14)/1.02,0.,1.);c*=atlasAt(vec2(u,type==1?vv:1.-vv),vec2(0));c*=type==1?vec3(.973,.986,1.):vec3(.75,.875,.94);
  grain=.075*(hash(floor(U*750.))-.5);
  float ridge=U.y-.915;
  c*=1.-.19*exp(-abs(ridge)*150.)-.15*exp(-abs(U.y-.19)*130.);
  c+=.07*exp(-abs(ridge-.009)*260.);
  c*=.98+.019*cos(88.*U.y+sin(U.x*5.));
  occ*=.84+.16*smoothstep(.0,.11,U.y);
 }else if(type==13){
  c*=atlasAt(vec2(U.x,1.-U.y),vec2(0,1));
  occ*=.54+.46*smoothstep(.0,.36,frame.w);
  c*=.96+.04*cos(U.y*20.);

 }else if(type==3||type==4){c*=atlasAt(vec2(U.x,1.-U.y),type==3?vec2(1,0):vec2(0,1));grain=.044*(hash(floor(U*800.))-.5);
   if(type==4&&frame.w>.5){c=mix(c,vec3(.99,.957,.869),.94);c*=.98+.02*cos(225.*U.y);}
   c*=.91+.09*smoothstep(0.,.17,type==3?1.-U.x:U.x);
   if(type==3)occ*=1.-.35*smoothstep(.44,.9,frame.w);}
 else if(type==5){c*=.87+.083*cos(U.y*159.)+.038*sin(U.y*57.);}
 else if(type==6){
  vec3 b=normalize(L);
  float seam=min(abs(b.x),abs(b.y));
  seam=min(seam,abs(abs(b.z)-.48-.24*b.y*b.y+.17*b.x*b.x));
  float width=max(.002,fwidth(seam));
  float cut=1.-smoothstep(.012,.014+width,seam);
  float channel=1.-smoothstep(.006,.036+width,seam);
  vec2 grid=U*vec2(170.,85.);
  vec2 freq=fwidth(grid);
  grid.x+=.5*mod(floor(grid.y),2.);grid+=.16*vec2(hash(floor(grid)),hash(floor(grid)+23.));vec2 d=fract(grid)-.5;
  float peb=1.-smoothstep(.13,.49,length(d));
  float vis=1.-smoothstep(.28,.99,freq.x+freq.y*.25);
  vec3 tx=normalize(dFdx(P)),ty=normalize(dFdy(P));
  vec2 bump=vec2(dFdx(peb),dFdy(peb))/max(.05,length(freq));
  n=normalize(n-(tx*bump.x+ty*bump.y)*.075*vis*(1.-channel)+(tx*dFdx(channel)+ty*dFdy(channel))*.95);
  float randomGrain=hash(floor(grid));
  c=mix(vec3(.84,.338,.075)*(.92+.115*peb*vis+.065*randomGrain),vec3(.104,.07,.057),cut);
  occ*=1.-.49*channel;
  c*=1.-.14*vis*(1.-peb);
  c+=.061*exp(-abs(seam-.039)*117.);
  float valve=distance(b,normalize(vec3(-.69,.55,.47)));
  c=mix(c,vec3(.122,.075,.051),1.-smoothstep(.026,.034,valve));
  occ*=.35+.65*smoothstep(.003,.012,valve);
  grain=.046*(hash(floor(U*1320.))-.5);
  r=.45+.21*cut;
 }else if(type==7||type==10){
  metal=1.;r=.24;
  float line=length(L.xy)*1490.;
  grain=.048*(hash(floor(L.xy*800.))-.5)+.023*sin(line);
  n=normalize(n+.009*sin(line)*normalize(vec3(L.xy,.01)));
  if(type==10){float a=atan(L.y,L.x),rad=length(L.xy);
   float star=.28+.38*pow(abs(cos(a*4.)),9.);
   c*=1.-.52*(1.-smoothstep(.004,.011,abs(rad-star)));
   c*=.87+.13*smoothstep(.002,.009,abs(rad-.24));
  }
  if(type==10){float rad=length(L.xy);c*=.87+.13*smoothstep(.002,.012,abs(rad-.81));c*=.88+.12*smoothstep(.002,.012,abs(rad-.75));}
 }else if(type==8){vec2 p=(L.xy+L.z*vec2(.73,.41))*144.;
  grain=.073*(hash(floor(p))-.5);r=.56;
  n=normalize(n+vec3(sin(6.28*p.x),sin(6.28*p.y),0.)*.036);}
 else if(type==9){vec2 b=L.xy/.977;c=atlasAt(vec2(.5+.5*b.x,.5-.5*b.y),vec2(1));occ*=1.-.67*smoothstep(.80,1.,length(b));r=.32;
  float k=.37*sin(time*1.22)+.078*sin(time*3.)+frame.w*6.2831853;
  vec2 point=mat2(cos(k),-sin(k),sin(k),cos(k))*(L.xy-vec2(.044,-.066));
  float pen=abs(point.x)+.14*abs(point.y);
  occ*=.60+.40*smoothstep(.066,.145,pen);
  occ*=.36+.64*smoothstep(.045,.19,length(b));}
 else if(type==11){r=.28;}
 vec3 R=reflect(-v,n);
 float edge=pow(1.-sat(dot(v,n)),3.);
 vec3 sky=mix(vec3(.11,.105,.09),vec3(.46,.61,.77),.5+.5*R.y);
 float band=1.-smoothstep(.075,.25,abs(R.x+.43*R.y-.28));
 float strip=1.-smoothstep(.04,.14,abs(R.x+.5*R.z+.48));
 float box=1.-smoothstep(.21,.245,max(abs(R.y-.33),abs(R.x+.28)*.77));
 float edgeLight=1.-smoothstep(.055,.105,abs(R.y-.23*R.z+.54));
 vec3 env=sky*.86+vec3(1.22,1.17,1.10)*band+vec3(.82,.9,1.)*strip;
 env+=vec3(.66,.83,.98)*box+vec3(.99,.62,.27)*edgeLight;
 float k=sat(dot(n,key)),side=sat(dot(n,rim));
 vec3 col=(c+grain)*(.405+.59*k+.26*side+.089*n.y);
 col+=vec3(.95,.88,.79)*shine(n,v,key,18./r)*(.044/r)+vec3(.72,.85,.98)*edge*.14;
 col=mix(col,(c+grain)*(.14+.24*k+env*.92)+vec3(.18,.15,.11)*edge,metal);
 if(type==9){
  float windowBand=1.-smoothstep(.01,.08,abs(L.y-.54*L.x-.58+.24*R.y)-.126);
  col+=env*.05+edge*.2+vec3(.064,.091,.11)*windowBand;
 }
 if(type==12){
  vec2 q=(L.xy-vec2(.012,.024))/.28;
  float lens=length(q);
  col=vec3(.011,.045,.066)+env*vec3(.10,.18,.245)+edge*.29+shine(n,v,key,76.)*.38;
  if(lens<1.04){
   vec2 parallax=.086*vec2(sin(angle.y),sin(angle.x));
   vec2 uv=q+parallax;
   float t=atan(uv.y,uv.x),iris=length(uv)*cos(mod(t+.3927,.7854)-.3927);
   col*=.21+.65*smoothstep(.27,.29,iris);
   col+=vec3(.18,.19,.3)*exp(-abs(iris-.3)*90.);
   col+=vec3(.05,.21,.23)*exp(-abs(length(uv)-.74)*37.);
   col+=vec3(.16,.06,.24)*exp(-abs(length(uv)-.87)*47.);
   col+=vec3(.53,.87,1.)*exp(-24.*length(uv-vec2(-.28,.31)+parallax));
   col+=vec3(.35,.76,.98)*exp(-12.*length(uv-vec2(.36,-.46)));
  }
 }
 outColor=vec4(col*occ,1.);
}`;
const clamp=x=>max(0,min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function pose(i,d,time,turn=0,tilt=0,px=0,py=0,zoom=1){
 const j=i,fly=ease((abs(d)-.20)/.60),sign=Math.sign(d);
 const A=[[-.69,.13,.43],[-.44,-.34,-.16],[.27,-.30,-.34],[-.25,.36,.25],[-.24,-.36,.096]][i];
 const a=A[0]+sin(time*1.35)*.12+py*.15+tilt+.45*d;
 const b=A[1]+(j===2?time*.73:.40*sin(time*.95))+.18*px+turn+1.12*d;
 const c=A[2]+.12*sin(time*1.14)+d*.45;
 const scale=[.534,.488,.673,.59,.53][i]*zoom*(1-.999*fly);
 return {angle:[a,b,c],frame:[-.79*sign*fly+.038*px,.012+.042*sin(time*1.9)-.026*py-.23*fly,scale,0]};
}
// Hero and low-power renderer use the same path. A positive angle is counterclockwise.
function route(q,time){
 const t=(q-.58)*.79+.1,S=Math.sin(t*T),C=Math.cos(t*T);
 const x=.74*S,y=.725*C+.036*sin(q*PI)+.028*sin(time*1.6);
 return {x,y,bearing:Math.atan2(-.725*S,.74*C)-T*Math.floor(t+.5)};
}
function compose(p,turn,x,y,time,tilt,zoom,act=-1,u=0,large=false){
 const q=p*4,rows=[];
 if(large){const i=Math.round(q);return [{i,...pose(i,0,time,turn,tilt,x,y,zoom)}]}
 for(let i=1;i<5;i++){
  const d=q-i,f=abs(d);
  if(f>=.71)continue;
  const u0=pose(i,d,time,turn,tilt,x,y,zoom),a=u0.angle,b=u0.frame;
  const e=ease((f-.19)/.52);
  b[2]=[0,.465,.615,.54,.508][i]*(1-e);
  b[0]=-.52*Math.sign(d)*e+.028*x;
  b[1]=.055+.032*sin(time*1.8)-.033*y-.35*e;
  if(i===1){b[3]=.92*sin(PI*ease((d+.65)/.59));}
  if(i===2){
   const landing=clamp((d+.64)/.61);
   b[1]+=.31*(4*landing*(1-landing));a[1]+=d*3;
  }
  if(i===3){b[3]=ease((d+.69)/.55);a[2]-=d*.84;}
  if(i===act){
   const arc=sin(PI*u);
   if(i===1){b[3]=.99*sin(PI*ease(u));a[2]+=.15*arc;b[2]*=1-.12*arc}
   if(i===2){
    let h=u<.6?u/.6:(u-.6)/.4;
    b[1]+=(u<.6?.38:.16)*4*h*(1-h);
    b[2]*=1-.26*arc;a[1]+=T*ease(u)
   }
   if(i===3){b[3]+=ease(u)+.04*arc*sin(3*T*u);a[2]+=.22*arc;}
   if(i===4){b[2]*=1+.1*arc;a[0]+=.16*arc}
  }
  if(i===2){
   const cap=.943-1.17*b[2];
   const diff=b[1]-cap;
   b[1]=.5*(cap+b[1]-sqrt(diff*diff+.0009))
  }
  rows.push({i,...u0})
 }
 const f=ease(q/.64),m=route(q,time),start=pose(0,0,time,turn,tilt,x,y,zoom);
 const a=start.angle,b=start.frame;
 a[0]+=(-.62-a[0]+.18*sin(q*T*1.69))*f;
 a[1]+=(.13*cos(q*T*1.69)-a[1])*f;
 a[2]+=(m.bearing-a[2])*f;
 b[0]+=(m.x-b[0])*f;b[1]+=(m.y-b[1])*f;
 b[2]+=(.109-b[2])*f;
 if(act===0){const v=ease(u),k=sin(PI*v)*(1-f);b[0]+=.27*sin(T*v)*k;b[1]+=.31*k;b[2]*=1-.65*k;a[2]+=T*v}
 rows.push({i:0,...start});return rows
}

function make(canvas,onFail){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true,powerPreference:'low-power'});
 if(!gl||!gl.createShader||!host.AcademiaAtlas)return null;
 const program=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 const loc=Object.fromEntries(['angle','frame','aspect','time'].map(k=>[k,gl.getUniformLocation(program,k)]));
 const meshes=new Map();let loaded=false;
 const img=new Image();img.onload=()=>{
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const ext=gl.getExtension('EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 loaded=true;canvas.classList.add('model-ready')};img.onerror=onFail;img.src=host.AcademiaAtlas;
 function get(id){
  if(meshes.has(id))return meshes.get(id);
  const a=geometry(id),vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);
  let offset=0;[3,3,2,3,1,1].forEach((size,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,52,offset);offset+=size*4});
  const m={vao,count:a.length/13};meshes.set(id,m);return m
 }
 get(0);
 let next=1;function prepare(){if(next>4||gl.isContextLost())return;get(next++);if(host.requestIdleCallback)host.requestIdleCallback(prepare,{timeout:600});else setTimeout(prepare,130)}
 setTimeout(prepare,80);
 canvas.addEventListener('webglcontextlost',onFail,{once:true});
 return function(w,h,p,turn,x,y,time,tilt,zoom,act,u,large){
  if(!loaded)return;
  gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(loc.aspect,min(1,h/w),min(1,w/h));gl.uniform1f(loc.time,time);
  for(const pos of compose(p,turn,x,y,time,tilt,zoom,act,u,large)){
   const obj=get(pos.i);
   if(pos.i===0&&!large)gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.bindVertexArray(obj.vao);gl.uniform3fv(loc.angle,pos.angle);gl.uniform4fv(loc.frame,pos.frame);
   gl.drawArrays(gl.TRIANGLES,0,obj.count)
  }
 }
}
host.Atelier={make,geometry,vs,fs,pose,compose,route};if(typeof module!=='undefined')module.exports=host.Atelier;
})(globalThis);
