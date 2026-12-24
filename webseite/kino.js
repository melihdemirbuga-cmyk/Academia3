"use strict";
(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s)), mk=(tag,cls,txt)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
const root=document.documentElement, main=$('main');if(!main)return;
const M=window.KinoMotion;if(!M)return; const {clamp,smooth}=M;const reduce=matchMedia('(prefers-reduced-motion: reduce)'), tooShort=matchMedia('(max-height: 460px), (max-height: 579px) and (orientation: portrait), (max-width: 575px) and (orientation: landscape)'), quiet=()=>root.classList.contains('reise-ruhig')||reduce.matches||tooShort.matches;
const button=(txt,cls,fn)=>{let b=mk('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}, link=(txt,href,cls)=>{let a=mk('a',cls,txt);a.href=href;return a};
const imgs=(name,cls)=>{let n=mk('img',cls);n.src='assets/'+name+'.webp';n.alt='';n.decoding='async';return n};
const t=(arr)=>arr[({de:0,en:1,tr:2}[root.lang]||0)]||arr[0];
const stages=[
[['Ankommen','Arrive','Başlangıç'],'hero-berlin','foto-mentoring','#f8c46f'],
[['Lernen','Learn','Öğren'],'hero-lernen','foto-lerncamps','#a6e2d4',['Wissen öffnet Türen.','Learning opens doors.','Bilgi kapılar açar.'],['Lerncamps, Mentoring und Abiturvorbereitung. Entdecke deinen nächsten Schritt.','Study camps, mentoring and exam preparation. Find your next step.','Eğitim kampları, mentorluk ve sınav hazırlığı.'],[['Lernangebote','Learning','Eğitim'],'lerncamps.html'],[['Mentoring','Mentoring','Mentorluk'],'mentoring.html']],
[['Erleben','Explore','Keşfet'],'hero-freizeit','foto-bildungsreisen','#ffab7b',['Die Welt wartet.','The world awaits.','Dünya seni bekliyor.'],['Gemeinsam unterwegs: Freizeit, Sport, Ausflüge und Bildungsreisen.','Explore together: leisure, sport and educational trips.','Birlikte keşfet: spor, geziler ve eğitim seyahatleri.'],[['Freizeit','Leisure','Etkinlikler'],'freizeitgestaltungen.html'],[['Bildungsreisen','Trips','Geziler'],'bildungsreisen.html']],
[['Zukunft','Future','Gelecek'],'foto-studienvorbereitungen','foto-studenten-academia','#c8bcff',['Morgen beginnt heute.','Tomorrow starts today.','Yarın bugün başlar.'],['Finde Orientierung auf dem Weg zu Studium und Beruf.','Find your direction towards university and a career.','Üniversite ve meslek yolunda yönünü bul.'],[['Studienvorbereitung','Study preparation','Üniversiteye hazırlık'],'studienvorbereitungen.html'],[['Zukunftswegweiser','Future guide','Gelecek rehberi'],'#zukunft']],
[['Mitgestalten','Shape it','Birlikte yap'],'hero-ideen','foto-ideen','#ffc4d8',['Deine Idee hebt ab.','Your idea takes flight.','Fikrin kanatlanıyor.'],['Ein Wunsch, ein Bedarf, eine Projektidee? Lass uns gemeinsam darüber sprechen.','A wish, a need, a project idea? Let’s talk together.','Bir isteğin, ihtiyacın veya proje fikrin mi var? Birlikte konuşalım.'],[['Idee teilen','Share an idea','Fikrini paylaş'],'ideen.html'],[['Mitmachen','Get involved','Katıl'],'#mitmachen']]
];
let tasks=[], pending=false,dirty=true,lastTime=0;
function schedule(){if(!pending&&!document.hidden){pending=true;requestAnimationFrame(frame)}}
function request(){dirty=true;schedule()}
function frame(now){pending=false;const dt=lastTime?Math.min(.055,Math.max(.001,(now-lastTime)/1000)):1/60;lastTime=now;const changed=dirty;dirty=false;let ongoing=false;for(let fn of tasks)if(fn(now,dt,changed))ongoing=true;if(ongoing||dirty)schedule();else lastTime=0}
const stickyTop=s=>parseFloat(getComputedStyle(s).top)||0;
const relative=(wrapper,stage)=>clamp((stickyTop(stage)-wrapper.getBoundingClientRect().top)/Math.max(1,wrapper.clientHeight-stage.clientHeight));
function jump(w,s,p,instant=false){window.scrollTo({top:window.scrollY+w.getBoundingClientRect().top-stickyTop(s)+p*Math.max(1,w.clientHeight-s.clientHeight),behavior:instant||quiet()?'instant':'smooth'})}
function inert(n,yes){if(n.inert!==yes)n.inert=yes;if(yes){if(n.getAttribute('aria-hidden')!=='true')n.setAttribute('aria-hidden','true')}else n.removeAttribute('aria-hidden')}
function rgb(a,b,v){let x=a.slice(1).match(/../g).map(c=>parseInt(c,16)),y=b.slice(1).match(/../g).map(c=>parseInt(c,16));return 'rgb('+x.map((n,i)=>Math.round(n+(y[i]-n)*v)).join(',')+')'}
const hero=$('.home-clear .hero');
if(hero&&window.Atelier){
 const wrap=mk('div','kino-scroll');hero.before(wrap);wrap.append(hero);wrap.id='start';hero.id='kino-stage';hero.classList.add('kino-stage');root.classList.add('kino-ready');
 const intro=$('.intro',hero),base=$('.base',hero),scene=$('.scene',hero);
 const bg=mk('div','kino-back');bg.setAttribute('aria-hidden','true');scene.append(bg);
 let backgrounds=stages.map((s,i)=>{let n=imgs(s[1]);n.fetchPriority=i===0?'high':'auto';bg.append(n);return n});
 let shade=mk('div','kino-veil');scene.append(shade);
 let front=mk('div','kino-front');front.setAttribute('aria-label','Interaktives 3D-Objekt');hero.append(front);
 const rings=mk('div','kino-rings');rings.setAttribute('aria-hidden','true');front.append(rings);
 const names=[['Papierflieger','Paper plane','Kâğıt uçak'],['Ideenbuch','Idea journal','Fikir defteri'],['Basketball','Basketball','Basketbol topu'],['Kompass','Compass','Pusula'],['Sofortbildkamera','Instant camera','Anlık kamera']];
 const model=mk('div','model-space'),canvas=mk('canvas','kino-canvas'),backup=mk('canvas','kino-canvas model-alternative');
 model.append(canvas,backup);front.append(model);model.setAttribute('aria-hidden','true');
 let gpu=null,ctx=null,failed=false;
 const sheets=[];
 function load(i){if(!sheets[i]){const n=new Image();n.onload=request;n.src='assets/objekt-'+i+'.webp';sheets[i]=n}return sheets[i]}
 function fallback(){if(failed)return;failed=true;gpu=null;canvas.hidden=true;backup.hidden=false;backup.width=canvas.width;backup.height=canvas.height;backup.style.visibility='visible';ctx=backup.getContext('2d');load(0);request()}
 backup.hidden=true;
 function initialize(){
  try{gpu=window.Atelier?.make(canvas,fallback)}catch(e){console.warn('3D',e)}
  if(!gpu)fallback();
 }
 function baked(w,h,p,turn,x,y,time,tilt,zoom,act,u,large){
  ctx.clearRect(0,0,w,h);
  for(const obj of window.Atelier.compose(p,turn,x,y,time,tilt,zoom,act,u,large)){
   const i=obj.i;
   const sheet=load(i);if(!sheet.naturalWidth)continue;
   const base=window.Atelier.pose(i,0,0),pose=obj;
   if(act===1&&i===1)pose.angle[1]+=.43*Math.sin(u*Math.PI);
   if(act===3&&i===3)pose.angle[2]+=Math.PI*2*smooth(u);
   let a=((pose.angle[1]-base.angle[1])*16/Math.PI+32000)%32;
   let size=Math.min(w,h)*pose.frame[2]/base.frame[2];
   ctx.save();ctx.translate(w/2+pose.frame[0]*Math.min(w,h)/2,h/2-pose.frame[1]*Math.min(w,h)/2);
   ctx.rotate(base.angle[2]-pose.angle[2]-.16*tilt);
   for(let j=0;j<2;j++){let frame=(Math.floor(a)+j)%32;ctx.globalAlpha=j?a%1:1;
    ctx.drawImage(sheet,448*(frame%8),448*Math.floor(frame/8),448,448,-size/2,-size/2,size,size)}
   ctx.restore()
  }
 }
 const trail=mk('canvas','flug-spur');model.prepend(trail);let pen=null;
 const actions=[['Rundflug starten','Start the tour','Turu başlat'],['Umblättern','Turn the page','Sayfayı çevir'],['Ball tippen','Bounce the ball','Topu sektir'],['Nadel drehen','Spin the needle','İbreyi döndür'],['Postkarte machen','Make a postcard','Kartpostal yap']];
 let tour=null,act=-1,u=0,awaiting=false;
 function actionLabel(){
  const txt=tour?t(['Flug stoppen','Stop tour','Turu durdur']):t(actions[Math.max(0,last)]);
  if(rotate.textContent!==txt)rotate.textContent=txt;
  rotate.setAttribute('aria-pressed',String(!!tour));
 }
 function stop(){if(tour){tour=null;actionLabel();request()}}
 function playAction(i){
  if(awaiting||dialog.open)return;
  act=i;u=0;
  if(i===4){
   awaiting=true;
   model.classList.add('develop');
   setTimeout(()=>{
    awaiting=false;model.classList.remove('develop');
    if(last===4&&!dialog.open&&!quiet()&&Math.abs(relative(wrap,hero)-1)<.145)window.Flug.showCard?.(rotate)
   },380)
  }
  request()
 }
 function respond(){
  if(tour){stop();return}
  if(last===0){tour={elapsed:0,previous:0,from:relative(wrap,hero)*4};drag=velocity=0;actionLabel()}
  playAction(Math.max(0,last))
 }
 const tools=mk('div','model-actions'),rotate=button('','kino-rotate',respond),expand=button('','model-open',openModel);
 for(const ev of ['wheel','touchmove','resize','pagehide'])addEventListener(ev,stop,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 document.addEventListener('pointerdown',e=>{if(e.target!==rotate)stop()},true);
 document.addEventListener('keydown',e=>{if(!(e.target===rotate&&['Enter',' '].includes(e.key)))stop()},true);
 document.addEventListener('click',e=>{if(e.target!==rotate)stop()},true);
 function autopilot(dt){
  if(!tour)return;
  const z=tour;z.elapsed+=dt;
  const q=Math.min(4,z.elapsed/4.15),i=Math.floor(q),part=q-i;
  const s=i+smooth((part-.39)/.61);
  if(i!==z.previous){z.previous=i;if(i>0&&i<4)playAction(i)}
  const value=z.from+(4-z.from)*s/4;
  jump(wrap,hero,value/4,true);
  if(q===4)stop()
 }
 tools.append(rotate,expand);front.append(tools);
 const dialog=mk('dialog','model-view'),head=mk('div','model-top'),title=mk('h2'),close=button('×','model-x',()=>dialog.close()),studio=mk('div','model-orbit'),bottom=mk('div','model-bottom'),arrows=mk('div','model-switch');
 title.id='model-title';title.setAttribute('aria-live','polite');dialog.setAttribute('aria-labelledby',title.id);expand.setAttribute('aria-haspopup','dialog');
 let index=0,tilt=0,tiltNow=0,zoom=1,zoomNow=1,velocity=0,play=true,origin=null,inspection=0;
 const prev=button('←','',()=>pick(-1)),next=button('→','',()=>pick(1)),reset=button('','',homePose),pause=button('','',()=>{play=!play;if(!play){velocity=0;drag=easedDrag}labels();request()}),plus=button('+','',()=>magnify(.18)),minus=button('−','',()=>magnify(-.18)),go=link('','#','model-go'),note=mk('p','model-note');
 const zooms=mk('div','model-zoom');zooms.append(minus,plus);arrows.append(prev,next);head.append(arrows,title,close);bottom.append(zooms,pause,reset,go);dialog.append(head,studio,note,bottom);document.body.append(dialog);
 if(!dialog.showModal)expand.hidden=true;
 function magnify(step){zoom=Math.max(.65,Math.min(1.7,zoom+step));request()}
 function labels(){
  expand.textContent=t(['3D erkunden','Explore 3D','3B keşfet']);actionLabel();
  close.setAttribute('aria-label',t(['Schließen','Close','Kapat']));prev.setAttribute('aria-label',t(['Vorheriges Modell','Previous model','Önceki model']));next.setAttribute('aria-label',t(['Nächstes Modell','Next model','Sonraki model']));
  plus.setAttribute('aria-label',t(['Vergrößern','Zoom in','Yakınlaştır']));minus.setAttribute('aria-label',t(['Verkleinern','Zoom out','Uzaklaştır']));
  pause.textContent=play?t(['Anhalten','Pause','Duraklat']):t(['Weiterdrehen','Resume','Devam et']);reset.textContent=t(['Zurücksetzen','Reset','Sıfırla']);
  note.textContent=t(['Zum Drehen ziehen oder Pfeiltasten nutzen. Mit + und − zoomen.','Drag or use the arrow keys to rotate. Zoom with + and −.','Döndürmek için sürükle veya ok tuşlarını kullan. + ve − ile yakınlaştır.']);
  title.textContent=t(names[index]);let dest=index?stages[index][6]:[['Mentoring','Mentoring','Mentorluk'],'mentoring.html'];go.textContent=t(dest[0])+' ↗';go.href=dest[1]
 }
 function homePose(){zoom=zoomNow=1;tilt=tiltNow=drag=easedDrag=velocity=inspection=0;play=false;labels();request()}
 function pick(step){const resume=play;index=(index+step+5)%5;homePose();play=resume;labels()}
 function openModel(){
  stop();act=-1;u=0;
  index=Math.max(0,last);start=null;origin={drag,phase};inspection=phase;tilt=tiltNow=0;velocity=0;zoom=zoomNow=1;play=true;
  labels();studio.append(model);dialog.showModal();close.focus({preventScroll:true});request()
 }
 dialog.addEventListener('close',()=>{front.append(model);if(origin){drag=easedDrag=origin.drag;phase=origin.phase}tilt=tiltNow=velocity=0;zoom=zoomNow=1;start=null;expand.focus({preventScroll:true});request()});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('keydown',e=>{
  if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','+','=','-','0'].includes(e.key)){
   e.preventDefault();e.stopPropagation();if(e.key==='ArrowRight')drag+=.28;if(e.key==='ArrowLeft')drag-=.28;if(e.key==='ArrowUp')tilt-=.18;if(e.key==='ArrowDown')tilt+=.18;tilt=Math.min(1.45,Math.max(-1.45,tilt));
   if(e.key==='+'||e.key==='=')magnify(.18);if(e.key==='-')magnify(-.18);if(e.key==='0')homePose();request()
  }
 });
 const textstage=mk('div','kino-textstage');hero.append(textstage);textstage.append(intro);const cp=stages.map((s,i)=>{if(!i)return intro;let n=mk('div','kino-copy'),label=mk('div','kino-kicker',t(s[0])),h=mk('h2','',t(s[4])),d=mk('p','',t(s[5])),a=mk('div','kino-actions');for(let l of s.slice(6))a.append(link(t(l[0])+' ↗',l[1],'kino-link'));n.append(label,h,d,a);textstage.append(n);return n});
 const hud=mk('div','kino-hud'), top=mk('div','kino-hud-top'), hint=mk('span','kino-hint'),skip=link('Direkt zu den Angeboten ↓','#angebote','kino-skip'),motion=button('Bewegung aus','kino-motion',()=>{if($('footer .reiseMotion[aria-pressed]')){$('footer .reiseMotion[aria-pressed]').click();if(window.scrollY<wrap.offsetTop+wrap.offsetHeight)window.scrollTo({top:wrap.offsetTop,behavior:'instant'})}});
 const nav=mk('div','kino-timeline');nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Kapitel der Startseite');let tabs=stages.map((s,i)=>{let b=button(t(s[0]),'kino-tab',()=>jump(wrap,hero,i/4));b.prepend(mk('i'));nav.append(b);return b});
 const bar=mk('div','kino-track'), fill=mk('i'), scrub=mk('input','kino-scrub');scrub.type='range';scrub.min='0';scrub.max='1000';scrub.step='1';scrub.value='0';scrub.setAttribute('aria-label','Scrollfilm vor- und zurückspulen');scrub.addEventListener('input',()=>jump(wrap,hero,+scrub.value/1000,true));bar.append(fill,scrub);top.append(hint,skip,motion);hud.append(top,bar,nav);hero.append(hud);
 document.addEventListener('flug-close',request);
 const restore=button('Erlebnis einschalten ↗','kino-restore',()=>$('footer .reiseMotion[aria-pressed]')?.click());hero.append(restore);
 let drag=0,px=0,py=0,start=null,p0=0,last=-1,dpr=1,cw=0,ch=0;let position=null,phase=0,easedDrag=0,easedX=0,easedY=0,lastOff=null,scrubbing=false,lastTarget=-1,quality=1,frameAvg=1/60,qualityCount=0;
 scrub.addEventListener('pointerdown',()=>scrubbing=true);['pointerup','pointercancel','lostpointercapture','blur'].forEach(ev=>scrub.addEventListener(ev,()=>{scrubbing=false;request()}));
 let fromY=0,fromTilt=0,priorX=0,priorTime=0;
 let tap=null;
 model.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0&&!dialog.open)tap={x:e.clientX,y:e.clientY,id:e.pointerId}});
 model.addEventListener('pointercancel',()=>tap=null);
 model.addEventListener('pointerup',e=>{
  if(tap&&tap.id===e.pointerId&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7&&!dialog.open)respond();
  tap=null
 });
 model.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;start=priorX=e.clientX;priorTime=e.timeStamp;fromY=e.clientY;fromTilt=tilt;p0=drag;velocity=0;model.setPointerCapture?.(e.pointerId)});
 model.addEventListener('pointermove',e=>{if(start===null||!e.isPrimary)return;
  drag=p0+(e.clientX-start)*.010;if(dialog.open)tilt=Math.min(1.45,Math.max(-1.45,fromTilt+(e.clientY-fromY)*.008));
  const dt=Math.max(9,e.timeStamp-priorTime);velocity=Math.max(-4,Math.min(4,(e.clientX-priorX)*10/dt));priorX=e.clientX;priorTime=e.timeStamp;request()});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])model.addEventListener(ev,e=>{if(e.timeStamp-priorTime>95||ev==='pointercancel')velocity=0;start=null;request()});
 front.addEventListener('pointermove',e=>{const r=front.getBoundingClientRect();px=(e.clientX-r.left)/r.width*2-1;py=(e.clientY-r.top)/r.height*2-1;request()},{passive:true});front.addEventListener('pointerleave',()=>{px=py=0;request()});
 function lang(){tabs.forEach((b,i)=>b.lastChild.textContent=t(stages[i][0]));cp.slice(1).forEach((n,j)=>{let s=stages[j+1];$('.kino-kicker',n).textContent=t(s[0]);$('h2',n).textContent=t(s[4]);$('p',n).textContent=t(s[5]);$$('a',n).forEach((a,i)=>a.textContent=t(s[i+6][0])+' ↗')});hint.textContent=t(['Scrollen oder Objekt antippen','Scroll or tap the object','Kaydır veya nesneye dokun']);skip.textContent=t(['Direkt zu den Angeboten ↓','Skip to activities ↓','Etkinliklere geç ↓']);motion.textContent=t(['Bewegung aus','Reduce motion','Hareketi azalt']);actionLabel();restore.textContent=t(['Erlebnis einschalten ↗','Enable experience ↗','Deneyimi aç ↗'])}
 hero.addEventListener('click',e=>{if(e.target.closest?.('a[href="#zukunft"]')){const guide=$('#zukunft');if(guide)guide.open=true}});
 lang();labels();
 // The text is a stable layout panel, never a partially transparent moving layer.
 function select(i){if(i===last)return;last=i;actionLabel();cp.forEach((n,j)=>{n.hidden=j!==i;inert(n,j!==i)});tabs.forEach((b,j)=>{b.classList.toggle('current',i===j);b.setAttribute('aria-current',i===j?'step':'false')});}
 select(0);
 tasks.push((now,dt,changed)=>{
  const off=quiet();
  if(off!==lastOff){wrap.classList.toggle('kino-off',off);restore.disabled=reduce.matches||tooShort.matches;position=null;lastOff=off;if(off){select(0);inert(base,false)}else inert(base,true)}
  if(off){stop();if(dialog.open)dialog.close();return false}
  const rect=wrap.getBoundingClientRect();
  if(!dialog.open&&(rect.bottom<=0||rect.top>=innerHeight)){position=null;return false}
  if(!gpu&&!failed)initialize();
  if(document.querySelector('.air-card[open]'))return false;
  autopilot(dt);
  if(act>=0){u+=dt/[1.41,1.58,1.15,1.7,.74][act];if(u>=1){act=-1;u=0}}
  const target=relative(wrap,hero);
  if(position===null)position=target;
  position=M.position(position,target,dt);
  if(dialog.open){if(play&&start===null){inspection+=dt*.63;if(index!==2)drag+=dt*.45}}else if(start===null)phase+=dt*.54;
  if(start===null&&Math.abs(velocity)>.002){drag+=velocity*dt;velocity*=Math.exp(-dt*5.2)}
  tiltNow=M.approach(tiltNow,tilt,dt,16);zoomNow=M.approach(zoomNow,zoom,dt,13);
  easedDrag=M.approach(easedDrag,drag,dt,18);
  easedX=M.approach(easedX,px,dt,9);easedY=M.approach(easedY,py,dt,9);
  const p=position,s=M.layers(p),q=p*4,active=M.chapter(p,last,5);
  if(active!==last&&last>=0&&!dialog.open){drag=velocity=0;start=null}select(active);
  hero.style.setProperty('--kin-accent',rgb(stages[s.lo][3],stages[s.hi][3],s.blend));
  hero.style.setProperty('--kin-p',p.toFixed(5));
  // One fully opaque base image; only its successor dissolves over it.
  backgrounds.forEach((n,i)=>{
   const visible=i===s.lo||i===s.hi; n.style.visibility=visible?'visible':'hidden';
   n.style.opacity=i===s.lo?'1':i===s.hi?String(s.blend):'0';
   if(visible){let d=i-q;n.style.transform='translate3d('+(-d*1.6+easedX*.7)+'%, '+(easedY*.55)+'%,0) scale('+(1.065+Math.abs(d)*.035)+')'}
  });
  // Slider represents actual document position and is never fought while dragging.
  if(Math.abs(target-lastTarget)>.0005||changed){lastTarget=target;fill.style.transform='scaleX('+target+')';if(!scrubbing)scrub.value=String(Math.round(target*1000));scrub.setAttribute('aria-valuetext',t(stages[active][0])+' · '+Math.round(target*100)+'%')}
  const surface=gpu?canvas:backup;let w=surface.clientWidth,h=surface.clientHeight;if(!w||!h||(!gpu&&!ctx))return false;
  frameAvg=frameAvg*.94+dt*.06;qualityCount++;if(qualityCount>=60){if(frameAvg>.025)quality=Math.max(.65,quality-.15);else if(frameAvg<.018)quality=Math.min(1,quality+.08);qualityCount=0}
  let d=Math.min(1.6,devicePixelRatio||1,Math.sqrt(800000/(w*h)))*quality;
  if(w!==cw||h!==ch||d!==dpr){cw=w;ch=h;dpr=d;surface.width=Math.round(w*d);surface.height=Math.round(h*d)}
  if(!gpu)ctx.setTransform(d,0,0,d,0,0);
  trail.hidden=dialog.open;
  if(!dialog.open&&window.Flug?.ink){
   const f=Math.min(1.35,d);
   if(trail.width!==Math.round(w*f)||trail.height!==Math.round(h*f)){trail.width=Math.round(w*f);trail.height=Math.round(h*f)}
   if(!pen)pen=trail.getContext('2d');
   if(pen){pen.setTransform(f,0,0,f,0,0);window.Flug.ink(pen,w,h,p,phase,rgb(stages[s.lo][3],stages[s.hi][3],s.blend),act,u)}
  }
  (gpu||baked)(w,h,dialog.open?index/4:p,easedDrag,dialog.open?0:easedX,dialog.open?0:easedY,dialog.open?inspection:phase,tiltNow,zoomNow,act,u,dialog.open);
  return !dialog.open||play||Math.abs(velocity)>.002||easedDrag!==drag||zoomNow!==zoom||tiltNow!==tilt||position!==target;
 });
 new MutationObserver(()=>{lang();labels();request()}).observe(root,{attributes:true,attributeFilter:['lang','class']});
 if(window.ResizeObserver)new ResizeObserver(request).observe(hero);
 if(location.hash&&location.hash!=='#start'){requestAnimationFrame(()=>{let dest;try{dest=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}if(dest&&!hero.contains(dest))dest.scrollIntoView({block:'start',behavior:'instant'})})}
}
const slug=location.pathname.split('/').pop()||'index.html';
const storyMap={
 'angebote.html':[['Mentoring','foto-mentoring','mentoring.html'],['Lernen','foto-lerncamps','lerncamps.html'],['Freizeit','foto-freizeit-snapshot','freizeitgestaltungen.html'],['Zukunft','foto-studienvorbereitungen','studienvorbereitungen.html']],
 'projekte.html':[['Lerncafé 2026 · abgeschlossen','foto-lerncafe','lerncafe.html'],['Bildungsreisen','foto-bildungsreisen','bildungsreisen.html'],['Projektideen','foto-ideen','ideen.html']],
 'berichte.html':[['Lerncafé 2026 · Rückblick','foto-lerncafe','lerncafe.html'],['Sekundarstufe I','foto-bericht-sek-1','#sekundarstufe-i'],['Sekundarstufe II','foto-bericht-sek-2','#sekundarstufe-ii'],['Studierende','foto-bericht-uni','#universitaet']],
 'bildungsreisen.html':[['Reisen','foto-bildungsreisen','#inhalt'],['Ausflüge','foto-exkursionen','exkursionen.html'],['Gemeinsame Freizeit','foto-freizeitgestaltungen','freizeitgestaltungen.html']],
 'lerncafe.html':[['Go-Kart','lerncafe-aktiv-kart','#aktivitaeten'],['Mosaiklampen','lerncafe-aktiv-mosaik','#aktivitaeten'],['Escape Room','lerncafe-aktiv-escape','#aktivitaeten'],['Paintball','lerncafe-aktiv-paintball','#aktivitaeten']],
 'veranstaltungen.html':[['Camps','foto-lerncamps','#glarus'],['Bildungsreisen','foto-bildungsreisen','#amsterdam'],['Sport','foto-freizeit-snapshot','#tor'],['Lesen','foto-lesewettbewerb','#buecher']]
};
const story=storyMap[slug],anchor=$('.editorialHero')||$('.lcIntro');
if(story&&anchor){
 const wrap=mk('section','kino-story');wrap.setAttribute('aria-label','Interaktive Themenbilder');const stage=mk('div','kino-story-stage'),top=mk('div','kino-story-top'),header=mk('h2','',slug==='lerncafe.html'?'Gemeinsam erlebt':'Entdecke die Themen'),skip=link('Weiter zum Inhalt ↓','#kino-weiter','kino-story-skip');top.append(header,skip);stage.append(top);
 const cards=mk('div','kino-story-cards');stage.append(cards);
 let figures=story.map((s,i)=>{let f=link('',s[2],'kino-story-card');f.append(imgs(s[1]));f.setAttribute('aria-label',s[0]);cards.append(f);return f});
 const bottom=mk('div','kino-story-bottom'),caption=link(story[0][0]+' ↗',story[0][2],'kino-story-caption');
 const nav=mk('div','kino-story-nav'),tabs=story.map((s,i)=>{let b=button(s[0],'',()=>jump(wrap,stage,i/(story.length-1)));nav.append(b);return b});bottom.append(caption,nav);stage.append(bottom);
 wrap.append(stage);anchor.after(wrap);let end=mk('div','kino-end');end.id='kino-weiter';wrap.after(end);let previous=-1,position=null;
 tasks.push((now,dt)=>{
  if(quiet()){wrap.classList.add('kino-story-off');figures.forEach((f,i)=>{f.style.cssText='';inert(f,false);if(!$('span',f))f.append(mk('span','kino-story-static-label',story[i][0]+' ↗'))});position=null;return false}
  wrap.classList.remove('kino-story-off');
  let r=wrap.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight){position=null;return false}
  const target=relative(wrap,stage);if(position===null)position=target;position=M.position(position,target,dt);
  const p=position,q=p*(story.length-1),active=M.chapter(p,previous,story.length);
  stage.style.setProperty('--story-p',p.toFixed(5));
  figures.forEach((f,i)=>{let d=i-q,abs=Math.abs(d);f.style.transform='translate3d(calc(-50% + '+(d*47)+'%),calc(-50% + '+(abs*5)+'%),'+(-abs*155)+'px) rotateY('+(-d*23)+'deg) rotateZ('+(d*3)+'deg) scale('+Math.max(.62,1-abs*.10)+')';f.style.opacity=Math.max(0,1-abs*.37);f.style.zIndex=Math.round(100-abs*20);inert(f,i!==active)});
  if(active!==previous){tabs.forEach((b,i)=>{b.classList.toggle('current',i===active);b.setAttribute('aria-current',i===active?'step':'false')});caption.textContent=story[active][0]+' ↗';caption.href=story[active][2];previous=active}
  return Math.abs(target-position)>.0002;
 });

}
const surfaces=$$('.editorialPhoto,.ideaVisual,.reportFeature figure,.lcMemory,.worldTile,.recCard');
for(let n of surfaces){n.classList.add('kino-surface');n.addEventListener('pointermove',e=>{if(quiet()||e.pointerType==='touch')return;let r=n.getBoundingClientRect();n.style.setProperty('--tilt-x',((e.clientY-r.top)/r.height-.5)*-8+'deg');n.style.setProperty('--tilt-y',((e.clientX-r.left)/r.width-.5)*10+'deg')},{passive:true});n.addEventListener('pointerleave',()=>{n.style.setProperty('--tilt-x','0deg');n.style.setProperty('--tilt-y','0deg')})}
tasks.push((now,dt,changed)=>{if(!changed)return false;for(let n of surfaces){if(quiet()){n.style.setProperty('--kino-shift','0px');n.style.setProperty('--kino-angle','0deg');continue}let r=n.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;let p=clamp((innerHeight-r.top)/(innerHeight+r.height));n.style.setProperty('--kino-shift',(p-.5)*38+'px');n.style.setProperty('--kino-angle',(p-.5)*5+'deg');n.style.setProperty('--kino-light',String(p))}});
addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});document.addEventListener('visibilitychange',()=>{lastTime=0;if(!document.hidden)request()});reduce.addEventListener?.('change',request);tooShort.addEventListener?.('change',request);new MutationObserver(request).observe(root,{attributes:true,attributeFilter:['class']});request();
})();
