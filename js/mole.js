// Maulwurf: kommt nur nachts. Unter der Erde rast er auf dich zu und wölbt den Boden, taucht irgendwo um dich herum auf, wirft Erde und wühlt weiter.
const MOLMAX=2, MOLZ=.54, moles=[], lumps=[], SOIL=new Set([B.grass,B.dirt,B.sand,B.snow,B.moss]);let moleNext=22,lumpI=0;
const molMat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#17110d'}), earthMat=new THREE.MeshLambertMaterial({color:'#905b30',emissive:'#1a1008'}), EARTHC=['#905b30','#7a4a26','#a87242'];
const molGeo=(()=>{const un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),c=new THREE.Color,o={};
  for(const m in MOLE_GEO){o[m]={};for(const g in MOLE_GEO[m]){const[p,i,r]=MOLE_GEO[m][g],G=new THREE.BufferGeometry,C=[];for(const[h,n]of r){c.set(h);for(let k=0;k<n;k++)C.push(c.r,c.g,c.b)}
    G.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(un(p,Int16Array),v=>v/16000),3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(new THREE.BufferAttribute(un(i,Uint16Array),1));
    const q=g==='ring'?G.toNonIndexed():G,s=g[3]==='L'?1:-1;if(g.startsWith('arm')){const a=[s*.5,{mound:.42,dig:.35,stand:1.02}[m],{mound:.35,dig:.6,stand:.2}[m]];q.translate(-a[0],-a[1],-a[2]);q.at0=a}q.computeVertexNormals();o[m][g]=q}}return o})();
function moleMesh(){const g=new THREE.Group,part=(m,k)=>{const o=new THREE.Mesh(molGeo[m][k],molMat);if(molGeo[m][k].at0)o.position.set(...molGeo[m][k].at0);o.castShadow=true;return o};
  for(const m of['mound','dig','stand']){const q=g[m]=new THREE.Group;q.add(part(m,'body'),q.L=part(m,'armL'),q.R=part(m,'armR'));q.visible=false;g.add(q)}
  g.ring=part('mound','ring');g.ring.visible=false;g.add(g.ring);g.scale.setScalar(MOLZ);return g}
// Aufgewölbte Erde: Klumpen steigen auf und sinken langsam zurück
const lumpGeo=new THREE.IcosahedronGeometry(1,1), clodGeo=new THREE.IcosahedronGeometry(.17,0);{const a=lumpGeo.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),q=.88+.24*hash(Math.round(x*50),Math.round(y*50),Math.round(z*50));a.setXYZ(i,x*q,y*q,z*q)}lumpGeo.computeVertexNormals()}
for(let i=0;i<72;i++){const m=new THREE.Mesh(lumpGeo,earthMat);m.visible=false;m.castShadow=true;scene.add(m);lumps.push({m,t:0,d:1,r:1,h:1,y:0})}
function lump(x,y,z,r,h,d){const l=lumps[lumpI++%72];l.t=l.d=d;l.r=r;l.h=h;l.y=y;l.m.position.set(x,y,z);l.m.rotation.y=Math.random()*6.28;l.m.visible=true}

const floorAt=(x,z)=>topOf(Math.floor(x),Math.floor(z))+1;
// Hier darf er wühlen: nicht auf eigenem Land, nicht unter Gebautem, nicht im Wasser oder Fels
function molePass(x,z){const X=Math.floor(x),Z=Math.floor(z);if(!inW(X,Z)||owned(x,z))return false;const y=topOf(X,Z);return SOIL.has(at(X,y,Z))&&at(X,y+1,Z)!==B.water}
function moleHole(x,z){const X=Math.floor(x),Z=Math.floor(z),y=topOf(X,Z);for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(!molePass(X+a,Z+c)||topOf(X+a,Z+c)!==y)return false;for(let h=1;h<4;h++){const b=at(X+a,y+h,Z+c);if(b&&!FLORA.has(b)&&(b!==B.leaves||h<3))return false}}return!moles.some(m=>Math.hypot(m.x-x,m.z-z)<2.5&&m.st!=='run')&&!animals.some(o=>Math.hypot(o.x-x,o.z-z)<1.2)}
// Neues Loch rund um dich: mal vorn, mal hinten, mal seitlich. Bist du auf deinem Land, wird es ein Platz an der Grenze.
function moleSpot(a){const[x,y,z]=youAt(),home=owned(x,z);let b=null,bd=1e9;for(let k=0;k<(home?90:40);k++){const w=Math.random()*6.28,d=home?3+Math.random()*16:3.4+Math.random()*(2.6+k*.08),X=x+Math.sin(w)*d,Z=z+Math.cos(w)*d;if(!moleHole(X,Z)||Math.abs(floorAt(X,Z)-y)>3)continue;if(a&&Math.hypot(X-a.x,Z-a.z)<2.6)continue;if(!home)return[X,Z];const D=d+Math.random()*4;if(D<bd){bd=D;b=[X,Z]}}return b}
function newMole(){const g=moleSpot();if(!g)return null;const[x,,z]=youAt();let s=null;for(let k=0;k<30&&!s;k++){const w=Math.random()*6.28,d=9+Math.random()*5,X=x+Math.sin(w)*d,Z=z+Math.cos(w)*d;if(molePass(X,Z))s=[X,Z]}if(!s)s=g;
  const a={m:moleMesh(),x:s[0],z:s[1],y:floorAt(...s),st:'run',t:0,go:g,w:Math.random()*9,yaw:0,drop:0,n:0,thr:0,i:Math.random()*9};scene.add(a.m);moles.push(a);return a}
function dropMole(a){const i=moles.indexOf(a);if(i<0)return;noHearts(a);moles.splice(i,1);scene.remove(a.m)}
function throwEarth(a){const[x,y,z]=youAt(),s=Math.sin(a.yaw),c=Math.cos(a.yaw),X=a.x+s*.4,Y=a.y+1.9*MOLZ,Z=a.z+c*.4,T=Math.max(.5,Math.hypot(x-X,z-Z)/8),m=new THREE.Mesh(clodGeo,earthMat);
  m.position.set(X,Y,Z);m.castShadow=true;scene.add(m);blobs.push({m,v:new THREE.Vector3((x-X)/T,(y+1-Y)/T+4.5*T,(z-Z)/T),t:0,f:0,earth:1});fume(X,Y,Z,4,{t:.4,z:.2,c:EARTHC});snd('dig')}
const earthPuff=(a,n)=>fume(a.x,a.y+.2,a.z,n,{r:.8,v:1.1,t:.7,z:.28,c:EARTHC});
function moleState(a,s){a.st=s;a.t=0;const m=a.m;m.mound.visible=s==='poke'||s==='peek';m.stand.visible=s==='stand';m.dig.visible=s==='dive';m.ring.visible=s!=='run';if(s==='poke'){earthPuff(a,9);snd('dig')}if(s==='dive')earthPuff(a,6)}
function moleTick(dt,t){
  const[x,y,z]=youAt(),night=isNight(),calm=!!nap||deco||!$('#shade').hidden||!S.intro,home=owned(x,z),safe=home||roofed(x,y+1,z);
  if(below)for(const a of moles.slice())dropMole(a);
  if(!night||below)moleNext=22;else if(!calm&&moles.length<MOLMAX&&(moleNext-=dt)<=0&&!mobRest())moleNext=newMole()?60+Math.random()*50:5;
  for(const a of moles.slice()){const m=a.m;a.t+=dt;
    if(Math.hypot(a.x-x,a.z-z)>30){dropMole(a);moleNext=Math.min(moleNext,8);continue}
    if(a.st!=='run'&&!molePass(a.x,a.z)){earthPuff(a,8);dropMole(a);continue}   // Land gekauft oder überbaut
    const face=q=>{let d=Math.atan2(x-a.x,z-a.z)-a.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));a.yaw+=d*Math.min(1,dt*q)};
    if(a.st==='run'){
      if(!night){dropMole(a);continue}
      const X=a.go[0]-a.x,Z=a.go[1]-a.z,D=Math.hypot(X,Z);
      if(D<.35||a.t>7){if(moleHole(a.x,a.z)&&a.t<=7){a.yaw=Math.atan2(x-a.x,z-a.z);moleState(a,'poke')}else{const g=moleSpot(a);if(g){a.go=g;a.t=0}else if(a.t>12){dropMole(a);continue}}continue}
      if(calm)continue;
      const w=Math.atan2(X,Z)+Math.sin(a.t*3.1+a.w)*.55*Math.min(1,D/3),s=Math.min(D,5.2*dt);let ok=false;for(const o of[0,.7,-.7,1.4,-1.4,2.2,-2.2]){const nx=a.x+Math.sin(w+o)*s,nz=a.z+Math.cos(w+o)*s;if(molePass(nx,nz)){a.x=nx;a.z=nz;ok=true;break}}
      if(!ok){const g=moleSpot(a);if(g)a.go=g;a.t+=.5}
      a.y=floorAt(a.x,a.z);if((a.drop-=s)<=0){a.drop=.24;const q=Math.random;lump(a.x+(q()-.5)*.24,a.y,a.z+(q()-.5)*.24,.27+q()*.1,.22+q()*.09,1.9);if(q()<.35)fume(a.x,a.y+.2,a.z,1,{t:.5,z:.22,c:EARTHC})}
      if((a.rum=(a.rum||0)-dt)<0){a.rum=.35;if(Math.hypot(a.x-x,a.z-z)<5)navigator.vibrate?.(12)}
      continue}
    m.position.set(a.x,a.y,a.z);
    const R=sm(0,.35,a.st==='poke'?a.t:9)*(a.st==='dive'?1-.75*sm(.5,1,a.t):1);m.ring.scale.set(R,R,R);
    if(a.st==='poke'||a.st==='peek'){face(5);const u=sm(.15,.6,a.t),e=a.st==='peek'?1:u*(1+.25*Math.sin(u*Math.PI));m.mound.position.y=-1.5*(1-e)+Math.sin(t*.004+a.i)*.02;m.mound.rotation.y=a.t>.6?Math.sin(a.t*3.3)*.22:0;
      if(a.t>1.15&&a.st==='poke'){if(!night)moleState(a,'dive');else if(!calm&&!safe&&Math.hypot(a.x-x,a.z-z)<11){a.n=2+(Math.random()*2|0);a.thr=0;a.shot=false;moleState(a,'stand')}else moleState(a,'peek')}
      else if(a.st==='peek'&&!calm&&(a.t>4||!safe&&a.t>.4||!night))moleState(a,'dive')}
    else if(a.st==='stand'){face(6);const u=sm(0,.3,a.t),q=m.stand;q.position.y=-1.3*(1-u)+.1+Math.sin(u*Math.PI)*.35+Math.abs(Math.sin(t*.006+a.i))*.03;
      // ausholen, werfen, kurz warten
      if(a.t>.45){a.thr+=dt;const v=a.thr,arm=a.n%2?q.L:q.R,o=a.n%2?q.R:q.L,up=sm(0,.4,v)*(1-sm(.42,.56,v)),dn=sm(.42,.56,v)*(1-sm(.6,.95,v));arm.rotation.x=-2.3*up+.7*dn;o.rotation.x=0;q.rotation.x=-.14*up+.22*dn;
        if(v>.46&&!a.shot){a.shot=true;if(!calm&&!safe&&Math.hypot(a.x-x,a.z-z)<11&&monSees({x:a.x,y:a.y+1.8*MOLZ,z:a.z},x,y+1,z))throwEarth(a)}
        if(v>1.15){a.thr=0;a.shot=false;a.n--}}
      if(!night||(a.n<=0||safe||Math.hypot(a.x-x,a.z-z)>12)&&!calm){for(const k of['L','R'])q[k].rotation.x=0;q.rotation.x=0;moleState(a,'dive')}}
    else if(a.st==='dive'){const u=Math.min(1,a.t/.75),q=m.dig;q.rotation.x=-.5+1.9*sm(0,.6,u);q.position.set(0,.35+Math.sin(Math.min(1,u*1.7)*Math.PI)*.6-3*u*u,0);for(const k of['L','R'])q[k].rotation.x=Math.sin(t*.03+(k==='L'?0:3))*.6;
      if(u>.55&&!a.pf){a.pf=1;earthPuff(a,9);snd('dig')}
      if(a.t>1){a.pf=0;for(let k=0;k<5;k++)lump(a.x+Math.sin(k*1.26)*.22,a.y,a.z+Math.cos(k*1.26)*.22,.25,.19,1.5);if(!night){dropMole(a);continue}const g=moleSpot(a);moleState(a,'run');if(g)a.go=g;else dropMole(a);continue}}
    m.rotation.y=a.yaw}
  for(const l of lumps)if(l.t>0){l.t-=dt;const u=1-l.t/l.d,k=sm(0,.09,u)*(1-sm(.5,1,u));l.m.scale.set(l.r*(.6+.4*k),Math.max(.01,l.h*k),l.r*(.6+.4*k));l.m.position.y=l.y-.03;if(l.t<=0)l.m.visible=false}
}
