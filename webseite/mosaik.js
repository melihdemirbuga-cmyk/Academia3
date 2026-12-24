(()=>{
'use strict';
const $=id=>document.getElementById(id), cvs=$('lamp'),g=cvs.getContext('2d'),draw=Glas.create();
const langIds=['de','en','tr'],strings={
 back:['Zur Startseite','Home','Ana sayfa'],studio:['Mosaikwerkstatt','Mosaic studio','Mozaik atölyesi'],
 h:['Dein Licht.','Your light.','Senin ışığın.'],h2:['Deine Farben.','Your colours.','Senin renklerin.'],
 intro:['Wähle eine Farbe und tippe auf das Glas. Ziehe die Lampe zur Seite, um sie zu drehen.','Choose a colour and tap the glass. Drag sideways to turn the lamp.','Bir renk seç ve cama dokun. Lambayı döndürmek için yana doğru sürükle.'],
 pattern:['Muster','Pattern','Desen'],stars:['Sterne','Stars','Yıldızlar'],waves:['Wellen','Waves','Dalgalar'],bloom:['Blüten','Flowers','Çiçekler'],
 glass:['Glasfarbe','Glass colour','Cam rengi'],mix:['Überrasch mich','Surprise me','Beni şaşırt'],save:['Hintergrund speichern','Save wallpaper','Duvar kâğıdını indir'],
 apply:['Färben','Paint','Boya'],repeat:['Rundum','Repeat','Tüm desen'],single:['Ein Stein','One tile','Tek parça'],
 light:['Licht','Light','Işık'],undo:['Rückgängig','Undo','Geri al'],redo:['Wiederholen','Redo','Yinele'],ccw:['Nach links drehen','Turn left','Sola döndür'],cw:['Nach rechts drehen','Turn right','Sağa döndür'],
 lamp:['Mosaiklampe gestalten','Decorate your lamp','Lambanı tasarla'],lang:['Sprache','Language','Dil'],
 keys:['Pfeiltasten wählen einen Stein. Mit der Leertaste färben. Mit A und D drehen.','Select a tile with the arrow keys. Paint with Space. Rotate with A and D.','Oklarla bir parça seç. Boşluk tuşuyla boya. A ve D ile döndür.'],
 archive:['Zum Workshop im Lerncafé-Rückblick ↗','View the original workshop (DE) ↗','Atölyenin hikâyesi (DE) ↗'],
 footer:['Dein Entwurf bleibt in diesem Browser.','Your design stays in this browser.','Tasarımın bu tarayıcıda kalır.'],
 temp:['Ohne lokalen Speicher. Speichere dein Bild vor dem Schließen.','Storage unavailable. Save your wallpaper before leaving.','Depolama kapalı. Çıkmadan önce görseli kaydet.'],
 normal:['Handy-Hintergrund · PNG · 1440 × 2560','Phone wallpaper · PNG · 1440 × 2560','Telefon duvar kâğıdı · PNG · 1440 × 2560'],
 ready:['Dein Hintergrund ist bereit.','Your wallpaper is ready.','Duvar kâğıdın hazır.'],busy:['Bild wird erstellt …','Creating wallpaper …','Görsel hazırlanıyor …'],
 failed:['Speichern fehlgeschlagen. Bitte erneut versuchen.','Could not save. Please try again.','İndirilemedi. Lütfen tekrar dene.'],
 match:['Gleichartige Steine dieser Reihe ändern sich zusammen.','Matching tiles in this row change together.','Bu sıradaki benzer parçalar birlikte değişir.'],
 one:['Nur der angetippte Stein ändert sich.','Only the tile you touch changes.','Yalnız dokunduğun parça değişir.'],
 already:['Diese Farbe leuchtet hier schon.','This colour is already here.','Bu renk zaten burada.'],
 painted:['Steine gefärbt','tiles painted','parça boyandı'],paintedOne:['Stein gefärbt','tile painted','parça boyandı'],
 colors:[['Zusammenhalt','Mut','Freundschaft','Respekt','Verantwortung','Hilfsbereitschaft'],['Solidarity','Courage','Friendship','Respect','Responsibility','Kindness'],['Dayanışma','Cesaret','Dostluk','Saygı','Sorumluluk','Yardımseverlik']],
 tones:[['Türkis','Gold','Koralle','Blau','Violett','Creme'],['Turquoise','Gold','Coral','Blue','Violet','Cream'],['Turkuaz','Altın','Mercan','Mavi','Mor','Krem']]
};
const params=new URLSearchParams(location.search);
let lang=Math.max(0,langIds.indexOf(params.get('lang'))),t=k=>strings[k][lang];
const media=matchMedia('(prefers-reduced-motion: reduce)'),key='academia.mosaik.1',base=Math.PI/10,turn=2*Math.PI;
let data={model:0,colors:[0,1,2].map(n=>Glas.layout(n).map(p=>p.c)),lit:true,angle:base},stored=true;
try{
 const raw=JSON.parse(localStorage.getItem(key));
 if(raw&&[0,1,2].includes(raw.model)&&typeof raw.lit==='boolean'&&Number.isFinite(raw.angle)&&Array.isArray(raw.colors)&&data.colors.every((a,i)=>Array.isArray(raw.colors[i])&&a.length===raw.colors[i].length&&raw.colors[i].every(x=>Number.isInteger(x)&&x>=0&&x<6)))data=raw;
}catch{stored=false}
let pattern=data.model,tex=Glas.glass(pattern),angle=data.angle,aim=angle,light=media.matches?+data.lit:0,swatch=4,repeat=true,history=[],future=[],frame=0,last=0,grab=null,fling=0,selected=-1;
const colors=()=>data.colors[data.model],buttons=Array.from($('patterns').children),palette=$('palette');
const status=(k='normal')=>{$('status').textContent=t(k)};
function persist(){
 data.angle=aim%turn;
 try{localStorage.setItem(key,JSON.stringify(data))}catch{stored=false;$('footerText').textContent=t('temp')}
}
function snapshot(){return {model:data.model,colors:data.colors.map(a=>a.slice())}}
function remember(){history.push(snapshot());if(history.length>36)history.shift();future.length=0}
function restore(from,to){
 if(!from.length)return;to.push(snapshot());Object.assign(data,from.pop());sync();status()
}
function choose(i){
 swatch=i;
 [...palette.children].forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
 $('value').textContent=t('colors')[i];$('mark').style.setProperty('--swatch',Glas.colors[i]);
}
Glas.colors.forEach((v,i)=>{
 const b=document.createElement('button');b.style.setProperty('--swatch',v);if([2,3,4].includes(i))b.style.setProperty('--tick','#fff');
 b.onclick=()=>{choose(i);status(repeat?'match':'one')};palette.append(b)
});
function language(){
 document.documentElement.lang=langIds[lang];$('lang').value=langIds[lang];document.title=t('studio')+' · Academia Berlin';
 document.querySelectorAll('[data-i]').forEach(n=>n.textContent=t(n.dataset.i));
 for(const k of ['ccw','cw','undo','redo','lamp','lang']){$(k).setAttribute('aria-label',t(k));if(k!=='lamp')$(k).title=t(k)}
 [...palette.children].forEach((e,i)=>{e.title=t('tones')[i]+' · '+t('colors')[i];e.setAttribute('aria-label',e.title)});
 if(!stored)$('footerText').textContent=t('temp');choose(swatch);status()
}
$('lang').onchange=e=>{lang=langIds.indexOf(e.target.value);language()};
function sync(save=true){
 if(pattern!==data.model){pattern=data.model;tex=Glas.glass(pattern);selected=-1;$('mark').hidden=true}
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===data.model)));
 $('undo').disabled=!history.length;$('redo').disabled=!future.length;
 $('light').setAttribute('aria-pressed',String(data.lit));if(save)persist();schedule()
}
function schedule(){if(!frame)frame=requestAnimationFrame(render)}
function render(now){
 frame=0;let dt=last?Math.max(.001,Math.min(.045,(now-last)/1000)):1/60;last=now;
 if(!grab&&Math.abs(fling)>.012&&!media.matches){aim+=fling*dt;fling*=Math.exp(-dt*5.7)}else fling=0;
 angle+=(aim-angle)*(media.matches||grab?1:1-Math.exp(-dt*15));
 light+=(Number(data.lit)-light)*(media.matches?1:1-Math.exp(-dt*12));
 if(Math.abs(aim-angle)<.001)angle=aim;
 if(Math.abs(Number(data.lit)-light)<.006)light=+data.lit;
 const moving=angle!==aim||light!==+data.lit||fling;
 g.clearRect(0,0,900,950);draw(g,tex,colors(),angle,light,moving||grab?390:850);
 if(moving)schedule();else{last=0;if(!grab&&data.angle!==aim%turn)persist()}
}
function ping(p){
 if(media.matches||!p||!cvs.animate)return;
 const dot=document.createElement('i');dot.className='ping';dot.style.left=p.x/9+'%';dot.style.top=p.y/9.5+'%';
 dot.style.borderColor=Glas.colors[swatch];$('object').append(dot);
 const burst=dot.animate([{opacity:1,transform:'translate(-50%,-50%) scale(.25)'},{opacity:0,transform:'translate(-50%,-50%) scale(2.4)'}],{duration:480,easing:'ease-out'});
 burst.onfinish=burst.oncancel=()=>dot.remove()
}
function change(n,point){
 if(n<0)return;
 const item=tex.list[n],ids=[];
 tex.list.forEach((v,i)=>{if((i===n||repeat&&v.key===item.key)&&colors()[i]!==swatch)ids.push(i)});
 if(!ids.length){status('already');return}
 remember();ids.forEach(i=>colors()[i]=swatch);sync();ping(point);
 $('status').textContent=ids.length+' '+t(ids.length===1?'paintedOne':'painted')
}
buttons.forEach((b,i)=>b.onclick=()=>{if(i===data.model)return;remember();data.model=i;sync();status()});
$('undo').onclick=()=>restore(history,future);$('redo').onclick=()=>restore(future,history);
$('repeat').onclick=$('single').onclick=e=>{
 repeat=e.currentTarget.id==='repeat';$('repeat').setAttribute('aria-pressed',String(repeat));$('single').setAttribute('aria-pressed',String(!repeat));status(repeat?'match':'one')
};
$('mix').onclick=()=>{
 remember();const list=[0,1,2,3,4,5];
 for(let i=5;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 let next=tex.list.map(v=>list[v.c]);if(next.every((v,i)=>v===colors()[i]))next=next.map(v=>(v+1)%6);
 data.colors[data.model]=next;sync();status()
};
$('light').onclick=()=>{data.lit=!data.lit;sync();status()};
function hideCursor(){selected=-1;$('mark').hidden=true}
function turnBy(v){hideCursor();fling=0;aim+=Math.PI/5*v;schedule()}
$('ccw').onclick=()=>turnBy(1);$('cw').onclick=()=>turnBy(-1);
function at(e){
 const r=cvs.getBoundingClientRect();
 return {x:(e.clientX-r.left)*900/r.width,y:(e.clientY-r.top)*950/r.height}
}
cvs.onpointerdown=e=>{
 if(grab||!e.isPrimary||e.button!==0)return;
 hideCursor();fling=0;aim=angle;
 grab={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle,b:e.clientX,t:e.timeStamp,v:0,drag:false};
 cvs.setPointerCapture(e.pointerId)
};
cvs.onpointermove=e=>{
 if(!grab||e.pointerId!==grab.id)return;
 let dx=e.clientX-grab.x;
 if(Math.hypot(dx,e.clientY-grab.y)>6)grab.drag=true;
 if(!grab.drag)return;
 const k=3.65/cvs.getBoundingClientRect().width;
 aim=grab.a-dx*k;grab.v=Math.max(-5,Math.min(5,(grab.b-e.clientX)*k*1000/Math.max(8,e.timeStamp-grab.t)));
 grab.b=e.clientX;grab.t=e.timeStamp;schedule()
};
function end(e){
 if(!grab||grab.id!==e.pointerId)return;
 const tap=e.type==='pointerup'&&!grab.drag&&Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<=6;
 fling=!tap&&e.type==='pointerup'&&e.timeStamp-grab.t<75?grab.v:0;grab=null;
 if(tap){const p=at(e);change(Glas.hit(tex,p.x,p.y,angle),p)}
 schedule()
}
cvs.onpointerup=cvs.onpointercancel=cvs.onlostpointercapture=end;
function cursor(dx,dy){
 fling=0;aim=angle;
 const visible=[];
 tex.list.forEach((p,i)=>{
 const u=(p.x/1800-.5)*turn-angle,v=(p.y/540*2-1)*1.135;
 if(Math.cos(u)<.10)return;
 visible.push({i,x:450+292*Math.cos(v)*Math.sin(u),y:394+232*Math.sin(v)})
 });
 const cur=visible.find(p=>p.i===selected)||{x:450,y:394};
 let score=Infinity,best;
 for(const p of visible){
 const x=p.x-cur.x,y=p.y-cur.y,fwd=x*dx+y*dy;if((dx||dy)&&fwd<=4)continue;
 const d=Math.hypot(x,y)+2.4*Math.abs(x*dy-y*dx);
 if(d<score){score=d;best=p}
 }
 if(!best)return;
 selected=best.i;const m=$('mark');m.hidden=false;m.style.left=(best.x/9)+'%';m.style.top=(best.y/9.5)+'%'
}
cvs.onfocus=()=>{if(!grab&&cvs.matches(':focus-visible')){cursor(0,0);status('keys')}};
cvs.onblur=hideCursor;
cvs.onkeydown=e=>{
 let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(d)cursor(...d);
 else if(e.key===' '||e.key==='Enter'){if(selected<0)cursor(0,0);change(selected)}
 else if(['a','d'].includes(e.key.toLowerCase()))turnBy(e.key.toLowerCase()==='a'?1:-1);
 else return;e.preventDefault()
};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}});
$('save').onclick=()=>{
 const btn=$('save');btn.disabled=true;status('busy');
 const a=document.createElement('canvas');a.width=1440;a.height=2560;
 const scene=tex,p=colors().slice(),rot=angle,on=+data.lit;
 function failed(){status('failed');btn.disabled=false}
 setTimeout(()=>{try{
  Glas.wallpaper(a.getContext('2d'),draw,scene,p,rot,on);
  a.toBlob(blob=>{if(!blob){failed();return}
    const link=document.createElement('a'),url=URL.createObjectURL(blob);link.href=url;link.download='Academia-Berlin-Mosaik.png';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status('ready');btn.disabled=false
  },'image/png')
 }catch{failed()}},35)
};
if(!media.matches)angle=aim-.22;
language();sync(false)
})();
