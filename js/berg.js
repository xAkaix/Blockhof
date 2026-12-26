// Schneeberge: Gipfel mit Felswänden, weicher Schnee ohne Stufen, zugefrorener See, halb gefrorener Wasserfall und Eishöhle; dazu Schneehügel, Eiszapfen, Fußspuren, Glitzern und Polarlicht
const FCUBE=['fels'], ISEE=[31.5,-34.5,9.6,7.4], IY=12, IWALL=[10.5,-31.5,10.4,6.6], IHOLE=[9.5,-31.5,5.4], IFALL=-33;   // Eissee [Mitte x, z, Halbachsen], Höhe der Eisdecke, Felsmassiv daneben, Höhle [x, z, Radius], z des Wasserfalls
const BERGC=new Set, GLIM=new Set;let bergOn=true;   // BERGC: umgeformte Säulen, GLIM: leuchtende Eiskristalle, bergOn: See, Wasserfall und Höhle gibt es
const seeQ=(x,z)=>Math.hypot((x+.5-ISEE[0])/ISEE[2],(z+.5-ISEE[1])/ISEE[3])+(noise(x,z,4,321)-.5)*.3;
const bergKeep=(x,z)=>KEEP.has('S'+parcel(x,z))||KEEP.has('s'+col(x,z));
// Kernstück: See, Massiv und Höhlengang
const bergMid=(x,z)=>seeQ(x,z)<1.3||Math.hypot((x+.5-IWALL[0])/IWALL[2],(z+.5-IWALL[1])/IWALL[3])<1.1||x>13&&x<25&&z>-38&&z<-25;
const isPool=(x,z)=>bergOn&&x>20&&x<24&&z>IFALL-3&&z<IFALL+3&&!(x===23&&Math.abs(z-IFALL)===2);

/* ---------- Welt ---------- */
function bergWorld(){
  BERGC.clear();bergOn=true;for(let z=-45;z<-22&&bergOn;z++)for(let x=-1;x<45;x++)if(bergMid(x,z)&&bergKeep(x,z)){bergOn=false;break}
  const ru=RUINS.map(cellOf),in2=(x,z)=>inW(x,z)&&!old(x,z)&&GB[col(x,z)]===2,todo=[];
  for(let z=-OFF;z<0;z++)for(let x=-26;x<76;x++){if(!in2(x,z)||bergKeep(x,z))continue;const c=col(x,z),o=GH[c];if(GS[c]&&o<9)continue;
    let edge=9;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]])for(let r=1;r<edge;r++)if(!in2(Math.round(x+a*r),Math.round(z+b*r)))edge=r;
    const rd=Math.min(...ru.map(r=>Math.hypot(r[0]-x,r[2]-z))),fr=sm(3.5,8,rd)*sm(1,6,edge);let h=o;
    // Oberhalb von 13 werden aus Stufen Felswände mit verschneiten Absätzen
    if(o>12){const t=(o-12)*1.12+(noise(x,z,6,301)-.5)*2.4,st=4,u=t/st,k=Math.floor(u),f=u-k,cl=k*st+st*sm(.62,.8,f)+f*.8,w=sm(.4,.58,noise(x,z,12,302));h=Math.round(o+(12+t*(1-w)+cl*w-o)*fr);h=Math.min(29,Math.max(11,h))}
    if(bergOn){const q=Math.hypot((x+.5-IWALL[0])/IWALL[2],(z+.5-IWALL[1])/IWALL[3])+(noise(x,z,4,303)-.5)*.16;if(q<1&&rd>3.4)h=Math.max(h,21+Math.round(noise(x,z,5,304)*2+Math.max(0,.6-q)*3));
      const s=seeQ(x,z);if(q>=1&&rd>3.4)h=s<1.22?IY:s<1.75?Math.min(h,Math.max(IY,Math.round(IY+(h-IY)*(s-1.22)/.53))):h}
    todo.push([x,z,h,edge,rd])}
  const nh=new Map(todo.map(q=>[col(q[0],q[1]),q[2]])),H_=(x,z)=>inW(x,z)?nh.get(col(x,z))??GH[col(x,z)]:9;
  for(const[x,z,h,edge,rd]of todo){const c=col(x,z),o=GH[c],lo=Math.min(H_(x+1,z),H_(x-1,z),H_(x,z+1),H_(x,z-1)),cliff=h-lo;
    // Schnee fast überall; nur zum Strand und zu den Nachbarn hin schaut noch Wiese heraus
    const snow=h>8&&(h>13||edge>2+noise(x,z,5,305)*5&&rimD(x,z)>12+noise(x,z,6,306)*5),bare=cliff>=3&&hash(x,z,307)<.3;
    for(let y=Math.min(o,h)-3;y<=Math.max(o,h)+1;y++){const i=idx(x,y,z),v=W[i];if(y>h){if(y>o+1||v!==B.cobble&&v!==B.chest)W[i]=0;continue}
      if(y===h)W[i]=snow?bare?B.stone:B.snow:B.grass;else if(snow&&(v===B.dirt||v===B.grass||v===B.snow||!v||FLORA.has(v)||y>o)){const r=hash(x,y,z);W[i]=y===h-1&&!cliff&&h<13?B.dirt:r<.05?B.coal:r>.94?B.iron:B.stone}else if(!v||FLORA.has(v)||y>o)W[i]=B.dirt}
    if(snow&&FLORA.has(W[idx(x,h+1,z)]))W[idx(x,h+1,z)]=0;GH[c]=h;if(h!==o)BERGC.add(c)}
  hallOn=false;if(!bergOn)return;
  // Eissee: zwei Lagen Eis, am Wasserfall ein offenes Becken
  for(let z=-46;z<-22;z++)for(let x=18;x<46;x++){if(!in2(x,z)||GH[col(x,z)]!==IY)continue;const q=seeQ(x,z);if(isPool(x,z)){W[idx(x,IY,z)]=B.water;W[idx(x,IY-1,z)]=B.stone;continue}if(q<1){W[idx(x,IY,z)]=W[idx(x,IY-1,z)]=B.ice}}
  for(let z=IFALL-2;z<=IFALL+2;z++)for(let x=19;x<21;x++){const t=Math.abs(z-IFALL)<2?20:21,c=col(x,z);for(let y=IY-1;y<=23;y++)W[idx(x,y,z)]=y<=t?B.ice:0;GH[c]=t;BERGC.add(c)}
  // Eishöhle: Gang vom Seeufer in den Berg, hinten eine Halle voller Kristalle
  const[X,Z,R]=IHOLE,hole=[];
  const cut=(x,y,z)=>{if(y<GH[col(x,z)]-1||x>18){W[idx(x,y,z)]=0;hole.push([x,y,z])}};
  hallOn=!KEEP.has('H0');HTOP.clear();RIESEN=[];if(hallOn)hallCut(cut);else for(let z=Z-8|0;z<Z+8;z++)for(let x=X-8|0;x<X+8;x++){const d=Math.hypot(x+.5-X,(z+.5-Z)*1.12)/R+(noise(x,z,3,311)-.5)*.35;if(d<1)for(let y=IY+1;y<=IY+Math.min(6,2+Math.round(5*Math.sqrt(1-Math.max(0,d)**2)));y++)cut(x,y,z)}
  for(let x=hallOn?14:X+3|0;x<22;x++){const zc=Math.round(-29.4+1.1*Math.sin(x*.45));for(let z=zc-1;z<=zc+1;z++){if(isPool(x,z))continue;for(let y=IY+1;y<=IY+3-(z!==zc&&hash(x,z,312)<.4);y++)cut(x,y,z)}}
  const air=new Set(hole.map(q=>idx(...q)));
  for(const[x,y,z]of hole)for(const[a,b,c]of SIX){const i=idx(x+a,y+b,z+c);if(air.has(i)||!W[i]||W[i]===B.water||W[i]===B.ice&&b>=0)continue;const r=noise(x+a+y,z+c-y,3,313);W[i]=b<0?r>.55?B.ice:B.snow:r>.42?B.ice:B.stone}
  if(hallOn)return hallFill(hole);
  const fl=hole.filter(([x,y,z])=>y===IY+1&&x<16&&SIX.slice(0,4).some(([a,,c])=>!air.has(idx(x+a,y,z+c)))).sort((a,b)=>hash(a[0],a[2],314)-hash(b[0],b[2],314)),ks=[];
  for(const[x,y,z]of fl){if(ks.length>8)break;if(ks.some(k=>Math.hypot(k[0]-x,k[1]-z)<2.2)||x>13&&Math.abs(z+29)<2)continue;ks.push([x,z]);W[idx(x,y,z)]=B.icec}}
// Ältere Spielstände: gekauftes Land und alles, wo gebaut oder gegraben wurde, bleibt stehen
function keepBerg(raw){if(S.berg===2)return false;const neu=!S.berg;S.berg=2;if(raw?.v&&!neu){const k=new Set(S.keep||[]),weg=new Set;keepHall(k,weg);S.keep=[...k];if(weg.size)S.diff=S.diff.filter((_,j)=>!weg.has(j&~1));return false}if(raw?.v){const k=new Set(S.keep||[]);for(const p of S.land)k.add('S'+p);const weg=new Set;   // kleine Grabelöcher im Kernstück wachsen zu, nur Gebautes und eigenes Land hält es auf
    for(let j=0;j<S.diff.length;j+=2){const b=S.diff[j+1],[x,y,z]=cellOf(S.diff[j]);if(y<7||wild(b)||x<-28||x>78||z>0)continue;const built=b&&!FLORA.has(b);if(!built&&bergMid(x,z)&&!k.has('S'+parcel(x,z))){weg.add(j);continue}const r=built?3:FLORA.has(BASE_(x,y,z))?0:2;if(r)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(inW(x+a,z+c))k.add('s'+col(x+a,z+c))}keepHall(k,weg);S.keep=[...k];if(weg.size)S.diff=S.diff.filter((_,j)=>!weg.has(j&~1))}return true}
// Was hier ursprünglich wuchs: eine gepflückte Pflanze zählt nicht als gegraben
const BASE_=(x,y,z)=>{if(!inW(x,z)||old(x,z))return 0;const[h,b,s]=shape(x,z);return y===h+1?plant(b,x,z,h,s===1)||B.tuft:0};
function bergTrees(neu){const mine=t=>!old(t.x,t.z)&&GB[col(t.x,t.z)]===2&&!bergKeep(t.x,t.z);
  if(neu){S.trees=S.trees.filter(t=>!mine(t));S.trees.push(...startTrees(true).filter(t=>mine(t)&&!S.trees.some(o=>Math.hypot(o.x-t.x,o.z-t.z)<3)))}
  S.trees=S.trees.filter(t=>!mine(t)||[B.snow,B.grass,B.dirt].includes(at(t.x,t.y-1,t.z))&&!(bergOn&&(seeQ(t.x,t.z)<1.3||t.x>14&&t.x<25&&t.z>-38&&t.z<-25)))}

/* ---------- Weicher Schnee: Die Oberfläche läuft schräg über Stufen von einem Block. Nur Felswände bleiben senkrecht ---------- */
// Höhe der Schneedecke, -1 = hier liegt keine freie, unberührte
const snOk=(x,z)=>{if(!inW(x,z))return -1;const c=col(x,z),h=GH[c],b=W[idx(x,h,z)],u=W[idx(x,h+1,z)];return b===B.snow&&!u||b===B.sand&&(!u||u===B.cactus)&&GB[c]===3&&rimD(x,z)>16&&!old(x,z)?h:-1};
function snC(x,z,h){let s=0,n=0,up=false;for(let a=-1;a<1;a++)for(let c=-1;c<1;c++){const k=snOk(x+a,z+c);if(k<0)return h+1;if(k>h+1)up=true;if(Math.abs(k-h)<2){s+=k;n++}}s=s/n+1+(noise(x,z,2.7,331)-.5)*.2;return up?Math.max(s,h+1):s}
function snN(x,z,h){const g=(a,c)=>{const k=snOk(x+a,z+c);return k<0||Math.abs(k-h)>1?h:k},A=g(-1,-1),D=g(0,-1),E=g(-1,0),G=g(0,0),v=[(A+E-D-G)/2,.85,(A+D-E-G)/2],l=Math.hypot(...v);return v.map(q=>q/l)}
// top(Ecken) und wall(zwei Eckpunkte, oben, unten, Richtung) bekommen die Flächen einer Schneezelle
function snowFaces(x,z,h,top,wall){const Q=[[0,0],[0,1],[1,1],[1,0]].map(([a,c])=>[x+a,snC(x+a,z+c,h),z+c]);top(Q);
  for(const[a,c,i,j]of[[-1,0,0,1],[0,1,1,2],[1,0,2,3],[0,-1,3,0]]){const X=x+a,Z=z+c,n=snOk(X,Z),p=Q[i],q=Q[j];if(n>h+1)continue;let u=h,v=h;if(n<0){if(hard(X,h,Z))continue}else if(n>=h-1){u=snC(p[0],p[2],n);v=snC(q[0],q[2],n)}if(p[1]-u>.004||q[1]-v>.004)wall(p,q,Math.min(u,p[1]),Math.min(v,q[1]),[a,0,c])}}
function snowTop(m,x,y,z){const du=W[idx(x,y,z)]===B.sand,R_=du?1:.96,G_=du?.985:.99,B__=du?.95:1.04;const put=(v,n,U,t,l)=>{const b=m.p.length/3,tx=t%TC,ty=t/TC|0,e=.03;v.forEach((q,i)=>{const N_=n.length?n[i]:n;m.p.push(...q);m.n.push(...N_);m.u.push((tx+e+U[i][0]*(1-2*e))/TC,1-(ty+e+U[i][1]*(1-2*e))/TC);const L=l[i];m.c.push(L*R_,L*G_,L*B__);const g=lightAt(Math.floor(q[0]-.01+(q[0]===x?.02:0)),Math.max(y+1,Math.floor(q[1])),Math.floor(q[2]-.01+(q[2]===z?.02:0)));m.lit.push(g[0],g[1],g[2],g[3]);m.rn.push(g[4])});return b};
  snowFaces(x,z,y,Q=>{const l=Q.map(([a,,c])=>{let n=0;for(const[u,w]of[[-1,-1],[0,-1],[-1,0],[0,0]])if(topH(a+u,c+w)>y+1)n++;return .98*(1-.1*n)}),n=Q.map(q=>snN(q[0],q[2],y)),b=put(Q,n,[[0,0],[0,1],[1,1],[1,0]],du?T.dune:T.snow,l);if(Math.abs(Q[0][1]-Q[2][1])<Math.abs(Q[1][1]-Q[3][1]))m.i.push(b,b+1,b+2,b,b+2,b+3);else m.i.push(b,b+1,b+3,b+1,b+2,b+3)},
    (p,q,u,v,n)=>{const b=put([p,[p[0],u,p[2]],[q[0],v,q[2]],q],[n,n,n,n],[[0,0],[0,Math.min(1,p[1]-u)],[1,Math.min(1,q[1]-v)],[1,0]],du?T.sand:T.snowS,[.97,.92,.92,.97]);m.i.push(b,b+1,b+2,b,b+2,b+3)})}
const topH=(x,z)=>{if(!inW(x,z))return 5;const h=GH[col(x,z)];return W[idx(x,h+1,z)]&&opaque(W[idx(x,h+1,z)])&&!wild(W[idx(x,h+1,z)])?h+1:h};
// Höhe der sichtbaren Schneedecke an einer Stelle (für Fußspuren, Tiere und den Blick beim Laufen)
function snowY(X,Z){const x=Math.floor(X),z=Math.floor(Z),h=snOk(x,z);if(h<0)return null;const u=X-x,v=Z-z;return snC(x,z,h)*(1-u)*(1-v)+snC(x+1,z,h)*u*(1-v)+snC(x,z+1,h)*(1-u)*v+snC(x+1,z+1,h)*u*v}

/* ---------- Modelle ---------- */
const ICEC=['#bfe9fb','#9fdcf6','#d9f4ff'];
// Eiszapfen hängen mit der Spitze nach unten
const zapfen=(m,x,y,z,L,r,i=0)=>m.add('cone',ICEC[i%3],x,y-L*.5,z,r,L,r,Math.PI);
function eisKristall(m,x,y,z,k=0){const r=hash(x,z,341),g=m.glow,s=m.sky;m.glow=KHELL[k];m.sky=Math.max(s,.4);for(let i=0;i<6;i++){const a=r*6.3+i*1.05,d=i?.2+.06*(i%2):0,L=i?.42+.34*hash(i,x,z):1.05,q=i?.42:0;m.add('kris',KFARB[k][1][i%3],x+.5+Math.cos(a)*d,y,z+.5+Math.sin(a)*d,.11+.03*(i%2)+(i?0:.05),L,.11+.03*(i%2)+(i?0:.05),Math.sin(a)*q,-Math.cos(a)*q)}m.glow=g;m.sky=s;m.add('hum','#e9f6ff',x+.5,y-.02,z+.5,.42,.1,.42)}
GEO.kris=(()=>{const P=[],T_=[],n=6;for(let i=0;i<n;i++){const a=i/n*6.2832;P.push([Math.cos(a)*.8,0,Math.sin(a)*.8],[Math.cos(a),.72,Math.sin(a)])}P.push([.12,1,0]);for(let i=0;i<n;i++){const a=i*2,b=(i+1)%n*2;T_.push([a,a+1,b+1],[a,b+1,b],[a+1,12,b+1])}const p=[],k=[];for(const t of T_)for(const i of t){k.push(p.length/3);p.push(...P[i])}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(k);g.computeVertexNormals();return g})();
// Kahler, vereister Baum
function eisBaum(m,t){const x=t.x+.5,z=t.z+.5,y=t.y,H_=t.h+1.6,a0=hash(t.z,t.x)*6,q=(i,k)=>hash(t.x+i*3,t.z-i,k),C=['#8e8790','#a29ca6'];m.add('taper',C[0],x,y+H_*.45,z,.24,H_*.95,.24);m.add('hum','#f6fbff',x,y-.05,z,.5,.2,.5);
  for(let i=0;i<8;i++){const a=a0+i*2.4,h=y+1.3+i*(H_-1.6)/8,L=(1.7-.12*i)*(.8+.4*q(i,5)),w=.95-.04*i,u=Math.cos(a),v=Math.sin(a),s=Math.sin(w),c=Math.cos(w),ex=x+u*s*L,ey=h+c*L,ez=z+v*s*L;m.add('taper',C[i%2],x+u*s*L*.5,h+c*L*.5,z+v*s*L*.5,.075,L,.075,v*w,-u*w);
    m.add('ball','#f4faff',x+u*s*L*.55,h+c*L*.55+.07,z+v*s*L*.55,L*.36,.05,.07,0,Math.PI/2-w,-a);for(const k of[-1,1]){const b=a+k*.8,l=L*.5;m.add('stem',C[1],x+u*s*L*.7+Math.cos(b)*l*.35,h+c*L*.7+l*.35,z+v*s*L*.7+Math.sin(b)*l*.35,.026,l,.026,Math.sin(b)*.8,-Math.cos(b)*.8)}
    for(let k=1;k<4;k++){const f=.3+k*.2;zapfen(m,x+u*s*L*f,h+c*L*f-.03,z+v*s*L*f,.16+.2*q(i+k,6),.03,k)}}}

/* ---------- Zierde: Schneehügel, Eiszapfen an Felskanten, trockene Halme ---------- */
const bergCh=new Map, bergDirty=new Set;let bergT=0,bergLand=0;
function bergBuild(a,c){const X=a*16,Z=c*16,s=new Plain;
  for(let z=Z;z<Z+16;z++)for(let x=X;x<X+16;x++){if(!inW(x,z)||GB[col(x,z)]!==2||old(x,z))continue;const h=GH[col(x,z)],r=hash(x,z,351),r2=hash(z,x,352),r3=hash(x,z,353),b=at(x,h,z);
    if(b!==BASE[idx(x,h,z)]||!b)continue;
    // Schneewächten und Eiszapfen an Felswänden
    if((b===B.snow||b===B.stone||b===B.ice)&&!owned(x,z))for(const[A,C]of SIDES){const n=inW(x+A,z+C)?topH(x+A,z+C):h;if(h-n<3||isPool(x+A,z+C)||at(x+A,h,z+C))continue;const E=x+.5+A*.52,G=z+.5+C*.52;if(b!==B.ice)s.add('ball','#ffffff',E-A*.12,h+.93,G-C*.12,A?.2:.56,.17+.07*r,C?.2:.56);
      for(let i=0;i<4;i++){const u=(i+.5)/4-.5+(hash(i,x,z)-.5)*.2,L=.25+.85*hash(x+A,i,z+C)**2;zapfen(s,E+(C?u:A*.05),h+.88,G+(A?u:C*.05),L,.055+.03*L,i)}}
    if(b!==B.snow||at(x,h+1,z)||owned(x,z))continue;const px=x+.2+.6*r2,pz=z+.2+.6*r3,y=snowY(px,pz)??h+1;
    if(r<.05){s.add('hum','#ffffff',px,y-.07,pz,.55+.55*r3,.2+.2*r2,.45+.4*r2,0,0,r2*6);if(r2>.5)s.add('hum','#fbfdff',px+.4,y-.07,pz+.25,.4,.16,.35,0,0,r3*6)}
    else if(r<.075){for(let i=0;i<4;i++)s.add('blade',i%2?'#b8a77a':'#cbbd92',px+Math.cos(i*1.7)*.08,y+.14,pz+Math.sin(i*1.7)*.08,.022,.36+.2*hash(i,x,z),.022,Math.sin(i*1.7+r*90)*.3,-Math.cos(i*1.7+r*90)*.3)}
    else if(r<.087&&r3<.8){const k=.16+.16*r3;s.add('lo','#7c8591',px,y+k*.3,pz,k*1.3,k,k,.2,.3,r2*6);s.add('hum','#ffffff',px,y+k*.75,pz,k*1.05,k*.55,k*.85,0,0,r2*6)}}
  // Verwehungen an den Stämmen
  for(const t of S.trees)if(t.x>=X&&t.z>=Z&&t.x<X+16&&t.z<Z+16&&!old(t.x,t.z)&&GB[col(t.x,t.z)]===2&&at(t.x,t.y-1,t.z)===B.snow){const r=hash(t.x,t.z,354);for(let i=0;i<3;i++)s.add('hum','#ffffff',t.x+.5+Math.cos(r*6+i*2.1)*.35,t.y-.06,t.z+.5+Math.sin(r*6+i*2.1)*.35,.42,.16+.1*hash(i,t.x),.36,0,0,-r*6-i*2.1)}
  if(hallOn&&(c===-2||c===-3)&&a>-2&&a<2)hallDecor(s,X,Z);
  else if(bergOn&&a===0&&c===-2||bergOn&&a===1&&c===-2){ // in der Höhle hängen Zapfen von der Decke
    for(let z=-37;z<-25;z++)for(let x=Math.max(X,3);x<Math.min(X+16,19);x++){if(at(x,IY+1,z)&&at(x,IY+1,z)!==B.icec)continue;let y=IY+1;while(y<IY+8&&!opaque(at(x,y,z)))y++;if(y>=GH[col(x,z)]||y<IY+3)continue;if(hash(x,z,355)<(y>IY+4?.75:.3)){s.sky=.45;s.glow=[.3,.55,.72,0];for(let i=0;i<2;i++)zapfen(s,x+.2+.6*hash(i,x,z),y+.02,z+.2+.6*hash(z,i,x),(.3+.9*hash(x,z,i+9))*(y>IY+4?1:.5),.09,i);s.sky=1;s.glow=DARK}}}
  if(!s.p.length)return[];const q=new THREE.Mesh(s.geo(),matP);q.receiveShadow=true;scene.add(q);return[q]}
function bergStream(){const x=fp?F.x:C.x,z=fp?F.z:C.z,A=Math.floor(x/16),E=Math.floor(z/16),R=low()?26:36,dst=(a,c)=>Math.hypot(Math.max(a*16-x,x-a*16-16,0),Math.max(c*16-z,z-c*16-16,0)),drop=k=>{bergCh.get(k).forEach(q=>{scene.remove(q);q.geometry.dispose()});bergCh.delete(k)};
  if(bergLand!==S.land.length){bergLand=S.land.length;for(const k of bergCh.keys())bergDirty.add(k)}
  for(const k of bergCh.keys()){const[a,c]=k.split(',').map(Number);if(dst(a,c)>R+10)drop(k)}
  let best=null,b=R;for(let c=E-3;c<=E+3;c++)for(let a=A-3;a<=A+3;a++){if(c>=0||a<-2||a>4||c*16<-OFF)continue;const k=a+','+c,d=dst(a,c);if(d>R||bergCh.has(k)&&!bergDirty.has(k))continue;if(d<=b){b=d;best=[k,a,c]}}
  if(best){const[k,a,c]=best;if(bergCh.has(k))drop(k);bergDirty.delete(k);bergCh.set(k,bergBuild(a,c))}}

/* ---------- Halb gefrorener Wasserfall ---------- */
const eisT=(()=>{const n=128,c=document.createElement('canvas');c.width=64;c.height=n;const g=c.getContext('2d');g.fillStyle='rgb(150 212 240/.62)';g.fillRect(0,0,64,n);for(let i=0;i<46;i++){const x=hash(i,1,361)*64,y=hash(i,2,361)*n,L=18+hash(i,3,361)*50,w=1+hash(i,4,361)*3.4;g.fillStyle=['rgb(255 255 255/.75)','rgb(226 246 255/.6)','rgb(96 176 222/.4)'][i%3];for(const o of[-n,0,n]){g.beginPath();g.ellipse(x,y+o,w,L*.5,0,0,7);g.fill()}}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
const eisFall=grp();eisFall.visible=false;scene.add(eisFall);let eisFallM=null,eisMist=[];
function fallMake(){const P=[],U=[],I=[],n=16,m=9;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=i/n,w=j/m*2-1,f=Math.max(0,(u-.08)/.92),x=u<.08?19.7+1.15*u/.08:20.85+.95*Math.pow(f,.55)+.1*Math.sin(j*2.1),y=u<.08?21.06:21.06-8.5*f*f*.55-8.5*f*.45,wd=1.25+.22*f+.06*Math.sin(j*3+i);P.push(x-Math.abs(w)**3*.35*f,y,IFALL+.5+w*wd);U.push(j/m*1.6,-(.35*u+1.5*Math.sqrt(f+.001)));if(i&&j){const b=i*(m+1)+j;I.push(b-m-2,b-1,b,b-m-2,b,b-m-1)}}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);eisFallM=new THREE.MeshBasicMaterial({map:eisT,transparent:true,depthWrite:false,side:THREE.DoubleSide});const w=new THREE.Mesh(g,eisFallM);w.renderOrder=3;eisFall.add(w);
  // gefrorene Säulen und Zapfen links und rechts
  const s=new Plain,F0=IFALL+.5;for(const e of[-1,1])for(let i=0;i<9;i++){const r=hash(i,e+5,362),r2=hash(e+5,i,363),z=F0+e*(1.2+i*.17),x=20.98+.32*r,top=e*(z-F0)<1.9?21.2:21.9,L=i%3===0?8.6:2+5.2*r2,R=.13+.13*r;if(i%3===0){m_col(s,x,IY+.8,top,z,R*1.25,i)}else zapfen(s,x,top,z,L,R,i)}
  for(let i=0;i<9;i++){const a=i*.7-2.8,R=2.35+.3*hash(i,3,364);s.add('lo',ICEC[i%3],21.4+Math.cos(a)*R*.95,IY+.86,F0+Math.sin(a)*R,.34+.2*hash(i,4,364),.2,.3,0,0,a)}
  for(let i=0;i<7;i++){const z=F0-1.1+i*.37;zapfen(s,20.95,21.0,z,.5+1.5*hash(i,7,365),.07,i)}
  const q=new THREE.Mesh(s.geo(),matP);q.castShadow=q.receiveShadow=true;eisFall.add(q);
  for(let i=0;i<7;i++){const p=new THREE.Sprite(new THREE.SpriteMaterial({map:soft_glow,transparent:true,depthWrite:false,opacity:0}));eisFall.add(p);eisMist.push({p,i:i/7})}}
const m_col=(s,x,y0,y1,z,R,i)=>{const L=y1-y0;s.add('taper',ICEC[i%3],x,y0+L*.24,z,R*1.5,L*.5,R*1.5);zapfen(s,x,y1,z,L*.78,R*1.45,i+1)};
function fallShow(dt,t){const on=bergOn&&!deco&&Math.hypot((fp?F.x:C.x)-22,(fp?F.z:C.z)-IFALL)<62&&W[idx(20,18,IFALL)]===B.ice;eisFall.visible=on;if(!on)return;if(!eisFallM)fallMake();eisT.offset.y=(eisT.offset.y+dt*.42)%1;const l=.3+.7*sky.day;eisFallM.color.setRGB(.16+.79*sky.day,.24+.76*sky.day,.4+.6*sky.day);
  for(const o of eisMist){o.i=(o.i+dt*.16)%1;const u=o.i;o.p.position.set(21.9+u*.9+.3*Math.sin(u*9),IY+.95+u*1.3,IFALL+.5+Math.sin(o.p.id*2.3)*1.3);o.p.scale.setScalar(1.1+1.7*u);o.p.material.opacity=.36*Math.sin(u*Math.PI);o.p.material.color.setRGB(l,l,l)}}

/* ---------- Fußspuren, Glitzern, Polarlicht ---------- */
const TRN=64,trG=new THREE.CircleGeometry(1,10);trG.rotateX(-Math.PI/2);const trM=new THREE.InstancedMesh(trG,new THREE.MeshBasicMaterial({color:'#2f4d78',transparent:true,opacity:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),TRN);trM.frustumCulled=false;trM.instanceMatrix.array.fill(0);scene.add(trM);
let trI=0,trX=0,trZ=0,trS=1;const trL=[...Array(TRN)].map(()=>null),_tm=new THREE.Matrix4,_tq=new THREE.Quaternion,_tn=new THREE.Vector3,_tu=new THREE.Vector3(0,1,0),_tq2=new THREE.Quaternion;
function stapfen(x,z,w,s,k=1){const y=snowY(x,z);if(y==null)return;const e=.12,gx=((snowY(x+e,z)??y)-(snowY(x-e,z)??y))/(2*e),gz=((snowY(x,z+e)??y)-(snowY(x,z-e)??y))/(2*e);_tn.set(-gx,1,-gz).normalize();_tq.setFromUnitVectors(_tu,_tn).multiply(_tq2.setFromAxisAngle(_tu,w));trL[trI]={x,y:y+.022,z,q:_tq.clone(),s,k,t:0};trI=(trI+1)%TRN}
function trailTick(dt){if(fp&&F.ground&&!below){const d=Math.hypot(F.x-trX,F.z-trZ);if(d>3){trX=F.x;trZ=F.z}else if(d>.52){const w=Math.atan2(F.x-trX,F.z-trZ);trS=-trS;trX=F.x;trZ=F.z;if(Math.abs(F.y-(topH(Math.floor(F.x),Math.floor(F.z))+1))<.3)stapfen(F.x+Math.cos(w)*.13*trS,F.z-Math.sin(w)*.13*trS,w,.1)}}
  let any=false;trL.forEach((p,i)=>{if(!p)return;any=true;p.t+=dt;const f=1-sm(45,60,p.t);if(f<=0||snOk(Math.floor(p.x),Math.floor(p.z))<0){trL[i]=null;_tm.makeScale(0,0,0)}else _tm.compose(_tn.set(p.x,p.y,p.z),p.q,_tu.set(p.s*f,1,p.s*1.75*p.k*f));_tu.set(0,1,0);trM.setMatrixAt(i,_tm)});trM.visible=any&&!below;if(any){trM.material.color.set(bio(F.x,F.z)===3?'#7a4a18':'#2f4d78');trM.instanceMatrix.needsUpdate=true}}
const GLN=80,glG=new THREE.BufferGeometry;glG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(GLN*3),3));glG.setAttribute('color',new THREE.BufferAttribute(new Float32Array(GLN*3),3));const glitz=new THREE.Points(glG,new THREE.PointsMaterial({map:soft_glow,size:.13,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));glitz.frustumCulled=false;glitz.visible=false;scene.add(glitz);const glL=[...Array(GLN)].map(()=>({t:9,d:1,on:0}));
function glitzTick(dt,on){glitz.visible=on;if(!on)return;const P_=glG.attributes.position.array,K=glG.attributes.color.array;glL.forEach((g,i)=>{g.t+=dt;if(g.t>g.d){g.t=0;g.d=.5+Math.random()*1.3;const a=Math.random()*6.3,r=1.2+Math.random()**1.4*11,x=F.x+Math.sin(a)*r,z=F.z+Math.cos(a)*r,y=snowY(x,z);g.on=y!=null;if(g.on){P_[i*3]=x;P_[i*3+1]=y+.03;P_[i*3+2]=z}g.b=Math.random()<.4}const l=g.on?Math.sin(g.t/g.d*Math.PI)**3*sky.day*(1-sky.cloud*.8):0;K[i*3]=l*(g.b?.75:1);K[i*3+1]=l*.95;K[i*3+2]=l});glG.attributes.position.needsUpdate=glG.attributes.color.needsUpdate=true}
const polU={uT:{value:0},uA:{value:0}};const polar=(()=>{const g=grp();for(let k=0;k<3;k++){const P=[],U=[],I=[],n=48;for(let i=0;i<=n;i++){const u=i/n,a=-2.2+u*2.7+k*.5+Math.PI,R=150-14*k+13*Math.sin(u*9+k*2)+6*Math.sin(u*21+k),y=34+15*k+9*Math.sin(u*5+k*1.7);for(const v of[0,1]){P.push(Math.sin(a)*R,y+v*(46+12*Math.sin(u*7+k)),Math.cos(a)*R);U.push(u*7+k*3,v)}if(i){const b=i*2;I.push(b-2,b,b-1,b-1,b,b+1)}}
    const G=new THREE.BufferGeometry;G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);const o=new THREE.Mesh(G,new THREE.ShaderMaterial({uniforms:{...polU,uK:{value:k},uW:{value:new THREE.Vector2(k*3,k*3+7)}},transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
      vertexShader:'varying vec2 v_;uniform float uT;void main(){v_=uv;vec3 p=position;p.y+=3.*sin(uv.x*1.7+uT*.35);p.xz*=1.+.03*sin(uv.x*2.3+uT*.22);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader:`varying vec2 v_;uniform float uT;uniform float uA;uniform float uK;uniform vec2 uW;float h(float x){return fract(sin(x*127.1)*43758.5);}float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
        void main(){float y=v_.y,x=v_.x+.12*sin(uT*.3+v_.x*2.),r=.45+.55*n(x*9.+uT*.5),b=.25+.75*n(x*1.3-uT*.16+uK*7.),a=smoothstep(0.,.1,y)*pow(1.-y,1.7)*r*b;float e=(v_.x-uW.x)/(uW.y-uW.x);a*=smoothstep(0.,.14,e)*smoothstep(1.,.86,e);
        vec3 c=mix(vec3(.16,1.,.55),mix(vec3(.2,.65,1.),vec3(.95,.3,.85),n(x*.8+uK*3.+uT*.05)),smoothstep(.12,.75,y));gl_FragColor=vec4(c*a*uA*1.15,1.);}`}));o.frustumCulled=false;o.renderOrder=-6;g.add(o)}g.visible=false;return g})();skyG.add(polar);
// Von weitem ist die Höhle noch nicht gebaut: ein dunkler Vorhang im Gang verdeckt so lange den Durchblick
const hohlT=new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.3),new THREE.MeshBasicMaterial({color:'#16306e'}));hohlT.rotation.y=Math.PI/2;hohlT.position.set(18.05,IY+2.6,-27.6);hohlT.visible=false;scene.add(hohlT);
const hohl2=new THREE.Mesh(new THREE.PlaneGeometry(22,16),new THREE.MeshBasicMaterial({color:'#1a2558'}));hohl2.rotation.y=Math.PI/2;hohl2.position.set(.02,14,-32.5);hohl2.visible=false;scene.add(hohl2);
const bergAir={k:0};
function bergMood(dt,X,Z){const n=!below&&inW(X,Z)?[[0,0],[8,0],[-8,0],[0,8],[0,-8]].filter(([a,c])=>inW(X+a,Z+c)&&!old(X+a,Z+c)&&GB[col(X+a,Z+c)]===2).length/5:0;bergAir.k+=(n-bergAir.k)*Math.min(1,dt/1.8);return bergAir.k}
function bergTick(dt,t){if((bergT-=dt)<=0){bergT=.13;if(!below&&!deco&&bergAir.k>.01||[...bergCh].length&&bergAir.k<.01||bergIn())bergStream()}
  const vis=!below||bergIn();for(const l of bergCh.values())for(const o of l)o.visible=vis;const da=(x,...z)=>z.every(v=>chunks.has(parcel(x,v)));hohlT.visible=bergOn&&!deco&&!(hallOn?da(9,-38,-28):da(9,-31));hohl2.visible=hallOn&&!deco&&!hohlT.visible&&!da(-6,-38,-28);fallShow(dt,t);trailTick(dt);glitzTick(dt,fp&&!below&&!sky.night&&bergAir.k>.15);
  const a=bergAir.k*(1-sm(.02,.35,sky.day))*(1-sm(.45,.95,sky.cloud));polar.visible=a>.01&&!below;polU.uA.value=a;polU.uT.value=t*.001;ballTick(dt)}
const bergIn=()=>bergOn&&F.y>HTY-3&&F.y<24&&F.x>-11&&F.x<24&&F.z>-46&&F.z<-20;

/* ---------- Schneebälle: mit der Hand vom Schnee aufheben, unter „Waffen“ auswählen und werfen. Sie tun niemandem weh ---------- */
const BALLMAX=16,balls=[],ballG=new THREE.IcosahedronGeometry(.11,1);
function takeSnow(h){if((S.inv.snowb||0)>=BALLMAX){tip(`Mehr als ${BALLMAX} Schneebälle kannst du nicht tragen.`);return true}mined('Schneeball',()=>give('snowb',1,[h.x+.5,h.y+1.3,h.z+.5]));burst(h.x,h.y+.6,h.z,B.snow,3);snd('pop');return true}
const ballNow=()=>tool==='weapon'&&weaponNow()==='snowb';
function throwBall(px,py){if(!have('snowb'))return;S.inv.snowb--;F.swing=.01;snd('pop');const d=rayAt(px,py).direction,m=new THREE.Mesh(ballG,new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#5a6b80'}));m.position.set(F.x+d.x*.5,F.eye-.12+d.y*.5,F.z+d.z*.5);scene.add(m);balls.push({m,v:new THREE.Vector3(d.x*15,d.y*15+2.2,d.z*15),t:0});hotbar()}
function ballTick(dt){for(let i=balls.length;i--;){const b=balls[i],p=b.m.position;b.t+=dt;let hit=b.t>4||p.y<-DEEP;for(let k=0;k<3&&!hit;k++){b.v.y-=15*dt/3;p.addScaledVector(b.v,dt/3);const c=at(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z));if(c&&!free(c)&&c!==B.leaves)hit=true;else if(c===B.water)hit=true;
      for(const a of wtiere)if(a.on&&Math.hypot(a.x-p.x,a.z-p.z)<.6&&p.y>a.y-.1&&p.y<a.y+1.5){a.ph='alert';a.t=0;a.w=.05;hit=true}for(const a of pingus)if(a.on&&Math.hypot(a.x-p.x,a.z-p.z)<.45&&p.y<a.y+.9){pinguFlee(a);hit=true}}
    if(hit){burst(p.x-.5,p.y-.4,p.z-.5,B.snow,7);scene.remove(b.m);b.m.material.dispose();balls.splice(i,1)}}}
