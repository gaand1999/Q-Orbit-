'use strict';
// The examples are independent of the active pass and never change the exhibit output.
let reading='grid', sample='offset', trial=68, specimen=0, revealed=false, simulated=false;
function sectionTabs(label,items,active,style=''){
 return '<div role="group" aria-label="'+t(label)+'" class="tabs '+style+'">'+items.map(([k,v])=>btn(k,v,'','aria-pressed="'+(active===k)+'"')).join('')+'</div>'
}
function research(){
 const links=sectionTabs('deep',[['rpimpact',t('impactShort')],['rpgrid',t('allCases')],['rpai',t('aiReview')],['rpchecks',t('precision')]],'rp'+reading,'researchNav');
 return '<article class="research"><div class="reviewTop">'+kicker('deep')+links+'</div>'+
  (reading==='impact'?impactPage():reading==='grid'?researchGrid():reading==='ai'?aiReview():numericReview())+'</article>'
}
function signLabel(value){return t(value===null?'uncertain':value?'positive':'lower')}
function signed(v){return (v>0?'+':'')+v.toFixed(2)}
function aiReview(){
 const cases=QEvidence.cases[sample][trial], z=cases[specimen], s=QGuard.scores[sample][trial];
 const raw=QPredict.predict(z.x,z.y,trial), reviewed=QGuard.predict(z.x,z.y,trial), match=raw===(z.margin>0);
 const j=Number(z.id.split('-')[1])-1, lo=41*Math.floor(j/40)+j%40+1;
 const corners=[lo+41,lo+42,lo,lo+1].map(i=>result(i,trial).m);
 const show=(k,v)=>'<div class="stat"><span>'+t(k)+'</span><strong dir="ltr">'+v+'</strong></div>';
 const readingLine=(k,v)=>'<div class="predictionLine"><span>'+t(k)+'</span><strong>'+v+'</strong></div>';
 return `<h2>${t('guardTitle')}</h2>
 <div class="reviewBody">
  <section class="specimen">
   <div class="pillGroup" role="group" aria-label="${t('casepick')}">${cases.map((a,i)=>btn('casepick'+i,'<bdi>'+a.id+'</bdi>','','aria-pressed="'+(i===specimen)+'"')).join('')}</div>
   <div class="caseIntro">${readingLine('predictionBefore',signLabel(raw))}</div>
   <p class="signHint">${t('readSigns')}</p>
   <div class="cornerTitle"><span>${t('four')}</span><b>${t(z.positiveCorners%4?'split':'agree')}</b></div>
   <div class="corners" dir="ltr">${corners.map(m=>'<span class="'+(m>0?'above':'below')+'">'+signed(m)+'</span>').join('')}</div>
   ${readingLine('decisionAfter',signLabel(reviewed))}
   ${btn('reveal',t(revealed?'hideCalc':'showCalc'),revealed?'outline':'main','aria-expanded="'+revealed+'" aria-controls="actual"')}
   <div id="actual" role="status">${revealed?`<div class="calc"><b>${t('numericResult')} · ${t(match?'correct':'incorrect')}</b>
   <strong dir="ltr">M = ${signed(z.margin)} &nbsp; → &nbsp; K = ${bits(Math.max(0,Math.floor(z.margin)))}</strong>
   <p>${t(z.id==='OFF-0355'&&trial===68?'singleError':'model')}</p></div>`:''}</div>
  </section>
  <section class="evaluations">
   <p class="lead">${t('guardRule')}</p>
   <div class="testSettings">
    <div><h3>${t('set')}</h3>${sectionTabs('set',[['sampleoffset',t('offset')],['samplemidpoints',t('midpoint')]],'sample'+sample)}</div>
    <div><h3>${t('window')}</h3>${sectionTabs('window',[68,102,0].map(p=>['trial'+p,p?'<bdi>± '+p+' s</bdi>':t('opt')]),'trial'+trial)}</div>
   </div>
   <div class="reviewStats" aria-live="polite">
    ${show('rawMistakes',(s.fp+s.fn)+' / '+n(s.total))}${show('acceptedMistakes',(s.acceptedFp+s.acceptedFn)+' / '+n(s.answered))}
    <div class="shareBar" aria-hidden="true"><i style="width:${s.coverage*100}%"></i></div>
    ${show('answered',n(s.answered))}${show('referred',n(s.referred))}
   </div>
   <p class="muted">${t('testDetail')}</p>
   <p class="scope">${t('compareScope')}</p>
   <details><summary>${t('calcdetail')} · <bdi>${z.id}</bdi></summary>
    ${block('x',z.x.toExponential(7))}${block('y',(z.y*100).toFixed(7)+'%')}
    <p>${t('axis')} ${sample==='offset'?t('testpoints'):''} ${t('windowrule')}</p>
    <p>${t('algorithm')} ${t('caveatNew')}</p>
   </details>
  </section>
 </div>`
}
function numericReview(){
 const mode=simulated?'replay':'native';
 return `<h2>${t('mathCompare')}</h2>
 <div class="reviewBody">
  <section class="specimen">
   ${sectionTabs('precision',[['localmath',t('mathLocal')+' <bdi>9/12</bdi>'],['replaymath',t('showExp')+' <bdi>12/12</bdi>']],simulated?'replaymath':'localmath')}
   <div class="auditScore" aria-live="polite"><bdi>${simulated?12:9} <span>/ 12</span></bdi></div>
   <p>${t('mathScope')}</p>
   <div class="auditTicks" aria-hidden="true">${Array.from({length:12},(_,i)=>'<i class="'+(!simulated&&[2,5,6].includes(i)?'diff':'')+'"></i>').join('')}</div>
   <p class="muted">${t('constraints')}</p>
  </section>
  <section class="evaluations">
   <h3>${t('compareMath')}</h3>
   <p class="lead">${t('expo')}</p>
   <table class="numbers"><thead><tr><th>${t('verify')}</th><th>${t('deltaLabel')}</th><th>${t('tolerance')}</th></tr></thead>
   <tbody>${QEvidence.checks.map(z=>`<tr><th><bdi>${z.id}</bdi><span>${t(z.label)}</span></th><td><bdi>${simulated?'0':Math.abs(+z.native- +z.reference).toExponential(3)}</bdi></td><td><bdi>${Number(z.tolerance).toExponential()}</bdi></td></tr>`).join('')}</tbody></table>
   <p class="scope">${t('mathLimit')}</p>
   <details><summary>${t('calcdetail')}</summary>${QEvidence.checks.map(z=>'<h3>'+t(z.label)+'</h3>'+block('mathReference',z.reference)+block(simulated?'showExp':'mathLocal',z[mode])).join('')}</details>
  </section>
 </div>`
}
function handleReview(k){
 const page=['rpimpact','rpgrid','rpai','rpchecks'].includes(k);
 if(page){view='deep';reading=k.slice(2)}
 else if(k==='noiseHigh'||k==='noiseBase'){
  noisyCase=k==='noiseHigh';
  const wasOpen=q('.impactDetails')?.open;
  q('.timeExample').innerHTML=impactChart();
  q('.impactDetails').open=!!wasOpen;
  q('[data-do="'+k+'"]').focus({preventScroll:true});
  return true
 }
 else if(k==='beginChallenge'){
  view='lab';reading='grid';id=285;policy=102;guess=null;paint('lab');scrollTo(0,0);return true
 }
 else if(k==='inspectWindow'){
  id=noisyCase?705:377;policy=noisyCase?68:102;reading='grid';paint('rpgrid');scrollTo(0,0);return true
 }
 else if(k==='reveal')revealed=!revealed;
 else if(k==='localmath'||k==='replaymath')simulated=k==='replaymath';
 else if(k.startsWith('casepick')){specimen=+k.slice(8);revealed=false}
 else if(k.startsWith('sample')||k.startsWith('trial')){
  if(k.startsWith('trial'))trial=+k.slice(5);else sample=k.slice(6);
  specimen=0;revealed=false
 }else return false;
 paint(k);
 if(page)scrollTo(0,0);
 if(k==='reveal'&&revealed)el('actual').scrollIntoView({block:'nearest'});
 if((k.startsWith('trial')||k.startsWith('sample'))&&innerWidth<850)q('.specimen').scrollIntoView({block:'start'});
 return true
}
function routeReview(){
 const language=langs.indexOf(new URLSearchParams(location.search).get('lang'));
 if(language>=0)lang=language;
 if(['#ai','#checks','#grid','#impact'].includes(location.hash)){view='deep';reading=location.hash.slice(1)}
}

// WS-01 fixed half-windows. Only "inspect" changes the experiment's selected row.
let noisyCase=true;
function impactPage(){
 const part=(symbol,title,body)=>`<div class="ideaPart"><div>${icon(symbol)}</div><section><h3>${t(title)}</h3><p>${t(body)}</p></section></div>`;
 return `<div class="impactBody">
  <section class="ideaIntro">
   <h2>${t('purposeTitle')}</h2>
   ${part('signal','ideaLabel','ideaText')}
   ${part('clock','valueLabel','valueText')}
   ${part('resetview','evidenceLabel','evidenceText')}
   <div class="actions">${btn('beginChallenge',icon('play')+t('testNoise'),'main')}${btn('how',icon('info')+t('how'),'ghost')}</div>
  </section>
  <section class="specimen timeCard">
   <h3>${t('windowAsk')}</h3>
   <p class="muted">${t('fixedRate')}</p>
   <div class="timeExample">${impactChart()}</div>
  </section>
 </div><p class="impactNote">${icon('info')}${t('impactScope')}</p>`
}
function impactChart(){
 const row=noisyCase?705:377, wide=result(row,102), narrow=result(row,68);
 const count=p=>grid.values.reduce((sum,_,i)=>sum+(result(i+1,p).k>=1),0);
 const number=v=>'<bdi>'+n(v)+'</bdi>';
 const scope=t('scopeGrid').replace('{total}',number(grid.values.length)).replace('{short}',number(count(68))).replace('{long}',number(count(102)));
 const sentence=t(noisyCase?'shortWins':'longWins').replace('{amount}',number(Math.abs(wide.k-narrow.k)));
 // One scale across both noise levels so the length of a bit is visually constant.
 const scale=Math.max(...[377,705].flatMap(i=>[result(i,102).k,result(i,68).k]),1);
 const compare=a=>`<div class="timingRow"><bdi>±${a.w} s</bdi><span class="lengthTrack" aria-hidden="true"><i style="width:${a.k/scale*100}%"></i></span><b>${bits(a.k)}</b></div>`;
 return `<div class="noiseLine"><span>${t('chooseNoise')}</span><bdi>${code(row)}</bdi></div>
 ${sectionTabs('chooseNoise',[['noiseBase',t('lowNoise')],['noiseHigh',t('highNoise')]],noisyCase?'noiseHigh':'noiseBase')}
 <div class="timingData" role="status" aria-atomic="true">
  <div class="timingTitle"><span>${t('window')}</span><span>${t('candidate')}</span></div>
  ${compare(wide)}${compare(narrow)}
  <p class="difference">${sentence}</p>
 </div>
 <details class="impactDetails"><summary>${t('scopeDetails')}</summary>
  <p>${scope}</p>${block('x',wide.x.toExponential(6))}${block('y',(wide.y*100).toFixed(1)+'%')}
  <div class="caseEvidence"><bdi>WS-01 · V0.16-TA1 · 13 dB</bdi>${btn('inspectWindow',t('windowLab'),'link')}</div>
 </details>`
}
