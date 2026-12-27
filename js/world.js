// Insel, Vermessung (Meshing) und Strahltest
// Schutz vor halb aktualisierten Dateien im Browser: game.js prüft WORLD_V, und eine game.js von vor Version 9 scheitert am belegten Namen cropSig
const WORLD_V = 10, cropSig = null;
const VOL = N*N*(H+DEEP), W = new Uint8Array(VOL*2); let BASE;   // zweite Hälfte: die Dschungelinsel südlich der alten Welt (siehe dschungel.js)
// Weltkoordinaten laufen von -OFF bis N-OFF. Der Hof und seine Insel liegen weiter bei 0 bis 47.
// Die Dschungelinsel liegt dahinter im Meer: x von JX0 bis JX1, z von JZ0 bis JZ1. In den Säulenfeldern (col) schließt sie einfach unten an.
const JX0=-64, JX1=112, JZ0=176, JZ1=320, inJ=(x,z)=>z>=JZ0&&z<JZ1&&x>=JX0&&x<JX1;
const inW=(x,z)=>x>=-OFF&&z>=-OFF&&x<N-OFF&&z<N-OFF||inJ(x,z), idx=(x,y,z)=>z>=N-OFF?((y+DEEP)*N+z-N+OFF)*N+x+OFF+VOL:((y+DEEP)*N+z+OFF)*N+x+OFF, at=(x,y,z)=>y<-DEEP?B.bed:y>=H?0:!inW(x,z)?seaAt(x,y,z):W[idx(x,y,z)];
// Rund um die Karte liegt das Meer. Es wird nicht gespeichert, sondern berechnet: Der Grund fällt nach draußen langsam ab. SEAW = so weit kann man hinausschwimmen
const SEAW=40, seaY=(x,z)=>{const d=Math.min(Math.max(-OFF-x,x-N+OFF,-OFF-z,z-N+OFF),Math.max(JX0-x,x-JX1,JZ0-z,z-JZ1)),u=Math.min(1,Math.max(0,(d-2)/34));return 6-10.5*u*u*(3-2*u)+(noise(x,z,9,151)-.5)*3*Math.min(1,Math.max(0,d)/9)};
const seaAt=(x,y,z)=>y>WATER?0:y<seaY(x+.5,z+.5)-.5?B.sand:B.water;
const cellOf=i=>i<VOL?[i%N-OFF,(i/(N*N)|0)-DEEP,(i/N|0)%N-OFF]:[(i-VOL)%N-OFF,((i-VOL)/(N*N)|0)-DEEP,((i-VOL)/N|0)%N-OFF+N], spalte=i=>i<VOL?i%(N*N):(i-VOL)%(N*N)+N*N, col=(x,z)=>x+OFF+(z+OFF)*N;
// Landstücke: 0 bis 8 ist die alte Insel (4 = Zuhause), ab 9 die weite Welt
const PN=N/P, PO=OFF/P, parcel=(x,z)=>{const a=Math.floor(x/P),c=Math.floor(z/P);return a>=0&&c>=0&&a<3&&c<3?a+3*c:9+a+PO+(c+PO)*PN};
const pxz=p=>p<9?[p%3,p/3|0]:[(p-9)%PN-PO,((p-9)/PN|0)-PO], PARCELS=[];
for(let c=-PO;c<PN-PO;c++)for(let a=-PO;a<PN-PO;a++)PARCELS.push(parcel(a*P,c*P));
const ALLP=[...PARCELS];for(let c=JZ0/P;c<JZ1/P;c++)for(let a=JX0/P;a<JX1/P;a++)ALLP.push(parcel(a*P,c*P));   // samt Dschungel: der ist nicht zu kaufen, wird aber gezeichnet
// Magische Höhlen: MAGF = Pflanzen und Pilze am Boden, HANG = hängen von der Decke
const ids=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i), MAGF=new Set(ids(B.mFern,B.sRing)), HANG=new Set(ids(B.hVine,B.hJelly));
const FLORA=new Set([...MAGF,B.hemp,B.shroom,B.tuft,B.flower,B.flowerY,B.flowerB,B.roseR,B.roseP,B.roseW,B.roseY,B.roseK,B.sun,B.blueb,B.raspb,B.bushB,B.bushR,B.cep,B.chant,B.bamb,B.iris,B.serose,B.leuchtp,...ids(B.orchP,B.kanne)]), BLOOM=b=>FLORA.has(b), THING=new Set([B.goldaffe,B.hive,B.diamond,B.cactus,B.crystal,B.chest,B.gnome,B.goldhen,B.goldcow,B.scare,B.rock,B.logX,B.logZ,B.stump,...ids(B.icec,B.klar),B.knoch,...ids(B.amethyst,B.strauss)]), MODEL=new Set([...ids(B.zkO,B.strauss),...ids(B.amethyst,B.citrin),...ids(B.gstem,B.gtPalm),...HANG,B.goldaffe,B.part,B.hive,B.diamond,B.sty,B.fold,B.well,B.glasshouse,B.tower,B.gnome,B.scare,B.rock,B.logX,B.logZ,B.stump,...ids(B.icec,B.klar),B.knoch,B.goldhen,B.goldcow,B.fountain,B.balloon,B.castle,B.cactus,B.crystal,B.chest,B.mill,B.dairy,B.coop,B.barn,B.fence,B.gate,B.lamp,B.door,B.doorTop,B.oven,...FLORA]), FURN=new Set([B.table,B.chair,B.bed2,B.shelf,B.rug,B.stove,B.barrel,B.hearth,B.pot,B.pic]);
FURN.forEach(b=>MODEL.add(b));
const TALL=new Set([B.fold,B.sty,B.mill,B.coop,B.barn,B.part,B.well,B.glasshouse,B.tower,B.fountain,B.balloon,B.castle]), TALLH={[B.scare]:2,[B.mill]:5,[B.coop]:2,[B.barn]:2};   // Höhe in Blöcken, belegt ist nur das unterste Feld
// Ställe und Molkerei stehen auf mehreren Feldern: Breite, Tiefe, Höhe. Der Block selbst sitzt vorn in der Mitte, die übrigen Zellen sind B.part.
// S.big merkt sich je Stall die Blickrichtung 0 bis 3 (+z, -x, -z, +x), PARTS führt von jeder Zelle zum Stall. Alte Ställe ohne Eintrag bleiben klein.
const SIZE={[B.coop]:[3,2,3],[B.barn]:[5,4,5],[B.dairy]:[3,3,5],[B.well]:[3,3,4],[B.glasshouse]:[5,4,4],[B.tower]:[3,3,10],[B.fountain]:[5,5,4],[B.balloon]:[5,5,8],[B.castle]:[7,6,9],[B.fold]:[5,3,3],[B.sty]:[5,3,3]}, STALL=b=>b===B.coop||b===B.barn||b===B.fold||b===B.sty, kindOf=b=>Object.keys(KIND).find(k=>B[KIND[k].stall]===b), PARTS=new Map, TURN=[[1,0],[0,1],[-1,0],[0,-1]];
function floorOf(x,z,b,k){const[w,d]=SIZE[b],[c,s]=TURN[k],l=[];for(let v=0;v>-d;v--)for(let u=-(w>>1);u<=w>>1;u++)l.push([x+u*c-v*s,z+u*s+v*c]);return l}
function readParts(){PARTS.clear();for(const i in S.big){const[x,y,z]=cellOf(+i),b=W[i];if(!SIZE[b]){delete S.big[i];continue}for(const[a,c]of floorOf(x,z,b,S.big[i]))for(let h=0;h<SIZE[b][2];h++)PARTS.set(idx(a,y+h,c),+i)}}
// Gehört die Zelle zum oberen Teil eines hohen Gebäudes? Liefert, wie viele Felder darunter es steht, sonst 0
const upper=(x,y,z)=>{for(let d=1;d<5;d++){const b=at(x,y-d,z);if(b&&!free(b)&&!wild(b))return TALLH[b]>d?d:0}return 0};
// Mühlen unter einem Dach (alte Spielstände) werden nur so hoch, wie Platz ist
const millH=(x,y,z)=>{let h=1;while(h<5){const b=at(x,y+h,z);if(!free(b)&&!wild(b))break;h++}return h<3?2:h};
const opaque=b=>b&&b!==B.water&&b!==B.glass&&!MODEL.has(b);
const free=b=>!b||b===B.water||FLORA.has(b)||HANG.has(b);
// Leuchtkugeln: Block-Nummer -> Richtung, in der die Kugel festhält
const ORB={[B.lamp]:[0,-1,0],[B.orbUp]:[0,1,0],[B.orbE]:[1,0,0],[B.orbW]:[-1,0,0],[B.orbS]:[0,0,1],[B.orbN]:[0,0,-1]}, isOrb=b=>b in ORB;
// Farben: Gegenstand, Lichtfarbe, Kugelfarbe
const TINT=[['lamp',[1,.87,.62],'#ffe08a'],['lampR',[1.15,.3,.22],'#ff5a48'],['lampB',[.3,.55,1.25],'#4f8cff'],['lampG',[.32,1.05,.4],'#46d468'],['lampV',[.82,.4,1.25],'#a35cff'],
  ['lampP',[1.2,.55,.85],'#ff8fbe'],['lampW',[1.05,1.05,1.12],'#f2f6ff'],['lampK',[0,0,0,1],'#ffffff']], ORBC={};
Object.keys(ORB).map(Number).forEach((b,o)=>{ORBC[b]=0;for(let c=1;c<TINT.length;c++){const n=B[TINT[c][0]]+o;ORB[n]=ORB[b];ORBC[n]=c}});
const orbItem=b=>TINT[ORBC[b]][0];
for(const b in ORB)MODEL.add(+b);
const hash=(x,y,z=0)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};


// Gegenden: Mittelpunkt, Name, Höhe über Grund. bio(x,z) liefert die Nummer.
const BIO=[
  {n:'Sonnenwiese',x:24,z:24,c:'#8fd062'}, {n:'Tiefer Wald',x:-38,z:26,c:'#4f9a4e'}, {n:'Schneeberge',x:20,z:-48,c:'#eef4fa'}, {n:'Goldwüste',x:98,z:12,c:'#f3dfa8'},
  {n:'Kirschblütental',x:-34,z:92,c:'#f4b0c8'}, {n:'Spiegelsee',x:38,z:96,c:'#62c6dd'}, {n:'Pilzwald',x:-48,z:-46,c:'#c98ac0'}, {n:'Kristallhügel',x:94,z:-48,c:'#9d8fe0'}, {n:'Herbstwald',x:102,z:94,c:'#e8953f'}, {n:'Dschungel',x:24,z:248,c:'#3f9a4a',insel:1} ], LANDB=BIO.filter(b=>!b.insel);
const smooth=t=>t*t*(3-2*t);
function noise(x,z,q,s){const X=x/q,Z=z/q,a=Math.floor(X),c=Math.floor(Z),u=smooth(X-a),v=smooth(Z-c),h=(i,k)=>hash(a+i,c+k,s);return(h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v}
const old=(x,z)=>x>=0&&z>=0&&x<48&&z<48;
const RISE=[(x,z)=>noise(x,z,14,1)*2.4-.4,(x,z)=>noise(x,z,12,2)*5-1,(x,z)=>noise(x,z,22,3)**1.4*17+noise(x,z,8,4)*3,(x,z)=>1.5+2.2*Math.sin(x*.16+noise(x,z,18,5)*5)+noise(x,z,10,5)*1.5,
  (x,z)=>noise(x,z,13,6)*3.4-.6,(x,z)=>noise(x,z,15,7)*13-9.5,(x,z)=>noise(x,z,11,8)*4-.8,(x,z)=>Math.floor(noise(x,z,14,9)*4.2)*2.6+noise(x,z,6,9),(x,z)=>noise(x,z,13,10)*5-1];
const GH=new Uint8Array(N*N*2), GB=new Uint8Array(N*N*2), GS=new Uint8Array(N*N*2);   // Höhe, Gegend, 1 = Sand, 2 = früherer Inselrand
function shape(x,z){
  if(old(x,z)){
    const c=x>15&&z>15&&x<32&&z<32, d=Math.min(x,z,47-x,47-z)+hash(x>>1,z>>1)*1.6;
    let h=8; if(!c)h+=Math.round(Math.max(0,Math.sin(x*.21+1)*Math.cos(z*.19)*1.6));
    h+=Math.round(9*Math.exp(-(((x-8)/5)**2+((z-8)/5)**2)))+Math.round(4*Math.exp(-(((x-39)/5)**2+((z-38)/6)**2)));
    const pond=Math.min(Math.hypot(x-28.5,z-27.5),Math.hypot(x-40,z-20)/1.5);
    if(pond<2.2)h=6; else if(d<3||pond<3.3)h=Math.min(h,8);
    return[h,0,pond<3.3?1:d<3?2:0]}
  const wx=x+(noise(x,z,17,21)-.5)*26,wz=z+(noise(x,z,17,22)-.5)*26,D=LANDB.map(b=>Math.hypot(wx-b.x,wz-b.z)),m=Math.min(...D);let sum=0,up=0,b=D.indexOf(m);
  D.forEach((d,i)=>{const w=Math.max(0,1-(d-m)/16);if(w){sum+=w*w;up+=w*w*RISE[i](x,z)}});
  const out=Math.max(-x,x-47,-z,z-47),edge=Math.min(x+OFF,z+OFF,N-OFF-1-x,N-OFF-1-z)+hash(x>>1,z>>1)*1.6;
  let h=Math.round(8+up/sum*Math.min(1,Math.max(0,out-1)/12));h=Math.min(27,Math.max(4,h));if(edge<9)h=Math.min(h,8);if(edge<5)h=5;
  return[h,b,h<8||edge<7||b===3?1:0]}
function ground(x,z){if(!inW(x,z))return{h:5,sand:true};const i=col(x,z),s=GS[i];return{h:GH[i],sand:s===1,edge:s===2,b:GB[i]}}
const bio=(x,z)=>inW(x=Math.floor(x),z=Math.floor(z))?GB[col(x,z)]:0;
const FLOWERS=[B.flower,B.flowerY,B.flowerB,B.roseR,B.roseP,B.roseW,B.roseY];
// Vogelhanf: einzelne Pflanzen, nur in den Wäldern und mindestens vier Felder auseinander
function hempAt(x,z){const v=hash(x,z,42);if(v>.12||noise(x,z,13,41)<.42)return false;for(let a=-3;a<4;a++)for(let c=-3;c<4;c++)if((a||c)&&hash(x+a,z+c,42)<=v)return false;return true}
function plant(b,x,z,h,sand){
  const r=hash(z,x),R=FLOWERS[3+(((x*7+z*3)%4)+4)%4];
  if(b===3)return r<.016&&h>7?B.cactus:0; if(b===7&&r<.022&&h>8)return B.crystal; if(sand)return 0;
  if(b===2)return h<15&&r<.05?B.tuft:0; if(b===7)return h<11&&r<.1?B.tuft:0;
  if((b===1||b===6||b===8)&&hempAt(x,z))return B.hemp;
  if(b===4)return r<.24?FLOWERS[hash(x,z,31)*7|0]:r<.32?B.tuft:0;
  if(b===6)return r<.07?B.shroom:r<.14?B.tuft:0; if(b===1||b===8)return r<.02?B.shroom:r<.03?B.flowerB:r<.13?B.tuft:0;
  return r<.018?B.flower:r<.036?B.flowerY:r<.054?B.flowerB:r<.08?R:r<.1?B.tuft:0}
// Sonnenblumenfelder auf der Sonnenwiese: [Mitte x, z, halbe Breite, halbe Tiefe]. Reihen mit schmalen Wegen dazwischen. SUNOLD: was vorher an der Stelle wuchs
const SUNF=[[17,-10,9,5],[62,26,6,8],[58,41,6,5],[5,59,8,5],[-10,51,4,4]], SUNOLD=new Map;
const inSunF=(x,z,q=0)=>SUNF.some(([X,Z,a,c])=>((x-X)/(a+q))**2+((z-Z)/(c+q))**2+(q?0:hash(x,z,61)*.25)<=1);
const sunRow=(x,z)=>SUNF.some(([X,Z,a,c])=>Math.abs(x-X)<=a&&Math.abs(z-Z)<=c&&((z-Z)%4+4)%4!==2);
// Seen und Strände: LAKES = [Mitte x, z, Halbachsen] auf der Sonnenwiese. Die Ufer laufen flach ins Wasser. KEEP = was in älteren Spielständen bleiben muss: 'L0'... ein See, Zahlen einzelne Säulen
const LAKES=[[36,54,7,4.6],[2.5,-7,4.8,3.9]];let KEEP=new Set;
const lakeQ=([X,Z,a,c],x,z)=>Math.hypot((x+.5-X)/a,(z+.5-Z)/c)+(noise(x,z,4,141)-.5)*.42;
// Breiter Sandstrand rund um das Land: bis etwa 13 Felder vom Rand flacher Sand, dahinter steigt das Land sanft an. BEACH = geänderte Säulen
const BEACH=new Set, rimD=(x,z)=>Math.max(Math.min(x+OFF,z+OFF,N-OFF-1-x,N-OFF-1-z),Math.min(x-JX0,z-JZ0,JX1-1-x,JZ1-1-z));   // Abstand zum Kartenrand, nach draußen negativ
function carveBeach(){BEACH.clear();const fix=[...RUINS,...HIVES].map(cellOf).filter(q=>rimD(q[0],q[2])<26);
  for(let z=-OFF;z<N-OFF;z++)for(let x=-OFF;x<N-OFF;x++){const e=rimD(x,z);if(e<5||e>24)continue;const c=col(x,z);if(KEEP.has('b'+c)||KEEP.has('P'+parcel(x,z)))continue;
    const d=e+hash(x>>1,z>>1)*1.6,w=GB[c]===2?10:11.5+(noise(x,z,13,171)-.5)*6,o=GH[c],sand=d<w,h=Math.min(o,8+Math.max(0,Math.ceil((d-w)*.85)));
    if(o<8){ // Offener See: ein Strandstreifen trennt ihn vom Meer. Zum See hin läuft er flach aus
      const v=d-w-3,t=d<5?0:d<7.1?7:v<0?8:v<1.4?7:v<2.8?6:v<4.2?5:0;if(t<=o||KEEP.has('d'+c)||KEEP.has('D'+parcel(x,z)))continue;
      for(let y=o;y<=t;y++)W[idx(x,y,z)]=B.sand;W[idx(x,t+1,z)]=t<WATER?B.water:0;GH[c]=t;GS[c]=1;BEACH.add(c);continue}
    if(d<7.1||h===o&&(!sand||GS[c]===1)||fix.some(q=>Math.hypot(q[0]-x,q[2]-z)<4.5))continue;
    for(let y=h+1;y<=o+1;y++)W[idx(x,y,z)]=0;W[idx(x,h,z)]=sand?B.sand:GB[c]===3?B.sand:GB[c]===2&&h>13?B.snow:B.grass;W[idx(x,h-1,z)]=sand||GB[c]===3?B.sand:B.dirt;GH[c]=h;if(sand)GS[c]=1;BEACH.add(c)}}
const inLake=(x,z,q=1.25)=>LAKES.some((l,i)=>!KEEP.has('L'+i)&&lakeQ(l,x,z)<q);
function carveLakes(){
  const cut=(x,z,h)=>{const c=col(x,z),o=GH[c];if(h>=o&&!(h===8&&o>8))return;for(let y=h+1;y<=o+1;y++){const i=idx(x,y,z);W[i]=y<=WATER?B.water:0}if(h<8){W[idx(x,h,z)]=B.sand;W[idx(x,h-1,z)]=B.sand;GS[c]=1}else W[idx(x,h,z)]=B.grass;GH[c]=h};
  LAKES.forEach((l,i)=>{if(KEEP.has('L'+i))return;const[X,Z,a,c]=l;for(let z=Math.floor(Z-c*2);z<=Z+c*2;z++)for(let x=Math.floor(X-a*2);x<=X+a*2;x++){if(old(x,z))continue;const q=lakeQ(l,x,z);if(q<1.6)cut(x,z,q<.42?4:q<.74?5:q<1?6:q<1.22?7:8)}});
  for(let z=0;z<48;z++)for(let x=0;x<48;x++)[Math.hypot(x-28.5,z-27.5),Math.hypot(x-40,z-20)/1.5].forEach((d,i)=>{if(d<3.3&&!KEEP.has('T'+i))cut(x,z,d<1.3?5:d<2.2?6:7)});
  for(let z=-OFF;z<N-OFF;z++)for(let x=-OFF;x<N-OFF;x++){const e=Math.min(x+OFF,z+OFF,N-OFF-1-x,N-OFF-1-z);if(e>8||KEEP.has(col(x,z)))continue;const d=e+hash(x>>1,z>>1)*1.6;if(d>=5&&d<7.1&&GH[col(x,z)]===8)cut(x,z,7)}}
let ROSES=[], RUINS=[], CHESTS=[], HIVES=[], CAVES=[];const CAVE=2-DEEP, CAVER=new Map, HTREE=new Map;   // CAVER: Höhle -> Radius, HTREE: wilder Stock -> sein Baum
// Diamanten verstecken: im Fels, ringsum zugedeckt. n Stellen je Höhle, immer genau einen Block hinter Wand oder Boden
const SIX=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
const buried=(x,y,z)=>W[idx(x,y,z)]===B.stone&&SIX.every(([a,b,c])=>{const v=W[idx(x+a,y+b,z+c)];return v===B.diamond||opaque(v)});
function gem(x,y,z){W[idx(x,y,z)]=B.diamond;if(hash(x,y*7,z,13)<.45)for(const[a,b,c]of SIX)if(y+b>1-DEEP&&buried(x+a,y+b,z+c)){W[idx(x+a,y+b,z+c)]=B.diamond;break}}   // manchmal zwei beisammen
function hideGems(X,Z,L,top,n){
  const l=[],air=v=>!v||v!==B.diamond&&!opaque(v);
  for(let x=X-L;x<=X+L;x++)for(let z=Z-L;z<=Z+L;z++)for(let y=2-DEEP;y<=top;y++)if(buried(x,y,z)){const d=SIX.findIndex(([a,b,c])=>inW(x+2*a,z+2*c)&&y+2*b>-DEEP&&air(W[idx(x+2*a,y+2*b,z+2*c)]));if(d>=0&&d!==5)l.push([hash(x,y,z,14)+(d<4?0:.6),x,y,z])}   // lieber in der Wand als im Boden, nie über der Decke
  l.sort((a,b)=>a[0]-b[0]);const o=[];for(const[,x,y,z]of l){if(o.length>=n)break;if(o.some(q=>Math.hypot(q[0]-x,q[1]-y,q[2]-z)<3.6))continue;o.push([x,y,z])}
  for(const q of o)gem(...q)}
function generate(){
  W.fill(0);
  for(let z=-OFF;z<N-OFF;z++)for(let x=-OFF;x<N-OFF;x++){
    const[h,b,s]=shape(x,z),c=col(x,z),sand=s===1,in_=old(x,z);GH[c]=h;GB[c]=b;GS[c]=s;
    for(let y=-DEEP;y<=h;y++){
      let v=y===-DEEP?B.bed:y>h-1?(sand?B.sand:b===2&&h>13?B.snow:b===7&&h>10?B.stone:in_&&h>12?B.stone:B.grass):y>h-3?(sand?B.sand:b===2&&h>15?B.stone:B.dirt):B.stone;
      if(v===B.stone){const r=hash(x,y,z);v=r<.07?B.coal:r>(b===2||b===7?.92:.945)?B.iron:v}
      W[idx(x,y,z)]=v;
    }
    for(let y=h+1;y<=WATER;y++)W[idx(x,y,z)]=B.water;
    if(!in_){const f=plant(b,x,z,h,sand);if(f&&h>=WATER)W[idx(x,h+1,z)]=f}
    else if(!s&&h<12){const r=hash(z,x),m=parcel(x,z)===4;if(r<.1)W[idx(x,h+1,z)]=r<.018?B.flower:r<.036?B.flowerY:r<(m?.066:.054)?B.flowerB:r<(m?.099:.08)?FLOWERS[3+(x*7+z*3)%4]:B.tuft}
  }
  for(let z=27;z<31;z++)for(let x=17;x<21;x++)for(let y=9;y<12;y++)   // Felsen auf dem Startland
    if(Math.hypot(x-18.5,z-28.5,(y-9)*.9)<2.1)W[idx(x,y,z)]=hash(x,z,y)<.25?B.coal:B.stone;
  // Verborgene Hohlräume tief im Fels: Schwarze Rosen (auf der alten Insel überall, sonst selten) und Kristalle
  ROSES=[];RUINS=[];for(const p of PARCELS){const[a0,c0]=pxz(p),X=a0*P,Z=c0*P,luck=hash(a0*13,c0*17,3),rose=p<9||luck<.22;
    if(rose||luck<.6){let best=null,bv=9;
      for(let z=Z+3;z<Z+13;z++)for(let x=X+3;x<X+13;x++){const v=hash(x*5,z*11);if(v>=bv)continue;let ok=true;for(let a=-2;a<3&&ok;a++)for(let c=-2;c<3;c++){const g=ground(x+a,z+c);if(g.sand&&g.b!==3||g.edge||g.h<8){ok=false;break}}if(ok){bv=v;best=[x,z]}}
      if(best){const[x,z]=best;for(const[a,c]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){W[idx(x+a,2,z+c)]=rose?B.dirt:B.stone;for(let y=3;y<5;y++)W[idx(x+a,y,z+c)]=0}
        if(rose){W[idx(x,3,z)]=B.roseK;ROSES.push(idx(x,3,z))}else for(const[a,c]of[[0,0],[1,0],[0,1]])W[idx(x+a,3,z+c)]=B.crystal}}
    // Ruinen
    if(p>8&&hash(a0*3,c0*5,8)<.26){let best=null,bv=99;for(let z=Z+4;z<Z+12;z+=2)for(let x=X+4;x<X+12;x+=2){let lo=99,hi=0;for(let a=-2;a<3;a++)for(let c=-2;c<3;c++){const g=ground(x+a,z+c);lo=Math.min(lo,g.h);hi=Math.max(hi,g.h)}if(lo>7&&hi<24&&hi-lo<bv){bv=hi-lo;best=[x,z]}}
      if(best&&bv<4){const[x,z]=best;for(let a=-2;a<3;a++)for(let c=-2;c<3;c++){const h=ground(x+a,z+c).h,w=Math.max(Math.abs(a),Math.abs(c))===2,n=w&&!(a===0&&c===2)?hash(x+a,z+c,6)*3.4|0:0;W[idx(x+a,h+1,z+c)]=0;for(let y=1;y<=n;y++)W[idx(x+a,h+y,z+c)]=B.cobble}
        const y=ground(x,z).h+1;RUINS.push(idx(x,y,z))}}}
  // Schatztruhen sind selten: eine je Gegend, in der Ruine, die am weitesten vom Hof entfernt ist
  const far_=[];for(const i of RUINS){const[x,,z]=cellOf(i),b=bio(x,z),d=Math.hypot(x-24,z-24);if(b&&!(far_[b]?.d>=d))far_[b]={d,i}}
  CHESTS=far_.filter(Boolean).map(o=>o.i);for(const i of CHESTS)W[i]=B.chest;
  // Höhlen ganz unten im Fels: elf riesige, magische (siehe magic.js) und dazwischen kleine. In ihren Wänden stecken Diamanten
  magicCaves();for(const p of PARCELS){const[a0,c0]=pxz(p),X=a0*P,Z=c0*P;if(p<9||hash(a0*19,c0*23,71)>.17)continue;
    const x=X+5+(hash(a0,c0,72)*6|0),z=Z+5+(hash(c0,a0,72)*6|0);if(MAGIC.some(m=>Math.hypot(m.x-x,m.z-z)<m.R+8)||Math.min(x+OFF,z+OFF,N-OFF-1-x,N-OFF-1-z)<8)continue;
    for(let a=-4;a<5;a++)for(let c=-4;c<5;c++){const d=Math.hypot(a,c)+hash(x+a,z+c,31)*1.1;if(d>3.6)continue;for(let y=CAVE;y<=CAVE+(d<2.3?3:2);y++)W[idx(x+a,y,z+c)]=0}
    const spots=[];for(let a=-3;a<4;a++)for(let c=-3;c<4;c++)if(!W[idx(x+a,CAVE,z+c)]&&(a||c))spots.push([hash(x+a,z+c,77),a,c]);spots.sort((q,w)=>q[0]-w[0]);
    const n=1+(hash(a0,c0,12)<.55);spots.slice(0,n+7).forEach(([v,a,c],i)=>{W[idx(x+a,CAVE,z+c)]=i<n+2?B.crystal:B.mFern+(v*997|0)%10});CAVES.push(idx(x,CAVE,z));CAVER.set(idx(x,CAVE,z),3);hideGems(x,z,6,CAVE+2,3+(hash(c0,a0,12)*2|0))}
  // Einzelne Vorkommen tief im Fels, etwa unter jedem zweiten Landstück
  for(const p of PARCELS){const[a,c]=pxz(p);if(hash(a*5,c*9,73)>.5)continue;const x=a*P+2+(hash(a,c,74)*12|0),z=c*P+2+(hash(c,a,75)*12|0),y=CAVE-1+(hash(a,c,76)*7|0);if(buried(x,y,z))gem(x,y,z)}
  // Wilde Bienenstöcke: nur vier in der ganzen Welt, an Baumstämmen: zwei im Kirschblütental, je einer auf einer fernen Wiese und im Herbstwald
  const alteTanne=t=>{const r=hash(t.x,t.z,5);return r>=.42&&r<.66};HIVES=[];HTREE.clear();const tr=startTrees();for(const[b,min]of[[4,40],[4,40],[0,44],[8,40]]){let r=null,rv=9;for(let e=0;e<3&&!r;e++)for(const t of tr){const{x,z,y}=t;   // e: findet sich kein Baum, wird weniger Platz ringsum verlangt
      if(GB[col(x,z)]!==b||old(x,z)||t.h<4||b===4&&!kiKeep(x,z)&&(pagD(x,z)<4||bachD(x,z)<6)||Math.hypot(x-24,z-24)<min-e*4||!hangable(t)||b===0&&alteTanne(t))continue;const v=hash(x*3,z*7,55);if(v>=rv)continue;
      if([[0,1],[0,2],[1,1],[-1,1]].some(([a,c])=>GH[col(x+a,z+c)]!==y-1||!free(W[idx(x+a,y,z+c)]))||W[idx(x,y+1,z+1)]||[4,5,6,7,8,9].some(c=>[-1,0,1].some(a=>GH[col(x+a,z+c)]>y-1+(c>>1)-1))||HIVES.some(i=>{const q=cellOf(i);return Math.hypot(q[0]-x,q[2]-z)<26})||tr.some(o=>o!==t&&(Math.hypot(o.x-x,o.z-z)<4||Math.abs(o.x-x)<4-e&&o.z>z&&o.z<z+9-e*2)))continue;rv=v;r=t}
    if(!r)continue;const{x,y,z}=r,i=idx(x,y+1,z+1);HIVES.push(i);HTREE.set(i,r);W[i]=B.hive;[[1,2],[-1,2],[0,3],[2,1],[-2,1]].forEach(([a,c],k)=>{const X=x+a,Z=z+c;if(GH[col(X,Z)]===y-1&&W[idx(X,y-1,Z)]===B.grass&&free(W[idx(X,y,Z)]))W[idx(X,y,Z)]=FLOWERS[k%FLOWERS.length]})}
  // Lithium: selten und nur tief im Fels. Kommt zuletzt, damit alles andere an seinem Platz bleibt
  for(let y=2-DEEP;y<3;y++)for(let z=-OFF;z<N-OFF;z++)for(let x=-OFF;x<N-OFF;x++)if(W[idx(x,y,z)]===B.stone&&hash(x*3,y*5,z*7)<.009)W[idx(x,y,z)]=B.lithium;
  carveLakes();carveBeach();waldWorld();bergWorld();wuesteWorld();kirschWorld();seeWorld();pilzWorld();kristallWorld();herbstWorld();sonneWorld();
  SUNOLD.clear();for(const[X,Z,a,c]of SUNF)for(let z=Z-c;z<=Z+c;z++)for(let x=X-a;x<=X+a;x++){if(!inW(x,z)||old(x,z)||!inSunF(x,z)||!sunRow(x,z)||SWEGC.has(col(x,z))||wmOn&&wmD(x,z)<6||hash(x,z,62)<.07||GB[col(x,z)]!==0||GS[col(x,z)])continue;
    const y=GH[col(x,z)]+1,i=idx(x,y,z);if(y<=WATER||W[idx(x,y-1,z)]!==B.grass||W[i]&&!FLORA.has(W[i]))continue;SUNOLD.set(i,W[i]);W[i]=B.sun}
  dschWorld();BASE=W.slice();
}
const WOOD=[[.05,5],[.3,3],[.07,4],[0,9],[.045,5],[.06,5],[.12,4],[.012,6],[.17,4]];
function startTrees(onlyNew){
  const t=[],ru=RUINS.map(cellOf); if(!onlyNew)for(let z=3;z<45;z++)for(let x=3;x<45;x++){
    const g=ground(x,z), home=parcel(x,z)===4;
    if(g.sand||g.edge||g.h>11||hash(x*3,z*5)>(home?.16:.06)||at(x,g.h+1,z)===B.stone)continue;
    if(home&&(Math.hypot(x-24,z-23)<5.6||(x<22&&z>25)))continue;
    if(t.some(o=>Math.hypot(o.x-x,o.z-z)<(home?4:5)))continue;
    t.push({x,y:g.h+1,z,h:3+(hash(x,z)*3|0)});
  }
  for(let z=7-OFF;z<N-OFF-7;z++)for(let x=7-OFF;x<N-OFF-7;x++){
    if(x>-3&&z>-3&&x<50&&z<50)continue;const g=ground(x,z),[d,q]=WOOD[g.b];
    if(g.h<8||g.h>20||g.sand||hash(x*3,z*5)>d||ru.some(r=>Math.hypot(r[0]-x,r[2]-z)<5))continue;
    let ok=true;for(let i=t.length;i--&&t[i].z>=z-q;)if(Math.hypot(t[i].x-x,t[i].z-z)<q){ok=false;break}
    if(ok)t.push({x,y:g.h+1,z,h:3+(hash(x,z)*3|0)});
  } return t;
}
// Spielstände aus der Zeit der kleinen Insel (48 × 48) auf die große Welt umrechnen
const oldIdx=i=>{i=+i;return idx(i%48,i/2304|0,(i/48|0)%48)};
function treeCells(t){
  if(t.h>9){const c=[];for(let i=0;i<t.h;i++)for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(!a&&!b||i<t.h-2)c.push([t.x+a,t.y+i,t.z+b,B.tree]);   // uralter Riesenbaum
    for(let y=-2;y<4;y++)for(let a=-4;a<5;a++)for(let b=-4;b<5;b++)if(Math.hypot(a,b,y*1.4)<4.6&&(y>1||Math.abs(a)+Math.abs(b)>1))c.push([t.x+a,t.y+t.h+y-1,t.z+b,B.leaves]);return c}
  const c=[]; for(let i=0;i<t.h;i++)c.push([t.x,t.y+i,t.z,B.tree]);
  for(let dy=-1;dy<=2;dy++){const r=dy<1?2:1;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
    if(Math.abs(a)===r&&Math.abs(b)===r&&(r===2||dy===2))continue; if(!a&&!b&&dy<0)continue;
    c.push([t.x+a,t.y+t.h-1+dy,t.z+b,B.leaves]);}} return c;
}
function growTree(t){for(const[x,y,z,b]of treeCells(t))if(inW(x,z)&&y<H&&(free(at(x,y,z))||(b===B.tree&&at(x,y,z)===B.leaves)))W[idx(x,y,z)]=b}

const CUBE={[B.grass]:['grass','dirt','grassS'],[B.dirt]:['dirt'],[B.stone]:['stone'],[B.sand]:['sand'],[B.water]:['water'],[B.log]:['logT','logT','logS'],[B.tree]:['logT','logT','logS'],
 [B.leaves]:['leaves'],[B.plank]:['plank'],[B.farm]:['farm','dirt','dirt'],[B.cobble]:['cobble'],[B.glass]:['glass'],[B.brick]:['brick'],[B.straw]:['straw'],[B.coal]:['coal'],[B.iron]:['iron'],[B.lithium]:['lithium'],
 [B.bed]:['bed'],[B.plaster]:['plaster'],[B.path]:['path','dirt','dirt'],[B.bench]:['benchT','plank','benchS'],[B.oven]:['cobble','cobble','oven'],[B.roof]:['roof'],[B.wool]:['wool'],[B.woolW]:['woolW'],[B.woolR]:['woolR'],[B.woolY]:['woolY'],[B.snow]:['snow'],[B.ice]:['ice'],[B.rsand]:['rsand'],[B.sstein]:['sstein'],[B.glyph]:['sstein','glyph','glyph'],[B.bambw]:['bambw'],[B.rotw]:['rotw'],[B.dach]:['dach'],[B.gold]:['gold'],[B.moss]:['moss','moss','moss'],[B.gwood]:['gwood'],[B.mstein]:['mstein']};
// Modelle: Quader in Sechzehnteln [x0,y0,z0,x1,y1,z1,Kachel]
const BOX={
 [B.mill]:[[1,0,1,15,16,15,'cobble'],[2,16,2,14,24,14,'plaster'],[1,24,1,15,27,15,'roof'],[4,27,4,12,30,12,'roof'],[5,0,15,11,11,16,'dark']],
 [B.coop]:[[1,3,1,15,13,15,'plank'],[2,0,2,4,3,4,'dark'],[12,0,2,14,3,4,'dark'],[2,0,12,4,3,14,'dark'],[12,0,12,14,3,14,'dark'],[0,13,0,16,16,16,'roof'],[2,16,0,14,19,16,'roof'],[5,19,0,11,22,16,'roof'],[5,3,15,11,10,16,'dark']],
 [B.barn]:[[0,0,0,16,15,16,'brick'],[-1,15,-1,17,18,17,'dark'],[1,18,-1,15,21,17,'dark'],[4,21,-1,12,24,17,'dark'],[4,0,16,12,11,17,'plaster'],[7,0,17,9,11,17.4,'brick']],
 [B.dairy]:[[1,0,1,15,8,15,'plank'],[3,8,3,13,14,13,'plaster'],[3,10,2.6,13,11.5,13.4,'wool'],[5,14,5,11,16,11,'cobble']],
 // Möbel: Rückseite bei z=0, werden zur Wand gedreht
 [B.table]:[[0,10,0,16,12,16,'plank'],[1,0,1,3,10,3,'dark'],[13,0,1,15,10,3,'dark'],[1,0,13,3,10,15,'dark'],[13,0,13,15,10,15,'dark']],
 [B.chair]:[[3,6,3,13,8,13,'plank'],[3,8,3,13,17,5,'plank'],[3,0,3,5,6,5,'dark'],[11,0,3,13,6,5,'dark'],[3,0,11,5,6,13,'dark'],[11,0,11,13,6,13,'dark']],
 [B.bed2]:[[1,0,0,15,13,1.5,'dark'],[1,2,1,15,5,16,'dark'],[2,5,1.5,14,8,15.5,'linen'],[3,8,2,13,10,6,'linen'],[1.5,5,7,14.5,9,15.8,'quilt']],
 [B.shelf]:[[0,0,0,16,16,6,'dark'],[1,0,5.9,15,16,7,'books']], [B.rug]:[[0,0,0,16,1,16,'rug']],
 [B.stove]:[[1,0,0,15,12,14,'cobble'],[1,0,14,15,12,14.6,'stove'],[0,12,0,16,13.5,15,'dark'],[10,13.5,2,13,24,5,'cobble']],
 [B.barrel]:[[3,0,3,13,14,13,'barrel'],[2,3,2,14,11,14,'barrel'],[4,14,4,12,14.6,12,'dark']],
 [B.hearth]:[[0,0,0,16,14,9,'cobble'],[3,0,9,13,10,9.4,'fire'],[0,14,0,16,16,11,'dark'],[4,16,0,12,28,6,'cobble']],
 [B.pot]:[[5,0,5,11,6,11,'clay'],[4,5,4,12,7,12,'clay'],[3,8,3,13,15,13,'leaves'],[6,14,6,10,17,10,'leaves']],
 [B.pic]:[[2,3,0,14,14,1,'pic']] };
// Drehung in Vierteln: Rücken zur Wand, Stühle schauen zum Tisch
const BACK=[[0,-1],[1,0],[0,1],[-1,0]];
function turnOf(b,x,y,z){if(b===B.chair)for(let k=0;k<4;k++)if(at(x-BACK[k][0],y,z-BACK[k][1])===B.table)return k;for(let k=0;k<4;k++)if(opaque(at(x+BACK[k][0],y,z+BACK[k][1])))return k;return 0}
function turned(m,k){let[a,b,c,d,e,f,t]=m;while(k--)[a,c,d,f]=[16-f,a,16-c,d];return[a,b,c,d,e,f,t]}
// Einrichten: Dach und Wände über der untersten Reihe ausblenden. CUT={y,top,in:Set,out:Set} mit Spalten x+z*N
let CUT=null, OPEN=null; /* OPEN: Tür, die gerade offen steht */const NATUR=new Set([B.moss,B.snow,B.ice,B.rsand,B.grass,B.dirt,B.stone,B.sand,B.coal,B.iron,B.lithium,B.farm,B.bed]);
const ROCKY=new Uint8Array(256);NATUR.forEach(b=>ROCKY[b]=1);
function cutAt(x,y,z){if(!CUT||y<=CUT.y)return false;const c=col(x,z);if(!(CUT.in.has(c)||(y>CUT.top&&CUT.out.has(c))))return false;const b=at(x,y,z);return !!b&&(!NATUR.has(b)||BASE[idx(x,y,z)]!==b)&&!(FURN.has(b)&&y<=CUT.top)}
const see=(x,y,z)=>cutAt(x,y,z)?0:at(x,y,z);
const DARK=[0,0,0,0]   // Kugellicht: Rot, Grün, Blau, Regenbogen;
class Mesh_{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.lit=[];this.rn=[];this.sky=1;this.glow=DARK}
  // Gitterfläche: us/vs Stützstellen 0..1, vert(i,j) liefert [Einzug n,u,v, Normale n,u,v, Helligkeit]
  patch(d,s,lo,hi,t,us,vs,vert){
    const u=(d+1)%3,v=(d+2)%3,b=this.p.length/3,tx=t%TC,ty=t/TC|0,e=.025,sz=a=>Math.min(1,hi[a]-lo[a]),S=d===0?2:0,R=d===1?2:1,cl=q=>Math.min(1-e,Math.max(e,q)),nu=us.length;
    for(let j=0;j<vs.length;j++)for(let i=0;i<nu;i++){
      const a=us[i],c=vs[j],[pn,pu,pv,mn,mu,mv,l,sk=this.sky,gw=this.glow]=vert(a,c),q=[0,0,0],m=[0,0,0],su=a<.5?-1:1,sv=c<.5?-1:1,sn=s?1:-1;
      q[d]=(s?hi[d]:lo[d])-sn*pn;q[u]=lo[u]+a*(hi[u]-lo[u])-su*pu;q[v]=lo[v]+c*(hi[v]-lo[v])-sv*pv;m[d]=sn*mn;m[u]=su*mu;m[v]=sv*mv;const len=Math.hypot(...m);
      this.p.push(...q);this.n.push(m[0]/len,m[1]/len,m[2]/len);const on=x=>x===u?a:c;
      this.u.push((tx+cl(on(S)*sz(S)))/TC,1-(ty+1-cl(on(R)*sz(R)))/TC);this.c.push(l,l,l);this.lit.push(sk,gw[0],gw[1],gw[2]);this.rn.push(gw[3]||0)}
    for(let j=0;j<vs.length-1;j++)for(let i=0;i<nu-1;i++){const k=b+j*nu+i,f=[k,k+1,k+nu+1,k,k+nu+1,k+nu];if(!s)f.reverse();this.i.push(...f)}
  }
  // Quader mit runden Kanten
  box(x,y,z,m){const[a,b,c,d,e,f,t]=m,lo=[x+a/16,y+b/16,z+c/16],hi=[x+d/16,y+e/16,z+f/16],r=Math.min(.07,...lo.map((q,i)=>(hi[i]-q)*.4));
    for(let k=0;k<3;k++){const u=(k+1)%3,v=(k+2)%3,ru=r/(hi[u]-lo[u]),rv=r/(hi[v]-lo[v]);for(let s=0;s<2;s++)this.patch(k,s,lo,hi,T[t],[0,ru,1-ru,1],[0,rv,1-rv,1],(a,c)=>{const eu=a===0||a===1,ev=c===0||c===1,n=eu+ev,q=r*(n===2?.42:n?.293:0);return[q,eu?q:0,ev?q:0,1,+eu,+ev,1]})}}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('lit',new THREE.Float32BufferAttribute(this.lit,4));g.setAttribute('rain',new THREE.Float32BufferAttribute(this.rn,1));g.setIndex(this.i);return g}
}
const AO=[.58,.74,.88,1];
const doorAxis=(x,y,z)=>opaque(at(x-1,y,z))||opaque(at(x+1,y,z))||at(x-1,y,z)===B.glass?0:opaque(at(x,y,z-1))||opaque(at(x,y,z+1))?2:0;
const wild=b=>b===B.tree||b===B.leaves;   // Bäume liegen in einem eigenen Netz, damit sie beim Bauen durchsichtig werden können
/* Licht: Tageslicht fällt von oben ein und wird in Gängen schnell schwächer, Leuchtkugeln strahlen etwa 12 Blöcke weit.
   Gerechnet wird nur ein Ausschnitt: um eine Änderung herum oder für ein Landstück, das gerade in Sicht kommt. */
TINT.push(['eis',[.42,.78,1.02],'#8fdcff']);   // Schein der Eiskristalle, keine eigene Leuchtkugel
const DAY=new Uint8Array(VOL*2).fill(14), GLOW=TINT.map(()=>null), ORBS=new Set, LIT=new Set;let CHG=null;
function lightArea(x0,z0,x1,z1,touch){   // schreibt x0..x1, z0..z1 (einschließlich)
  const J=z1>=JZ0,lo=v=>Math.max(J?JX0:-OFF,v),hi=v=>Math.min(J?JX1-1:N-OFF-1,v),lz=v=>Math.max(J?JZ0:-OFF,v),hz=v=>Math.min(J?JZ1-1:N-OFF-1,v);x0=lo(x0);z0=lz(z0);x1=hi(x1);z1=hz(z1);if(x1<x0||z1<z0)return;
  const orbs=[];for(const L of[ORBS,GLIM])for(const i of L){const[x,,z]=cellOf(i);if(x>=x0-14&&x<=x1+14&&z>=z0-14&&z<=z1+14)orbs.push(i)}
  const m=orbs.length?14:8,X=lo(x0-m),Z=lz(z0-m),w=hi(x1+m)-X+1,d=hz(z1+m)-Z+1,A=w*d;
  let hi_=1,bot=-DEEP;for(let y=H-1;y>0&&hi_===1;y--)for(let z=0;z<d&&hi_===1;z++){const i=idx(X,y,Z+z);for(let x=0;x<w;x++)if(W[i+x]){hi_=y;break}}
  find:for(;bot<0;bot++)for(let z=0;z<d;z++){const i=idx(X,bot,Z+z);for(let x=0;x<w;x++)if(!ROCKY[W[i+x]])break find}   // massiver Fels ganz unten muss nicht gerechnet werden
  const top=Math.min(H,hi_+3)-bot;   // Schichten im Ausschnitt, Schicht 0 liegt auf Höhe bot
  const pass=new Uint8Array(A*top),day=new Uint8Array(A*top),q=[];
  for(let y=0;y<top;y++)for(let z=0;z<d;z++){const i=idx(X,y+bot,Z+z),o=(y*d+z)*w;for(let x=0;x<w;x++){const b=W[i+x];pass[o+x]=!b||!opaque(b)||b===B.tree||b===B.leaves?1:0}}
  for(let c=0;c<A;c++)for(let y=top-1;y>=0;y--){const i=y*A+c;if(!pass[i])break;day[i]=14}
  const S_=[1,-1,w,-w,A,-A],nb=(i,k)=>{const x=i%w,z=(i/w|0)%d;if((k===0&&x===w-1)||(k===1&&!x)||(k===2&&z===d-1)||(k===3&&!z))return -1;const j=i+S_[k];return j<0||j>=pass.length?-1:j};
  const run=(L,q,loss)=>{for(let h=0;h<q.length;h++){const i=q[h],v=L[i]-loss;if(v<=0)continue;for(let k=0;k<6;k++){const j=nb(i,k);if(j>=0&&pass[j]&&L[j]<v){L[j]=v;q.push(j)}}}};
  for(let i=0;i<day.length;i++)if(day[i]===14)for(let k=0;k<4;k++){const j=nb(i,k);if(j>=0&&pass[j]&&!day[j]){q.push(i);break}} run(day,q,2);
  const glow=TINT.map((_,c)=>{const l=[];for(const i of orbs)if((KLICHT[W[i]]??ORBC[W[i]])===c){const[x,y,z]=cellOf(i);if(y>=bot)l.push(((y-bot)*d+z-Z)*w+x-X)}if(!l.length)return null;const L=new Uint8Array(A*top);for(const i of l)L[i]=TINT[c][0].startsWith('eis')?12:14;run(L,l,1);GLOW[c]=GLOW[c]||new Uint8Array(VOL*2);return L});
  const hit=new Set;
  for(let y=-bot-DEEP;y<H-bot;y++)for(let z=z0;z<=z1;z++){const g=idx(x0,y+bot,z),o=(y*d+z-Z)*w+x0-X;for(let k=0;k<=x1-x0;k++){let c=false;const v=y<0?0:y<top?day[o+k]:14;if(DAY[g+k]!==v){DAY[g+k]=v;c=true}
    for(let t=0;t<TINT.length;t++)if(GLOW[t]){const u=y>=0&&y<top&&glow[t]?glow[t][o+k]:0;if(GLOW[t][g+k]!==u){GLOW[t][g+k]=u;c=true}}
    if(c&&touch){const x=x0+k;for(const a of[-1,1])for(const e of[-1,1])if(inW(x+a,z+e))hit.add(parcel(x+a,z+e))}}}
  if(touch)hit.forEach(touch);
}
function relight(touch){if(!CHG)return;const c=CHG;CHG=null;lightArea(c[0]-15,c[1]-15,c[2]+15,c[3]+15,touch)}
function lightParcel(p){if(LIT.has(p))return;LIT.add(p);const[a,c]=pxz(p);lightArea(a*P-1,c*P-1,a*P+P,c*P+P)}
const dayOf=v=>.2+.8*(v/14)**1.3, glowOf=v=>.95*(v/14)**1.5;
function lightAt(x,y,z){if(!inW(x,z)||y>=H||y<-DEEP)return[1,0,0,0,0];const i=idx(x,y,z);const o=[CUT&&CUT.in.has(col(x,z))?.8:dayOf(DAY[i]),0,0,0,0];for(let c=0;c<TINT.length;c++){const v=GLOW[c]?.[i];if(v){const g=glowOf(v),t=TINT[c][1];o[1]+=g*t[0];o[2]+=g*t[1];o[3]+=g*t[2];if(t[3])o[4]=g}}if(y<LH-DEEP&&CMAP[col(x,z)])addCave(o,x,y,z);if(krOn&&y<14&&krBox(x,z)){o[1]+=.27;o[2]+=.24;o[3]+=.38}const m=Math.max(o[1],o[2],o[3]);if(m>1.2)for(let k=1;k<4;k++)o[k]*=1.2/m;return o}
const hard=(x,y,z)=>{const b=see(x,y,z);return opaque(b)&&!wild(b)}, soft=(x,z)=>.95+.05*Math.sin(x*.55+Math.sin(z*.4)*1.7)*Math.cos(z*.47+1);
// Block mit weichen Kanten: außen rund, zwischen gebauten Blöcken eine feine Fuge
function softBlock(m,x,y,z,b){
  const t=b===B.grass&&SWEGC.has(col(x,z))?WEGCUBE:b===B.grass&&waldG(x,z)?WCUBE:b===B.grass&&pilzG(x,z)?PCUBE:b===B.grass&&herbG(x,z)?HCUBE:b===B.grass&&dschG(x,z)?DCUBE:b===B.dirt&&BASE[idx(x,y,z)]===b&&pilzG(x,z)&&!(riesOn&&y<13&&rpD(x,z)<5.6)?PDIRT:b===B.stone&&y>7&&GB[col(x,z)]===2?FCUBE:b===B.stone&&GB[col(x,z)]===7&&(y>7||krBox(x,z))?KRST:CUBE[b],nat=NATUR.has(b),r=nat?.24:.17,g=nat?0:.035,pos=[x,y,z];
  for(let d=0;d<3;d++)for(let s=0;s<2;s++){
    const q=[x,y,z];q[d]+=s?1:-1;if(q[1]<-DEEP||(q[1]<0&&!inW(q[0],q[2]))||hard(...q)||(b===B.glass&&see(...q)===b))continue;
    const u=(d+1)%3,v=(d+2)%3,N3={};for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const A=pos.slice(),Q=q.slice();A[u]+=a;A[v]+=c;Q[u]+=a;Q[v]+=c;N3[a+','+c]=[hard(...A)||(b===B.glass&&see(...A)===b),hard(...Q),A]}
    const side=(a,c)=>{const[A,Q,w]=N3[a+','+c];return Q?0:!A?2:NATUR.has(see(...w))!==nat?3:nat?0:1}, sd=[side(-1,0),side(1,0),side(0,-1),side(0,1)];
    const clear=(a,c)=>!N3[a+','+c][1], us=[0],vs=[0];if(sd[0]||!nat)us.push(r);if(sd[1]||!nat)us.push(1-r);us.push(1);if(sd[2]||!nat)vs.push(r);if(sd[3]||!nat)vs.push(1-r);vs.push(1);
    // Nachbarn müssen sich an der gemeinsamen Ecke genau treffen, sonst klafft dort ein Spalt
    const same=(a,c)=>!N3[a+','+c][0]||NATUR.has(see(...N3[a+','+c][2]))===nat, flat=(a,c,e,f)=>N3[a+','+c][0]===N3[e+','+f][0];
    const ao=(a,c)=>{const A=N3[a+',0'][1],C=N3['0,'+c][1],D=N3[a+','+c][1];return AO[A&&C?0:3-A-C-D]},o=[ao(-1,-1),ao(1,-1),ao(-1,1),ao(1,1)];
    const mix=(a,c)=>{const o=[0,0,0,0,0];let n=0;for(const[i,j]of[[0,0],[a,0],[0,c],[a,c]]){const Q=q.slice();Q[u]+=i;Q[v]+=j;if((i||j)&&opaque(at(...Q))&&!wild(at(...Q)))continue;const e=lightAt(...Q);for(let k=0;k<5;k++)o[k]+=e[k];n++}return o.map(q=>q/n)},lg=[mix(-1,-1),mix(1,-1),mix(-1,1),mix(1,1)],bi=(k,a,c)=>lg[0][k]*(1-a)*(1-c)+lg[1][k]*a*(1-c)+lg[2][k]*(1-a)*c+lg[3][k]*a*c;
    m.patch(d,s,pos,[x+1,y+1,z+1],T[d===1?t[s?0:t.length>1?1:0]:t[2]||t[0]],us,vs,(a,c)=>{
      const eu=a===0?-1:a===1?1:0,ev=c===0?-1:c===1?1:0,Fu=eu?sd[eu<0?0:1]:0,Fv=ev?sd[ev<0?2:3]:0;
      const okU=!ev||(clear(0,ev)&&clear(eu,ev)&&!N3[eu+','+ev][0]&&same(0,ev)),okV=!eu||(clear(eu,0)&&clear(eu,ev)&&!N3[eu+','+ev][0]&&same(eu,0));
      const cu=Fu===2&&okU,cv=Fv===2&&okV,even=!eu||!ev||(same(eu,0)&&same(0,ev)&&same(eu,ev)),G=!even?0:(Fu===1&&(!ev||clear(0,ev)&&clear(eu,ev)&&flat(0,ev,eu,ev)))||(Fv===1&&(!eu||clear(eu,0)&&clear(eu,ev)&&flat(eu,0,eu,ev)))?g:0,n=cu+cv,k=n===2?.42*r:n?.293*r+G:G;
      let l=o[0]*(1-a)*(1-c)+o[1]*a*(1-c)+o[2]*(1-a)*c+o[3]*a*c;if(nat){const w=[x,y,z];w[u]+=a;w[v]+=c;l*=soft(w[0],w[2])}
      return[k,cu?k:0,cv?k:0,1,cu?1:Fu===1&&G?.35:0,cv?1:Fv===1&&G?.35:0,l,bi(0,a,c),[bi(1,a,c),bi(2,a,c),bi(3,a,c),bi(4,a,c)]]});
  }
}
let treeList=()=>[];const SPLIT=2;   // Flächen unterhalb dieser Höhe werden nur gezeichnet, wenn man unten ist
// Leuchtkugeln in der Nähe färben auch die Bäume, Punkt für Punkt
function treeGlow(m,t,n){
  const Y=t.y+t.h;if(![[0,-2,0],[3,0,0],[-3,0,0],[0,0,3],[0,0,-3],[0,3,0],[2,1,2],[-2,1,-2]].some(([a,b,c])=>{const e=lightAt(t.x+a,Y+b,t.z+c);return e[1]+e[2]+e[3]+e[4]>.02}))return;
  const C={};for(let i=n;i<m.p.length/3;i++){const q=[0,1,2].map(k=>Math.floor(m.p[i*3+k]+m.n[i*3+k]*.35)),e=C[q]||(C[q]=lightAt(...q));for(let k=1;k<4;k++)m.lit[i*4+k]=e[k]*.45;m.rn[i]=e[4]*.45}}
// Führt vom Tageslicht ein offener Schacht nach unten?
function shaftIn(p){const[A,E]=pxz(p),X=A*P,Z=E*P;for(let z=Z;z<Z+P;z++)for(let x=X;x<X+P;x++){const i=idx(x,SPLIT,z);if(!W[i]&&DAY[i]===14)return true}return false}
function meshParcel(p,magic=true){
  const mu=new Mesh_,md=new Mesh_,w=new Mesh_,l=new Plain,fu=new Plain,fd=new Plain,mg=new Plain,[X,Z]=pxz(p).map(v=>v*P);
  for(const t of treeList())if(parcel(t.x,t.z)===p&&!(CUT&&CUT.out.has(col(t.x,t.z)))){const n=l.p.length/3;treeModel(l,t);treeGlow(l,t,n)}
  const rim=X===-OFF||Z===-OFF||X+P===N-OFF||Z+P===N-OFF;
  for(let y=-DEEP;y<H;y++)for(let z=Z;z<Z+P;z++)for(let x=X;x<X+P;x++){
    // Ringsum eingeschlossener Boden ist nie zu sehen
    if(y<27){const i=idx(x,y,z);if(ROCKY[W[i]]&&ROCKY[W[i+N*N]]&&(y===-DEEP||ROCKY[W[i-N*N]])&&(!rim||y<0||x>-OFF&&z>-OFF&&x<N-OFF-1&&z<N-OFF-1)&&(x===N-OFF-1||ROCKY[W[i+1]])&&(x===-OFF||ROCKY[W[i-1]])&&(z===N-OFF-1||ROCKY[W[i+N]])&&(z===-OFF||ROCKY[W[i-N]]))continue}
    const b=see(x,y,z),m=y<SPLIT?md:mu,f=y<SPLIT?fd:fu; if(!b||b===B.doorTop||b===B.part||wild(b))continue;
    if(MODEL.has(b)||b===B.water){const[e,...h]=lightAt(x,y,z);for(const o of[m,w,f]){o.sky=e;o.glow=h}}
    if(isOrb(b)){orbModel(f,b,x,y,z);continue}
    if(b>=B.gstem&&b<=B.hJelly&&(!MAGF.has(b)||y<SPLIT)){if(y<SPLIT&&!magic||b===B.gstem)continue;const o=y<SPLIT?mg:f;(HANG.has(b)?magicHang:MAGF.has(b)?magicPlant:magicTree)(o,b,x,y,z);continue}
    if(FLORA.has(b)){flora(f,b,x,y,z);continue}
    if(THING.has(b)){thing(f,b,x,y,z);continue}
    if(SIZE[b]&&idx(x,y,z)in S.big){stallModel(f,b,x,y,z,S.big[idx(x,y,z)]);continue}
    if(b===B.mill&&millH(x,y,z)>2){millModel(f,x,y,z,millH(x,y,z)/5);continue}
    if(ROUND[b]){roundModel(f,b,x,y,z,b===B.mill?0:turnOf(b,x,y,z));continue}
    if(BOX[b]){const k=FURN.has(b)?turnOf(b,x,y,z):0;BOX[b].forEach(q=>m.box(x,y,z,k?turned(q,k):q));continue}
    if(b===B.door){const a=doorAxis(x,y,z)===0,op=OPEN===idx(x,y,z);for(const o of cutAt(x,y+1,z)?[0]:[0,1])m.box(x,y+o,z,op?(a?[0,0,0,3,16,16,'door']:[0,0,0,16,16,3,'door']):a?[0,0,6,16,16,10,'door']:[6,0,0,10,16,16,'door']);continue}
    if(b===B.fence&&BASE[idx(x,y,z)]===b&&!owned(x,z)){altZaun(f,x,y,z);continue}
    if(b===B.fence){f.add('taper','#b57a44',x+.5,y+.5,z+.5,.12,1,.12);f.add('ball','#e0ad76',x+.5,y+1.02,z+.5,.13,.1,.13);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,c])=>{const o=at(x+a,y,z+c);if(o!==B.fence&&o!==B.gate&&!opaque(o)&&o!==B.door)return;
      for(const h of[.38,.74])f.add('cyl','#dba56c',x+.5+a*.25,y+h,z+.5+c*.25,.055,.52,.055,c?Math.PI/2:0,a?Math.PI/2:0)});continue}
    if(b===B.gate){gateModel(f,x,y,z);continue}
    if(b===B.water&&y<0&&CMAP[col(x,z)])continue;   // Höhlenseen zeichnet magic.js
    if(b===B.water){const o=at(x,y+1,z);if(y!==WATER&&o!==B.water&&!opaque(o))w.patch(1,1,[x,y,z],[x+1,y+.86,z+1],T.water,[0,1],[0,1],()=>[0,0,0,1,0,0,1]);continue}   // Seen und Meer zeichnet water.js
    if((b===B.snow||b===B.sand)&&GH[col(x,z)]===y&&snOk(x,z)===y&&!CUT){snowTop(m,x,y,z);continue}
    softBlock(m,x,y,z,b);
  }
  const g=[mu.geo(),w.geo(),l.geo(),fu.geo(),md.geo(),fd.geo(),magic?mg.geo():null];
  return g;
}
// Strahl durch das Raster; crop(i) sagt, ob über dem Acker etwas wächst
function raycast(o,d,crop=()=>false,skip){
  const p=[Math.floor(o.x),Math.floor(o.y),Math.floor(o.z)],D=[d.x,d.y,d.z],O=[o.x,o.y,o.z],st=D.map(Math.sign),
    dt=D.map(v=>Math.abs(1/(v||1e-9))),tm=D.map((v,i)=>((v>0?p[i]+1-O[i]:O[i]-p[i]))*dt[i]);let ax=1,t=0;
  for(let n=0;n<260;n++){
    const[x,y,z]=p,b=see(x,y,z),inside=inW(x,z)&&y>=-DEEP&&y<H;
    if(inside&&n){   // n=0: die Zelle, in der die Kamera steckt, zählt nicht
      if(b===B.part){const i=PARTS.get(idx(x,y,z));if(i!=null){const c=cellOf(i);return{x:c[0],y:c[1],z:c[2],b:W[i],f:[0,1,0],t,over:1}}}
      if(isOrb(b)&&orbAt(idx(x,y,z)).t);   // Kugeln an Bäumen prüft pick
      else if(isOrb(b)){   // nur die Kugel selbst treffen, nicht die ganze Zelle
        const c=ORB[b],v=[x+.5+c[0]*.28-O[0],y+.5+c[1]*.28-O[1],z+.5+c[2]*.28-O[2]],k=v[0]*D[0]+v[1]*D[1]+v[2]*D[2];if(Math.hypot(v[0]-D[0]*k,v[1]-D[1]*k,v[2]-D[2]*k)<.3)return{x,y,z,b,f:c.map(q=>-q),t:k}}
      else if((!b||HANG.has(b))&&y<H-4&&(tool==='hand'||tool==='mine')&&HANG.size){let k=0;while(k<4&&!at(x,y+k,z))k++;const e=at(x,y+k,z);   // Hängepflanze: rund um ihre Achse treffen
        if(HANG.has(e)){const q=D[0]*D[0]+D[2]*D[2],a=x+.5-O[0],c=z+.5-O[2],u=q>1e-6?(a*D[0]+c*D[2])/q:(y+k+.5-O[1])/D[1],Y=O[1]+D[1]*u;if(u>0&&Math.hypot(O[0]+D[0]*u-x-.5,O[2]+D[2]*u-z-.5)<.28&&Y<y+k+1&&Y>y+k+1-hangLen(x,y+k,z)-.1)return{x,y:y+k,z,b:e,f:[0,-1,0],t:u}}}
      else if(BLOOM(b)&&(tool==='hand'||tool==='mine')){const v=[x+.3+hash(x,z,3)*.4-O[0],y+(b===B.sun?1.1:b===B.hemp?.55:.38)-O[1],z+.3+hash(z,x,4)*.4-O[2]];if(b===B.serose)v[1]=y-O[1];else if(b===B.iris);else if(b>=B.blueb){v[0]=x+.5-O[0];v[1]=y+(b>=B.cep?.2:.35)-O[1];v[2]=z+.5-O[2]}const k=v[0]*D[0]+v[1]*D[1]+v[2]*D[2];if(Math.hypot(v[0]-D[0]*k,v[1]-D[1]*k,v[2]-D[2]*k)<(b===B.hemp||b===B.sun||b>=B.blueb&&b<=B.bushR||b===B.serose?.5:MAGF.has(b)?.4:.32))return{x,y:y-1,z,b:at(x,y-1,z),f:[0,1,0],t:k}}
      else if(b&&!free(b)&&!(skip&&wild(b))){const f=[0,0,0];f[ax]=-st[ax];return{x,y,z,b,f,t}}
      const u=see(x,y-1,z),up=upper(x,y,z); if(up&&see(x,y-up,z))return{x,y:y-up,z,b:at(x,y-up,z),f:[0,1,0],t,over:1};
      if((u===B.farm&&crop(idx(x,y-1,z))))return{x,y:y-1,z,b:u,f:[0,1,0],t,over:1};
    }
    if(y<-DEEP-1)return null; ax=tm[0]<tm[1]?(tm[0]<tm[2]?0:2):(tm[1]<tm[2]?1:2); t=tm[ax]; p[ax]+=st[ax]; tm[ax]+=dt[ax];
  } return null;
}
// Füllt den Raum ab Zelle i. Ist er geschlossen und hat eine Tür, kommen Größe und Inhalt zurück, sonst null.
const DIR6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], NAME={};for(const k in ITEMS)if(ITEMS[k].b)NAME[ITEMS[k].b]=k;
const roomy=b=>free(b)||isOrb(b)||b===B.fence||b===B.gate||FURN.has(b);
function flood(i){
  if(!roomy(W[i]))return null;
  const cells=new Set([i]),q=[i],doors=new Set,seen=new Set,cnt={};let key=i,lo=H,hi=0;
  const add=b=>{const k=NAME[b];if(k)cnt[k]=(cnt[k]||0)+1};
  while(q.length){const c=q.pop(),[x,y,z]=cellOf(c),b=W[c];key=Math.min(key,c);lo=Math.min(lo,y);hi=Math.max(hi,y);if(FURN.has(b))add(b);else if(isOrb(b))add(B.lamp);
    for(const[a,e,d]of DIR6){const X=x+a,Y=y+e,Z=z+d;if(!inW(X,Z)||Y>=H||Y<-DEEP||cells.size>500)return null;
      const j=idx(X,Y,Z),v=W[j];if(roomy(v)){if(!cells.has(j)){cells.add(j);q.push(j)}}
      else if(v===B.door||v===B.doorTop)doors.add(v===B.door?j:idx(X,Y-1,Z));
      else if((v===B.glass||v===B.bench||v===B.oven||v===B.dairy)&&!seen.has(j)){seen.add(j);add(v)}}}
  return doors.size&&cells.size>=8?{key,size:cells.size,cells,doors,cnt,lo,hi}:null;
}
