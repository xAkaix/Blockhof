// Magische Höhlen: riesige Hohlräume tief unter der Erde mit Glitzerbäumen, Leuchtpilzen und Pflanzen, die von der Decke hängen
// MAGIC = {x, z, R, n: Name, c: Farben, i: Zelle der Mitte}. Alles steht als normaler Block in der Welt, nur Licht und Funkeln kommen dazu.
const PALS=[['#35f0ff','#ff48d6','#8f5bff','#5dff9b'],['#ff5ea8','#ffb23d','#b365ff','#4de1ff'],['#6dffa8','#2fd0ff','#e2ff52','#ff70ee'],['#a07fff','#5ce4ff','#ffe9ff','#ff7fcb'],['#ff8436','#ffd83d','#ff4775','#6fefff'],['#4a86ff','#35ffcb','#c974ff','#ff63c0']];
const CAVEN=['Neonwald','Pilzreich','Sternengrotte','Kristallhain','Feuergarten','Korallentiefe','Mondgarten','Regenbogenhalle','Traumwald','Nordlichtsaal','Feengrotte'];
const GT=[B.gtWillow,B.gtCrystal,B.gtRainbow,B.gtSpiral,B.gtStar,B.gtMush,B.gtTier,B.gtPalm], PL=[...MAGF], HG=[...HANG];
let MAGIC=[];const CMAP=new Uint8Array(N*N*2);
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
  growLake(floor,trees,X,Z);growFalls(m,floor,trees);
  hideGems(X,Z,L,CAVE+5,R+4);   // viele Diamanten, aber alle hinter dem ersten Block
  CAVES.push(m.i);CAVER.set(m.i,R)}

// Zu kleine Seen wachsen rund um ihre Mitte, damit es in jeder Höhle einen richtigen See gibt
function growLake(floor,trees,X,Z){
  const Y=CAVE-1,l=floor.filter(q=>q[3]===CAVE&&q[5]<.86),wet=l.filter(q=>q[0]>1),want=48;if(wet.length>=want)return;
  const ok=l.filter(q=>q[0]<=1&&Math.hypot(q[1]-X,q[2]-Z)>2&&!trees.some(t=>Math.hypot(t[0]-q[1],t[1]-q[2])<1.6));
  let c=null,most=-1;for(const p of l){let n=0;for(const q of ok)if(Math.hypot(q[1]-p[1],q[2]-p[2])<4.2)n++;for(const q of wet)if(Math.hypot(q[1]-p[1],q[2]-p[2])<4.2)n+=1.5;if(n>most){most=n;c=p}}if(!c)return;
  const D=q=>Math.hypot(q[1]-c[1],q[2]-c[2])+noise(q[1],q[2],3,69)*1.6;ok.sort((a,b)=>D(a)-D(b));
  for(const[,x,z]of ok.slice(0,want-wet.length)){W[idx(x,Y,z)]=B.water;const b=W[idx(x,Y+1,z)];if(b&&!HANG.has(b))W[idx(x,Y+1,z)]=0}}

// Wasserfälle: eine Felswand am Ufer mit einer Quelle darin. f = {x,z: Mitte der Kante, d: Richtung zum See, y: Höhe der Quelle}
function growFalls(m,floor,trees){
  m.falls=[];const Y=CAVE-1,M=new Map(floor.map(q=>[q[1]+','+q[2],q])),wet=(x,z)=>inW(x,z)&&W[idx(x,Y,z)]===B.water,n=floor.filter(q=>q[3]===CAVE&&wet(q[1],q[2])).length,l=[];
  for(const[,x,z]of floor)for(const d of[[1,0],[-1,0],[0,1],[0,-1]]){const c=(o,s)=>[x+d[0]*o+d[1]*s,z+d[1]*o+d[0]*s];let ok=!wet(x,z),top=9,see_=0,wall=0;
    for(let s=-1;s<2&&ok;s++)for(let o=1;o<3;o++)if(!wet(...c(o,s)))ok=false;if(!ok||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<3.3))continue;
    for(let s=-1;s<2;s++){top=Math.min(top,M.get(c(1,s)+'')[4]);if(!M.has(c(-2,s)+''))wall++;for(let o=3;o<6;o++)see_+=wet(...c(o,s))}
    const y=Math.min(Y+7,top-1);if(y<Y+4||Math.hypot(x-m.x,z-m.z)<4)continue;l.push([y*2.2+see_+wall*2+hash(x,z,130)*2,x,z,d,y])}
  l.sort((a,b)=>b[0]-a[0]);
  for(const[,x,z,d,y]of l){if(m.falls.length>=(n>80?2:1))break;if(m.falls.some(f=>Math.hypot(f.x-x,f.z-z)<8))continue;
    const c=(o,s)=>[x+d[0]*o+d[1]*s,z+d[1]*o+d[0]*s];let free_=true;for(let s=-1;s<2;s++)for(let o=1;o<3;o++)if(!wet(...c(o,s)))free_=false;if(!free_)continue;
    const fill=(o,s,a,b)=>{const[u,v]=c(o,s);for(let k=a;k<=b;k++)if(inW(u,v)){const i=idx(u,k,v),e=W[i];if(!e||e===B.water||e===B.moss||e===B.crystal||MAGF.has(e)||HANG.has(e))W[i]=noise(u+k,v-k,3,131)>.6?B.moss:B.stone}},T_=(o,s)=>M.get(c(o,s)+'')?.[4]??y+1;
    for(let s=-2;s<3;s++){const t=T_(0,s);fill(-1,s,Y,T_(-1,s));if(Math.abs(s)===2){fill(0,s,Y,t-y<4?t:y+1+(hash(x+s,z,132)*2|0));continue}
      fill(0,s,Y,y-1);fill(0,s,y+2,t);for(const k of[0,1])W[idx(...(([u,v])=>[u,y+k,v])(c(0,s)))]=0;
      fill(-2,s,Y,Math.min(T_(-2,s),y+(hash(x,z+s,133)*3|0)));const[u,v]=c(1,s),h=M.get(u+','+v)[4];if(HANG.has(W[idx(u,h,v)]))W[idx(u,h,v)]=0}
    m.falls.push({x,z,d,y})}}

/* ---------- Licht ---------- */
// Bäume und manche Pflanzen färben ihre Umgebung. Gerechnet wird je Höhle einmal, wenn sie zum ersten Mal gezeichnet wird.
const LH=15, hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const colOf=(x,z,s=0)=>{const m=caveAt(x,z),c=m?m.c:PALS[hash(x,z,80)*PALS.length|0];return c[(hash(x,z,81)*4+s|0)%4]};
function caveLight(m){
  const L=m.R+5,w=2*L+1,A=new Float32Array(w*w*LH*3),am=hex(m.c[2]),am2=hex(m.c[0]);m.L=L;m.w=w;m.glit=[];
  for(let y=0;y<LH;y++)for(let c=0;c<w;c++)for(let a=0;a<w;a++){const o=((y*w+c)*w+a)*3,q=.3*Math.max(0,1-Math.max(0,Math.hypot(a-L,c-L)-m.R*.8)/(L-m.R*.8)),k=noise(m.x+a,m.z+c,9,82);for(let i=0;i<3;i++)A[o+i]=q*(am[i]*(1-k)+am2[i]*k)}
  for(let c=0;c<w;c++)for(let a=0;a<w;a++)for(let y=0;y<LH;y++){const x=m.x+a-L,z=m.z+c-L,b=W[idx(x,y-DEEP,z)];
    if(b===B.water)for(let v=y;v<Math.min(LH,y+5);v++)for(let d=Math.max(0,c-4);d<=Math.min(w-1,c+4);d++)for(let u=Math.max(0,a-4);u<=Math.min(w-1,a+4);u++){const s=1-Math.hypot(u-a,v-y,d-c)/5;if(s>0){const o=((v*w+d)*w+u)*3;A[o]+=.004*s;A[o+1]+=.05*s*s;A[o+2]+=.085*s*s}}   // der See leuchtet blau
    if(b<B.gtWillow||b>B.hJelly)continue;
    const t=GT.includes(b);if(t){let h=1;while(at(x,y-DEEP+h,z)===B.gstem)h++;m.glit.push([x+.5,y-DEEP+h,z+.5,2,h])}else{if(hash(x,z,83)<.5)m.glit.push([x+.5,y-DEEP+(HANG.has(b)?-.6:.6),z+.5,.5,1]);if(hash(x,z,84)>.4)continue}
    const C=hex(colOf(x,z)),r=t?9:4.5,q=t?.95:.6,Y=t?y+3:HANG.has(b)?y-1:y,e=Math.ceil(r);
    for(let v=Math.max(0,Y-e);v<=Math.min(LH-1,Y+e);v++)for(let d=Math.max(0,c-e);d<=Math.min(w-1,c+e);d++)for(let u=Math.max(0,a-e);u<=Math.min(w-1,a+e);u++){const s=1-Math.hypot(u-a,v-Y,d-c)/r;if(s>0){const o=((v*w+d)*w+u)*3,p=s*s*q;A[o]+=C[0]*p;A[o+1]+=C[1]*p;A[o+2]+=C[2]*p}}}
  // Wasserfälle schimmern
  for(const f of m.falls)for(let y=f.y;y>=CAVE;y-=2){const a0=f.x+f.d[0]-m.x+L,c0=f.z+f.d[1]-m.z+L,Y=y+DEEP;for(let v=Math.max(0,Y-4);v<=Math.min(LH-1,Y+4);v++)for(let d=Math.max(0,c0-4);d<=Math.min(w-1,c0+4);d++)for(let u=Math.max(0,a0-4);u<=Math.min(w-1,a0+4);u++){const s=1-Math.hypot(u-a0,v-Y,d-c0)/5;if(s>0){const o=((v*w+d)*w+u)*3;A[o]+=.06*s*s;A[o+1]+=.3*s*s;A[o+2]+=.42*s*s}}}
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

/* ---------- Leuchtseen: Wasser mit leuchtendem Plankton, wiegende Algen und bunte Fische ---------- */
// Wie Meeresleuchten: am Ufer und überall, wo sich etwas bewegt, leuchtet das Wasser stärker
const LTOP=CAVE-1+.86, LBED=CAVE-1+.015, RIPN=8, LU={uT:{value:0},uRip:{value:[...Array(RIPN)].map(()=>new THREE.Vector4(0,0,-99,0))},uFog:{value:new THREE.Color},uFar:{value:new THREE.Vector2(6,40)},uPx:{value:400},uFall:{value:[new THREE.Vector4(0,-999,0,0),new THREE.Vector4(0,-999,0,0)]}};
const LGL=`uniform float uT;uniform vec3 uFog;uniform vec2 uFar;varying vec3 vP;varying float vS;
float net(vec2 p,float t){p+=.55*sin(p.yx*1.1+vec2(t*.5,-t*.4));p+=.3*sin(p.yx*2.3+vec2(-t*.7,t*.6));float a=abs(sin(p.x*1.5+t*.2)+sin(p.y*1.7-t*.25)),b=abs(sin((p.x+p.y)*1.3-t*.3)+cos((p.x-p.y)*1.2+t*.2));return pow(max(0.,1.-a*.8),4.)+.7*pow(max(0.,1.-b*.8),4.);}
float rnd(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec3 haze(vec3 c){return mix(c,uFog,.75*smoothstep(uFar.x,uFar.y,distance(vP,cameraPosition)));}`;
const lakeMat=(v,f,o={})=>new THREE.ShaderMaterial({uniforms:LU,vertexShader:v,fragmentShader:LGL+f,...o});
const LV=`attribute float sh;varying vec3 vP;varying float vS;void main(){vP=position;vS=sh;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const matLake=lakeMat(LV,`uniform vec4 uRip[${RIPN}];uniform vec4 uFall[2];
  float blub(vec2 p,float s){p*=s;vec2 c=floor(p);float o=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 e=c+vec2(float(i),float(j));float h=rnd(e+s),a=fract(uT*(.55+.6*h)+h*9.),r=.12+.38*a;float d=length(p-e-.5-.35*vec2(sin(h*40.),cos(h*31.)));o=max(o,(smoothstep(.1,0.,abs(d-r))+.35*step(d,r))*(1.-smoothstep(.8,1.,a)));}return o;}
  void main(){vec2 p=vP.xz;float n=net(p,uT),g=.42*n;
  float w=vS+.16*sin(uT*1.1+p.x*1.7+p.y*1.3);g+=.75*exp(-w*w*9.)+.2*exp(-vS*1.4);
  for(int k=0;k<2;k++){vec2 q=p*(k==0?4.:7.)+vec2(uT*.09,uT*.06)*(k==0?1.:-1.),c=floor(q);float h=rnd(c+float(k)*17.);vec2 o=vec2(.25+.5*rnd(c+3.1),.25+.5*rnd(c+7.7));g+=step(.6,h)*smoothstep(.17,0.,length(q-c-o))*max(0.,.35+.65*sin(uT*(1.+2.*h)+h*40.))*1.3;}
  for(int i=0;i<${RIPN};i++){float a=uT-uRip[i].z;if(a<0.||a>3.)continue;float d=distance(p,uRip[i].xy),e=(d-a*1.25)/.13;g+=uRip[i].w*exp(-a*1.5)*(1.1*exp(-e*e)+.5*exp(-d*d*2.2));}
  float foam=0.;for(int i=0;i<2;i++){vec2 q=p-uFall[i].xy,u=uFall[i].zw;float L=length(u);if(L<.01||dot(q,q)>40.)continue;u/=L;float d=length(q-u*clamp(dot(q,u),-L,L));
    foam+=exp(-d*d*2.4)*(.7+.6*blub(p,3.2))+exp(-d*1.7)*.75*blub(p+4.,5.);g+=.34*max(0.,sin(d*6.5-uT*5.))*exp(-d*.75);}
  g=max(g,0.);vec3 V=normalize(cameraPosition-vP);float fr=pow(1.-abs(V.y),3.);
  vec3 c=vec3(.01,.13,.5)+vec3(.02,.2,.3)*fr+vec3(.04,.62,1.)*min(g,1.3)+vec3(.55,.5,.2)*max(0.,g-.8);
  foam=min(foam,1.15);c=mix(c,vec3(.78,.96,1.),min(1.,foam*.85));gl_FragColor=vec4(haze(c),clamp(.13+.3*fr+.55*g+foam*.8,0.,.95));}`,{transparent:true,depthWrite:false,side:THREE.DoubleSide});
const matBed=lakeMat(LV,`void main(){float n=net(vP.xz*1.25+3.,uT*.8);vec3 c=mix(vec3(.02,.3,.62),vec3(.01,.1,.4),smoothstep(0.,1.6,vS))+vec3(.03,.4,.6)*n*.55;gl_FragColor=vec4(haze(c),1.);}`);
const matAlga=lakeMat(`uniform float uT;attribute vec4 al;attribute vec3 color;varying vec3 vP;varying float vS;varying vec3 vC;void main(){vec3 p=position;float k=al.x*al.x*al.z;p.x+=sin(uT*1.1+al.y+al.x*2.2)*.17*k;p.z+=cos(uT*.9+al.y*1.7+al.x*1.8)*.14*k;vP=p;vS=al.x+al.w*.001;vC=color;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `varying vec3 vC;void main(){float d=smoothstep(.32,.0,abs(fract(vS*5.)-.5)),p=.5+.5*sin(uT*1.6-vS*5.+vP.x*2.+vP.z);vec3 c=vC*(.6+.85*vS+.4*p*vS)+vec3(.55,.7,.6)*d*vS*(.25+.45*p);gl_FragColor=vec4(haze(c),1.);}`,{side:THREE.DoubleSide});
// Wasserfall: v = Fallzeit, damit das Wasser nach unten immer schneller wird
const matFall=lakeMat(`attribute vec3 fa;varying vec3 vP;varying float vS;varying vec3 vF;void main(){vec3 p=position;vF=fa;vS=0.;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `varying vec3 vF;float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),f.x),f.y);}
  void main(){float x=vF.x,v=vF.y,q=v*3.2-uT*1.25;float a=vn(vec2(x*5.+7.,q)),b=vn(vec2(x*12.+a*1.5,q*1.6+3.)),c=vn(vec2(x*2.2,q*.5+9.));
  float s=.45*a+.35*b+.2*c,w=smoothstep(.5,.78,s),e=smoothstep(0.,.22+.2*b*max(v,0.),vF.z);float base=smoothstep(.72,1.,v);
  vec3 C=mix(vec3(.02,.3,.75),vec3(.12,.72,1.),smoothstep(.2,.65,s));C=mix(C,vec3(.86,.98,1.),w*.85+base*.35);C+=vec3(.25,.45,.45)*smoothstep(.74,.95,vn(vec2(x*16.,q*3.)))*.8;
  gl_FragColor=vec4(haze(C),e*clamp(.5+.45*s+.3*w+.2*base,0.,.95)*smoothstep(-1.,-.8,v));}`,{transparent:true,depthWrite:false,side:THREE.DoubleSide});
// Nebel und Spritzer: Punkte, die sich allein aus der Zeit berechnen. sd = Zufall, k = 0 Nebel, 1 Tropfen
const matMist=new THREE.ShaderMaterial({uniforms:LU,transparent:true,depthWrite:false,vertexShader:`uniform float uT,uPx;attribute vec4 sd;attribute vec4 di;varying float vA;varying float vK;void main(){vec3 p=position;float a;vK=di.w;
  if(di.w<.5){a=fract(uT*(.1+.07*sd.x)+sd.y);p.xz+=di.xy*(.1+a*(.7+1.5*sd.z))+vec2(-di.y,di.x)*(sd.w-.5)*a*2.6;p.y+=.12+a*(.55+.95*sd.x)+.1*sin(uT*.6+sd.y*9.);vA=.36*sin(3.1416*a);}
  else{float T=.5+.35*sd.x;a=fract(uT/T+sd.y);float s=a*T;p.xz+=di.xy*(.2+1.5*sd.z)*s+vec2(-di.y,di.x)*(sd.w-.5)*2.4*s;p.y+=(1.6+1.9*sd.x)*s-5.*s*s;vA=.85*(1.-a*a);}
  vec4 m=viewMatrix*vec4(p,1.);float z=max(.4,-m.z);gl_PointSize=min(420.,uPx*(di.w<.5?.95+1.2*a+.5*sd.z:.055+.04*sd.z)/z);vA*=di.w<.5?smoothstep(.5,2.2,z):1.;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying float vA;varying float vK;void main(){float d=length(gl_PointCoord-.5)*2.;float a=vK<.5?pow(max(0.,1.-d),1.5):smoothstep(1.,.5,d);if(a*vA<.004)discard;gl_FragColor=vec4(vK<.5?vec3(.62,.86,1.):vec3(.85,.98,1.),a*vA);}`});
const BUBN=34, bubs=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,7),lakeMat(`varying vec3 vP,vN;varying float vS;void main(){vec4 p=instanceMatrix*vec4(position,1.);vP=p.xyz;vS=0.;vN=position;gl_Position=projectionMatrix*viewMatrix*p;}`,
  `varying vec3 vN;void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vP);float r=pow(1.-max(0.,dot(n,V)),1.8),h=smoothstep(.93,.98,dot(n,normalize(V+vec3(.35,.75,.1))));gl_FragColor=vec4(haze(mix(vec3(.45,.85,1.),vec3(1.),max(h,r*.6))),clamp(.16+.75*r+h,0.,.95));}`,{transparent:true,depthWrite:false}),BUBN*2), bub_=[...Array(BUBN*2)].map(()=>({a:Math.random(),T:1,x:0,z:0,r:.05}));bubs.frustumCulled=false;bubs.visible=false;scene.add(bubs);
const FOUT=.8;   // so weit vor der Felskante trifft das Wasser auf
function fallBuild(m){const p=[],fa=[],ix=[],mp=[],sd=[],di=[];m.hits=[];
  for(const f of m.falls){const[a,c]=f.d,at_=(o,s)=>[f.x+.5+a*o+c*s,f.z+.5+c*o+a*s],cell=(o,s)=>[f.x+a*o+c*s,f.z+c*o+a*s];
    // Jede der drei Bahnen fließt nur, solange Kante, Weg und See da sind
    const on=s=>{if(Math.abs(s)>1)return false;const[x,z]=cell(0,s),[u,v]=cell(1,s);if(!opaque(at(x,f.y-1,z))||opaque(at(x,f.y,z))||at(u,CAVE-1,v)!==B.water)return false;for(let y=CAVE;y<=f.y;y++)if(!free(at(u,y,v)))return false;return true},l=[-1,0,1].filter(on);if(!l.length)continue;
    const D=f.y+.13-LTOP,NV=18,NU=5;
    for(const y_ of[0,1])for(const s of l){const b=p.length/3,L=on(s-1),R=on(s+1);for(let j=0;j<=NV+2;j++){const v=j<3?-1+j*.5:(j-2)/NV,o=j<3?-.45+j*.475:.5+FOUT*v+y_*.09*v,y=j<3?f.y+.13:f.y+.13-D*v*v-(v===1?.03:0);
        for(let i=0;i<=NU;i++){const u=i/NU-.5,[x,z]=at_(o,s+u);p.push(x,y+y_*.02,z);fa.push(s+u+y_*5.3,v,Math.min(L?1:(u+.5)*1.1+(y_*.04),R?1:(.5-u)*1.1+(y_*.04)))}}
      for(let j=0;j<NV+2;j++)for(let i=0;i<NU;i++){const q=b+j*(NU+1)+i;ix.push(q,q+1,q+NU+1,q+1,q+NU+2,q+NU+1)}}
    const mid=(l[0]+l[l.length-1])/2,h=(l[l.length-1]-l[0]+1)/2,[X,Z]=at_(.5+FOUT,mid);m.hits.push({x:X,z:Z,lx:c,lz:a,h:h-.15,d:f.d});
    for(let i=0;i<26+44;i++){const s=l[Math.random()*l.length|0]+Math.random()-.5,[x,z]=at_(.45+FOUT,s);mp.push(x,LTOP,z);sd.push(Math.random(),Math.random(),Math.random(),Math.random());di.push(a,c,0,i<26?0:1)}}
  if(!m.hits.length)return[];
  const w=new THREE.Mesh(lakeGeo(p,ix,[['fa',fa,3]]),matFall),g=lakeGeo(mp,null,[['sd',sd,4],['di',di,4]]),n=new THREE.Points(g,matMist);w.renderOrder=3;n.renderOrder=4;w.frustumCulled=n.frustumCulled=false;return[w,n]}
const bM=new THREE.Matrix4;
function fallTick(dt,m){const H_=m?m.hits:[];bubs.visible=H_.length>0;LU.uPx.value=view.height/(2*Math.tan(cam.fov*Math.PI/360));
  for(let k=0;k<2;k++){const h=H_[k];LU.uFall.value[k].set(h?.x??0,h?.z??-999,h?h.lx*h.h:0,h?h.lz*h.h:0);
    for(let i=0;i<BUBN;i++){const b=bub_[k*BUBN+i];if(!h){bM.makeScale(0,0,0);bubs.setMatrixAt(k*BUBN+i,bM);continue}
      if((b.a+=dt/b.T)>=1||b.h!==h){b.a=b.h===h?0:Math.random();b.h=h;b.T=.5+Math.random()*1.1;b.r=.025+Math.random()**2.5*.085;const s=(Math.random()*2-1)*(h.h+.25),o=(Math.random()+Math.random()-.7)*.75;b.x=h.x+h.lx*s+h.d[0]*o;b.z=h.z+h.lz*s+h.d[1]*o;b.o=.25+Math.random()*.3}
      // steigt auf, bläht sich auf der Oberfläche auf und platzt
      b.x+=h.d[0]*b.o*dt;b.z+=h.d[1]*b.o*dt;const u=b.a,r=b.r*(u<.85?.35+.75*u:Math.max(0,1.35*(1-(u-.85)/.15)));bM.makeScale(r,r*.8,r);bM.setPosition(b.x,LTOP-.13+.15*Math.min(1,u*2.5),b.z);bubs.setMatrixAt(k*BUBN+i,bM)}}
  bubs.instanceMatrix.needsUpdate=true}
let ripN=0;function ripple(x,z,s){LU.uRip.value[ripN++%RIPN].set(x,z,LU.uT.value,s)}
const lakeGeo=(p,i,a)=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));for(const[k,v,n]of a)g.setAttribute(k,new THREE.Float32BufferAttribute(v,n));if(i)g.setIndex(i);return g};
function lakeBuild(m){
  const was=m.lake;if(was){scene.remove(was.g);was.g.children.forEach(o=>o.geometry.dispose())}m.lakeOld=false;
  const L=m.R+5,Y=CAVE-1,wet=new Set,key=(x,z)=>x*1000+z;for(let c=-L;c<=L;c++)for(let a=-L;a<=L;a++)if(at(m.x+a,Y,m.z+c)===B.water)wet.add(key(m.x+a,m.z+c));
  const cells=[...wet].map(k=>{const z=((k%1000)+1500)%1000-500;return[(k-z)/1000,z]});
  // Abstand zum Ufer an jeder Ecke
  const sh=(x,z)=>{let d=2;for(let c=-3;c<3;c++)for(let a=-3;a<3;a++)if(!wet.has(key(x+a,z+c)))d=Math.min(d,Math.hypot(Math.max(0,a>=0?a:-a-1),Math.max(0,c>=0?c:-c-1)));return d};
  const surf=(y,o)=>{const p=[],s=[],i=[];for(const[x,z]of cells){const b=p.length/3;for(let c=0;c<3;c++)for(let a=0;a<3;a++){p.push(x+a/2,y,z+c/2);const q=[sh(x,z),sh(x+1,z),sh(x,z+1),sh(x+1,z+1)],u=a/2,v=c/2;let e=(q[0]*(1-u)+q[1]*u)*(1-v)+(q[2]*(1-u)+q[3]*u)*v;if(a===1||c===1){const r=[[1,0,u],[-1,0,1-u],[0,1,v],[0,-1,1-v]];e=2;for(let C=-2;C<3;C++)for(let A=-2;A<3;A++)if(!wet.has(key(x+A,z+C)))e=Math.min(e,Math.hypot(Math.max(0,A-u,u-A-1),Math.max(0,C-v,v-C-1)))}s.push(e)}
    for(let c=0;c<2;c++)for(let a=0;a<2;a++){const q=b+c*3+a;i.push(q,q+3,q+1,q+1,q+3,q+4)}}return new THREE.Mesh(lakeGeo(p,i,[['sh',s,1]]),o)};
  // Algen in Büscheln, am Rand dichter
  const p=[],al=[],co=[],ix=[],C=['#19f0ff','#28ffb4','#3f8cff','#7dff6a','#b46cff'];
  for(const[x,z]of cells){if(hash(x,z,120)>.62)continue;const n=3+(hash(z,x,121)*5|0),X=x+.25+.5*hash(x,z,122),Z=z+.25+.5*hash(x,z,123),h0=.4+.42*hash(x,z,124),c=hex(C[(hash(x,z,125)*hash(z,x,126)*7|0)%5]);
    for(let j=0;j<n;j++){const a=j*2.4+x,r=.05+.055*j**.8,H_=h0*(.65+.35*hash(j,x,z)),w=.03+.02*hash(j,z,x),u=Math.cos(a*1.7)*w,v=Math.sin(a*1.7)*w,q=p.length/3,f=hash(x,j,z)*6.3;
      for(let k=0;k<=5;k++){const e=k/5,t=1-.75*e*e;for(const s of[-1,1]){p.push(X+Math.cos(a)*r*(1+e*.5)+u*s*t,LBED+H_*e,Z+Math.sin(a)*r*(1+e*.5)+v*s*t);al.push(e,f,H_*1.6,0);co.push(...c)}if(k){const b=q+k*2;ix.push(b-2,b-1,b,b,b-1,b+1)}}}}
  const top=surf(LTOP,matLake);top.renderOrder=2;const g=grp(surf(LBED,matBed),new THREE.Mesh(lakeGeo(p,ix,[['al',al,4],['color',co,3]]),matAlga),top,...fallBuild(m));scene.add(g);
  // Fische nur dort, wo genug Platz zum Schwimmen ist
  const roomy=[],seen=new Set;for(const[x,z]of cells){if(seen.has(key(x,z)))continue;const l=[[x,z]];seen.add(key(x,z));for(let i=0;i<l.length;i++)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=[l[i][0]+a,l[i][1]+c],k=key(...q);if(wet.has(k)&&!seen.has(k)){seen.add(k);l.push(q)}}if(l.length>6)roomy.push(...l)}
  m.lake={g,wet,key,roomy};if(was&&fishIn===was&&roomy.length)fishIn=m.lake}   // die Fische bleiben, wo sie sind

const FISH=[{c:'#ff8a1f',s:'#ffffff',f:'#ffb14a',h:1},{c:'#2f7dff',s:'#ffe14a',f:'#ffe14a',h:1.15},{c:'#ff4fb4',s:'#b7f4ff',f:'#c46bff',h:.8},{c:'#ffe03d',s:'#4a3a7a',f:'#fff19a',h:1.55},{c:'#35e6a0',s:'#ff6f8f',f:'#8affd8',h:.95},{c:'#ff5a4d',s:'#fff3e0',f:'#ffd0a0',h:.85},{c:'#a06bff',s:'#6dfff0',f:'#ff8fe0',h:1.25}];
const fishes=[],matFi=new THREE.MeshBasicMaterial({vertexColors:true});let fishIn=null,leapT=6,wadeT=0;
function newFish(k,L=FISH,mt=matFi,z=1.3){
  const c=L[k%L.length],b=new Plain,t=new Plain,h=c.h;
  b.add('lo',c.c,0,0,0,.062,.092*h,.19);b.add('lo',c.s,0,0,.045,.0655,.09*h,.024);b.add('lo',c.s,0,0,-.055,.06,.083*h,.022);
  b.add('lo',c.f,0,.09*h,-.02,.012,.055*h,.085,-.3);b.add('lo',c.f,0,-.08*h,-.05,.012,.04*h,.05,.4);
  for(const e of[-1,1]){b.add('lo',c.f,e*.075,-.02,.04,.045,.01,.03,0,e*-.5);b.add('lo','#ffffff',e*.047,.025,.125,.02,.026,.024);b.add('lo','#1d1830',e*.058,.027,.133,.013,.018,.016)}
  t.add('lo',c.f,0,.045,-.07,.012,.035,.075,.6);t.add('lo',c.f,0,-.045,-.07,.012,.035,.075,-.6);
  const B_=new THREE.Mesh(b.geo(),mt),T_=new THREE.Mesh(t.geo(),mt);T_.position.z=-.16;const m=grp(B_,T_);m.scale.setScalar(z+.4*Math.random());scene.add(m);
  return{m,t:T_,x:0,y:0,z:0,yaw:0,v:.5,i:Math.random()*9,to:null,rest:0,leap:0,fear:0}}
const wetAt=(l,x,z,r=.2)=>[[-r,-r],[r,-r],[-r,r],[r,r]].every(([a,c])=>l.wet.has(l.key(Math.floor(x+a),Math.floor(z+c))));
function fishGoal(l,f,away_){let best=null,b=-1;for(let n=0;n<(away_?10:6);n++){const q=l.roomy[Math.random()*l.roomy.length|0],x=q[0]+.2+Math.random()*.6,z=q[1]+.2+Math.random()*.6,d=Math.hypot(x-f.x,z-f.z);if(d<.6||d>6)continue;let ok=1;for(let i=1;i<=d/.3&&ok;i++)ok=wetAt(l,f.x+(x-f.x)*i*.3/d,f.z+(z-f.z)*i*.3/d);if(!ok)continue;const v=away_?Math.hypot(x-F.x,z-F.z):Math.random();if(v>b){b=v;best=[x,z,LBED+.24+Math.random()*.36]}}return best}
function lakeTick(dt,t,m){
  for(const c of MAGIC)if(c.lake)c.lake.g.visible=c===m;
  if(!m){fallTick(dt,null);fishes.forEach(f=>f.m.visible=false);fishIn=null;return}
  if(!m.lake||m.lakeOld)lakeBuild(m);const l=m.lake;fallTick(dt,m);
  LU.uT.value=(LU.uT.value+dt)%3000;if(LU.uT.value<dt)LU.uRip.value.forEach(v=>v.z=-99);LU.uFog.value.copy(scene.fog.color);LU.uFar.value.set(scene.fog.near,scene.fog.far);
  if(fishIn!==l){fishIn=l;const n=l.roomy.length?Math.min(14,4+Math.round(l.roomy.length/6)):0;while(fishes.length<n)fishes.push(newFish(fishes.length));
    fishes.forEach((f,i)=>{f.on=i<n;f.m.visible=f.on;if(!f.on)return;const q=l.roomy[Math.random()*l.roomy.length|0];f.x=q[0]+.5;f.z=q[1]+.5;f.y=LBED+.4;f.to=null;f.leap=0;f.fear=0})}
  // Wer durchs Wasser watet, lässt es aufleuchten
  const inW_=F.y<LTOP&&l.wet.has(l.key(Math.floor(F.x),Math.floor(F.z)));if(inW_&&(wadeT-=dt)<0){const go=Math.hypot(stick.x,stick.y)>.1||keys.size;wadeT=go?.3:1.5;ripple(F.x,F.z,go?1:.45)}
  if((leapT-=dt)<0){leapT=5+Math.random()*9;const f=fishes[Math.random()*fishes.length|0];if(f?.on&&f.to&&!f.leap&&wetAt(l,f.x+Math.sin(f.yaw)*.9,f.z+Math.cos(f.yaw)*.9)){f.leap=.001;ripple(f.x,f.z,.9)}}
  for(const f of fishes){if(!f.on)continue;f.i+=dt;const d=Math.hypot(f.x-F.x,f.z-F.z);
    if(d<1.7&&F.y<CAVE+1.5&&f.fear<=0&&!f.leap){f.fear=1.1;f.rest=0;f.to=fishGoal(l,f,true)||f.to}f.fear-=dt;
    if(f.leap){f.leap+=dt/.85;const u=Math.min(1,f.leap),x=f.x+Math.sin(f.yaw)*dt*.95,z=f.z+Math.cos(f.yaw)*dt*.95;if(wetAt(l,x,z)){f.x=x;f.z=z}f.y=LTOP-.12+Math.sin(u*Math.PI)*.75;f.m.rotation.set(-Math.cos(u*Math.PI)*.95,f.yaw,0,'YXZ');if(u>=1){f.leap=0;f.to=null;ripple(f.x,f.z,1.2)}}
    else{
      if(f.rest>0)f.rest-=dt;else if(!f.to&&!(f.to=fishGoal(l,f)))f.rest=.4;
      let want=f.rest>0||!f.to?.05:f.fear>0?2.1:.55;
      if(f.to){const a=f.to[0]-f.x,c=f.to[1]-f.z,r=Math.hypot(a,c);let e=Math.atan2(a,c)-f.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));f.yaw+=e*Math.min(1,dt*(f.fear>0?9:3.2));if(Math.abs(e)>1)want*=.35;if(r<.18){f.to=null;if(f.fear<=0&&Math.random()<.4)f.rest=.6+Math.random()*2}else f.y+=(f.to[2]-f.y)*Math.min(1,dt*.9)}
      f.v+=(want-f.v)*Math.min(1,dt*4);const x=f.x+Math.sin(f.yaw)*f.v*dt,z=f.z+Math.cos(f.yaw)*f.v*dt;if(wetAt(l,x,z,.16)){f.x=x;f.z=z}else{f.v*=.5;if(!wetAt(l,f.x,f.z,.05)){const q=l.roomy[Math.random()*l.roomy.length|0];f.x=q[0]+.5;f.z=q[1]+.5}f.to=fishGoal(l,f)}
      f.y=Math.min(f.y,LTOP-.16);f.m.rotation.set(0,f.yaw+Math.sin(f.i*(5+f.v*7))*.09,0,'YXZ')}
    f.t.rotation.y=Math.sin(f.i*(5+f.v*7)-1)*.55;f.m.position.set(f.x,f.y+(f.leap?0:Math.sin(f.i*1.4)*.025),f.z)}}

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
  {const X=Math.floor(F.x),Z=Math.floor(F.z);lakeTick(dt,t,fp&&(below||inW(X,Z)&&chunks.get(parcel(X,Z))?.open)?caveAt(X,Z):null)};
  spk.visible=!!in_;if(!in_)return;if(!m.A)caveLight(m);
  const P_=spk.geometry.attributes.position,C_=spk.geometry.attributes.color;
  for(let n=0;n<6;n++){const s=spks[spkI++%SPK];if(s.y<-50||Math.hypot(s.x-F.x,s.z-F.z)>20||Math.random()<.02)spkPlace(s,m)}
  spks.forEach((s,i)=>{let v=Math.sin(t*.001*s.s+s.p);if(s.free){s.x+=Math.sin(t*.0004+s.p)*dt*.3;s.z+=Math.cos(t*.0005+s.p*2)*dt*.3;s.y+=Math.sin(t*.0006+s.p*3)*dt*.25;v=.35+.35*v}else v=Math.max(0,v)**6*1.5;P_.array.set([s.x,s.y,s.z],i*3);C_.array.set([s.c[0]*v,s.c[1]*v,s.c[2]*v],i*3)});P_.needsUpdate=C_.needsUpdate=true}
