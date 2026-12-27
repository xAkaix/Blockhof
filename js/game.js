// Spielzustand, Regeln, Kamera, Steuerung
if(WORLD_V!==10)throw Error('Alte und neue Spieldateien gemischt');   // bricht ab, bevor ein Spielstand verändert wird
const PROBE=/[?&]insel\b/.test(location.search), KEY=PROBE?'blockhof-insel':'blockhof1',   // mit ?insel in der Adresse: Probe-Spielstand auf der Dschungelinsel, der eigene Hof bleibt unberührt
  $=q=>document.querySelector(q), now=()=>Date.now();
let S, tool='hand', sel={build:'plank',field:'wheat'}, undo=[];
const fresh=()=>({v:9,hive:{},bq:[],pl:{},seen:[],regrow:[],lvl:1,xp:0,coins:20,inv:{wheat:6,sapling:2},tools:{},skills:{},sp:0,land:[4],crops:{},st:{},sap:[],trees:null,stats:{},quest:0,orders:[],rooms:[],big:{},homes:null,best:{},xf:0,diff:[],book:null,peak:{},day:null,proj:{},rew:{},hat:'',master:{},t:120,mute:false});
const have=k=>S.inv[k]||0, can=i=>Object.entries(i).every(([k,n])=>have(k)>=n), take=i=>Object.entries(i).forEach(([k,n])=>S.inv[k]-=n), sk=k=>S.skills[k]||0;
const owned=(x,z)=>inW(Math.floor(x),Math.floor(z))&&S.land.includes(parcel(x,z));
function stat(k,n=1){S.stats[k]=(S.stats[k]||0)+n;hud()}
function give(k,n,pos){S.inv[k]=(S.inv[k]||0)+n;if(pos){floaty(k,'+'+n,pos);if(loot)loot[k]=(loot[k]||0)+n}stat('get:'+k,n);hotbar()}
function addXP(n){S.xf+=n*(1+perk('bed')+(S.master.pet?.05:0)+(hasBig(B.castle)?.2:0));n=Math.floor(S.xf+1e-6);S.xf-=n;S.xp+=n;let up=false;while(S.xp>=need()){S.xp-=need();S.lvl++;S.sp++;S.coins+=S.lvl*10;up=true;for(const k in CROPS)if(CROPS[k].l===S.lvl)give(k,4)}if(up){snd('level');levelUp();signs();while(S.orders.length<orderMax())S.orders.push(newOrder())}hud()}
const need=()=>XP[S.lvl]??XP[XP.length-1]+(S.lvl-XP.length+1)*250;

/* ---------- Speichern ---------- */
function pack(){const d=[];for(let i=0;i<W.length;i++)if(W[i]!==BASE[i]&&W[i]!==B.tree&&W[i]!==B.leaves)d.push(i,W[i]);return{...S,diff:d,pos:BF.in?[...djDock()[BF.d>0?0:1].map((v,i)=>v-(i?1.6*BF.d:0)).flatMap((v,i)=>i?[9,v]:[v]),0]:[pos.x,pos.y,pos.z,fp?F.yaw:C.yaw]}}
let wiped=false;
function save(){if(!S||wiped)return;try{localStorage.setItem(KEY,JSON.stringify(pack()))}catch{}}
setInterval(save,8000);addEventListener('visibilitychange',()=>document.hidden&&save());addEventListener('pagehide',save);

/* ---------- Ton ---------- */
let AC;
const NOTE={oink:[[190,.07,'sawtooth'],[260,.05,'sawtooth'],[170,.09,'sawtooth']],baa:[[330,.07,'sawtooth'],[300,.07,'sawtooth'],[325,.07,'sawtooth'],[285,.14,'sawtooth']],cluck:[[620,.05,'triangle'],[470,.07,'triangle']],moo:[[165,.16,'sawtooth'],[125,.3,'sawtooth']],chop:[[150,.07,'square']],place:[[240,.05,'triangle'],[330,.05,'triangle']],dig:[[110,.06,'sawtooth']],pop:[[520,.06,'sine'],[780,.08,'sine']],coin:[[880,.06,'square'],[1320,.12,'square']],no:[[140,.12,'square']],level:[[523,.1,'square'],[659,.1,'square'],[784,.1,'square'],[1046,.25,'square']]};
function snd(k){if(S.mute||!AC)return;let t=AC.currentTime;for(const[f,d,w]of NOTE[k]){const o=AC.createOscillator(),g=AC.createGain();o.type=w;o.frequency.value=f*(k==='chop'||k==='dig'?.9+Math.random()*.2:1);g.gain.setValueAtTime(w==='sine'||w==='triangle'?.13:.04,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d);t+=d*.8}}

/* ---------- Szene ---------- */
// Querformat: Steht das Handy hochkant, wird das ganze Spiel um 90 Grad gedreht. ex/ey rechnen Finger in Spielkoordinaten um.
// Immer quer: hält man das Handy hochkant, wird das Bild gedreht
let rot=false;const app=$('#app'), ex=e=>rot?e.clientY:e.clientX, ey=e=>rot?innerWidth-e.clientX:e.clientY;
function layout(){const w=innerWidth,h=innerHeight;rot=h>w;const W_=rot?h:w,H_=rot?w:h;
  app.style.width=W_+'px';app.style.height=H_+'px';app.style.setProperty('--h',H_+'px');app.style.transform=rot?`translateX(${w}px) rotate(90deg)`:'';document.body.classList.toggle('low',H_<560&&W_>H_)}
const low=()=>document.body.classList.contains('low');layout();addEventListener('resize',layout);
const view=$('#view'), gl=new THREE.WebGLRenderer({canvas:view,antialias:true}), scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(38,1,1,220);
scene.background=new THREE.Color('#6ccbe0'); scene.fog=new THREE.Fog('#6ccbe0',70,150);
gl.setPixelRatio(Math.min(2,devicePixelRatio||1)); gl.shadowMap.enabled=true; gl.shadowMap.type=THREE.PCFShadowMap;
const sun=new THREE.DirectionalLight('#fff1cf',.62); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0006; sun.shadow.normalBias=.04;
Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:120}); const hemi=new THREE.HemisphereLight('#f2f8ff','#c9b79a',.58); scene.add(sun,sun.target,hemi);
const tex=new THREE.CanvasTexture(atlas); tex.magFilter=tex.minFilter=THREE.LinearFilter; tex.generateMipmaps=false;
const mat=new THREE.MeshLambertMaterial({map:tex,vertexColors:true,alphaTest:.5}), matL=new THREE.MeshLambertMaterial({map:tex,vertexColors:true,alphaTest:.5,color:'#a2b0cb'}),
  matW=new THREE.MeshLambertMaterial({map:tex,vertexColors:true,transparent:true,opacity:.72,depthWrite:false}),
  matT=new THREE.MeshLambertMaterial({vertexColors:true}), matP=new THREE.MeshLambertMaterial({vertexColors:true}), matTL=new THREE.MeshLambertMaterial({vertexColors:true,color:'#a2b0cb'});
treeList=()=>S.trees;
// Alle Weltflächen kennen Tageslicht (lit.x) und Kugellicht (lit.y)
const UDAY={value:new THREE.Vector2(1,1)};   // x = Helligkeit des Tages, y = Ausgleich, damit Höhlen nachts nicht dunkler werden
const RAIN={value:new THREE.Color};   // Farbe der Regenbogenkugeln, wandert langsam im Kreis
const UWOLK={value:new THREE.Vector3};   // Wolkenschatten über der Sonnenwiese: Verschiebung und Stärke
const LAMP={value:new THREE.Vector4};   // Lampe am Grubenhelm: Ort und Stärke
for(const m of[mat,matL,matW,matT,matP,matTL])m.onBeforeCompile=s=>{s.uniforms.uLamp=LAMP;s.uniforms.uRain=RAIN;s.uniforms.uDay=UDAY;s.uniforms.uWolk=UWOLK;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 lit;attribute float rain;varying vec4 vLit;varying float vRain;varying vec3 vAt;varying float vWo;uniform vec3 uWolk;float wH_(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*4375.54);}float wN_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wH_(i),wH_(i+vec2(1.,0.)),f.x),mix(wH_(i+vec2(0.,1.)),wH_(i+vec2(1.,1.)),f.x),f.y);}').replace('#include <begin_vertex>','#include <begin_vertex>\nvLit=lit;vRain=rain;{vec4 q_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq_=instanceMatrix*q_;\n#endif\nvAt=(modelMatrix*q_).xyz;}vWo=0.;if(uWolk.z>.01){vec2 c_=(vAt.xz+uWolk.xy)*.045;vWo=uWolk.z*smoothstep(.5,.74,wN_(c_)*.7+wN_(c_*2.3+7.)*.3);}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vLit;varying float vRain;uniform vec3 uRain;uniform vec2 uDay;uniform vec4 uLamp;varying vec3 vAt;varying float vWo;').replace('vec3 outgoingLight =','{float w_=vWo*smoothstep(.5,.9,vLit.x);reflectedLight.directDiffuse*=1.-.8*w_;reflectedLight.indirectDiffuse*=1.-.2*w_;}float shine_=0.;vec3 orb_=vLit.yzw+uRain*vRain;{float l_=max(0.,1.-distance(vAt,uLamp.xyz)/7.);orb_=max(orb_,orb_*.6+vec3(1.,.93,.8)*uLamp.w*l_*(2.-l_));shine_=uLamp.w*l_*smoothstep(.62,.9,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))*(1.-smoothstep(.2,.6,vLit.x));}float day_=vLit.x*uDay.x;reflectedLight.indirectDiffuse*=vLit.x*mix(uDay.y,1.,smoothstep(.2,.45,vLit.x));reflectedLight.directDiffuse*=smoothstep(.12,.45,vLit.x);reflectedLight.indirectDiffuse+=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),.25)*orb_*(1.-.6*day_)*(1.-.75*smoothstep(.82,1.,day_));{float k_=max(orb_.r,max(orb_.g,orb_.b));if(k_>.01){vec3 t_=mix(vec3(1.),orb_/k_,min(k_,1.)*.4*(1.-.85*smoothstep(.82,1.,day_)));reflectedLight.indirectDiffuse*=t_;reflectedLight.directDiffuse*=t_;}}reflectedLight.indirectDiffuse+=vec3(.62,.68,.76)*shine_;\nvec3 outgoingLight =')};
// weicher Schein um jede Kugel
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgb(255 255 255/.9)');r.addColorStop(.35,'rgb(255 255 255/.3)');r.addColorStop(1,'rgb(255 255 255/0)');g.fillStyle=r;g.fillRect(0,0,64,64);
  const o=new THREE.Points(new THREE.BufferGeometry,new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),size:1.7,vertexColors:true,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));o.frustumCulled=false;scene.add(o);return o})();
let rainAt=[];
function halos(){const p=[],q=[];rainAt=[];for(const i of ORBS){const[x,y,z]=cellOf(i);if(cutAt(x,y,z))continue;p.push(...orbAt(i).c);if(TINT[ORBC[W[i]]][1][3])rainAt.push(q.length);q.push(...(ORBC[W[i]]?TINT[ORBC[W[i]]][1].slice(0,3):[1,.86,.5]))}halo.geometry.dispose();halo.geometry=new THREE.BufferGeometry;halo.geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));halo.geometry.setAttribute('color',new THREE.Float32BufferAttribute(q,3));halo.visible=p.length>0}
const ghost=()=>!fp&&(tool==='build'&&sel.build!=='hive'&&!isOrb(ITEMS[sel.build]?.b)||tool==='field');
function ghostTrees(){const g=ghost();if(matT.transparent===g)return;matT.transparent=g;matT.opacity=g?.2:1;matT.depthWrite=!g;matT.needsUpdate=true;chunks.forEach(c=>c[2].castShadow=!g)}
const chunks=new Map;   // Landstück -> genaue Flächen, nur in der Nähe (siehe explore.js)
const newChunk=()=>{const a=new THREE.Mesh(new THREE.BufferGeometry,mat),w=new THREE.Mesh(new THREE.BufferGeometry,matW),l=new THREE.Mesh(new THREE.BufferGeometry,matT),f=new THREE.Mesh(new THREE.BufferGeometry,matP),da=new THREE.Mesh(new THREE.BufferGeometry,mat),df=new THREE.Mesh(new THREE.BufferGeometry,matP);dm=new THREE.Mesh(new THREE.BufferGeometry,matP);da.receiveShadow=df.receiveShadow=true;da.visible=df.visible=dm.visible=false;for(const o of[a,l,f])o.castShadow=o.receiveShadow=true;l.castShadow=!ghost();w.receiveShadow=true;scene.add(a,w,l,f,da,df,dm);return[a,w,l,f,da,df,dm]};
const magicOld=new Set, deepOn=()=>fp&&F.y<7;   // Höhlenpflanzen leuchten selbst, deshalb nur neu bauen, wenn sich unten etwas ändert
const dirty=new Set(), cropMesh=new THREE.Mesh(new THREE.BufferGeometry,matP); cropMesh.castShadow=true; scene.add(cropMesh); let cropKey_='x';
let homesOld=true,penV=0;
function set(x,y,z,b){if(!inW(x,z)||y<=-DEEP||y>=H)return;homesOld=true;penV++;if(CHG&&CHG[1]<JZ0!==z<JZ0)relight(p=>chunks.has(p)&&dirty.add(p));CHG=CHG?[Math.min(CHG[0],x),Math.min(CHG[1],z),Math.max(CHG[2],x),Math.max(CHG[3],z)]:[x,z,x,z];const I=idx(x,y,z);if(y<3){const m=caveAt(x,z);if(m&&(y<CAVE&&(W[I]===B.water||b===B.water)||m.falls.some(f=>Math.hypot(f.x-x,f.z-z)<4)))m.lakeOld=true}if(y>5&&GB[col(x,z)]===7)for(const a of[-1,1])krDirty.add((x+a>>4)+','+(z>>4));if(y>5&&GB[col(x,z)]===8)hwDirty.add((x>>4)+','+(z>>4));if(y>5&&inSw(x,z))swDirty.add((x>>4)+','+(z>>4));if(b===B.sun){SONN.add(I);sonnV++}else if(W[I]===B.sun){SONN.delete(I);sonnV++}if(y>5&&GB[col(x,z)]===6)pzDirty.add((x>>4)+','+(z>>4));if(y>5&&GB[col(x,z)]===1)waldDirty.add((x>>4)+','+(z>>4));if(y>5&&GB[col(x,z)]===3)for(const a of[-2,2])for(const c of[-2,2])if(inW(x+a,z+c))dirty.add(parcel(x+a,z+c));if(y>5&&GB[col(x,z)]===2){bergDirty.add((x>>4)+','+(z>>4));for(const a of[-2,2])for(const c of[-2,2])if(inW(x+a,z+c))dirty.add(parcel(x+a,z+c))}if(KLICHT[W[I]])GLIM.delete(I);if(KLICHT[b])GLIM.add(I);if(y>1&&GB[col(x,z)]===5)seDirty.add((x>>4)+','+(z>>4));if(y>5&&GB[col(x,z)]===4)kiDirty.add((x>>4)+','+(z>>4));if(y>5&&GB[col(x,z)]===3)wuDirty.add((x>>4)+','+(z>>4));if(hallIn(x,y,z)){bergDirty.add((x>>4)+','+(z>>4))}if(y<=WATER&&y>=0&&(W[I]===B.water||b===B.water))wetChanged(x,z);if(y>5&&y<11&&rimD(x,z)<16)wetDirty.add((x>>4)+','+(z>>4));if(isOrb(W[I]))ORBS.delete(I);if(isOrb(b))ORBS.add(I);W[I]=b;if(y<SPLIT)magicOld.add(parcel(x,z));for(const[a,c]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])if(inW(x+a,z+c))dirty.add(parcel(x+a,z+c))}
function remesh(){
  if(CHG){relight(p=>chunks.has(p)&&dirty.add(p));cropKey_='x'}halos();
  for(const p of dirty){farOld.add(p);const c=chunks.get(p);if(!c)continue;lightParcel(p);c.open=shaftIn(p);if(magicOld.delete(p))c.deep=false;const mk=!c.deep&&(c.open||deepOn());if(mk)c.deep=true;meshParcel(p,mk).forEach((g,i)=>{if(!g)return;c[i].geometry.dispose();c[i].geometry=g})}dirty.clear()}
// Vogelscheuche: im Umkreis von 4 Feldern wächst Gesätes schneller
const scareNear=(x,y,z)=>{for(let a=-4;a<5;a++)for(let c=-4;c<5;c++)if(inW(x+a,z+c))for(let h=0;h<4;h++)if(at(x+a,y+h,z+c)===B.scare)return true;return false};
const dur=c=>CROPS[c].s*1000*(1-.1*sk('green')-perk('green')-(hasBig(B.well)?.1:0));
const stage=c=>{const r=c.e-now();return r<=0?2:r<dur(c.c)*.55?1:0};
function meshCrops(){
  let sig='';for(const k in S.crops)sig+=k+stage(S.crops[k])+S.crops[k].c;for(const s of S.sap)sig+='s'+s.x+s.z; if(sig===cropKey_)return; cropKey_=sig;
  const m=new Plain;for(const k in S.crops){const[x,y,z]=cellOf(+k),c=S.crops[k];[m.sky,...m.glow]=lightAt(x,y+1,z);cropModel(m,c.c,stage(c),x,y+1-.02,z)}
  m.sky=1;m.glow=DARK;for(const s of S.sap)saplingModel(m,s.x,s.y,s.z); cropMesh.geometry.dispose();cropMesh.geometry=m.geo();
}
const part=k=>(c,x,y,z,sx,sy=sx,sz=sx,rx=0,rz=0)=>{const m=new THREE.Mesh(GEO[k],new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,0,rz);m.castShadow=true;return m};
const ball=part('ball'),cyl=part('cyl'),taper=part('taper'),cone=part('cone');
const grp=(...o)=>{const g=new THREE.Group;if(o.length)g.add(...o);return g};
const limb=(x,y,z,...o)=>{const g=grp(...o);g.position.set(x,y,z);return g};
// Hauptfigur: rundlicher Hofgärtner mit Strohhut, grüner Schürze und Halstuch
const me=(()=>{const leg=x=>limb(x,.36,0,cyl('#5fa87a',0,-.12,0,.12,.26,.12),ball('#8a5e3a',0,-.27,.05,.15,.1,.2)),sk='#ffd0a3';
  const lL=leg(-.15),lR=leg(.15),aL=limb(-.33,.82,0,ball('#fff3df',-.03,-.12,0,.11,.2,.12),ball(sk,-.04,-.33,0,.1)),aR=limb(.33,.82,0,ball('#fff3df',.03,-.12,0,.11,.2,.12),ball(sk,.04,-.33,0,.1),cyl('#c98b52',.04,-.36,.18,.035,.62,.035,Math.PI/2),ball('#c9d0da',.04,-.28,.45,.05,.17,.12));
  const head=grp(ball(sk,0,1.27,0,.34,.32,.33),ball('#4a3226',-.12,1.3,.3,.045,.065,.03),ball('#4a3226',.12,1.3,.3,.045,.065,.03),ball('#fff',-.105,1.325,.325,.016),ball('#fff',.135,1.325,.325,.016),ball('#ffab92',-.21,1.2,.25,.065,.045,.04),ball('#ffab92',.21,1.2,.25,.065,.045,.04),ball('#f7b888',0,1.23,.34,.05),ball('#b5733f',0,1.3,-.08,.36,.31,.31),
    cyl('#f0c65a',0,1.47,0,.54,.05,.54),ball('#f7d47a',0,1.5,0,.33,.26,.33),cyl('#ee7a5f',0,1.53,0,.335,.07,.335));
  return Object.assign(grp(lL,lR,aL,aR,ball('#fff3df',0,.72,0,.32,.34,.28),ball('#5fa87a',0,.6,.02,.335,.3,.3),ball('#6fbb8b',0,.8,.2,.17,.15,.1),ball('#ee7a5f',0,.99,0,.23,.09,.21),head),{lL,lR,aL,aR,head})})();
scene.add(me); const pos={x:24.5,y:9,z:24.5,tx:24.5,tz:24.5}; let swing=0;
const jobs=[]; let job=null; const jobBox=new THREE.Mesh(new THREE.TorusGeometry(.62,.045,8,28),new THREE.MeshBasicMaterial({color:'#fff'}));jobBox.rotation.x=Math.PI/2;jobBox.visible=false;scene.add(jobBox);
const ring=j=>{const q=1+Math.sin(performance.now()*.008)*.05;jobBox.scale.set(q,q,1);jobBox.position.set(j.x+.5,j.y+(j.tree?.12:1.06),j.z+.5)};
// Splitter
const bits=[...Array(40)].map(()=>{const m=ball('#fff',0,0,0,.09);m.visible=false;m.castShadow=false;scene.add(m);return{m,r:m.scale.x,v:new THREE.Vector3,t:0}});let bi=0;
const BC={[B.tree]:'#a5744a',[B.leaves]:'#7cc257',[B.grass]:'#86c95a',[B.dirt]:'#b98a5c',[B.sand]:'#f3dfa8',[B.plank]:'#dba56c',[B.farm]:'#8a5d3b',[B.tuft]:'#e3b548',[B.straw]:'#f0cd6a'};FURN.forEach(b=>BC[b]='#c8955a');
Object.assign(BC,{[B.wool]:'#6d9fd8',[B.woolW]:'#f7f1e6',[B.woolR]:'#dd5b50',[B.woolY]:'#f5c945',[B.fold]:'#dba56c',[B.hive]:'#ffcb3d',[B.scare]:'#efc164',[B.diamond]:'#bdf0ff',[B.moss]:'#7a5fd0',[B.gwood]:'#6a55b0',...Object.fromEntries([...MAGF,...HANG].map((b,i)=>[b,['#35f0ff','#ff48d6','#8f5bff','#5dff9b'][i%4]])),[B.lithium]:'#e9eef4',[B.sty]:'#d08468',[B.snow]:'#f4f8fc',[B.hemp]:'#79b559',[B.sun]:'#ffcb3d',[B.gnome]:'#e0483c',[B.goldhen]:'#ffc93a',[B.well]:'#c5cad2',[B.glasshouse]:'#bfe8f5',[B.tower]:'#c98b52',[B.gold]:'#ffc93a',[B.goldcow]:'#ffc93a',[B.fountain]:'#c5cad2',[B.balloon]:'#e8584a',[B.castle]:'#c5cad2',[B.shroom]:'#e0604c',[B.flower]:'#ee5a4a',[B.flowerY]:'#ffcb3d',[B.flowerB]:'#4f86e8',[B.roseR]:'#df4a45',[B.roseP]:'#f79cbc',[B.roseW]:'#f8f3ea',[B.roseY]:'#ffcb3d',[B.roseK]:'#5b4676',[B.cactus]:'#5aa865',[B.crystal]:'#b3a7f8'});
Object.assign(BC,{[B.blueb]:'#5668b8',[B.strauss]:'#e84a36',[B.raspb]:'#e0486f',[B.bushB]:'#4f8f44',[B.bushR]:'#5f9e48',[B.cep]:'#8a5530',[B.chant]:'#ffbe48',[B.logX]:'#77543a',[B.logZ]:'#77543a',[B.stump]:'#77543a',[B.ice]:'#c9ebfa',[B.icec]:'#8fdcff',[B.icep]:'#ff9ccf',[B.icev]:'#bf9bff',[B.iceg]:'#7deebf',[B.icey]:'#ffd97a',[B.klar]:'#c9ebfa',[B.rsand]:'#c4704a',[B.sstein]:'#e2c48c',[B.glyph]:'#ffd58a',[B.bamb]:'#8fbb55',[B.bambw]:'#c9c06a',[B.rotw]:'#a8432f',[B.dach]:'#5f7074',[B.iris]:'#7a5fd4',[B.serose]:'#f7a9c4',[B.leuchtp]:'#7ff0cf',[B.zkO]:'#ee8328',[B.zkW]:'#efe7d3',[B.zkG]:'#4f7a45',[B.kranz]:'#d9502c',[B.amethyst]:'#8c5bd0',[B.rosenq]:'#f0aec3',[B.citrin]:'#edb443',[B.orchP]:'#e06fd0',[B.orchW]:'#ffffff',[B.orchB]:'#5f95f8',[B.hibis]:'#f0525a',[B.strel]:'#ffa52e',[B.helik]:'#e83a3a',[B.blatt]:'#4f9f4a',[B.farn]:'#5faa4a',[B.schnapp]:'#e0394a',[B.kanne]:'#a8bf4a',[B.mstein]:'#8b9282',[B.goldaffe]:'#ffc93a'});
function burst(x,y,z,b,n=6){for(let i=0;i<n;i++){const p=bits[bi++%40];p.m.material.color.set(BC[b]||'#9b9ea6');p.m.scale.setScalar(p.r*(BLOOM(b)?.5:1));p.m.position.set(x+.2+Math.random()*.6,y+.2+Math.random()*.6,z+.2+Math.random()*.6);p.v.set((Math.random()-.5)*3,2+Math.random()*2,(Math.random()-.5)*3);p.t=.6;p.m.visible=true}}
// Blasen über Tieren und Maschinen
const sprM={};function bubble(k){if(!sprM[k]){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c),im=new Image;im.onload=()=>{const k=pen(g);g.scale(2,2);k.E('rgb(90 58 40/.35)',32,31,28,28);k.P('#fffaf0','M24 54l8 9 8-9z');k.E('#fffaf0',32,29,27,27);g.drawImage(im,11,8,42,42);t.needsUpdate=true};im.src=IC[k];sprM[k]=new THREE.SpriteMaterial({map:t,depthTest:false,fog:false})}return sprM[k]}
const spr=()=>{const s=new THREE.Sprite;s.scale.set(1,1,1);s.center.set(.5,0);s.visible=false;s.renderOrder=5;scene.add(s);return s};
// Schilder auf kaufbarem Land und helle Steine rund um das eigene
let signM=[];const nextLand=()=>{const n=S.land.length-1;return LAND[n]||[LAND.length+3+(n-LAND.length>>1),7000+(n-LAND.length+1)*1200]};
const near=p=>{const[a,c]=pxz(p);return S.land.some(o=>{const[x,z]=pxz(o);return Math.abs(x-a)+Math.abs(z-c)===1})};
const dry={},sellable=p=>dry[p]??=(()=>{const[a,c]=pxz(p);let n=0;for(let z=0;z<P;z+=3)for(let x=0;x<P;x+=3)n+=ground(a*P+x,c*P+z).h>=WATER+1;return n>14})();
const border=new THREE.Mesh(new THREE.BufferGeometry,matP);border.receiveShadow=true;scene.add(border);
const topOf=(x,z)=>{let y=H-1;while(y>-DEEP&&(free(at(x,y,z))||wild(at(x,y,z))))y--;return y};
function borders(){const m=new Plain;for(const p of S.land){const[A,E]=pxz(p),X=A*P,Z=E*P;
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){if(S.land.includes(parcel(X+8+dx*16,Z+8+dz*16)))continue;
    for(let k=0;k<P;k++){const x=dx?X+(dx>0?15:0):X+k,z=dz?Z+(dz>0?15:0):Z+k,y=Math.max(topOf(x,z)+1,WATER+.8),a=x+.5+dx*.44,c=z+.5+dz*.44;
      m.add('lo',k%2?'#fff6e2':'#efe2c6',a,y+.04,c,dx?.15:.42,.15,dx?.42:.15);
      if(k%5===0){m.add('taper','#b57a44',a,y+.42,c,.11,.84,.11);m.add('lo','#ffcf4a',a,y+.9,c,.17)}}}}
  border.geometry.dispose();border.geometry=m.geo()}
function signs(){signM.forEach(s=>{scene.remove(s);s.material.map.dispose();s.material.dispose()});signM=[];borders();const L=nextLand();for(const p of PARCELS)if(!S.land.includes(p)&&near(p)&&sellable(p)){
  const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');const k=pen(g);k.R('#8a5e3a',0,0,256,84,30);k.R('#e8bf8c',6,6,244,72,25);g.fillStyle='#5a3a28';g.font='400 34px "Lilita One",sans-serif';g.textAlign='center';g.fillText(S.lvl<L[0]?'Ab Level '+L[0]:L[1]+' Münzen',128,54);
  const[a,b]=pxz(p),t=new THREE.CanvasTexture(c),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,fog:false}));s.scale.set(5.4,2,1);s.position.set(a*P+8,ground(a*P+8,b*P+8).h+6,b*P+8);s.visible=!fp;s.p=p;scene.add(s);signM.push(s)}}
function signAt(px,py){if(!signM.length||C.d>55)return null;const k=view.clientHeight/(2*C.d*Math.tan(cam.fov*Math.PI/360));for(const s of signM){const[x,y]=project([s.position.x,s.position.y,s.position.z]);if(V.z<1&&Math.abs(px-x)<2.7*k&&Math.abs(py-y)<1.1*k)return s.p}return null}

/* ---------- Tiere und Maschinen ---------- */
let animals=[],decor={};
beast={
 // Huhn: eine Federkugel auf dünnen Beinen
 hen:()=>{const h=grp(ball('#fffaf0',0,.44,0,.33,.31,.35),ball('#fffaf0',0,.74,.15,.2,.2,.19),ball('#f3e6d0',-.29,.45,-.02,.09,.18,.22),ball('#f3e6d0',.29,.45,-.02,.09,.18,.22),ball('#fffaf0',0,.62,-.3,.1,.2,.12,-.6),ball('#f3e6d0',.07,.58,-.32,.08,.17,.1,-.8),
   ball('#ee5a4a',0,.95,.18,.05,.08,.07),ball('#ee5a4a',0,.93,.09,.045,.07,.06),ball('#ee5a4a',0,.61,.33,.04,.07,.03),cone('#ff9f3f',0,.72,.39,.07,.15,.06,Math.PI/2),ball('#4a3226',-.1,.79,.3,.035,.045,.025),ball('#4a3226',.1,.79,.3,.035,.045,.025));
   h.L=[-.11,.11].map(x=>limb(x,.18,0,cyl('#ff9f3f',0,-.07,0,.025,.16,.025),ball('#ff9f3f',0,-.16,.04,.07,.025,.09)));h.add(...h.L);h.h=1.1;return h},
 // Kuh: runder Bauch, große Schnauze, kurze Beine
 cow:()=>{const h=grp(ball('#fff8ec',0,.85,0,.52,.5,.72),ball('#a5704a',.3,1.05,.2,.27,.27,.3),ball('#a5704a',-.28,.9,-.3,.28,.32,.32),ball('#a5704a',.1,1.22,-.3,.22,.16,.24),ball('#fff8ec',0,1.22,.72,.31,.3,.27),ball('#a5704a',-.16,1.32,.76,.17,.19,.2),ball('#ffc0b4',0,1.08,.92,.23,.16,.15),ball('#c98078',-.08,1.1,1.055,.03),ball('#c98078',.08,1.1,1.055,.03),
   ball('#4a3226',-.13,1.3,.95,.045,.06,.03),ball('#4a3226',.13,1.3,.95,.045,.06,.03),ball('#fff',-.115,1.325,.975,.016),ball('#fff',.145,1.325,.975,.016),ball('#a5704a',-.37,1.32,.66,.15,.07,.06,0,.35),ball('#fff8ec',.37,1.32,.66,.15,.07,.06,0,-.35),cone('#f1dcb4',-.15,1.55,.66,.05,.16,.05,0,.3),cone('#f1dcb4',.15,1.55,.66,.05,.16,.05,0,-.3),ball('#f6cf5a',0,.9,.86,.08,.09,.08),
   ball('#ffc0b4',0,.42,-.22,.2,.12,.2),cyl('#fff8ec',0,.95,-.74,.025,.45,.025,.35),ball('#a5704a',0,.73,-.83,.06,.09,.06));
   h.L=[[-.25,.36],[.25,.36],[-.25,-.38],[.25,-.38]].map(([x,z])=>limb(x,.45,z,cyl('#fff8ec',0,-.16,0,.1,.4,.1),ball('#6b4a38',0,-.38,.01,.12,.08,.13)));h.add(...h.L);h.h=1.75;return h},
 // Schaf: frisch geschoren schmal, das Vlies h.F ist ein eigenes Netz und wächst mit jeder Fütterung
 sheep:()=>{const w='#fffaf0',f='#f2d6bd',h=grp(ball('#f8e6d6',0,.64,-.06,.26,.25,.43),ball('#f8e6d6',0,.8,.36,.15,.2,.2,.5),ball(f,0,.94,.6,.18,.2,.21),ball(f,0,.87,.75,.13,.115,.12),ball('#d98f86',0,.9,.862,.045,.03,.02),
   ball(f,-.25,.97,.54,.13,.05,.075,0,.35),ball(f,.25,.97,.54,.13,.05,.075,0,-.35),ball('#fff',-.12,1,.725,.05,.058,.04),ball('#fff',.12,1,.725,.05,.058,.04),ball('#3a2c26',-.125,.995,.755,.03,.038,.02),ball('#3a2c26',.125,.995,.755,.03,.038,.02),
   ball(w,0,1.13,.52,.15,.1,.14),ball(w,-.1,1.1,.55,.09,.08,.09),ball(w,.1,1.1,.55,.09,.08,.09),ball(w,0,1.09,.64,.09,.07,.07),ball(w,0,.66,-.5,.08,.09,.08));
   h.F=grp(ball(w,0,0,0,.33,.31,.43));for(let i=0;i<34;i++){const y=1-(i+.5)/17,r=Math.sqrt(1-y*y),a=i*2.4;const o=ball(i%3?w:'#f3ead9',Math.cos(a)*r*.33,y*.31,Math.sin(a)*r*.43,.115,.11,.115);o.geometry=GEO.lo;h.F.add(o)}
   h.L=[[-.15,.24],[.15,.24],[-.15,-.32],[.15,-.32]].map(([x,z])=>limb(x,.46,z,cyl(f,0,-.18,0,.055,.36,.055),ball('#5a4640',0,-.4,.015,.07,.06,.085)));h.add(...h.L);h.h=1.4;return h},
 // Schwein: der Bauch h.F wächst mit jeder Fütterung
 pig:()=>{const p='#f7b5b0',s='#f7b5b1',f='#f9c0ba',d='#ee9a98',h=grp(ball(p,0,.7,.36,.22,.23,.22),ball(f,0,.8,.58,.25,.24,.23),ball('#ee8f8e',0,.75,.8,.125,.1,.07),ball('#b85f62',-.045,.755,.862,.022,.034,.014),ball('#b85f62',.045,.755,.862,.022,.034,.014),ball(s,.13,.92,.58,.13,.11,.13),
   ball('#fff',-.12,.87,.755,.044,.05,.034),ball('#fff',.12,.87,.755,.044,.05,.034),ball('#3a2c26',-.122,.866,.782,.026,.034,.018),ball('#3a2c26',.122,.866,.782,.026,.034,.018),cone(d,-.17,1.04,.6,.1,.19,.05,.5,.35),cone(d,.17,1.04,.6,.1,.19,.05,.5,-.35),ball(f,-.17,.72,.68,.08,.07,.07),ball(f,.17,.72,.68,.08,.07,.07));
   h.F=grp(ball(p,0,0,0,.34,.32,.48),ball(s,.2,.14,.08,.16,.17,.18),ball(s,-.19,.06,-.2,.17,.2,.2),ball(s,.06,.2,-.24,.19,.14,.18));for(let i=0;i<7;i++){const a=i*.95;const o=ball(d,Math.cos(a)*.055,.1+Math.sin(a)*.055,-.47-i*.022,.03);o.geometry=GEO.lo;h.F.add(o)}
   h.L=[[-.17,.24],[.17,.24],[-.17,-.28],[.17,-.28]].map(([x,z])=>limb(x,.4,z,cyl(p,0,-.14,0,.075,.32,.075),ball('#8a5a55',0,-.34,.012,.082,.06,.09)));h.add(...h.L);h.h=1.3;return h}};
function standY(x,z,y){x=Math.floor(x);z=Math.floor(z);for(let h=y+1;h>=y-2;h--)if(free(at(x,h,z))&&at(x,h,z)!==B.water&&!free(at(x,h-1,z))&&at(x,h-1,z)!==B.fence&&at(x,h-1,z)!==B.gate&&!TALL.has(at(x,h-1,z)))return h;return null}
function syncDecor(){
  for(const k in decor)if(!S.st[k]){decor[k].forEach(o=>scene.remove(o));delete decor[k]}
  for(const k in S.st){const s=S.st[k],[x,y,z]=cellOf(+k);
    if(MAKE[s.type]&&!decor[k]){const o=[spr()];o[0].position.set(x+.5,y+(s.type==='mill'?2.5:+k in S.big?5.4:1.45),z+.5);if(s.type==='mill'){const g=grp();for(let i=0;i<4;i++){const q=grp(cyl('#8a5e3a',0,.9,0,.045,1.8,.045),ball('#fffaf0',.17,1.15,0,.2,.68,.03),...[.7,1.05,1.4].map(h=>cyl('#c98b52',.17,h,.03,.02,.34,.02,0,Math.PI/2)));q.rotation.z=i*Math.PI/2;g.add(q)}g.add(ball('#8a5e3a',0,0,.05,.16),ball('#ffcf4a',0,0,.18,.07));scene.add(g);o.push(g)}
      if(s.type==='dairy'&&+k in S.big){   // Schwungrad vorn am Tank
        const t=S.big[k],[c,q]=TURN[t],u=.05,v=.08,g=grp(new THREE.Mesh(new THREE.TorusGeometry(.4,.06,8,24),new THREE.MeshLambertMaterial({color:'#e0604c'})),ball('#ffcf4a',0,0,.03,.1));for(let i=0;i<4;i++){const w=cyl('#c3cad4',0,0,0,.035,.8,.035);w.rotation.z=i*Math.PI/4;g.add(w)}
        g.position.set(x+.5+u*c-v*q,y+1.78,z+.5+u*q+v*c);g.rotation.y=-t*Math.PI/2;scene.add(g);o.push(g)}
      decor[k]=o}
  }}
const NAME_=b=>ITEMS[Object.keys(ITEMS).find(k=>ITEMS[k].b===b)].n;
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return s>=60?(s/60|0)+':'+String(s%60).padStart(2,'0'):s+' s'};
function collect(k){const s=S.st[k],d=s.q.filter(q=>q.e<=now());if(!d.length)return 0;s.q=s.q.filter(q=>q.e>now());const[x,y,z]=cellOf(+k);d.forEach((q,i)=>{const r=MAKE[s.type].find(r=>r.o===q.o);give(q.o,r.q+(Math.random()<perk('pantry')?1:0),[x+.5,y+1.5+i*.4,z+.5]);stat('make:'+q.o,r.q);addXP(r.xp)});snd('pop');return d.length}

/* ---------- Aufträge ---------- */
const orderMax=()=>(S.lvl<3?2:S.lvl<6?3:4)+(S.master.order?2:0);
function newOrder(){
  const g=Object.keys(CROPS).filter(k=>CROPS[k].l<=S.lvl);if(S.lvl<4)g.push('log');if(S.tools.pick)g.push('cobble');
  for(const t in MAKE)if(S.stats['place:'+t])MAKE[t].forEach(r=>r.l<=S.lvl&&ITEMS[r.o].p>=5&&!(r.i.meat&&!have('meat')&&!(S.herd||[]).some(a=>a.k==='pig'))&&!(r.i.honey&&!have('honey')&&!beeN())&&!['blueb','cep'].some(k=>r.i[k]&&!have(k))&&g.push(r.o,r.o));for(const t in KIND)if((S.herd||[]).some(r=>r.k===t&&!r.l))g.push(KIND[t].out);if(have('honey'))g.push('honey');
  const it={};let v=0;for(let i=1+(Math.random()*(S.lvl>4?3:S.lvl>1?2:1)|0);i--;){const k=g[Math.random()*g.length|0];if(it[k])continue;const n=Math.max(1,Math.min(12,Math.round((5+S.lvl*5)*(.6+Math.random()*.7)/ITEMS[k].p)));it[k]=Math.min(n,k==='log'||k==='cobble'?8:n);v+=it[k]*ITEMS[k].p}
  return{who:FOLK[Math.random()*FOLK.length|0],it,c:Math.round(v*1.6+5),xp:Math.round(v*.5+4)}}
const bonus=c=>Math.round(c*(1+.08*sk('trade'))), payout=c=>Math.round(c*(1+.08*sk('trade')+perk('living')+(hasBig(B.fountain)?.1:0)));

/* ---------- Häuser und Zimmer ---------- */
// S.homes = [{s:Zelle im Raum, as:Zimmertyp}]; ROOMS sind die gerade gültigen Räume
let ROOMS=[];
const use=(k,a,b)=>ROOMTYPE[k].d.replace('#',(b?Math.round(PERK[a]*100)+' bis '+Math.round(PERK[b]*100):Math.round(PERK[a]*100))+' %');
const perk=k=>PERK[Math.max(0,...ROOMS.filter(r=>r.as===k).map(r=>r.star))];
const fits=(c,k)=>Object.entries(ROOMTYPE[k].need).every(([f,n])=>(c[f]||0)>=n);
const cosy=r=>Object.entries(COMFY).reduce((s,[k,p])=>s+p*Math.min(3,r.cnt[k]||0),0)+Math.min(5,r.size>>3);
function checkHomes(){
  if(!homesOld)return;homesOld=false;const old=new Map(ROOMS.map(r=>[r.h,r]));ROOMS=[];
  S.homes=S.homes.filter(h=>{
    let r=flood(h.s);if(!r&&old.has(h))for(const c of old.get(h).cells)if(roomy(W[c])&&(r=flood(c)))break;
    if(!r)return true; if(ROOMS.some(o=>o.key===r.key))return false;
    h.s=r.key;r.h=h;r.ok=Object.keys(ROOMTYPE).filter(k=>fits(r.cnt,k));if(!r.ok.includes(h.as))h.as=r.ok[0]||null;
    r.as=h.as;r.comfort=cosy(r);r.star=r.as?1+(r.comfort>=STAR[1])+(r.comfort>=STAR[2]):0;ROOMS.push(r);return true});
  if(S.homes.length>40)S.homes=S.homes.filter(h=>ROOMS.some(r=>r.h===h));
  for(const r of ROOMS)if(r.as&&(S.best[r.as]||0)<r.star){const first=!S.best[r.as];S.best[r.as]=r.star;if(first)stat('room:'+r.as);snd('level');tip(`${ROOMTYPE[r.as].n} Stufe ${r.star}: ${use(r.as,r.star)}`);addXP(20*r.star)}
  decoBar();
}
function addRooms(x,y,z){checkHomes();let hit=null;for(const[a,b,c]of DIR6){const X=x+a,Y=y+b,Z=z+c;if(!inW(X,Z)||Y<-DEEP||Y>=H)continue;const r=flood(idx(X,Y,Z));if(r&&!ROOMS.some(o=>o.key===r.key)&&!S.homes.some(h=>h.s===r.key)){S.homes.push({s:r.key,as:null});homesOld=true;checkHomes();hit=r}}return hit}
let birdOnly=true;   // von oben nur bauen
let deco=null;   // Raum, der gerade eingerichtet wird (sein Eintrag aus S.homes)
function redrawAll(){for(const p of chunks.keys())dirty.add(p)}
// Dach und obere Wände eines Hauses ausblenden
function openRoof(r){const I=new Set,O=new Set;for(const i of r.cells){const c=spalte(i);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const x=c%N+a,z=(c/N|0)+b;if(x<0||z<0||x>=N||z>=2*N)continue;O.add(x+z*N);if(Math.abs(a)<2&&Math.abs(b)<2)I.add(x+z*N)}}CUT={y:r.lo,top:r.hi,in:I,out:O};redrawAll()}
function enter(r){visit=null;if(stuck())return closeSheet();if(fp)setView(false);const cs=[...r.cells].map(spalte),I=new Set,O=new Set;for(const c of cs)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const x=c%N+a,z=(c/N|0)+b;if(x<0||z<0||x>=N||z>=2*N)continue;O.add(x+z*N);if(Math.abs(a)<2&&Math.abs(b)<2)I.add(x+z*N)}
  CUT={y:r.lo,top:r.hi,in:I,out:O};deco=r.h;C.x=cs.reduce((s,c)=>s+c%N,0)/cs.length+.5-OFF;C.z=cs.reduce((s,c)=>s+(c/N|0),0)/cs.length+.5-OFF;C.y=r.lo;C.d=low()?14:15;C.pitch=1;if(low()){C.x-=Math.sin(C.yaw)*1.3;C.z-=Math.cos(C.yaw)*1.3}
  tool='build';const f=Object.keys(ITEMS).find(k=>FURN.has(ITEMS[k].b)&&have(k));if(f)sel.build=f;redrawAll();closeSheet();tools();decoBar()}
function leave(){CUT=deco=null;C.y=9;C.d=Math.max(C.d,low()?20:24);C.pitch=.82;tool='hand';redrawAll();tools();decoBar()}
function tapDoor(i){checkHomes();const l=ROOMS.filter(r=>r.doors.has(i));if(l.length)return fp?homeSheet(l[0]):useDoor(i,l);tip('Noch kein geschlossener Raum. Prüfe Wände, Ecken und Dach. Innen brauchst du mindestens 2×2 Felder, 2 hoch.')}

/* ---------- Aktionen ---------- */
const toolT={tree:[2.2,1.3,.8,.25],rock:[9,1,.6,.22]};
const ROCK=[B.mstein,B.rock,...ids(B.amethyst,B.citrin),B.rsand,B.sstein,B.glyph,...ids(B.icec,B.icey),B.stone,B.coal,B.iron,B.lithium,B.crystal,B.diamond], NATURAL=new Set([B.rsand,B.moss,B.snow,B.ice,B.cactus,B.grass,B.dirt,B.stone,B.sand,B.coal,B.iron,B.lithium,B.farm]);
const treeAt=(x,y,z)=>S.trees.map(t=>[t,Math.hypot(t.x-x,t.z-z)]).filter(([t,d])=>d<(t.h>9?6:3)&&treeCells(t).some(c=>c[0]===x&&c[1]===y&&c[2]===z)).sort((a,b)=>a[1]-b[1])[0]?.[0];
const key3=(x,y,z)=>x+','+y+','+z;
function queue(h,sure){
  if(h.b===B.tree||h.b===B.leaves){const t=treeAt(h.x,h.y,h.z);if(!t){if(h.b===B.leaves){set(h.x,h.y,h.z,0)}return}h={...h,x:t.x,y:t.y,z:t.z,tree:t,b:B.tree}
    const v=hiveOn(t);if(v!=null){const[x,y,z]=cellOf(v);if(tool!=='mine')return hiveTap({x,y,z});h={x,y,z,b:B.hive,f:[0,1,0]}}}   // hängt hier ein Bienenstock, geht es zuerst um ihn
  if(h.b===B.hive&&!hiveTool())return;
  if(h.b>=B.gstem&&h.b<=B.gtPalm){const y=gBase(h.x,h.y,h.z);h={...h,y,b:at(h.x,y,h.z)}}   // Glitzerbaum: immer den ganzen Baum
  // Steht oben eine Blume, wird zuerst nur sie gepflückt, der Boden bleibt
  if(!h.tree&&h.f?.[1]===1&&BLOOM(at(h.x,h.y+1,h.z)))h={...h,y:h.y+1,b:at(h.x,h.y+1,h.z)};
  if((h.b===B.bushB||h.b===B.bushR)&&tool!=='mine')return;   // leerer Beerenstrauch: die Beeren reifen erst nach
  if((h.tree||h.b===B.fence||h.b===B.gate)&&tiedAt(h.x,h.y,h.z)){snd('no');return tip('Hier ist ein Tier angebunden. Binde es zuerst los.')}
  // Auf dem Acker wird erst die Pflanze geerntet: reif gibt es zwei, unreif das Saatgut zurück. Das Feld bleibt.
  if(h.b===B.farm&&S.crops[idx(h.x,h.y,h.z)]){if(!harvest(h.x,h.y,h.z)){dropCrop(idx(h.x,h.y,h.z));snd('dig');goto(h.x,h.z)}return}
  if(h.b===B.chest)return openChest(h);
  if(!fp&&!h.tree&&under(h.x,h.y,h.z,3)){snd('no');return tip('So tief kommst du von oben nicht. Tippe auf das Auge und steig selbst hinunter.')}
  if(jobs.length>14)return; const k=key3(h.x,h.y,h.z); if(job?.k===k||jobs.some(j=>j.k===k))return;
  const L=S.tools; if(!h.tree){
    if(h.b===B.bed)return tip('Tiefer geht es nicht.');
    if(h.b===B.klar){snd('no');return tip('Uraltes Eis. Das ist viel zu hart.')}
    if(h.b===B.knoch){snd('no');return tip(bio(h.x,h.z)===9?'Uraltes Holz. Es ist hart wie Stein.':bio(h.x,h.z)===8?(kueD(h.x,h.z)<6?'Der Riesenkürbis ist festgewachsen.':mueD(h.x,h.z)<2?'Das alte Mühlwerk sitzt fest.':'Uraltes Holz. Es ist hart wie Stein.'):bio(h.x,h.z)===7?'Harter Quarz. Den bekommst du nicht los.':bio(h.x,h.z)===6?'Der uralte Pilz ist zäh wie Leder.':inSw(h.x,h.z)?(wmD(h.x,h.z)<9?'Die alte Mühle steht seit hundert Jahren. Sie gibt nicht nach.':linD(h.x,h.z)<3?'Uraltes Holz. Es ist hart wie Stein.':'Der Heuballen ist zu schwer.'):bio(h.x,h.z)===5?(h.x>50&&h.z<98?'Uraltes Holz. Es ist hart wie Stein.':'Uralter Stein. Den bekommst du nicht los.'):bio(h.x,h.z)===4?'Uraltes Holz. Es ist hart wie Stein.':'Uralte Knochen. Die sind hart wie Stein.')}
    if((h.b===B.stone||h.b===B.coal||h.b===B.rock||h.b===B.mstein||h.b===B.rsand||h.b===B.sstein||KLICHT[h.b]&&h.b!==B.leuchtp)&&!L.pick){snd('no');return tip('Dafür brauchst du eine Spitzhacke (ab Level 2).')}
    if(h.b===B.crystal&&(L.pick||0)<2){snd('no');return tip('Kristalle brauchen die Steinspitzhacke (ab Level 4).')}
    if(h.b===B.diamond&&(L.pick||0)<2){snd('no');return tip('Diamanten brauchen die Steinspitzhacke (ab Level 4).')}
    if(h.b===B.lithium&&(L.pick||0)<2){snd('no');return tip('Lithium braucht die Steinspitzhacke (ab Level 4).')}
    if(h.b===B.iron&&(L.pick||0)<2){snd('no');return tip('Eisen braucht die Steinspitzhacke (ab Level 4).')}
    if(S.st[idx(h.x,h.y,h.z)]?.q?.length){snd('no');return tip('Hier wird noch gearbeitet. Erst fertig machen lassen.')}
  }
  if(h.b===B.bench&&!sure){if($('#shade').hidden)sheet('Werkbank abbauen?',`<div class="yn">${btn('ja','','Ja',0,'big')}${btn('nein','','Nein',0,'alt big')}</div>`,d=>{closeSheet();if(d==='ja')queue(h,true)},null);return}
  h.k=k;h.T=h.tree||h.b>=B.gtWillow&&h.b<=B.gtPalm?toolT.tree[L.axe||0]:ROCK.includes(h.b)?toolT.rock[L.pick||0]:NATURAL.has(h.b)?.45:.2;h.p=0;jobs.push(h);
}
/* ---------- Oben steht kurz, was gerade abgebaut wurde. Dasselbe hintereinander nur beim ersten Mal, Verschiedenes untereinander ---------- */
let loot=null,gotN='',gotAt=0;const gotBox=document.createElement('div');gotBox.id='got';gotBox.setAttribute('role','status');$('#tip').after(gotBox);
function mined(name,fn){
  if(loot)return fn();loot={};let r,l;try{r=fn()}finally{l=loot;loot=null}
  const k=Object.keys(l);if(!k.length)return r;
  const again=name===gotN&&now()-gotAt<60000;gotN=name;gotAt=now();if(again)return r;   // nach einer Minute Pause wieder zeigen
  const one=k.length===1&&ITEMS[k[0]].n===name,d=document.createElement('div');d.dataset.n=name;
  d.innerHTML=(one?'':`<b>${name}</b>`)+k.map(i=>`<span>${img(i)}${one?`<b>${name}</b>`:ITEMS[i].n} +${l[i]}</span>`).join('');
  for(const o of[...gotBox.children])if(o.dataset.n===name)o.remove();
  gotBox.append(d);while(gotBox.children.length>3)gotBox.firstChild.remove();setTimeout(()=>d.remove(),2400);return r}
const RAW={[B.grass]:'Gras',[B.farm]:'Acker',[B.coal]:'Kohle',[B.iron]:'Eisen',[B.lithium]:'Lithium',[B.stone]:'Stein',[B.tuft]:'Wilder Weizen',[B.hemp]:'Vogelhanf',[B.bamb]:'Bambus',[B.doorTop]:'Tür',[B.blueb]:'Blaubeeren',[B.raspb]:'Himbeeren',[B.bushB]:'Strauch',[B.bushR]:'Strauch',[B.cep]:'Steinpilz',[B.chant]:'Pfifferlinge',[B.rock]:'Felsbrocken',[B.logX]:'Alter Baumstamm',[B.logZ]:'Alter Baumstamm',[B.stump]:'Baumstumpf'};
const rawName=b=>RAW[b]||(b>=B.gstem&&b<=B.gtPalm?'Glitzerbaum':(ITEMS[isOrb(b)?orbItem(b):NAME[b]]||{}).n||'Abgebaut');
const treeName=t=>{const k=treeKind(t),b=old(t.x,t.z)?0:bio(t.x,t.z);return k?['','Tanne','Birke','Apfelbaum','Riesenpilz','Riesenbaum','Eisbaum','Dattelpalme','Kirschbaum','Trauerweide','Bergkiefer','Ahorn','Eiche','Birke','Linde','Birke','Apfelbaum','Kokospalme','Bananenstaude','Baumfarn','Urwaldbaum'][k]:b===4?'Kirschbaum':b===8?'Herbstbaum':'Laubbaum'};
function dropCrop(i){const c=S.crops[i];if(c)mined(ITEMS[c.c].n,()=>dropCrop1(i))}
function flowerPick(x,y,z){mined(rawName(at(x,y,z)),()=>flowerPick1(x,y,z))}
function finish(j){mined(j.tree?treeName(j.tree):rawName(at(j.x,j.y,j.z)),()=>finish1(j))}
function harvest(x,y,z,solo){const c=S.crops[idx(x,y,z)];return!!c&&mined(ITEMS[c.c].n,()=>harvest1(x,y,z,solo))}
function dropCrop1(i){const c=S.crops[i];if(c){const[x,y,z]=cellOf(+i);give(c.s&&stage(c)<2?'seed':c.c,stage(c)===2?2:1,[x+.5,y+1.4,z+.5]);delete S.crops[i]}}
function dropOrbs(x,y,z){for(const b in ORB){const d=ORB[b],X=x-d[0],Y=y-d[1],Z=z-d[2];if(at(X,Y,Z)===+b){set(X,Y,Z,0);give(orbItem(b),1,[X+.5,Y+.5,Z+.5])}}}
function flowerPick1(x,y,z){const b=at(x,y,z),i=idx(x,y,z);if(waldPick(x,y,z,b,i))return;set(x,y,z,0);const wild_=BASE[i]===b&&!S.pl[i];delete S.pl[i];
  if(b===B.sun&&wild_){const n=Math.random();if(n>.5)give('kern',n>.85?2:1,[x+.5,y+1.3,z+.5])}   // Kerne: aus jeder zweiten wilden Sonnenblume, einer oder zwei
  if(b===B.bamb){give('bambus',2+(Math.random()*2|0),[x+.5,y+.9,z+.5]);burst(x,y,z,b,8);snd('pop');if(!owned(x,z))S.regrow.push([x,y,z,0,now()+600000]);return}
  if(b===B.hemp){give('fibre',1+(Math.random()*3|0),[x+.5,y+.9,z+.5]);burst(x,y,z,b,5);stat('hanf');if(!owned(x,z))S.regrow.push([x,y,z,0,now()+600000]);return}
  if(b===B.tuft){const n=Math.random();give('seed',n<.55?1:n<.9?2:3,[x+.5,y+.9,z+.5]);burst(x,y,z,b,5);if(!owned(x,z))S.regrow.push([x,y,z,0,now()+600000]);return}   // wilder Weizen
  const f=Object.keys(ITEMS).find(k=>ITEMS[k].b===b);give(f,1,[x+.5,y+.5,z+.5]);if((b===B.sun||b===B.iris||b===B.serose||b===B.leuchtp||b>=B.orchP&&b<=B.kanne&&b!==B.orchB)&&BASE[i]===b&&!owned(x,z))S.regrow.push([x,y,z,0,now()+600000]);if(BASE[i]===b)stat('pick');else S.stats['get:'+f]--;   // selbst Gepflanztes zählt nicht als Fund
  if(b===B.roseK&&ROSES.includes(i)&&!S.stats['fund:'+i]){S.stats['fund:'+i]=1;addXP(25);snd('level');tip('Eine Schwarze Rose! Ganz selten, pass gut auf sie auf.')}}
// Setzlinge je gefälltem Baum: 30 % keiner, 35 % einer, 20 % zwei, 11 % drei, 4 % vier
function saplingDrop(){const r=Math.random();return r<.3?0:r<.65?1:r<.85?2:r<.96?3:4}
function finish1(j){
  const{x,y,z}=j,P3=[x+.5,y+1.2,z+.5];
  if(j.tree){const t=j.tree;if(!S.trees.includes(t))return;S.trees.splice(S.trees.indexOf(t),1);
    const keep=new Set;S.trees.forEach(o=>Math.hypot(o.x-t.x,o.z-t.z)<9&&treeCells(o).forEach(c=>keep.add(key3(c[0],c[1],c[2]))));
    treeCells(t).forEach(([a,b,c])=>{const v=at(a,b,c);if((v===B.tree||v===B.leaves)&&!keep.has(key3(a,b,c))){set(a,b,c,0);dropOrbs(a,b,c);if(Math.random()<.3)burst(a,b,c,v,2)}});
    const ax=S.tools.axe||0;give('log',(t.h+Math.max(0,ax-1)+sk('wood'))*(S.master.axe?2:1),P3);if(!old(x,z)&&bio(x,z)===6)give('shroom',3,[x+.5,y+3.4,z+.5]);if(datReif(t)){give(frucht(t)[0],2,[x+.5,y+3,z+.5]);(S.dat||(S.dat={}))[DATK(t)]=now()+600000}if(!owned(x,z))S.regrow.push([x,y,z,t.h,now()+600000]);const sn=saplingDrop();if(sn)give('sapling',sn,[x+.5,y+2.4,z+.5]);addXP(3);stat('chop');snd('pop');return}
  const b=at(x,y,z);if(b!==j.b||!b)return;const i=idx(x,y,z);
  if(BLOOM(b)){flowerPick(x,y,z);snd('pop');return}
  if(b>=B.gtWillow&&b<=B.gtPalm)return magicFell(x,y,z);
  if(S.st[i]){delete S.st[i];syncDecor()}
  clearBig(i);
  if(b===B.farm)dropCrop(i);
  let it={[B.grass]:'dirt',[B.farm]:'dirt',[B.stone]:'cobble',[B.coal]:'coal',[B.iron]:'iron',[B.lithium]:'lithium',[B.rock]:'cobble',[B.logX]:'log',[B.logZ]:'log',[B.stump]:'log'}[b]||(isOrb(b)?orbItem(b):Object.keys(ITEMS).find(k=>ITEMS[k].b===b));
  if(b===B.doorTop){set(x,y-1,z,0);it='door'} if(b===B.door)set(x,y+1,z,0);
  set(x,y,z,0);dropOrbs(x,y,z);if(b===B.door||b===B.doorTop)dropOrbs(x,b===B.door?y+1:y-1,z);if(it){give(it,S.master.pick&&BASE[i]===b&&[B.coal,B.iron,B.lithium,B.crystal,...ids(B.amethyst,B.citrin),...ids(B.icec,B.icey)].includes(b)?2:1,P3);if(BASE[i]!==b)S.stats['get:'+it]--}if(b===B.diamond&&BASE[i]===b){addXP(30);snd('level');tip(`Ein Diamant! Heb ihn gut auf: Ab Level ${SHOVEL} wird aus dreien eine Diamantschaufel.`)}if(b===B.coal||b===B.iron||b===B.lithium||b===B.crystal||KART[b]!=null&&BASE[i]===b)addXP(b===B.crystal||KART[b]!=null||b===B.lithium?5:b===B.iron?3:1);
  if(b>=B.zkO&&b<=B.strauss&&BASE[i]===b&&!owned(x,z))S.regrow.push([x,y,z,0,now()+600000]);   // Zierkürbisse und Kränze kommen in der Wildnis wieder
  if([B.stone,B.coal,B.iron,B.lithium,B.rock].includes(b))stat('mine:cobble',it==='cobble'?1:0);
  const f=at(x,y+1,z);if(BLOOM(f))flowerPick(x,y+1,z);else if(FLORA.has(f))set(x,y+1,z,0);
  const s=S.sap.findIndex(s=>s.x===x&&s.z===z&&s.y===y+1);if(s>=0){S.sap.splice(s,1);give('sapling',1,P3)}
  {const u=at(x,y+1,z),v=at(x,y-1,z);if(u>=B.gtWillow&&u<=B.gtPalm)magicFell(x,y+1,z);if(HANG.has(v)){set(x,y-1,z,0);give(NAME[v],1,[x+.5,y-.5,z+.5])}}   // was darauf stand oder daran hing
  burst(x,y,z,b);snd('dig');
}
const occupied=(x,y,z)=>S.sap.some(s=>s.x===x&&s.y===y&&s.z===z)||(at(x,y-1,z)===B.farm&&S.crops[idx(x,y-1,z)]);
function place(x,y,z,quiet,face){
  const k=sel.build;let b=ITEMS[k]?.b;if(k==='banane')return false;
  if(isOrb(b)){const hue=ORBC[b];   // an der angetippten Fläche festmachen, sonst an der nächsten freien: Boden, Decke, Wand
    const ok=o=>{const d=ORB[o],s=at(x+d[0],y+d[1],z+d[2]);return !free(s)&&!isOrb(s)},l=Object.keys(ORB).map(Number).filter(o=>ORBC[o]===hue);
    const want=face&&l.find(o=>ORB[o].every((q,i)=>q===-face[i]||(!q&&!face[i])));b=want&&ok(want)?want:l.find(ok);
    if(!b){if(!quiet)tip('Eine Leuchtkugel braucht Boden, Wand, Decke oder einen Baum zum Festhalten.');return false}
    if(isOrb(at(x,y,z))){if(!quiet)tip('Hier leuchtet schon eine Kugel.');return false}}
  // Blöcke, Möbel, Werkbank, Herd und Licht gehen überall, nur Ställe, große Gebäude und Maschinen brauchen eigenes Land
  if(b===B.serose&&(at(x,y-1,z)!==B.water||at(x,y,z))){if(!quiet)tip('Seerosen schwimmen auf dem Wasser.');return false}
  if(!owned(x,z)&&(SIZE[b]||MAKE[k]&&b!==B.stove)){if(!quiet){tip(`${ITEMS[k].n}: Das geht nur auf deinem eigenen Land.`);snd('no')}return false}
  if(!have(k)){if(!quiet){{const r=CRAFT.find(r=>r.o===k);tip(`Keine ${ITEMS[k].n} mehr.${r?r.w?' Nachschub machst du an der Werkbank.':' Tippe auf „Herstellen“.':''}`)};snd('no')}return false}
  if(wild(at(x,y,z))){if(!quiet){tip('Hier steht ein Baum im Weg. Fälle ihn zuerst mit der Hand.');snd('no')}return false}
  if(fp&&y>ground(x,z).h&&checkBelow()){if(!quiet){tip('Du bist unter der Erde. Oben bauen geht erst, wenn du wieder oben bist.');snd('no')}return false}
  if(!fp&&!deco&&under(x,y,z,3)){if(!quiet){tip('So tief kommst du von oben nicht. Tippe auf das Auge und steig selbst hinunter.');snd('no')}return false}
  if(inBody(x,y,z)&&!PASS.has(b)){if(!quiet)tip('Da stehst du gerade selbst.');return false}
  if(!free(b)&&animals.some(a=>Math.floor(a.x)===x&&Math.floor(a.z)===z&&Math.abs(a.y-y)<1)){if(!quiet)tip('Da steht gerade ein Tier.');return false}
  if(cutAt(x,y,z)){if(!quiet)tip('Hier steht schon eine Wand, sie ist nur ausgeblendet.');return false}
  if(SIZE[b])return !quiet&&placeBig(x,y,z,k);
  if(at(x,y,z)===B.part){if(!quiet)tip('Hier steht schon ein Gebäude.');return false}
  if(!inW(x,z)||y>=H-2||!free(at(x,y,z))||occupied(x,y,z))return false;
  if(upper(x,y,z)){if(!quiet)tip('Hier steht schon ein hohes Gebäude.');return false}
  {const n=b===B.door?2:TALLH[b]||1;for(let k=1;k<n;k++)if(y+k>=H||!free(at(x,y+k,z))||upper(x,y+k,z)){if(!quiet)tip(n>2?`Darüber müssen ${n-1} Blöcke frei sein.`:'Darüber muss ein Block frei sein.');return false}}
  const base=at(x,y-1,z);if((FLORA.has(b)&&b!==B.serose||b===B.goldaffe||b===B.gnome||b===B.scare||b===B.goldhen||b===B.goldcow||b===B.diamond||b>=B.zkO&&b<=B.zkG||b===B.strauss||BOX[b]&&b!==B.pic||b===B.door)&&free(base)){if(!quiet)tip('Das braucht festen Boden.');return false}
  if(b===B.kranz&&!DIR6.some(([a,q,c])=>!q&&opaque(at(x+a,y,z+c)))){if(!quiet)tip('Ein Kranz braucht eine Wand daneben.');return false}
  if(b===B.pic&&!DIR6.some(([a,q,c])=>!q&&opaque(at(x+a,y,z+c)))){if(!quiet)tip('Ein Bild braucht eine Wand daneben.');return false}
  if(HANG.has(b)&&free(at(x,y+1,z))){if(!quiet)tip('Das hängt von der Decke. Tippe von unten gegen einen Block.');return false}
  if(FLORA.has(b)&&b!==B.serose&&base!==B.grass&&base!==B.dirt&&base!==B.moss){if(!quiet)tip(MAGF.has(b)?'Das wächst auf Gras, Erde oder Zaubermoos.':'Blumen wachsen auf Gras oder Erde.');return false}
  if(TALL.has(b))set(x,y+1,z,0);
  S.inv[k]--;set(x,y,z,b);if(b===B.door)set(x,y+1,z,B.doorTop);undo.push([x,y,z,b,k]);if(undo.length>60)undo.shift();
  const i=idx(x,y,z);if(MAKE[k])S.st[i]={type:k,q:[]};if(BLOOM(b)&&BASE[i]===b)S.pl[i]=1;
  if(S.st[i])syncDecor();stat('place:'+k);if(ORBC[b]){stat('place:lamp');stat('place:color')}stat('built');snd('place');goto(x,z);raus();hotbar();
  const r=!FLORA.has(b)&&addRooms(x,y,z);if(r&&!S.rooms.includes(r.key)){S.rooms.push(r.key);floaty('star','Haus!',[x+.5,y+1.5,z+.5]);if(S.rooms.length<=5)addXP(10);stat('house');tip('Ein richtiges Haus! Tippe auf die Tür, um es einzurichten.');snd('coin')}
  return true;
}
// Ställe: sucht rund um das angetippte Feld einen Platz, auf dem der ganze Grundriss frei ist. old = kleiner Stall, der dabei ersetzt wird
const bigTip=b=>`${b===B.dairy||b===B.castle?'Die':b===B.glasshouse?'Das':'Der'} ${NAME_(b)} braucht ${SIZE[b][0]} × ${SIZE[b][1]} ebene, freie Felder auf deinem Land und ${SIZE[b][2]} Blöcke Höhe.`;
function bigBlock(x,y,z,b,k,old){
  for(const[a,c]of floorOf(x,z,b,k)){if(!inW(a,c)||!owned(a,c)||y+SIZE[b][2]>=H)return bigTip(b);
    const g=at(a,y-1,c);if(free(g)||TALL.has(g)||occupied(a,y,c))return bigTip(b);
    if(animals.some(o=>o.x>a-.3&&o.x<a+1.3&&o.z>c-.3&&o.z<c+1.3&&Math.abs(o.y-y)<2))return'Da steht gerade ein Tier.';
    for(let h=0;h<SIZE[b][2];h++){const v=at(a,y+h,c);if(wild(v))return'Hier steht ein Baum im Weg. Fälle ihn zuerst mit der Hand.';
      if(v&&!FLORA.has(v)&&idx(a,y+h,c)!==old||upper(a,y+h,c)&&at(a,y+h-1,c)!==b)return bigTip(b);if(inBody(a,y+h,c))return'Da stehst du gerade selbst.'}}
  return null}
function findBig(x,y,z,b,old){
  const k0=-Math.round((fp?F.yaw:C.yaw)/(Math.PI/2))&3;let why;   // die Tür zeigt möglichst zu dir
  for(const t of[0,1,3,2]){const k=k0+t&3,l=floorOf(0,0,b,k).sort((p,q)=>Math.hypot(...p)-Math.hypot(...q));
    for(const[a,c]of l){const r=bigBlock(x-a,y,z-c,b,k,old);if(!r)return[x-a,z-c,k];why=why||r}}
  return why}
function buildBig(x,y,z,b,k){
  for(const[a,c]of floorOf(x,z,b,k))for(let h=0;h<SIZE[b][2];h++){if(BLOOM(at(a,y+h,c)))flowerPick(a,y+h,c);set(a,y+h,c,h||a!==x||c!==z?B.part:b)}
  S.big[idx(x,y,z)]=k;readParts();syncGlass();const[c,s]=TURN[k];
  if(!fp&&PARTS.has(idx(Math.floor(pos.x),y,Math.floor(pos.z)))){pos.path=null;pos.x=pos.tx=x+.5-1.2*s;pos.z=pos.tz=z+.5+1.2*c}else{goto(x,z);raus()}}
// Baut nur, wenn danach kein Tier sein Gehege verliert
function tryBig(x,y,z,b,k,old){
  findPens();const l=animals.filter(a=>a.r&&!a.r.l&&a.pen),P0=[pos.x,pos.z,pos.tx,pos.tz];if(old!=null)set(...cellOf(old),0);
  buildBig(x,y,z,b,k);findPens();if(l.every(a=>a.pen))return true;
  const i=idx(x,y,z);clearBig(i);set(x,y,z,0);if(old!=null)set(...cellOf(old),b);[pos.x,pos.z,pos.tx,pos.tz]=P0;findPens();snd('no');tip('Dann hätten deine Tiere keinen Platz mehr. Mach zuerst das Gehege größer.');return false}
function clearBig(i){if(!(i in S.big))return;for(const[c,a]of PARTS)if(a===i&&c!==i&&W[c]===B.part)set(...cellOf(c),0);delete S.big[i];readParts();syncGlass()}
function placeBig(x,y,z,k){
  const b=ITEMS[k].b,r=findBig(x,y,z,b);if(!Array.isArray(r)){tip(r);snd('no');return false}
  if(!tryBig(r[0],y,r[1],b,r[2]))return false;S.inv[k]--;if(MAKE[k]){S.st[idx(r[0],y,r[1])]={type:k,q:[]};syncDecor()}undo.push([r[0],y,r[1],b,k]);if(undo.length>60)undo.shift();stat('place:'+k);stat('built');snd('place');hotbar();if(STALL(b)&&!pensFor(kindOf(b),[[r[0],y,r[1]]]).length)tip(`Jetzt den ${NAME_(b)} einzäunen, so groß du magst. Vergiss das Gatter nicht.`);return true}
function growStall(x,y,z,b){
  const r=findBig(x,y,z,b,idx(x,y,z));if(!Array.isArray(r))return tip(r===bigTip(b)?`${b===B.dairy?'Deine':'Dein'} ${NAME_(b)} kann größer werden. Dafür braucht es ${SIZE[b][0]} × ${SIZE[b][1]} ebene, freie Felder und ${SIZE[b][2]} Blöcke Höhe.`:r);
  if(!tryBig(r[0],y,r[1],b,r[2],idx(x,y,z)))return;snd('place');{const o=idx(x,y,z),s=S.st[o];if(s){delete S.st[o];syncDecor();S.st[idx(r[0],y,r[1])]=s;syncDecor()}}tip(`${b===B.dairy?'Deine':'Dein'} ${NAME_(b)} ist jetzt richtig groß.`)}
// Abstand zum ganzen Stall und Weg zu seiner Tür
const bigCol=(x,z)=>Object.keys(S.big).find(i=>{const c=cellOf(+i);return c[0]===x&&c[2]===z});
function undoLast(){const u=undo.pop();if(!u)return tip('Nichts zum Rückgängigmachen.');const[x,y,z,b,k]=u;if(at(x,y,z)!==b)return undoLast();const i=idx(x,y,z);if(S.st[i]?.q?.length)return tip('Hier wird schon gearbeitet.');delete S.st[i];clearBig(i);syncDecor();if(b===B.door)set(x,y+1,z,0);set(x,y,z,0);dropOrbs(x,y,z);give(k,1,[x+.5,y+1,z+.5]);S.stats['get:'+k]--;S.stats.built--;S.stats['place:'+k]--;snd('dig')}
function harvest1(x,y,z,solo){const i=idx(x,y,z),c=S.crops[i];if(!c||stage(c)<2)return false;delete S.crops[i];give(c.c,2+(Math.random()<.12*sk('luck')?1:0)+(hasBig(B.glasshouse)&&Math.random()<.25?1:0),[x+.5,y+1.4,z+.5]);addXP(CROPS[c.c].xp);stat('harvest:'+c.c);stat('harvest');if(solo)return true;snd('pop');goto(x,z);if(S.master.hoe)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b)harvest(x+a,y,z+b,1);return true}
function field(h,quiet){
  let{x,y,z,b}=h;const i=idx(x,y,z),c=S.crops[i],k=sel.field;if(!owned(x,z))return quiet||tip('Säen und pflanzen geht nur auf deinem eigenen Land.');
  if(k==='sapling'){if(b!==B.grass&&b!==B.dirt&&b!==B.snow)return quiet||tip('Setzlinge brauchen Gras oder Erde.');if(!free(at(x,y+1,z))||occupied(x,y+1,z))return;if(!have('sapling'))return tip('Keine Setzlinge mehr.');if(S.trees.some(t=>Math.hypot(t.x-x,t.z-z)<2)||S.sap.some(t=>Math.hypot(t.x-x,t.z-z)<2))return quiet||tip('Zu nah am nächsten Baum.');S.inv.sapling--;set(x,y+1,z,0);S.sap.push({x,y:y+1,z,e:now()+60000});stat('plant');snd('place');goto(x,z);return hotbar()}
  if(!S.tools.hoe){if(!quiet){tip('Dafür brauchst du eine Hacke. Die machst du an der Werkbank.');snd('no')}return}
  if(c)return harvest(x,y,z);
  if(b===B.grass||b===B.dirt||b===B.snow){if(!free(at(x,y+1,z))||at(x,y+1,z)===B.water||occupied(x,y+1,z)||h.f[1]!==1)return;if(at(x,y+1,z)===B.tuft)flowerPick(x,y+1,z);set(x,y+1,z,0);set(x,y,z,B.farm);burst(x,y,z,B.dirt,3);snd('dig');goto(x,z)}
  else if(b!==B.farm)return quiet||tip('Hier wächst nichts. Wähle Gras oder Erde.');
  if(k==='hoe')return; if(!free(at(x,y+1,z)))return;
  if(k==='seed'&&!have(k))return quiet||tip('Keine Weizensamen mehr. Sie fallen aus wildem Weizen.');
  if(!have(k))return quiet||tip(`Kein Saatgut: ${ITEMS[k].n}. Im Laden gibt es Nachschub.`);
  S.inv[k]--;const q=scareNear(x,y,z)?.8:1;S.crops[i]=k==='seed'?{c:'wheat',e:now()+dur('wheat')*q,s:1}:{c:k,e:now()+dur(k)*q};stat('sow');snd('place');goto(x,z);hotbar();
}
// Von oben wird aus der Ferne gebaut: Die Figur bleibt stehen und ist ausgeblendet. Nur zu Tür, Werkbank und Ähnlichem läuft sie hin (geh)
function goto(x,z,geh){if(fp){F.swing=.01;return}if(!geh)return;const g=bigCol(x,z);if(g){const c=cellOf(+g);if(gap({x,y:c[1],z})<=MINE){pos.path=null;pos.tx=pos.x;pos.tz=pos.z;pos.lx=x+.5;pos.lz=z+.5;return}}if(!(!visit&&owned(x,z)&&owned(pos.x,pos.z)&&Math.hypot(x-pos.x,z-pos.z)<4)&&travel(x,z,1.6)!==2)return;pos.path=null;pos.tx=x+.5+(pos.x>x+.5?.9:-.9);pos.tz=z+.5+(pos.z>z+.5?.6:-.6);pos.lx=x+.5;pos.lz=z+.5}
function act(p){       // einzelnes Antippen
  benchGo=false;bedGo=null;stopHunt();if(!p)return; if(p.a)return tapAnimal(p.a);
  const h=p.h;
  const i=idx(h.x,h.y,h.z);
  if(!fp&&!deco&&tool==='build'&&(h.b===B.door||h.b===B.doorTop))return tapDoor(idx(h.x,h.b===B.door?h.y:h.y-1,h.z));
  if(!fp&&!deco&&tool==='mine'&&birdOnly&&!builtBy(h))return tip('Von oben kannst du nur Gebautes abbauen. Tippe auf das Auge für alles andere.');
  if(tool==='build'&&h.b===B.bench&&!deco)return useBench(h.x,h.z);
  if(tool==='build'){if(S.st[i]&&!h.over&&h.f[1]!==1)return station(i);if(sel.build==='hive')return hangHive(h);if(h.over)return; let[x,y,z]=[h.x+h.f[0],h.y+h.f[1],h.z+h.f[2]];if(FLORA.has(at(h.x,h.y+1,h.z))&&h.f[1]===1)y=h.y+1;if(buildUp(x,y,z,h.f))return;place(x,y,z,false,h.f);return}
  if(tool==='field')return field(h);
  if(tool==='weapon')return;
  if(tool==='mine'){return queue(h)}
  if(S.st[i])return station(i);
  if(h.b===B.chest)return openChest(h);
  if(h.b===B.hive)return hiveTap(h);
  if(h.b===B.tree||h.b===B.leaves){const t=!led().length&&treeAt(h.x,h.y,h.z);if(t&&(!fp||Math.hypot(t.x+.5-F.x,t.z+.5-F.z)<4.2)&&datPick(t))return;return led().length&&tapTree(h)||queue(h)}
  if(h.b>=B.gstem&&h.b<=B.gtPalm||HANG.has(h.b))return queue(h);
  if(h.b===B.bench)return useBench(h.x,h.z);
  if(h.b===B.bed2&&!deco)return useBed(h.x,h.y,h.z);
  if(STALL(h.b)&&led().length){const p=pensFor(kindOf(h.b),[[h.x,h.y,h.z]])[0];if(p)return toPen(p)}
  if(STALL(h.b)&&!(i in S.big))return stallSheet(h.x,h.y,h.z,h.b);
  if(STALL(h.b)){const k=kindOf(h.b),p=pensFor(k,[[h.x,h.y,h.z]])[0];return tip(p?`${NAME_(h.b)}: ${usedIn(p)} von ${p.room} Plätzen im Gehege sind belegt.`:`Zäun den ${NAME_(h.b)} rundherum ein, so groß du magst. Vergiss das Gatter nicht.`)}
  if(h.b===B.door||h.b===B.doorTop)return tapDoor(idx(h.x,h.b===B.door?h.y:h.y-1,h.z));
  if(h.b===B.tower)return climb(i);
  if(h.b===B.balloon)return balloonSheet();
  if(h.b===B.fountain)return tip('Dein Springbrunnen: 10 % mehr Münzen für jeden Auftrag.');
  if(h.b===B.castle)return tip('Deine Burg: 20 % mehr Erfahrung für alles.');
  if(h.b===B.well)return tip('Dein Brunnen: Alle Pflanzen wachsen 10 % schneller.');
  if(h.b===B.glasshouse)return tip('Dein Gewächshaus: Jede Ernte bringt mit 25 % Chance ein Stück extra.');
  if(leadTo(h))return;
  const c=S.crops[i];if(c){if(harvest(h.x,h.y,h.z))return;if(S.tools.can===2&&goldCan(h))return;if(S.tools.can===1&&!c.w){c.w=1;c.e-=dur(c.c)*.3;floaty('can','',[h.x+.5,h.y+1.4,h.z+.5]);snd('pop');goto(h.x,h.z);return}return tip(`${ITEMS[c.c].n}: reif in ${clock(c.e-now())}`)}
  const fl=at(h.x,h.y+1,h.z);if(fl===B.hemp&&tool==='hand')return queue(h);if(tool==='hand'&&BLOOM(fl)){flowerPick(h.x,h.y+1,h.z);snd('pop');goto(h.x,h.z);return}
  if(fp&&tool==='hand'&&h.b===B.snow&&free(at(h.x,h.y+1,h.z))&&!led().length)return takeSnow(h);
  if(ROCK.includes(h.b))tip('Wähle unten „Abbauen“, um das zu holen.');
  if(!fp){job=null;jobs.length=0;walkTo(h.x,h.z)}
}

/* ---------- Kamera und Finger ---------- */
const C={x:24.5,y:9,z:24.5,d:33,yaw:.62,pitch:.82},ray=new THREE.Raycaster,V=new THREE.Vector3;
function aim(){leash();C.d=Math.min(60,Math.max(8,C.d));C.pitch=Math.min(1.45,Math.max(.25,C.pitch));const c=Math.cos(C.pitch)*C.d;cam.position.set(C.x+Math.sin(C.yaw)*c,C.y+Math.sin(C.pitch)*C.d,C.z+Math.cos(C.yaw)*c);cam.lookAt(C.x,C.y,C.z);if(fp)fpAim();else cam.updateMatrixWorld();skyCam()}
function rayAt(px,py){ray.setFromCamera({x:px/view.clientWidth*2-1,y:1-py/view.clientHeight*2},cam);return ray.ray}
function pick(px,py){const r=rayAt(px,py);let h=raycast(r.origin,r.direction,i=>S.crops[i],ghost());
  if(!fp&&(tool==='hand'||tool==='mine')&&h?.b!==B.hive)for(const i of new Set([...HIVES,...Object.keys(S.hive).map(Number)]))if(W[i]===B.hive){   // Bienenstock vor Laub bevorzugen
    const[x,y,z]=cellOf(i);V.set(x+.5,y+.5,z+.5);const t=V.distanceTo(r.origin);if(r.distanceSqToPoint(V)<.25&&(!h||h.b===B.leaves||h.t>t-.6)){h={x,y,z,b:B.hive,f:[0,1,0],t};break}}
  if(tool==='hand'||tool==='mine')for(const i of ORBS){const o=orbAt(i);if(!o.t)continue;V.set(...o.c);const t=V.distanceTo(r.origin);if(r.distanceSqToPoint(V)<(fp?.07:.12)&&(!h||h.t>t-1.2)){const[x,y,z]=cellOf(i);h={x,y,z,b:W[i],f:[0,1,0],t}}}
  let a=null,ad=0,bd=h?h.t+1:1e9;for(const o of animals){V.set(o.x,o.y+.6*o.m.h,o.z);const d=V.distanceTo(r.origin);if(r.distanceSqToPoint(V)<Math.max(.45*o.m.h**2,fp||tool!=='hand'||o.r?.l===1?0:(20*2*d*Math.tan(cam.fov*Math.PI/360)/view.clientHeight)**2)&&d<bd+(fp?0:.6)&&(!a||r.distanceSqToPoint(V)<ad)){ad=r.distanceSqToPoint(V);a=o}}return a&&tool!=='build'?{a}:h&&{h}}
const pts=new Map;let g=null,hold;
function paint(px,py){
  if(g.plane!=null){const r=rayAt(px,py),t=(g.plane+.5-r.origin.y)/r.direction.y;if(t<0)return;const x=Math.floor(r.origin.x+r.direction.x*t),z=Math.floor(r.origin.z+r.direction.z*t),y=g.plane;
    if([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].some(([a,b,c])=>!free(at(x+a,y+b,z+c))))place(x,y,z,true);return}
  const p=pick(px,py);if(!p?.h)return;const k=idx(p.h.x,p.h.y,p.h.z);if(g.seen.has(k))return;g.seen.add(k);
  if(tool==='field')field(p.h,true);else harvest(p.h.x,p.h.y,p.h.z);
}
view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointerdown',e=>{
  if(!AC)try{AC=new(window.AudioContext||webkitAudioContext)}catch{} AC?.resume?.();
  if(fp){view.setPointerCapture(e.pointerId);return fpDown(e)}
  view.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:ex(e),y:ey(e)});clearTimeout(hold);
  if(pts.size>1){g={multi:1};return}
  const p=e.button===2?null:pick(ex(e),ey(e));g={x:ex(e),y:ey(e),p,rot:e.button===2,seen:new Set};
  if(p?.a?.r)hold=setTimeout(()=>{if(g&&!g.moved&&!g.multi&&holdAnimal(p.a))g.started=1},HOLD_);
  if(p?.h&&owned(p.h.x,p.h.z)){const c=S.crops[idx(p.h.x,p.h.y,p.h.z)];if(tool==='field'&&(S.tools.hoe||sel.field==='sapling')&&p.h.b===B.farm)g.paint=1;
    if(tool==='field'&&(p.h.b===B.grass||p.h.b===B.dirt))hold=setTimeout(()=>{if(!g||g.moved||g.multi)return;g.paint=g.started=1;paint(g.x,g.y);navigator.vibrate?.(15)},280);if(tool==='hand'&&c&&stage(c)===2)g.paint=1;
    if(tool==='build'&&sel.build!=='hive'&&!TALL.has(p.h.b))hold=setTimeout(()=>{if(!g||g.moved||g.multi)return;const h=p.h,y=h.y+h.f[1];if(place(h.x+h.f[0],y,h.z+h.f[2],false,h.f)){g.plane=y;g.paint=g.started=1;navigator.vibrate?.(15)}},280)}
});
view.addEventListener('pointermove',e=>{
  if(fp)return fpMove(e);
  const o=pts.get(e.pointerId);if(!o||!g)return;const dx=ex(e)-o.x,dy=ey(e)-o.y;
  if(pts.size===2){const[a,b]=[...pts.values()],q=o===a?b:a,d0=Math.hypot(o.x-q.x,o.y-q.y),a0=Math.atan2(o.y-q.y,o.x-q.x),d1=Math.hypot(ex(e)-q.x,ey(e)-q.y),a1=Math.atan2(ey(e)-q.y,ex(e)-q.x);let da=a1-a0;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;C.d*=d0/Math.max(20,d1);C.yaw+=da;C.pitch+=dy*.0032;o.x=ex(e);o.y=ey(e);return}
  if(g.multi)return;
  if(!g.moved&&Math.hypot(ex(e)-g.x,ey(e)-g.y)<9)return;
  if(!g.moved){g.moved=1;clearTimeout(hold);if(g.paint&&!g.started)paint(g.x,g.y)}
  if(g.paint){const n=Math.ceil(Math.hypot(dx,dy)/12);for(let i=1;i<=n;i++)paint(o.x+dx*i/n,o.y+dy*i/n)}
  else if(g.rot){C.yaw-=dx*.008;C.pitch+=dy*.006}
  else{const s=2*C.d*Math.tan(cam.fov*Math.PI/360)/view.clientHeight,f=dy*s/Math.max(.45,Math.sin(C.pitch));C.x-=dx*s*Math.cos(C.yaw)+f*Math.sin(C.yaw);C.z-=-dx*s*Math.sin(C.yaw)+f*Math.cos(C.yaw)}
  o.x=ex(e);o.y=ey(e);
});
const end=e=>{if(fpp.has(e.pointerId))return fpUp(e);if(!pts.delete(e.pointerId))return;clearTimeout(hold);if(e.type==='pointerup'&&g&&!g.moved&&!g.multi&&!g.rot&&!g.started){const s=signAt(g.x,g.y);s!=null?landSheet(s):act(g.p)}if(!pts.size)g=null};
view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);
view.addEventListener('wheel',e=>{e.preventDefault();if(!fp)C.d*=Math.exp(e.deltaY*.001)},{passive:false});
addEventListener('keydown',e=>{const k=e.key;if(k==='Escape')return closeSheet();if(fp||!$('#shade').hidden)return;if(k==='q')C.yaw-=.2;if(k==='e')C.yaw+=.2;const s=Math.sin(C.yaw),c=Math.cos(C.yaw),m={ArrowUp:[-s,-c],ArrowDown:[s,c],ArrowLeft:[-c,s],ArrowRight:[c,-s]}[k];if(m){C.x+=m[0];C.z+=m[1]}});
const project=p=>{V.set(...p).project(cam);return[(V.x+1)/2*view.clientWidth,(1-V.y)/2*view.clientHeight]};
function floaty(k,t,p){const[x,y]=project(p),s=document.createElement('span');s.style.cssText=`left:${x}px;top:${y}px`;s.innerHTML=`<img src="${IC[k]}" alt="">${t}`;$('#float').append(s);setTimeout(()=>s.remove(),1100)}

/* ---------- Schleife ---------- */
let last=0,slow=0,hit=0;
let meDa=false;   // ist die Figur gerade zu sehen (nur von oben)?
function tick(t){
  requestAnimationFrame(tick);const dt=Math.min(.05,(t-last)/1000);last=t;
  if(fp)fpTick(dt);
  // Arbeit
  if(!job&&jobs.length){job=jobs.shift();goto(job.x,job.z)}
  if(pos.path&&Math.hypot(pos.tx-pos.x,pos.tz-pos.z)<.2)step();benchTick();bedTick();visitTick(dt);bookTick(dt);petTick(dt,t);
  const dx=pos.tx-pos.x,dz=pos.tz-pos.z,d=Math.hypot(dx,dz),walk=d>.08;
  if(walk){const s=Math.min(d,dt*(S.master.boots?11.5:8));pos.x+=dx/d*s;pos.z+=dz/d*s;if(pos.follow&&!g){C.x+=dx/d*s;C.z+=dz/d*s}const y=standY(pos.x,pos.z,Math.round(pos.y));if(y!=null)pos.gy=y;me.rotation.y=Math.atan2(dx,dz)}
  else if(pos.lx!=null)me.rotation.y=Math.atan2(pos.lx-pos.x,pos.lz-pos.z);
  {const y=standY(pos.x,pos.z,Math.round(pos.y));if(y!=null)pos.gy=y;else if(at(Math.floor(pos.x),WATER,Math.floor(pos.z))===B.water&&free(at(Math.floor(pos.x),WATER+1,Math.floor(pos.z)))&&pos.y<11)pos.gy=7.25} pos.y+=((pos.gy??9)-pos.y)*Math.min(1,dt*14);
  const w=walk?Math.sin(t*.016)*.8:0;me.visible=meDa=!deco&&!fp&&(walk||!!pos.path||led().length>0);me.lL.rotation.x=w;me.lR.rotation.x=-w;me.aL.rotation.x=-w;me.position.set(pos.x,pos.y+Math.abs(w)*.09,pos.z);me.rotation.z=w*.09;me.head.position.y=Math.sin(t*.003)*.012;napTick();
  if(!fp&&!deco&&!walk&&checkBelow()){setView(true);tip('Du bist unter der Erde. Hier siehst du alles vom Gang aus.')}
  const bar=$('#bar');
  for(const o of me.aR.children.slice(2))o.visible=tool!=='hand';   // Werkzeug nur zeigen, wenn eins gewählt ist
  if(job&&!walk){job.p+=dt;swing+=dt*11;me.aR.rotation.x=-1.1+Math.sin(swing)*.8;hit-=dt;if(hit<=0){hit=.3;burst(job.x,job.y,job.z,job.b,3);snd(job.tree?'chop':'dig')}
    jobBox.visible=true;ring(job);const[x,y]=project([job.x+.5,job.y+1.6,job.z+.5]);bar.hidden=false;bar.style.left=x+'px';bar.style.top=y+'px';bar.firstChild.style.width=Math.min(100,job.p/job.T*100)+'%';
    if(job.p>=job.T){const j=job;job=null;finish(j)}}
  else{me.aR.rotation.x=w;jobBox.visible=!!job;if(job)ring(job);if(!job)bar.hidden=true}
  if(S.hat==='miner'){const l=lampTick();if(fp)LAMP.value.set(F.x,F.y+1.7,F.z,.72*l);else LAMP.value.set(pos.x,pos.y+1.6,pos.z,.66*l);if(hatG?.shine)hatG.shine.material.opacity=.85*(1-sky.day)*l}else LAMP.value.w=0;
  RAIN.value.setHSL(t/14000%1,.95,.62);RAIN.value.multiplyScalar(1.1);if(rainAt.length){const c=halo.geometry.attributes.color;for(const i of rainAt)c.array.set([RAIN.value.r,RAIN.value.g,RAIN.value.b],i);c.needsUpdate=true}
  halo.material.opacity=.55+.35*(1-sky.day)+Math.sin(t*.0022)*.07;
  // Tiere
  animalsTick(dt,t);birdsTick(dt,t);beesTick(dt,t);
  for(const k in decor){const[s,g]=decor[k],q=S.st[k].q,r=q.find(q=>q.e<=now());s.visible=!!r;if(r)s.material=bubble(r.o);if(g&&S.st[k].type==='mill'){const[x,y,z]=cellOf(+k),h=millH(x,y,z);g.scale.setScalar(h<3?.58:h/5);g.position.set(x+.5,y+(h<3?1.42:3.55*h/5),z+(h<3?1.02:1.1));s.position.y=y+h+.5}if(g)g.rotation.z-=dt*(q.some(q=>q.e>now())?2.2:S.st[k].type==='mill'?.25:0)}
  for(const p of bits)if(p.t>0){p.t-=dt;p.v.y-=dt*9;p.m.position.addScaledVector(p.v,dt);if(p.t<=0)p.m.visible=false}
  if((slow+=dt)>.4){slow=0;for(let i=S.sap.length;i--;){const s=S.sap[i];if(s.e<=now()){S.sap.splice(i,1);const tr={x:s.x,y:s.y,z:s.z,h:3+(Math.random()*3|0)};S.trees.push(tr);growTree(tr);[-3,0,3].forEach(a=>[-3,0,3].forEach(b=>inW(s.x+a,s.z+b)&&dirty.add(parcel(s.x+a,s.z+b))))}}regrow();datTick();explore();herdTick();meshCrops();checkHomes();uiTick();lampHud()}
  stream();if(dirty.size)remesh();ghostTrees();skyTick(dt,t);waldTick(dt,t);tierTick(dt,t);bergTick(dt,t);hallTick(dt,t);wuestTick(dt,t);kirschTick(dt,t);seeTick(dt,t);pilzTick(dt,t);kristallTick(dt,t);herbstTick(dt,t);sonneTick(dt,t);dschungelTick(dt,t);pinguTick(dt);monsterTick(dt,t);moleTick(dt,t);fightTick(dt);weaponTick();spiderTick(dt,t);magicTick(dt,t);waterTick(dt,t);batTick(dt,t);giftTick(dt,t);shadeTick(dt,t);aim();spiegeln(dt);gl.render(scene,cam);
}
function fit(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;gl.setSize(w,h,false);cam.aspect=w/h;cam.near=fp?.05:1;cam.fov=fp?Math.min(86,Math.max(62,2*Math.atan(Math.tan(.52)/cam.aspect)*180/Math.PI)):38;cam.updateProjectionMatrix()}
// Flache Ufer und neue Seen kamen später dazu. Wo in einem älteren Spielstand schon gebaut wurde, bleibt alles, wie es war
function keepOld(raw){
  if(!(S.lakes>=2)&&raw?.v){const k=new Set(S.keep||[]);for(const p of S.land)k.add('P'+p);   // Strand: nicht auf gekauftem Land und nicht, wo etwas gebaut oder gegraben wurde
    for(let j=0;j<S.diff.length;j+=2){const[x,y,z]=cellOf(S.diff[j]);if(y>=3&&rimD(x,z)<27)for(let a=-2;a<3;a++)for(let c=-2;c<3;c++)if(inW(x+a,z+c))k.add('b'+col(x+a,z+c))}
    for(const q of S.sap||[])if(rimD(q.x,q.z)<27)k.add('b'+col(q.x,q.z));S.keep=[...k]}
  if(S.lakes===2){const k=new Set(S.keep||[]);for(const p of S.land)k.add('D'+p);   // Strand am offenen See: nicht dort, wo schon etwas gebaut wurde
    for(let j=0;j<S.diff.length;j+=2){const[x,y,z]=cellOf(S.diff[j]);if(y>=3&&rimD(x,z)<24&&S.diff[j+1]&&S.diff[j+1]!==B.water)k.add('d'+col(x,z))}S.keep=[...k]}
  const had=S.lakes;S.lakes=3;if(had||!raw?.v)return;const k=new Set(S.keep||[]),mine=(x,z)=>!old(x,z)&&owned(x,z);
  LAKES.forEach(([X,Z,a,c],i)=>{for(let z=Math.floor(Z-c*2);z<=Z+c*2;z++)for(let x=Math.floor(X-a*2);x<=X+a*2;x++)if(mine(x,z)&&lakeQ(LAKES[i],x,z)<1.6)k.add('L'+i)});
  for(let j=0;j<S.diff.length;j+=2){const[x,y,z]=cellOf(S.diff[j]);if(y<3)continue;LAKES.forEach((l,i)=>{if(!old(x,z)&&lakeQ(l,x,z)<1.9)k.add('L'+i)});if(old(x,z)){if(Math.hypot(x-28.5,z-27.5)<4)k.add('T0');if(Math.hypot(x-40,z-20)/1.5<3.8)k.add('T1')}
    if(Math.min(x+OFF,z+OFF,N-OFF-1-x,N-OFF-1-z)<10)for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)if(inW(x+a,z+c))k.add(col(x+a,z+c))}
  S.keep=[...k]}
function start(d){
  let raw=d?.save;if(!raw)try{raw=JSON.parse(localStorage.getItem(KEY))}catch{}
  S=Object.assign(fresh(),raw?.v?raw:{});if(PROBE&&!raw?.v)Object.assign(S,{lvl:30,coins:2000,intro:1,eyed:2,qmin:true,pos:[24.5,9,184.5,Math.PI]}),Object.assign(S.tools,{axe:2,pick:2}),Object.assign(S.inv,{banane:4});if(S.v===1){S.v=2;S.quest+=(S.quest>=8)+(S.quest>=13)}if(S.v===2){S.v=3;S.quest+=S.quest>=10?1:0}if(S.v===3)grow4();if(S.v===4){S.v=5;S.quest+=S.quest>18?4:S.quest>13?2:0}if(S.v===5){S.v=6;S.quest+=S.quest>19?3:0}if(S.v===6){S.v=7;S.quest+=S.quest>22?3:0}const v7=S.v===7;if(raw?.v>3&&raw.v<9)deeper();S.v=9;if(S.rew[60]===1)S.tools.helm=1;if(S.tools.helm&&S.lamp==null)S.lamp=LAMPT;   // den Grubenhelm gab es früher für 60 Sterne; v 2 bis 8: zwei neue Aufgaben eingeschoben
  S.homes=S.homes||S.rooms.map(k=>({s:k,as:null}));keepOld(raw);const wneu=keepWald(raw),bneu=keepBerg(raw),sneu=keepWueste(raw),kneu=keepKirsch(raw),qneu=keepSee(raw),mneu=keepPilz(raw),zneu=keepKristall(raw),hneu=keepHerbst(raw),oneu=keepSonne(raw);KEEP=new Set(S.keep||[]);generate();for(let i=0;i<S.diff.length;i+=2)W[S.diff[i]]=S.diff[i+1];if(v7)hiveMove(S.diff);S.diff=[];for(let i=N*N;i<W.length;i++)if(W[i]===B.hemp){const[x,y,z]=cellOf(i);if(free(at(x,y-1,z)))W[i]=0}if(S.wide){S.trees=(S.trees||startTrees()).concat(startTrees(true));delete S.wide}
  for(let i=0;i<W.length;i++)if(W[i]>=B.lamp&&isOrb(W[i]))ORBS.add(i);else if(KLICHT[W[i]])GLIM.add(i);else if(W[i]===B.stove&&!S.st[i])S.st[i]={type:'stove',q:[]};   // Herde aus älteren Spielständen können jetzt auch kochen
  if(!S.sunf){S.sunf=1;if(raw?.v)for(const[i,o]of SUNOLD)if(W[i]===B.sun){const[x,y,z]=cellOf(i);if(owned(x,z)||nearBuilt(x,y,z,2,3))W[i]=o}}   // Sonnenblumenfelder kamen später dazu: nicht auf gekauftes Land und nicht in Häuser
  if(S.rew[45]===1){S.rew[45]=2;S.inv.scare=(S.inv.scare||0)+1}   // früher gab es dafür Sonnenblumen
  if(!S.trees)S.trees=startTrees().filter(t=>!inSunF(t.x,t.z,1));S.trees=S.trees.filter(t=>(old(t.x,t.z)||!inLake(t.x,t.z,1.35))&&!(BEACH.has(col(t.x,t.z))&&(t.y!==GH[col(t.x,t.z)]+1||GS[col(t.x,t.z)]===1)));waldTrees(wneu);bergTrees(bneu);wuestTrees(sneu);kirschTrees(kneu);seeTrees(qneu);pilzTrees(mneu);kristallTrees(zneu);herbstTrees(hneu);sonneTrees(oneu);dschTrees();S.trees.forEach(growTree);hiveTrees();while(S.orders.length<orderMax())S.orders.push(newOrder());
  if(S.pos&&inW(S.pos[0],S.pos[2])&&!free(at(...S.pos.slice(0,3).map(Math.floor)))&&S.pos[1]<7)S.pos[1]=topOf(Math.floor(S.pos[0]),Math.floor(S.pos[2]))+1;   // stand in einer Höhle, die es dort nicht mehr gibt
  if(S.pos){[pos.x,pos.y,pos.z]=S.pos;pos.tx=pos.x;pos.tz=pos.z;pos.gy=pos.y;C.x=pos.x;C.z=pos.z}else pos.y=pos.gy=9;fit();new ResizeObserver(fit).observe(view);layout();if(low())C.d=21;readParts();syncGlass();offRoof();herdStart();syncDecor();signs();checkHomes();explore();stream(true);remesh();document.fonts?.load('400 34px "Lilita One"').then(signs,()=>{});bookStart();ui();
  setView(true);if(S.pos){F.yaw=S.pos[3];checkBelow()}
  if(!S.intro&&!S.quest&&!S.stats.chop)introSheet();else fpHint();   // nur ganz am Anfang
  requestAnimationFrame(t=>{last=t;tick(t);$('#load').remove()});
}
