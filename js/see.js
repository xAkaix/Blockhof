// Spiegelsee: stilles Wasser, das Himmel und Ufer spiegelt, eine Insel mit uralter Trauerweide, ein alter Steg mit Ruderboot und eine versunkene Ruine
const SEE=[61,97.5,12.5,13], ISL=[64,94.5], STEG=[51,55,95], RUI=[57,105], BOOTP=[53.7,98.1];   // See [x, z, Halbachsen], Mitte der Insel, Steg [x von, x bis, z], Mitte der Ruine, Platz des Bootes
const SEC=new Set;let inselOn=false,stegOn=false,ruiOn=false;const seAir={k:0};
const seKeep=(x,z)=>KEEP.has('Q'+parcel(x,z))||KEEP.has('q'+col(x,z)), inSe=(x,z)=>inW(x,z)&&!old(x,z)&&GB[col(x,z)]===5;
const seQ=(x,z)=>Math.hypot((x+.5-SEE[0])/SEE[2],(z+.5-SEE[1])/SEE[3]), islD=(x,z)=>Math.hypot(x+.5-ISL[0],(z+.5-ISL[1])*1.08)+(noise(x,z,3,811)-.5)*1.3;
// Säulen der versunkenen Ruine: [x, z, oberster Block, Höhe über dem Block]
const SAEUL=[[53,102,5,.2],[57,101,6,2.1],[61,102,4,.4],[53,106,6,.35],[61,106,6,1.35],[53,109,4,.3],[57,109,5,.1],[61,109,3,.5]];
function seeWorld(){SEC.clear();const frei=f=>{for(let z=84;z<112;z++)for(let x=46;x<76;x++)if(f(x,z)&&(seKeep(x,z)||!inSe(x,z)))return false;return true};
  inselOn=frei((x,z)=>islD(x,z)<5);stegOn=frei((x,z)=>x>=STEG[0]-1&&x<=STEG[1]&&(z===STEG[2]||z===STEG[2]+1));ruiOn=frei((x,z)=>Math.abs(x-RUI[0])<6&&Math.abs(z-RUI[1])<5);
  for(let z=80;z<114;z++)for(let x=44;x<77;x++){if(!inSe(x,z)||seKeep(x,z)||isSea(x,z))continue;const c=col(x,z),o=GH[c];if(o>7||W[idx(x,WATER,z)]!==B.water&&o!==7)continue;let h=Math.min(o,Math.round(5-3*sm(.95,.4,seQ(x,z))));
    if(inselOn){const e=islD(x,z);if(e<6.4)h=e<2.3?9:e<3.5?8:e<4.4?7:e<5.3?6:Math.min(Math.max(h,4),5)}if(h===o)continue;
    for(let y=Math.min(o,h)-2;y<=Math.max(o,h)+1;y++)W[idx(x,y,z)]=y>h?y<=WATER?B.water:0:h>7?y===h?B.grass:B.dirt:B.sand;GH[c]=h;GS[c]=h<8?1:0;SEC.add(c)}
  if(ruiOn){ // Bodenplatten, Mauerreste und eine erhöhte Mitte mit der einzigen Truhe
    const[X,Z]=RUI,put=(x,y,z,b)=>{W[idx(x,y,z)]=b};for(let z=Z-5;z<=Z+5;z++)for(let x=X-5;x<=X+5;x++){const h=GH[col(x,z)];if(hash(x,z,812)<.72)put(x,h,z,hash(z,x,812)<.35?B.stone:B.cobble)}
    const mauer=(x,z,n)=>{for(let y=GH[col(x,z)]+1;n-->0;y++)if(y<7)put(x,y,z,hash(x,y,z+813)<.3?B.stone:B.cobble)};for(let i=0;i<8;i++){mauer(X-3+i,Z+5,[3,3,1,0,0,2,1,1][i]);mauer(X-5,Z-3+i,[2,3,3,1,0,0,1,2][i])}for(let i=0;i<4;i++)mauer(X+5,Z-1+i,[1,2,3,2][i]);
    for(let z=Z-1;z<=Z+1;z++)for(let x=X-1;x<=X+1;x++)for(let y=GH[col(x,z)]+1;y<=4;y++)put(x,y,z,y===4?B.stone:B.cobble);put(X,5,Z,B.chest);CHESTS.push(idx(X,5,Z));
    for(const[x,z,y1]of SAEUL)for(let y=GH[col(x,z)]+1;y<=y1;y++)put(x,y,z,B.knoch)}
  if(stegOn)for(let x=STEG[0]-(GH[col(STEG[0]-1,STEG[2])]<7?1:0);x<=STEG[1];x++)for(const z of[STEG[2],STEG[2]+1])if(GH[col(x,z)]<7){W[idx(x,7,z)]=B.knoch;W[idx(x,8,z)]=0}
  // Schwertlilien am Ufer, einzelne große Seerosen auf dem Wasser
  for(let z=48;z<113;z++)for(let x=-8;x<76;x++){if(!inSe(x,z)||seKeep(x,z)||isSea(x,z))continue;const h=GH[col(x,z)],r=hash(x,z,814);
    if(W[idx(x,WATER,z)]===B.water){const d=WTOP-h-1;if(d>1&&d<4.6&&r<.03&&!W[idx(x,8,z)]&&!(ruiOn&&Math.abs(x-RUI[0])<4&&Math.abs(z-RUI[1])<4))W[idx(x,8,z)]=B.serose;continue}
    if(h<7||h>9||W[idx(x,h,z)]!==B.grass)continue;const i=idx(x,h+1,z);if(W[i]&&!FLORA.has(W[i])||r>.4||noise(x,z,5,815)<.42)continue;let n=false;for(let a=-2;a<3&&!n;a++)for(let c=-2;c<3;c++)if(inW(x+a,z+c)&&W[idx(x+a,WATER,z+c)]===B.water){n=true;break}if(n)W[i]=B.iris}}
function keepSee(raw){if(S.see)return false;S.see=1;if(raw?.v){const k=new Set(S.keep||[]);for(const p of S.land)k.add('Q'+p);const weg=new Set;
    for(let j=0;j<S.diff.length;j+=2){const b=S.diff[j+1],[x,y,z]=cellOf(S.diff[j]);if(y<1||wild(b)||x<-9||x>78||z<46||z>115)continue;if(b&&!FLORA.has(b)&&b!==B.water){for(let a=-3;a<4;a++)for(let c=-3;c<4;c++)if(inW(x+a,z+c))k.add('q'+col(x+a,z+c))}else if(x>43&&z>79&&y<10&&!k.has('Q'+parcel(x,z)))weg.add(j)}
    S.keep=[...k];if(weg.size)S.diff=S.diff.filter((_,j)=>{if(!weg.has(j&~1))return true;const[x,,z]=cellOf(S.diff[j&~1]);return old(x,z)||shape(x,z)[1]!==5||shape(x,z)[0]>7||k.has('q'+col(x,z))})}return true}
const WEIDE=[63,94];   // die alte Weide auf der Insel
function seeTrees(neu){S.trees=S.trees.filter(t=>{const c=col(t.x,t.z);return!SEC.has(c)||GH[c]>7&&t.y===GH[c]+1});if(!neu)return;const add=(x,z,h)=>{const y=GH[col(x,z)]+1,i=idx(x,y,z);if(W[idx(x,y-1,z)]!==B.grass||W[i]&&!FLORA.has(W[i]))return false;W[i]=BASE[i]=0;S.trees.push({x,y,z,h});return true};
  if(inselOn){S.trees=S.trees.filter(t=>islD(t.x,t.z)>6.4);add(...WEIDE,7)}const l=[];for(let z=66;z<112;z++)for(let x=-4;x<75;x++){const v=hash(x,z,816);if(v<.3&&inSe(x,z)&&!seKeep(x,z)&&!SEC.has(col(x,z))&&[8,9].includes(GH[col(x,z)]))l.push([v,x,z])}l.sort((a,b)=>a[0]-b[0]);let n=0;
  for(const[,x,z]of l){if(n>17)break;let d=9;for(let a=-4;a<5;a++)for(let c=-4;c<5;c++)if(inW(x+a,z+c)&&at(x+a,WATER,z+c)===B.water)d=Math.min(d,Math.hypot(a,c));if(d<1.4||d>4||stegOn&&Math.abs(z-STEG[2])<4&&x>42&&x<52||[-4,-2,0,2,4].some(a=>[-4,-2,0,2,4].some(c=>inW(x+a,z+c)&&(owned(x+a,z+c)||seKeep(x+a,z+c))))||RUINS.map(cellOf).some(r=>Math.hypot(r[0]-x,r[2]-z)<5)||S.trees.some(t=>Math.hypot(t.x-x,t.z-z)<5.5))continue;if(add(x,z,3+(hash(z,x,817)*3|0)))n++}}

/* ---------- Trauerweide ---------- */
// Hängender Zweig, 1 hoch: dünner Stiel mit schmalen Blättern rechts und links
GEO.weide=(()=>{const P=[],N_=[],K=[],q=(a,b,c)=>{const o=P.length/3;for(const p of[a,b,c]){P.push(...p);N_.push(p[0]*.6,.75,p[2]*.6+.3)}K.push(o,o+1,o+2,o,o+2,o+1)};for(let i=0;i<9;i++){const y=.5-i/9,s=i%2?1:-1,w=i*1.9,c=Math.cos(w),d=Math.sin(w);q([0,y+.05,0],[c*s*.8,y-.07,d*s*.8],[c*s*.25,y-.16,d*s*.25]);q([0,y,0],[-d*.75,y-.13,c*.75],[-d*.2,y-.2,c*.2])}q([-.12,.5,0],[.12,.5,0],[0,-.5,0]);const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));g.setIndex(K);return g})();
function weideModel(m,t){const x=t.x+.5,z=t.z+.5,y=t.y,h=t.h,alt=h>6,R=alt?3.9:1.75+h*.16,a=hash(t.z,t.x)*6.283,k=alt?1.9:1,top=y+h-(alt?.6:.1),G=alt?['#7f9f45','#93b352','#6f9040','#a4c062']:['#86ab4a','#9cc05a','#769c42','#aecb6a'],rinde=(u,nx)=>['#6b5a46','#7a6852','#5d4e3d'][(u*11+nx*2+9|0)%3],C=Math.cos(a),D=Math.sin(a);
  schlauch(m,[[x,y-.3,z,.46*k,.46*k],[x,y,z,.36*k,.36*k],[x+C*.03*k,y+.4*k,z+D*.03*k,.27*k,.27*k],[x+C*.14*k,y+h*.45,z+D*.14*k,.22*k,.22*k],[x+C*.05,top-.5,z+D*.05,.16*k,.16*k]],rinde,alt?12:8,2);
  for(let i=0;i<(alt?7:5);i++){const w=a+i*6.283/(alt?7:5)+.3*hash(i,t.x,818),L=R*(.62+.2*hash(i,t.z,818)),c=Math.cos(w),d=Math.sin(w),y0=y+h*(.45+.05*(i%3));schlauch(m,[[x+c*.06,y0-.1,z+d*.06,.12*k,.12*k],[x+c*L*.4,y0+(top-y0)*.75,z+d*L*.4,.085*k,.085*k],[x+c*L*.8,top+.35*k,z+d*L*.8,.05*k,.05*k],[x+c*L*1.1,top+.05,z+d*L*1.1,.02,.02]],rinde,6,2)}
  // Kuppel aus Laub, darüber und rundherum hängen lange Zweige bis fast zum Boden
  for(let i=0;i<(alt?24:13);i++){const w=a+i*2.4,q=R*.93*Math.sqrt(i/(alt?24:13)),s=R*(.32-.11*q/R);m.add('lo',G[i&3],x+Math.cos(w)*q,top+.62*k-1.25*k*(q/R)**2.2,z+Math.sin(w)*q,s*1.2,s*.85,s*1.2,0,0,i)}
  const n=alt?170:64;for(let i=0;i<n;i++){const w=a+i*2.39996,u=Math.sqrt((i+.5)/n),q=R*(.35+.72*u),o=top+.95*k-1.35*k*(q/R)**2.2+.25*hash(i,t.x,819),un=y+(alt?.1:.4)+(1-u)*h*.4+(alt?2.6:1.3)*hash(i,t.z,819)**1.6-(alt&&u>.8&&i%4===0?1.2:0),L=Math.max(.8,o-un);m.add('weide',G[(i+(hash(i,t.x,820)*4|0))&3],x+Math.cos(w)*q,o-L/2,z+Math.sin(w)*q,.15+.05*hash(i,3,820),L,.15,0,0,w)}}

// Aus der Ferne: dieselbe Form mit wenigen, breiteren Zweigen
function weideFern(m,t){const x=t.x+.5,z=t.z+.5,h=t.h,alt=h>6,R=alt?3.9:1.75+h*.16,k=alt?1.9:1,top=t.y+h-(alt?.6:.1),G=alt?['#7f9f45','#93b352','#6f9040']:['#86ab4a','#9cc05a','#769c42'],n=alt?64:22;m.add('blade','#6b5a46',x,t.y+h*.4,z,.42*k,h*.9,.42*k);
  for(let i=0;i<(alt?12:7);i++){const w=i*2.4,q=R*.9*Math.sqrt(i/(alt?12:7)),s=R*(.4-.12*q/R);m.add('lo',G[i%3],x+Math.cos(w)*q,top+.62*k-1.25*k*(q/R)**2.2,z+Math.sin(w)*q,s*1.2,s*.85,s*1.2)}
  for(let i=0;i<n;i++){const w=i*2.39996,u=Math.sqrt((i+.5)/n),q=R*(.35+.72*u),o=top+.95*k-1.35*k*(q/R)**2.2,un=t.y+(alt?.1:.4)+(1-u)*h*.4+(alt?2.4:1.2)*hash(i,t.z,819)**1.6;m.add('weide',G[i%3],x+Math.cos(w)*q,(o+un)/2,z+Math.sin(w)*q,.27,Math.max(.8,o-un),.27,0,0,w)}}

/* ---------- Zierde: Steg, Säulen, Steine, Blumen am Ufer ---------- */
const seCh=new Map,seDirty=new Set;let seT=0,seLand=0;
const SCHILD=[[55,90.5],[68.5,100.4]];   // Sonnensteine der Schildkröten
function stegZier(s){const Z=STEG[2],x0=STEG[0]-1.35,x1=STEG[1]+1.1,h=['#8d8474','#9b9180','#7f7668','#a49a88'];for(let x=x0,i=0;x<x1;x+=.31,i++){const r=hash(i,1,821),fehlt=i===9||i===14;if(fehlt)continue;s.add('box',h[(r*4|0)],x+.14,7.955+.012*Math.sin(i*1.7),Z+1+.07*(r-.5),.275,.085,2.14-.2*hash(i,2,821),.012*(hash(i,3,821)-.5),.03*(r-.5),.05*(hash(i,4,821)-.5))}
  for(const e of[0,1])s.add('box','#6f675a',(x0+x1)/2,7.86,Z+.2+e*1.6,x1-x0,.1,.12);
  for(let i=0;i<4;i++)for(const e of[-1,1]){const x=STEG[0]+.1+i*(STEG[1]-STEG[0]+.85)/3,z=Z+1+e*1.13,g=wetF(x,z)||1,o=i===3?.95:.3+.25*hash(i,e+2,822),l=.05*(hash(e+3,i,822)-.5)*4;s.add('taper','#776d5e',x,8+(o-g)/2,z,.105,o+g+.3,.105,l*.3,l*.25);s.add('lo','#9b9180',x,8+o,z,.09,.035,.09);s.add('hum','#6d9448',x+.02,8+o,z,.1,.06,.1);for(let j=0;j<3;j++)s.add('perle','#5f8a3f',x+.1*Math.cos(j*2),7.9-j*.12,z+.1*Math.sin(j*2),.05)}
  for(let i=0;i<5;i++)s.add('hum',i%2?'#7fa155':'#6d9448',x0+.8+i*1.35,7.985,Z+.25+1.5*hash(i,5,822),.26,.05,.2,0,0,i)}
// Verwitterte Säulen: gerillt, unten eine Platte, oben abgebrochen
function saeulZier(s,x,z,y1,o,i){const y0=GH[col(x,z)]+1,X=x+.5,Z=z+.5,H_=y1+1+o-y0,c=['#b9b7a6','#a9aa9a','#c6c2ae'];s.add('box','#a3a392',X,y0+.12,Z,.98,.24,.98,0,0,.1*i);s.add('cyl','#b3b2a0',X,y0+.32,Z,.45,.18,.45);schlauch(s,[[X,y0+.3,Z,.36,.36],[X+.02,y0+H_*.5,Z,.34,.34],[X+.03,y0+H_-.12,Z+.02,.32,.32],[X+.04,y0+H_,Z+.03,.2,.2]],(u,nx,ny)=>c[(Math.atan2(nx,ny)*3+9|0)%3],12,2);
  if(i%3===1){s.add('cyl','#b9b7a6',X+.03,y0+H_-.05,Z,.46,.14,.46);s.add('box','#c6c2ae',X+.03,y0+H_+.1,Z,.96,.2,.96,.02,.03,.1)}for(let j=0;j<9;j++){const w=j*2.2+i,y=y0+.3+(H_-.4)*hash(j,i,823);s.add('hum',j%2?'#5f8a4a':'#74a05a',X+Math.cos(w)*.31,y,Z+Math.sin(w)*.31,.14,.1,.14,Math.sin(w)*1.3,0,0)}}
function stein(s,x,y,z,k,i){s.add('lo',['#8e9494','#a3a8a4','#7c8584'][i%3],x,y+k*.25,z,k*1.2,k*.72,k,0,0,i*1.3);if(i%2)s.add('hum','#7fa155',x,y+k*.68,z,k*.75,k*.36,k*.62)}
function seBuild(a,c){const X=a*16,Z=c*16,s=new Plain,in_=(x,z)=>x>=X&&x<X+16&&z>=Z&&z<Z+16;
  for(let z=Z;z<Z+16;z++)for(let x=X;x<X+16;x++){if(!inSe(x,z)||owned(x,z)||isSea(x,z))continue;const h=GH[col(x,z)],r=hash(x,z,831),r2=hash(z,x,832);if(at(x,h,z)!==BASE[idx(x,h,z)]||at(x,h+1,z)&&at(x,h+1,z)!==B.water)continue;const w=at(x,WATER,z)===B.water,nah=[[1,0],[-1,0],[0,1],[0,-1]].some(([p,q])=>inW(x+p,z+q)&&(at(x+p,WATER,z+q)===B.water)!==w);
    if(nah&&r<(w?.12:.2))stein(s,x+.3+.4*r2,h+1,z+.5,(w?.34:.2)+.26*r2,x+z&7);
    else if(!w&&nah&&at(x,h,z)===B.grass&&r<.5)for(let i=0;i<7;i++){const q=i*.9+r*30;s.add('blade',i%2?'#6fae4c':'#8cc05a',x+.5+Math.cos(q)*.14,h+1.2,z+.5+Math.sin(q)*.14,.028,.45+.3*hash(i,x,z),.028,Math.sin(q)*.32,-Math.cos(q)*.32)}}
  if(stegOn&&in_(53,STEG[2])&&at(53,7,STEG[2])===B.knoch)stegZier(s);if(ruiOn)SAEUL.forEach(([x,z,y1,o],i)=>{if(in_(x,z)&&at(x,y1,z)===B.knoch)saeulZier(s,x,z,y1,o,i)});
  if(ruiOn&&in_(60,107)){schlauch(s,[[56.5,3.35,107.2,.33,.33],[58.1,3.3,107.7,.33,.33],[59.4,3.25,108,.3,.3]],(u,nx)=>nx>.2?'#b9b7a6':'#a9aa9a',12,2);s.add('box','#c6c2ae',60.2,3.35,107.6,.9,.3,.9,.2,.3,.5)}
  if(inselOn)SCHILD.forEach(([x,z],i)=>{if(in_(x,z)&&wetF(x,z)){const D=wetF(x,z);s.add('lo','#8e9494',x,WTOP-D*.5+.02,z,.95,D*.5+.1,.72,0,0,i);s.add('hum','#a3a8a4',x,WTOP-.04,z,.8,.16,.62,0,0,i);s.add('hum','#7fa155',x-.4,WTOP+.04,z+.15,.26,.07,.2)}});
  if(inselOn&&in_(...WEIDE))for(let i=0;i<16;i++){const w=i*2.4,q=.95+1.2*hash(i,1,833),x=WEIDE[0]+.5+Math.cos(w)*q,z=WEIDE[1]+.5+Math.sin(w)*q,h=GH[col(Math.floor(x),Math.floor(z))];if(h>7)s.add('hum',i%2?'#7fa155':'#6d9448',x,h+.97,z,.3+.2*hash(i,2,833),.1,.28)}
  const l=[];if(s.p.length){const q=new THREE.Mesh(s.geo(),matP);q.castShadow=q.receiveShadow=true;scene.add(q);l.push(q)}return l}
function seStream(){const x=fp?F.x:C.x,z=fp?F.z:C.z,A=Math.floor(x/16),E=Math.floor(z/16),R=low()?30:42,dst=(a,c)=>Math.hypot(Math.max(a*16-x,x-a*16-16,0),Math.max(c*16-z,z-c*16-16,0)),drop=k=>{seCh.get(k).forEach(q=>{scene.remove(q);q.geometry.dispose()});seCh.delete(k)};
  if(seLand!==S.land.length){seLand=S.land.length;for(const k of seCh.keys())seDirty.add(k)}for(const k of seCh.keys()){const[a,c]=k.split(',').map(Number);if(dst(a,c)>R+10)drop(k)}
  let best=null,b=R;for(let c=E-3;c<=E+3;c++)for(let a=A-3;a<=A+3;a++){if(a<-1||a>4||c<2||c>7)continue;const k=a+','+c,d=dst(a,c);if(d>R||seCh.has(k)&&!seDirty.has(k))continue;if(d<=b){b=d;best=[k,a,c]}}
  if(best){const[k,a,c]=best;if(seCh.has(k))drop(k);seDirty.delete(k);seCh.set(k,seBuild(a,c))}}

/* ---------- Spiegelung ---------- */
// Die Welt wird ein zweites Mal von unterhalb der Wasserfläche gezeichnet, klein und nur jedes zweite Bild. Läuft das Gerät dabei zu langsam, bleibt es bei der einfachen Himmelsspiegelung.
const spC=new THREE.PerspectiveCamera,spM=new THREE.Matrix4;let spRT=null,spI=0,spLahm=0,spAus=0,spJede=2,spZwang=false,spZeit=0;
const _sd=new THREE.Vector3,_sp=new THREE.Plane,_s4=new THREE.Vector4,_sq=new THREE.Vector4;
function spiegeln(dt){const U=WU;U.uSee.value.set(SEE[0],SEE[1],SEE[2]*1.12,SEE[3]*1.08);const d=Math.hypot((F.x-SEE[0])/SEE[2],(F.z-SEE[1])/SEE[3]),nah=fp&&!below&&!deco&&seAir.k>.05&&d<2.7&&cam.position.y>WTOP+.06;
  if(spAus>0)spAus-=dt;const on=nah&&(spZwang||spAus<=0);
  if(on&&!spZwang){spZeit+=(Math.min(dt,.2)-spZeit)*.04;if(spZeit>.036&&spI>40){spLahm+=dt;if(spLahm>2.5){spLahm=0;if(spJede<3)spJede=3;else spAus=90}}else spLahm=Math.max(0,spLahm-dt)}else{spI=0;spZeit=.016}
  U.uSpA.value+=((on&&spRT?1:0)-U.uSpA.value)*Math.min(1,dt*3);if(!on)return;if(spI++%spJede&&!spZwang)return;
  if(!spRT){const w=low()?448:640;spRT=new THREE.WebGLRenderTarget(w,w>>1);U.uSp.value=spRT.texture}
  // Kamera an der Wasserfläche gespiegelt
  cam.updateMatrixWorld();cam.getWorldDirection(_sd);const p=cam.position;spC.position.set(p.x,2*WTOP-p.y,p.z);spC.up.set(0,1,0);spC.lookAt(p.x+_sd.x,2*WTOP-p.y-_sd.y,p.z+_sd.z);spC.near=cam.near;spC.far=cam.far;spC.projectionMatrix.copy(cam.projectionMatrix);spC.updateMatrixWorld();spC.matrixWorldInverse.copy(spC.matrixWorld).invert();
  spM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(spC.projectionMatrix).multiply(spC.matrixWorldInverse);U.uSpM.value.copy(spM);
  // alles unter Wasser abschneiden
  _sp.setComponents(0,1,0,-WTOP-.02).applyMatrix4(spC.matrixWorldInverse);_s4.set(_sp.normal.x,_sp.normal.y,_sp.normal.z,_sp.constant);const e=spC.projectionMatrix.elements;_sq.set((Math.sign(_s4.x)+e[8])/e[0],(Math.sign(_s4.y)+e[9])/e[5],-1,(1+e[10])/e[14]);_s4.multiplyScalar(2/_s4.dot(_sq));e[2]=_s4.x;e[6]=_s4.y;e[10]=_s4.z+1;e[14]=_s4.w;spC.projectionMatrixInverse.copy(spC.projectionMatrix).invert();
  const a=arm.visible,s=gl.shadowMap.autoUpdate,weg=[wasser,...[...wetCh.values()].flatMap(o=>o.o)];weg.forEach(o=>o.visible=false);arm.visible=false;gl.shadowMap.autoUpdate=false;skyG.position.copy(spC.position);skyG.updateMatrixWorld(true);
  gl.setRenderTarget(spRT);gl.clear();gl.render(scene,spC);gl.setRenderTarget(null);weg.forEach(o=>o.visible=true);arm.visible=a;gl.shadowMap.autoUpdate=s;skyG.position.copy(cam.position);skyG.updateMatrixWorld(true)}

/* ---------- Ruderboot ---------- */
const BT={in:false,x:0,z:0,yaw:0,v:0,w:0,t:0,r:0,m:null,R:null};
const bootFrei=(x,z,yaw)=>{const s=Math.sin(yaw),c=Math.cos(yaw);for(const[l,q]of[[1.55,0],[1.05,.45],[1.05,-.45],[0,.62],[0,-.62],[-1.05,.5],[-1.05,-.5],[-1.4,0]]){const X=Math.floor(x+s*l+c*q),Z=Math.floor(z+c*l-s*q);if(!inW(X,Z)||isSea(X,Z)||wetD(X,Z)<.6||at(X,8,Z)&&!free(at(X,8,Z))||SCHILD.some(p=>inselOn&&Math.hypot(p[0]-x-s*l-c*q,p[1]-z-c*l+s*q)<.75)||ruiOn&&SAEUL.some(p=>p[2]+1+p[3]>7.4&&Math.hypot(p[0]+.5-x-s*l-c*q,p[1]+.5-z-c*l+s*q)<.45))return false}return true};
function bootMake(){const s=new Plain,n=12,m=8,L=1.62,hw=u=>.64*Math.pow(Math.max(0,1-Math.pow(Math.abs(u<0?u*.86:u),2.6)),.62),ro=u=>.36+.2*u*u*(u>0?1.2:.7),ki=u=>-.2+.3*Math.pow(Math.abs(u),4),pt=(i,j,k,d)=>{const u=i/n*2-1,w=(j/m*2-1),W_=Math.max(.012,hw(u))*k,y=ki(u)+d+(ro(u)-ki(u)-d)*Math.pow(Math.abs(w),2.4);return[Math.sign(w)*Math.pow(Math.abs(w),.75)*W_,y,u*L*(k<1?.975:1)]},A=[],I=[];
  for(let i=0;i<=n;i++){A.push([]);I.push([]);for(let j=0;j<=m;j++){A[i].push(pt(i,j,1,0));I[i].push(pt(i,j,.9,.17))}}const f=(i,j)=>['#8a6a48','#7b5d3e','#94744f'][(j*2+i%5)%3],pr=(G,inv)=>flaeche(s,G,f,inv);pr(A,false);pr(I,true);
  for(const e of[0,m])schlauch(s,A.map(r=>[r[e][0],r[e][1]+.015,r[e][2],.045,.045]),()=>'#6b4f34',6,1);
  schlauch(s,[[0,ki(1)-.03,L-.02,.04,.03],[0,(ki(1)+ro(1))/2,L,.04,.03],[0,ro(1)+.03,L,.045,.04]],()=>'#6b4f34',7,2);
  s.add('box','#a5845c',0,.03,-.1,.44,.03,1.7);for(const[z,w]of[[-.55,.84],[.35,.86],[.98,.5]])s.add('box','#a98a62',0,.2,z,w,.05,.26);for(const v of[false,true])flaeche(s,[A[0].map(q=>[q[0]*.99,q[1],-L+(v?.05:.01)]),A[0].map(q=>[q[0]*.99,ro(-1),-L+(v?.05:.01)])],()=>'#7b5d3e',v);schlauch(s,[[-hw(-1),ro(-1),-L+.03,.04,.045],[0,ro(-1)+.02,-L+.03,.04,.045],[hw(-1),ro(-1),-L+.03,.04,.045]],()=>'#6b4f34',6,2);s.add('hum','#7fa155',.3,.02,-.95,.16,.05,.14);s.add('lo','#6b4f34',0,.62,1.56,.05,.09,.06);
  for(const e of[-1,1])s.add('cyl','#4d4a46',e*.63,.42,-.02,.035,.12,.035);const b=teil(s),ru=e=>{const q=new Plain;q.add('cyl','#9b7c54',e*.35,0,0,.028,2.05,.028,0,1.5708);q.add('ball','#8a6a48',e*1.5,0,0,.3,.018,.095);q.add('cyl','#6b4f34',-e*.68,0,0,.036,.2,.036,0,1.5708);const o=teil(q,e*.63,.47,-.02);o.rotation.order='YXZ';return o},R=[ru(-1),ru(1)],D=[],DI=[];
  // Unsichtbarer Deckel im Rumpf: Er hält das Seewasser aus dem Boot heraus
  for(let i=0;i<=24;i++){const u=i/12-1,x=hw(u)*Math.pow(Math.min(1,Math.max(0,(.1-ki(u))/(ro(u)-ki(u)))),.75/2.4)*.97;D.push(-x,.1,u*L*.985,x,.1,u*L*.985);if(i<24){const o=i*2;DI.push(o,o+2,o+1,o+1,o+2,o+3)}}
  const dg=new THREE.BufferGeometry;dg.setAttribute('position',new THREE.Float32BufferAttribute(D,3));dg.setIndex(DI);const dk=new THREE.Mesh(dg,new THREE.MeshBasicMaterial({colorWrite:false,transparent:true,side:THREE.DoubleSide}));dk.renderOrder=-2;
  const M=grp(b,dk,...R);M.rotation.order='YXZ';b.receiveShadow=false;scene.add(M);BT.m=M;BT.R=R}
function bootSave(){S.boot=[+BT.x.toFixed(2),+BT.z.toFixed(2),+BT.yaw.toFixed(3)]}
function bootHeim(){const l=[S.boot,[...BOOTP,1.62],[...BOOTP,-1.5]];for(let i=0;i<60;i++){const a=i*2.4,q=.2*i;l.push([SEE[0]+Math.cos(a)*q,SEE[1]+Math.sin(a)*q,a])}const b=l.find(b=>b&&bootFrei(...b));if(!b)return false;[BT.x,BT.z,BT.yaw]=b;return true}
function bootTap(px,py){if(!BT.m||!BT.m.visible||BT.in||tool!=='hand')return false;const r=rayAt(px,py);let hit=false;for(const l of[-1,-.4,.2,.8,1.3]){V.set(BT.x+Math.sin(BT.yaw)*l,WTOP+.2,BT.z+Math.cos(BT.yaw)*l);if(r.distanceSqToPoint(V)<.36)hit=true}if(!hit)return false;const h=raycast(r.origin,r.direction);if(h&&h.t<V.distanceTo(r.origin)-1.6)return false;
  if(Math.hypot(BT.x-F.x,BT.z-F.z)>4.2){tip('Zu weit weg. Geh näher heran.');return true}bootEin();return true}
function bootEin(){BT.in=true;BT.v=BT.w=0;F.vy=0;F.wet=false;F.yaw=BT.yaw+Math.PI;F.pitch=-.08;rise=null;snd('place');document.body.classList.add('imboot');if(!S.stats.boot)tip('Mit dem Kreis links ruderst du. Der Pfeil bringt dich wieder an Land.');stat('boot')}
function bootAus(){if(!BT.in)return;let b=null,bv=99;for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const X=Math.floor(BT.x)+a,Z=Math.floor(BT.z)+c;if(!inW(X,Z)||wetD(X,Z))continue;const y=topOf(X,Z)+1,d=Math.hypot(X+.5-BT.x,Z+.5-BT.z);if(y<8||y>10||d>4||d>=bv||blocked(X+.5,y,Z+.5))continue;bv=d;b=[X+.5,y,Z+.5]}
  BT.in=false;BT.v=BT.w=0;document.body.classList.remove('imboot');bootSave();if(b)[F.x,F.y,F.z]=b;else{F.x=BT.x+Math.cos(BT.yaw)*1.1;F.z=BT.z-Math.sin(BT.yaw)*1.1;F.y=WTOP-.4}F.vy=0;F.eye=F.y+1.5;F.base=Math.floor(F.y+.01);F.ground=!!b;snd('place')}
function bootRudern(dt,mx,mz){const s0=BT.yaw,vor=-mz;BT.v+=((vor>0?vor*2.9:vor*1.2)-BT.v)*Math.min(1,dt*(Math.abs(vor)>.05?.95:.45));BT.w+=(-mx*.85*(.55+.45*Math.min(1,Math.abs(BT.v)))-BT.w)*Math.min(1,dt*2.2);
  const y=BT.yaw+BT.w*dt;const dr=(y,n)=>{if(bootFrei(BT.x,BT.z,y)){BT.yaw=y;return true}for(const e of[.05,.12])for(let i=0;i<8;i++){const x=BT.x+Math.cos(i*.785)*e,z=BT.z+Math.sin(i*.785)*e;if(bootFrei(x,z,y)){BT.x=x;BT.z=z;BT.yaw=y;return true}}return false};
  if(!dr(y))BT.w*=-.3;   // stößt es an, rutscht es ein Stück zur Seite und dreht sich vorbei
const nx=BT.x+Math.sin(BT.yaw)*BT.v*dt,nz=BT.z+Math.cos(BT.yaw)*BT.v*dt;if(bootFrei(nx,nz,BT.yaw)){BT.x=nx;BT.z=nz}else if(bootFrei(nx,BT.z,BT.yaw)){BT.x=nx;BT.v*=.96}else if(bootFrei(BT.x,nz,BT.yaw)){BT.z=nz;BT.v*=.96}else{const e=.6*dt,l=Math.random()<.5?1:-1;if(!(Math.abs(BT.v)>.3&&(BT.dl&&dr(BT.yaw+BT.dl*e)||dr(BT.yaw+(BT.dl=l)*e))))BT.v*=.8;BT.v*=.97}F.yaw+=BT.yaw-s0;
  const kraft=Math.min(1,Math.abs(vor)+Math.abs(mx)*.7);BT.r+=dt*(kraft>.08?1.9+1.1*kraft:0);BT.kraft=(BT.kraft||0)+(kraft-(BT.kraft||0))*Math.min(1,dt*4);if((BT.t-=dt)<=0&&(Math.abs(BT.v)>.25||kraft>.2)){BT.t=.55;const e=BT.seite=-(BT.seite||1);wripple(BT.x+Math.cos(BT.yaw)*e*1.7,BT.z-Math.sin(BT.yaw)*e*1.7,.5);if(BT.v>1)wripple(BT.x+Math.sin(BT.yaw)*1.5,BT.z+Math.cos(BT.yaw)*1.5,.4)}
  F.x=BT.x-Math.sin(BT.yaw)*.55;F.z=BT.z-Math.cos(BT.yaw)*.55;F.y=WTOP-.1;F.vy=0;F.wet=F.ground=false;F.base=8;F.eye+=(WTOP+1.12+.02*Math.sin(WU.uT.value*1.1)-F.eye)*Math.min(1,dt*7)}
function bootTick(dt){const nah=stegOn&&seAir.k>.02||BT.in||BT.m&&BT.m.visible&&Math.hypot(BT.x-F.x,BT.z-F.z)<60;if(!nah){if(BT.m)BT.m.visible=false;return}if(!BT.m){bootMake();if(!bootHeim()){BT.m.visible=false;BT.weg=true}}if(BT.weg)return;if(BT.in&&(!fp||Math.hypot(BT.x-F.x,BT.z-F.z)>3)){BT.in=false;document.body.classList.remove('imboot');bootSave()}   // zum Beispiel nach Hause gereist
  if(!BT.in&&(BT.pr=(BT.pr||0)-dt)<=0){BT.pr=2;if(!bootFrei(BT.x,BT.z,BT.yaw)&&Math.hypot(BT.x-F.x,BT.z-F.z)<30){S.boot=null;bootHeim()}}
  const t=WU.uT.value,m=BT.m;m.visible=!below;m.position.set(BT.x,WTOP+.018*Math.sin(t*1.1),BT.z);m.rotation.set(.012*Math.sin(t*.9)-.02*BT.v*.4,BT.yaw,.018*Math.sin(t*.75+1)+BT.w*.05);const k=BT.in?BT.kraft||0:0;BT.R.forEach((o,i)=>{const e=i?1:-1,a=BT.r+(i?0:0);o.rotation.set(0,e*(k*.55*Math.cos(a)+(1-k)*(BT.in?.15:1.25)),-e*(BT.in?.2+k*.17*Math.sin(a)+.08*(1-k):-.02))})}

/* ---------- Nebel am Morgen, Stimmung ---------- */
const seNeb=[...Array(12)].map((_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft_glow,transparent:true,depthWrite:false,opacity:0}));s.visible=false;s.renderOrder=5;scene.add(s);return{s,i:i*1.7}});
function seMood(dt,X,Z){const n=!below&&inW(X,Z)?[[0,0],[8,0],[-8,0],[0,8],[0,-8]].filter(([a,c])=>inSe(X+a,Z+c)).length/5:0;seAir.k+=(n-seAir.k)*Math.min(1,dt/1.8);return seAir.k}
function seNebel(dt,on){const h=hourOf(S.t),k=on?sm(4.2,5.6,h)*(1-sm(8,9.8,h)):0,l=.25+.75*sky.day;for(const o of seNeb){o.i+=dt*.07;const s=o.s;s.visible=k>.01;if(!s.visible)continue;const a=o.i*.35+o.i*2.1%6.3,q=.35+.6*((o.i*.618)%1);s.position.set(SEE[0]+Math.cos(a)*q*SEE[2],WTOP+.55+.25*Math.sin(o.i),SEE[1]+Math.sin(a)*q*SEE[3]);s.scale.set(9+2*Math.sin(o.i*.9),2.3,1);s.material.color.setRGB(l,l,l*1.02);s.material.opacity=.3*k*Math.min(1,Math.hypot(s.position.x-F.x,s.position.z-F.z)/5)}}
// Seerosen lassen sich nur aufs Wasser setzen: Der Strahl trifft die Wasserfläche
function seePlant(px,py){if(ITEMS[sel.build]?.b!==B.serose)return false;const r=rayAt(px,py),t=(WTOP-r.origin.y)/r.direction.y;if(!(t>0))return true;if(t>REACH){tip('Zu weit weg. Geh näher heran.');return true}const x=Math.floor(r.origin.x+r.direction.x*t),z=Math.floor(r.origin.z+r.direction.z*t),h=raycast(r.origin,r.direction);
  if(h&&h.t<t-.2||!inW(x,z)||at(x,WATER,z)!==B.water){tip('Seerosen schwimmen auf dem Wasser.');return true}place(x,8,z);return true}
function seePflanze(m,b,x,y,z){const r=hash(x,z,3),X=x+.3+r*.4,Z=z+.3+hash(z,x,4)*.4;
  if(b===B.serose){const c=[['#f7a9c4','#ffd9e6','#ffffff'],['#ffffff','#fff3f7','#fffbe8'],['#c9a4f0','#e6d2ff','#f6ecff'],['#ffe08a','#fff0bd','#fffbe6']][hash(z,x,841)*4|0],q=y-.115,g=m.glow,nacht=hash(x,z,842)<.4;for(let i=0;i<3;i++){const a=r*9+i*2.1;m.add('pad',['#4f9a48','#5fae52','#438b46'][i],X+Math.cos(a)*.24*(i?1:0),q-.012+i*.006,Z+Math.sin(a)*.24*(i?1:0),.3-.05*i,.4,.3-.05*i,0,0,a)}
    if(nacht)m.glow=[.55,.42,.62,0];for(let k=0;k<3;k++)for(let i=0;i<8-k;i++){const a=i*6.283/(8-k)+k*.4,d=.15-.045*k;m.add('lo',c[k],X+Math.cos(a)*d,q+.06+.045*k,Z+Math.sin(a)*d,.045,.022,.1-.014*k,-.4-.35*k,0,1.5708-a)}m.add('lo','#ffc93f',X,q+.13,Z,.045,.04,.045);m.glow=g;return}
  // Schwertlilie: schmale Blätter wie Schwerter, drei hängende und drei stehende Blütenblätter
  const c=[['#6a4fc4','#8f78e0'],['#4f6fd0','#8aa4ee'],['#8a4fc0','#b48ae6'],['#f0c53a','#ffe27a']][hash(z,x,843)*4.2|0]||['#6a4fc4','#8f78e0'];for(let i=0;i<7;i++){const a=i*.9+r*8,h=.42+.22*hash(i,x,z);m.add('blade',i%2?'#5f9e55':'#4f8d4a',X+Math.cos(a)*.08,y+h/2,Z+Math.sin(a)*.08,.034,h,.016,Math.sin(a)*.22,-Math.cos(a)*.22)}
  for(let k=0;k<2;k++){const a0=r*7+k*2.6,h=.66-.16*k,A=X+Math.cos(a0)*.07*(k+.3),D=Z+Math.sin(a0)*.07*(k+.3);m.add('stem','#5f9e55',A,y+h/2,D,.013,h,.013);for(let i=0;i<3;i++){const a=a0+i*2.094;m.add('lo',c[0],A+Math.cos(a)*.085,y+h+.005,D+Math.sin(a)*.085,.045,.018,.085,.55,0,1.5708-a);m.add('lo','#ffd84a',A+Math.cos(a)*.05,y+h+.03,D+Math.sin(a)*.05,.012,.01,.03,.3,0,1.5708-a);m.add('lo',c[1],A+Math.cos(a+1.05)*.03,y+h+.09,D+Math.sin(a+1.05)*.03,.034,.08,.02,0,0,1.5708-a-1.05)}}}
function seeTick(dt,t){if((seT-=dt)<=0){seT=.13;if(!below&&!deco&&seAir.k>.01||seCh.size&&seAir.k<.01)seStream()}for(const l of seCh.values())for(const o of l)o.visible=!below;const on=fp&&!below&&!deco&&seAir.k>.05;bootTick(dt);seNebel(dt,on);seeTiere(dt,on)}
