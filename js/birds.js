// Vögel: reine Zierde. Sie sitzen in Bäumen, auf Zäunen und Dächern, hüpfen selten am Boden und fliegen umher.
// Sie stehen nicht in `animals`, lassen sich also weder antippen noch fangen, und werden nicht gespeichert.
// Farben: r Rücken, b Bauch, k Kappe, w Wange, f Flügel, t Flügelspitze und Schwanz, s Schnabel, l = Schnabellänge
const BIRDS=[
  {r:'#4f8fe0',b:'#ffd54a',k:'#3f78cf',w:'#ffffff',f:'#4f8fe0',t:'#3565b8',s:'#4a4350',l:1},     // Blaumeise
  {r:'#a5795a',b:'#ff8240',k:'#a5795a',w:'#ff8240',f:'#94694c',t:'#7c573e',s:'#5a4538',l:1},     // Rotkehlchen
  {r:'#1fa9cf',b:'#ff9340',k:'#1792bd',w:'#fff3df',f:'#1fa9cf',t:'#1579b0',s:'#3a3440',l:2.1},   // Eisvogel
  {r:'#8492ab',b:'#f2606a',k:'#3a3440',w:'#f2606a',f:'#6d7a94',t:'#3a3440',s:'#3a3440',l:.8},    // Gimpel
  {r:'#ffcb3d',b:'#ffdf6e',k:'#ffcb3d',w:'#ffdf6e',f:'#3d3a48',t:'#2f2c38',s:'#ee6a5a',l:1.3},   // Pirol
  {r:'#58b84f',b:'#a5dc62',k:'#f5705c',w:'#ff9a7a',f:'#429a4b',t:'#3478c0',s:'#ffe0c0',l:.9},    // Unzertrennlicher
  {r:'#3aa7a0',b:'#7fdce0',k:'#58c7b8',w:'#d79be6',f:'#4a6fe0',t:'#3450b8',s:'#4a4350',l:1.2} ]; // Gabelracke

const matB=new THREE.MeshLambertMaterial({vertexColors:true});matB.color.setScalar(1.3);   // etwas heller, damit die Farben auch gegen den Himmel leuchten
const birds=[], birdN=()=>low()?5:6;
function birdBody(c){
  const m=new Plain;
  m.add('ball',c.r,0,.02,0,.135,.13,.21,-.15);m.add('ball',c.b,0,-.02,.04,.122,.115,.175,-.15);
  m.add('ball',c.w,0,.13,.15,.105,.1,.105);m.add('ball',c.k,0,.165,.135,.1,.082,.105);
  m.add('cone',c.s,0,.125,.25+.03*c.l,.03,.09*c.l,.03,Math.PI/2);
  for(const e of[-1,1]){m.add('lo','#2b2430',e*.082,.15,.2,.02,.024,.02);m.add('lo','#ffffff',e*.092,.158,.212,.007);m.add('cyl','#e59a4a',e*.045,-.15,.02,.011,.12,.011)}
  m.add('lo',c.t,0,.03,-.27,.06,.02,.15,.18);m.add('lo',c.r,0,.035,-.2,.065,.03,.1,.18);
  const wing=e=>{const w=new Plain;w.add('lo',c.f,e*.15,0,0,.17,.022,.1);w.add('lo',c.t,e*.29,0,-.03,.11,.016,.065);w.add('lo',c.b,e*.1,.012,.02,.07,.016,.05);return w.geo()};
  return[m.geo(),wing(-1),wing(1)]}
function newBird(c){
  const mk=g=>{const o=new THREE.Mesh(g,matB);o.castShadow=true;return o},[b,l,r]=birdBody(c).map(mk);l.position.set(-.09,.05,.03);r.position.set(.09,.05,.03);
  const m=grp(b,l,r);m.scale.setScalar(1.35);scene.add(m);return{m,b,l,r,p:new THREE.Vector3,yaw:Math.random()*6,i:Math.random()*9,wait:0,fly:null,on:null}}

/* ---------- Sitzplätze ---------- */
// Höhe der Baumkrone an einer Stelle: das Baummodell wird statt gezeichnet nur vermessen
function crownTop(t,x,z){let top=-1;if(treeKind(t)===6||treeKind(t)===7)return -1;
  treeModel({add(k,_,X,Y,Z,a,b=a,c=a){const u=(x-X)/a,v=(z-Z)/c,d=u*u+v*v;if(d>=1)return this;const h=k==='ball'||k==='lo'?Y+b*Math.sqrt(1-d):k==='laub'?Y+b*.92*Math.sqrt(1-d):k==='cone'?Y+b*(.5-Math.sqrt(d)):k==='fir'?Y+b*(1-Math.sqrt(d))**1.2:-1;if(h>top)top=h;return this}},t);return top}
const taken=(x,z)=>birds.some(b=>{const q=b.fly?.to||b.on;return q&&Math.hypot(q.x-x,q.z-z)<1.6});
const shy=(x,z)=>Math.hypot(x-pos.x,z-pos.z)<3;
function perch(){
  const r=Math.random();
  if(r<.72){const l=S.trees.filter(t=>{const d=Math.hypot(t.x-C.x,t.z-C.z);return d<21&&d>2&&!shy(t.x,t.z)});
    for(let n=0;n<4&&l.length;n++){const t=l[Math.random()*l.length|0],a=Math.random()*6.3,q=Math.random()*1.5,x=t.x+.5+Math.cos(a)*q,z=t.z+.5+Math.sin(a)*q;if(taken(x,z))continue;const y=crownTop(t,x,z);if(y>t.y+2)return{x,y,z,t}}}
  let g=null;   // sonst Zaun, Dach oder Boden, am Boden nur selten
  for(let n=0;n<26;n++){const a=Math.random()*6.3,d=3+Math.random()*14,X=Math.floor(C.x+Math.cos(a)*d),Z=Math.floor(C.z+Math.sin(a)*d);if(!inW(X,Z)||shy(X,Z)||taken(X+.5,Z+.5))continue;
    const y=topOf(X,Z),b=at(X,y,Z);if(at(X,y+1,Z)||y<2)continue;   // Wasser, Blumen, Laub: kein Platz
    const post=b===B.fence;if(!post&&!opaque(b))continue;const q={x:X+.5,y:y+(post?1.1:1),z:Z+.5,c:[X,y,Z],b};if(post||y>ground(X,Z).h+1)return q;g=g||q}
  return g}
const gone=q=>q.t?!S.trees.includes(q.t):q.c&&at(...q.c)!==q.b;

/* ---------- Fliegen ---------- */
function flyTo(b,to){
  const A=b.p.clone(),E=new THREE.Vector3(to.x,to.y,to.z),L=A.distanceTo(E),keep=b.fly?.to.air?b.dir:null;
  const up=Math.min(5,1.2+L*.14),P1=A.clone(),P2=E.clone();
  if(keep)P1.addScaledVector(keep,L*.35);else{P1.lerp(E,.2);P1.y=Math.max(A.y,E.y)+up}
  if(to.air){const w=Math.atan2(E.x-A.x,E.z-A.z)+to.turn;P2.x-=Math.sin(w)*L*.35;P2.z-=Math.cos(w)*L*.35}else{P2.lerp(A,.22);P2.y=E.y+up*.8}
  let h=0;for(let i=1;i<8;i++){const x=Math.floor(A.x+(E.x-A.x)*i/8),z=Math.floor(A.z+(E.z-A.z)*i/8);if(inW(x,z))h=Math.max(h,topOf(x,z)+2.5)}   // über Hügel und Häuser hinweg
  const mid=(A.y+E.y)/8+(P1.y+P2.y)*3/8;if(mid<h){P1.y+=(h-mid)*4/3;P2.y+=(h-mid)*4/3}
  b.fly={c:new THREE.CubicBezierCurve3(A,P1,P2,E),t:0,T:Math.max(1,(L+up)/(to.air||keep?4.6:4)),to,soft:!keep,end:!to.air};b.on=null}
function nextFlight(b){
  // manchmal erst eine Runde am Himmel, sonst gleich zum nächsten Platz
  if(Math.random()<(b.fly?.to.air?.45:.3)){const a=Math.random()*6.3,d=5+Math.random()*11,x=C.x+Math.cos(a)*d,z=C.z+Math.sin(a)*d;return flyTo(b,{x,z,y:ground(Math.floor(x),Math.floor(z)).h+8+Math.random()*4,air:1,turn:Math.random()-.5})}
  const q=perch();if(q)flyTo(b,q);else flyTo(b,{x:C.x+Math.random()*20-10,z:C.z+Math.random()*20-10,y:C.y+10,air:1,turn:.4})}
function settle(b,q){b.fly=null;b.on=q;b.p.set(q.x,q.y,q.z);b.wait=5+Math.random()*14;b.look=0;b.hop=0;b.want=b.yaw}
function birdsTick(dt,t){
  if(!birds.length){[...BIRDS].sort(()=>Math.random()-.5).slice(0,birdN()).forEach((c,i)=>{const b=newBird(c),q=perch();birds.push(b);if(q)settle(b,q);b.wait*=Math.random()});}
  const hide=below||!!deco;
  for(const b of birds){
    b.m.visible=!hide&&!!(b.on||b.fly);if(hide)continue;b.i+=dt;
    // Weit gereist? Dann kommt der Vogel vom Rand her nachgeflogen
    if(!b.on&&!b.fly||Math.hypot(b.p.x-C.x,b.p.z-C.z)>42){const a=Math.random()*6.3;b.fly=null;b.p.set(C.x+Math.cos(a)*27,C.y+11,C.z+Math.sin(a)*27);nextFlight(b);continue}
    if(b.fly){
      const f=b.fly;f.t+=dt/f.T;let u=Math.min(1,f.t);if(f.end)u=f.soft?u*u*(3-2*u)*.6+u*.4:u*(1.35-.35*u);
      const v=f.c.getTangent(Math.min(.999,Math.max(.001,u)),_v).clone();f.c.getPoint(u,b.p);b.dir=v;
      const yaw=Math.atan2(v.x,v.z);let d=yaw-b.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));const s=d*Math.min(1,dt*6);b.yaw+=s;
      b.m.rotation.set(0,b.yaw,0);b.b.rotation.x=-Math.asin(Math.max(-.8,Math.min(.8,v.y)))*.8;b.m.rotation.z=Math.max(-.5,Math.min(.5,-s/Math.max(dt,.001)*.25));
      // Flügelschlag, zwischendurch gleiten
      const glide=v.y<.12&&u<.86&&Math.sin(b.i*1.3)>.25,w=glide?.12+Math.sin(b.i*3)*.05:Math.sin(b.i*21)*.85+.1;b.g=(b.g??w)+(w-(b.g??w))*Math.min(1,dt*(glide?8:40));
      b.l.rotation.set(0,0,-b.g);b.r.rotation.set(0,0,b.g);
      b.m.position.copy(b.p);b.m.position.y+=.28;
      if(f.t>=1){if(f.to.air)nextFlight(b);else if(gone(f.to)){b.fly=null;nextFlight(b)}else settle(b,f.to)}
    }else{
      b.wait-=dt;const q=b.on;
      if(b.wait<0&&sky.night)b.wait=3+Math.random()*4;   // nachts bleiben sie sitzen
      if(b.wait<0||gone(q)||shy(q.x,q.z)&&Math.abs(q.y-pos.y)<2.5){nextFlight(b);continue}   // läuft jemand heran, fliegt er auf
      if((b.look-=dt)<0){b.look=.8+Math.random()*2.6;b.want=b.yaw+(Math.random()-.5)*1.8;if(Math.random()<.45)b.hop=1}
      let d=b.want-b.yaw;b.yaw+=d*Math.min(1,dt*9);b.hop=Math.max(0,b.hop-dt*4);
      b.m.rotation.set(0,b.yaw,0);b.b.rotation.x=Math.sin(b.i*2.2)*.05-(q.c&&!q.t&&Math.sin(b.i*.9)>.8?-.55:0);   // am Boden wird gepickt
      b.l.rotation.set(.1,-1.25,.12);b.r.rotation.set(.1,1.25,-.12);b.g=.1;
      b.m.position.set(q.x,q.y+.27+Math.sin(b.hop*Math.PI)*.12,q.z)}
  }}
