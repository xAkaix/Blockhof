// Goldwüste: geschwungene Dünen, Oase mit Dattelpalmen, rote Felsen mit Steinbogen, verschütteter Tempel und ein riesiges Skelett
const OAS=[87,19.5,7.4,5.8], BOGEN=[97,1], SKEL=[104,50], TMP=[93,32,110,44], WMESA=[[107,-7,4.8,3.8,7],[79,37,3.4,4,5],[107,21,4.2,4.6,6],[70,24,3.2,3.4,4]];   // Oase [x, z, Halbachsen], Felsbogen, Skelett, Tempel [x0, z0, x1, z1], rote Felsen [x, z, Halbachsen, Höhe]
const WUC=new Set, WMES=new Set, BOGC=new Set;let oasOn=false,bogOn=false,skelOn=false,tempOn=false;
KLICHT[B.glyph]=TINT.length;TINT.push(['eis9',[1.15,.93,.6],'#ffd58a']);GLOW.push(null);
const wuKeep=(x,z)=>KEEP.has('X'+parcel(x,z))||KEEP.has('x'+col(x,z));
const inWu=(x,z)=>inW(x,z)&&!old(x,z)&&GB[col(x,z)]===3;
const oasQ=(x,z)=>Math.hypot((x+.5-OAS[0])/OAS[2],(z+.5-OAS[1])/OAS[3])+(noise(x,z,4,511)-.5)*.34;
const tmpD=(x,z)=>Math.hypot(Math.max(TMP[0]-x,x-TMP[2],0),Math.max(TMP[1]-z,z-TMP[3],0)), skelQ=(x,z)=>Math.hypot((x-SKEL[0])/9.5,(z-SKEL[1])/4.6), bogQ=(x,z)=>Math.hypot((x-BOGEN[0])/10,(z-BOGEN[1])/5.5);
const mesaQ=(m,x,z)=>Math.hypot((x+.5-m[0])/m[2],(z+.5-m[1])/m[3])+(noise(x,z,3,512)-.5)*.42;
// Höhe der Dünen: eine lange, sanfte Seite und eine steilere, dazwischen flache Täler
function duneH(x,z,o){const w=noise(x,z,14,513)*1.5+noise(x,z,31,514)*1.2,u=(x*.93+z*.36)/16.5+w,f=u-Math.floor(u),r=f<.66?sm(0,.66,f):1-sm(.66,1,f),A=.45+.75*noise(x,z,19,515);return 8.2+(Math.min(o,13)-8)*.42+4.9*r*A}

function wuesteWorld(){
  mkOrte=null;WUC.clear();WMES.clear();BOGC.clear();const frei=f=>{for(let z=-34;z<62;z++)for(let x=54;x<119;x++)if(f(x,z)&&(wuKeep(x,z)))return false;return true};
  oasOn=frei((x,z)=>oasQ(x,z)<1.3);tempOn=frei((x,z)=>tmpD(x,z)<4||x>109&&x<119&&z>31&&z<45);bogOn=frei((x,z)=>bogQ(x,z)<1.1);skelOn=frei((x,z)=>skelQ(x,z)<1.1);
  const ru=RUINS.map(cellOf),nh=new Map,fest=new Set;
  for(let z=-34;z<62;z++)for(let x=54;x<112;x++){if(!inWu(x,z)||wuKeep(x,z))continue;const c=col(x,z),o=GH[c],rim=rimD(x,z);if(rim<17)continue;
    let edge=9;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]])for(let r=1;r<edge;r++){const X=Math.round(x+a*r),Z=Math.round(z+b*r);if(!inWu(X,Z)||wuKeep(X,Z))edge=r}
    const rd=Math.min(...ru.map(r=>Math.hypot(r[0]-x,r[2]-z))),fr=sm(0,8,edge)*sm(3.4,8,rd)*sm(17,24,rim);let h=o+(duneH(x,z,o)-o)*fr;
    const zu=(q,a,b,v)=>{h=v+(h-v)*sm(a,b,q)};
    if(bogOn)zu(bogQ(x,z),.75,1.7,9);if(skelOn)zu(skelQ(x,z),.9,1.7,9);if(tempOn){zu(tmpD(x,z),1,7,9);if(z>TMP[3]&&x>98&&x<112)h=Math.max(h,14.4-(z-TMP[3])*1)}
    let m=false;if(rd>4)for(const M of WMESA){const q=mesaQ(M,x,z);if(q<1&&!(tempOn&&tmpD(x,z)<3)){h=Math.max(h,Math.max(9,Math.round(h))+(q<.66?M[4]:Math.ceil(M[4]*.55)));m=true}}
    if(oasOn){const q=oasQ(x,z);if(q<1.62){h=q<.4?4:q<.72?5:q<1?6:q<1.2?7:8;m=false;fest.add(c)}else zu(q,1.62,3,8)}
    h=Math.max(5,Math.min(24,Math.round(h)));nh.set(c,h);if(m)WMES.add(c)}
  const H_=c=>nh.get(c)??GH[c];
  // keine Stufe im Sand ist höher als ein Block
  for(let n=0;n<14;n++){let ch=false;for(const[c,h]of nh){if(WMES.has(c)||fest.has(c))continue;let k=h;for(const d of[1,-1,N,-N])if(!WMES.has(c+d))k=Math.min(k,H_(c+d)+1);if(k<h){nh.set(c,k);ch=true}}if(!ch)break}
  for(let n=0;n<8;n++){let ch=false;for(const[c,h]of nh){if(WMES.has(c)||fest.has(c)||tempOn&&tmpD(c%N-OFF,(c/N|0)-OFF)<1)continue;let k=h;for(const d of[1,-1,N,-N])if(!WMES.has(c+d)&&(!nh.has(c+d)?GB[c+d]===3&&!old((c+d)%N-OFF,((c+d)/N|0)-OFF):n))k=Math.max(k,H_(c+d)-1);if(k>h){nh.set(c,k);ch=true}}if(!ch&&n)break}   // und am Rand der Wüste schließt der Sand sauber an
  for(const[c,h]of nh){const x=c%N-OFF,z=(c/N|0)-OFF,o=GH[c],q=oasOn?oasQ(x,z):9,gr=q>1.02&&q<1.42+noise(x,z,3,516)*.5&&h===8,me=WMES.has(c);
    for(let y=Math.min(o,h)-5;y<=Math.max(o,h)+1;y++){if(y<2)continue;const i=idx(x,y,z),v=W[i];if(y>h){if(y>o+1||v!==B.cobble&&v!==B.chest)W[i]=y<=WATER?B.water:0;continue}
      if(v===B.cobble||v===B.chest)continue;
      W[i]=me?B.rsand:gr&&y>h-3?(y===h?B.grass:B.dirt):y>h-3?B.sand:y>h-5?B.rsand:!v||v===B.sand||FLORA.has(v)||v===B.cactus?B.stone:v}
    GH[c]=h;GS[c]=gr?0:1;if(h!==o)WUC.add(c);
    const r=hash(z,x),u=idx(x,h+1,z);if(!me&&!W[u]&&h>7&&tmpD(x,z)>2&&skelQ(x,z)>1&&bogQ(x,z)>1.1){if(q>1.7&&r<.013)W[u]=B.cactus;else if(gr&&r<.2)W[u]=[B.flowerY,B.roseR,B.tuft,B.flowerB,B.roseP][hash(x,z,518)*5|0]}}
  if(bogOn)bogenBau();if(tempOn)tempelBau();
  if(skelOn){const y=GH[col(...SKEL)]+1;for(let i=0;i<5;i++)for(const s of[-3,3])for(let k=0;k<3;k++)knochen(SKEL[0]-4+i*2,y+k,SKEL[1]+s);for(let x=0;x<3;x++)for(let z=-1;z<2;z++)for(let k=0;k<2;k++)knochen(SKEL[0]-9+x,y+k,SKEL[1]+z)}}
const knochen=(x,y,z)=>{if(!W[idx(x,y,z)]||W[idx(x,y,z)]===B.cactus)W[idx(x,y,z)]=B.knoch};
function bogenBau(){const[X,Z]=BOGEN;for(let x=X-11;x<=X+11;x++)for(let z=Z-4;z<=Z+4;z++)for(let y=8;y<21;y++){const n=(noise(x+y,z*2+y,3,521)-.5)*.2,e=Math.hypot((x+.5-X)/8.3,(y-8)/10)+n,w=1.35+1.5*Math.max(0,1-(y-8)/6)+n*3;if(e>.7&&e<1.08&&Math.abs(z+.5-Z)<w){const i=idx(x,y,z);if(!W[i]||W[i]===B.cactus){W[i]=B.rsand;BOGC.add(col(x,z))}}}}
function tempelBau(){const[x0,z0,x1,z1]=TMP,f=(a,b,y0,y1,c,d,v)=>{for(let x=a;x<=b;x++)for(let z=c;z<=d;z++)for(let y=y0;y<=y1;y++)W[idx(x,y,z)]=typeof v==='function'?v(x,y,z):v},S_=B.sstein,g=9;
  f(x0,x1,g+1,16,z0,z1,0);f(x0,x1,g-1,g,z0,z1,S_);
  // Säulen vor dem Eingang, einige sind abgebrochen
  for(const[z,h]of[[33,5],[36,5],[40,3],[43,5]])f(95,95,g+1,g+h,z,z,S_);f(95,95,g+6,g+6,33,36,S_);W[idx(94,g+1,41)]=W[idx(93,g+1,34)]=S_;
  // Halle mit Dach, im Dach ein Loch
  f(99,x1,g+1,g+5,33,43,(x,y,z)=>x===99||x===x1||z===33||z===43?S_:0);f(99,x1,g+6,g+6,33,43,(x,y,z)=>x>101&&x<104&&z>34&&z<37||hash(x,z,522)<.05?0:S_);f(99,99,g+1,g+4,37,39,0);
  f(98,98,g+5,g+7,35,41,(x,y,z)=>Math.abs(z-38)<=3-(y-g-5)?S_:0);
  for(const x of[102,107])for(const z of[35,41])f(x,x,g+1,g+5,z,z,S_);
  for(const x of[101,104,106,109])for(const z of[33,43])W[idx(x,g+3,z)]=B.glyph;for(const z of[36,40])W[idx(99,g+3,z)]=B.glyph;W[idx(x1,g+3,35)]=W[idx(x1,g+3,41)]=B.glyph;
  for(let z=39;z<44;z++)for(let x=99;x<=x1;x++)if(noise(x,z,4,523)+(z-39)*.12>.45)W[idx(x,g+7,z)]=B.sand;   // Sand ist über das Dach geweht
  f(100,101,g+1,g+1,41,42,B.sand);W[idx(103,g+1,42)]=B.sand;
  // Treppe hinunter und Schatzkammer
  for(let x=104;x<=x1;x++){const y=Math.max(3,g-(x-103));f(x,x,y-1,y,36,40,S_);for(let z=36;z<=40;z++)for(let k=y+1;k<=g;k++)W[idx(x,k,z)]=z===36||z===40?S_:x<109||k<7?0:S_}
  f(110,117,2,8,34,42,(x,y,z)=>x===110||x===117||z===34||z===42||y<4||y>7?S_:0);f(110,110,4,6,37,39,0);
  for(const z of[35,41])for(const x of[111,116])f(x,x,4,7,z,z,S_);for(const x of[112,113,115])for(const z of[34,42])W[idx(x,5,z)]=B.glyph;W[idx(110,5,36)]=W[idx(110,5,40)]=B.glyph;W[idx(117,6,36)]=W[idx(117,6,40)]=B.glyph;
  W[idx(113,8,37)]=W[idx(113,8,39)]=B.glyph;f(115,115,4,4,38,38,S_);W[idx(115,5,38)]=B.chest;CHESTS.push(idx(115,5,38));
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){GH[col(x,z)]=g;WUC.add(col(x,z))}}
function keepWueste(raw){if(S.wuest)return false;S.wuest=1;if(raw?.v){const k=new Set(S.keep||[]);for(const p of S.land)k.add('X'+p);const weg=new Set;
    for(let j=0;j<S.diff.length;j+=2){const b=S.diff[j+1],[x,y,z]=cellOf(S.diff[j]);if(y<2||wild(b)||x<54||z<-34||z>62)continue;const built=b&&!FLORA.has(b)&&b!==B.water,mid=x<119&&!k.has('X'+parcel(x,z));if(!built){if(mid&&y>2)weg.add(j);continue}for(let a=-3;a<4;a++)for(let c=-3;c<4;c++)if(inW(x+a,z+c))k.add('x'+col(x+a,z+c))}
    // Grabelöcher wachsen zu, außer dort, wo auch gebaut wurde
    S.keep=[...k];if(weg.size)S.diff=S.diff.filter((_,j)=>{if(!weg.has(j&~1))return true;const[x,,z]=cellOf(S.diff[j&~1]);return!inW(x,z)||old(x,z)||shape(x,z)[1]!==3||k.has('x'+col(x,z))})}return true}
function wuestTrees(neu){const mine=t=>inWu(t.x,t.z)&&!wuKeep(t.x,t.z);if(neu&&oasOn){S.trees=S.trees.filter(t=>!mine(t));const l=[];
    for(let i=0;i<90&&l.length<14;i++){const a=i*2.399,q=1.24+.42*hash(i,3,531),x=Math.floor(OAS[0]+Math.cos(a)*OAS[2]*q),z=Math.floor(OAS[1]+Math.sin(a)*OAS[3]*q);if(!mine({x,z})||GH[col(x,z)]!==8||l.some(t=>Math.hypot(t.x-x,t.z-z)<2.6))continue;const k=idx(x,9,z);if(W[k]&&!FLORA.has(W[k]))continue;W[k]=BASE[k]=0;l.push({x,y:9,z,h:4+(hash(x,z,532)*3|0)})}S.trees.push(...l)}
  S.trees=S.trees.filter(t=>!mine(t)||[B.sand,B.grass,B.dirt].includes(at(t.x,t.y-1,t.z)))}

/* ---------- Dattelpalmen ---------- */
GEO.palm=(()=>{const P=[],k=[],n=11,q=(a,b,c)=>{for(const o of[[a,b,c],[a,c,b]])for(const v of o){k.push(P.length/3);P.push(...v)}},M=u=>[0,.42*Math.sin(u*2.35)-.52*u*u,u];for(let i=0;i<n;i++){const u=i/n,v=(i+.85)/n,A=M(u),D=M(v),w=.3*Math.sin(.35+u*2.6);for(const s of[-1,1]){const T_=[s*w,A[1]-.12*w-.05,A[2]+.16];q(A,D,T_)}q([-.012,A[1],A[2]],[.012,A[1],A[2]],D)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(k);g.computeVertexNormals();const N_=g.attributes.normal;for(let i=0;i<N_.count;i++)if(N_.getY(i)<0)N_.setXYZ(i,-N_.getX(i),-N_.getY(i),-N_.getZ(i));return g})();
const DATK=t=>t.x+','+t.z, datReif=t=>(treeKind(t)===7||kiReif(t))&&!(S.dat?.[DATK(t)]>now());
function palmeModel(m,t){const x=t.x+.5,z=t.z+.5,y=t.y,a=hash(t.z,t.x)*6.283,L=.35+.55*hash(t.x,t.z,541),H_=t.h+.9,n=t.h*2+2,at_=u=>[x+Math.cos(a)*L*u*u,y+H_*u,z+Math.sin(a)*L*u*u];
  for(let i=0;i<n;i++){const u=(i+.5)/n,[X,Y,Z]=at_(u),r=.2-.07*u+(i?0:.06);m.add('taper',i%2?'#c79c69':'#b08656',X,Y,Z,r*1.12,H_/n*1.12,r*1.12,-Math.sin(a)*L*u*-.35,-Math.cos(a)*L*u*.35)}
  const[X,Y,Z]=at_(1);m.add('ball','#7c8f45',X,Y,Z,.2,.24,.2);
  for(let i=0;i<13;i++){const w=a+i*2.399,k=i<5?1:0,S_=1.75+.35*hash(i,t.x,t.z);m.add('palm',['#5f9a45','#6fab4d','#528a3e'][i%3],X,Y+.1+(k?.08:0),Z,S_*.95,S_*(k?1.05:.82),S_*(k?.86:1),0,0,w)}
  if(datReif(t))for(let i=0;i<4;i++){const w=a+.6+i*1.57,dx=Math.sin(w),dz=Math.cos(w);m.add('stem','#d8a24a',X+dx*.2,Y-.1,Z+dz*.2,.022,.34,.022,dz*1,-dx*1);for(let j=0;j<11;j++){const u=j/11,v=j*2.4;m.add('lo',j%3?'#a4501f':'#c9702c',X+dx*.36+Math.cos(v)*.09*(1-u*.4),Y-.2-.36*u,Z+dz*.36+Math.sin(v)*.09*(1-u*.4),.05,.07,.05)}}}
// Datteln pflücken: mit der Hand auf eine Palme mit Früchten tippen. Nach zehn Minuten sind neue reif.
function datPick(t){if(!datReif(t))return false;(S.dat||(S.dat={}))[DATK(t)]=now()+600000;const n=3+(Math.random()*3|0);const ki=treeKind(t)===8;mined(ki?'Kirschen':'Datteln',()=>give(ki?'kirsch':'dattel',n,[t.x+.5,t.y+2.2,t.z+.5]));snd('pop');addXP(2);palmNeu(t);return true}
const palmNeu=t=>{for(const a of[-3,0,3])for(const c of[-3,0,3])if(inW(t.x+a,t.z+c))dirty.add(parcel(t.x+a,t.z+c))};
function datTick(){if(S.dat)for(const k in S.dat)if(S.dat[k]<=now()){delete S.dat[k];const t=S.trees.find(t=>DATK(t)===k);if(t)palmNeu(t)}}

/* ---------- Kakteen: vier Arten, manche blühen ---------- */
function kaktus(m,x,y,z){const X=x+.5,Z=z+.5,r=hash(x,z,551),r2=hash(z,x,552),a=r2*6.28,bl=['#ff7fae','#ffd24a','#ff8b52'][r2*3|0],g=['#4f9a5c','#5aa865','#6cba74'],rip=(R,H_,px,py,pz)=>{for(let i=0;i<8;i++){const w=i*.785;m.add('ball',i%2?g[0]:g[1],px+Math.cos(w)*R*.5,py+H_/2,pz+Math.sin(w)*R*.5,R*.55,H_*.56,R*.55)}},blu=(px,py,pz,s=1)=>{for(let i=0;i<5;i++){const w=i*1.257;m.add('lo',bl,px+Math.cos(w)*.05*s,py,pz+Math.sin(w)*.05*s,.045*s,.03*s,.045*s)}m.add('lo','#fff0b0',px,py+.02,pz,.025*s)};
  if(r<.42){rip(.23,1.5,X,y,Z);for(const s of[-1,1]){const h=.55+.25*(s>0?r2:r),dx=Math.cos(a)*s,dz=Math.sin(a)*s;m.add('ball',g[1],X+dx*.28,y+h,Z+dz*.28,.2,.1,.2);m.add('ball',g[2],X+dx*.4,y+h+.26,Z+dz*.4,.1,.32,.1);if(r2>.4)blu(X+dx*.4,y+h+.58,Z+dz*.4)}if(r2>.4)blu(X,y+1.56,Z,1.3)}
  else if(r<.64){for(const[dx,dz,s]of[[0,0,1],[.3,.12,.62],[-.2,.28,.5]]){const px=X+dx,pz=Z+dz;for(let i=0;i<10;i++){const w=i*.628;m.add('ball',i%2?'#5c9a55':'#6fb062',px+Math.cos(w)*.14*s,y+.2*s,pz+Math.sin(w)*.14*s,.13*s,.25*s,.13*s)}blu(px,y+.44*s,pz,1.5*s)}}
  else if(r<.84){const pad=(px,py,pz,s,w,q)=>{m.add('ball',q%2?'#63a869':'#549a5e',px,py+s*.55,pz,s*.42,s*.55,s*.13,0,Math.sin(q*3)*.3,w);if(q>1)m.add('lo',q%3?'#d8436a':bl,px+Math.cos(w)*s*.1,py+s*1.08,pz,.045,.07,.045)};pad(X,y,Z,.62,a,0);pad(X+Math.cos(a)*.16,y+.5,Z-Math.sin(a)*.16,.5,a+.3,1);pad(X-Math.cos(a)*.2,y+.44,Z+Math.sin(a)*.2,.46,a-.3,2);pad(X+Math.cos(a)*.24,y+.9,Z-Math.sin(a)*.24,.36,a,3);pad(X-Math.cos(a)*.1,y+.8,Z+Math.sin(a)*.1,.34,a+.5,4)}
  else for(let i=0;i<5;i++){const w=a+i*1.257,d=i?.2:0,h=.55+.7*hash(i,x,z);m.add('ball',g[i%3],X+Math.cos(w)*d,y+h*.5,Z+Math.sin(w)*d,.12,h*.6,.12);if(i%2)blu(X+Math.cos(w)*d,y+h*1.08,Z+Math.sin(w)*d,.9)}}

/* ---------- Zierde: Büsche, Steine, Erdmännchenhügel, Gras an der Oase, das Skelett ---------- */
const wuCh=new Map,wuDirty=new Set;let wuT=0,wuLand=0;const wuestAir={k:0};
let mkOrte=null;
// Plätze für die Baue: in jedem Feld von 12 × 12 Blöcken höchstens eine ebene Stelle, mit Abstand zueinander
function mkSuche(){mkOrte=new Set;const l=[];for(let Z=-36;Z<60;Z+=12)for(let X=54;X<114;X+=12){let b=null,q=2;for(let z=Z;z<Z+12;z++)for(let x=X;x<X+12;x++){const r=hash(x,z,561);if(r<q&&inWu(x,z)&&rimD(x,z)>20&&snOk(x,z)>7&&oasQ(x,z)>1.9&&tmpD(x,z)>4&&skelQ(x,z)>1.4&&bogQ(x,z)>1.2&&BASE[idx(x,GH[col(x,z)],z)]===B.sand&&mkEben(x,z)&&l.every(o=>Math.hypot(o[0]-x,o[1]-z)>9)){q=r;b=[x,z]}}if(b){l.push(b);mkOrte.add(col(...b))}}}
const mkSite=(x,z)=>{if(!mkOrte)mkSuche();return mkOrte.has(col(x,z))&&!at(x,GH[col(x,z)]+1,z)&&at(x,GH[col(x,z)],z)===B.sand};
// Erdmännchen graben nur auf ebenem Sand, nicht am Hang und nicht direkt am Felsen
function mkEben(x,z){const h=GH[col(x,z)];for(let a=-3;a<4;a++)for(let c=-3;c<4;c++){if(!inW(x+a,z+c)||WMES.has(col(x+a,z+c)))return false;const m=Math.max(Math.abs(a),Math.abs(c)),d=Math.abs(GH[col(x+a,z+c)]-h);if(m<2&&(d||snOk(x+a,z+c)<0)||m===2&&d>1)return false}return true}
function wuBuild(a,c){const X=a*16,Z=c*16,s=new Plain;
  for(let z=Z;z<Z+16;z++)for(let x=X;x<X+16;x++){if(!inWu(x,z)||owned(x,z))continue;const h=GH[col(x,z)],b=at(x,h,z),u=at(x,h+1,z),r=hash(x,z,571),r2=hash(z,x,572),r3=hash(x,z,573);if(b!==BASE[idx(x,h,z)]||u)continue;const px=x+.25+.5*r2,pz=z+.25+.5*r3,y=snowY(px,pz)??h+1;
    if(b===B.grass){if(r<.5)for(let i=0;i<6;i++){const w=i*1.05+r*20;s.add('blade',i%2?'#6fae4c':'#8cc05a',px+Math.cos(w)*.13,h+1.2,pz+Math.sin(w)*.13,.03,.42+.3*hash(i,x,z),.03,Math.sin(w)*.28,-Math.cos(w)*.28)}continue}
    if(mkSite(x,z)){for(const[dx,dz,k]of[[0,0,1],[.95,.35,.75],[-.55,.9,.7]]){const X_=x+.5+dx,Z_=z+.5+dz,Y=snowY(X_,Z_)??h+1;s.add('hum','#e2c98d',X_,Y-.05,Z_,.42*k,.2*k,.38*k);s.add('lo','#4a3826',X_,Y+.13*k,Z_,.15*k,.045,.13*k)}continue}
    if(b===B.rsand||WMES.has(col(x,z))){if(r<.06)s.add('lo',r2<.5?'#b8643c':'#c97a4c',px,h+1.08,pz,.16+.12*r3,.13,.15,0,.2,r*90);continue}
    if(b!==B.sand)continue;
    if(r<.018){ // trockener Busch
      for(let i=0;i<9;i++){const w=i*2.4+r*80,t=.45+.35*hash(i,x,z),L=.4+.25*hash(i,z,x);s.add('stem',i%2?'#9c7a4c':'#b08d5a',px+Math.cos(w)*Math.sin(t)*L*.5,y+Math.cos(t)*L*.5,pz+Math.sin(w)*Math.sin(t)*L*.5,.014,L,.014,Math.sin(w)*t,-Math.cos(w)*t);const ex=px+Math.cos(w)*Math.sin(t)*L,ez=pz+Math.sin(w)*Math.sin(t)*L,ey=y+Math.cos(t)*L;for(const q of[-.6,.6])s.add('stem','#b8986a',ex+Math.cos(w+q)*.06,ey+.05,ez+Math.sin(w+q)*.06,.008,.18,.008,Math.sin(w+q)*.8,-Math.cos(w+q)*.8)}}
    else if(r<.034)for(let i=0;i<7;i++)s.add('blade',i%2?'#c9b06a':'#b79c58',px+Math.cos(i*.9)*.07,y+.17,pz+Math.sin(i*.9)*.07,.02,.4+.2*hash(i,x,z),.02,Math.sin(i*.9)*.35,-Math.cos(i*.9)*.35);
    else if(r<.05){for(let i=0;i<1+r2*3;i++)s.add('lo',['#c98a5c','#b9704a','#d6b27a'][i],px+i*.17,y+.04,pz+(i%2)*.13,.1+.09*r3,.07,.09,0,0,r*70+i)}}
  // Geröll am Fuß der roten Felsen
  for(const M of WMESA)for(let i=0;i<14;i++){const w=i*.45+hash(i,M[0],574),q=1.12+.2*hash(i,M[1],575),x=M[0]+Math.cos(w)*M[2]*q,z=M[1]+Math.sin(w)*M[3]*q,X_=Math.floor(x),Z_=Math.floor(z);if(X_<X||Z_<Z||X_>=X+16||Z_>=Z+16||!inWu(X_,Z_)||owned(X_,Z_)||WMES.has(col(X_,Z_)))continue;const y=snowY(x,z);if(y==null)continue;const k=.15+.28*hash(i,M[0],576);s.add('lo',i%2?'#b8643c':'#c97a4c',x,y+k*.35,z,k*1.2,k*.8,k,.2,.3,i)}
  if(skelOn&&SKEL[0]>=X&&SKEL[0]<X+16&&SKEL[1]>=Z&&SKEL[1]<Z+16)skelett(s);
  if(!s.p.length)return[];const q=new THREE.Mesh(s.geo(),matP);q.castShadow=q.receiveShadow=true;scene.add(q);return[q]}
function skelett(s){const[X0,Z0]=SKEL,X=X0+.5,Z=Z0+.5,y=GH[col(X0,Z0)]+1,C=['#efe4cc','#e2d4b6','#f6eedc'],B_=(ax,ay,az,bx,by,bz,r,i=0)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz),b=Math.atan2(dz,dy),w=-Math.asin(dx/L);s.add('stem',C[i%3],(ax+bx)/2,(ay+by)/2,(az+bz)/2,r,L*1.06,r,b,w)};
  const sp=u=>[X-6.2+u*14.5,y+(u<.72?3.9+.5*Math.sin(u*3.6):4.2*(1-(u-.72)/.28)**1.4+.1),Z+(u>.72?1.6*(u-.72)*2:0)];
  for(let i=0;i<42;i++)B_(...sp(i/42),...sp((i+1)/42),Math.max(.05,.17-.12*Math.max(0,i/42-.6)*2.5),1);
  for(let i=0;i<=30;i++){const u=i/30,[a,b,c]=sp(u),k=u<.72?.34:.32*(1-(u-.72)*2.4)+.05;s.add('ball',C[i%3],a,b,c,.27,k*.9,k);s.add('taper',C[1],a+.05,b+k*.95,c,.08,k*1.1,.1,0,-.35)}
  for(let i=0;i<5;i++){const x=X-4+i*2,u=(x-X+6.2)/14.5,[,t]=sp(u),R=3-.18*Math.abs(i-1.5);for(const e of[-1,1]){let p=[x,t,Z+e*.2];for(let j=1;j<=9;j++){const w=j/9*2.05,q=[x+.35*Math.sin(w),t+.35*Math.sin(w*1.2)-(t-y+.25)*(1-Math.cos(w))/1.46,Z+e*(R*Math.sin(Math.min(w,1.75))+.2)];B_(...p,...q,.19-.011*j,j);p=q}}}
  // Schädel mit Kiefer, Augenhöhlen und Hörnern
  const h=X-8,t=y+1.35;s.add('ball',C[2],h,t+.45,Z,1.25,.95,1.05);s.add('ball',C[0],h-1.35,t+.05,Z,1.15,.6,.68,0,.12);s.add('ball',C[1],h-1.1,y+.25,Z,1.35,.26,.62,0,-.06);s.add('ball',C[1],h+.1,y+.75,Z,.4,.75,.8);
  for(const e of[-1,1]){s.add('lo','#3b2c1e',h-.55,t+.65,Z+e*.86,.36,.34,.2);s.add('lo','#3b2c1e',h-2.3,t+.25,Z+e*.24,.14,.1,.1);let p=[h+.45,t+1.05,Z+e*.55];for(let j=1;j<7;j++){const q=[h+.45+.36*j,t+1.05+.42*j-.05*j*j,Z+e*(.55+.22*j)];B_(...p,...q,.24-.034*j,1);p=q}
    for(let i=0;i<7;i++){const u=i/6;s.add('cone','#fbf6e8',h-2.35+u*1.9,t-.42+.06*u,Z+e*(.3+.3*u),.075,.34,.075,Math.PI);s.add('cone','#fbf6e8',h-2.3+u*1.9,y+.58-.03*u,Z+e*(.28+.28*u),.065,.26,.065)}}
  // Vorderbein und verstreute Knochen im Sand
  B_(X-4.6,y+3.2,Z-1.2,X-5.6,y+1.4,Z-2.6,.26);B_(X-5.6,y+1.4,Z-2.6,X-6.6,y+.05,Z-2.1,.2,1);for(let i=0;i<3;i++)B_(X-6.6,y+.05,Z-2.1,X-7.4,y+.02,Z-2.7+i*.5,.09,2);
  for(const[a,c,w,L]of[[-1,-4.4,.5,1.2],[3.4,4.2,2,1],[6.3,-2.2,1.1,.8]]){const x=X+a,z=Z+c,q=snowY(x,z)??y;B_(x,q+.07,z,x+Math.cos(w)*L,q+.1,z+Math.sin(w)*L,.11,1);for(const e of[0,1])s.add('lo',C[2],x+Math.cos(w)*L*e,q+.1,z+Math.sin(w)*L*e,.18,.14,.18)}}
function wuStream(){const x=fp?F.x:C.x,z=fp?F.z:C.z,A=Math.floor(x/16),E=Math.floor(z/16),R=low()?26:36,dst=(a,c)=>Math.hypot(Math.max(a*16-x,x-a*16-16,0),Math.max(c*16-z,z-c*16-16,0)),drop=k=>{wuCh.get(k).forEach(q=>{scene.remove(q);q.geometry.dispose()});wuCh.delete(k)};
  if(wuLand!==S.land.length){wuLand=S.land.length;for(const k of wuCh.keys())wuDirty.add(k)}
  for(const k of wuCh.keys()){const[a,c]=k.split(',').map(Number);if(dst(a,c)>R+10)drop(k)}
  let best=null,b=R;for(let c=E-3;c<=E+3;c++)for(let a=A-3;a<=A+3;a++){if(a<3||a>7||c<-3||c>3)continue;const k=a+','+c,d=dst(a,c);if(d>R||wuCh.has(k)&&!wuDirty.has(k))continue;if(d<=b){b=d;best=[k,a,c]}}
  if(best){const[k,a,c]=best;if(wuCh.has(k))drop(k);wuDirty.delete(k);wuCh.set(k,wuBuild(a,c))}}

/* ---------- Himmel und Luft: Sternenmeer, Hitzeflimmern, Staubwirbel, Steppenläufer ---------- */
const milch=(()=>{const n=2600,p=[],k=[],T_=new THREE.Vector3(.35,.5,-.8).normalize(),U_=new THREE.Vector3(1,.1,.5).normalize(),V_=new THREE.Vector3().crossVectors(T_,U_).normalize(),W_=new THREE.Vector3().crossVectors(V_,T_);for(let i=0;i<n;i++){const band=i<1700,a=hash(i,1,581)*6.283,g=(hash(i,2,581)+hash(i,3,581)+hash(i,4,581)-1.5)*.42,q=new THREE.Vector3;if(band)q.addScaledVector(T_,Math.cos(a)).addScaledVector(W_,Math.sin(a)).addScaledVector(V_,g);else q.set(hash(i,5,581)-.5,hash(i,6,581)*.6,hash(i,7,581)-.5);q.normalize().multiplyScalar(188);if(q.y<4)q.y=-q.y;p.push(q.x,q.y,q.z);const b=.5+.5*hash(i,8,581)**2,c=hash(i,9,581);k.push(b*(c<.2?1:.82),b*.88,b*(c>.6?1:.8))}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));const o=new THREE.Points(g,new THREE.PointsMaterial({map:soft_glow,size:7.5,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));o.renderOrder=-7;o.frustumCulled=false;const q=grp(o);
  for(let i=0;i<26;i++){const a=i/26*6.283,s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft_glow,color:['#5a6fc0','#7a62b8','#4f86c4'][i%3],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})),v=new THREE.Vector3().addScaledVector(T_,Math.cos(a)).addScaledVector(W_,Math.sin(a)).multiplyScalar(187);s.position.copy(v);s.scale.setScalar(70+24*hash(i,1,582));s.renderOrder=-8;q.add(s)}q.visible=false;return q})();skyG.add(milch);
const hzU={uT:{value:0},uA:{value:0}},hitze=new THREE.Mesh(new THREE.CylinderGeometry(24,24,4.6,64,1,true),new THREE.ShaderMaterial({uniforms:hzU,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,vertexShader:'varying vec2 v_;void main(){v_=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v_;uniform float uT,uA;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float y=v_.y;vec2 p=vec2(v_.x*96.+.8*sin(y*9.+uT*2.),y*2.6-uT*.9);float s=n(p)*.6+n(p*vec2(2.1,1.7)+7.)*.4;s=smoothstep(.48,.8,s);float a=s*smoothstep(0.,.22,y)*pow(1.-y,1.5);gl_FragColor=vec4(1.,.96,.84,a*uA);}'}));hitze.frustumCulled=false;hitze.visible=false;hitze.renderOrder=6;scene.add(hitze);
const WTEUF=2,WTN=80,teufel=[...Array(WTEUF)].map((_,i)=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(WTN*3),3));const o=new THREE.Points(g,new THREE.PointsMaterial({map:soft_glow,color:'#d9b577',size:.5,transparent:true,opacity:.5,depthWrite:false}));o.frustumCulled=false;o.visible=false;scene.add(o);return{o,on:false,x:0,z:0,w:0,t:5+i*9,i:i*3}});
const laeufer=[];
function laeufNeu(){const m=new Plain;for(let i=0;i<46;i++){const a=hash(i,1,591)*6.283,b=Math.acos(hash(i,2,591)*2-1),r=.2+.06*hash(i,3,591),x=Math.sin(b)*Math.cos(a)*r,y=Math.cos(b)*r,z=Math.sin(b)*Math.sin(a)*r;m.add('stem',['#b08d5a','#9c7a4c','#c4a26c'][i%3],x,y,z,.012,.26,.012,hash(i,4,591)*3,hash(i,5,591)*3,0)}const q=new THREE.Mesh(m.geo(),matP);q.castShadow=true;q.visible=false;scene.add(q);return{m:q,on:false,x:0,y:0,z:0,vy:0,t:Math.random()*4,s:.8+Math.random()*.6}}
function luftTick(dt,t,on){const tag=sky.day*(1-sky.cloud*.7);
  const st=wuestAir.k*(1-sm(.02,.35,sky.day))*(1-sm(.45,.95,sky.cloud));milch.visible=st>.01&&!below;if(milch.visible)milch.children.forEach((o,i)=>o.material.opacity=i?.3*st:st);
  const hz=on?wuestAir.k*sm(.55,1,tag)*(1-sky.sand)*.3:0;hitze.visible=hz>.01;if(hitze.visible){hitze.position.set(F.x,F.y+1.6,F.z);hzU.uT.value=t*.001;hzU.uA.value=hz}
  for(const a of teufel){a.t-=dt;if(!a.on){if(on&&a.t<0&&sky.day>.5&&sky.sand<.2&&wuestAir.k>.5){const w=Math.random()*6.3,r=9+Math.random()*9;a.x=F.x+Math.sin(w)*r;a.z=F.z+Math.cos(w)*r;if(snowY(a.x,a.z)!=null&&oasQ(a.x,a.z)>1.8){a.on=true;a.t=9+Math.random()*8;a.w=Math.random()*6.3;a.f=0}else a.t=1}a.o.visible=a.on;continue}
    if(!on||a.t<0){a.f-=dt*.8;if(!on||a.f<=0){a.on=a.o.visible=false;a.t=12+Math.random()*22;continue}}else a.f=Math.min(1,a.f+dt*.6);a.w+=(Math.random()-.5)*dt*3;const X=a.x+Math.sin(a.w)*dt*1.5,Z=a.z+Math.cos(a.w)*dt*1.5,y=snowY(X,Z);if(y==null||oasQ(X,Z)<1.7)a.w+=2;else{a.x=X;a.z=Z;a.y=(a.y??y)+(y-(a.y??y))*Math.min(1,dt*5)}
    a.i+=dt;const P=a.o.geometry.attributes.position;for(let k=0;k<WTN;k++){const u=((k*.618+a.i*.35)%1),r=.12+.75*u*u+.12*Math.sin(k),w=k*2.4+a.i*(7-3.5*u);P.setXYZ(k,a.x+Math.cos(w)*r+.25*Math.sin(a.i*2+u*3)*u,a.y+u*3.8,a.z+Math.sin(w)*r)}P.needsUpdate=true;a.o.material.opacity=.42*a.f;const l=.3+.7*sky.day;a.o.material.color.setRGB(.85*l,.7*l,.46*l)}
  if(on&&!laeufer.length)for(let i=0;i<3;i++)laeufer.push(laeufNeu());
  for(const a of laeufer){a.t-=dt;if(!on){a.on=a.m.visible=false;continue}if(!a.on){if(a.t<0){a.t=2;const q=(Math.random()-.5)*22,x=F.x-15-Math.random()*7-q*.3,z=F.z-5+q;const y=snowY(x,z);if(y!=null&&oasQ(x,z)>1.7&&!at(Math.floor(x),Math.floor(y+.3),Math.floor(z)))Object.assign(a,{on:true,x,z,y:y+.4,vy:0,r:0})}if(!a.on)continue}
    const v=1.9+4*sky.sand+.8*Math.sin(t*.0007+a.s*9),X=a.x+v*dt,Z=a.z+v*.3*dt,y=snowY(X,Z);a.vy-=9*dt;a.y+=a.vy*dt;if(y==null||at(Math.floor(X),Math.floor(a.y),Math.floor(Z))||Math.hypot(X-F.x,Z-F.z)>27){a.on=a.m.visible=false;a.t=3+Math.random()*9;continue}a.x=X;a.z=Z;if(a.y<y+.24*a.s){a.y=y+.24*a.s;a.vy=1+Math.random()*1.7}
    a.r+=v*dt/(.26*a.s);a.m.visible=true;a.m.position.set(a.x,a.y,a.z);a.m.rotation.set(0,-.29,-a.r);a.m.scale.setScalar(a.s)}}
function wuestMood(dt,X,Z){const n=!below&&inW(X,Z)?[[0,0],[8,0],[-8,0],[0,8],[0,-8]].filter(([a,c])=>inWu(X+a,Z+c)).length/5:0;wuestAir.k+=(n-wuestAir.k)*Math.min(1,dt/1.8);return wuestAir.k}
function wuestTick(dt,t){if((wuT-=dt)<=0){wuT=.13;if(!below&&!deco&&wuestAir.k>.01||wuCh.size&&wuestAir.k<.01)wuStream()}for(const l of wuCh.values())for(const o of l)o.visible=!below;luftTick(dt,t,fp&&!below&&!deco&&wuestAir.k>.05);wuestTiere(dt,t)}
