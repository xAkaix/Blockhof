// Eishalle in den Schneebergen: große Höhle mit bunten Kristallen, Riesenkristallen, leuchtendem Teich, Eisfaltern und einem Mammut im Eis
const HALL=[5.5,-32.5,13,9.4], HTEICH=[4.4,-32.6,4.2,2.7], HTY=7, HTOP=new Map, MAMM=[-5,10,-35,3,4,6];   // [Mitte x, z, Halbachsen], Teich, Höhe des Wasserspiegels, HTOP: Säule -> [Boden, Decke], Eisblock [x, y, z, Breite, Höhe, Tiefe]
const KFARB=[[B.icec,['#7fd3ff','#a6e4ff','#5cbcf5'],[.35,.75,1.15],[.42,.78,1.02]],[B.icep,['#ff8cc6','#ffb4dc','#f566ad'],[1.1,.42,.78],[1.05,.45,.8]],[B.icev,['#b48bff','#d0b4ff','#9565f0'],[.72,.45,1.2],[.72,.46,1.12]],[B.iceg,['#6fe8b4','#a5f5d2','#3fcf95'],[.3,1,.62],[.36,1,.68]],[B.icey,['#ffd95c','#fff0a8','#ffc933'],[1.15,.8,.3],[1.05,.78,.38]]];   // Block, Farben, Eigenleuchten, Schein
const KHELL=KFARB.map(q=>q[2].map(v=>.42+.52*v));
const KLICHT={}, KART={};KFARB.forEach(([b,c,g,t],i)=>{KART[b]=i;if(i){KLICHT[b]=TINT.length;TINT.push(['eis'+i,t,c[0]]);GLOW.push(null)}else KLICHT[b]=TINT.findIndex(q=>q[0]==='eis')});
let hallOn=false,RIESEN=[];
const hallQ=(x,z)=>Math.hypot((x+.5-HALL[0])/HALL[2],(z+.5-HALL[1])/HALL[3])+(noise(x,z,4,411)-.5)*.24, teichQ=(x,z)=>Math.hypot((x+.5-HTEICH[0])/HTEICH[2],(z+.5-HTEICH[1])/HTEICH[3])+(noise(x,z,3,412)-.5)*.2;
const hallIn=(x,y,z)=>hallOn&&y>HTY-3&&y<23&&hallQ(Math.floor(x),Math.floor(z))<1.15;
// Aushöhlen; cut kommt aus bergWorld und lässt das Dach stehen
function hallCut(cut){const[mx,my,mz,mw,mh,md]=MAMM;
  for(let z=-44;z<-21;z++)for(let x=-9;x<20;x++){const q=hallQ(x,z);if(q>=1)continue;const t=teichQ(x,z),inM=x>=mx-1&&x<=mx+mw&&z>=mz-1&&z<=mz+md;
    const f=inM?my:t<1?HTY+1:Math.min(IY+1,HTY+1+Math.round(5.4*sm(.32,.92,q))),roof=IY+1+Math.round(8*Math.sqrt(1-q*q)-noise(x,z,3,413)*1.6);
    for(let y=f;y<=Math.max(f+2,roof);y++)cut(x,y,z);if(t<1)for(let y=HTY;y>HTY-2;y--)W[idx(x,y,z)]=t<.72||y===HTY?B.water:B.ice}
  // Säulen aus Eis vom Boden bis zur Decke
  for(const[x,z]of[[11,-38],[0,-26],[-1,-40],[12,-25]])for(let y=HTY-1;y<24;y++)for(const[a,c]of[[0,0],[1,0],[0,1]])if((a+c===0||hash(x+a,y,z+c)<.55||y<11)&&!W[idx(x+a,y,z+c)])W[idx(x+a,y,z+c)]=B.ice}
function hallFill(hole){HTOP.clear();RIESEN=[];const[mx,my,mz,mw,mh,md]=MAMM;
  for(const[x,y,z]of hole){if(W[idx(x,y,z)])continue;const c=col(x,z),q=HTOP.get(c);if(q){q[0]=Math.min(q[0],y);q[1]=Math.max(q[1],y)}else HTOP.set(c,[y,y])}
  for(let x=mx;x<mx+mw;x++)for(let z=mz;z<mz+md;z++){W[idx(x,my-1,z)]=B.ice;for(let y=my;y<my+mh;y++)W[idx(x,y,z)]=B.klar}
  const l=[...HTOP].map(([c,[f]])=>[c%N-OFF,f,(c/N|0)-OFF]).filter(([x,f,z])=>{const q=hallQ(x,z);return q<1&&teichQ(x,z)>1.15&&!W[idx(x,f,z)]&&!(x>10&&z>-31&&z<-25)&&!(x>=mx-1&&x<=mx+mw+2&&z>=mz-1&&z<=mz+md)});
  const by=k=>l.slice().sort((a,b)=>hash(a[0],a[2],k)-hash(b[0],b[2],k)),used=[],ok=(x,z,d)=>!used.some(u=>Math.hypot(u[0]-x,u[1]-z)<d);
  // Riesenkristalle: fest im Boden, kleine Kristalle derselben Farbe wachsen drumherum
  for(const[x,f,z]of by(414)){if(RIESEN.length>7)break;if(!ok(x,z,4.6)||hallQ(x,z)<.45||HTOP.get(col(x,z))[1]-f<4)continue;const k=1+RIESEN.length%5,i=k%5,h=Math.min(5.2,HTOP.get(col(x,z))[1]-f)*(.8+.2*hash(x,z,415));used.push([x,z]);RIESEN.push({x,y:f,z,i,h});for(let y=f;y<f+Math.min(3,h-1);y++)W[idx(x,y,z)]=B.klar;
    let n=0;for(const[a,c]of[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1]]){const q=HTOP.get(col(x+a,z+c));if(n<2&&q&&!W[idx(x+a,q[0],z+c)]&&Math.abs(q[0]-f)<2&&hash(x+a,z+c,416)<.6){W[idx(x+a,q[0],z+c)]=KFARB[i][0];n++}}}
  let n=0;for(const[x,f,z]of by(417)){if(n>15)break;if(W[idx(x,f,z)]||!ok(x,z,2.3))continue;used.push([x,z]);W[idx(x,f,z)]=KFARB[n++%5][0]}}
// Ältere Spielstände: Wer genau hier Land hat oder unter der Erde gebaut hat, behält die kleine Höhle
const hallBox=(x,y,z)=>x>-11&&x<21&&z>-46&&z<-20&&y>HTY-4&&y<GH_(x,z);
const GH_=(x,z)=>{const k=hallQ(x,z);return k<1.1?20:0};
function keepHall(k,weg){if(k.has('H0'))return;for(const p of S.land){const[a,c]=pxz(p);if(a*P<20&&a*P+P>-9&&c*P<-22&&c*P+P>-44)return k.add('H0')}
  for(let j=0;j<S.diff.length;j+=2){const b=S.diff[j+1],[x,y,z]=cellOf(S.diff[j]);if(!hallBox(x,y,z)||wild(b))continue;if(b&&!FLORA.has(b))return k.add('H0')}
  for(let j=0;j<S.diff.length;j+=2){const[x,y,z]=cellOf(S.diff[j]);if(hallBox(x,y,z)&&!wild(S.diff[j+1]))weg.add(j)}}

/* ---------- Zierde der Halle: gehört zu den Stücken aus bergBuild ---------- */
function hallDecor(s,X,Z){const near=(x,z)=>{let b=RIESEN[0],d=1e9;for(const r of RIESEN){const e=Math.hypot(r.x-x,r.z-z);if(e<d){d=e;b=r}}return b?b.i:0};
  for(const[c,[f,t]]of HTOP){const x=c%N-OFF,z=(c/N|0)-OFF;if(x<X||z<Z||x>=X+16||z>=Z+16)continue;const r=hash(x,z,421),r2=hash(z,x,422),k=near(x,z),F_=KFARB[k];s.sky=.2;
    let y=f;while(y<24&&!opaque(at(x,y,z)))y++;const tall=y-f>4;
    if(r<(tall?.62:.3)&&y<GH[col(x,z)]){s.glow=[.3,.5,.68];for(let i=0;i<2;i++)zapfen(s,x+.2+.6*hash(i,x,z),y+.02,z+.2+.6*hash(z,i,x),(.3+1.1*hash(x,z,i+9))*(tall?1:.45),.1,i)}
    else if(tall&&r>.93){s.glow=F_[2];for(let i=0;i<3;i++)s.add('kris',F_[1][i],x+.3+.2*i,y+.05,z+.35+.3*hash(i,x,z),.12,.7+.6*hash(x,i,z),.12,Math.PI+(i-1)*.35,(i-1)*.3)}   // Kristalle an der Decke
    if(at(x,f,z)||at(x,f-1,z)===B.water||!at(x,f-1,z)||hallQ(x,z)>1)continue;
    // Frostblumen und kleine Splitter am Boden
    if(r2<.16){s.glow=F_[2].map(v=>v*.62);const n=5+(r*4|0),px=x+.5,pz=z+.5;for(let i=0;i<n;i++){const a=i/n*6.283+r*6;s.add('blade',F_[1][i%3],px+Math.cos(a)*.1,f+.14,pz+Math.sin(a)*.1,.035,.34+.16*hash(i,x,z),.02,Math.sin(a)*.65,-Math.cos(a)*.65)}s.glow=F_[2];s.add('lo','#ffffff',px,f+.3,pz,.05);s.add('stem',F_[1][1],px,f+.15,pz,.018,.3,.018)}
    else if(r2<.3){s.glow=F_[2].map(v=>v*.8);for(let i=0;i<3;i++)s.add('kris',F_[1][i],x+.2+.6*hash(i,z,x),f-.02,z+.2+.6*hash(x,z,i),.045,.12+.16*hash(i,x,z),.045,(hash(i,x,3)-.5)*.8,(hash(i,z,4)-.5)*.8)}}
  for(const g of RIESEN){if(g.x<X||g.z<Z||g.x>=X+16||g.z>=Z+16)continue;const C_=KFARB[g.i],r=hash(g.x,g.z,423),x=g.x+.5,z=g.z+.5;s.sky=.2;s.glow=KHELL[g.i];
    s.add('kris',C_[1][0],x,g.y-.15,z,.5,g.h+.1,.5,.05*Math.sin(r*9),.05*Math.cos(r*9),r*6);
    for(let i=0;i<6;i++){const a=r*6.3+i*1.047,w=.34+.2*hash(i,g.x,424),L=g.h*(.28+.4*hash(g.z,i,425)),R=.17+.12*hash(i,g.z,426);s.add('kris',C_[1][1+i%2],x+Math.cos(a)*.34,g.y-.15,z+Math.sin(a)*.34,R,L,R,Math.sin(a)*w,-Math.cos(a)*w)}
    s.glow=[.3,.45,.6];s.add('hum','#e9f6ff',x,g.y-.05,z,1,.16,1)}
  s.sky=1;s.glow=DARK}

/* ---------- Das Mammut im Eis ---------- */
let mammG=null;
function mammMake(){const[mx,my,mz,mw,mh,md]=MAMM,s=new Plain,x=mx+mw/2,z=mz+md/2-.1,c='#8a5638',d='#6f4229',l='#a06a46',e='#f7eed8';s.sky=.15;s.glow=[1.02,.98,.95];const y=my;
  s.add('ball',c,x,y+1.75,z-.35,.86,.92,1.35);s.add('ball',c,x,y+2.25,z+.35,.78,.72,.8);s.add('ball',l,x,y+2.55,z+1.35,.6,.72,.62);s.add('ball',d,x,y+3.15,z+1.25,.36,.34,.38);
  for(const[a,b]of[[-1,.75],[1,.75],[-1,-1.15],[1,-1.15]]){s.add('ball',d,x+a*.46,y+.95,z+b,.32,.8,.34);s.add('ball',c,x+a*.46,y+.22,z+b,.31,.26,.34);for(let i=-1;i<2;i++)s.add('lo','#e8d8bd',x+a*.46+i*.14,y+.12,z+b+.3,.07,.07,.05)}
  // Zottelfell
  for(let i=0;i<34;i++){const a=i/34*6.283,q=hash(i,1,431);s.add('cone',[c,d,l][i%3],x+Math.cos(a)*.82,y+1.12-.1*q,z-.3+Math.sin(a)*1.25,.17,.75+.3*q,.17,Math.PI)}
  for(const a of[-1,1]){s.add('ball',c,x+a*.6,y+2.65,z+1.15,.12,.34,.28,0,a*.3);s.add('lo','#1c1410',x+a*.4,y+2.68,z+1.82,.07);s.add('lo','#ffffff',x+a*.41,y+2.71,z+1.88,.022);
    for(let i=0;i<13;i++){const u=i/12,w=u*2.5;s.add('lo',e,x+a*(.3+.38*Math.sin(u*2.6)),y+2.25-.85*Math.sin(w*.9),z+1.75+.62*Math.sin(u*1.9),.13-.085*u)}}
  for(let i=0;i<14;i++){const u=i/13;s.add('lo',i%2?l:c,x,y+2.4-1.75*u,z+1.95+.28*Math.sin(u*3)+(u>.8?(u-.8)*1.2:0),.24-.12*u)}
  s.add('ball',d,x,y+2,z-1.72,.1,.42,.1,-.3);
  const w=new THREE.Mesh(s.geo(),matP),B_=new THREE.BoxGeometry(mw+.1,mh+.15,md+.1,3,4,6),p=B_.attributes.position;for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],r=k=>(hash(Math.round(a[0]*9)+k,Math.round(a[1]*9),Math.round(a[2]*9))-.5)*.3,m=Math.abs(a[1])>mh/2&&a[1]>0?-.12:0;p.setXYZ(i,a[0]+r(1),a[1]+(a[1]<-mh/2+.1?0:r(5))+m,a[2]+r(9))}
  const G=B_.toNonIndexed(),K=[];G.computeVertexNormals();const n=G.attributes.normal;for(let i=0;i<n.count;i++){const v=.5+.35*n.getY(i)+.3*Math.abs(n.getX(i))+.25*hash(i/3|0,4,432);K.push(.5*v,.82*v,v)}G.setAttribute('color',new THREE.Float32BufferAttribute(K,3));
  const o=new THREE.Mesh(G,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.24,depthWrite:false}));o.position.set(mx+mw/2,my+mh/2,mz+md/2);o.renderOrder=4;const q=grp(w,o);scene.add(q);return q}

/* ---------- Teich: leuchtet türkis, das Licht tanzt auf dem Wasser ---------- */
const teichT=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,n,n);const P=[];for(let i=0;i<22;i++)P.push([hash(i,1,441)*n,hash(i,2,441)*n]);const d=g.getImageData(0,0,n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=1e9,b=1e9;for(const[u,v]of P){const e=Math.min(Math.abs(u-x),n-Math.abs(u-x)),f=Math.min(Math.abs(v-y),n-Math.abs(v-y)),q=Math.hypot(e,f);if(q<a){b=a;a=q}else if(q<b)b=q}const k=Math.max(0,1-(b-a)/9)**2*255,i=(y*n+x)*4;d.data[i]=k*.45;d.data[i+1]=k*.9;d.data[i+2]=k}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
const teichT2=teichT.clone();teichT2.needsUpdate=true;let teichG=null;
function teichMake(){const p=[],u=[];for(let z=-40;z<-25;z++)for(let x=-3;x<12;x++)if(HTOP.has(col(x,z))&&teichQ(x,z)<1)for(const[a,c]of[[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){p.push(x+a,HTY+.86,z+c);u.push((x+a)/3.2,(z+c)/3.2)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const q=grp();[[{color:'#1aa6e8',opacity:.5}],[{map:teichT,opacity:.5,blending:THREE.AdditiveBlending}],[{map:teichT2,opacity:.35,blending:THREE.AdditiveBlending}]].forEach(([m],i)=>{const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({...m,transparent:true,depthWrite:false,side:THREE.DoubleSide}));o.position.y=i*.004;o.renderOrder=3+i;q.add(o)});scene.add(q);return q}

/* ---------- Eisfalter, Leuchtfische und Glitzerstaub ---------- */
const falter=[], hfisch=[];let ruhe=0,hLast=[0,0],staub=null,hallWas=false;
const wingG=(()=>{const s=new THREE.Shape;s.moveTo(0,0);s.bezierCurveTo(.03,.13,.17,.2,.2,.12);s.bezierCurveTo(.21,.05,.12,.01,.1,0);s.bezierCurveTo(.16,-.03,.15,-.13,.09,-.12);s.bezierCurveTo(.04,-.11,.01,-.05,0,0);const g=new THREE.ShapeGeometry(s,6);g.rotateX(-Math.PI/2);return g})();
function falterNeu(i){const c=KFARB[i%5][1][1],w=new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,transparent:true,opacity:.92,depthWrite:false}),L=new THREE.Mesh(wingG,w),R=new THREE.Mesh(wingG,w),b=new THREE.Mesh(GEO.lo,new THREE.MeshBasicMaterial({color:'#ffffff'})),l=new THREE.Sprite(new THREE.SpriteMaterial({map:soft_glow,color:c,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending}));b.scale.set(.018,.018,.08);l.scale.setScalar(.6);const lw=grp(L),rw=grp(R);rw.scale.x=-1;const m=grp(lw,rw,b,l);m.visible=false;scene.add(m);return{m,lw,rw,i:i*2.7,x:0,y:0,z:0,to:null,t:0}}
function hallPunkt(){const k=[...HTOP.keys()];for(let n=0;n<20;n++){const c=k[Math.random()*k.length|0],x=c%N-OFF,z=(c/N|0)-OFF,[f,t]=HTOP.get(c);if(hallQ(x,z)<.88&&t-f>2&&!W[idx(x,f,z)])return[x+.5,f+.7+Math.random()*Math.min(3,t-f-1.4),z+.5]}return null}
function fischNeu(i){const s=new Plain,c=KFARB[(i+1)%5];s.sky=.2;s.glow=c[2];s.add('ball',c[1][0],0,0,0,.055,.075,.17);s.add('ball',c[1][1],0,0,-.2,.015,.08,.07);s.add('blade',c[1][1],0,.08,0,.02,.07,.06);for(const e of[-1,1])s.add('lo','#10202c',e*.045,.02,.1,.016);const m=new THREE.Mesh(s.geo(),matP);m.visible=false;scene.add(m);return{m,i:i*1.9,r:.35+.09*i,d:i%2?1:-1}}
function hallTick(dt,t){const on=hallOn&&fp&&F.x>-11&&F.x<21&&F.z>-46&&F.z<-20&&F.y>HTY-3&&F.y<21;
  if(!on){if(hallWas){hallWas=false;for(const a of[...falter,...hfisch])a.m.visible=false;if(staub)staub.visible=false;if(mammG)mammG.visible=teichG.visible=false}return}
  if(!hallWas){hallWas=true;if(!mammG){mammG=mammMake();teichG=teichMake()}mammG.visible=teichG.visible=true;if(!falter.length){for(let i=0;i<15;i++)falter.push(falterNeu(i));for(let i=0;i<6;i++)hfisch.push(fischNeu(i));
      const g=new THREE.BufferGeometry,p=[],k=[];for(let i=0;i<90;i++){const q=hallPunkt()||[5,12,-32];p.push(q[0]+Math.random()-.5,q[1]+Math.random()*2,q[2]+Math.random()-.5);const c=new THREE.Color(KFARB[i%5][1][1]);k.push(c.r*.7,c.g*.7,c.b*.7)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));staub=new THREE.Points(g,new THREE.PointsMaterial({map:soft_glow,size:.12,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(staub)}
    staub.visible=true;for(const a of falter){const q=hallPunkt();if(q)[a.x,a.y,a.z]=q;a.to=null;a.m.visible=!!q}}
  teichT.offset.set(t*.000022,t*.000013);teichT2.offset.set(-t*.000017,.4+t*.000019);staub.position.set(.25*Math.sin(t*.0003),.2*Math.sin(t*.0005),.25*Math.cos(t*.0004));
  // Steht man still, kommen ein paar Falter näher und kreisen um einen
  ruhe=Math.hypot(F.x-hLast[0],F.z-hLast[1])>.02?0:ruhe+dt;hLast=[F.x,F.z];
  falter.forEach((a,n)=>{a.i+=dt;const mit=ruhe>2&&n<4&&hallQ(Math.floor(F.x),Math.floor(F.z))<.95;if(mit){const w=a.i*.7+n*1.57;a.to=[F.x+Math.cos(w)*1.5,F.y+1.35+.3*Math.sin(a.i*1.3),F.z+Math.sin(w)*1.5]}else if(!a.to||(a.t-=dt)<0||a.mit){a.to=hallPunkt();a.t=4+Math.random()*6}a.mit=mit;if(!a.to)return;
    const dx=a.to[0]-a.x,dy=a.to[1]-a.y,dz=a.to[2]-a.z,d=Math.hypot(dx,dy,dz)||1,v=Math.min(d*1.5,mit?1.9:.95)*dt,X=a.x+dx/d*v+Math.sin(a.i*2.3)*.25*dt,Y=a.y+dy/d*v+Math.sin(a.i*3.1)*.35*dt,Z=a.z+dz/d*v+Math.cos(a.i*1.9)*.25*dt,b=at(Math.floor(X),Math.floor(Y-.12),Math.floor(Z)),b2=at(Math.floor(X),Math.floor(Y+.12),Math.floor(Z));
    if(!b&&!b2){a.x=X;a.y=Y;a.z=Z}else{const u=Y+dt*.8;if(!at(Math.floor(a.x),Math.floor(u+.12),Math.floor(a.z)))a.y=u;else a.t=-1}
    const w=Math.atan2(dx,dz);let k=w-(a.w??w);k=Math.atan2(Math.sin(k),Math.cos(k));a.w=(a.w??w)+k*Math.min(1,dt*3);const f=.25+.95*Math.abs(Math.sin(a.i*7+n));a.m.position.set(a.x,a.y+.05*Math.sin(a.i*14),a.z);a.m.rotation.y=a.w;a.lw.rotation.z=f;a.rw.rotation.z=-f});
  for(const a of hfisch){a.i+=dt*.32*a.d;const w=a.i,X=HTEICH[0]+Math.cos(w)*a.r*HTEICH[2]*.8,Z=HTEICH[1]+Math.sin(w)*a.r*HTEICH[3]*.8,on_=at(Math.floor(X),HTY,Math.floor(Z))===B.water;a.m.visible=on_;a.m.position.set(X,HTY+.42+.1*Math.sin(w*3),Z);a.m.rotation.y=Math.atan2(-Math.sin(w)*HTEICH[2]*a.d,Math.cos(w)*HTEICH[3]*a.d)+.25*Math.sin(t*.008+a.r*30)}}
