// Höhlenschatten: nur in den kleinen, normalen Höhlen und nur, wenn dort weniger als 2 Leuchtkugeln hängen. Er kommt aus der Wand, fliegt durch dich hindurch und verschwindet in der nächsten Wand.
const SHZ=.66, SHLAMPS=2, SHADEC=['#5b3a8c','#8a4fc4','#33204f'];let shade=null,shadeHome=null,shadeT=0;const shP=new THREE.Vector3;
const shadeGeo=(()=>{const un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),c=new THREE.Color,o={};
  for(const g in SHADE_GEO){const[p,i,r]=SHADE_GEO[g],G=o[g]=new THREE.BufferGeometry,C=[];for(const[h,n]of r){c.set(h);for(let k=0;k<n;k++)C.push(c.r,c.g,c.b)}G.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(un(p,Int16Array),v=>v/20000),3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(new THREE.BufferAttribute(un(i,Uint16Array),1));
    if(g==='armL')G.translate(.36,-.14,0);if(g==='armR')G.translate(-.36,-.14,0);G.computeVertexNormals()}return o})();
const shadeMats={body:new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#24123c',transparent:true,depthWrite:false}),face:new THREE.MeshLambertMaterial({vertexColors:true,transparent:true}),eyes:new THREE.MeshBasicMaterial({vertexColors:true,transparent:true}),part:new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})};
const shadeM=(()=>{const mk=(k,m,r)=>{const o=new THREE.Mesh(shadeGeo[k],shadeMats[m]);o.renderOrder=r;return o},b=mk('body','body',2),l=mk('armL','body',3),r=mk('armR','body',3),f=mk('face','face',3),e=mk('eyes','eyes',4),p=mk('part','part',3);l.position.set(-.36,.14,0);r.position.set(.36,.14,0);const m=grp(b,l,r,f,e,p);m.L=l;m.R=r;m.E=e;m.P=p;m.rotation.order='YXZ';m.visible=false;scene.add(m);return m})();
// Steht man wirklich in der Höhle? Dieselbe Form wie beim Aushöhlen der Welt, selbst gegrabene Gänge zählen nicht
const inCave=(c,x,z)=>Math.hypot(x-c.x,z-c.z)+hash(x,z,31)*1.1<=3.6;
function shadeCave(){const c=batCave();return c&&!c.R&&F.y>=CAVE-1.2&&F.y<=CAVE+3.5&&inCave(c,Math.floor(F.x),Math.floor(F.z))?c:null}
function caveLamps(c){let n=0;for(const i of ORBS){const[x,y,z]=cellOf(i);if(y>=CAVE-1&&y<=CAVE+4&&[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>inCave(c,x+a,z+b)))n++}return n}
function shadeOff(puff){if(!shade)return;noHearts(shade);if(puff&&shade.ph!=='wait'){const p=shadeM.position;fume(p.x,p.y,p.z,14,{r:.7,v:1.1,t:1,z:.42,c:SHADEC})}shade=null;shadeM.visible=false}
// Eine Wand suchen, aus der er kommt: meist vor dir oder seitlich, manchmal von hinten
function shadeStart(a){const y=F.y+1.05,f=Math.atan2(-Math.sin(F.yaw),-Math.cos(F.yaw));for(let n=0;n<24;n++){const w=f+(Math.random()-.5)*(n<14?2.4:6.28),s=Math.sin(w),c=Math.cos(w);let d=.3;while(d<8&&!solid(Math.floor(F.x+s*d),Math.floor(y),Math.floor(F.z+c*d)))d+=.1;if(d<1.7||d>=8)continue;
  a.x=F.x+s*(d+.75);a.z=F.z+c*(d+.75);a.y=y;a.dx=-s;a.dz=-c;a.d=d;a.yaw=Math.atan2(-s,-c);a.ph='out';a.t=0;a.hit=0;a.v=0;a.in=0;snd('no');return true}return false}
function shadeHurt(){hitT=1.5;hitBox.className='schatten';navigator.vibrate?.([40,30,60]);snd('dig');if(!S.stats['seen:schatten']){S.stats['seen:schatten']=1;tip('Schatten mögen kein Licht. Zwei Leuchtkugeln vertreiben sie.')}}
function shadeTick(dt,t){
  const calm=!!nap||deco||!$('#shade').hidden||!S.intro,c=shadeCave(),h=c&&!owned(F.x,F.z)&&!owned(c.x,c.z)?c:null;
  if(!h||h.x!==shadeHome?.x||h.z!==shadeHome?.z){shadeOff(!!shade);shadeHome=h;shadeT=3+Math.random()*3;if(!h)return}
  if(caveLamps(h)>=SHLAMPS){shadeOff(true);shadeT=2;return}
  if(!shade){if(!calm&&!mobRest()&&(shadeT-=dt)<=0)shade={shade:1,m:shadeM,ph:'wait',wait:0,hp:MOBHP,ouch:0,i:Math.random()*9,f:0};return}
  const a=shade,m=shadeM;a.ouch=Math.max(0,a.ouch-dt*4);
  if(a.ph==='wait'){m.visible=false;if(a.hs)a.hs.visible=false;if(!calm&&(a.wait-=dt)<=0&&!shadeStart(a))a.wait=.6;return}
  a.t+=dt;let op=.92,lean=0;
  if(a.ph==='out'){ // langsam aus der Wand gleiten und dich anstarren
    const u=Math.min(1,a.t/1.1);a.v=1.15*(1-u*.7);a.x+=a.dx*a.v*dt;a.z+=a.dz*a.v*dt;op=.92*sm(0,.4,a.t);a.yaw=Math.atan2(F.x-a.x,F.z-a.z);if(a.t>1.35){a.ph='dash';a.t=0;a.v=.5}}
  else{ // geradeaus durch dich hindurch, nur am Anfang zielt er noch nach
    const X=F.x-a.x,Z=F.z-a.z,D=Math.hypot(X,Z);if(a.stun>0){a.stun-=dt;a.x-=a.dx*dt*1.6;a.z-=a.dz*dt*1.6;a.v=1}else{if(!a.hit&&D>1.3&&X*a.dx+Z*a.dz>0){a.dx=X/D;a.dz=Z/D;a.yaw=Math.atan2(a.dx,a.dz)}
      a.v+=(4.6-a.v)*Math.min(1,dt*2.6);a.x+=a.dx*a.v*dt;a.z+=a.dz*a.v*dt;a.y+=(F.y+1.05-a.y)*Math.min(1,dt*(a.hit?0:3));lean=.35}
    if(!a.hit&&D<.6&&Math.abs(a.y-F.y-1)<1.2){a.hit=1;if(!calm)shadeHurt()}
    const wall=solid(Math.floor(a.x),Math.floor(a.y),Math.floor(a.z));a.in=wall&&a.t>.6?a.in+dt*a.v:0;if(a.in>.8||a.t>9){a.ph='wait';a.wait=5+Math.random()*4;m.visible=false;if(a.hs)a.hs.visible=false;return}
    if((a.f-=dt)<0){a.f=.07;fume(a.x-a.dx*.4,a.y-.2,a.z-a.dz*.4,1,{r:.25,v:.2,t:.7,z:.3,c:SHADEC})}}
  const w=Math.sin(t*.006+a.i),s=SHZ*(1+.2*a.ouch);m.visible=true;m.position.set(a.x,a.y+Math.sin(t*.0034+a.i)*.07,a.z);m.rotation.set(lean*sm(0,.5,a.t),a.yaw,w*.07);m.scale.set(s*(1+w*.03),SHZ*(1-w*.03-.2*a.ouch),s);
  const g=a.ph==='dash'?1:sm(.5,1.2,a.t);m.L.rotation.set(-g*1.1+w*.15,0,-.2);m.R.rotation.set(-g*1.1-w*.15,0,.2);m.P.rotation.y=t*.0012;m.E.scale.setScalar(1);
  const[r,q,b]=caveTone(shP.set(a.x,a.y,a.z)),k=.85;shadeMats.body.color.setRGB(r*k,q*k,b*k);shadeMats.face.color.setRGB(r,q,b);shadeMats.body.opacity=op*.86;shadeMats.face.opacity=shadeMats.eyes.opacity=op;shadeMats.part.opacity=op*.45;
  heartsAt(a,a.y+.95,op>.5&&a.in<=0);if(a.hs){V.set(F.x-a.x,0,F.z-a.z);const d=V.length();a.hs.position.addScaledVector(V,Math.min(.9,d*.4)/(d||1))}}   // Herzen etwas nach vorn, damit sie nicht in der Wand stecken
