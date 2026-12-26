// Tiere: wilde Herden, Fangen mit dem Seil, Gehege, Füttern, Produkte und Nachwuchs
// S.herd = eigene Tiere: k Art, c Farbe, x/y/z Ort, e Zeitpunkt des Produkts (0 = hungrig), n Herzen, g erwachsen ab, l am Seil
//          l: 1 = am Seil bei der Figur, 2 = angebunden an b [x,y,z]; p Landstück, aus dem es stammt
//          wool: Fütterungen seit der letzten Schur oder dem letzten Fleisch (Schaf und Schwein)
//          a: Alter in gespielten Sekunden, o: Hinweis auf das Alter gezeigt
// S.loose = freigelassene Tiere, die in der Wildnis weiterleben: k, c, x/y/z, g, p
// S.gone = {Landstück: [Zeitpunkte, zu denen gefangene Wildtiere nachkommen]}

/* ---------- Aussehen: je Tier wenige zusammengefasste Netze ---------- */
const COAT={hen:[{},{'#fffaf0':'#d9955a','#f3e6d0':'#b9733f'},{'#fffaf0':'#6b5a55','#f3e6d0':'#4f423f'}],
  cow:[{},{'#a5704a':'#4d4446','#6b4a38':'#3a3234'},{'#fff8ec':'#c98a58','#a5704a':'#a5653a'}],
  sheep:[{},{'#f2d6bd':'#4d4345','#3a2c26':'#1d1718'},{'#fffaf0':'#b58a64','#f3ead9':'#a67c58','#f2d6bd':'#7a5642','#f8e6d6':'#d9b596'}],
  pig:[{},{'#f7b5b1':'#5b4a4d'},{'#f7b5b0':'#9a6a52','#f7b5b1':'#7d5340','#f9c0ba':'#a87860','#ee9a98':'#7d5340','#ee8f8e':'#c98f7a','#8a5a55':'#4a332a'}]}, skin={};
function body(k,c){
  if(skin[k+c])return skin[k+c];const g=beast[k](),map=COAT[k][c],kind=o=>Object.keys(GEO).find(n=>GEO[n]===o.geometry);
  const merge=l=>{const m=new Plain;for(const o of l)if(o.isMesh){const h='#'+o.material.color.getHexString(),p=o.position,s=o.scale;m.add(kind(o),map[h]||h,p.x,p.y,p.z,s.x,s.y,s.z,o.rotation.x,o.rotation.z)}return m.geo()};
  return skin[k+c]={b:merge(g.children),F:g.F&&merge(g.F.children),L:g.L.map(l=>[merge(l.children),l.position.clone()])}}
function newAnimal(k,c,x,y,z,o){
  const s=body(k,c),mk=g=>{const m=new THREE.Mesh(g,matP);m.castShadow=true;return m},m=grp(mk(s.b));m.L=s.L.map(([g,p])=>{const l=mk(g);l.position.copy(p);m.add(l);return l});
  if(s.F){m.F=mk(s.F);m.add(m.F)}
  const a={k,c,m,x,y,z,tx:x,tz:z,w:Math.random()*3,i:Math.random()*9,s:null,...o};m.h=KIND[k].h;m.position.set(x,y,z);m.rotation.y=Math.random()*6;scene.add(m);animals.push(a);return a}
function dropAnimal(a){scene.remove(a.m);if(a.tie)scene.remove(a.tie);if(a.s)scene.remove(a.s);a.dead=1;animals=animals.filter(b=>b!==a)}

// Weiches Wölkchen, wenn ein Tier verpufft
const puffs=[];
function puff(x,y,z){const m=new THREE.MeshLambertMaterial({color:'#ffffff',transparent:true,opacity:.95,depthWrite:false}),g=grp();for(let i=0;i<11;i++){const o=new THREE.Mesh(GEO.ball,m),w=i*2.4,r=i?.45:0;o.position.set(Math.cos(w)*r,.15+(i%4)*.22,Math.sin(w)*r);o.scale.setScalar(.24+(i%3)*.07);g.add(o)}g.position.set(x,y+.2,z);g.m=m;g.t=0;scene.add(g);puffs.push(g)}
function puffTick(dt){for(let i=puffs.length;i--;){const g=puffs[i];g.t+=dt/1.1;if(g.t>=1){scene.remove(g);g.m.dispose();puffs.splice(i,1);continue}const q=1-(1-g.t)**3;g.scale.setScalar(.55+q*1.1);g.position.y+=dt*.35;g.m.opacity=.95*(1-g.t*g.t)}}
function vanish(a){puff(a.x,a.y,a.z);snd('pop');S.herd=S.herd.filter(r=>r!==a.r);dropAnimal(a);if(redraw?.id==='tier')redraw()}
// Tiere werden nur älter, während du spielst. Was fertig ist, bleibt dir
function ageTick(a,dt){const r=a.r,K=KIND[a.k];if(!K.life||r.l||r.g>now()||a.dead)return;if(r.a==null)r.a=Math.random()*K.life*.3;
  if((r.a+=dt)<K.life){if(!r.o&&K.life-r.a<240&&!$('#tip').classList.contains('on')&&$('#shade').hidden){r.o=1;tip(`${K.your} ist schon alt. Zieh Nachwuchs auf, bevor es Zeit zum Abschied ist.`)}return}
  const n=K.fluff?Math.floor(r.wool||0):mood(r)==='ready'?1:0;if(n)give(K.out,n,[a.x,a.y+K.h+.3,a.z]);vanish(a);tip(`${K.your} war alt und ist verpufft. Danke für alles!`);save()}

/* ---------- Gehege: rundum zu und ganz auf eigenem Land ---------- */
function floodPen(x,y,z){
  x=Math.floor(x);z=Math.floor(z);if(!owned(x,z))return null;const y0=standY(x,z,Math.round(y));if(y0==null)return null;
  const cells=new Map([[col(x,z),y0]]),q=[[x,y0,z]],st=new Set;
  while(q.length){const[a,h,c]=q.pop();for(const[d,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=a+d,Z=c+e,b=inW(X,Z)?at(X,h,Z):B.stone;if(b===B.part&&PARTS.has(idx(X,h,Z))){const i=PARTS.get(idx(X,h,Z));if(STALL(W[i]))st.add(i)}else if(STALL(b))st.add(idx(X,h,Z));
    if(!inW(X,Z)||cells.has(col(X,Z)))continue;const f=standY(X,Z,h);if(f==null||Math.abs(f-h)>1)continue;if(!owned(X,Z))return null;cells.set(col(X,Z),f);q.push([X,f,Z])}}
  if(cells.size<3)return null;const n=b=>[...st].filter(i=>W[i]===b).length;
  return{cells,coop:n(B.coop),barn:n(B.barn),fold:n(B.fold),sty:n(B.sty),room:cells.size+[...st].reduce((n,i)=>n+(i in S.big?SIZE[W[i]][0]*SIZE[W[i]][1]:0),0)+10*Math.min(3,st.size)}}
// Reihenfolge: erst der Stall, dann der Zaun (so groß wie man mag), dann die Tiere. Alle geschlossenen Gehege mit passendem Stall:
function stalls(k){const b=B[KIND[k].stall],l=[];for(const p of S.land){const[a,c]=pxz(p);for(let y=1;y<H;y++)for(let z=c*P;z<c*P+P;z++)for(let x=a*P;x<a*P+P;x++)if(at(x,y,z)===b)l.push([x,y,z])}return l}
function pensFor(k,from=stalls(k)){const s=KIND[k].stall,l=[];
  for(const[x,y,z]of from){const i=idx(x,y,z),f=i in S.big?floorOf(x,z,B[s],S.big[i]):[[x,z]];
    for(const[a,c]of f)for(const[d,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=a+d,Z=c+e;if(f.some(q=>q[0]===X&&q[1]===Z)||l.some(p=>p.cells.has(col(X,Z))))continue;const p=floodPen(X+.5,y,Z+.5);if(p?.[s])l.push(p)}}
  return l}
const usedIn=p=>animals.filter(a=>a.r&&!a.r.l&&inPen(p,a.x,a.y,a.z)).reduce((s,a)=>s+KIND[a.k].room,0);
// Was fehlt noch, bevor man diese Tierart fangen kann?
function missing(k){
  const K=KIND[k],n=ITEMS[K.stall].n,st=stalls(k),lv=CRAFT.find(r=>r.o===K.stall).l;
  if(!st.length)return`Bau zuerst einen ${n} auf deinem Land.${S.lvl<lv?` Den gibt es ab Level ${lv}.`:' Den machst du an der Werkbank.'}`;
  const l=pensFor(k,st);if(!l.length)return`Zäun zuerst deinen ${n} rundherum ein, mit Zaun und einem Gatter.`;
  const on=led().reduce((s,a)=>s+KIND[a.k].room,0);return l.some(p=>usedIn(p)+on+K.room<=p.room)?'':`Im Gehege ist kein Platz mehr. Mach es größer, dann kannst du weitere Tiere holen.`}
let fencV=-1;
function fenced(){if(fencV===penV)return;fencV=penV;for(const k in KIND)if(!S.stats['pen:'+k]&&S.stats['place:'+KIND[k].stall]&&pensFor(k).length){stat('pen:'+k);snd('coin');tip(`Dein Gehege ist fertig. Jetzt kannst du ${KIND[k].many} in der Wildnis fangen.`)}}
const unCol=c=>[c%N-OFF,(c/N|0)-OFF], inPen=(p,x,y,z)=>{const h=p.cells.get(col(Math.floor(x),Math.floor(z)));return h!=null&&Math.abs(h-y)<1.6};
const penMates=p=>animals.filter(a=>a.r&&!a.r.l&&a.pen===p), penUsed=p=>penMates(p).reduce((n,a)=>n+KIND[a.k].room,0);
let pensV=-1;
function findPens(){if(pensV===penV)return;pensV=penV;const l=[];for(const a of animals){if(!a.r||a.r.l)continue;let p=l.find(p=>inPen(p,a.x,a.y,a.z));if(!p){p=floodPen(a.x,a.y,a.z);if(p)l.push(p)}a.pen=p||null}}
function nearCell(p,x,z){let b=null,bd=1e9;for(const[c,h]of p.cells){const[X,Z]=unCol(c),d=Math.hypot(X+.5-x,Z+.5-z);if(d<bd){bd=d;b=[X+.5,h,Z+.5]}}return[b,bd]}

/* ---------- Wilde Herden: feste Reviere je Landstück ---------- */
const HOMES=[['hen','cow','sheep'],['hen','pig','hen'],['sheep'],null,['cow','sheep'],['cow'],['hen','pig','hen'],['sheep'],['hen','pig','cow']], herds={};let near0=null;
// Reviere liegen nie direkt nebeneinander
const lone=(a,c,r)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if((i||j)&&(hash((a+i)*7,(c+j)*11,21)<r||near0[parcel((a+i)*P,(c+j)*P)]))return false;return true};
function herdAt(p){
  if(p in herds)return herds[p];const[a,c]=pxz(p),X=a*P,Z=c*P,r=hash(a*7,c*11,21);
  if(!near0){const l=PARCELS.filter(q=>q<9&&q!==4&&sellable(q)).sort((u,v)=>hash(u,5,22)-hash(v,5,22));const u=pxz(l[0]),w=l.find(q=>{const v=pxz(q);return Math.max(Math.abs(u[0]-v[0]),Math.abs(u[1]-v[1]))>1})??l[1];near0={[l[0]]:'hen',[w]:'cow'};
    const far=q=>Object.keys(near0).every(n=>{const[a,c]=pxz(+n),[b,d]=pxz(q);return Math.max(Math.abs(a-b),Math.abs(c-d))>1});for(const n of['sheep','pig']){const s=PARCELS.filter(q=>{const[a,c]=pxz(q);return Math.max(Math.abs(a-1),Math.abs(c-1))===2&&sellable(q)&&far(q)&&HOMES[bio(a*P+8,c*P+8)]}).sort((u,v)=>hash(u,6,22)-hash(v,6,22));if(s.length)near0[s[0]]=n}}   // in der Nähe des Hofs gibt es immer alle Arten
  let k=near0[p];if(!k&&p>8&&r<.4&&sellable(p)&&lone(a,c,r)){const h=HOMES[bio(X+8,Z+8)];if(h)k=h[hash(a,c,23)*h.length|0]}
  return herds[p]=k?{k,n:near0[p]?2:1+(hash(a,c,24)*2|0),c:hash(a,c,25)*3|0}:null}
function wildSpot(p,i){const[a,c]=pxz(p);for(let t=0;t<30;t++){const x=a*P+1+(hash(a*3+i,c*5+t,31)*14|0),z=c*P+1+(hash(c*3+i,a*5+t,32)*14|0),g=ground(x,z);if(g.h<WATER+1)continue;const y=standY(x,z,g.h+1);if(y!=null&&Math.abs(y-g.h-1)<2&&!nearBuilt(x,y,z,1,3)&&!animals.some(o=>o.p===p&&Math.hypot(o.hx-x,o.hz-z)<(t<20?7:4)))return[x+.5,y,z+.5]}return null}
const wildOn=new Map;
function spawnWild(){
  for(const[p]of wildOn)if(away(p,C.x,C.z)>46||S.land.includes(p)){animals.filter(a=>a.p===p&&!a.r&&a!==hunt&&a!==thrown?.a).forEach(dropAnimal);wildOn.delete(p)}
  for(const p of PARCELS){if(wildOn.has(p)||S.land.includes(p)||away(p,C.x,C.z)>34)continue;const h=herdAt(p);if(!h)continue;
    const g=(S.gone[p]||[]).filter(t=>t>now());if(g.length)S.gone[p]=g;else delete S.gone[p];
    wildOn.set(p,1);for(let i=g.length+S.loose.filter(f=>f.p===p).length;i<h.n;i++){const s=wildSpot(p,i);if(s)newAnimal(h.k,(h.c+(i===1&&hash(p,i)<.4))%3,...s,{p,hx:s[0],hz:s[2]})}}}

/* ---------- Seil ---------- */
const led=()=>animals.filter(a=>a.r?.l===1), trail=[];let hunt=null,huntT=0,thrown=null,bring=null;
let tieGo=null;function stopHunt(){hunt=null;bring=null;tieGo=null}
const newRope=()=>{const m=new THREE.MeshLambertMaterial({color:'#d9ab63'}),g=grp(...Array.from({length:9},()=>new THREE.Mesh(GEO.cyl,m)));const o=new THREE.Mesh(new THREE.TorusGeometry(.26,.04,6,18),m);o.rotation.x=Math.PI/2;g.add(o);g.o=o;g.visible=false;scene.add(g);return g},ropes=[0,1,2].map(newRope),_a=new THREE.Vector3,_b=new THREE.Vector3,UP=new THREE.Vector3(0,1,0);
const handAt=()=>fp?[F.x+Math.cos(F.yaw)*.32-Math.sin(F.yaw)*.45,F.eye-.5,F.z-Math.sin(F.yaw)*.32-Math.cos(F.yaw)*.45]:[pos.x,pos.y+.75,pos.z];
function rope(g,A,E,sag,loop){g.visible=true;const pt=(v,t)=>v.set(A[0]+(E[0]-A[0])*t,A[1]+(E[1]-A[1])*t-Math.sin(t*Math.PI)*sag,A[2]+(E[2]-A[2])*t);
  for(let i=0;i<9;i++){const o=g.children[i];pt(_a,i/9);pt(_b,(i+1)/9);o.position.copy(_a).add(_b).multiplyScalar(.5);_b.sub(_a);const l=_b.length()||.01;o.scale.set(.036,l*1.05,.036);o.quaternion.setFromUnitVectors(UP,_b.multiplyScalar(1/l))}
  g.o.position.set(...E);g.o.scale.setScalar(loop)}
const neck=a=>{const s=a.m.scale.y,[f,h]=KIND[a.k].neck,r=a.m.rotation.y;return[a.x+Math.sin(r)*f*s,a.m.position.y+h*s,a.z+Math.cos(r)*f*s]};
function catchWild(a){
  const w=missing(a.k);if(w){snd('no');return tip(w)}
  if(!S.tools.rope){snd('no');return tip(`Dafür brauchst du ein Seil. Mach es an der Werkbank aus Hanffasern. Vogelhanf wächst im Wald.`)}
  if(led().length>=LEASH){snd('no');return tip('Zwei Tiere sind schon am Seil. Bring sie zuerst in dein Gehege.')}
  if(S.herd.length>=HERD)return tip('Mehr Tiere kannst du nicht versorgen.');
  if(thrown)return;const d=Math.hypot(a.x-pos.x,a.z-pos.z);
  if(d<=(fp?5:3.6)&&Math.abs(a.y-pos.y)<5){thrown={a,t:0};hunt=null;snd('pop');if(fp)F.swing=.01;else{pos.path=null;pos.tx=pos.x;pos.tz=pos.z;pos.lx=a.x;pos.lz=a.z}return}
  if(fp)return tip('Geh näher heran und wirf dann das Seil.');
  job=null;jobs.length=0;hunt=a;huntT=0}
function caught(a){thrown=null;
  const p=a.f?a.f.p:a.p;if(p!=null)(S.gone[p]=S.gone[p]||[]).push(now()+600000);delete a.p;
  a.r={k:a.k,c:a.c,x:a.x,y:a.y,z:a.z,e:0,n:0,g:a.f?.g||0,l:1,p};if(KIND[a.k].fluff)a.r.wool=a.f?a.f.wool||0:1;if(a.f){S.loose=S.loose.filter(f=>f!==a.f);a.f=null}a.run=0;S.herd.push(a.r);stat('catch:'+a.k);addXP(5);snd(KIND[a.k].snd);floaty('rope','Gefangen!',[a.x,a.y+1.6,a.z]);
  tip('Bring es nach Hause und tippe in dein Gehege.');save();
  if(!S.stats['seen:binden']){S.stats['seen:binden']=1;setTimeout(()=>led().length&&tip('Hände frei? Tippe auf einen Baum oder Zaun, um das Tier anzubinden.'),3200)}}
// Mit Tieren am Seil auf ein Gehege tippen
function leadTo(h){
  if(!led().length)return false;let p=null;const fence=h.b===B.fence||h.b===B.gate;
  for(const[a,c]of fence?[[0,1],[0,-1],[1,0],[-1,0]]:[[0,0]]){const q=floodPen(h.x+a,fence?h.y:h.y+1,h.z+c);if(q&&(!p||q.cells.size<p.cells.size))p=q}
  if(fence){if(!p){tieAt([h.x,h.y,h.z]);return true}const q=p;sheet('Gehege oder anbinden?',btn('in','','Ins Gehege',0,'big')+btn('tie','','Hier anbinden',0,'alt big'),d=>{closeSheet();if(d==='in')toPen(q);else tieAt([h.x,h.y,h.z])},null);return true}
  if(!p){if(owned(h.x,h.z)){let n=0;for(let a=-3;a<4;a++)for(let c=-3;c<4;c++)for(let y=0;y<3;y++){const b=at(h.x+a,h.y+y,h.z+c);if(b===B.fence||b===B.gate)n++}if(n>3)tip('Das Gehege ist noch nicht zu. Schließ die Lücke mit Zaun oder Gatter.')}return false}
  return toPen(p)}
const noStall=k=>`Hier fehlt ein ${ITEMS[KIND[k].stall].n}. Bau ihn zuerst ins Gehege.`;
function toPen(p){
  if(!led().some(a=>p[KIND[a.k].stall])){snd('no');tip(noStall(led()[0].k));return true}
  const[b,d]=nearCell(p,pos.x,pos.z);if(d<=(fp?4.5:2.6)){deliver(p);return true}
  if(fp){tip('Geh näher an dein Gehege heran.');return true}
  job=null;jobs.length=0;const tr=travel(Math.floor(b[0]),Math.floor(b[2]),2.3);if(!tr)return true;if(tr===2){pos.path=null;pos.tx=b[0];pos.tz=b[2]}bring=p;return true}
function deliver(p){bring=null;pos.path=null;pos.tx=pos.x;pos.tz=pos.z;let used=usedIn(p),n=0,last;
  for(const a of led()){if(!p[KIND[a.k].stall]){tip(noStall(a.k));continue}if(used+KIND[a.k].room>p.room){snd('no');tip(`Hier ist kein Platz mehr. ${KIND[a.k].need} Mach das Gehege größer.`);break}
    used+=KIND[a.k].room;const cs=[...p.cells],[c,h]=cs[Math.random()*cs.length|0],[b]=nearCell(p,a.x,a.z),[X,Z]=unCol(c);a.x=b[0];a.y=b[1];a.z=b[2];a.tx=X+.5;a.tz=Z+.5;a.w=0;a.r.l=0;a.pen=p;a.r.x=a.x;a.r.y=a.y;a.r.z=a.z;a.hx=a.x;a.hz=a.z;
    if(!a.r.t){a.r.t=1;stat('tame:'+a.k);addXP(8)}snd(KIND[a.k].snd);n++;last=a}
  pensV=-1;if(n){floaty('heart','',[last.x,last.y+1.7,last.z]);tip(n>1?'Willkommen zu Hause! Antippen zum Füttern, gedrückt halten für Infos.':`${KIND[last.k].your} wohnt jetzt hier. Antippen zum Füttern, gedrückt halten für Infos.`)}save()}

/* ---------- Anbinden und Freilassen ---------- */
const isPost=([x,y,z])=>{const b=at(x,y,z);return b===B.fence||b===B.gate||wild(b)}, tiedAt=(x,y,z)=>S.herd.some(r=>r.l===2&&r.b[0]===x&&r.b[2]===z&&Math.abs(r.b[1]-y)<8);
function tapTree(h){const t=treeAt(h.x,h.y,h.z);if(!t)return false;
  sheet('Baum',btn('tie','','Tier anbinden',0,'big')+btn('cut','','Baum fällen',0,'alt big'),d=>{closeSheet();if(d==='tie')tieAt([t.x,t.y,t.z]);else queue(h)},null);return true}
function tieAt(b){
  if(Math.hypot(b[0]+.5-pos.x,b[2]+.5-pos.z)<=(fp?4.5:3))return tie(b);
  if(fp)return tip('Geh näher heran, dann kannst du das Tier anbinden.');
  job=null;jobs.length=0;const tr=travel(b[0],b[2],2.4);if(!tr)return;if(tr===2){pos.path=null;pos.tx=b[0]+.5;pos.tz=b[2]+1.5}tieGo=b}
function tie(b){tieGo=null;const l=led();if(!l.length||!isPost(b))return;if(!fp){pos.path=null;pos.tx=pos.x;pos.tz=pos.z}
  for(const a of l){a.r.l=2;a.r.b=b;a.pen=null;a.w=0;const X=a.x-b[0]-.5,Z=a.z-b[2]-.5,D=Math.hypot(X,Z)||1,q=Math.min(D,1.7);a.tx=b[0]+.5+X/D*q;a.tz=b[2]+.5+Z/D*q}snd('place');floaty('rope','',[b[0]+.5,b[1]+1.4,b[2]+.5]);
  tip(l.length>1?'Beide sind angebunden und warten hier auf dich.':`${KIND[l[0].k].your} ist angebunden und wartet hier auf dich.`);save()}
function untie(a){if(led().length>=LEASH)return tip('Du führst schon zwei Tiere am Seil.');a.r.l=1;delete a.r.b;snd('pop');tip(`${KIND[a.k].your} folgt dir wieder.`);save()}
function nearPost(a){let b=null,bd=4.5;const f=(x,y,z)=>{const d=Math.min(Math.hypot(x+.5-pos.x,z+.5-pos.z),Math.hypot(x+.5-a.x,z+.5-a.z));if(d<bd&&Math.abs(y-pos.y)<3){bd=d;b=[x,y,z]}};
  for(const t of S.trees)f(t.x,t.y,t.z);const X=Math.floor(pos.x),Y=Math.round(pos.y),Z=Math.floor(pos.z);for(let x=-4;x<5;x++)for(let z=-4;z<5;z++)for(let y=-1;y<2;y++){const v=at(X+x,Y+y,Z+z);if(v===B.fence||v===B.gate)f(X+x,Y+y,Z+z)}return b}
function tiedSheet(a){sheet(`${KIND[a.k].n} angebunden`,`<p>Das Tier wartet hier auf dich. Auf der Karte siehst du, wo es steht.</p>${btn('go','','Losbinden',led().length>=LEASH,'big')}${btn('free','','Freilassen',0,'alt big')}`,d=>{closeSheet();if(d==='go'){if(Math.hypot(a.x-pos.x,a.z-pos.z)>5){if(fp)return tip('Geh näher heran.');goto(Math.floor(a.x),Math.floor(a.z))}untie(a)}if(d==='free')setFree(a)},null)}
function setFree(a){const r=a.r,K=KIND[a.k];S.herd=S.herd.filter(q=>q!==r);if(r.p!=null&&S.gone[r.p])S.gone[r.p].shift();
  a.f={k:a.k,c:a.c,x:a.x,y:a.y,z:a.z,g:r.g>now()?r.g:0,p:r.p};if(r.wool)a.f.wool=r.wool;S.loose.push(a.f);a.r=null;a.pen=null;a.run=3.5;S.stats['seen:tier']=1;a.w=0;a.tx=a.x;a.tz=a.z;pensV=-1;
  snd(K.snd);tip('Und weg! Es läuft zurück in die Wildnis.');save()}
// Fluchtziel: weg von der Figur, freie Bahn, möglichst hinaus aus deinem Land
function runTo(a){let best=null,bs=-1e9;const s0=Math.random()*.4;
  for(let i=0;i<16;i++){const w=s0+i*Math.PI/8,sx=Math.sin(w),sz=Math.cos(w);let x=a.x,z=a.z,y=a.y,n=0;for(;n<12;n++){const X=x+sx*.5,Z=z+sz*.5,f=standY(X+sx*.28,Z+sz*.28,y),e=standY(X,Z,y);if(e==null||f==null||Math.abs(e-y)>1||Math.abs(f-y)>1)break;x=X;z=Z;y=e}
    if(!n)continue;const v=Math.hypot(x-pos.x,z-pos.z)+n*.3+(owned(x,z)?0:4)+Math.random()*1.5;if(v>bs){bs=v;best=[x,z]}}
  if(best){a.tx=best[0];a.tz=best[1]}else a.w=.3}

/* ---------- Versorgen ---------- */
// Schafe geben nicht nach jeder Fütterung etwas: Erst wenn die Wolle dick ist, werden sie geschoren
const foodT=K=>K.eat.map(([f,n])=>n+' '+(f==='carrot'?'Karotten':f==='kern'?'Sonnenblumenkern':ITEMS[f].n)).reverse().join(', ').replace(/, ([^,]*)$/,' oder $1');
const mood=r=>r.g>now()?'baby':KIND[r.k].fluff?r.e>now()?'busy':(r.wool||0)>=KIND[r.k].fluff?'ready':'hungry':!r.e?'hungry':r.e<=now()?'ready':'busy';
const fluffOf=a=>{const r=a.r;if(!r)return a.f?a.f.wool||0:1.6;const K=KIND[a.k];return Math.max(0,(r.wool||0)-(r.e>now()?Math.min(1,(r.e-now())/(K.s*1000)):0))};
function shear(a,P3){
  if(a.k==='pig'){   // das Schwein ist danach weg, deshalb erst nachfragen
    const f=foodOf('pig'),w=whyNot(a),left=Math.max(1,heartsOf('pig')-a.r.n);
    return sheet('Schwein ist satt',`<p>Holst du das Fleisch, ist das Schwein danach weg. ${w?w:`Für Ferkel noch ${left}-mal füttern.`}</p>${btn('meat','','Fleisch holen',0,'big')}${btn('feed','','Weiter füttern',!f,'alt big')}`,d=>{closeSheet();if(!S.herd.includes(a.r)||a.dead)return;
      if(d==='feed')return feedIt(a,foodOf('pig'));if(d!=='meat')return;
      const n=4+(Math.random()*3|0);give('meat',n,P3);addXP(15);vanish(a);if(fp)F.swing=.01;tip(`${n} Fleisch für deine Küche!`+(S.herd.some(r=>r.k==='pig')?'':' Du hast kein Schwein mehr. Fang neue im Wald.'));save()},null)}
  if(!S.tools.shears){snd('no');return tip(`Die Wolle ist dick genug! Zum Scheren brauchst du eine Schere. ${S.lvl<4?'Die gibt es ab Level 4.':'Die machst du an der Werkbank.'}`)}
  const n=3+(Math.random()<.35);a.r.wool=0;a.r.e=0;a.m.position.y+=.55;give('fleece',n,P3);addXP(12);stat('shear');snd('pop');setTimeout(()=>snd('baa'),160);if(fp)F.swing=.01;
  for(let i=0;i<4;i++)setTimeout(()=>floaty('fleece','',[a.x+Math.sin(i*1.6)*.7,a.y+.8,a.z+Math.cos(i*1.6)*.7]),i*70);
  tip(`Geschoren! Du bekommst ${n} Schafwolle. Füttere das Schaf, dann wächst neue.`);save()}
const heartsOf=k=>KIND[k].hearts||HEARTS;
const foodOf=k=>KIND[k].eat.find(([f,n])=>have(f)>=n);
// Lange drücken zeigt die Infos, kurzes Tippen füttert und sammelt ein
const HOLD_=400;
function holdAnimal(a){if(!a?.r||a.dead||!animals.includes(a)||!$('#shade').hidden)return false;navigator.vibrate?.(15);if(a.r.l)tapAnimal(a);else animalSheet(a);return true}
function tapAnimal(a){
  if(!a.r)return catchWild(a);if(a.r.l)return a.r.l===2?tiedSheet(a):ropeSheet(a);
  const r=a.r,K=KIND[a.k],P3=[a.x,a.y+K.h+.3,a.z];let m=mood(r);
  if(m==='baby')return tip(`Noch ganz klein. Erwachsen in ${clock(r.g-now())}.`);
  if(m==='busy')return floaty(K.fluff?K.eat[K.eat.length-1][0]:K.out,'in '+clock(r.e-now()),P3);
  if(K.fluff&&m==='ready')return shear(a,P3);
  const got=m==='ready';if(got){r.e=0;give(K.out,1,P3);addXP(K.xp);snd('pop')}
  const f=foodOf(a.k);if(!f){if(!got){snd('no');tip(`${K.your} hat Hunger. Zum Füttern brauchst du ${foodT(K)}.`)}return}
  feedIt(a,f,got)}
function feedIt(a,f,got){if(!f)return;const r=a.r,K=KIND[a.k];
  S.inv[f[0]]-=f[1];hotbar();const fast=a.pen?.[K.stall]?.75:1;r.e=now()+K.s*1000*fast*(1-.12*sk('love'));r.n=Math.min(heartsOf(a.k),r.n+(K.eat[1]&&f[0]===K.eat[0][0]?2:1));
  if(K.fluff){r.wool=Math.min(K.fluff,(r.wool||0)+1);const w=a.k==='pig'?'seen:bauch':'seen:wolle';if(!S.stats[w]){S.stats[w]=1;tip(K.first)}}
  if(!got)snd(K.snd);floaty('heart','',[a.x,a.y+K.h+(got?.9:.3),a.z]);stat('feed');if(r.n>=heartsOf(a.k))breed(a)}
function whyNot(a){const K=KIND[a.k];findPens();if(!a.pen)return'Nachwuchs gibt es nur in einem geschlossenen Gehege.';
  if(!penMates(a.pen).some(b=>b!==a&&b.k===a.k&&mood(b.r)!=='baby'))return`Für Nachwuchs fehlt noch ${K.two} im Gehege.`;
  if(penUsed(a.pen)+K.room>a.pen.room)return'Für Nachwuchs ist das Gehege zu klein.';if(S.herd.length>=HERD)return'Mehr Tiere kannst du nicht versorgen.';return''}
function breed(a){const w=whyNot(a);if(w)return tip(w);const K=KIND[a.k],b=penMates(a.pen).filter(b=>b!==a&&b.k===a.k&&mood(b.r)!=='baby').sort((u,v)=>v.r.n-u.r.n)[0];
  a.r.n=0;b.r.n=Math.max(0,b.r.n-(K.hearts?1:2));let n=0;while(n<(K.litter||1)&&(!n||!whyNot(a))){n++;const r={k:a.k,c:Math.random()<.5?a.c:b.c,x:a.x,y:a.y,z:a.z,e:0,n:0,g:now()+K.grow*1000,l:0,t:1,a:0};if(K.fluff)r.wool=1;S.herd.push(r);const c=ownAnimal(r);c.pen=a.pen;stat('born')}
  addXP(10);snd('level');for(let i=0;i<3;i++)setTimeout(()=>floaty('heart','',[a.x+(i-1)*.5,a.y+K.h,a.z]),i*180);tip(n>1?'Zwei Ferkel sind geboren!':K.baby);save()}
function animalSheet(a){const r=a.r,K=KIND[a.k],m=mood(r);if(!S.herd.includes(r)||r.l)return closeSheet();const w=whyNot(a);
  sheet(K.n,`<div class="row">${img(K.out)}<div><b>${ITEMS[K.out].n}</b><small>${K.fluff&&m!=='ready'?`${K.meter} ${r.wool||0} von ${K.fluff}. `:''}${m==='busy'?`${K.fluff?'Wieder hungrig in':'in'} <span data-e="${r.e}">${clock(r.e-now())}</span>`:m==='baby'?`Noch klein. Erwachsen in <span data-e="${r.g}">${clock(r.g-now())}</span>`:m==='ready'?K.fluff?K.full:'fertig zum Einsammeln':`Hat Hunger: ${foodT(K)}`}</small></div>${m==='busy'||m==='baby'?'':btn('do','',m==='ready'?K.fluff?K.take:'Nehmen':'Füttern',m==='hungry'&&!foodOf(a.k))}</div>
   <div class="row">${img('heart')}<div><b>Nachwuchs</b><small>${w||`Noch ${heartsOf(a.k)-r.n}-mal füttern.${K.eat[1]?` ${ITEMS[K.eat[0][0]].n} zählt doppelt.`:''}`}</small><div class="pips">${Array.from({length:heartsOf(a.k)},(_,i)=>`<i class="${i<r.n?'on':''}"></i>`).join('')}</div></div></div>
   ${K.life&&m!=='baby'?`<p>${(q=>q<2?'Schon sehr alt, bald verpufft es.':`Bleibt noch etwa ${q} Spielminuten bei dir.`)(Math.ceil((K.life-(r.a||0))/60))}</p>`:''}${a.pen?`<p>Gehege: ${penUsed(a.pen)} von ${a.pen.room} Plätzen belegt.</p>`:'<p>Kein geschlossenes Gehege. Zäun das Tier ein, dann gibt es Nachwuchs.</p>'}${S.tools.rope?btn('rope','','Ans Seil nehmen',led().length>=LEASH,'alt big'):''}`,
   d=>{if(d==='do'){tapAnimal(a);if(redraw?.id==='tier')animalSheet(a)}if(d==='rope'){r.l=1;a.pen=null;pensV=-1;closeSheet();tip(`${K.your} folgt dir. Tippe in ein Gehege, um es dort zu lassen.`.replace('um es','um das Tier'))}},view_('tier',()=>animalSheet(a)))}
function ropeSheet(a){for(const[x,y,z]of[[pos.x,pos.y,pos.z],[a.x,a.y,a.z]]){const p=floodPen(x,y,z);if(p?.[KIND[a.k].stall])return deliver(p)}
  sheet(`${KIND[a.k].n} am Seil`,`<p>Bring das Tier in dein Gehege mit ${ITEMS[KIND[a.k].stall].n} und tippe hinein. Zum Anbinden tippe auf einen Baum oder Zaun.</p>${nearPost(a)?btn('tie','','Hier anbinden',0,'big'):btn('ok','','Weiter',0,'big')}${btn('free','','Freilassen',0,'alt big')}`,
   d=>{closeSheet();if(d==='tie'){const b=nearPost(a);if(b)tieAt(b)}if(d==='free')setFree(a)},null)}

/* ---------- Start und Ablauf ---------- */
function ownAnimal(r){return newAnimal(r.k,r.c,r.x,r.y,r.z,{r,hx:r.x,hz:r.z})}
function herdStart(){
  if(!S.gone)S.gone={};if(!S.loose)S.loose=[];
  if(!S.herd){S.herd=[];   // frühere Ställe: ihre Tiere ziehen als eigene Tiere davor
    for(const i in S.st){const s=S.st[i],k={coop:'hen',barn:'cow'}[s.type];if(!k)continue;const[x,y,z]=cellOf(+i);let n=0;
      for(let q=1;q<5&&n<s.pen.length;q++)for(let a=-q;a<=q&&n<s.pen.length;a++)for(let c=-q;c<=q&&n<s.pen.length;c++){if(Math.max(Math.abs(a),Math.abs(c))!==q)continue;const h=standY(x+a,z+c,y);if(h==null||Math.abs(h-y)>1||!owned(x+a,z+c))continue;S.herd.push({k,c:n%3,x:x+a+.5,y:h,z:z+c+.5,e:s.pen[n]||0,n:0,g:0,l:0,t:1});n++;S.stats['tame:'+k]=(S.stats['tame:'+k]||0)+1}
      delete S.st[i]}}
  for(const r of S.herd)ownAnimal(r);for(const f of S.loose)newAnimal(f.k,f.c,f.x,f.y,f.z,{f,hx:f.x,hz:f.z});herdTick()}
function herdTick(){
  if(!S.stats['seen:hanf']&&!below&&$('#shade').hidden&&[1,6,8].includes(bio(pos.x,pos.z))){const X=Math.floor(pos.x),Y=Math.round(pos.y),Z=Math.floor(pos.z);out:for(let a=-6;a<7;a++)for(let c=-6;c<7;c++)for(let q=-2;q<3;q++)if(at(X+a,Y+q,Z+c)===B.hemp){S.stats['seen:hanf']=1;tip('Hier wächst Vogelhanf! Pflück ihn, aus den Fasern wird ein Seil.');break out}}
  for(const a of animals)if(a.r?.l===2&&!isPost(a.r.b)){a.r.l=1;delete a.r.b}
  findPens();fenced();spawnWild();
  if(!below&&$('#shade').hidden){const seen=a=>({sheep:'seen:schaf',pig:'seen:schwein'})[a.k]||'seen:tier',a=animals.find(a=>!a.r&&!S.stats[seen(a)]&&Math.hypot(a.x-pos.x,a.z-pos.z)<9);if(a){S.stats[seen(a)]=1;tip(KIND[a.k].wild)}}}
function animalsTick(dt,t){
  // Gatter gehen auf, wenn die Figur davorsteht
  let o=null;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const x=Math.floor(pos.x)+a,z=Math.floor(pos.z)+c,y=Math.round(pos.y);if(inW(x,z)&&at(x,y,z)===B.gate&&Math.hypot(x+.5-pos.x,z+.5-pos.z)<1.35)o=idx(x,y,z)}
  if(o!==GATE){[o,GATE].forEach(i=>i!=null&&markDoor(i));GATE=o}
  // Spur der Figur, der angeleinte Tiere folgen
  const L=trail[trail.length-1];if(L&&Math.hypot(L[0]-pos.x,L[2]-pos.z)>4)trail.length=0;if(!L||Math.hypot(L[0]-pos.x,L[2]-pos.z)>.4)trail.push([pos.x,pos.y,pos.z]);if(trail.length>50)trail.shift();
  if(hunt){if(fp||hunt.dead)hunt=null;else if(Math.hypot(hunt.x-pos.x,hunt.z-pos.z)<=3.4)catchWild(hunt);else if((huntT-=dt)<=0){huntT=.7;if(travel(Math.floor(hunt.x),Math.floor(hunt.z),2.6)===0)hunt=null}}
  if(bring){const[,d]=nearCell(bring,pos.x,pos.z);if(fp)bring=null;else if(d<=2.6)deliver(bring)}
  if(tieGo){if(fp||!led().length)tieGo=null;else if(Math.hypot(tieGo[0]+.5-pos.x,tieGo[2]+.5-pos.z)<=3)tie(tieGo)}
  if(thrown){thrown.t+=dt/.5;if(thrown.a.dead)thrown=null;else if(thrown.t>=1)caught(thrown.a)}
  puffTick(dt);for(const a of animals.slice())if(a.r)ageTick(a,dt);
  let n=0;
  for(const a of animals){const r=a.r,K=KIND[a.k];let X=a.tx-a.x,Z=a.tz-a.z,D=Math.hypot(X,Z),mv=false,sp=.9;
    if(r?.l===1){const q=trail[Math.max(0,trail.length-1-Math.round((K.gap+n*1.7)/.4))]||[pos.x,pos.y,pos.z];n++;X=q[0]-a.x;Z=q[2]-a.z;D=Math.hypot(X,Z);
      if(D>7){let o=[0,0];for(const v of[[1.1,.3],[-1.1,.3],[.3,1.1],[.3,-1.1]])if(standY(q[0]+v[0],q[2]+v[1],Math.round(q[1]))===Math.round(q[1])){o=v;break}a.x=q[0]+o[0];a.z=q[2]+o[1]}else if(D>.12&&Math.hypot(a.x-pos.x,a.z-pos.z)>1.1){const s=Math.min(D,dt*(D>1.5?8.5:4.5));a.x+=X/D*s;a.z+=Z/D*s;mv=true;a.m.rotation.y=Math.atan2(X,Z)}a.y=q[1];sp=2.4}
    else if(a===thrown?.a)a.w=.3;
    else{const pd=Math.hypot(a.x-pos.x,a.z-pos.z);
      if(!r&&a===hunt&&pd<6&&(a.fl||0)<t){a.fl=t+500;const w=Math.atan2(a.x-pos.x,a.z-pos.z)+(Math.random()-.5)*1.4;a.tx=a.x+Math.sin(w)*3;a.tz=a.z+Math.cos(w)*3;a.w=0;X=a.tx-a.x;Z=a.tz-a.z;D=3}
      if(a===hunt)sp=K.run;
      const run=a.run>0,tb=r?.l===2&&r.b;if(run){sp=K.flee;a.run-=dt;if(a.run<=0){if(owned(a.x,a.z)&&(a.far=(a.far||0)+1)<4)a.run=2;else{a.far=0;a.hx=a.x;a.hz=a.z}}}
      if(a.w>0)a.w-=dt;
      else if(D<.05&&run)runTo(a);
      else if(D<.05){a.w=1+Math.random()*4;if(tb){const w=Math.random()*6.28,q=1.1+Math.random()*1.1;a.tx=tb[0]+.5+Math.sin(w)*q;a.tz=tb[2]+.5+Math.cos(w)*q}else if(a.pen){const cs=[...a.pen.cells.keys()],[x,z]=unCol(cs[Math.random()*cs.length|0]),d=Math.hypot(x+.5-a.x,z+.5-a.z),f=Math.min(1,3.5/(d||1));a.tx=a.x+(x+.5-a.x)*f;a.tz=a.z+(z+.5-a.z)*f}else{const w=Math.random()*6.28,q=1+Math.random()*(r?2:4);a.tx=a.hx+Math.sin(w)*q;a.tz=a.hz+Math.cos(w)*q}}
      else{const s=Math.min(D,dt*sp),nx=a.x+X/D*s,nz=a.z+Z/D*s,m=.28,f=standY(nx,nz,a.y),f2=standY(nx+X/D*m,nz+Z/D*m,a.y),ok=v=>v!=null&&Math.abs(v-a.y)<=1;
        if(ok(f)&&ok(f2)&&(a.pen?a.pen.cells.has(col(Math.floor(nx),Math.floor(nz))):tb?Math.hypot(nx-tb[0]-.5,nz-tb[2]-.5)<Math.max(2.4,Math.hypot(a.x-tb[0]-.5,a.z-tb[2]-.5)):r?owned(nx,nz):a.f||!owned(nx,nz))){a.x=nx;a.z=nz;a.y=f;mv=true}else{a.tx=a.x;a.tz=a.z;a.w=run?0:.3+Math.random()}a.m.rotation.y=Math.atan2(X,Z)}}
    const R=r||a.f;if(R){R.x=a.x;R.y=a.y;R.z=a.z}
    if(r?.l===2){if(!a.tie){a.tie=newRope();a.tie.k=new THREE.Mesh(new THREE.TorusGeometry(1,.16,6,16),a.tie.o.material);a.tie.k.rotation.x=Math.PI/2;a.tie.add(a.tie.k)}const[x,y,z]=r.b,w=wild(at(x,y,z))?.36:.17,P_=[x+.5,a.m.visible?y+.65:y,z+.5];rope(a.tie,P_,neck(a),.18,K.loop);a.tie.k.position.set(...P_);a.tie.k.scale.set(w,w,.3);a.tie.visible=a.m.visible}else if(a.tie){scene.remove(a.tie);a.tie=null}
    a.m.visible=Math.hypot(a.x-C.x,a.z-C.z)<(fp?42:60);const old_=R?.g?Math.max(0,Math.min(1,1-(R.g-now())/(K.grow*1000))):1,sz=.5+.5*old_;a.m.h=K.h*sz;
    a.m.position.x=a.x;a.m.position.z=a.z;a.m.position.y+=(a.y-a.m.position.y)*Math.min(1,dt*12);if(Math.abs(a.y-a.m.position.y)>4)a.m.position.y=a.y;
    a.m.L.forEach((l,i)=>l.rotation.x=mv?Math.sin(t*.014*Math.min(1.7,Math.max(1,sp*.8))+i*3.1)*.5:0);
    {const b=mv?Math.abs(Math.sin(t*.011+a.i)):0,k=mv?.96+b*.08:1+Math.sin(t*.003+a.i*2)*.018;a.m.scale.set((2-k)*sz,k*sz,(2-k)*sz);a.m.rotation.z=mv?Math.sin(t*.011+a.i)*.09:0}
    if(a.m.F){const v=fluffOf(a),w=a.fw=a.fw==null?v:v<a.fw?v:a.fw+(v-a.fw)*Math.min(1,dt*2),F_=a.m.F,q=Math.max(0,w-1);if(a.k==='pig'){F_.scale.set(.82+w*.24,.84+w*.2,.86+w*.11);F_.position.set(0,.61+w*.045,-.06-w*.025)}else{F_.visible=w>.03;F_.scale.set(.75+.25*Math.min(1,w)+q*.24,.75+.25*Math.min(1,w)+q*.19,.75+.25*Math.min(1,w)+q*.13);F_.position.set(0,.68+q*.055,-.07-q*.03)}}
    const st=r&&!r.l?mood(r):'';if(st==='hungry'||st==='ready'){if(!a.s)a.s=spr();a.s.visible=a.m.visible;a.s.material=bubble(st==='ready'?K.icon||K.out:foodOf(a.k)?.[0]||K.eat[K.eat.length-1][0]);const z=(st==='ready'?1:.7)*(fp?Math.min(1,Math.hypot(a.x-F.x,a.z-F.z)/4):1);a.s.scale.set(z,z,1);a.s.position.set(a.x,a.m.position.y+a.m.h+.1+Math.sin(t*.004+a.i)*.06,a.z)}else if(a.s)a.s.visible=false}
  const l=led(),A=handAt();ropes.forEach((g,i)=>{if(i<2){if(l[i]){const E=neck(l[i]);rope(g,A,E,.25,KIND[l[i].k].loop)}else g.visible=false}
    else if(thrown){const q=Math.min(1,thrown.t*1.15),E=neck(thrown.a);rope(g,A,[A[0]+(E[0]-A[0])*q,A[1]+(E[1]-A[1])*q+Math.sin(q*Math.PI)*1.1,A[2]+(E[2]-A[2])*q],.1,1.5)}else g.visible=false});
}
