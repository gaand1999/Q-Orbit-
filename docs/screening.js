/* The public site serves the complete, three-minute film from the same origin.
   No media requests are made until the visitor chooses the film or follows #film. */
'use strict';
const Screening=(()=>{
 const room=document.getElementById('film-room'),player=document.getElementById('film-player');
 const start=document.getElementById('film-start'),play=document.getElementById('film-play');
 const close=document.getElementById('film-close'),failure=document.getElementById('film-error');
 const copyFilm={
   watch:['Watch the film','شاهد الفيديو','फ़िल्म देखें','فلم دیکھیں'],
   run:['Try the simulation','جرّب المحاكاة','सिमुलेशन आज़माएँ','سیمولیشن آزمائیں'],
   title:['Q-Orbit research film','فيلم بحث Q-Orbit','Q-Orbit शोध फ़िल्म','Q-Orbit کی تحقیقی فلم'],
   audio:['English audio · Arabic subtitles','تعليق إنجليزي · ترجمة عربية','अंग्रेज़ी ऑडियो · हिन्दी उपशीर्षक','انگریزی آواز · اردو سب ٹائٹلز'],
   download:['Download video','تحميل الفيديو','वीडियो डाउनलोड करें','ویڈیو ڈاؤن لوڈ کریں'],
   replay:['Watch again','شاهد مرة أخرى','फिर से देखें','دوبارہ دیکھیں'],
   unavailable:['Video unavailable. Download the film or open the simulation.','تعذّر تشغيل الفيديو. يمكنك تحميله أو فتح المحاكاة.','वीडियो नहीं चल पाया। फ़िल्म डाउनलोड करें या सिमुलेशन खोलें।','ویڈیو نہیں چل سکی۔ فلم ڈاؤن لوڈ کریں یا سیمولیشن کھولیں۔']
 };
 const arrow='<svg class="film-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
 const invitation=i=>`<div class="actions film-actions">
  <button class="main film-invite" id="watch-film" aria-haspopup="dialog" aria-controls="film-room">${icon('play')}${copyFilm.watch[i]}<bdi>3:00</bdi></button>
  <button class="outline" data-do="lab">${copyFilm.run[i]}${arrow}</button></div>`;
 let resumeOrbit=false,loaded=false,lastLang=-1;
 const label=k=>copyFilm[k][lang];
 function setCaptions(){
  for(const track of player.textTracks){
   track.mode=lang>1&&track.language===langs[lang]?'showing':'disabled'
  }
 }
 function load(){
  if(!loaded){
   player.poster='./q-orbit-poster-v3.jpg';
   player.src='./q-orbit-film-v3.mp4';
   for(const [code,title] of [['en','English'],['hi','हिन्दी'],['ur','اردو']]){
    const track=document.createElement('track');
    track.kind='subtitles';track.srclang=code;track.label=title;track.default=lang>1&&code===langs[lang];
    track.src='./film-v3-'+code+'.vtt';player.append(track)
   }
   loaded=true;
  }
  if(lastLang!==lang){
   setCaptions();
   lastLang=lang
  }
 }
 function begin(){
  play.hidden=true;player.controls=true;
  if(player.ended)player.currentTime=0;
  player.play().catch(()=>{if(room.open&&!player.error)play.hidden=false});
 }
 function show(autoplay){
  if(room.open)return;
  document.getElementById('film-heading').textContent=label('title');
  document.getElementById('film-audio').textContent=label('audio')+' · 3:00';
  document.querySelector('#film-file span').textContent=label('download');
  player.setAttribute('aria-label',label('title'));close.setAttribute('aria-label',t('close'));
  play.setAttribute('aria-label',label(player.ended?'replay':'watch'));
  start.innerHTML=label('run')+arrow;
  failure.hidden=true;failure.textContent=label('unavailable');
  resumeOrbit=!Orbits.paused();if(resumeOrbit)Orbits.toggle();
  document.documentElement.classList.add('viewing-film');room.showModal();
  load();if(player.error)player.load();
  player.controls=autoplay;play.hidden=autoplay;
  if(autoplay)begin();else play.focus({preventScroll:true});
 }
 function settle(){
  player.pause();
  document.documentElement.classList.remove('viewing-film');
  if(resumeOrbit&&Orbits.paused())Orbits.toggle();
  if(view!=='deep')foot();
  resumeOrbit=false;
  if(location.hash==='#film')history.replaceState(history.state,'',location.pathname+location.search);
 }
 function dismiss(){player.pause();room.close()}
 function route(){if(location.hash==='#film')show(false);else if(room.open)dismiss()}
 function connect(){
  document.addEventListener('click',e=>{if(e.target.closest('#watch-film'))show(true)});
  close.addEventListener('click',dismiss);
  start.addEventListener('click',()=>{
   dismiss();
   requestAnimationFrame(()=>{const h=document.querySelector('#content h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}})
  });
  room.addEventListener('click',e=>{
   if(e.target!==room)return;
   const b=room.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()
  });
  room.addEventListener('close',settle);
  play.addEventListener('click',begin);
  player.addEventListener('loadedmetadata',setCaptions);
  player.addEventListener('play',()=>{player.controls=true;play.hidden=true;failure.hidden=true});
  player.addEventListener('playing',()=>{if(!room.open)player.pause()});
  player.addEventListener('ended',()=>{player.controls=false;play.hidden=false;play.setAttribute('aria-label',label('replay'));start.focus({preventScroll:true})});
  player.addEventListener('error',()=>{if(loaded){failure.hidden=false;play.hidden=true}});
  window.addEventListener('hashchange',route);
  window.addEventListener('pagehide',()=>player.pause());
  route()
 }
 return {invitation,connect}
})();
