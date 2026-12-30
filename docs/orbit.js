/* Three.js scene, in screen-aligned world units. The pass is an illustration.
   A real spherical texture, fixed Earth coordinates, and a separately aimed optical terminal. */
window.Orbits=(()=>{
 const T=window.THREE, el=id=>document.getElementById(id), frame=el('space'), tag=el('tag'), gl=el('globe'), fx=el('light'), ctx=fx.getContext('2d');
 const sites=QStations.sites;
 const pi=Math.PI,rad=pi/180, sin=Math.sin,cos=Math.cos;
 let scene,cam,renderer,ball,bus,lens,atmos,ready=false,flat=false;
 let w=0,h=0,s=0,site=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches, last=0,clock=0,drag=0,pitch=0,grab,small,rtl;
 let img=new Image();img.src=EarthMap;
 if(T)try{
  renderer=new T.WebGLRenderer({canvas:gl,antialias:true,alpha:true,powerPreference:"low-power"});
  renderer.setClearColor(0,0);
  scene=new T.Scene();cam=new T.OrthographicCamera(0,1,1,0,.1,16000);cam.position.z=8000;
  const tex=new T.Texture(img);tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
  if(img.complete)tex.needsUpdate=true;else img.onload=()=>{tex.needsUpdate=true;draw()};
  const shader=new T.ShaderMaterial({uniforms:{earth:{value:tex}},
   vertexShader:`varying vec3 n; varying vec2 u;
   void main(){ u=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
   fragmentShader:`uniform sampler2D earth;varying vec3 n;varying vec2 u;
   float noise(vec2 a){return fract(sin(dot(a,vec2(45.18,167.123)))*24136.34);}
   void main(){
    vec3 v=normalize(n);vec3 p=texture2D(earth,u).rgb;
    float land=smoothstep(-.046,.065,p.r-p.b+.016)*smoothstep(.20,.38,p.r+p.g+p.b);
    float light=clamp(dot(v,normalize(vec3(-.36,.98,.19))),0.,1.);
    float shade=smoothstep(.05,1.,light);
    float ice=smoothstep(.6,.88,p.g);
    float detail=dot(p,vec3(.44,.42,.14));
    vec3 sea=mix(vec3(.012,.039,.108),vec3(.046,.15,.335),shade);
    vec3 terra=mix(vec3(.045,.10,.235),vec3(.25,.395,.64),shade)*(.73+.47*detail);
    vec3 col=mix(sea,terra,land);
    col=mix(col,vec3(.44,.51,.73),ice*.48);
    vec2 grid=u*vec2(36.,18.);
    vec2 line=abs(fract(grid-.5)-.5)/max(fwidth(grid),vec2(.00001));
    col += vec3(.095,.128,.20)*(1.-smoothstep(.0,.75,min(line.x,line.y)))*.5;
    vec2 xy=u*vec2(1500.,750.);
    float dots=1.-smoothstep(.1,.25,length(fract(xy)-.5));
    col+=dots*land*(.77*step(.986,noise(floor(xy)))+.048)*vec3(.94,.90,1.);
    float rim=pow(1.-max(0.,v.z),5.);
    col+=vec3(.30,.31,.58)*rim+vec3(.62,.51,.6)*pow(1.-max(0.,v.z),28.);
    gl_FragColor=vec4(col,1.);
   }`});
  ball=new T.Mesh(new T.SphereGeometry(1,192,128),shader);scene.add(ball);
  atmos=new T.Mesh(new T.PlaneGeometry(2.6,2.6),new T.ShaderMaterial({
    transparent:true,depthWrite:false,vertexShader:`varying vec2 xy;void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 xy;void main(){float d=length(xy)-1.;if(d<-.003)discard;d=max(0.,d);float a=.86*exp(-d*280.)+.32*exp(-d*56.)+.16*exp(-d*12.);gl_FragColor=vec4(mix(vec3(.31,.44,1.),vec3(.8,.72,1.),exp(-d*65.)),a);}`
  }));scene.add(atmos);
  scene.add(new T.HemisphereLight(0xe6edff,0x6274b4,1.25));
  function light(c,i,x,y,z){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
  light(0xfff3dc,2.05,-4,6,4);light(0x8798ff,1.55,3,-5,3);light(0xcad7ff,2,4,1,-5);
  const mat=(color,specular=0x667399,shininess=40)=>new T.MeshPhongMaterial({color,specular,shininess});
  const white=mat(0xb3bfd0),pale=mat(0xe4e8ee),steel=mat(0x495a76),dark=mat(0x14213c),gold=mat(0xb99669),cell=mat(0x142c60,0x4569bd),rail=mat(0x7195d7),glass=mat(0x37297b);
  function part(g,geo,m,x=0,y=0,z=0){let obj=new T.Mesh(geo,m);obj.position.set(x,y,z);g.add(obj);return obj}
  function box(g,m,dx,dy,dz,...xyz){return part(g,new T.BoxGeometry(dx,dy,dz),m,...xyz)}
  function tube(g,m,r1,r2,ht,y,segments=32){return part(g,new T.CylinderGeometry(r1,r2,ht,segments),m,0,y,0)}
  bus=new T.Group();scene.add(bus);
  let body=new T.Group();bus.add(body);body.rotation.y=-.45;
  box(body,white,1.35,1.15,1.18);box(body,steel,1.41,.07,1.23,0,-.45,0);
  box(body,white,1.4,.075,1.23,0,.51,0);
  box(body,pale,1.00,.79,.08,-.015,.02,.625);
  box(body,dark,.71,.49,.08,.02,.04,.696);
  box(body,steel,.654,.429,.077,.02,.04,.71);
  for(let i=0;i<8;i++)box(body,white,.535,.016,.017,.02,.193-.045*i,.756);
  for(const j of [-1,1]){
   box(body,steel,.075,.91,1.2,j*.607,0,.008);
   box(body,gold,.05,.923,1.21,j*.52,0,.006);
   box(body,white,.065,.64,.76,j*.69,0,0);
   box(body,steel,.08,.45,.56,j*.704,0,0);
  }
  box(body,steel,.7,.23,.64,-.09,.68,0);
  box(body,pale,.59,.13,.52,-.09,.81,0);
  box(body,gold,.29,.15,.43,.438,.66,.17);
  for(const j of [-1,1]){
   let arm=new T.Group();bus.add(arm);arm.rotation.x=.14;
   box(arm,steel,.95,.095,.11,.93*j,.02,.01);box(arm,pale,.24,.16,.14,.92*j,.02,.01);
   const panel=(2.58*j);
   box(arm,steel,2.8,1.05,.055,panel,0,0);
   for(let k=0;k<3;k++){
    let px=panel+(k-1)*.93;
    box(arm,cell,.892,.997,.025,px,0,.036);
    for(let i=-2;i<=2;i++)box(arm,rail,.006,.986,.01,px+i*.146,0,.055);
    for(let i=-3;i<=3;i++)box(arm,rail,.89,.005,.01,px,i*.127,.057);
   }
   for(let k=0;k<=3;k++)box(arm,white,.023,1.035,.055,panel+(k-1.5)*.93,0,.041);
   for(const j2 of [-1,1])box(arm,white,2.81,.023,.057,panel,j2*.52,.035);
  }
  const tubeGroup=new T.Group();body.add(tubeGroup);tubeGroup.position.y=-.558;
  tubeGroup.rotation.x=-.23;
  tube(tubeGroup,white,.52,.46,.18,-.075);
  tube(tubeGroup,steel,.45,.385,.21,-.245);
  tube(tubeGroup,dark,.38,.41,.228,-.446);
  tube(tubeGroup,white,.414,.414,.039,-.519);
  tube(tubeGroup,dark,.41,.415,.07,-.568);
  tube(tubeGroup,glass,.322,.322,.03,-.61);
  lens=tube(tubeGroup,new T.MeshBasicMaterial({color:0xeae4ff}),.161,.16,.02,-.632);
  ready=true;
 }catch(err){flat=true}
 if(!ready)flat=true;
 const star=el('sky'),cv=document.createElement('canvas');star.append(cv);
 function stars(){
  let seed=3547;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  cv.width=star.clientWidth*1.5;cv.height=star.clientHeight*1.5;
  let p=cv.getContext('2d');p.scale(1.5,1.5);
  for(let i=0;i<cv.width*cv.height/2550;i++){
   let x=rand()*cv.width/1.5,y=rand()*cv.height/1.5,a=.11+rand()**2*.78,r=.27+rand()**4*.94;
   p.fillStyle='rgba(213,222,255,'+a+')';p.beginPath();p.arc(x,y,r,0,pi*2);p.fill();
   if(i%35===0){p.fillStyle='#aabdf15c';p.fillRect(x-.44,y-3.4,.88,6.8);p.fillRect(x-3.4,y-.44,6.8,.88)}
  }
 }
 function resize(){
  w=frame.clientWidth;h=frame.clientHeight;if(!w||!h)return;
  small=matchMedia('(max-width: 820px)').matches;rtl=document.dir==='rtl'&&!small;
  s=Math.min(1.8,Math.max(1.25,devicePixelRatio||1));fx.width=w*s;fx.height=h*s;
  ctx.setTransform(s,0,0,s,0,0);
  if(ready){renderer.setPixelRatio(s);renderer.setSize(w,h,false);cam.right=w;cam.top=h;cam.updateProjectionMatrix()}
  stars();draw()
 }
 function glow(x,y,r,a){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(241,238,255,'+a+')');g.addColorStop(.21,'rgba(182,149,255,'+a*.57+')');g.addColorStop(1,'rgba(117,98,255,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
 function draw(){
  if(!w||!h||frame.hidden)return;
  let t=clock, R=small?Math.max(w*.86,h*.9):Math.max(w*.58,h*.87),
    gx=small?.65*w:.886*w,gy=R+h*(small?.444:.435),
    sx=(small?.47:.711)*w+sin(t*.22)*w*(small?.05:.041),
    sy=h*(small?.236:.235)-sin(t*.22)*h*.032,
    unit=Math.min(w*(small?.082:.038),h*.096);
  if(rtl){sx=w-sx;gx=w-gx}
  let tx,ty,dx,dy,beacon=true;
  ctx.clearRect(0,0,w,h);
  if(ready){
   const [lat,lon]=sites[site].map(k=>k*rad);
   const aimX=((small?.555:rtl?.227:.773)*w-gx)/R;
   const angle=Math.asin(aimX/cos(lat)),target=Math.asin( Math.min(.89,1-h*.249/R)/Math.sqrt(1-aimX*aimX) );
   const rotY=-pi/2-lon+angle+drag+sin(.124*t)*.027;
   const rotX=Math.atan2(sin(lat),cos(lat)*cos(angle))-target+pitch;
   ball.position.set(gx,h-gy,0);ball.scale.setScalar(R);ball.rotation.set(rotX,rotY,0,'XYZ');
   atmos.scale.setScalar(R);atmos.position.copy(ball.position);
   let pos=new T.Vector3(cos(lat)*cos(lon),sin(lat),-cos(lat)*sin(lon)).applyQuaternion(ball.quaternion);
   tx=gx+R*pos.x;ty=gy-R*pos.y;beacon=pos.z>0&&ty<h;
   bus.position.set(sx,h-sy,3*R);bus.scale.setScalar(unit);
   bus.rotation.set(-.38,-.14,(rtl?-.32:.32)+.03*cos(.29*t),'ZXY');
   renderer.render(scene,cam);
   const tip=lens.getWorldPosition(new T.Vector3());dx=tip.x;dy=h-tip.y
  }else{
   // Offline fallback for devices with no WebGL.
   let bg=ctx.createRadialGradient(gx,gy,0,gx,gy,R);bg.addColorStop(0,'#0b254e');bg.addColorStop(.96,'#204887');bg.addColorStop(1,'#c6bcff');
   ctx.fillStyle=bg;ctx.beginPath();ctx.arc(gx,gy,R,0,pi*2);ctx.fill();
   tx=gx+(rtl?.12:-.12)*R;ty=h*.7;dx=sx;dy=sy+unit*.6;
   ctx.save();ctx.translate(sx,sy);ctx.rotate(-.28);ctx.scale(unit,unit);
   ctx.fillStyle='#d4e1ff';ctx.fillRect(-.7,-.6,1.4,1.2);ctx.fillRect(-3.6,-.03,7.2,.06);
   for(let j of [-1,1]){ctx.fillStyle='#31528d';ctx.strokeStyle='#cadbff';ctx.lineWidth=.018;ctx.fillRect(2.34*j-1.22,-.46,2.44,.92);
    for(let k=0;k<8;k++)for(let m=0;m<4;m++)ctx.strokeRect(2.34*j-1.22+.305*k,-.46+.23*m,.305,.23)}
   ctx.restore()
  }
  // A slender flight path dissolves behind the vehicle.
  let gr=ctx.createLinearGradient(0,0,w,0);
  for(const [x,a] of [[0,0],[small?.15:.49,.0],[.65,.87],[.76,.75],[1,.27]])gr.addColorStop(rtl?1-x:x,'rgba(192,194,254,'+a+')');
  ctx.strokeStyle=gr;ctx.lineWidth=1.1;
  const Y=x=>sy+Math.pow((x-sx)/w,2)*h*(small?.26:.93)-(rtl?-1:1)*(x-sx)*.37;
  for(let [start,end] of [[0,sx-3.9*unit],[sx+3.9*unit,w]]){
   ctx.beginPath();for(let x=start;x<=end;x+=2)ctx.lineTo(x,Y(x));ctx.stroke()
  }
  if(beacon){
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(let k of [16,6,1.65]){ctx.lineWidth=k;ctx.strokeStyle=k===16?'#8a75ff19':k===6?'#a487ff4a':'#e4dcffef';ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(tx,ty);ctx.stroke()}
   for(let i=0;i<4;i++){let f=(i/4+t*.27)%1;let x=dx+(tx-dx)*f,y=dy+(ty-dy)*f;glow(x,y,10,.87);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,2,0,2*pi);ctx.fill()}
   glow(dx,dy,unit*.57,.96);glow(tx,ty,36,.95);
   for(let j of [8,16,28+sin(t*3)*3]){ctx.beginPath();ctx.ellipse(tx,ty,j,j*.62,0,0,pi*2);ctx.strokeStyle=j<20?'#ece6ffdf':'#cdc2ff9a';ctx.lineWidth=1.35;ctx.stroke()}
   ctx.restore()
  }
  tag.hidden=!beacon;tag.style.left=Math.max(76,Math.min(w-76,tx))+'px';tag.style.top=(ty+(small?19:22))+'px';
 }
 function tick(now){
  if(!paused&&!document.hidden&&!frame.hidden&&now-last>30){clock+=Math.min(.075,(now-last)/1000);last=now;draw()}
  requestAnimationFrame(tick)
 }
 frame.onpointerdown=e=>{if(!ready||e.target.closest('button'))return;grab=[e.clientX,e.clientY,drag,pitch];frame.setPointerCapture(e.pointerId)};
 frame.onpointermove=e=>{if(!grab)return;drag=grab[2]+(e.clientX-grab[0])*.0034;pitch=Math.max(-.4,Math.min(1.75,grab[3]+(e.clientY-grab[1])*.003));draw()};
 frame.onlostpointercapture=()=>grab=null;frame.onpointercancel=()=>grab=null;
 new ResizeObserver(resize).observe(frame);window.addEventListener('resize',resize);
 requestAnimationFrame(tick);
 return {resize,paused:()=>paused,reset(){drag=pitch=clock=0;draw()},toggle(){paused=!paused;draw()},set(i,name){if(site!==i){site=i;drag=pitch=0}tag.textContent=name;resize()},snapshot(){draw();return {w,h}}}
})();
