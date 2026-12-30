'use strict';
const el=id=>document.getElementById(id),q=s=>document.querySelector(s);
const langs=['en','ar','hi','ur'],names=['English','العربية','हिन्दी','اردو'],cities=['riyadh','jeddah','tabuk'];
let lang=0,view='explore',station=0,sub=0,id=285,policy=102,guess=null;
const t=k=>copy[k]?.[lang]||k, n=v=>v.toLocaleString('en-US'),code=i=>'SCR-'+('0000'+i).slice(-4);
function result(i=id,p=policy){
 let j=i-1,row=grid.values[j],m=row[p===102?1:p===68?2:3];
 return {m,k:Math.max(0,Math.floor(m)),x:grid.x[Math.floor(j/41)],y:grid.y[j%41],w:p||row[0]}
}
const icons={
 play:'<path d="M6 4.8A1 1 0 0 1 7.5 4L20 11.15a1 1 0 0 1 0 1.7L7.5 20a1 1 0 0 1-1.5-.8Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3.5"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 resetview:'<circle cx="12" cy="12" r="7.5"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/><circle cx="12" cy="12" r="1"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1" stroke-width="2.2"/>',
 location:'<path d="M19.5 10c0 5.4-7.5 11.6-7.5 11.6S4.5 15.4 4.5 10a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 signal:'<path d="M4 13a7 7 0 0 0 7 7l9-9a7 7 0 0 0-7-7M4 13l9-9m-9 9L2 7l4-4 7 1m-2 16 6 2 5-5-2-6M8 9l7 7"/>',
 key:'<circle cx="8" cy="8" r="5.5"/><path d="m12 12 9 9m-5-5 3-3m0 6 3-3M7 7h.1"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 more:'<path d="M12 5v14M5 12h14"/>',undo:'<path d="M5 12h14"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
const btn=(act,label,style='',props='')=>`<button data-do="${act}" class="${style}" ${props}>${label}</button>`;
const iconBtn=(act,label=act)=>btn(act,icon(label),'round',`aria-label="${t(label)}" title="${t(label)}"`);
const kicker=k=>`<div class="kicker"><i></i>${t(k)}</div>`;
const block=(k,v)=>`<div class="kv"><span>${t(k)}</span><b dir="ltr">${v}</b></div>`;
const bits=k=>`<bdi>${n(k)}</bdi> <small>${t('bits')}</small>`;
const cases=[285,286,326,327];
function paintHeader(){
 el('menu').innerHTML=['explore','lab','saudi','deep','bench'].map((k,i)=>btn(k,'<span>'+t(k)+'</span><span>'+t('mini'+i)+'</span>','navitem' ,view===k?'aria-current="page"':'')).join('');
 el('tools').innerHTML=`<label class="lang">${icon('globe')}<span>${names[lang]}</span>${icon('down')}<select id="language" aria-label="${t('language')}">${names.map((v,i)=>`<option value="${i}" ${i===lang?'selected':''}>${v}</option>`).join('')}</select></label>${document.fullscreenEnabled?iconBtn('full'):''}`;
}
function foot(){
 let a=result(), label=(k,l,r)=>`<div class="fl">${icon(k)}<div><span>${t(l)}</span><strong>${r}</strong></div></div>`;
 q('footer').innerHTML=`<div class="readings">${label('location','station',t(cities[station])+', '+t('country'))}${label('clock','window','<bdi>± '+a.w+' s</bdi>')}${label('key','candidate',bits(a.k))}</div>
 <div class="motion">${iconBtn('move',Orbits.paused()?'play':'pause')}${iconBtn('resetview')}</div>`
}
function opening(){
 return `<article class="hero">${kicker('subject')}<h1>${t('title1')}<br><em>${t('title2')}</em></h1>
 <p class="lead">${t('impactIntro')}</p>${Screening.invitation(lang)}
 <div class="film-research">${btn('rpimpact',icon('info')+t('impactLink'),'ghost')}</div></article>`
}
function toggles(){
 let off=cases.indexOf(id);
 if(off<0||policy!==102)return btn('again',t('again'),'outline');
 return `<div class="switches">${['errors','counts'].map((key,i)=>{
  let active=off&(1<<i),v=result(),number=i===0?(v.y*100).toFixed(4)+'%':(v.x*1e7).toFixed(4)+' × 10⁻⁷';
  return btn('switch'+i,`<span>${t(key)}<bdi>${number}</bdi></span><span>${icon(active?'undo':'more')}${t(active?'undo':'more')}</span>`,'toggle','aria-pressed="'+!!active+'"')
 }).join('')}</div>`
}
function prediction(){
 if(id===327&&guess!==null)return '<p class="answer" role="status">'+t(guess?'right':'wrong')+'</p>';
 if(id!==326&&id!==286)return '';
 return '<div class="guess"><span>'+t('guess')+'</span><div>'+btn('guessBits',t('some'),'link')+btn('guessZero',t('none'),'link')+'</div></div>'
}
function experiment(){
 let a=result(),guided=cases.includes(id)&&policy===102;
 return `<article class="panel">${kicker(guided?'challenge':'custom')}<h2>${t('test')}</h2>
 <p>${guided?t('guide'):t('custom')+' · '+code(id)+' · ±'+a.w+' s'}</p>
 ${toggles()}<div class="outcome" aria-live="polite">
 <div class="score"><div>${t('candidate')}</div><strong>${bits(a.k)}</strong></div>
 <div class="meter"><span style="width:${Math.min(100,a.k/62.22)}%"></span></div>
 <div class="verdict">${t(a.k?'yes':'no')} ${btn('how',t('why'),'link')}</div></div>
 ${guided?prediction():''}<div class="actions">${guided?btn('compare',t('compare4'),'outline'):''}${btn('deep',t('mycase'),'main')}</div>
 </article>`
}
function saudi(){
 let elev=QStations.elevations(sub),point=QStations.points[sub];
 return `<article class="panel">${kicker('saudi')}<h2>${t('siteshead')}</h2><p>${t('geo')}</p>
 <div class="tabs">${[0,1,2].map(i=>btn('region'+i,t('p'+i),'','aria-pressed="'+(i===sub)+'"')).join('')}</div>
 <span class="micro" dir="ltr">${point[0]}° N &nbsp; ${point[1]}° E &nbsp; / &nbsp; 500 km</span>
 <div class="sites">${cities.map((k,i)=>btn('city'+i,`<span>${t(k)}</span><div class="meter"><span style="width:${elev[i]/90*100}%"></span></div><bdi>${elev[i].toFixed(2)}°</bdi>`,'city','aria-pressed="'+(station===i)+'"')).join('')}</div>
 <p class="muted">${t('scopegeo')}</p>${btn('geo',icon('info')+t('geomethod'),'ghost')}</article>`
}
function exhibit(){
 const a=result(),color=a.k?'green':'red';
 return `<article class="panel">${kicker('bench')}<h2>${t('preview')}</h2><div class="device">
 <div class="screen"><div><small>${code(id)} &nbsp; / &nbsp; ±${a.w} s</small><strong>${bits(a.k)}</strong></div><div class="leds">${['red','yellow','green'].map(k=>`<b class="${k===color?k:''}"></b>`).join('')}</div></div>
 <div class="verdict"><i class="led ${a.k?'':'blink'}"></i>${t(a.k?'on':'blink')}</div></div>
 ${toggles()}<p class="muted">${t('benchlegend')}</p><p class="muted">${t('boardhow')}</p>
 <div class="actions">${btn('usb',t('USB'),'outline','id="usb"')}<span class="micro" id="ack" role="status"></span></div>
 </article>`
}
function ack(){
 if(!el('usb'))return;
 const led=q('.leds');const value=Board.state()==='linking'||Board.state()==='fail'?1:result().k?2:0;
 if(led)Array.from(led.children).forEach((elem,i)=>elem.className=i===value?['red','yellow','green'][value]:'');
 el('ack').textContent=t(!Board.supported()?'unavailable':Board.state());
 el('usb').textContent=t(Board.connected()?'unplug':'USB');el('usb').disabled=!Board.supported()||(!Board.connected()&&Board.state()==='linking')
}
window.addEventListener('boardchange',ack);
function nearby(){
 const j=id-1,c=j%41,r=Math.floor(j/41);let pos=0,total=0;
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){
  if((x===0&&y===0)||c+x<0||c+x>40||r+y<0||r+y>40)continue;
  total++;pos+=Number(result(id+x+41*y).m>0)
 }
 return pos+' / '+total
}
function methods(){
 const a=result(),prediction=QGuard.predict(a.x,a.y,policy),total=grid.values.reduce((c,r)=>c+Number(r[policy===102?1:policy===68?2:3]>0),0);
 return `<div class="score"><span>${t('candidate')}</span><strong>${bits(a.k)}</strong></div>
 ${block('margin',(a.m>0?'+':'')+a.m.toFixed(3))}
 ${block('half',a.w)}${block('near',nearby())}${block('positive',n(total)+' / 1,681')}
 <p class="muted">${t('model')}</p><code dir="ltr">K = ⌊max(0, M)⌋</code>
 <div class="smart"><h3>${t('ai')}</h3><strong>${signLabel(prediction)}</strong>
 <p>${t('guardRule')}</p>${btn('rpai',t('aiReview'),'link')}</div>`
}
function researchGrid(){
 const slider=(i,v)=>`<label class="slide"><span>${t(i)}<output id="${i}out"></output></span><input dir="ltr" type="range" min="0" max="40" step="1" id="${i}" value="${v}"></label>`;
 return `<div class="lineheading"><h2>${t('datatitle')}</h2>${btn('lab',t('lab'),'outline')}</div>
 <div class="workspace"><div class="chart"><div class="charttitle"><b id="index">${code(id)}</b><span>41 × 41</span></div>
 <canvas tabindex="0" role="group" aria-label="${t('map')}" id="heat" width="820" height="820"></canvas>
 <div class="legend"><span>${t('positive')}</span><span>${t('lower')}</span></div>
 <p class="muted">${t('axis')}</p></div>
 <div class="params"><p>${t('select')}</p>${slider('y',(id-1)%41)}${slider('x',Math.floor((id-1)/41))}
 <h3>${t('window')}</h3><div class="tabs">${[102,68,0].map(p=>btn('time'+p,p?'<bdi>'+p+' s</bdi>':t('opt'),'','aria-pressed="'+(p===policy)+'"')).join('')}</div>
 <p class="muted">${t('windowrule')}</p>
 <div class="pair">${btn('baseline',t('baseline'),'link')}${btn('again',t('again'),'link')}</div>
 ${btn('audit',icon('info')+t('verify'),'ghost')}</div>
 <div class="results" aria-live="polite" id="readout">${methods()}</div></div>
 <div class="note">${t('note')} &nbsp; <bdi>V0.16-TA1 · WS-01 · 13 dB</bdi></div>`
}
function drawChart(){
 guess=null;
 let h=el('heat'),ctx=h.getContext('2d');
 ctx.fillStyle='#071731';ctx.fillRect(0,0,820,820);
 for(let i=1;i<=1681;i++){
  let a=result(i),r=(i-1)%41*20,c=(40-Math.floor((i-1)/41))*20;
  ctx.fillStyle=a.m>0?'#c8baf6':'#344963';ctx.fillRect(r+.45,c+.45,19.1,19.1)
 }
 const i=(id-1)%41,j=Math.floor((id-1)/41),u=i*20+10,v=(40-j)*20+10;
 ctx.beginPath();ctx.arc(u,v,10,0,Math.PI*2);ctx.strokeStyle='#060c20';ctx.lineWidth=7;ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke();
 let a=result();el('x').value=j;el('y').value=i;
 el('xout').textContent=(a.x*1e7).toFixed(5)+' × 10⁻⁷';el('yout').textContent=(a.y*100).toFixed(4)+'%';
 for(let c of ['x','y'])el(c).setAttribute('aria-valuetext',el(c+'out').textContent);
 el('index').textContent=code(id);el('readout').innerHTML=methods();Board.update(id,policy,a.k)
}
function dialog(k){
 const d=el('explain');
 const tt=({how:'how',compare:'compare4',geo:'geomethod',audit:'verify'})[k];
 let body='';
 if(k==='how')body=`<p>${t('desc')}</p><p>${t('cost')}</p><p>${t('bitdef')}</p><p>${t('siteinfo')}</p><p class="muted">${t('note')}</p>`;
 if(k==='compare')body=`<p>${t('story')}</p>`+cases.map((v,i)=>`<div class="kv"><span>${t(['base','err','count','both'][i])}</span><b>${bits(result(v,102).k)}</b></div>`).join('')+`<p>${t('finding')}</p>`;
 if(k==='geo')body=`<p>${t('geotext')}</p>`+QStations.sites.map((x,i)=>block(cities[i],x.map(v=>v.toFixed(4)+'°').join(', '))).join('')+`<p>GeoNames · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>`+['108410/riyadh','105343/jeddah','101628/tabuk'].map((path,i)=>`<a target="_blank" rel="noopener" href="https://www.geonames.org/${path}.html">${t(cities[i])}</a>`).join(' · ');
 if(k==='audit')body=`<p>${t('auditNote')}</p><p>${t('mathScope')}</p><p>${t('mathLimit')}</p><code>REG-003 · REG-006 · REG-007</code><p>${t('neardesc')}</p><p>${t('whywindow')}</p><p>${t('trade')}</p><p>${t('joint')}</p><p class="muted">${t('limit')}</p>`;
 d.innerHTML=`<div class="lineheading"><h2>${t(tt)}</h2>${iconBtn('close')}</div>${body}`;d.showModal()
}
function paint(focus){
 document.dir=lang===1||lang===3?'rtl':'ltr';document.documentElement.lang=langs[lang];
 document.body.dataset.view=view;
 paintHeader();el('space').hidden=view==='deep';q('footer').hidden=view==='deep';
 el('content').innerHTML=({explore:opening,lab:experiment,deep:research,saudi,bench:exhibit})[view]();
 if(view==='deep'){if(el('heat'))drawChart()}else{foot();Orbits.set(station,t(cities[station]));ack()}
 if(view!=='deep')Board.update(id,policy,result().k);
 if(focus)q('[data-do="'+focus+'"]')?.focus({preventScroll:true})
}
document.addEventListener('input',e=>{
 if(e.target.id==='x'||e.target.id==='y'){id=1+41*Number(el('x').value)+Number(el('y').value);drawChart()}
});
document.addEventListener('change',e=>{if(e.target.id==='language'){lang=Number(e.target.value);paint();el('language').focus({preventScroll:true})}});
document.addEventListener('keydown',e=>{
 if(e.target.id!=='heat'||!e.key.startsWith('Arrow'))return;
 const j=id-1,dx=(e.key==='ArrowRight')-(e.key==='ArrowLeft'),dy=(e.key==='ArrowUp')-(e.key==='ArrowDown');
 if(j%41+dx>=0&&j%41+dx<=40&&j+dy*41>=0&&j+dy*41<1681)id+=dx+dy*41;
 e.preventDefault();drawChart()
});
document.addEventListener('click',e=>{
 if(e.target.id==='heat'){let b=e.target.getBoundingClientRect(),loc=v=>Math.min(40,Math.max(0,Math.floor(v*41)));
 id=1+loc((e.clientX-b.x)/b.width)+41*(40-loc((e.clientY-b.y)/b.height));drawChart();return}
 const b=e.target.closest('button');if(!b)return;let k=b.dataset.do;if(!k)return;
 if(handleReview(k))return;
 if(['explore','lab','saudi','deep','bench','home'].includes(k)){reading='grid';view=k==='home'?'explore':k;paint();scrollTo(0,0);return}
 if(k==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});return}
 if(k==='move'){Orbits.toggle();foot();q('[data-do="move"]').focus({preventScroll:true});return}
 if(k==='resetview'){Orbits.reset();return}
 if(k==='close'){el('explain').close();return}
 if(k==='usb'){Board.connect();return}
 if(['how','compare','audit','geo'].includes(k)){dialog(k);return}
 if(k==='guessBits'||k==='guessZero'){guess=k==='guessZero';id=327}
 if(k.startsWith('switch')){guess=null;id=cases[cases.indexOf(id)^(1<<Number(k.slice(-1)))]}
 if(k.startsWith('region')){sub=Number(k.slice(-1));let z=QStations.elevations(sub);station=z.indexOf(Math.max(...z));Orbits.reset()}
 if(k.startsWith('city')){station=Number(k.slice(-1));Orbits.reset()}
 if(k.startsWith('time'))policy=Number(k.slice(4));
 if(k==='again'){id=285;policy=102;guess=null}
 if(k==='baseline'){id=377;policy=102}
 paint(k)
});
// Opening a second research link in the same tab may change only the fragment.
window.addEventListener('hashchange',()=>{
 if(!location.hash){view='explore';reading='grid'}
 else if(['#ai','#checks','#grid','#impact'].includes(location.hash)){
  view='deep';reading=location.hash.slice(1)
 }else return;
 paint();scrollTo(0,0)
});
routeReview();
paint()
Screening.connect()
