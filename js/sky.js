// Himmel: Tageszeit, Sonne, Mond, Sterne und Wetter je Gegend
// S.t zählt gespielte Sekunden. Ein Tag dauert 20 Minuten: 14 Minuten hell (6 bis 20 Uhr), 6 Minuten Nacht.
const DAYLEN=1200, LIGHT=840, SLOT=150;
const hourOf=t=>{const u=t%DAYLEN;return u<LIGHT?6+u/60:(20+(u-LIGHT)/36)%24};
// Wetter: jede Gegend hat ihr eigenes, es wechselt alle 2,5 Minuten. Anteile für klar, wolkig, leicht, stark
const KLIMA=[[.52,.2,.16,.12],[.44,.2,.2,.16],[.4,.12,.34,.14],[.6,.08,.12,.2],[.45,.3,.15,.1],[.42,.22,.2,.16],[.32,.26,.27,.15],[.5,.25,.15,.1],[.4,.3,.18,.12],[.42,.14,.3,.14]];
function weather(r){
  const t=S.t+r*37,n=Math.floor(t/SLOT),v=hash(n,r*13+5,77),k=KLIMA[r];if(n<2)return{lv:0,ramp:1};   // am Anfang scheint die Sonne
  let lv=0,s=k[0];while(v>=s&&lv<3)s+=k[++lv];if(r===9&&lv>1&&t%SLOT>70)lv=1;   // im Dschungel sind die Schauer kurz
  return{lv,ramp:Math.min(1,(t%SLOT)/8)}}
const KIND_=(r,lv)=>lv<2?(lv===1&&r===6?'fog':lv===1&&r===4?'petal':lv===1&&r===8?'leaf':lv?'cloud':'clear'):r===2?'snow':r===3?'sand':'rain';
const WTEXT={clear:['wSun','Klarer Himmel'],cloud:['wCloud','Wolkig'],fog:['wFog','Nebel zieht durch den Pilzwald'],petal:['wCloud','Der Wind trägt Kirschblüten durch die Luft'],leaf:['wCloud','Der Wind wirbelt bunte Blätter auf'],
  rain2:['wDriz','Es nieselt'],rain3:['wRain','Es regnet'],snow2:['wSnow','Es schneit leicht'],snow3:['wSnow','Es schneit kräftig'],sand2:['wSand','Der Wind treibt Sand vor sich her'],sand3:['wSand','Ein Sandsturm! Die Sicht ist schlechter']};

/* ---------- Himmel ---------- */
const skyU={top:{value:new THREE.Color},hor:{value:new THREE.Color},glow:{value:new THREE.Color},dir:{value:new THREE.Vector3(0,1,0)}};
const dome=new THREE.Mesh(new THREE.SphereGeometry(200,24,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 d_;void main(){d_=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d_;uniform vec3 top;uniform vec3 hor;uniform vec3 glow;uniform vec3 dir;void main(){vec3 d=normalize(d_);float s=max(dot(d,dir),0.);vec3 c=mix(hor,top,smoothstep(.02,.6,d.y));c+=glow*(pow(s,5.)*.45*(1.-smoothstep(0.,.55,d.y))+pow(s,40.)*.3);gl_FragColor=vec4(c,1.);}'}));
dome.renderOrder=-9;dome.frustumCulled=false;
const skyTex=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return new THREE.CanvasTexture(c)};
const skySprite=(map,add)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.renderOrder=-7;s.frustumCulled=false;return s};
const soft_glow=skyTex(128,(g,n)=>{const r=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);r.addColorStop(0,'rgb(255 255 255/1)');r.addColorStop(.25,'rgb(255 255 255/.4)');r.addColorStop(1,'rgb(255 255 255/0)');g.fillStyle=r;g.fillRect(0,0,n,n)});
const sunDisc=skySprite(skyTex(128,(g,n)=>{const r=g.createRadialGradient(n/2,n/2,n*.3,n/2,n/2,n*.48);r.addColorStop(0,'rgb(255 255 255/1)');r.addColorStop(.7,'rgb(255 255 255/.95)');r.addColorStop(1,'rgb(255 255 255/0)');g.fillStyle=r;g.fillRect(0,0,n,n)})), sunGlow=skySprite(soft_glow,true), moonGlow=skySprite(soft_glow,true);
const moonC=document.createElement('canvas');moonC.width=moonC.height=128;const moonT=new THREE.CanvasTexture(moonC), moon=skySprite(moonT);let phase=-1;
// Mond mit Kratern; die Phase wechselt jede Nacht, nach sieben Nächten beginnt sie von vorn
function drawMoon(p){
  phase=p;const g=moonC.getContext('2d');g.clearRect(0,0,128,128);g.save();g.beginPath();g.arc(64,64,54,0,7);g.clip();g.fillStyle='#f4f0dc';g.fillRect(0,0,128,128);
  for(const[x,y,r]of[[44,44,13],[80,52,9],[60,84,16],[92,84,7],[34,74,7],[72,28,6]]){g.fillStyle='#d9d4bd';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#e6e1ca';g.beginPath();g.arc(x+1.5,y+1.5,r*.72,0,7);g.fill()}
  g.globalCompositeOperation='destination-out';const s=[0,.4,.9,1.4,0,-1.4,-.9,-.4][p];if(s){g.beginPath();g.arc(64+s*54,64,56,0,7);g.fill()}g.restore();moonT.needsUpdate=true}
const starP=(()=>{const p=[],c=[];let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<650;i++){const a=r()*6.283,h=Math.asin(r()*.98),q=.35+r()**3*.9,w=r();p.push(Math.cos(a)*Math.cos(h)*188,Math.sin(h)*188,Math.sin(a)*Math.cos(h)*188);c.push(q*(w<.2?.8:1),q*.95,q*(w>.8?.75:1))}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({map:soft_glow,size:7,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));o.renderOrder=-8;o.frustumCulled=false;return o})();
const skyG=grp(dome,starP,sunGlow,sunDisc,moonGlow,moon);scene.add(skyG);

/* ---------- Regen, Schnee, Sand, Blüten und Blätter ---------- */
const FLOCK=low()?800:950, flockM=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({transparent:true,opacity:.75,depthWrite:false}),FLOCK), flock=[];
flockM.frustumCulled=false;flockM.count=FLOCK;{const c=new THREE.Color('#fff');for(let i=0;i<FLOCK;i++){flockM.setColorAt(i,c);flock.push({k:null,w:Math.random()*1.5})}flockM.instanceMatrix.array.fill(0)}scene.add(flockM);
const FCOL={rain:['#c4e2f4','#a9cfe8'],snow:['#ffffff','#eef6ff'],sand:['#e9c98a','#d4ab66','#f3dca8'],petal:['#ffb7d0','#ffd3e2','#f79cbc'],leaf:['#e8953f','#d9703a','#f0b840','#b5483c']},DENS={rain:[.55,1],snow:[.45,1],sand:[.35,1],petal:[.1,.1],leaf:[.1,.1]};
const _fc=new THREE.Color;
function spawn(p,i,first){
  p.k=null;p.drop=0;p.w=.25+Math.random()*.9;const R=fp?8:Math.min(30,Math.max(13,C.d*.8)),x=(fp?F.x:C.x)+(Math.random()*2-1)*R,z=(fp?F.z:C.z)+(Math.random()*2-1)*R,X=Math.floor(x),Z=Math.floor(z);if(!inW(X,Z))return;
  const r=bio(X,Z),{lv,ramp}=weather(r),k=KIND_(r,lv);if(!FCOL[k])return;if(Math.random()>DENS[k][lv===3?1:0]*ramp)return;
  const f=Math.max(topOf(X,Z)+1,at(X,WATER,Z)===B.water?WATER+.86:0),H_=fp?9:15;
  p.k=k;p.lv=lv;p.x=x;p.z=z;p.f=f;p.s=.75+Math.random()*.5;p.a=Math.random()*6.3;
  if(k==='sand'){p.y=f+.1+Math.random()**1.4*(fp?3.6:5);p.x-=5;p.w=.6+Math.random()*.8}
  else if(k==='petal'||k==='leaf'){p.y=f+1+Math.random()*5;p.w=9}
  else{p.y=f+(first?Math.random():.7+.3*Math.random())*H_;if(k==='rain'){p.x-=(p.y-f)*.13;p.z-=(p.y-f)*.04}p.w=99}
  const c=FCOL[k];flockM.setColorAt(i,_fc.set(c[Math.random()*c.length|0]));flockM.instanceColor.needsUpdate=true}
function flockTick(dt,t){
  const A=flockM.instanceMatrix.array,q=fp?1:Math.min(3,Math.max(1.5,C.d/13));let any=false;flockM.visible=!deco;if(deco)return;
  for(let i=0;i<FLOCK;i++){const p=flock[i],o=i*16;p.w-=dt;
    if(p.w<=0||p.k&&(Math.abs(p.x-(fp?F.x:C.x))>36||Math.abs(p.z-(fp?F.z:C.z))>36))spawn(p,i,!p.k);
    const nah=p.k&&Math.abs(p.x-cam.position.x)+Math.abs(p.y-cam.position.y)+Math.abs(p.z-cam.position.z)<(fp?2:7);   // nichts klebt direkt vor der Kamera
    if(!p.k||nah&&p.w>.1){if(p.k&&p.k!=='sand')p.y-=(p.k==='rain'?12:1.5)*dt;if(p.k&&p.y<p.f)p.w=0;A[o]=A[o+5]=A[o+10]=0;A[o+15]=1;A[o+4]=A[o+6]=A[o+2]=0;continue}any=true;
    let a=0,b=0,c=0,sx=0,sz=0,xz=0;
    if(p.k==='rain'){const v=(p.lv===3?15:10)*p.s;
      if(p.drop){a=c=.07*q*(1.4-p.w*3);b=.008}   // kleiner Spritzer am Boden
      else{p.y-=v*dt;p.x+=v*dt*.13;p.z+=v*dt*.04;b=(p.lv===3?.36:.2)*p.s*Math.min(2,q);a=c=(fp?.012:.0085)*q;sx=-.13*b;sz=-.04*b;if(p.y<p.f+.05){p.y=p.f+.03;p.drop=1;p.w=.2}}}
    else if(p.k==='snow'){p.y-=(p.lv===3?1.9:1.3)*p.s*dt;p.x+=(.35+Math.sin(t*.0012+p.a)*.5)*dt;p.z+=Math.cos(t*.001+p.a)*.4*dt;a=b=c=(fp?.062:.046)*p.s*Math.min(2.1,q);if(p.y<p.f)p.w=0}
    else if(p.k==='sand'){const v=(p.lv===3?15:8)*p.s;p.x+=v*dt;p.z+=v*dt*.3;p.y+=Math.sin(t*.006+p.a)*.5*dt;a=(p.lv===3?.32:.18)*p.s*Math.min(2,q);b=c=(fp?.016:.012)*q;xz=.3*a;if(opaque(at(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))))p.w=0}
    else{p.x+=(1.5+Math.sin(t*.001+p.a))*dt;p.z+=Math.cos(t*.0013+p.a)*.8*dt;p.y-=(.35+.3*Math.sin(t*.002+p.a))*dt;const w=t*.004*p.s+p.a,e=.075*p.s*Math.min(1.8,q);a=e*(.4+.6*Math.abs(Math.cos(w)));b=e*(.25+.6*Math.abs(Math.sin(w)));c=e*.8;if(p.y<p.f-.2)p.w=0}
    A[o]=a;A[o+1]=0;A[o+2]=xz;A[o+4]=sx;A[o+5]=b;A[o+6]=sz;A[o+8]=0;A[o+9]=0;A[o+10]=c;A[o+12]=p.x;A[o+13]=p.y;A[o+14]=p.z;A[o+15]=1}
  flockM.visible=any;flockM.instanceMatrix.needsUpdate=true}

/* ---------- Licht und Farben ---------- */
const col_=s=>new THREE.Color(s), SKC={nTop:col_('#0a1233'),nHor:col_('#22335f'),dTop:col_('#45a9e2'),dHor:col_('#bfe8f2'),dMap:col_('#6ccbe0'),gTop:col_('#6a6aa8'),gHor:col_('#ffab6b'),grey:col_('#a9b7c0'),greyT:col_('#8799a6'),sand:col_('#dcb57a'),snow:col_('#dfe8f0'),fog:col_('#c3c3d2'),
  sun:col_('#fff1cf'),low:col_('#ffa765'),moon:col_('#9db8ff'),hDay:col_('#f2f8ff'),hNight:col_('#8fa8ee'),gDay:col_('#c9b79a'),gNight:col_('#5a6796')};
const sky={cloud:.1,wet:0,sand:0,snow:0,fog:0,day:1,dir:new THREE.Vector3(.4,.8,.3),night:false}, colA=new THREE.Color,colB=new THREE.Color,colT=new THREE.Color;
const sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
const cloudMat=clouds.children[0].children[0].material, armMat=arm.children.find(o=>o!==held).material, armCol=armMat.color.clone();let hudT=9,napDay=-1;
function skyTick(dt,t){
  S.t+=dt;const h=hourOf(S.t),light=h>=6&&h<20,p=light?(h-6)/14:((h+4)%24)/10,s=Math.sin(p*Math.PI),e=light?s:-s;
  const day=sm(-.16,.3,e),gold=Math.exp(-(((e-.06)/.2)**2));sky.day=day;sky.night=!light;
  // Wetter dort, wo man gerade ist, weich überblendet; in Höhlen und im Haus gibt es keinen Sandsturm
  const X=Math.floor(fp?F.x:C.x),Z=Math.floor(fp?F.z:C.z),r=inW(X,Z)?bio(X,Z):0,{lv}=weather(r),k=KIND_(r,lv),q=Math.min(1,dt/4),to=(n,v)=>sky[n]+=(v-sky[n])*q,inside=fp&&(below||topOf(X,Z)>F.y+1)?.15:1,st=lv===3?1:.5;
  to('cloud',[.1,.55,.8,1][lv]);to('wet',k==='rain'?st:0);to('sand',k==='sand'?st*inside:0);to('snow',k==='snow'?st*inside:0);to('fog',k==='fog'?inside:0);
  bergMood(dt,X,Z);wuestMood(dt,X,Z);kiMood(dt,X,Z);seMood(dt,X,Z);pzMood(dt,X,Z);krMood(dt,X,Z);const hw=hwMood(dt,X,Z,h),sw=swMood(dt,X,Z,h);const dj=djMood(dt,X,Z,h);const wa=waldMood(dt,X,Z,h),cl=sky.cloud,dim=1-.45*sm(.3,1,cl);
  // Sonne und Mond ziehen von Osten über Süden nach Westen
  const y=s*(light?.92:.72),d=sky.dir.set(Math.cos(p*Math.PI),y,.6).normalize();
  sun.color.copy(light?SKC.sun:SKC.moon);if(light)sun.color.lerp(SKC.low,sm(.55,.05,s)*.85);
  sun.intensity=(light?.62*sm(-.03,.24,s):.24*sm(0,.25,s))*(1-.72*sm(.3,1,cl))*(1-.5*sky.sand)*(1-.5*sky.fog)*(1-.06*wa.wood);
  hemi.intensity=(.5+.08*day+gold*.05)*(.86+.14*dim)+(.08*sm(.3,1,cl)+.12*sky.snow+.1*sky.sand)*day;hemi.intensity*=1+.1*wa.wood*day;hemi.color.copy(SKC.hNight).lerp(SKC.hDay,day).lerp(SKC.gHor,gold*.22);hemi.groundColor.copy(SKC.gNight).lerp(SKC.gDay,day);if(bergAir.k>.01)hemi.groundColor.lerp(colT.set('#b4c8e2'),bergAir.k*day*.85);if(sky.sand>.02)hemi.color.lerp(SKC.sand,sky.sand*.4);
  UDAY.value.set(day*(1-.25*sm(.3,1,cl)),.58/hemi.intensity);
  // Himmelsfarben
  const T_=skyU.top.value.copy(SKC.nTop).lerp(SKC.dTop,day).lerp(SKC.gTop,gold*.5),H_=skyU.hor.value.copy(SKC.nHor).lerp(fp?SKC.dHor:SKC.dMap,day).lerp(SKC.gHor,gold*(fp?.8:.45));const br=.2+.8*day,g=sm(.25,1,cl);
  T_.lerp(colT.copy(SKC.greyT).multiplyScalar(br),g*.85);H_.lerp(colT.copy(SKC.grey).multiplyScalar(br),g*(fp?.75:.45));
  for(const[n,c,m]of[['sand',SKC.sand,.92],['snow',SKC.snow,.6],['fog',SKC.fog,.9]])if(sky[n]>.01){colT.copy(c).multiplyScalar(br);H_.lerp(colT,Math.min(1,sky[n])*m);T_.lerp(colT,Math.min(1,sky[n])*m*.85)}
  if(wa.wood>.01){H_.lerp(colT.set('#a9c4a4').multiplyScalar(br),wa.wood*(1-g)*.42);H_.lerp(colT.set('#e4ebe4').multiplyScalar(br),wa.mist*.6)}
  if(hw.k>.01){H_.lerp(colT.set('#e6c08f').multiplyScalar(br),hw.k*(1-g)*.22+hw.gold*(1-g)*.3);H_.lerp(colT.set('#efe6da').multiplyScalar(br),hw.mist*.6);hemi.color.lerp(colT.set('#ffd9a0'),hw.gold*.3)}
  if(dj.k>.01){H_.lerp(colT.set('#a8cfae').multiplyScalar(br),dj.k*(1-g)*.4);H_.lerp(colT.set('#e6efe2').multiplyScalar(br),dj.mist*.6);T_.lerp(colT.set('#8fcfd8').multiplyScalar(br),dj.k*(1-g)*.25);hemi.color.lerp(colT.set('#d8f0c8'),dj.k*day*.25)}
  if(sw.k>.01){H_.lerp(colT.set('#f2ce93').multiplyScalar(br),sw.gold*(1-g)*.42);H_.lerp(colT.set('#f1ece0').multiplyScalar(br),sw.mist*.5);T_.lerp(colT.set('#f0cfa6').multiplyScalar(br),sw.gold*(1-g)*.16);hemi.color.lerp(colT.set('#ffd596'),sw.gold*.38)}
  skyU.glow.value.copy(light?SKC.low:SKC.moon).multiplyScalar((light?.35+gold*.75:.18)*(1-g)*(1-sky.sand));skyU.dir.value.copy(d);
  scene.fog.color.copy(H_);scene.background.copy(H_);
  // Sicht: Sandsturm deutlich, Schnee, Nebel und Regen ein wenig
  const v=Math.max(sky.sand,sky.fog,sky.snow*.62,sky.wet*.4),D=fp?0:C.d;scene.fog.near=(fp?40:80)*(1-v)+(fp?5:D*.72)*v;scene.fog.far=(fp?125:165)*(1-v)+(fp?52-14*sky.fog:D+38-10*sky.fog)*v;
  if(fp&&wa.wood>.01){scene.fog.near*=1-.6*wa.wood-.3*wa.mist;scene.fog.far*=1-.34*wa.wood-.3*wa.mist}
  if(fp&&hw.k>.01){const n=hw.k*(1-day)*.25;scene.fog.near*=1-.25*hw.k-.4*hw.mist-n;scene.fog.far*=1-.12*hw.k-.4*hw.mist-n}
  if(fp&&dj.k>.01){scene.fog.near*=1-.45*dj.k-.35*dj.mist;scene.fog.far*=1-.22*dj.k-.4*dj.mist}
  if(fp&&sw.mist>.01){scene.fog.near*=1-.35*sw.mist;scene.fog.far*=1-.3*sw.mist}
  // Sonne, Mond, Sterne
  const vis=(1-sm(.35,.95,cl))*(1-sky.sand),at_=(o,z,a)=>{o.position.copy(d).multiplyScalar(186);o.scale.setScalar(z);o.material.opacity=a;o.visible=a>.01};
  const up=sm(-.02,.06,y);at_(sunDisc,light?17+7*sm(.4,0,s):1,light?up*(.12+.88*vis):0);sunDisc.material.color.copy(SKC.sun).lerp(SKC.low,sm(.45,.03,s)*.9);at_(sunGlow,70+40*gold,light?up*.55*vis:0);sunGlow.material.color.copy(sunDisc.material.color);
  const ph=1+(Math.floor(S.t/DAYLEN)+3)%7,mv=light?0:up*(.1+.9*vis);if(ph!==phase)drawMoon(ph);at_(moon,20,mv);at_(moonGlow,62,mv*.3);moonGlow.material.color.copy(SKC.moon);
  const so=(1-sm(-.3,.12,e))*vis;starP.visible=so>.01;starP.material.opacity=so*(.92+.08*Math.sin(t*.0021));starP.rotation.y=S.t*.0012;starP.material.size=7+1.4*sw.k;milchS.material.opacity=so*sw.k*.75;
  // Dinge ohne eigenes Licht mitfärben
  colB.setRGB(.34,.42,.68).lerp(colA.set('#ffffff'),day);colT.copy(colB).multiplyScalar(1-.18*g);cloudMat.color.set('#ffffff').lerp(SKC.grey,g).multiply(colT).multiplyScalar(.45+.55*day).lerp(SKC.gHor,gold*.4*(1-g)).lerp(H_,Math.max(sky.sand*.9,sky.fog*.6));flockM.material.color.copy(colB).lerp(colA,.25);
  colT.lerp(colA,below?1:.35);armMat.color.copy(armCol.set(haut())).multiply(colT);if(held.material.color)held.material.color.copy(colT);
  if(fp){clouds.children.forEach((c,i)=>c.visible=i<5+9*cl);clouds.rotation.y=S.t*.0009}
  flockTick(dt,t);
  if((hudT+=dt)>1){hudT=0;const w=WTEXT[lv>1?k+lv:k],m=Math.floor(h*6)*10,ic=k==='clear'&&!light?'wMoon':w[0],e=$('#sky'),x=`<img src="${IC[ic]}" alt="">${m/60|0}:${String(m%60).padStart(2,'0')}`;if(e._x!==x){e._x=x;e.innerHTML=x}
    const say=(k,s)=>{if(!S.stats['seen:'+k]&&!$('#tip').classList.contains('on')&&$('#shade').hidden&&S.intro){S.stats['seen:'+k]=1;tip(s)}};
    if(h>=20&&h<23&&napDay!==Math.floor(S.t/DAYLEN)&&!nap&&S.intro&&$('#shade').hidden&&!$('#tip').classList.contains('on')){napDay=Math.floor(S.t/DAYLEN);tip('Du kannst die Nacht überspringen.')}   // jeden Abend einmal
    if(h>=20&&h<23)say('nacht','Es wird Nacht. Mit Leuchtkugeln wird dein Hof hell.');if(k==='sand'&&lv===3)say('sturm','Ein Sandsturm! Die Sicht wird schlechter, bis er vorbei ist.')}}
function skyCam(){skyG.position.copy(cam.position);const d=sky.dir;sun.target.position.set(C.x,C.y,C.z);const y=Math.max(.24,d.y),k=52/Math.hypot(d.x,y,d.z);sun.position.set(C.x+d.x*k,C.y+y*k,C.z+d.z*k);if(fp){sun.target.position.set(F.x,F.y,F.z);sun.position.add(V.set(F.x-C.x,F.y-C.y,F.z-C.z))}}
$('#quest').insertAdjacentHTML('afterend','<button id="sky" aria-label="Uhrzeit und Wetter"></button>');
$('#sky').onclick=()=>{const x=Math.floor(fp?F.x:pos.x),z=Math.floor(fp?F.z:pos.z),r=bio(x,z),{lv}=weather(r),k=KIND_(r,lv),h=hourOf(S.t);tip(`${BIO[r].n}, ${h<5?'Nacht':h<8?'Morgen':h<11?'Vormittag':h<14?'Mittag':h<18?'Nachmittag':h<21?'Abend':'Nacht'}: ${k==='clear'&&(h<6||h>=20)?'Sternenklare Nacht':WTEXT[lv>1?k+lv:k][1]}.`)};

/* ---------- Schlafen: ein Bett überspringt die Nacht, von Sonnenuntergang bis Sonnenaufgang ---------- */
let bedGo=null,nap=null;const NAP=5200,napBox=document.createElement('div');napBox.id='nap';napBox.hidden=true;napBox.innerHTML='<i></i><b>Z</b><b>z</b><b>z</b>';$('#tip').after(napBox);
const isNight=()=>S.t%DAYLEN>=LIGHT, atBed=b=>Math.hypot(b[0]+.5-pos.x,b[2]+.5-pos.z)<=2.3&&Math.abs(b[1]-(fp?F.y:pos.y))<2;
function useBed(x,y,z){const b=[x,y,z];
  if(!isNight()){if(!fp)goto(x,z,1);return tip('Schlafen kannst du erst, wenn die Sonne untergegangen ist.')}
  if(atBed(b))return sleep(b);if(fp)return tip('Geh näher an das Bett heran.');job=null;jobs.length=0;goto(x,z);bedGo=b}
function bedTick(){if(!bedGo)return;if(fp||deco||!$('#shade').hidden)return bedGo=null;const b=bedGo;if(!pos.path&&Math.hypot(pos.tx-pos.x,pos.tz-pos.z)<.25||Math.hypot(b[0]+.5-pos.x,b[2]+.5-pos.z)<1.2){bedGo=null;if(atBed(b)&&at(...b)===B.bed2&&isNight())sleep(b)}}
function sleep(b){if(nap)return;job=null;jobs.length=0;pos.path=null;pos.tx=pos.x;pos.tz=pos.z;stick.id=null;stick.x=stick.y=0;stickDraw();keys.clear();$('#tip').classList.remove('on');
  nap={b,k:turnOf(B.bed2,...b),t:now(),from:S.t,to:(Math.floor(S.t/DAYLEN)+1)*DAYLEN,yaw:me.rotation.y,pitch:F.pitch};napBox.hidden=false}
function napTick(){if(!nap)return;const u=Math.min(1,(now()-nap.t)/NAP),q=sm(.2,.86,u),[x,y,z]=nap.b;
  S.t=Math.max(S.t,nap.from+(nap.to-nap.from)*q);napBox.style.setProperty('--n',sm(.08,.34,u)*(1-sm(.66,.94,u)));
  if(fp)F.pitch=nap.pitch+(1.1-nap.pitch)*sm(0,.2,u)*(1-sm(.8,1,u));
  else{const[a,c]=BACK[nap.k];me.quaternion.setFromRotationMatrix(bM.makeBasis(new THREE.Vector3(-c,0,a),new THREE.Vector3(a,0,c),new THREE.Vector3(0,1,0)));me.scale.setScalar(.58);me.position.set(x+.5-a*.5,y+.62,z+.5-c*.5)}
  if(u<1)return;S.t=nap.to;if(fp)F.pitch=nap.pitch;me.rotation.set(0,nap.yaw,0);me.scale.setScalar(1);nap=null;napBox.hidden=true;hudT=9;save();tip('Guten Morgen! Die Sonne geht auf.')}
