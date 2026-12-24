/* Photos are rendered locally. The card editor neither stores nor transmits messages. */
(function(host){
 'use strict';
 const words=[
 ['Deine Flugpost','Your postcard','Senin kartpostalın'],
 ['Wähle ein Motiv und schreib eine Zeile für dich oder jemanden, der dir wichtig ist.','Pick a picture and write a line for yourself or someone special.','Bir görsel seç ve kendin ya da sevdiğin biri için bir satır yaz.'],
 ['Deine Zeile','Your line','Mesajın'],
 ['Als PNG speichern','Save as PNG','PNG olarak indir'],
 ['Bleibt auf deinem Gerät.','Stays on your device.','Cihazında kalır.'],
 ['Zurück','Close','Kapat'],['Vorheriges Motiv','Previous picture','Önceki görsel'],['Nächstes Motiv','Next picture','Sonraki görsel'],
 ['Motiv wird entwickelt …','Developing picture …','Görsel hazırlanıyor …'],
 ['Laden fehlgeschlagen. Noch einmal versuchen','Could not load. Try again','Yüklenemedi. Tekrar dene'],
 ['Zum Speichern das Bild gedrückt halten.','Touch and hold the image to save.','Kaydetmek için görsele basılı tut.'],
 ['Bild ist bereit.','Picture is ready.','Görsel hazır.']
 ];
 const lines=[
 ['Dein Weg. Dein Berlin.','Your path. Your Berlin.','Senin yolun. Senin Berlin’in.'],
 ['Wir lernen voneinander.','We learn from each other.','Birbirimizden öğreniyoruz.'],
 ['Noch eine Runde?','One more round?','Bir tur daha?'],
 ['Wohin geht’s als Nächstes?','Where to next?','Sırada neresi var?'],
 ['Berlin braucht deine Idee.','Berlin needs your idea.','Berlin senin fikrini bekliyor.']
 ];
 let idx=0,lang=0,returnTo,bitmap=null,serial=0,resource=null;
 const make=(tag,cls)=>{let n=document.createElement(tag);if(cls)n.className=cls;return n};
 const modal=make('dialog','air-card'),paper=make('div','air-paper'),pad=make('div','air-pad'),title=make('h2'),text=make('p'),label=make('label'),input=make('input'),prev=make('button'),next=make('button'),save=make('button','air-save'),close=make('button','air-x'),msg=make('p','air-msg'),controls=make('div','air-change'),counter=make('span'),canvas=make('canvas');
 canvas.width=1080;canvas.height=1350;
 const ctx=canvas.getContext('2d');
 modal.setAttribute('aria-labelledby','air-title');title.id='air-title';label.htmlFor=input.id='air-message';
 input.maxLength=46;input.autocomplete='off';input.spellcheck=false;input.setAttribute('autocapitalize','sentences');
 msg.setAttribute('role','status');counter.setAttribute('aria-live','polite');
 prev.textContent='←';next.textContent='→';close.textContent='×';controls.append(prev,counter,next);
 pad.append(title,text,controls,label,input,save,msg);paper.append(canvas);modal.append(paper,pad,close);document.body.append(modal);
 const word=n=>words[n][lang];
 function render(){
  if(!bitmap)return;
  ctx.fillStyle='#fffaea';ctx.fillRect(0,0,1080,1350);ctx.drawImage(bitmap,0,0,1080,1100);
  const caption=input.value.trim()||lines[idx][lang];
  let size=91;
  do{ctx.font='bold '+size+'px Caveat, DM, sans-serif';size-=2}while(ctx.measureText(caption).width>972&&size>24);
  ctx.textAlign='center';ctx.fillStyle='#183141';ctx.fillText(caption,540,1210,980);
  ctx.font='bold 23px DM, sans-serif';ctx.fillStyle='#657479';ctx.fillText('A C A D E M I A    B E R L I N     ·     e. V.',540,1300);
  canvas.setAttribute('aria-label',caption);
 }
 function data(){
  if(host.Abzuege)return Promise.resolve();
  if(!resource)resource=new Promise((ok,no)=>{
   const s=document.createElement('script');s.onload=()=>host.Abzuege?ok():no();s.onerror=no;
   s.src='abzuege.js';document.head.append(s)
  });
  return resource
 }
 async function picture(step){
  const token=++serial;idx=(idx+step+5)%5;
  counter.textContent='0'+(idx+1)+' / 05';input.placeholder=lines[idx][lang];
  save.disabled=true;save.textContent=word(3);msg.textContent=word(8);paper.classList.add('waiting');bitmap=null;
  try{
   await data();if(token!==serial)return;
   const photo=new Image();
   await Promise.all([new Promise((res,rej)=>{photo.onload=res;photo.onerror=rej;photo.src=host.Abzuege[idx]}),document.fonts?.load('700 88px Caveat').catch(()=>{})]);
   if(token!==serial||!modal.open)return;
   bitmap=photo;render();paper.classList.remove('waiting');msg.textContent=word(4);save.disabled=false
  }catch{if(token!==serial)return;resource=null;save.textContent=word(9);msg.textContent='';save.disabled=false}
 }
 save.onclick=()=>{
  if(!bitmap){picture(0);return}
  const link=make('a');
  try{link.href=canvas.toDataURL('image/png');link.download='Academia-Berlin-Flugpost-0'+(idx+1)+'.png';document.body.append(link);link.click();link.remove();msg.textContent=word(11)}
  catch{msg.textContent=word(10)}
 };
 input.oninput=()=>{render();msg.textContent=word(4)};
 prev.onclick=()=>picture(-1);next.onclick=()=>picture(1);
 close.onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 modal.onkeydown=e=>{if(e.target===input)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();picture(e.key==='ArrowRight'?1:-1)}};
 modal.onclose=()=>{serial++;input.value='';bitmap=null;ctx.clearRect(0,0,1080,1350);canvas.removeAttribute('aria-label');returnTo?.focus({preventScroll:true});document.dispatchEvent(new Event('flug-close'))};
 host.Flug.showCard=origin=>{
  if(modal.open)return;
  lang=({en:1,tr:2})[document.documentElement.lang]||0;returnTo=origin;
  title.textContent=word(0);text.textContent=word(1);label.textContent=word(2);
  [close,prev,next].forEach((el,i)=>el.setAttribute('aria-label',word(i+5)));
  modal.showModal();close.focus({preventScroll:true});picture(0)
 };
 const direct=document.querySelector('.flight-print');
 if(direct)direct.onclick=()=>host.Flug.showCard(direct);
})(window);
