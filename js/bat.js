// Höhlenfledermäuse: friedlich, nicht zu treffen. Sie schlafen kopfüber an Höhlendecken und unter Baumkronen und fliegen ab und zu zu einem anderen Platz.
const BATZ=.44, BATV=3.1, bats=[], batRay=new THREE.Raycaster, batPt=new THREE.Vector3, batTan=new THREE.Vector3;let batHome=null,batSpots=[],batTrees=[];
const batGeo=(()=>{const un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),c=new THREE.Color,o={};
  for(const g in BAT_GEO){const[p,i,r]=BAT_GEO[g],G=o[g]=new THREE.BufferGeometry,C=[];for(const[h,n]of r){c.set(h);for(let k=0;k<n;k++)C.push(c.r,c.g,c.b)}
    G.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(un(p,Int16Array),v=>v/12000),3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(new THREE.BufferAttribute(un(i,Uint16Array),1));
    if(g==='wingL')G.translate(.42,-.08,.04);if(g==='wingR')G.translate(-.42,-.08,.04);G.computeVertexNormals()}return o})();
function newBat(){const mt=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:'#1c1026'}),mk=k=>new THREE.Mesh(batGeo[k],mt),b=mk('body'),l=mk('wingL'),r=mk('wingR'),lid=mk('lid');
  l.position.set(-.42,.08,-.04);r.position.set(.42,.08,-.04);const m=grp(b,l,r,lid);m.rotation.order='YXZ';m.scale.setScalar(BATZ);m.visible=false;scene.add(m);
  return{m,l,r,lid,mt,p:new THREE.Vector3,yaw:Math.random()*6.3,i:Math.random()*99,wait:0,on:null,fly:null,fails:0,lt:0}}

/* ---------- Schlafplätze ---------- */
// In welcher Höhle ist man gerade? Magische Höhle oder eine der kleinen
function batCave(){if(!fp||!below)return null;const X=Math.floor(F.x),Z=Math.floor(F.z),m=caveAt(X,Z);let k=null,d=11;
  for(const i of CAVES){if(CAVER.get(i)!==3)continue;const[x,,z]=cellOf(i),q=Math.hypot(x-F.x,z-F.z);if(q<d){d=q;k={x,z}}}
  if(k&&d<5)return k;if(m&&Math.hypot(F.x-m.x,F.z-m.z)<m.R+6)return m;return k}   // kleine Höhlen dicht neben einer magischen zählen für sich
function batScan(h){
  batSpots=[];batTrees=[];const R=h.R?h.R+4:5,T=h.R?Math.min(1,LH-DEEP+2):CAVE+5;
  for(let x=h.x-R;x<=h.x+R;x++)for(let z=h.z-R;z<=h.z+R;z++){if(!inW(x,z)||Math.hypot(x-h.x,z-h.z)>R)continue;
    for(let y=CAVE+(h.R?3:2);y<=T;y++)if(!at(x,y,z)&&solid(x,y+1,z)&&opaque(at(x,y+1,z))&&[1,2,...(h.R?[3]:[])].every(k=>!solid(x,y-k,z)))batSpots.push({x:x+.5,y:y+1,z:z+.5,c:[x,y+1,z],b:at(x,y+1,z)})
    if(h.R)for(let y=CAVE-1;y<=CAVE+4;y++){const b=at(x,y,z);if(GT.includes(b)&&at(x,y+1,z)===B.gstem){let n=1;while(at(x,y+n,z)===B.gstem)n++;batTrees.push({x,y,z,b,top:y+n})}}}}
// Unter einer Baumkrone: der Baum wird einmal gebaut und von unten abgetastet, so hängt die Fledermaus genau am Laub
function treeSpot(t){if(!t.mesh){const m=new Plain;magicTree(m,t.b,t.x,t.y,t.z);t.mesh=new THREE.Mesh(m.geo(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));t.mesh.updateMatrixWorld()}
  for(let n=0;n<5;n++){const a=Math.random()*6.3,q=.6+Math.random()*.8,x=t.x+.5+Math.cos(a)*q,z=t.z+.5+Math.sin(a)*q;batRay.set(batPt.set(x,t.top-1.5,z),new THREE.Vector3(0,1,0));batRay.far=2.4;const h=batRay.intersectObject(t.mesh)[0];
    if(h&&h.distance>.3&&[0,1,2].every(k=>!solid(Math.floor(x),Math.floor(h.point.y-.3-k),Math.floor(z))))return{x,y:h.point.y+.02,z,c:[t.x,t.y,t.z],b:t.b}}return null}
const batTaken=q=>bats.some(b=>{const s=b.fly?.to||b.on;return s&&Math.hypot(s.x-q.x,s.y-q.y,s.z-q.z)<1.5});
function batSpot(){for(let n=0;n<8;n++){const l=batTrees.length&&Math.random()<.6,s=l?treeSpot(batTrees[Math.random()*batTrees.length|0]):[0,0,0].map(()=>batSpots[Math.random()*batSpots.length|0]).sort((a,b)=>a?.y-b?.y)[0];
  if(s&&at(...s.c)===s.b&&!batTaken(s)&&Math.hypot(s.x-F.x,s.y-F.eye,s.z-F.z)>(batHome.R?3:1.5))return s}return null}
const batAt=q=>new THREE.Vector3(q.x,q.y-.62*BATZ,q.z);   // Körpermitte, wenn die Füße oben anstoßen

/* ---------- Flug ---------- */
function batFree(p,own=[],by=1.3){for(const[a,b,c]of[[0,0,0],[.4,0,0],[-.4,0,0],[0,0,.4],[0,0,-.4],[0,-.3,0],[0,.3,0]])if(solid(Math.floor(p.x+a),Math.floor(p.y+b),Math.floor(p.z+c)))return false;
  if(Math.hypot(p.x-F.x,p.z-F.z)<by&&Math.abs(p.y-F.eye)<1.5)return false;
  return!batTrees.some(t=>!own.includes(t)&&p.y>t.top-1&&p.y<t.top+1.3&&Math.hypot(p.x-t.x-.5,p.z-t.z-.5)<1.8)}
// Kurve vom Schlafplatz über ein paar Punkte in der Luft zum nächsten Platz. Nur wenn der ganze Weg frei ist.
function batPath(b,to){const A=b.p.clone(),Z=batAt(to),R=batHome.R||3,pts=[A,A.clone().add(new THREE.Vector3(0,-.75,0))],n=batHome.R?1+(Math.random()*3|0):1;
  for(let i=1;i<=n;i++){const k=i/(n+1),w=batHome.R?4:1.2;pts.push(new THREE.Vector3(A.x+(Z.x-A.x)*k+(Math.random()-.5)*w*2,Math.max(CAVE+1.4,Math.min(A.y,Z.y)-.7-Math.random()*(batHome.R?2:.3)),A.z+(Z.z-A.z)*k+(Math.random()-.5)*w*2))}
  pts.push(Z.clone().add(new THREE.Vector3(0,-.75,0)),Z);const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'),L=c.getLength(),N=Math.ceil(L/.35),tr=q=>q&&batTrees.find(t=>t.x===q.c[0]&&t.y===q.c[1]&&t.z===q.c[2]),t0=tr(b.on),t1=tr(to);
  for(let i=1;i<N;i++){c.getPointAt(i/N,batPt);const d=i/N*L;if(d<.9||L-d<.9){if(solid(Math.floor(batPt.x),Math.floor(batPt.y-.1),Math.floor(batPt.z)))return null}else if(!batFree(batPt,[d<3.2?t0:0,L-d<3.2?t1:0],d<2.6?0:batHome.R?1.3:.75))return null}return{c,L,to,d:0,v:.6}}
function batGo(b,N=7){for(let n=0;n<N;n++){const to=batSpot();if(!to)continue;const f=batPath(b,to);if(f){b.fly=f;b.on=null;b.fails=0;return true}}b.fails++;return false}
function batSit(b,q){b.on=q;b.fly=null;b.p.copy(batAt(q));b.wait=9+Math.random()*20;b.wake=0}
// Licht an einer Stelle in der Höhle, mit Helmlampe. Gleicht die dunklere Nachtsonne aus.
function caveTone(p){const [d,r,g,c]=lightAt(Math.floor(p.x),Math.floor(p.y-.2),Math.floor(p.z)),l=LAMP.value.w?1.1*(1-sm(3,13,p.distanceTo(cam.position))):0,q=Math.min(2.4,.58/Math.max(.1,hemi.intensity)),k=v=>q*Math.min(1.8,.5+d*.9+v*1.35+l);return[k(r),k(g),k(c)]}
function batTick(dt,t){
  const h=batCave();if(h!==batHome&&!(h&&batHome&&h.x===batHome.x&&h.z===batHome.z)){for(const q of batTrees)q.mesh?.geometry.dispose();batHome=h;for(const b of bats){b.m.visible=false;b.on=b.fly=null}
    if(h){batScan(h);const n=h.R?(low()?5:6):1+(hash(h.x,h.z,93)<.5);while(bats.length<n)bats.push(newBat());bats.forEach((b,i)=>{const q=i<n&&(batSpot()||batSpot());if(q){batSit(b,q);b.wait=3+Math.random()*16;b.lt=0}})}}
  if(!batHome)return;
  for(const b of bats){if(!b.on&&!b.fly)continue;const m=b.m;m.visible=true;b.i+=dt;let flap,fold=0,shut=0,rx=0,rz=0;
    if(b.on){const q=b.on,near=Math.hypot(b.p.x-F.x,b.p.y-F.eye,b.p.z-F.z),lost=at(...q.c)!==q.b;b.wait-=dt;b.wake=Math.max(0,Math.min(1,b.wake+(near<5||b.wait<1.2?dt*2:-dt*.5)));
      if(near<1.9)b.wait=Math.min(b.wait,.35);if(lost)b.wait=Math.min(b.wait,.1);
      if(b.wait<=0&&!batGo(b,lost||near<1.9?22:7)){b.wait=lost||near<1.9?.3:1.5;if(lost&&b.fails>5){const s=batSpot();if(s)batSit(b,s);b.fails=0}}
      // Kopfüber: leichtes Schaukeln, ab und zu die Flügel strecken
      rx=Math.PI;rz=Math.sin(b.i*1.1)*.05;const s=Math.sin(b.i*.37),st=sm(.93,1,s);fold=1-st*.8;flap=.1+st*.3+Math.sin(b.i*1.6)*.03;shut=b.wake>.5?(b.i%3.7<.13?1:0):1}
    if(b.fly){const f=b.fly,left=f.L-f.d;f.v+=((left<1.6?1.5:BATV)-f.v)*Math.min(1,dt*3);f.d=Math.min(f.L,f.d+f.v*dt);f.c.getPointAt(f.d/f.L,b.p);f.c.getTangentAt(Math.min(1,f.d/f.L+.02),batTan);
      const turn=Math.hypot(batTan.x,batTan.z)>.25?Math.atan2(Math.sin(Math.atan2(batTan.x,batTan.z)-b.yaw),Math.cos(Math.atan2(batTan.x,batTan.z)-b.yaw)):0;b.yaw+=turn*Math.min(1,dt*6);b.bank=(b.bank||0)+(Math.max(-.6,Math.min(.6,-turn*1.2))-(b.bank||0))*Math.min(1,dt*5);
      const up=Math.min(sm(0,.8,f.d),sm(0,.8,f.L-f.d));rx=Math.PI*(1-up)-.12*up;rz=b.bank*up;fold=1-sm(.05,.5,f.d)*sm(0,.35,f.L-f.d);const fl=Math.sin(b.i*17);flap=.1+fl*.75;
      m.position.copy(b.p);m.position.y+=up*(-fl*.05+Math.sin(b.i*2.3)*.07);if(f.d>=f.L)batSit(b,f.to)}
    if(!b.fly)m.position.copy(b.p);
    m.rotation.set(rx,b.yaw,rz);b.r.rotation.set(0,-1.25*fold,flap*(1-fold)-.35*fold);b.l.rotation.set(0,1.25*fold,-flap*(1-fold)+.35*fold);b.r.scale.setScalar(1-.22*fold);b.l.scale.setScalar(1-.22*fold);b.lid.visible=!!shut;
    // Licht der Höhle, damit sie im Dunkeln auch dunkel ist
    if((b.lt-=dt)<=0){b.lt=.15;b.to=caveTone(b.p)}
    const c=b.mt.color,q=Math.min(1,dt*6);c.setRGB(c.r+(b.to[0]-c.r)*q,c.g+(b.to[1]-c.g)*q,c.b+(b.to[2]-c.b)*q)}
}
