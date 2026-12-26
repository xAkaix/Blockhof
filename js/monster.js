// Seifenblasenmonster: kommt nur nachts (20 bis 6 Uhr) unter freiem Himmel und spuckt Schwefel. Bei Sonnenaufgang zerplatzt es.
const MONMAX=2, MONR=.72, MONMAT=[], monsters=[], blobs=[], fumes=[];let monNext=4,fumeI=0,hitT=0;
const monGeo=(()=>{const un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),tex=new THREE.Texture,im=new Image;im.onload=()=>{tex.image=im;tex.needsUpdate=true};im.src=BUBBLE_TEX;tex.wrapS=THREE.RepeatWrapping;tex.flipY=false;
  MONMAT[0]=new THREE.MeshPhongMaterial({map:tex,emissiveMap:tex,emissive:'#6a6a78',shininess:90,specular:'#99a0b0',transparent:true,depthWrite:false});
  for(const i of[1,2,3])MONMAT[i]=new THREE.MeshLambertMaterial({color:'#2b193a',side:THREE.DoubleSide});for(const i of[4,5])MONMAT[i]=new THREE.MeshLambertMaterial({color:'#fffaeb',emissive:'#77746c',side:THREE.DoubleSide});
  return BUBBLE_GEO.map(([m,p,u,i])=>{const g=new THREE.BufferGeometry,P=Float32Array.from(un(p,Int16Array),v=>v/24000);g.setAttribute('position',new THREE.BufferAttribute(P,3));if(u)g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(un(u,Int16Array),v=>v/32000),2));g.setIndex(new THREE.BufferAttribute(un(i,Uint16Array),1));
    g.computeBoundingSphere();const c=g.boundingSphere.center.clone();g.translate(-c.x,-c.y,-c.z);g.computeVertexNormals();return{m,g,c}})})();
function monMesh(){const g=new THREE.Group;g.P=monGeo.map((q,i)=>{const o=new THREE.Mesh(q.g,MONMAT[q.m]);o.position.copy(q.c);o.renderOrder=i?i<3?4:2:3;g.add(o);return o});return g}
// Schwefelwolken: weiche gelbe Tupfer
const fumeTex=skyTex(64,(g,n)=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.5,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,n,n)});
for(let i=0;i<48;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fumeTex,transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=5;scene.add(s);fumes.push({s,t:0,d:1,v:new THREE.Vector3,z:.3})}
function fume(x,y,z,n,o={}){for(let i=0;i<n;i++){const f=fumes[fumeI++%48],q=o.r||.25,w=o.v||.6;f.s.position.set(x+(Math.random()-.5)*q,y+(Math.random()-.5)*q,z+(Math.random()-.5)*q);f.v.set((Math.random()-.5)*w*2,(Math.random()-.2)*w,(Math.random()-.5)*w*2);f.t=f.d=(o.t||.8)*(.7+Math.random()*.5);f.z=(o.z||.4)*(.7+Math.random()*.6);f.s.material.color.set((o.c||['#f4dd3a','#d8d23c','#fff07a'])[i%3]);if(o.c)f.s.material.color.multiplyScalar(.5+.5*sky.day);f.s.visible=true}}
const blobGeo=new THREE.SphereGeometry(.15,12,10),blobMat=new THREE.MeshLambertMaterial({color:'#ffe03a',emissive:'#a88a10'});
const hitBox=document.createElement('div');hitBox.id='schwefel';view.after(hitBox);

const monOpen=(x,y,z)=>{const X=Math.floor(x),Z=Math.floor(z);if(!inW(X,Z))return false;const b=at(X,Math.floor(y),Z);return free(b)&&b!==B.water};
// eigenes Land und alles unter einem Dach ist für Monster gesperrt
const roofed=(x,y,z)=>topOf(Math.floor(x),Math.floor(z))>y+.5, monBan=(x,y,z)=>owned(x,z)||roofed(x,y,z), monOff=(x,y,z)=>[[0,0],[.75,0],[-.75,0],[0,.75],[0,-.75]].some(([a,c])=>monBan(x+a,y,z+c));
const monFit=(x,y,z)=>!monOff(x,y,z)&&monOpen(x,y,z)&&monOpen(x,y-.6,z)&&monOpen(x,y+.6,z)&&monOpen(x+.6,y,z)&&monOpen(x-.6,y,z)&&monOpen(x,y,z+.6)&&monOpen(x,y,z-.6);
const youAt=()=>fp?[F.x,F.y,F.z]:[pos.x,pos.y,pos.z];
function monSees(a,x,y,z){const X=x-a.x,Y=y-a.y,Z=z-a.z,n=Math.ceil(Math.hypot(X,Y,Z)*3);for(let i=1;i<n;i++)if(!monOpen(a.x+X*i/n,a.y+Y*i/n,a.z+Z*i/n))return false;return true}
function newMonster(){const[x,y,z]=youAt(),f=fp?Math.atan2(-Math.sin(F.yaw),-Math.cos(F.yaw)):Math.random()*6.28;
  for(let k=0;k<40;k++){const w=f+(Math.random()-.5)*(fp?1.6+k*.2:6.28),d=7+Math.random()*(4+k*.3),X=x+Math.sin(w)*d,Z=z+Math.cos(w)*d;for(const h of[1.8,3,4.5])if(monFit(X,y+h,Z)){
    const m=monMesh();scene.add(m);const a={m,x:X,y:y+h,z:Z,vx:0,vz:0,age:0,spit:3+Math.random()*1.5,side:Math.random()<.5?1:-1,i:Math.random()*9,puff:0,yaw:Math.atan2(x-X,z-Z)};m.scale.setScalar(.01);m.position.set(X,y+h,Z);monsters.push(a);return a}}
  return null}
function popMonster(a){const i=monsters.indexOf(a);if(i<0)return;noHearts(a);monsters.splice(i,1);scene.remove(a.m);fume(a.x,a.y,a.z,14,{r:1.1,v:1.6,t:.6,z:.3,c:['#cfe9ff','#f7d3ee','#d6f7df']});snd('pop')}
function spitAt(a){const[x,y,z]=youAt(),s=Math.sin(a.yaw),c=Math.cos(a.yaw),X=a.x+s*MONR,Y=a.y-.25,Z=a.z+c*MONR,T=Math.max(.65,Math.hypot(x-X,z-Z)/7.5),m=new THREE.Mesh(blobGeo,blobMat);
  m.position.set(X,Y,Z);scene.add(m);blobs.push({m,v:new THREE.Vector3((x-X)/T,(y+.9-Y)/T+4.5*T,(z-Z)/T),t:0,f:0});fume(X,Y,Z,5,{t:.5,z:.3})}
function splat(b){const p=b.m.position;fume(p.x,p.y,p.z,9,b.gift?{r:.4,v:1.1,t:.9,z:.36,c:SLIMEC}:b.earth?{r:.4,v:1.3,t:.7,z:.3,c:EARTHC}:{r:.5,v:1,t:1.1,z:.55});scene.remove(b.m);blobs.splice(blobs.indexOf(b),1)}
// Treffer: Schwefel macht gelbe Schwaden, Erde klatscht braun auf den Schirm
function sulfurHit(earth,gift){hitT=gift?2.2:earth?1.3:1.6;hitBox.className=gift?'gift':earth?'erde':'';snd('dig');navigator.vibrate?.(40);const[x,y,z]=youAt();if(!fp)fume(x,y+1,z,10,earth?{r:.7,v:1,t:.9,z:.4,c:EARTHC}:{r:.7,v:.7,t:1.6,z:.6})}
function monsterTick(dt,t){
  const[x,y,z]=youAt(),night=isNight(),calm=!!nap||deco||!$('#shade').hidden||!S.intro,home=owned(x,z),safe=home||roofed(x,y+1,z);
  if(!night||below){monNext=night?6:4;for(const a of monsters.slice())popMonster(a)}
  else if(!calm&&monsters.length<MONMAX&&(monNext-=dt)<=0&&!mobRest())monNext=newMonster()?70+Math.random()*50:4;
  for(const a of monsters.slice()){const X=x-a.x,Z=z-a.z,D=Math.hypot(X,Z)||1;if(D>30){noHearts(a);monsters.splice(monsters.indexOf(a),1);scene.remove(a.m);monNext=Math.min(monNext,8);continue}
    if(monBan(a.x,a.y,a.z)){popMonster(a);continue}   // Land gekauft oder überbaut
    a.age+=dt;
    // Schweben: auf Abstand herankommen und langsam umkreisen
    const go=calm?0:D>(home?.5:6.5)?2.3:D<4&&!home?-1.6:0,k=Math.min(1,dt*1.6),o=calm||home?0:.55*a.side;a.vx+=(X/D*go+Z/D*o-a.vx)*k;a.vz+=(Z/D*go-X/D*o-a.vz)*k;
    for(const b of monsters)if(b!==a){const u=a.x-b.x,v=a.z-b.z,d=Math.hypot(u,v)||1;if(d<2.4){a.vx+=u/d*dt*4;a.vz+=v/d*dt*4}}
    const nx=a.x+a.vx*dt,nz=a.z+a.vz*dt;let up=y+1.7-a.y;
    if(monFit(nx,a.y,nz)){a.x=nx;a.z=nz}else if(monFit(nx,a.y,a.z))a.x=nx;else if(monFit(a.x,a.y,nz))a.z=nz;else if(monOff(nx,a.y,nz)&&home)a.vx=a.vz=0;else{if(a.rise==null||a.rise<=0)a.side*=-1;a.rise=1.2}
    if((a.rise=(a.rise||0)-dt)>0)up=2;const ny=a.y+Math.max(-1.1,Math.min(1.5,up))*dt;if(ny<H+4&&monFit(a.x,ny,a.z))a.y=ny;
    let dy=Math.atan2(X,Z)-a.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));a.yaw+=dy*Math.min(1,dt*4);
    // erst aufblähen, dann spucken; nur wenn es dich sieht
    if(!calm&&a.age>1.5&&(a.spit-=dt)<=0){if(a.spit>-.7&&(a.ok||(a.ok=!safe&&D<10&&monSees(a,x,y+1,z))))a.puff=Math.min(1,-a.spit/.6);else{if(a.ok&&!safe)spitAt(a);a.puff=a.ok?-1:0;a.ok=false;a.spit=a.puff?3.2+Math.random()*2.2:.8}}
    if(a.puff<0)a.puff=Math.min(0,a.puff+dt*3);
    const g=sm(0,1.1,a.age),w=Math.sin(t*.0031+a.i)*.035,s=MONR*g*(1+.16*a.puff);a.m.scale.set(s*(1+w),s*(1-w),s*(1+w));
    a.m.position.set(a.x,a.y+Math.sin(t*.0019+a.i)*.16,a.z);a.m.rotation.set(Math.sin(t*.0013+a.i)*.06+a.puff*-.12,a.yaw,Math.sin(t*.0017+a.i)*.07);
    const P=a.m.P;for(const i of[1,2]){const c=monGeo[i].c;P[i].position.set(c.x+Math.sin(t*.0016+i*2)*.07,c.y+Math.sin(t*.0023+i*3)*.1,c.z+Math.cos(t*.0014+i)*.07)}P[5].scale.y=1+.45*Math.max(0,-a.puff)-.25*Math.max(0,a.puff)}
  for(const b of blobs.slice()){const p=b.m.position;b.t+=dt;b.v.y-=9*dt;p.addScaledVector(b.v,dt);const q=1+Math.sin(b.t*22)*.14;if(b.earth){b.m.rotation.x+=dt*9;b.m.rotation.z+=dt*6}else b.m.scale.set(q,2-q,q);if((b.f-=dt)<0){b.f=b.earth?.09:.05;fume(p.x,p.y,p.z,1,b.gift?{r:.1,v:.15,t:.4,z:.2,c:SLIMEC}:b.earth?{r:.1,v:.15,t:.35,z:.16,c:EARTHC}:{r:.1,v:.15,t:.5,z:.28})}
    if(!nap&&!(b.gift?home:safe)&&Math.hypot(p.x-x,p.z-z)<.5&&p.y>y-.1&&p.y<y+1.8){sulfurHit(b.earth,b.gift);splat(b)}else if(b.t>4||(b.gift?owned(p.x,p.z):monBan(p.x,p.y,p.z))||!monOpen(p.x,p.y,p.z))splat(b)}
  for(const f of fumes)if(f.t>0){f.t-=dt;const u=Math.max(0,f.t/f.d);f.s.position.addScaledVector(f.v,dt);f.v.multiplyScalar(1-Math.min(1,dt*1.5));f.s.scale.setScalar(f.z*(1.6-.8*u));f.s.material.opacity=.8*u;if(f.t<=0)f.s.visible=false}
  if(hitT>0){hitT=Math.max(0,hitT-dt);hitBox.style.opacity=fp?Math.min(1,hitT):0}
}
