"use strict";
(()=>{
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const root=document.documentElement, body=document.body, main=$('main');if(!main)return;
 const page=location.pathname.split('/').pop()||'index.html', home=!!$('.home-clear'), reduce=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover: hover) and (pointer:fine)');
 const t=(de,en,tr)=>({en,tr}[root.lang]||de);
 const button=(txt,cls,fn)=>{let b=el('button',cls,txt);b.type='button';if(fn)b.addEventListener('click',fn);return b};
 const link=(txt,href,cls)=>{let a=el('a',cls,txt);a.href=href;return a};
 const motionAllowed=()=>!reduce.matches&&!root.classList.contains('reise-ruhig');
 let manual=false;try{manual=sessionStorage.getItem('academia-motion')==='quiet'}catch{}
 function setMotion(){root.classList.toggle('reise-ruhig',manual||reduce.matches);if(motionBtn){motionBtn.textContent=manual||reduce.matches?t('Bewegung: aus','Motion: off','Hareket: kapalı'):t('Bewegung: an','Motion: on','Hareket: açık');motionBtn.setAttribute('aria-pressed',String(manual||reduce.matches));motionBtn.disabled=reduce.matches;}}
 const progress=el('div','reiseReading');progress.setAttribute('aria-hidden','true');progress.append(el('i'));body.append(progress);
 let motionBtn=button('', 'reiseMotion',()=>{manual=!manual;try{sessionStorage.setItem('academia-motion',manual?'quiet':'on')}catch{}setMotion()});
 const legal=$('footer .legal')||$('footer .wide')||$('footer');if(legal)legal.append(motionBtn);
 setMotion();reduce.addEventListener?.('change',setMotion);
 const langObserver=new MutationObserver(setMotion);langObserver.observe(root,{attributes:true,attributeFilter:['lang']});
 // Scroll follows the document, never captures the user's wheel.
 let requested=false, activeRail=null, routePath=null, routeJet=null, hero=$('.hero'), heroHeight=0, routeLength=0, oldActive=-1, heroPX=0,heroPY=0;
 const clamp=x=>Math.max(0,Math.min(1,x));
 function frame(){
  requested=false;const total=Math.max(1,root.scrollHeight-innerHeight),sc=window.scrollY;
  progress.firstChild.style.transform='scaleX('+clamp(sc/total)+')';
  if(activeRail&&!root.classList.contains("kino-ready")){
   const stops=activeRail.stops;let a=0;
   stops.forEach((s,i)=>{if(s.getBoundingClientRect().top<=Math.min(innerHeight*.45,290))a=i;});
   if(a!==oldActive){activeRail.anchors.forEach((n,i)=>{n.classList.toggle('current',i===a);if(i===a)n.setAttribute('aria-current','location');else n.removeAttribute('aria-current');});oldActive=a}
   activeRail.line.style.setProperty('--trav',100*clamp(sc/total)+'%');
  }
  if(hero && routePath && !root.classList.contains("kino-ready") && hero.getBoundingClientRect().bottom>0){
   const p=clamp(sc/Math.max(1,heroHeight*.75)),v=motionAllowed()?(.36+.64*p):1;
   routePath.style.strokeDashoffset=String(routeLength*(1-v));
   const pt=routePath.getPointAtLength(routeLength*v),prev=routePath.getPointAtLength(Math.max(0,routeLength*v-2));
   routeJet.setAttribute('transform','translate('+pt.x+' '+pt.y+') rotate('+Math.atan2(pt.y-prev.y,pt.x-prev.x)*180/Math.PI+')');
   hero.style.setProperty('--r-scroll',motionAllowed()?Math.min(55,sc*.12)+'px':'0px');
   hero.style.setProperty('--r-px',motionAllowed()?heroPX+'px':'0px');hero.style.setProperty('--r-py',motionAllowed()?heroPY+'px':'0px');
  }
 }
 const schedule=()=>{if(!requested){requested=true;requestAnimationFrame(frame)}};
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{heroHeight=hero?.clientHeight||0;schedule()},{passive:true});
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(main);
 if(home&&hero){
  heroHeight=hero.clientHeight;
  const route=el('div','reiseHeroRoute');route.setAttribute('aria-hidden','true');
  route.innerHTML='<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="reisefold" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff5c3"/><stop offset="1" stop-color="#f8b92d"/></linearGradient></defs><path class="reiseGhost" d="M1194 650C1050 671 920 610 970 505S1145 380 1075 280 835 350 890 220 1070 105 1110 80"/><path id="reisePath" d="M1194 650C1050 671 920 610 970 505S1145 380 1075 280 835 350 890 220 1070 105 1110 80"/><g id="reiseJet"><path d="M-23 -13 27 0-23 13-13 0Z" fill="url(#reisefold)" stroke="#fff4c2" stroke-width="1"/><path d="M-13 0 27 0-20 9Z" fill="#c48211"/><path d="M-13 0 27 0-23 -13Z" fill="#fff5ce"/></g></svg>';
  hero.querySelector('.scene').append(route);
  routePath=$('#reisePath');routeJet=$('#reiseJet');routeLength=routePath.getTotalLength();routePath.style.strokeDasharray=String(routeLength);
  if(fine.matches){hero.addEventListener('pointermove',e=>{if(!motionAllowed())return;const r=hero.getBoundingClientRect();heroPX=(e.clientX-r.left-r.width/2)/r.width*24;heroPY=(e.clientY-r.top-r.height/2)/r.height*18;schedule()},{passive:true});hero.addEventListener('pointerleave',()=>{heroPX=heroPY=0;schedule()});}
  const defs=[['start','Start','Home','Başlangıç'],['angebote','Angebote','Activities','Etkinlikler'],['verein','Verein','About us','Dernek'],['berichte','Rückblick','Archive','Arşiv'],['mitmachen','Mitmachen','Get involved','Katıl'],['kontakt','Kontakt','Contact','İletişim']];
  const rail=el('nav','reiseRail');rail.setAttribute('aria-label','Seitenstationen');const line=el('div','reiseRailLine');rail.append(line);
  const anchors=defs.map(([id,...label])=>{const a=link(t(...label),'#'+id);a.append(el('i'));rail.append(a);return a});
  body.append(rail);activeRail={stops:defs.map(d=>$('#'+d[0])),anchors,line};
  new MutationObserver(()=>anchors.forEach((n,i)=>{n.firstChild.textContent=t(...defs[i].slice(1))})).observe(root,{attributes:true,attributeFilter:['lang']});
 }
 const experiences=[
 {id:'mentoring',img:'foto-mentoring',color:'#f9ce47',label:['Ankommen','Find support','Destek bul'],title:['Jemand an deiner Seite.','Someone by your side.','Yanında biri var.'],desc:['Entdecke Mentoring, regelmäßige Treffen und gemeinsame nächste Schritte.','Explore mentoring, regular meetings and shared next steps.','Mentorluk, düzenli buluşmalar ve sonraki adımları keşfet.'],links:[['mentoring','Mentoring','Mentoring','Mentorluk'],['woechentliches-treffen','Wöchentliche Treffen','Weekly meetings','Haftalık buluşmalar']]},
 {id:'lernen',img:'hero-lernen',color:'#a9ded5',label:['Lernen','Learn','Öğren'],title:['Dein Ziel. Dein Tempo.','Your goal. Your pace.','Hedefin. Kendi hızın.'],desc:['Lerncamps, MSA und Abiturvorbereitung: entdecke unsere Bildungsangebote.','Study camps and exam preparation: explore our education programmes.','Eğitim kampları ve sınav hazırlığı: öğrenme seçeneklerini keşfet.'],links:[['msa-und-abiturvorbereitung','MSA & Abitur','Exam preparation','Sınav hazırlığı'],['lerncamps','Lerncamps','Study camps','Eğitim kampları']]},
 {id:'freizeit',img:'hero-freizeit',color:'#ffbb9b',label:['Erleben','Explore','Keşfet'],title:['Raus aus dem Alltag.','Beyond the everyday.','Günlük hayatın dışına.'],desc:['Sport, Ausflüge, Bildungsreisen und Zeit mit anderen.','Sport, excursions, study trips and time with others.','Spor, geziler ve birlikte geçirilen zaman.'],links:[['freizeitgestaltungen','Freizeit & Sport','Leisure & sport','Spor ve etkinlikler'],['bildungsreisen','Bildungsreisen','Study trips','Eğitim gezileri']]},
 {id:'zukunft',img:'foto-studienvorbereitungen',color:'#c6b8eb',label:['Zukunft','Your future','Geleceğin'],title:['Der nächste Schritt gehört dir.','Your next step is yours.','Sonraki adım senin.'],desc:['Orientierung für Studium und Beruf, passend zu deiner Lebensphase.','Study and career guidance for your stage of life.','Üniversite ve meslek için yolunu bul.'],links:[['studienvorbereitungen','Studienvorbereitung','University preparation','Üniversiteye hazırlık'],['seminare','Beruf & Karriere','Careers','Meslek ve kariyer']]},
 {id:'mitmachen',img:'hero-ideen',color:'#f4d0d6',label:['Mitgestalten','Shape it','Birlikte yap'],title:['Deine Idee zählt.','Your idea matters.','Fikrin önemli.'],desc:['Bring eine Projektidee, einen Wunsch oder einen Bedarf mit. Oder begleite andere Menschen auf ihrem Weg.','Share an idea, a wish or a need. Or support others on their journey.','Fikrini, isteğini veya ihtiyacını paylaş. Ya da başkalarına destek ol.'],links:[['ideen','Deine Idee','Your idea','Fikrin'],['werde-aktiv','Mitmachen','Get involved','Katıl']]}
 ];
 // Optional cinematic journey. No timers, no forced game or scroll.
 function installTour(anchor){
  const opener=button(t('Entdeckungsreise starten','Start the journey','Keşif yolculuğu'),'reiseStart');
  opener.setAttribute('aria-haspopup','dialog');opener.prepend(el('span','reiseStartIcon','↗'));anchor.append(opener);
  const d=el('dialog','reiseTour');d.setAttribute('aria-labelledby','tourTitle');body.append(d);
  if(!d.showModal){opener.replaceWith(link(t('Angebote entdecken','Discover activities','Etkinlikleri keşfet'),'angebote.html','reiseStart'));return}
  const shell=el('div','tourShell'),top=el('div','tourTop'),mark=el('span','tourMark'),close=button('×','reiseClose',()=>d.close());close.setAttribute('aria-label','Schließen');top.append(mark,close);
  const stage=el('div','tourStage'),photo=el('img','tourPhoto'),overlay=el('div','tourShade'),copy=el('div','tourCopy'),small=el('div','tourSmall'),h=el('h2','', '');h.id='tourTitle';h.tabIndex=-1;const desc=el('p'),links=el('div','tourLinks');copy.append(small,h,desc,links);stage.append(photo,overlay,copy);
  const nav=el('div','tourNav'),track=el('div','tourTrack'),timeline=el('div','tourTimeline'),range=el('input','tourRange');range.type='range';range.min='0';range.max=String(experiences.length-1);range.step='1';range.setAttribute('aria-label','Station auswählen');
  const prev=button('←','tourArrow',()=>paint(pos-1,true)),next=button('→','tourArrow',()=>paint(pos+1,true));prev.setAttribute('aria-label','Vorherige Station');next.setAttribute('aria-label','Nächste Station');
  const stops=experiences.map((e,i)=>{let b=button(t(...e.label),'tourStop',()=>paint(i,true));b.prepend(el('i'));timeline.append(b);return b});
  track.append(timeline,range);nav.append(prev,track,next);shell.append(top,stage,nav);d.append(shell);
  let pos=0, touch=null;
  function paint(i,animate=false){
   pos=Math.max(0,Math.min(experiences.length-1,i));const e=experiences[pos];
   mark.textContent=t('Dein Weg. Dein Berlin.','Your journey. Your Berlin.','Senin yolun. Senin Berlin’in.');
   close.setAttribute('aria-label',t('Schließen','Close','Kapat'));range.setAttribute('aria-label',t('Station auswählen','Choose a chapter','Durak seç'));
   prev.setAttribute('aria-label',t('Vorherige Station','Previous chapter','Önceki durak'));next.setAttribute('aria-label',t('Nächste Station','Next chapter','Sonraki durak'));
   small.textContent=(pos+1)+' / '+experiences.length+' · '+t(...e.label);h.textContent=t(...e.title);desc.textContent=t(...e.desc);photo.src='assets/'+e.img+'.webp';photo.alt='';stage.style.setProperty('--station',e.color);links.replaceChildren(...e.links.map(([id,...name])=>link(t(...name)+' ↗',id+'.html','tourLink')));
   range.value=String(pos);range.style.setProperty('--slide',pos/(experiences.length-1)*100+'%');prev.disabled=pos===0;next.disabled=pos===experiences.length-1;
   stops.forEach((b,j)=>{b.lastChild.textContent=t(...experiences[j].label);b.setAttribute('aria-current',j===pos?'step':'false');b.classList.toggle('chosen',j===pos)});
   if(animate&&motionAllowed()&&copy.animate){copy.animate([{transform:'translateY(25px)',opacity:.35},{transform:'translateY(0)',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});photo.animate([{transform:'scale(1.065)',opacity:.55},{transform:'scale(1)',opacity:1}],{duration:560,easing:'cubic-bezier(.2,.8,.2,1)'})}
  }
  opener.addEventListener('click',()=>{paint(0);d.showModal();close.focus()});
  d.addEventListener('close',()=>opener.focus());d.addEventListener('click',e=>{if(e.target===d)d.close()});
  d.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.stopPropagation();if(e.target===range)return;e.preventDefault();paint(pos+(e.key==='ArrowRight'?1:-1),true)}});
  range.addEventListener('input',()=>paint(+range.value,true));stage.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});stage.addEventListener('touchend',e=>{if(!touch)return;const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.5)paint(pos+(x<0?1:-1),true);touch=null},{passive:true});
  new MutationObserver(()=>{opener.lastChild.textContent=t('Entdeckungsreise starten','Start the journey','Keşif yolculuğu');if(d.open)paint(pos)}).observe(root,{attributes:true,attributeFilter:['lang']});
 }
 if(home){const buttons=$('.lcActions');if(buttons)installTour(buttons);
  const area=$('.catalog');if(area){const poster=$('.poster img',area);if(poster){let previous=poster.getAttribute('src');new MutationObserver(()=>{const current=poster.getAttribute('src');if(current!==previous){previous=current;if(motionAllowed()&&poster.animate)poster.animate([{clipPath:'inset(5% 8% 5% 2% round 8px)',transform:'scale(1.025)'},{clipPath:'inset(0 round 8px)',transform:'none'}],{duration:380,easing:'cubic-bezier(.22,.8,.25,1)'})}}).observe(poster,{attributes:true,attributeFilter:['src']})}}
 }
 // Alternative visual directory, not a geographical map.
 if(page==='angebote.html'){
  const dir=$('.pagebody');const world=el('section','reiseWorld');world.setAttribute('aria-labelledby','world-title');
  const head=el('div','worldHead'),titles=el('div');titles.append(el('h2','','Die Academia-Welt'));titles.firstChild.id='world-title';titles.append(el('p','','Entdecke unsere Angebote nach deinen Interessen.'));head.append(titles,link('Direkt zur Angebotsliste ↓','#angebotsliste','worldSkip'));
  const worldData=[
   ['mentoring','Mentoring','foto-mentoring','Begleitung','Schule & Familie','#fbd66c'],
   ['msa-und-abiturvorbereitung','Schule & Abschlüsse','foto-msa-und-abiturvorbereitung','Lernhilfe und Prüfungen','Schule & Familie','#a7dcd3'],
   ['lerncamps','Lerncamps','foto-lerncamps','Gemeinsam lernen','Schule & Familie','#e5c4ed'],
   ['freizeitgestaltungen','Freizeit & Sport','foto-freizeitgestaltungen','Gemeinsame Erlebnisse','Freizeit & Projekte','#f6b9a2'],
   ['bildungsreisen','Bildungsreisen','foto-bildungsreisen','Neue Perspektiven','Freizeit & Projekte','#abcfed'],
   ['die-leseeulen-alt','Leseeulen','foto-die-leseeulen-alt','Bücher entdecken','Freizeit & Projekte','#fae2a2'],
   ['studienvorbereitungen','Studienstart','foto-studienvorbereitungen','Orientierung','Studium & Beruf','#c8b7ed'],
   ['seminare','Beruf & Karriere','foto-seminare','Nächste Schritte','Studium & Beruf','#b9dcb6'],
   ['beratung','Elternberatung','foto-beratung','Fragen zum Schulalltag','Schule & Familie','#ffd1db'],
   ['werde-aktiv','Ehrenamt','foto-werde-aktiv','Wissen weitergeben','Mitmachen','#b2dfd8'],
   ['ideen','Eigene Ideen','hero-ideen','Dein Wunsch, dein Bedarf','Mitmachen','#ffcf80']
  ];
  const filters=el('div','worldFilters');filters.setAttribute('role','group');filters.setAttribute('aria-label','Angebote wählen');const grid=el('div','worldGrid');
  const layout=el('div','worldLayout'),preview=el('div','worldPreview'),pvImg=el('img'),pvLabel=el('span'),pvTitle=el('h3'),pvLink=link('Zum Angebot ↗','#','worldGo');pvImg.alt='';pvImg.loading='lazy';preview.id='world-preview';preview.setAttribute('aria-live','polite');preview.append(pvImg,pvLabel,pvTitle,pvLink);layout.append(grid,preview);
  let active=0, group='Alle';const tiles=worldData.map(([id,title,img,summary,cat,color],i)=>{const b=button('','worldTile',()=>{choose(i,true);if(matchMedia('(max-width:800px)').matches)preview.scrollIntoView({block:'nearest',behavior:motionAllowed()?'smooth':'instant'})});const picture=el('img');picture.alt='';picture.src='assets/'+img+'.webp';picture.loading='lazy';const lab=el('span','',title);b.style.setProperty('--tile',color);b.setAttribute('aria-controls','world-preview');b.append(picture,lab);grid.append(b);return b;});
  function choose(i,animate){active=i;const [id,title,img,summary,cat,color]=worldData[i];pvImg.src='assets/'+img+'.webp';pvLabel.textContent=summary;pvTitle.textContent=title;pvLink.href=id+'.html';preview.style.setProperty('--tile',color);tiles.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));if(animate&&motionAllowed()&&pvImg.animate)pvImg.animate([{transform:'scale(1.05)',opacity:.6},{transform:'scale(1)',opacity:1}],{duration:390});}
  ['Alle',...new Set(worldData.map(d=>d[4]))].forEach(cat=>{const b=button(cat,'',()=>{group=cat;$$('button',filters).forEach(n=>n.setAttribute('aria-pressed',String(n===b)));tiles.forEach((b,i)=>b.hidden=group!=='Alle'&&worldData[i][4]!==group);if(tiles[active].hidden)choose(tiles.findIndex(b=>!b.hidden),true)});b.setAttribute('aria-pressed',String(cat==='Alle'));filters.append(b)});
  const first=$('.directory',dir);first.id='angebotsliste';world.append(head,filters,layout);dir.prepend(world);choose(0,false);
  const tourRow=el('div','worldTour');installTour(tourRow);world.append(tourRow);
 }
 // Responsive table of contents, uses real headings, no duplication of article text.
 const exempt=['index.html','angebote.html','uebersicht.html','veranstaltungen.html','beitraege.html'];
 if(!exempt.includes(page)){
  let heads=$$('.pagebody .reading > h2, .pagebody.full > h2, .pagebody.full > section > h2, .pagebody.full > div > h2, main > section > h2, .externalSection > h2, .lcExperiences h2, .valuesPrinciples > h2').filter(h=>!h.closest('aside')&&!h.closest('dialog'));
  if(page==='berichte.html')heads=[]; // dedicated archive navigation
  if(page==='lerncafe.html')heads=[]; // dedicated project navigation
  if(heads.length>=2){
   const menu=el('details','reiseOutline'),sum=el('summary','', 'Auf dieser Seite'),links=el('nav','reiseOutlineLinks');links.setAttribute('aria-label','Abschnitte dieser Seite');
   heads.forEach((h,i)=>{if(!h.id)h.id='abschnitt-'+(i+1);links.append(link(h.textContent.trim(),'#'+h.id))});menu.append(sum,links);const banner=$('.banner');if(banner)banner.after(menu);
  }
 }
 // Reuse existing genuinely available photos in an accessible gallery, not original participant photos.
 if(!home&&page!=='veranstaltungen.html'&&typeof HTMLDialogElement!=='undefined'){
  const images=$$('main img').filter(img=>!img.closest('button,a,dialog,.reiseWorld')&&img.getAttribute('src')?.startsWith('assets/')&&img.alt);
  if(images.length){
   const d=el('dialog','reiseLightbox');if(d.showModal){
    d.setAttribute('aria-label','Bildansicht');const cont=el('div','lightContent'),bar=el('div','lightBar'),status=el('span','lightStatus'),close=button('×','reiseClose',()=>d.close());close.setAttribute('aria-label','Bildansicht schließen');bar.append(status,close);
    const photo=el('img','lightImage'),caption=el('p','lightCaption'),controls=el('div','lightControls');let i=0,trigger=null;
    const prev=button('←','tourArrow',()=>show(i-1)),next=button('→','tourArrow',()=>show(i+1));prev.setAttribute('aria-label','Vorheriges Bild');next.setAttribute('aria-label','Nächstes Bild');controls.append(prev,caption,next);
    const getCaption=im=>im.closest('figure')?.querySelector('figcaption')?.textContent||'KI-generiertes Symbolbild';
    function show(n){i=(n+images.length)%images.length;const im=images[i];photo.src=im.src;photo.alt=im.alt;caption.textContent=im.alt+' · '+getCaption(im);status.textContent=(i+1)+' / '+images.length;prev.hidden=next.hidden=images.length===1}
    cont.append(bar,photo,controls);d.append(cont);body.append(d);
    images.forEach((im,k)=>{const b=button('','reiseZoom',()=>{trigger=b;show(k);d.showModal();close.focus()});b.setAttribute('aria-label','Bild vergrößern: '+im.alt);im.before(b);b.append(im,el('span','zoomBadge','⤢'))});
    d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>trigger?.focus());d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(i+(e.key==='ArrowLeft'?-1:1))}});
    let x,y;photo.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});photo.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)show(i+(dx<0?1:-1))},{passive:true});
   }
  }
 }
 // Archive timeline and year shortcut controls reuse the existing filter logic.
 const year=$('#jahr');
 if(year&&['veranstaltungen.html','beitraege.html'].includes(page)){
  const bar=el('div','reiseYears');bar.setAttribute('role','group');bar.setAttribute('aria-label','Jahr direkt auswählen');const opts=[...year.options];
  const bs=opts.map(o=>button(o.textContent,'',()=>{year.value=o.value;year.dispatchEvent(new Event('change',{bubbles:true}))}));
  function paintYear(){bs.forEach((b,i)=>b.setAttribute('aria-pressed',String(opts[i].value===year.value)))}
  bar.append(...bs);$('.filtertools').after(bar);year.addEventListener('change',paintYear);$('#clearFilters')?.addEventListener('click',paintYear);paintYear();
  if(page==='beitraege.html')body.classList.add('reiseChronik');
 }
 if(page==='berichte.html'){
  const nav=$('.archiveJump');if(nav){nav.classList.add('reiseArchiveTrack');const links=$$('a',nav);links.forEach((a,i)=>{a.prepend(el('i','archiveDot'));a.addEventListener('click',()=>{links.forEach(x=>x.removeAttribute('aria-current'));a.setAttribute('aria-current','location')})})}
  const chapters=$$('.yearChapter');chapters.forEach(d=>{const img=$('.chapterBody figure img',d),summary=$('summary',d);if(img&&summary){const thumb=el('img','chapterThumb');thumb.src=img.getAttribute('src');thumb.alt='';thumb.loading='lazy';summary.prepend(thumb)}});const group=el('div','chapterActions'),allBtn=button('Alle drei Bereiche öffnen','',()=>{const open=chapters.some(d=>!d.open);chapters.forEach(d=>d.open=open);update()});
  function update(){allBtn.textContent=chapters.every(d=>d.open)?'Alle drei Bereiche schließen':'Alle drei Bereiche öffnen'}
  chapters.forEach(d=>d.addEventListener('toggle',update));group.append(allBtn);$('.chapterList')?.before(group);
 }
 // The project remains explicitly closed. Existing exercises stay available.
 if(page==='lerncafe.html'){
  const intro=$('.lcIntro .wide')||$('.lcIntro'),nav=el('nav','lcJourneyNav');nav.setAttribute('aria-label','Im Lerncafé-Rückblick entdecken');
  [['Papierflieger-Spiel','#flug'],['Freizeitaktivitäten','#aktivitaeten'],['Mathe-Quiz','#quiz']].forEach(([title,url])=>nav.append(link(title+' ↓',url)));
  intro?.append(nav);
  const grid=$('.lcExperienceGrid');if(grid){
   const cards=$$('.lcMemory',grid);const wrap=el('div','memoryControls'),label=el('div','memoryStatus'),buttons=el('div','memoryThumbs');
   const prev=button('←','tourArrow',()=>select(active-1)),next=button('→','tourArrow',()=>select(active+1));prev.setAttribute('aria-label','Vorherige Aktivität');next.setAttribute('aria-label','Nächste Aktivität');
   let active=0;const tabs=cards.map((a,i)=>{const b=button(a.querySelector('h3').textContent,'',()=>select(i));buttons.append(b);return b});
   const toggle=button('Filmstreifen ansehen','memoryToggle',()=>{grid.classList.toggle('memoryFilm');const on=grid.classList.contains('memoryFilm');toggle.setAttribute('aria-pressed',String(on));toggle.textContent=on?'Alle Aktivitäten anzeigen':'Filmstreifen ansehen';wrap.classList.toggle('filmOn',on);cards.forEach(c=>c.hidden=false);if(on)select(active)});
   function select(i){active=(i+cards.length)%cards.length;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===active)));cards.forEach((c,j)=>c.hidden=j!==active&&grid.classList.contains('memoryFilm'));label.textContent=(active+1)+' / '+cards.length;if(grid.classList.contains('memoryFilm')&&motionAllowed()&&cards[active].animate)cards[active].animate([{opacity:.55,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:350})}
   const controls=el('div','memoryNav');controls.append(prev,label,next);wrap.append(toggle,buttons,controls);grid.before(wrap);
   let touch;grid.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});grid.addEventListener('touchend',e=>{if(!touch||!grid.classList.contains('memoryFilm'))return;const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)select(active+(dx<0?1:-1));touch=null},{passive:true});
  }
 }
 // A practical, privacy-friendly study checklist. This is an optional tool, not a new programme.
 if(page==='studienvorbereitungen.html'){
  const box=el('details','reiseTool'),sum=el('summary','','Meine Studienstart-Checkliste'),list=el('div','studyList'),out=el('p','studyProgress');out.setAttribute('aria-live','polite');const tasks=['Studienordnung lesen','Fristen notieren','Beratungsstellen finden','Stundenplan entwerfen','Lernzeiten und Arbeitsplätze planen','Auf die erste Klausur vorbereiten'];const inputs=tasks.map(name=>{const l=el('label'),c=el('input');c.type='checkbox';l.append(c,el('span','',name));list.append(l);c.addEventListener('change',update);return c});const meter=el('progress');meter.max=tasks.length;meter.value=0;
  function update(){const n=inputs.filter(c=>c.checked).length;meter.value=n;out.textContent=n+' von '+tasks.length+' Punkten erledigt.'}update();const reset=button('Zurücksetzen','',()=>{inputs.forEach(c=>c.checked=false);update()});box.append(sum,list,meter,out,reset);$('.reading')?.append(box)
 }
 if(page==='lesepass.html'||page==='lesetipps.html'){
  const box=el('details','reiseTool'),sum=el('summary','','Lesezeit ausprobieren'),timer=el('output','readTimer','10:00'),status=el('p','readStatus','Wähle deine Lesezeit.'),opts=el('div','timerOptions'),controls=el('div','timerControls');status.setAttribute('aria-live','polite');let minutes=10,left=600,startAt=null,tick=null;
  function render(){timer.value=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');}
  function pause(){clearInterval(tick);tick=null;startAt=null;start.textContent='Start'}
  function setTime(n){pause();minutes=n;left=n*60;render();status.textContent='Bereit zum Lesen.';$$('button',opts).forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===n+' Min.')))}
  [5,10,15].forEach(n=>{const b=button(n+' Min.','',()=>setTime(n));opts.append(b)});
  const start=button('Start','',()=>{if(tick){pause();status.textContent='Pausiert.';return}if(left===0)left=minutes*60;startAt=Date.now()+left*1000;start.textContent='Pause';status.textContent='Viel Freude beim Lesen!';tick=setInterval(()=>{left=Math.max(0,Math.ceil((startAt-Date.now())/1000));render();if(!left){pause();status.textContent='Deine Lesezeit ist vorbei.'}},250)});
  controls.append(start,button('Zurücksetzen','',()=>setTime(minutes)));box.append(sum,opts,timer,controls,status);$('.reading')?.append(box);setTime(10);addEventListener('pagehide',pause)
 }

 // On-demand evergreen maths challenge, separate from the closed project.
 if(page==='lerncafe.html'){
  const quiz=$('#quiz'),box=el('details','reiseTool challengeTool'),sum=el('summary','','Mathe-Wochenaufgabe ausprobieren'),intro=el('p','','Eine zusätzliche digitale Übung, unabhängig vom abgeschlossenen Lerncafé. Die Aufgaben wechseln automatisch.'),
   lev=el('div','timerOptions'),question=el('h3'),answerLabel=el('label','challengeAnswer','Deine Lösung'),answer=el('input'),status=el('p','studyProgress'),actions=el('div','timerControls');
  answer.type='text';answer.inputMode='decimal';answer.autocomplete='off';answerLabel.append(answer);status.setAttribute('role','status');
  const week=Math.floor(Date.now()/604800000),seed=week%11+3;
  const questions=[
   {q:'Wie viel sind '+(seed*5)+' % von 80?',a:4*seed,h:'Ein Prozent von 80 ist 0,8. Multipliziere mit '+(seed*5)+'.'},
   {q:'Löse 3x + '+seed+' = '+(4*seed+9)+'. Wie groß ist x?',a:seed+3,h:'Ziehe '+seed+' auf beiden Seiten ab, teile danach durch 3.'},
   {q:'Die Funktion f(x) = x² − '+seed+'x hat bei x = 0 eine Nullstelle. Wie lautet die andere?',a:seed,h:'Klammere x aus: x · (x − '+seed+'). Wann ist die zweite Klammer null?'}
  ];let idx=0;
  function show(n){idx=n;question.textContent=questions[n].q;answer.value='';status.textContent='';$$('button',lev).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n)))}
  ['Prozent','Gleichung','Funktion'].forEach((name,i)=>lev.append(button(name,'',()=>show(i))));
  function verify(){const val=answer.value.trim().replace(',','.');if(!val||!Number.isFinite(Number(val))){status.textContent='Bitte gib eine Zahl ein.';return}status.textContent=Math.abs(Number(val)-questions[idx].a)<.00001?'Richtig! '+questions[idx].h:'Noch nicht ganz. '+questions[idx].h}
  actions.append(button('Prüfen','',verify),button('Tipp','',()=>status.textContent=questions[idx].h),button('Lösung','',()=>status.textContent='Lösung: '+questions[idx].a+'. '+questions[idx].h));answer.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();verify()}});
  box.append(sum,intro,lev,question,answerLabel,actions,status);quiz?.append(box);show(0)
 }
 if(page==='projekte.html'){
  const reading=$('.reading'),start=$('.archiveProject',reading),headings=$$('.reading > h2');
  if(start&&headings.length){
   const filters=el('div','projectFilter'),groups=[{cat:'Bildung',els:[start]}],labels=['Bildung','Medien','Engagement'];
   headings.forEach((h,i)=>{let nodes=[h];let n=h.nextElementSibling;while(n&&n.tagName!=='H2'){nodes.push(n);n=n.nextElementSibling}groups.push({cat:labels[i]||'Bildung',els:nodes})});
   const fig=$('.reading > figure');if(fig)groups[1].els.unshift(fig);
   const report=el('span','projectFilterStatus');report.setAttribute('role','status');
   ['Alle','Bildung','Medien','Engagement'].forEach(cat=>{const b=button(cat,'',()=>{let n=0;groups.forEach(g=>{const visible=cat==='Alle'||g.cat===cat;g.els.forEach(e=>e.hidden=!visible);if(visible)n++});$$('button',filters).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));report.textContent=n+' von '+groups.length+' Projekten'});b.setAttribute('aria-pressed',String(cat==='Alle'));filters.append(b)});
   report.textContent=groups.length+' Projekte';filters.append(report);reading.prepend(filters)
  }
 }
 // Session-only saved reading list. Stores only whitelisted page paths/titles, no account.
 const savedPages=['angebote','mentoring','woechentliches-treffen','msa-und-abiturvorbereitung','lerncamps','bildungsreisen','freizeitgestaltungen','beratung','hausbesuche','werteerziehung','studenten-academia','studienvorbereitungen','seminare','unterkunftsmoeglichkeiten','freizeitgestaltung','exkursionen','projekte','lerncafe','ideen','die-leseeulen-alt','lesetipps','lesepass','lesenacht','lesewettbewerb','werde-aktiv','events-seminare','fortbildungen','tipps-fuer-ein-erfolgreiches-mentoren','berichte','veranstaltungen','beitraege','ueber-uns'];
 if(home||savedPages.includes(page.replace('.html',''))){
  const area=$('footer .legal')||$('footer .wide');if(area&&typeof HTMLDialogElement!=='undefined'){
   const d=el('dialog','savedDialog');if(d.showModal){
    let entries=[];try{entries=JSON.parse(sessionStorage.getItem('academia-reading-list')||'[]').filter(x=>Array.isArray(x)&&savedPages.includes(x[0])&&typeof x[1]==='string')}catch{}
    const slug=page.replace('.html',''),title=$('main h1')?.textContent?.trim()||document.title,bar=el('div','savedTop'),h=el('h2','','Meine Merkliste'),close=button('×','reiseClose',()=>d.close());close.setAttribute('aria-label','Merkliste schließen');bar.append(h,close);d.setAttribute('aria-label','Meine Merkliste');
    const desc=el('p','','Du kannst Angebote und Rückblicke für diese Browser-Sitzung merken. Es wird nichts an den Verein gesendet.'),list=el('div','savedList'),clear=button('Liste leeren','',()=>{entries=[];persist();render()});
    const open=button('','reiseMotion',()=>{render();d.showModal();close.focus()});area.append(open);
    const save=home?null:button('','reiseMotion',()=>{const i=entries.findIndex(x=>x[0]===slug);if(i>=0)entries.splice(i,1);else entries.push([slug,title]);persist();render()});if(save)area.append(save);
    function persist(){try{sessionStorage.setItem('academia-reading-list',JSON.stringify(entries))}catch{}}
    function render(){open.textContent='Merkliste ('+entries.length+')';if(save){const yes=entries.some(x=>x[0]===slug);save.textContent=yes?'✓ Seite gemerkt':'＋ Seite merken';save.setAttribute('aria-pressed',String(yes))}list.replaceChildren();if(!entries.length)list.append(el('p','','Noch keine Seiten gemerkt.'));entries.forEach(([id,name],i)=>{const row=el('div','savedRow');row.append(link(name+' ↗',id+'.html'),button('Entfernen','',()=>{entries.splice(i,1);persist();render()}));list.append(row)});clear.hidden=entries.length===0}
    d.append(bar,desc,list,clear);body.append(d);d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>open.focus());render()
   }
  }
 }

 // Search only among the existing external recommendations. No new provider claims.
 $$('.externalSection').forEach(section=>{const cards=$$('.recCard',section);if(cards.length<4)return;const box=el('div','reiseRecSearch'),label=el('label','','Empfehlungen filtern'),inp=el('input');inp.type='search';inp.placeholder='Thema oder Einrichtung';label.append(inp);const count=el('span');count.setAttribute('role','status');box.append(label,count);const first=cards[0];first.before(box);
  function filter(){const q=inp.value.toLocaleLowerCase().trim().split(/\s+/);let n=0;cards.forEach(c=>{c.hidden=!q.every(v=>c.textContent.toLocaleLowerCase().includes(v));if(!c.hidden)n++});count.textContent=n+' von '+cards.length+' Empfehlungen'}
  inp.addEventListener('input',filter);filter()
 });
 // Distinct entrance effects: clip photos and draw headings, never hide text.
 if('IntersectionObserver' in window){
  const animated=$$('main .editorialPhoto, main .poster, main .reportFeature figure, main .ideaVisual, main .lcMemory, main .yearChapter, main .principleList > div, main .recCard, main .story');
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('reiseArrived');io.unobserve(entry.target)}}),{threshold:.12});
  animated.forEach(n=>{n.classList.add('reiseReveal');io.observe(n)});
 }
 // Refine finder while preserving its original choices and translation.
 const finder=$('#finder');if(finder){const step=$('#which'),meter=el('div','finderJourney');meter.setAttribute('aria-hidden','true');meter.append(el('i'),el('i'),el('i'));step?.closest('.paperLine')?.after(meter);function update(){const n=parseInt(step.textContent,10)||1;$$('i',meter).forEach((e,i)=>e.classList.toggle('passed',i<n));finder.dataset.phase=String(n)}new MutationObserver(update).observe(step,{childList:true,subtree:true});update()}
 schedule();
})();
