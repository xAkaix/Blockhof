// Giftpilze: gibt es nur in magischen Höhlen. Schlafend sehen sie aus wie harmlose grüne Pilze. Kommt man zu nah, wachen sie auf und spucken Giftschleim.
const GIFTN=()=>low()?4:5, GWAKE=4.2, GSLEEP=10, gifts=[], SLIMEC=['#8fe01e','#5fae10','#c4f94e'], GCOL=(o=>{for(const k in o)o[k]=o[k].map(h=>new THREE.Color(h));return o})({cap:['#4fb548','#571775'],body:['#dbe6bd','#74dc0a'],glow:['#d3efae','#b4ff2e']});let giftHome=null,giftNext=0,giftFloor=[];
const giftGeo=(()=>{const un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),c=new THREE.Color,o={};
  for(const g in GIFT_GEO){const[p,i,r]=GIFT_GEO[g],G=o[g]=new THREE.BufferGeometry;G.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(un(p,Int16Array),v=>v/12000),3));
    if(['feet','gill','face'].includes(g)){const C=[];for(const[h,n]of r){c.set(h);for(let k=0;k<n;k++)C.push(c.r,c.g,c.b)}G.setAttribute('color',new THREE.Float32BufferAttribute(C,3))}
    G.setIndex(new THREE.BufferAttribute(un(i,Uint16Array),1));if(['cap','gill','dots'].includes(g))G.translate(0,-1.24,0);G.computeVertexNormals()}return o})();
const slimeMat=new THREE.MeshLambertMaterial({color:'#8fe01e',emissive:'#4f8a08'}), slimeGeo=new THREE.SphereGeometry(.17,12,10), slimeSee=new THREE.Vector3;
function newGift(x,y,z){const L=o=>new THREE.MeshLambertMaterial(o),M={cap:L({}),body:L({}),mix:L({vertexColors:true,side:THREE.DoubleSide}),glow:new THREE.MeshBasicMaterial({side:THREE.DoubleSide})},mk=(k,m)=>new THREE.Mesh(giftGeo[k],M[m]);
  const top=grp(mk('cap','cap'),mk('gill','mix'),mk('dots','glow')),body=mk('body','body'),feet=mk('feet','mix'),face=mk('face','mix'),eyes=mk('eyes','glow'),part=mk('part','glow'),m=grp(top,body,feet,face,eyes,part);scene.add(m);
  const a={gift:1,m,M,top,body,feet,face,eyes,part,x,y,z,w:0,up:false,yaw:Math.random()*6.3,i:Math.random()*9,spit:0,puff:0,lt:0,tone:[.6,.6,.6],hp:MOBHP,away:0};gifts.push(a);return a}
function dropGift(a,quiet){const i=gifts.indexOf(a);if(i<0)return;noHearts(a);gifts.splice(i,1);scene.remove(a.m);for(const k in a.M)a.M[k].dispose();if(!quiet)fume(a.x,a.y+.6,a.z,16,{r:.8,v:1.3,t:1,z:.45,c:SLIMEC})}
// Freie Plätze auf dem Höhlenboden, mit Abstand zu Bäumen, zu dir und zu den anderen Pilzen
function giftScan(h){giftFloor=[];for(let x=h.x-h.R;x<=h.x+h.R;x++)for(let z=h.z-h.R;z<=h.z+h.R;z++){if(!inW(x,z)||Math.hypot(x-h.x,z-h.z)>h.R)continue;
  for(let y=CAVE;y<=CAVE+4;y++)if(giftOk(x,y,z)){giftFloor.push([x,y,z]);break}}}
const giftOk=(x,y,z)=>[B.moss,B.stone].includes(at(x,y-1,z))&&(at(x,y,z)===0||MAGF.has(at(x,y,z)))&&!at(x,y+1,z)&&!at(x,y+2,z);
function giftPlace(far){for(let n=0;n<30&&giftFloor.length;n++){const[x,y,z]=giftFloor[Math.random()*giftFloor.length|0],d=Math.hypot(x+.5-F.x,z+.5-F.z);if(at(x,y,z)||!giftOk(x,y,z)||owned(x,z)||d<far||gifts.some(a=>Math.hypot(a.x-x-.5,a.z-z-.5)<4.5)||[-1,0,1].some(a=>[-1,0,1].some(c=>at(x+a,y,z+c)===B.gstem||GT.includes(at(x+a,y,z+c)))))continue;return newGift(x+.5,y,z+.5)}return null}
const giftSees=a=>monSees({x:a.x,y:a.y+.8,z:a.z},F.x,F.y+1.1,F.z);
// Aufwecken: durch Nähe oder Antippen. Nach einem Sieg ist auch hier Ruhe.
function wakeGift(a){if(a.up)return;if(mobRest()){a.nod=1;return}a.up=true;a.hp=MOBHP;a.spit=1.5+Math.random()*.5;a.away=0;a.yaw=Math.atan2(F.x-a.x,F.z-a.z);fume(a.x,a.y+.3,a.z,8,{r:.5,v:.9,t:.7,z:.26,c:SLIMEC});snd('pop')}
function slimeAt(a){const s=Math.sin(a.yaw),c=Math.cos(a.yaw),X=a.x+s*.4,Y=a.y+.48,Z=a.z+c*.4,T=Math.max(.6,Math.hypot(F.x-X,F.z-Z)/7),m=new THREE.Mesh(slimeGeo,slimeMat);
  m.position.set(X,Y,Z);scene.add(m);blobs.push({m,gift:1,v:new THREE.Vector3((F.x-X)/T,(F.y+1-Y)/T+4.5*T,(F.z-Z)/T),t:0,f:0});fume(X,Y,Z,5,{r:.15,v:.5,t:.45,z:.2,c:SLIMEC})}
function giftTick(dt,t){
  const c=batCave(),h=c?.R?c:null;if(h!==giftHome){for(const a of gifts.slice())dropGift(a,1);giftHome=h;if(h){giftScan(h);for(let i=GIFTN();i--;)giftPlace(6);giftNext=20}}
  if(!h)return;const calm=!!nap||deco||!$('#shade').hidden||!S.intro,home=owned(F.x,F.z);
  if(!calm&&gifts.length<GIFTN()&&(giftNext-=dt)<=0&&!mobRest())giftNext=giftPlace(9)?25:5;
  for(const a of gifts.slice()){const X=F.x-a.x,Z=F.z-a.z,D=Math.hypot(X,Z),bx=Math.floor(a.x),bz=Math.floor(a.z);
    if(!solid(bx,a.y-1,bz)||at(bx,a.y,bz)||solid(bx,a.y+1,bz)||owned(bx,bz)){dropGift(a);continue}
    const near=Math.hypot(D,F.y-a.y);if(!calm&&!a.up&&near<GWAKE&&!home&&!mobRest()&&(a.see=(a.see||0)-dt)<=0){a.see=.25;if(giftSees(a))wakeGift(a)}
    if(a.up){a.away=near>GSLEEP||home?a.away+dt:0;if(a.away>1.5){a.up=false;a.puff=0}}
    a.w=a.up?Math.min(1,a.w+dt*1.5):Math.max(0,a.w-dt*.9);const w=sm(0,1,a.w),g=sm(.35,1,a.w);
    if(a.up&&a.w>=1&&!calm){let e=Math.atan2(X,Z)-a.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));a.yaw+=e*Math.min(1,dt*4);
      if((a.spit-=dt)<=0){if(a.spit>-.6&&(a.ok||(a.ok=near<9&&!home&&giftSees(a))))a.puff=Math.min(1,-a.spit/.5);else{if(a.ok&&!home)slimeAt(a);a.puff=a.ok?-1:0;a.ok=false;a.spit=a.puff?2.6+Math.random()*1.8:.6}}}
    if(a.puff<0)a.puff=Math.min(0,a.puff+dt*3);a.nod=Math.max(0,(a.nod||0)-dt*1.5);a.ouch=Math.max(0,(a.ouch||0)-dt*4);
    // Verwandlung: Hut grün zu lila, Körper vom hellen Stiel zum giftgrünen Bauch, dann Gesicht und Füße
    const br=Math.sin(t*.004+a.i)*.03*w,sh=a.w>0&&a.w<1&&a.up?Math.sin(t*.05)*.09:0,s=.27+.29*w,o=a.ouch*.25;a.m.position.set(a.x,a.y,a.z);a.m.rotation.set(-a.puff*.16*w,a.yaw,sh+Math.sin(t*.0022+a.i)*.05*w+Math.sin(a.nod*18)*.12*a.nod);a.m.scale.set(s*(1+o-br),s*(1-o+br+.12*a.puff),s*(1+o-br));
    const fat=.42+.58*w;a.body.scale.set(fat+.12*Math.max(0,a.puff),1,fat+.12*Math.max(0,a.puff));a.top.position.y=1.24;a.top.scale.set(1+.05*a.puff,1+.1*a.puff,1+.05*a.puff);for(const k of['face','eyes','feet','part'])a[k].visible=g>.02;
    a.face.scale.setScalar(.6+.4*g);const fz=.015+.07*Math.max(0,a.puff);a.face.position.set(0,.34*(1-g),fz);a.eyes.scale.set(.6+.4*g,(.6+.4*g)*(t%3900+a.i*400<130?.2:1),.6+.4*g);a.eyes.position.set(0,1.035*(1-a.eyes.scale.y),fz+.008);a.feet.scale.setScalar(Math.max(.01,g));a.part.rotation.y=t*.0008+a.i;a.part.position.y=Math.sin(t*.0017+a.i)*.12;a.part.scale.setScalar(.7+.3*g);
    if((a.lt-=dt)<=0){a.lt=.15;a.tone=caveTone(slimeSee.set(a.x,a.y+.6,a.z))}const[r,q,b]=a.tone,put=(m,[u,v])=>{m.color.copy(u).lerp(v,w);m.color.r*=r;m.color.g*=q;m.color.b*=b};put(a.M.cap,GCOL.cap);put(a.M.body,GCOL.body);a.M.mix.color.setRGB(r,q,b);a.M.glow.color.copy(GCOL.glow[0]).multiplyScalar(.75).lerp(GCOL.glow[1],w);
    heartsAt(a,a.y+1.52,a.up&&a.w>.8)}
}
