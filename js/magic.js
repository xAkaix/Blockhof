// Magische Höhlen: riesige Hohlräume tief unter der Erde mit Glitzerbäumen, Leuchtpilzen und Pflanzen, die von der Decke hängen
// MAGIC = {x, z, R, n: Name, c: Farben, i: Zelle der Mitte}. Alles steht als normaler Block in der Welt, nur Licht und Funkeln kommen dazu.
const PALS=[['#35f0ff','#ff48d6','#8f5bff','#5dff9b'],['#ff5ea8','#ffb23d','#b365ff','#4de1ff'],['#6dffa8','#2fd0ff','#e2ff52','#ff70ee'],['#a07fff','#5ce4ff','#ffe9ff','#ff7fcb'],['#ff8436','#ffd83d','#ff4775','#6fefff'],['#4a86ff','#35ffcb','#c974ff','#ff63c0']];
const CAVEN=['Neonwald','Pilzreich','Sternengrotte','Kristallhain','Feuergarten','Korallentiefe','Mondgarten','Regenbogenhalle','Traumwald','Nordlichtsaal','Feengrotte'];
const GT=[B.gtWillow,B.gtCrystal,B.gtRainbow,B.gtSpiral,B.gtStar,B.gtMush,B.gtTier,B.gtPalm], PL=[...MAGF], HG=[...HANG];
let MAGIC=[];const CMAP=new Uint8Array(N*N);
const caveAt=(x,z)=>inW(x,z)?MAGIC[CMAP[col(x,z)]-1]:undefined;

/* ---------- Aufbau ---------- */
function magicCaves(){
  MAGIC=[];CMAP.fill(0);CAVES=[];CAVER.clear();
  const l=PARCELS.filter(p=>p>8).map(p=>{const[a,c]=pxz(p);return[hash(a*7,c*11,91),a*P+8,c*P+8]}).sort((a,b)=>a[0]-b[0]).map(q=>[q[1],q[2]]);l.unshift([36,11]);
  for(const[x,z]of l){if(MAGIC.length>=CAVEN.length)break;const R=14+(hash(x,z,92)*4|0);if(Math.min(x+OFF,z+OFF,N-OFF-1-x,N-OFF-1-z)<R+5||MAGIC.some(m=>Math.hypot(m.x-x,m.z-z)<42))continue;
    const k=MAGIC.length;MAGIC.push({x,z,R,k,n:CAVEN[k],c:PALS[k%PALS.length],i:idx(x,CAVE,z)});dig(MAGIC[k])}}
function dig(m){
  const{x:X,z:Z,R,k}=m,L=R+5,floor=[],F0=CAVE-1;
  for(let a=-L;a<=L;a++)for(let c=-L;c<=L;c++){const x=X+a,z=Z+c;CMAP[col(x,z)]=k+1;
    const r=Math.hypot(a,c)/(R*(.8+.34*noise(x,z,7,61)));if(r>=1)continue;
    const f=F0+Math.max(0,Math.round(noise(x,z,6,62)*4.4-1.9+2.4*r**7)),top=Math.min(0,GH[col(x,z)]-5,Math.round(F0+3+9.2*(1-r*r)**.42+noise(x,z,4,63)*3-2));if(top-f<2)continue;
    const pond=f===F0&&noise(x,z,6,64)>.62&&r<.8;
    for(let y=f+1;y<=top;y++)W[idx(x,y,z)]=0;W[idx(x,f,z)]=pond?B.water:B.moss;if(noise(x,z,3,65)>.6)W[idx(x,top+1,z)]=B.moss;
    if(!pond)floor.push([hash(x,z,66),x,z,f+1,top,r]);else floor.push([2,x,z,f+1,top,r])}
  floor.sort((a,b)=>a[0]-b[0]);
  // Bäume und Riesenpilze, jede Höhle hat ihre eigene Mischung
  const trees=[];for(const[h,x,z,y,top,r]of floor){if(h>1||trees.length>=17)break;const air=top-y+1;if(air<6||r>.86||Math.hypot(x-X,z-Z)<3||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<4.1))continue;
    const n=Math.min(air-2,3+(hash(x,z,67)*4|0)),b=GT[(k*3+(hash(z,x,68)*(trees.length<8?8:5)|0))%GT.length];trees.push([x,z]);W[idx(x,y,z)]=b;for(let q=1;q<n;q++)W[idx(x,y+q,z)]=B.gstem}
  // Kristalle am Rand
  let g=0;const want=2+(hash(X,Z,69)<.5);for(const[h,x,z,y,,r]of floor)if(h<1&&r>.55&&!W[idx(x,y,z)]&&g<want+5){W[idx(x,y,z)]=B.crystal;g++}
  for(const[h,x,z,y,top]of floor){const u=hash(x,z,70),v=hash(z,x,71),i=idx(x,y,z),j=idx(x,top,z);
    if(h<1&&!W[i]&&u<.36&&Math.hypot(x-X,z-Z)>1.5)W[i]=PL[(k*3+(v*(noise(x,z,5,72)>.5?10:4)|0))%PL.length];
    if(top-y>2&&!W[j]&&hash(x,z,73)<.2)W[j]=HG[(k+(hash(z,x,74)*(noise(x,z,5,75)>.45?6:3)|0))%HG.length]}
  hideGems(X,Z,L,CAVE+5,R+4);   // viele Diamanten, aber alle hinter dem ersten Block
  CAVES.push(m.i);CAVER.set(m.i,R)}

/* ---------- Licht ---------- */
// Bäume und manche Pflanzen färben ihre Umgebung. Gerechnet wird je Höhle einmal, wenn sie zum ersten Mal gezeichnet wird.
const LH=15, hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const colOf=(x,z,s=0)=>{const m=caveAt(x,z),c=m?m.c:PALS[hash(x,z,80)*PALS.length|0];return c[(hash(x,z,81)*4+s|0)%4]};
function caveLight(m){
  const L=m.R+5,w=2*L+1,A=new Float32Array(w*w*LH*3),am=hex(m.c[2]),am2=hex(m.c[0]);m.L=L;m.w=w;m.glit=[];
  for(let y=0;y<LH;y++)for(let c=0;c<w;c++)for(let a=0;a<w;a++){const o=((y*w+c)*w+a)*3,q=.3*Math.max(0,1-Math.max(0,Math.hypot(a-L,c-L)-m.R*.8)/(L-m.R*.8)),k=noise(m.x+a,m.z+c,9,82);for(let i=0;i<3;i++)A[o+i]=q*(am[i]*(1-k)+am2[i]*k)}
  for(let c=0;c<w;c++)for(let a=0;a<w;a++)for(let y=0;y<LH;y++){const x=m.x+a-L,z=m.z+c-L,b=W[idx(x,y-DEEP,z)];if(b<B.gtWillow||b>B.hJelly)continue;
    const t=GT.includes(b);if(t){let h=1;while(at(x,y-DEEP+h,z)===B.gstem)h++;m.glit.push([x+.5,y-DEEP+h,z+.5,2,h])}else{if(hash(x,z,83)<.5)m.glit.push([x+.5,y-DEEP+(HANG.has(b)?-.6:.6),z+.5,.5,1]);if(hash(x,z,84)>.4)continue}
    const C=hex(colOf(x,z)),r=t?9:4.5,q=t?.95:.6,Y=t?y+3:HANG.has(b)?y-1:y,e=Math.ceil(r);
    for(let v=Math.max(0,Y-e);v<=Math.min(LH-1,Y+e);v++)for(let d=Math.max(0,c-e);d<=Math.min(w-1,c+e);d++)for(let u=Math.max(0,a-e);u<=Math.min(w-1,a+e);u++){const s=1-Math.hypot(u-a,v-Y,d-c)/r;if(s>0){const o=((v*w+d)*w+u)*3,p=s*s*q;A[o]+=C[0]*p;A[o+1]+=C[1]*p;A[o+2]+=C[2]*p}}}
  return m.A=A}
// Für lightAt: farbiges Höhlenlicht dazurechnen
function addCave(o,x,y,z){const m=MAGIC[CMAP[col(x,z)]-1];if(!m)return;const A=m.A||caveLight(m),i=(((y+DEEP)*m.w+z-m.z+m.L)*m.w+x-m.x+m.L)*3;o[1]+=A[i];o[2]+=A[i+1];o[3]+=A[i+2]}

/* ---------- Formen ---------- */
const withIdx=g=>{if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);return g};
Object.assign(GEO,{trunk:new THREE.CylinderGeometry(.92,1,1,10,1,true),bead:new THREE.SphereGeometry(1,6,4),stick:new THREE.CylinderGeometry(.75,1,1,5,1,true),dome:new THREE.SphereGeometry(1,14,5,0,Math.PI*2,0,Math.PI/2),oct:withIdx(new THREE.OctahedronGeometry(1,0)),disc:new THREE.CylinderGeometry(1,.7,1,14)});
const lit_=(m,k,r=0)=>{m.sky=.35;m.glow=[k,k,k,r]};
function tube(m,c,a,b,w){const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],L=Math.hypot(X,Y,Z)||1;m.add(w>.1?'trunk':'stick',c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,L*1.06,w,Math.atan2(Z,Y),-Math.asin(Math.max(-1,Math.min(1,X/L))))}
function path_(m,c,l,w,e=w){for(let i=1;i<l.length;i++)tube(m,c,l[i-1],l[i],w+(e-w)*i/l.length)}
const mixC=(a,b,k)=>'#'+new THREE.Color(a).lerp(_c2.set(b),k).getHexString(), _c2=new THREE.Color;
function capS(m,c,s,x,y,z,r,h,n=9,seed=0){   // Pilzhut mit leuchtenden Lamellen und Punkten
  lit_(m,1.05);m.add('dome',c,x,y,z,r,h,r);lit_(m,1.5);m.add('disc',s,x,y-.04*r,z,r*.93,.1*r,r*.93);
  for(let i=0;i<n;i++){const a=i*2.4+seed,q=r*(.25+.62*((i*.618)%1)),Y=h*Math.sqrt(1-(q/r)**2);m.add('bead','#ffffff',x+Math.cos(a)*q,y+Y,z+Math.sin(a)*q,r*.09,r*.05,r*.09)}}
function magicTree(m,b,x,y,z){
  let h=1;while(at(x,y+h,z)===B.gstem)h++;const X=x+.5,Z=z+.5,r=hash(x,z,85),w0=r*6.3,c=[0,1,2,3].map(i=>colOf(x,z,i)),wood=['#54408c','#36528c','#7a3f86','#2f6f7e'][r*4|0],T=y+h;
  // Stamm mit leuchtenden Adern
  const trunk=(w,e,bend=.25)=>{const l=[];for(let i=0;i<=4;i++)l.push([X+Math.sin(i*.8+w0)*bend*(i/4),y+h*i/4,Z+Math.cos(i*.9+w0)*bend*(i/4)]);lit_(m,.75);path_(m,wood,l,w,e);m.add('cone',wood,X,y+.25,Z,w*1.8,.6,w*1.8);lit_(m,1.6);for(let i=0;i<7;i++){const k=(i+.5)/7,a=i*2.1+w0;m.add('bead',c[i%2],X+Math.sin(k*3.2+w0)*bend*k+Math.cos(a)*w*.9,y+h*k,Z+Math.cos(k*3.6+w0)*bend*k+Math.sin(a)*w*.9,.045,.1,.045)}return l[4]};
  if(b===B.gtWillow){const[tx,,tz]=trunk(.27,.18);lit_(m,.95);for(let i=0;i<4;i++)m.add('lo',i%2?c[0]:mixC(c[0],'#ffffff',.25),tx+Math.cos(i*1.57+w0)*.55*(i>0),T+.35+(i===0)*.35,tz+Math.sin(i*1.57+w0)*.55*(i>0),.8,.55,.8);
    for(let i=0;i<15;i++){const a=i*.42+w0,R=1.05+(i%3)*.32,L=(h-.6)*(.45+.4*hash(x,i,z)),l=[[tx+Math.cos(a)*.8,T+.45,tz+Math.sin(a)*.8]];for(let k=1;k<4;k++)l.push([tx+Math.cos(a)*R*(1+.08*k),T+.25-L*(k-1)/2,tz+Math.sin(a)*R*(1+.08*k)]);lit_(m,1.35);path_(m,c[i%2],l,.028);lit_(m,1.7);for(let k=1;k<4;k++)m.add('bead',i%3?c[1]:'#ffffff',...l[k],.06,.09,.06)}return}
  if(b===B.gtCrystal){const[tx,,tz]=trunk(.24,.12,.1);for(let i=0;i<9;i++){const a=i*2.4+w0,q=.45+.55*(i/9),Y=T-h*.42*(1-i/9),R=1.55*(1-.55*i/9),e=[tx+Math.cos(a)*R,Y+.55,tz+Math.sin(a)*R];lit_(m,.8);tube(m,wood,[tx*q+X*(1-q),Y-.1,tz*q+Z*(1-q)],e,.06);lit_(m,1.45);for(let k=0;k<4;k++)m.add('oct',k?c[(i+k)%3]:'#ffffff',e[0]+Math.cos(k*1.6+i)*.24*(k>0),e[1]+(k?.05:.22),e[2]+Math.sin(k*1.6+i)*.24*(k>0),.13,.34,.13,Math.sin(k*1.6+i)*.5*(k>0),-Math.cos(k*1.6+i)*.5*(k>0))}m.add('oct',c[0],tx,T+.7,tz,.24,.75,.24);return}
  if(b===B.gtRainbow){const[tx,,tz]=trunk(.28,.16);for(let i=0;i<8;i++){const a=i*.9+w0,R=i<6?1.05:.35,s=i<6?.62:.8;if(i%2)lit_(m,.2,1.2);else lit_(m,1.15);m.add('lo',i%2?'#ffffff':['#ff5c7c','#ffc93f','#5ce89a','#58b8ff'][i/2],tx+Math.cos(a)*R,T+(i<6?.25+(i%2)*.35:.95),tz+Math.sin(a)*R,s,s*.85,s)}lit_(m,.3,1.6);for(let i=0;i<9;i++){const a=i*.7+w0;m.add('bead','#ffffff',tx+Math.cos(a)*1.5,T-.25-(i%3)*.3,tz+Math.sin(a)*1.5,.08);}return}
  if(b===B.gtSpiral){const l=[];for(let i=0;i<=24;i++){const k=i/24,a=k*9+w0,R=.12+.42*Math.sin(k*3.1);l.push([X+Math.cos(a)*R,y+(h+.4)*k,Z+Math.sin(a)*R])}lit_(m,1);path_(m,mixC(wood,c[2],.55),l,.2,.09);lit_(m,1.6);for(let i=2;i<24;i+=2)m.add('bead',c[i%4],l[i][0]*1.0+Math.cos(i*2)*.2,l[i][1],l[i][2]+Math.sin(i*2)*.2,.08);
    for(let i=0;i<6;i++){const a=i*1.05+w0,p=l[24],q=[];for(let k=0;k<=6;k++){const u=k/6,s=.75*(1-u*.75),t=u*5.6;q.push([p[0]+Math.cos(a)*(.75*Math.min(1,u*3)+.42*Math.sin(t)*s),p[1]+.45-Math.cos(t)*.42*s-.1,p[2]+Math.sin(a)*(.75*Math.min(1,u*3)+.42*Math.sin(t)*s)])}lit_(m,1.2);path_(m,c[i%3],q,.07,.035);lit_(m,1.8);m.add('bead','#ffffff',...q[6],.09)}return}
  if(b===B.gtStar){const[tx,,tz]=trunk(.24,.14,.35);lit_(m,.62);m.add('dome',mixC(c[2],'#2a1c5c',.55),tx,T-.15,tz,2.1,1.05,2.1);m.add('disc',mixC(c[2],'#2a1c5c',.35),tx,T-.2,tz,2,.12,2);lit_(m,1.9);for(let i=0;i<30;i++){const a=i*2.4,q=2.02*Math.sqrt((i+.5)/30),Y=1.05*Math.sqrt(Math.max(0,1-(q/2.1)**2));m.add('oct',i%4?'#ffffff':c[1],tx+Math.cos(a)*q,T-.13+Y,tz+Math.sin(a)*q,.05+.04*(i%3))}
    for(let i=0;i<10;i++){const a=i*.63+w0,L=.35+.5*hash(i,x,z),q=1.1+(i%2)*.7;lit_(m,1.1);tube(m,c[0],[tx+Math.cos(a)*q,T-.2,tz+Math.sin(a)*q],[tx+Math.cos(a)*q,T-.2-L,tz+Math.sin(a)*q],.014);lit_(m,1.9);m.add('oct',c[i%2],tx+Math.cos(a)*q,T-.25-L,tz+Math.sin(a)*q,.09,.13,.09)}return}
  if(b===B.gtMush||b===B.gtTier){const s=mixC('#efe2ff',c[1],.25);lit_(m,.95);path_(m,s,[[X,y,Z],[X+Math.sin(w0)*.1,y+h*.5,Z],[X,T,Z]],.34,.24);m.add('cone',s,X,y+.2,Z,.52,.5,.52);
    if(b===B.gtMush){capS(m,c[0],c[1],X,T-.35,Z,1.75+.4*r,1.15,13,w0);lit_(m,1.2);m.add('disc',c[3],X,T-1,Z,.5,.08,.5)}
    else for(let i=0;i<3;i++){const k=i/2.3,Y=y+h*(.42+.58*k)-.2;capS(m,c[i],c[(i+1)%4],X+Math.cos(i*2+w0)*.12,Y,Z+Math.sin(i*2+w0)*.12,1.5-.38*i,.62,8,i+w0)}
    lit_(m,1.4);for(let i=0;i<4;i++){const a=i*1.6+w0;m.add('stick',s,X+Math.cos(a)*.62,y+.12,Z+Math.sin(a)*.62,.04,.26,.04);m.add('dome',c[i%2],X+Math.cos(a)*.62,y+.22,Z+Math.sin(a)*.62,.15,.13,.15)}return}
  // Federpalme
  const[tx,,tz]=trunk(.23,.15,.7);for(let i=0;i<9;i++){const a=i*.698+w0,l=[[tx,T,tz]];for(let k=1;k<5;k++){const u=k/4;l.push([tx+Math.cos(a)*1.95*u,T+.75*Math.sin(u*2.5)-.75*u*u,tz+Math.sin(a)*1.95*u])}lit_(m,1.15);path_(m,c[i%2],l,.05,.02);
    lit_(m,1.3);for(let k=1;k<5;k++)for(const s of[-1,1]){const w=a+s*1.15;m.add('blade',k%2?c[i%2]:c[3],l[k][0]+Math.cos(w)*.2,l[k][1]-.08,l[k][2]+Math.sin(w)*.2,.05,.5-.06*k,.03,Math.sin(w)*1.9,-Math.cos(w)*1.9)}lit_(m,1.9);m.add('bead','#ffffff',...l[4],.06)}
  lit_(m,1.6);for(let i=0;i<4;i++)m.add('bead',c[2],tx+Math.cos(i*1.6)*.2,T-.1,tz+Math.sin(i*1.6)*.2,.15)}
function magicPlant(m,b,x,y,z){
  const r=hash(x,z,3),X=x+.3+r*.4,Z=z+.3+hash(z,x,4)*.4,c=[0,1,2,3].map(i=>colOf(x,z,i)),w0=r*6.3,q=.85+.4*hash(x,z,86),cs=(a,d)=>[X+Math.cos(a)*d,Z+Math.sin(a)*d];
  if(b===B.mFern){for(let i=0;i<7;i++){const a=i*.9+w0,l=[0,.5,1].map(u=>[...cs(a,.42*u*q)]).map((p,k)=>[p[0],y+[0,.42,.36][k]*q,p[1]]);lit_(m,1.15);path_(m,i%2?c[0]:c[3],l,.035,.015);lit_(m,1.8);m.add('bead','#ffffff',...l[2],.028)}return}
  if(b===B.mBell){const l=[[X,y,Z],[X+.04,y+.45*q,Z],[X+.2,y+.72*q,Z+.05],[X+.38,y+.62*q,Z+.08]];lit_(m,1);path_(m,c[3],l,.03);for(const[k,s]of[[3,1],[2,.75]]){lit_(m,1.3);m.add('dome',c[0],l[k][0],l[k][1]-.16*s,l[k][2],.13*s,.2*s,.13*s);lit_(m,2);m.add('bead','#fffbd0',l[k][0],l[k][1]-.18*s,l[k][2],.045)}m.add('blade',c[3],X-.08,y+.15,Z,.05,.34,.03,0,.4);return}
  if(b===B.mSpiral){for(let i=0;i<3;i++){const[a,d]=cs(i*2.1+w0,.12),t=(.45+.2*i)*q,l=[[a,y,d]];for(let k=0;k<=6;k++){const u=k*.95,s=.13*(1-k/8);l.push([a+Math.sin(u)*s*Math.cos(i*2.1),y+t+s-Math.cos(u)*s,d+Math.sin(u)*s*Math.sin(i*2.1)])}lit_(m,1.35);path_(m,c[i%3],l,.032,.02)}return}
  if(b===B.mCoral){for(let i=0;i<5;i++){const a=i*1.26+w0,[e,f]=cs(a,.17*q),t=y+(.32+.1*(i%2))*q;lit_(m,1.15);tube(m,c[1],[X,y,Z],[e,t,f],.045);for(const s of[-.5,.5]){const[g,h]=cs(a+s,.3*q),u=t+.2*q;tube(m,c[1],[e,t,f],[g,u,h],.03);lit_(m,1.8);m.add('bead',c[0],g,u,h,.045);lit_(m,1.15)}}return}
  if(b===B.mPuff){for(let i=0;i<4;i++){const[a,d]=cs(i*1.6+w0,i?.2:0),t=y+(i?.28+.07*i:.62)*q;lit_(m,.9);tube(m,c[3],[X,y,Z],[a,t,d],.018);lit_(m,1.5);m.add('lo',c[i%2],a,t,d,i?.09:.15)}return}
  if(b===B.mStar){for(let j=0;j<2;j++){const[a,d]=cs(w0+j*3,.13),t=y+(.3+.2*j)*q;lit_(m,.9);tube(m,c[3],[a,y,d],[a,t,d],.02);lit_(m,1.45);for(let i=0;i<6;i++){const u=i*1.047+j;m.add('blade',c[j],a+Math.cos(u)*.11,t+.02,d+Math.sin(u)*.11,.05,.2,.03,Math.sin(u)*1.4,-Math.cos(u)*1.4)}lit_(m,2);m.add('bead','#fff6b0',a,t+.03,d,.05)}return}
  if(b===B.mGrass){lit_(m,1.25);for(let i=0;i<9;i++){const[a,d]=cs(i*2.4,.05*i**.7*1.2),t=(.3+.3*hash(i,x,z))*q;m.add('blade',i%3?c[0]:c[1],a,y+t/2,d,.03,t,.02,Math.sin(i*2.4)*.25,-Math.cos(i*2.4)*.25)}return}
  if(b===B.sBlue){for(let i=0;i<4;i++){const[a,d]=cs(i*1.9+w0,i?.2:0),s=(i?.55+.1*i:1)*q;lit_(m,1);m.add('stick','#e6e9ff',a,y+.17*s,d,.045*s,.36*s,.045*s);capS(m,c[0],c[1],a,y+.33*s,d,.19*s,.14*s,i?0:5,i)}return}
  if(b===B.sPink){for(let i=0;i<3;i++){const[a,d]=cs(i*2.1+w0,.14),s=(.7+.22*i)*q;lit_(m,1);m.add('stick','#ffe6f6',a,y+.25*s,d,.03,.5*s,.03);lit_(m,1.35);m.add('cone',c[1],a,y+.62*s,d,.13*s,.42*s,.13*s);lit_(m,1.9);m.add('bead','#ffffff',a,y+.85*s,d,.03)}return}
  lit_(m,1);m.add('stick','#fff0dc',X,y+.2*q,Z,.09,.42*q,.09);for(let i=0;i<4;i++){lit_(m,1.1+.15*i);m.add('dome',i%2?'#fff4e0':c[1],X,y+(.36+.075*i)*q,Z,(.32-.07*i)*q,.13*q,(.32-.07*i)*q)}   // Ringelpilz
}
// Länge einer Hängepflanze: so weit, wie darunter Luft ist
function hangLen(x,y,z){let n=1;while(n<6&&!at(x,y-n,z))n++;return Math.max(.7,Math.min(n-.25,1.1+hash(x,z,87)*3.6))}
function magicHang(m,b,x,y,z){
  const L=hangLen(x,y,z),X=x+.5,Z=z+.5,Y=y+1,r=hash(x,z,88),w0=r*6.3,c=[0,1,2,3].map(i=>colOf(x,z,i));
  if(b===B.hVine){for(let i=0;i<3;i++){const a=i*2.1+w0,l=[],t=L*(1-.22*i),n=4;for(let k=0;k<=n;k++)l.push([X+Math.cos(a)*.16+Math.sin(k*1.4+a)*.07,Y-t*k/n,Z+Math.sin(a)*.16+Math.cos(k*1.7+a)*.07]);lit_(m,1.2);path_(m,c[i%2],l,.028);for(let k=1;k<=n;k++)for(const s of[-1,1])m.add('bead',k%2?c[0]:c[3],l[k][0]+s*.08*Math.cos(k+a),l[k][1],l[k][2]+s*.08*Math.sin(k+a),.07,.025,.045)}return}
  if(b===B.hBell){lit_(m,1);tube(m,c[3],[X,Y,Z],[X,Y-L,Z],.022);const n=Math.max(2,Math.round(L*1.8));for(let i=0;i<n;i++){const a=i*2.4+w0,d=i===n-1?0:.17,e=Y-L*(i+1)/n,p=X+Math.cos(a)*d,q=Z+Math.sin(a)*d;lit_(m,1.35);if(d)tube(m,c[3],[X,e+.12,Z],[p,e+.06,q],.014);m.add('dome',c[i%2],p,e-.14,q,.11,.2,.11);lit_(m,2);m.add('bead','#ffffff',p,e-.16,q,.035)}return}
  if(b===B.hStar){for(let i=0;i<4;i++){const a=i*1.6+w0,t=L*(.5+.5*hash(i,x,z)),p=X+Math.cos(a)*.24,q=Z+Math.sin(a)*.24;lit_(m,.9);tube(m,'#cfd8ff',[p,Y,q],[p,Y-t,q],.008);lit_(m,1.9);const n=Math.max(1,Math.round(t*1.4));for(let k=1;k<=n;k++)m.add('oct',k%2?c[i%4]:'#ffffff',p,Y-t*k/n,q,.065,.095,.065)}return}
  if(b===B.hMoss){for(let i=0;i<10;i++){const a=i*2.4+w0,d=.36*Math.sqrt(i/10),t=L*(.55+.45*hash(i,z,x));lit_(m,1+.05*(i%4));m.add('blade',i%3?c[0]:c[2],X+Math.cos(a)*d,Y-t/2,Z+Math.sin(a)*d,.05,t,.025,Math.PI,0,a);if(i%3===0){lit_(m,1.9);m.add('bead','#ffffff',X+Math.cos(a)*d,Y-t,Z+Math.sin(a)*d,.025)}}return}
  if(b===B.hFruit){for(let i=0;i<2;i++){const a=i*3+w0,t=Math.max(.45,L*(i?.55:.85)-.2),p=X+Math.cos(a)*.16,q=Z+Math.sin(a)*.16;lit_(m,1);tube(m,c[3],[X,Y,Z],[p,Y-t,q],.022);lit_(m,1.45);m.add('lo',c[1+i],p,Y-t-.17,q,.18,.21,.18);lit_(m,2);m.add('bead','#fff3b8',p,Y-t-.37,q,.06,.05,.06);for(const s of[0,2,4])m.add('blade',c[3],p+Math.cos(s+a)*.1,Y-t+.04,q+Math.sin(s+a)*.1,.05,.18,.02,Math.sin(s+a),-Math.cos(s+a))}return}
  const t=Math.max(.3,L*.45);lit_(m,.9);tube(m,c[2],[X,Y,Z],[X,Y-t,Z],.015);lit_(m,1.3);m.add('dome',c[0],X,Y-t-.22,Z,.3,.26,.3);m.add('disc',c[1],X,Y-t-.23,Z,.27,.05,.27);   // Quallenblume
  for(let i=0;i<7;i++){const a=i*.9+w0,d=.2,e=Y-t-.24,l=[0,1,2].map(k=>[X+Math.cos(a)*d+Math.sin(k*2+i)*.05,e-Math.min(.9,L-t)*(.6+.4*(i%2))*k/2,Z+Math.sin(a)*d+Math.cos(k*2+i)*.05]);lit_(m,1.4);path_(m,c[i%2?1:3],l,.022,.01)}
}

/* ---------- Fällen und Pflücken ---------- */
const gBase=(x,y,z)=>{while(at(x,y,z)===B.gstem)y--;return y};
function magicFell(x,y,z){y=gBase(x,y,z);if(!GT.includes(at(x,y,z)))return;let h=0;do{set(x,y+h,z,0);if(h%2===0)burst(x,y+h,z,B.moss,4);h++}while(at(x,y+h,z)===B.gstem);give('gwood',h+1,[x+.5,y+1.4,z+.5]);addXP(4);snd('pop');const m=caveAt(x,z);if(m){m.A=null;for(const a of[-9,0,9])for(const c of[-9,0,9])if(inW(x+a,z+c))dirty.add(parcel(x+a,z+c))}}

/* ---------- Funkeln, Dunst, Entdecken ---------- */
const SPK=low()?200:260, spk=(()=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(SPK*3),3));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(SPK*3),3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({map:halo.material.map,size:.2,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));o.frustumCulled=false;o.visible=false;scene.add(o);return o})();
const spks=[...Array(SPK)].map((_,i)=>({c:[1,1,1],p:Math.random()*6.3,s:1.2+Math.random()*2.6,free:i%5<2,x:0,y:-99,z:0}));
let mist=0,spkT=0,spkI=0;const mistC=new THREE.Color,MD=new THREE.Color('#0d0826');
function spkPlace(s,m){
  if(s.free){s.x=F.x+(Math.random()-.5)*22;s.z=F.z+(Math.random()-.5)*22;s.y=CAVE+Math.random()*8;s.c=hex(m.c[Math.random()*4|0])}
  else{let g=null;for(let n=0;n<9;n++){const q=m.glit[Math.random()*m.glit.length|0];if(q&&Math.hypot(q[0]-F.x,q[2]-F.z)<20){g=q;break}}if(!g){s.y=-99;return}
    const a=Math.random()*6.3,d=g[3]*Math.sqrt(Math.random());s.x=g[0]+Math.cos(a)*d;s.z=g[2]+Math.sin(a)*d;s.y=g[1]+(g[3]>1?.9-Math.random()*Math.min(3,g[4]):(Math.random()-.5)*.6);s.c=Math.random()<.5?[1,1,1]:hex(m.c[Math.random()*4|0])}}
let deepT=0;
function magicTick(dt,t){
  if(deepOn()&&++deepT>5&&!dirty.size){deepT=0;let q=null,d=99;for(const[p,c]of chunks)if(!c.deep){const v=away(p,F.x,F.z);if(v<d){d=v;q=p}}if(q!=null)dirty.add(q)}
  const m=fp&&below?caveAt(Math.floor(F.x),Math.floor(F.z)):null,in_=m&&F.y<1&&Math.hypot(F.x-m.x,F.z-m.z)<m.R+2;
  mist+=((in_?1:0)-mist)*Math.min(1,dt*1.5);if(!in_&&mist<.01)mist=0;
  // Unten ist die Oberfläche unsichtbar und oben die Höhle, außer ein offener Schacht verbindet beide
  for(const c of chunks.values()){c[4].visible=c[5].visible=c[6].visible=below||!!c.open;c[2].visible=c[3].visible=!in_||!!c.open}skyG.visible=mist<.5;
  if(mist>.01){if(m)mistC.set(m.c[2]).lerp(MD,.72);scene.fog.color.lerp(mistC,mist);scene.background.copy(scene.fog.color);scene.fog.near+=(6-scene.fog.near)*mist;scene.fog.far+=(40-scene.fog.far)*mist}
  if(in_&&!S.stats['magie:'+m.i]&&Math.hypot(F.x-m.x,F.z-m.z)<m.R*.9&&[1,2,3].every(k=>!at(Math.floor(F.x),Math.floor(F.y+k),Math.floor(F.z)))&&$('#shade').hidden){S.stats['magie:'+m.i]=1;S.stats['funkel:'+m.i]=1;stat('hoehle');addXP(80);snd('level');tip(`Eine andere Welt! Du hast die Höhle „${m.n}“ entdeckt.`)}
  spk.visible=!!in_;if(!in_)return;if(!m.A)caveLight(m);
  const P_=spk.geometry.attributes.position,C_=spk.geometry.attributes.color;
  for(let n=0;n<6;n++){const s=spks[spkI++%SPK];if(s.y<-50||Math.hypot(s.x-F.x,s.z-F.z)>20||Math.random()<.02)spkPlace(s,m)}
  spks.forEach((s,i)=>{let v=Math.sin(t*.001*s.s+s.p);if(s.free){s.x+=Math.sin(t*.0004+s.p)*dt*.3;s.z+=Math.cos(t*.0005+s.p*2)*dt*.3;s.y+=Math.sin(t*.0006+s.p*3)*dt*.25;v=.35+.35*v}else v=Math.max(0,v)**6*1.5;P_.array.set([s.x,s.y,s.z],i*3);C_.array.set([s.c[0]*v,s.c[1]*v,s.c[2]*v],i*3)});P_.needsUpdate=C_.needsUpdate=true}
