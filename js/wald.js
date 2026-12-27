// Der Tiefe Wald: Waldbach, uralte Riesenbäume, Felsbrocken, Totholz, Beeren und Pilze (echte Blöcke), dazu Farne, Moos und Laub (reine Zierde), Licht und Nebel
const BERRY={[B.blueb]:B.bushB,[B.raspb]:B.bushR}, WCUBE=['wald','dirt','waldS'];
// Waldboden: dunkler Boden unter den Bäumen, am Rand in Flecken auslaufend
const waldG=(x,z)=>!old(x,z)&&bio(x+(noise(x,z,5,201)-.5)*9,z+(noise(x,z,5,202)-.5)*9)===1;
const waldKeep=(x,z)=>KEEP.has('W'+parcel(x,z))||KEEP.has('w'+col(x,z));
let GIANTS=[],BROOK=[];const BACH=new Set;   // BROOK: Punkte [x, z, Strecke, halbe Breite], BACH: veränderte Säulen

/* ---------- Welt ---------- */
// Der Bach sucht sich den tiefsten Weg von der Quelle zum Waldteich
function brookPath(){
  for(const[a,c]of[[[-50,0],[-32,50]],[[-62,8],[-32,50]],[[-50,0],[-55,48]],[[-26,2],[-20,46]],[[-62,8],[-55,48]],[[-50,0],[-16,16]],[[-50,34],[-18,50]]]){const l=brookWay(a,c);if(l.length&&l[l.length-1][2]>22)return l}return[]}
function brookWay(P0,P1){
  const A=-74,E=-8,C=-12,D=64,w=E-A+1,h=D-C+1,cost=new Float32Array(w*h).fill(1e9),ru=[...RUINS,...HIVES].map(cellOf),ok=(x,z)=>x>=A&&x<=E&&z>=C&&z<=D&&GB[col(x,z)]===1&&rimD(x,z)>=22&&!waldKeep(x,z);
  for(let z=C;z<=D;z++)for(let x=A;x<=E;x++){let q=ok(x,z);for(const[a,c]of[[4,0],[-4,0],[0,4],[0,-4],[3,3],[-3,3],[3,-3],[-3,-3]])q=q&&ok(x+a,z+c);if(q&&!ru.some(r=>Math.hypot(r[0]-x,r[2]-z)<7))cost[(z-C)*w+x-A]=1+Math.max(0,GH[col(x,z)]-8)*1.3+3.2*noise(x,z,6,203)}
  const best=(X,Z)=>{let b=null,bv=1e9;for(let z=Z-9;z<=Z+9;z++)for(let x=X-9;x<=X+9;x++){if(x<A||x>E||z<C||z>D)continue;const v=cost[(z-C)*w+x-A]+Math.hypot(x-X,z-Z)*.15;if(v<bv&&v<99){bv=v;b=(z-C)*w+x-A}}return b};
  const s=best(...P0),e=best(...P1);if(s==null||e==null)return[];
  const d=new Float32Array(w*h).fill(1e9),fr=new Int32Array(w*h).fill(-1),open=[[0,s]];d[s]=0;
  while(open.length){let k=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[k][0])k=i;const[v,i]=open[k];open[k]=open[open.length-1];open.pop();if(i===e)break;if(v>d[i])continue;const x=i%w,z=i/w|0;
    for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(!a&&!c)continue;const X=x+a,Z=z+c;if(X<0||Z<0||X>=w||Z>=h)continue;const j=Z*w+X,n=v+cost[j]*Math.hypot(a,c);if(cost[j]<1e8&&n<d[j]){d[j]=n;fr[j]=i;open.push([n,j])}}}
  if(fr[e]<0)return[];let l=[];for(let i=e;i>=0;i=fr[i])l.push([i%w+A+.5,(i/w|0)+C+.5]);l.reverse();l=l.filter((_,i)=>i%3===0||i===l.length-1);
  for(let n=0;n<2;n++){const o=[l[0]];for(let i=0;i<l.length-1;i++){const[p,q]=[l[i],l[i+1]];o.push([p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25],[p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75])}o.push(l[l.length-1]);l=o}   // Ecken weich schneiden
  let S_=0;return l.map((p,i)=>{if(i)S_+=Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1]);return[p[0],p[1],S_]}).map((p,i,L)=>{const T=L[L.length-1][2];return[...p,Math.max(1.05+.5*noise(p[0],p[1],5,204),3.1-p[2]*.75,4.6-(T-p[2])*.8)]})}
// Nächste Stelle am Bach: [Strecke, Abstand quer, halbe Breite]
const swBach=(x,z)=>swbOn&&x>-7&&x<34&&z>46&&z<57;
function brookAt(x,z,BROOK_=swBach(x,z)?WBROOK:x>76&&z>50&&hbOn?HBROOK:z>50&&x>-45&&bachOn&&inKi(Math.floor(x),Math.floor(z))?KBROOK:BROOK){const BROOK=BROOK_;let b=null,bv=81;for(let i=1;i<BROOK.length;i++){const p=BROOK[i-1],q=BROOK[i];if(Math.abs(p[0]-x)>9||Math.abs(p[1]-z)>9)continue;const u=q[0]-p[0],v=q[1]-p[1],L=u*u+v*v||1,t=Math.min(1,Math.max(0,((x-p[0])*u+(z-p[1])*v)/L)),e=x-p[0]-u*t,f=z-p[1]-v*t,d=e*e+f*f;if(d<bv){bv=d;b=[p[2]+(q[2]-p[2])*t,Math.sqrt(d)*(u*f-v*e<0?-1:1),p[3]+(q[3]-p[3])*t]}}return b}
// Wie stark das Wasser hier fließt: 0 im See, 1 mitten im Bach
function brookRun(x,z){if(!swBach(x,z)&&!(hbOn&&x>76&&z>50)&&(!BROOK.length||x>2||x<-80))return 0;const b=brookAt(x,z);return b&&Math.abs(b[1])<b[2]+1?Math.min(1,Math.max(0,(2.5-b[2])/.8)):0}
function waldWorld(){
  BACH.clear();GIANTS=[];BROOK=brookPath();
  if(BROOK.length)for(let z=-22;z<=74;z++)for(let x=-79;x<0;x++){const c=col(x,z);if(old(x,z)||waldKeep(x,z)||rimD(x,z)<17)continue;const b=brookAt(x+.5,z+.5,BROOK);if(!b)continue;
    const q=Math.abs(b[1])-b[2]+(noise(x,z,3,205)-.5)*.7,o=GH[c],h=q<-1.7?5:q<-.1?6:q<.85?7:8+Math.floor((q-.85)*.8);if(h>=o)continue;
    for(let y=h+1;y<=o+2;y++){const i=idx(x,y,z);if(y>o&&!FLORA.has(W[i]))continue;W[i]=y<=WATER?B.water:0}
    W[idx(x,h,z)]=h<8?B.sand:B.grass;W[idx(x,h-1,z)]=h<8?B.sand:B.dirt;GH[c]=h;if(h<8)GS[c]=1;BACH.add(c)}
  const tr=startTrees().filter(t=>t.x<8&&t.x>-80&&t.z>-34&&t.z<82),ru=RUINS.map(cellOf),nt=(x,z,d)=>tr.some(t=>Math.abs(t.x-x)<d&&Math.abs(t.z-z)<d&&Math.hypot(t.x-x,t.z-z)<d),ng=(x,z,d)=>GIANTS.some(g=>Math.hypot(g.x-x,g.z-z)<d);
  const flat=(x,z,r)=>{const h=GH[col(x,z)];for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(!inW(x+a,z+c)||Math.abs(GH[col(x+a,z+c)]-h)>1||GS[col(x+a,z+c)]||waldKeep(x+a,z+c)||GB[col(x+a,z+c)]!==1)return false;return true};
  const cd=[];for(let z=-10;z<62;z++)for(let x=-72;x<-6;x++)if(GB[col(x,z)]===1&&GH[col(x,z)]>7&&GH[col(x,z)]<13&&hash(x,z,206)<.25)cd.push([hash(z,x,207),x,z]);cd.sort((a,b)=>a[0]-b[0]);
  for(const[,x,z]of cd){if(GIANTS.length>5)break;if(ng(x,z,15)||!flat(x,z,2)||ru.some(r=>Math.hypot(r[0]-x,r[2]-z)<8))continue;const b=brookAt(x+.5,z+.5,BROOK);if(b&&Math.abs(b[1])<b[2]+4)continue;GIANTS.push({x,y:GH[col(x,z)]+1,z,h:11+(hash(x,z,208)*3|0)})}
  // free_: ebener, freier Waldboden
  const free_=(x,z,d)=>{if(!inW(x,z)||old(x,z)||GB[col(x,z)]!==1||GS[col(x,z)]||waldKeep(x,z))return 0;const h=GH[col(x,z)];if(h<8||W[idx(x,h,z)]!==B.grass)return 0;const f=W[idx(x,h+1,z)];return(!f||f===B.tuft||f===B.flowerB)&&!nt(x,z,d)&&!ng(x,z,d+1.4)?h+1:0};
  for(let z=-28;z<78;z++)for(let x=-79;x<4;x++){if(old(x,z)||GB[col(x,z)]!==1)continue;const c=col(x,z),i=idx(x,GH[c]+1,z);if(W[i]===B.tuft&&!waldKeep(x,z)&&hash(x,z,209)<.7)W[i]=0;   // im dunklen Wald wächst kaum wilder Weizen
    const r=hash(x*3,z*7,210),r2=hash(z,x,211);let y;
    if(r<.021&&(y=free_(x,z,1.6))){W[idx(x,y,z)]=B.rock;if(r2<.45&&free_(x+1,z,1.6)===y)W[idx(x+1,y,z)]=B.rock;else if(r2>.75&&free_(x,z+1,1.6)===y)W[idx(x,y,z+1)]=B.rock}
    else if(r<.056){const X=r2<.5,n=3+(r2*20|0)%2;y=free_(x,z,1.5);let ok=!!y;for(let k=1;k<n&&ok;k++)ok=free_(X?x+k:x,X?z:z+k,1.5)===y;if(ok)for(let k=0;k<n;k++)W[idx(X?x+k:x,y,X?z:z+k)]=X?B.logX:B.logZ}
    else if(r<.068&&(y=free_(x,z,1.5)))W[idx(x,y,z)]=B.stump;
    else if(r<.128&&noise(x,z,9,212)>.62&&(y=free_(x,z,1.2)))W[idx(x,y,z)]=B.blueb;
    else if(r>.935&&noise(x,z,9,213)>.64&&(y=free_(x,z,1.2)))W[idx(x,y,z)]=B.raspb;
    else if(r>.5&&r<.507&&(y=free_(x,z,1)))W[idx(x,y,z)]=B.cep;
    else if(r>.6&&r<.611&&(y=free_(x,z,1)))W[idx(x,y,z)]=B.chant}}
// Der Wald wurde später dichter: In älteren Spielständen bleibt gekauftes Land und alles Gebaute, wie es war
function keepWald(raw){if(S.wald)return false;S.wald=1;if(raw?.v){const k=new Set(S.keep||[]);for(const p of S.land)k.add('W'+p);
    for(let j=0;j<S.diff.length;j+=2){const b=S.diff[j+1],[x,y,z]=cellOf(S.diff[j]);if(y<5||!b||FLORA.has(b)||wild(b)||x>8||z<-34||z>82)continue;for(let a=-3;a<4;a++)for(let c=-3;c<4;c++)if(inW(x+a,z+c))k.add('w'+col(x+a,z+c))}S.keep=[...k]}return true}
function waldTrees(neu){
  if(neu){S.trees=S.trees.filter(t=>t.h>9||!GIANTS.some(g=>Math.hypot(g.x-t.x,g.z-t.z)<5));S.trees.push(...GIANTS.filter(g=>free(at(g.x,g.y,g.z))).map(g=>({...g})))}
  S.trees=S.trees.filter(t=>!(BACH.has(col(t.x,t.z))&&t.y!==GH[col(t.x,t.z)]+1));
  for(let y=6;y<20;y++)for(let z=-34;z<82;z++)for(let x=-OFF;x<8;x++){const i=idx(x,y,z),b=W[i];if(b>=B.blueb&&b<=B.stump&&free(W[i-N*N]))W[i]=0}}   // wo der Boden darunter weggegraben ist
// Pflücken: Beeren kommen vom Strauch, der stehen bleibt. Nach zehn Minuten sind neue reif
function waldPick(x,y,z,b,i){
  if(!(b>=B.blueb&&b<=B.chant))return false;const P3=[x+.5,y+.7,z+.5];
  if(BERRY[b]){set(x,y,z,BERRY[b]);give(b===B.blueb?'blueb':'raspb',2+(Math.random()*2|0),P3);S.regrow.push([x,y,z,0,now()+600000]);stat('pick')}
  else{set(x,y,z,0);if(b===B.cep||b===B.chant){give(b===B.cep?'cep':'chant',b===B.cep?1:2+(Math.random()*2|0),P3);if(!owned(x,z))S.regrow.push([x,y,z,0,now()+600000]);stat('pick')}}
  return true}

/* ---------- Modelle der echten Dinge ---------- */
function waldPlant(m,b,x,y,z){const r=hash(x,z,221),X=x+.5,Z=z+.5,a0=r*6.3;
  if(b===B.cep){for(const[a,c,q]of[[0,0,1],[.24,.1,.62],[-.15,.2,.45]].slice(0,2+(r>.5))){m.add('ball','#efe0c2',X+a,y+.11*q,Z+c,.1*q,.17*q,.1*q);m.add('ball','#8a5530',X+a,y+.29*q,Z+c,.2*q,.12*q,.2*q);m.add('lo','#b07a4c',X+a-.05*q,y+.36*q,Z+c-.04*q,.09*q,.045*q,.08*q);m.add('cyl','#ddcb98',X+a,y+.235*q,Z+c,.165*q,.035*q,.165*q)}return}
  if(b===B.chant){for(let i=0;i<5;i++){const a=a0+i*1.4,d=i?.13+.09*hash(i,x,z):0,q=.75+.45*hash(x,i,z),u=X+Math.cos(a)*d,v=Z+Math.sin(a)*d;m.add('taper','#eda02c',u,y+.1*q,v,.075*q,.22*q,.075*q,Math.PI);m.add('fan','#ffbe48',u,y+.2*q,v,.13*q,.05,.13*q,0,0,a);m.add('cyl','#f6ae38',u,y+.215*q,v,.12*q,.025,.12*q)}return}
  const blue=b===B.blueb||b===B.bushB,C=blue?['#3f7a3a','#4f8f44','#61a24c']:['#4d8a3c','#5f9e48','#79b558'],H=blue?.3:.5;
  for(let i=0;i<4;i++){const a=a0+i*1.57;m.add('stem','#6b4a32',X+Math.cos(a)*.1,y+H*.4,Z+Math.sin(a)*.1,.018,H*.9,.018,Math.sin(a)*.45,-Math.cos(a)*.45)}
  for(let i=0;i<20;i++){const a=a0+i*2.4,e=(i+.5)/20,R=.42*Math.sqrt(1-(e-.35)**2*1.5),h=y+.1+e*H*1.25,q=.17+.07*hash(i,x,z);m.add('leaf',C[i%3],X+Math.cos(a)*R*.62,h,Z+Math.sin(a)*R*.62,q*1.35,q,q*1.1,0,.25+e*.4,-a)}
  if(BERRY[b])for(let i=0;i<13;i++){const a=a0+.4+i*2.4,e=(i+.5)/13,R=.47*Math.sqrt(1-(e-.35)**2*1.5);if(blue){m.add('lo',i%3?'#41539f':'#5668b8',X+Math.cos(a)*R,y+.09+e*H*1.15,Z+Math.sin(a)*R,.047)}else{m.add('lo',i%3?'#d8365f':'#ee5b80',X+Math.cos(a)*R,y+.12+e*H*1.15,Z+Math.sin(a)*R,.045,.06,.045)}}}
function waldThing(m,b,x,y,z){const X=x+.5,Z=z+.5,r=hash(x,z,222),r2=hash(z,x,223),a0=r*6.3,q=(i,k=224)=>hash(x+i*5,z-i*3,k);
  if(b===B.rock){const s=.56+.2*r,G=['#8b9088','#9a9d92','#7c827c'];m.add('ball',G[0],X,y+s*.45,Z,s*1.08,s*.82,s,.12,.1*r2,a0);m.add('lo',G[1],X+Math.cos(a0)*s*.5,y+s*.72,Z+Math.sin(a0)*s*.4,s*.62,s*.5,s*.58,.3,.2,a0*2);m.add('lo',G[2],X-Math.cos(a0)*s*.75,y+s*.2,Z-Math.sin(a0)*s*.7,s*.5,s*.4,s*.46,.2,.4,a0);
    m.add('ball','#6f9a3f',X,y+s*.72,Z,s*.86,s*.6,s*.8,.12,.1*r2,a0);m.add('lo','#8bb04e',X+Math.cos(a0)*s*.42,y+s*.95,Z+Math.sin(a0)*s*.34,s*.48,s*.32,s*.44,.3,.2,a0*2);m.add('lo','#5d8737',X-Math.cos(a0+1)*s*.55,y+s*.62,Z-Math.sin(a0+1)*s*.5,s*.4,s*.38,s*.36);
    for(let i=0;i<3;i++){const a=a0+i*2.1;m.add('lo',G[i],X+Math.cos(a)*s*1.12,y+.06,Z+Math.sin(a)*s*1.12,.13+.08*q(i),.1,.12)}return}
  if(b===B.stump){m.add('taper','#6e4c33',X,y+.27,Z,.42,.56,.42,0,0,a0);m.add('hum','#5f4029',X,y-.02,Z,.62,.2,.62);for(let i=0;i<5;i++){const a=a0+i*1.257;m.add('ball','#6e4c33',X+Math.cos(a)*.42,y+.09,Z+Math.sin(a)*.42,.26,.12,.1,0,-.3,-a)}
    m.add('cyl','#d9b382',X,y+.55,Z,.3,.03,.3);m.add('cyl','#b98a58',X,y+.556,Z,.2,.03,.2);m.add('cyl','#dcb98a',X,y+.562,Z,.12,.03,.12);m.add('hum','#7da447',X+Math.cos(a0)*.2,y+.52,Z+Math.sin(a0)*.2,.2,.08,.17);m.add('hum','#6a9040',X+Math.cos(a0)*.4,y+.2,Z+Math.sin(a0)*.4,.16,.24,.16);
    waldShelf(m,X,y+.18,Z,a0+2.6,.36,r2);for(let i=0;i<3;i++){const a=a0+3.8+i*.35,h=.1+.05*i;m.add('stem','#f1e6cf',X+Math.cos(a)*.56,y+h*.5,Z+Math.sin(a)*.56,.015,h,.015);m.add('hum','#c98a4a',X+Math.cos(a)*.56,y+h-.01,Z+Math.sin(a)*.56,.06,.05,.06)}return}
  // Liegender Stamm: jede Zelle ein Stück, an den Enden Jahresringe
  const L=b===B.logX,at_=(k,c,u,h,v,su,sh,sv,rx=0,rz=0,ry=0)=>L?m.add(k,c,X+u,y+h,Z+v,su,sh,sv,rx,rz,ry):m.add(k,c,X+v,y+h,Z+u,sv,sh,su,rx,rz,ry),R=.36,C=['#6e4c33','#77543a','#64452e'];
  m.add('cyl',C[(x+z&3)%3],X,y+.31,Z,R,1.02,R,L?0:Math.PI/2,L?Math.PI/2:0);for(let i=0;i<3;i++){const a=.5+i*.95;at_('ball','#5a3d28',0,.31+Math.sin(a)*R*.93,Math.cos(a)*R*.93,.42,.035,.035)}
  for(const e of[-1,1]){if(at(L?x+e:x,y,L?z:z+e)===b)continue;const w=(c,o,s)=>m.add('cyl',c,X+(L?e*o:0),y+.31,Z+(L?0:e*o),s,.03,s,L?0:Math.PI/2,L?Math.PI/2:0);w('#d2a874',.52,R*.9);w('#a97c4e',.527,R*.62);w('#d8b283',.534,R*.42);w('#8d633c',.541,R*.14)}
  at_('ball','#7da447',(r-.5)*.4,.56,.06,.42,.12,.24);at_('ball','#6a9040',(r2-.5)*.5,.42,-.26,.33,.18,.1);if(r>.35)waldShelf(m,X+(L?(r2-.5)*.5:.32),y+.26,Z+(L?.32:(r2-.5)*.5),L?1.5708:0,.04,r);
  if(r2>.55){const s=r>.5?1:-1;at_('taper','#6e4c33',(r-.5)*.5,.68,0,.07,.45,.07,L?.3*s:.2,L?.2:-.3*s)}
  for(let i=0;i<2;i++)at_('hum','#6a9040',(q(i)-.5)*.8,-.01,(i?1:-1)*.42,.2,.13,.14)}
// Baumpilze: halbrunde Stufen an Stämmen
function waldShelf(m,x,y,z,a,d,r){for(let i=0;i<3;i++){const b=a+(i-1)*.35,s=.13-.02*i;m.add('hum',['#d98f4a','#c9793c','#e6a861'][i],x+Math.cos(b)*d,y+i*.1,z+Math.sin(b)*d,s,.045,s);m.add('hum','#f4e2c0',x+Math.cos(b)*d*1.02,y+i*.1-.006,z+Math.sin(b)*d*1.02,s*1.12,.02,s*1.12)}}

/* ---------- Zierde am Boden: Farne, Moos, Laub, Zapfen, Zweige. Nur auf unberührtem Waldboden ---------- */
const waldCh=new Map, waldDirty=new Set;let waldT=0,waldLand=0;
function waldBuild(a,c){const X=a*16,Z=c*16,m=new Pond,s=new Plain,o=[];
  const wfern=(x,y,z,k,r)=>{const n=6+(r*3|0),C=['#3f8a3c','#54a047','#6bb552'],b0=m.p.length/3;for(let i=0;i<n;i++){const A=r*9+i*6.2832/n+(hash(i,x,z)-.5)*.4,L=k*(.8+.35*hash(x,i,z));m.add('frond',C[(i+(r*9|0))%3],x,y,z,L,L*.95,L*.85,0,.12,-A)}
    while(m.sw.length<m.p.length){const v=m.sw.length/3|0;m.sw.push(.035*Math.min(1,Math.max(0,(m.p[v*3+1]-y)*1.6)),r*20,0)}};
  for(let z=Z;z<Z+16;z++)for(let x=X;x<X+16;x++){if(!inW(x,z)||GB[col(x,z)]!==1||old(x,z))continue;const g=GH[col(x,z)],y=g+1,r=hash(x,z,231),r2=hash(z,x,232),r3=hash(x,z,233),px=x+.2+.6*r2,pz=z+.2+.6*r3;
    // Moos und Efeu an Ruinen
    if(at(x,y,z)===B.cobble&&BASE[idx(x,y,z)]===B.cobble){let h=y;while(at(x,h+1,z)===B.cobble)h++;s.add('hum','#6f9a3f',px,h+.98,pz,.42,.13,.36);s.add('hum','#8bb04e',x+.5,h+.99,z+.5,.3,.12,.42);
      for(const[A,C]of SIDES)if(!at(x+A,h,z+C)&&hash(x+A,z+C,234)<.75)for(let i=0,n=(h-y+1)*7;i<n;i++){const u=.5+Math.sin(i*1.1+r*9)*.3+(hash(i,x,z)-.5)*.2,k=.13+.06*hash(i,z,x);s.add('leaf',['#3f7f38','#558f3f','#2f6a34'][i%3],x+.5+A*.52+(C?u-.5:0),h+1-(i/n)*(h-y+1)*.92,z+.5+C*.52+(A?u-.5:0),k,k,k,0,-1.1,-Math.atan2(C,A))}continue}
    if(GS[col(x,z)]||at(x,g,z)!==B.grass||at(x,y,z)||owned(x,z)||cropAt_(x,g,z))continue;
    const f=noise(x,z,6,235);
    if(r<.035+.2*Math.max(0,f-.45))wfern(px,y-.02,pz,.55+.35*r3,r2);
    else if(r<.22&&r2<.5){for(let i=0;i<2+(r3*2|0);i++)s.add('hum',['#6f9a3f','#84ab4a','#5d8737'][i],px+Math.cos(i*2.2+r*30)*.2,y-.02,pz+Math.sin(i*2.2+r*30)*.2,.2+.12*hash(i,x,z),.08+.05*r3,.17+.1*hash(i,z,x),0,0,i)}
    else if(r>.8&&r<.93){const n=4+(r3*3|0);for(let i=0;i<n;i++)m.blade(['#5f8f3e','#76a548','#4b7d38'][i%3],px+Math.cos(i*2.4)*.13,y-.02,pz+Math.sin(i*2.4)*.13,.2+.22*hash(i,x,z),.03,i*2.4+r*9,.03,r*20+i,.35)}
    else if(r>.965)for(let i=0;i<2;i++){const u=px+(i?.26:0),v=pz+(i?.14:0),A=r2*9+i*2;s.add('blade','#7d5535',u,y+.055,v,.065,.2,.065,1.45,A);s.add('blade','#94683f',u,y+.06,v,.05,.13,.05,1.45,A)}
    else if(r>.945){const A=r2*6.3,L=.5+.5*r3;s.add('stem','#6b4a32',px,y+.03,pz,.022,L,.022,1.5708,A);s.add('stem','#7d583c',px+.1,y+.045,pz+.06,.014,L*.5,.014,1.5,A+.9)}
    if(r2<.55)for(let i=0;i<3;i++){const u=x+hash(i,x,z*3),v=z+hash(z,i,x*3),k=.055+.035*hash(i,z,x);s.add('lit',['#a86a35','#8a5a32','#c08a42','#7c6a35','#96452c'][(i+(r3*5|0))%5],u,y+.012+i*.004,v,k,k,k,0,0,i*2+r*9)}}
  // Moos und Wurzeln rund um die Stämme
  for(const t of S.trees)if(t.h<10&&t.x>=X&&t.z>=Z&&t.x<X+16&&t.z<Z+16&&!old(t.x,t.z)&&bio(t.x,t.z)===1&&!owned(t.x,t.z)){const r=hash(t.x,t.z,236),y=t.y;for(let i=0;i<4;i++){const A=r*6+i*1.6,k=.2+.12*hash(i,t.x,t.z);s.add('hum',i%2?'#6f9a3f':'#5d8737',t.x+.5+Math.cos(A)*.42,y-.03,t.z+.5+Math.sin(A)*.42,k*1.3,k*.55,k,0,0,-A)}if(r>.7)waldShelf(s,t.x+.5,y+.7,t.z+.5,r*30,.23,r)}
  for(const[g,mt]of[[s,matP],[m,matSway]])if(g.p.length){const q=new THREE.Mesh(g.geo(),mt);q.receiveShadow=true;scene.add(q);o.push(q)}return o}
const cropAt_=(x,y,z)=>S.sap.some(s=>s.x===x&&s.z===z);
function waldStream(all){const x=fp?F.x:C.x,z=fp?F.z:C.z,A=Math.floor(x/16),E=Math.floor(z/16),R=low()?24:32,dst=(a,c)=>Math.hypot(Math.max(a*16-x,x-a*16-16,0),Math.max(c*16-z,z-c*16-16,0)),drop=k=>{waldCh.get(k).forEach(q=>{scene.remove(q);q.geometry.dispose()});waldCh.delete(k)};
  if(waldLand!==S.land.length){waldLand=S.land.length;for(const k of waldCh.keys())waldDirty.add(k)}
  for(const k of waldCh.keys()){const[a,c]=k.split(',').map(Number);if(dst(a,c)>R+10)drop(k)}
  let best=null,b=R;for(let c=E-2;c<=E+2;c++)for(let a=A-2;a<=A+2;a++){if(a*16>8||c*16<-40||c*16>84||a*16<-OFF)continue;const k=a+','+c,d=dst(a,c);if(d>R||waldCh.has(k)&&!waldDirty.has(k))continue;if(d<=b){b=d;best=[k,a,c]}}
  if(best){const[k,a,c]=best;if(waldCh.has(k))drop(k);waldDirty.delete(k);waldCh.set(k,waldBuild(a,c))}}

/* ---------- Stimmung: Schatten unter den Kronen, Sonnenstrahlen, Morgennebel, Glühwürmchen ---------- */
// wood 0..1 = wie tief man im Wald steht, mist 0..1 = Nebel am Morgen
const waldAir={wood:0,mist:0};
function waldMood(dt,X,Z,h){const n=fp&&!below&&inW(X,Z)?[[0,0],[7,0],[-7,0],[0,7],[0,-7]].filter(([a,c])=>inW(X+a,Z+c)&&!old(X+a,Z+c)&&GB[col(X+a,Z+c)]===1).length/5:0,q=Math.min(1,dt/1.6);waldAir.wood+=(n-waldAir.wood)*q;waldAir.mist=waldAir.wood*sm(4.5,6,h)*(1-sm(8,10.5,h));return waldAir}
const beamT=skyTex(64,(g,n)=>{const d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x+.5)/n*2-1,v=(y+.5)/n,a=Math.exp(-u*u*5)*(1-u*u)*sm(0,.35,v)*sm(1,.55,v)*(.75+.25*Math.sin(u*9+1));d.data.set([255,255,255,a*255],(y*n+x)*4)}g.putImageData(d,0,0)});
const beams=[...Array(9)].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:beamT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));m.visible=false;m.frustumCulled=false;scene.add(m);return{m,x:0,z:0,y:0,o:0,k:0}});
const mists=[...Array(9)].map((_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft_glow,transparent:true,depthWrite:false,fog:false,opacity:0}));s.visible=false;scene.add(s);return{s,i:i*1.7,x:0,z:0,o:0}});
const FLYN=95,fliesG=new THREE.BufferGeometry;fliesG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(FLYN*3),3));fliesG.setAttribute('color',new THREE.BufferAttribute(new Float32Array(FLYN*3),3));
const flies=new THREE.Points(fliesG,new THREE.PointsMaterial({map:soft_glow,size:.5,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));flies.frustumCulled=false;flies.visible=false;scene.add(flies);const flyL=[...Array(FLYN)].map((_,i)=>({x:1e4,y:0,z:0,i:i*2.4,s:.6+Math.random()*.8}));
const waldAt=(x,z)=>{x=Math.floor(x);z=Math.floor(z);return inW(x,z)&&!old(x,z)&&(GB[col(x,z)]===1||GB[col(x,z)]===8||GB[col(x,z)]===9&&!GS[col(x,z)])};
const mistAt=(x,z)=>waldAt(x,z)||inSw(Math.floor(x),Math.floor(z));
const _bx=new THREE.Vector3,_by=new THREE.Vector3,_bz=new THREE.Vector3,_bm=new THREE.Matrix4;
function waldTick(dt,t){
  const near=!below&&!deco;if((waldT-=dt)<=0){waldT=.12;if(near)waldStream()}for(const l of waldCh.values())for(const o of l)o.visible=!below;
  const w=Math.max(waldAir.wood,djAir.k,hwAir.k*(.75+.25*hwAir.gold)),nb=Math.max(waldAir.mist,djAir.mist,hwAir.mist),on=near&&fp&&w>.05,d=sky.dir,lit=on&&!sky.night?w*sm(.12,.35,d.y)*(1-sm(.25,.7,sky.cloud))*(1+.8*nb+.7*hwAir.gold):0;
  for(const b of beams){const r=Math.hypot(b.x-F.x,b.z-F.z);
    if(b.o<=0){b.m.visible=false;if(lit<.03||Math.random()>.2)continue;const a=Math.random()*6.3,q=4+Math.random()*13,x=F.x+Math.sin(a)*q,z=F.z+Math.cos(a)*q;if(!waldAt(x,z)||beams.some(o=>o!==b&&o.o>0&&Math.hypot(o.x-x,o.z-z)<2.6))continue;b.x=x;b.z=z;b.y=GH[col(Math.floor(x),Math.floor(z))]+.8;b.k=.5+.9*Math.random();b.L=8+Math.random()*3;b.s=6+Math.random()*9;b.o=.001}
    b.s-=dt;b.o+=((r<2.4||r>19||b.s<0?-.02:lit)-b.o)*Math.min(1,dt*1.1);if(b.o<=0){b.o=0;continue}
    _by.copy(d);_bz.set(cam.position.x-b.x,cam.position.y-b.y-3,cam.position.z-b.z);_bx.crossVectors(_by,_bz).normalize();_bz.crossVectors(_bx,_by);b.m.matrixAutoUpdate=false;_bm.makeBasis(_bx.multiplyScalar(b.k),_by.multiplyScalar(b.L),_bz);b.m.matrix.copy(_bm).setPosition(b.x+d.x*b.L*.48,b.y+d.y*b.L*.48,b.z+d.z*b.L*.48);b.m.material.opacity=Math.min(.34,b.o*.3);b.m.material.color.copy(sun.color);b.m.visible=true}
  const sv=near&&fp?swAir.k:0,on2=on||sv>.05,mi=on2?Math.max(nb,swAir.mist*.55)+.35*w*(1-sky.day):0;
  for(const c of mists){const r=Math.hypot(c.x-F.x,c.z-F.z);if(c.o<=0){c.s.visible=false;if(mi<.05||Math.random()>.1)continue;const a=Math.random()*6.3,q=7+Math.random()*13,x=F.x+Math.sin(a)*q,z=F.z+Math.cos(a)*q;if(!mistAt(x,z)||hbOn&&hwAir.k>.3&&sky.night&&hbD(x,z)>5&&Math.random()<.85)continue;c.x=x;c.z=z;c.y=GH[col(Math.floor(x),Math.floor(z))]+1.3;c.o=.001}
    c.x+=dt*.18;c.z+=dt*.09*Math.sin(t*.0002+c.i);c.o+=((r<4||r>24?-.02:mi)-c.o)*Math.min(1,dt*.7);if(c.o<=0){c.o=0;continue}c.s.position.set(c.x,c.y+.15*Math.sin(t*.0004+c.i),c.z);c.s.scale.set(9,2.6,1);c.s.material.opacity=Math.min(.26,c.o*.26);c.s.material.color.copy(scene.fog.color).lerp(colA.set('#ffffff'),.35*sky.day);c.s.visible=true}
  const fl=on2&&sky.night&&sky.wet<.2&&mistAt(F.x,F.z);flies.visible=on2&&(1-sky.day)>.4&&sky.wet<.2;
  if(flies.visible){const P=fliesG.attributes.position.array,K=fliesG.attributes.color.array;flyL.forEach((f,i)=>{if(Math.hypot(f.x-F.x,f.z-F.z)>17){if(!fl)f.x=1e4;else{const a=Math.random()*6.3,q=2.5+Math.random()*10;f.x=F.x+Math.sin(a)*q;f.z=F.z+Math.cos(a)*q;const wi=!waldAt(f.x,f.z);f.y=mistAt(f.x,f.z)&&(i<60||wi)?GH[col(Math.floor(f.x),Math.floor(f.z))]+(wi?1.25:1.3)+Math.random()*(wi?1.1:1.7):-99}}
      f.i+=dt*f.s;f.x+=Math.sin(f.i*.9)*dt*.35;f.z+=Math.cos(f.i*.7)*dt*.35;const g=1.5*Math.max(0,.15+.85*Math.sin(f.i*1.6));P[i*3]=f.x;P[i*3+1]=f.y+Math.sin(f.i*1.3)*.25;P[i*3+2]=f.z;K[i*3]=.85*g;K[i*3+1]=g;K[i*3+2]=.3*g});fliesG.attributes.position.needsUpdate=fliesG.attributes.color.needsUpdate=true}
}
