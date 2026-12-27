// Offene Welt: Nachladen in der Nähe, einfache Fernsicht, Laufwege, Entdeckungen, Karte

/* ---------- Fernsicht: je Landstück eine grobe, billige Fläche ---------- */
const far=new Map, farOld=new Set, avg={};
function tone(t){if(avg[t])return avg[t];const i=T[t],d=ax.getImageData(i%TC*PX,(i/TC|0)*PX,PX,PX).data;let r=0,g=0,b=0,n=0;for(let k=0;k<d.length;k+=4)if(d[k+3]>9){r+=d[k];g+=d[k+1];b+=d[k+2];n++}return avg[t]=[r/n/255,g/n/255,b/n/255]}
function farParcel(p){
  const m=new Plain,[a,c]=pxz(p),X=a*P,Z=c*P,hs=new Int8Array(324),bs=new Uint8Array(324);
  for(let z=-1;z<=P;z++)for(let x=-1;x<=P;x++){let y=H-1,b=0;const wx=X+x,wz=Z+z,k=(z+1)*18+x+1;if(!inW(wx,wz)){hs[k]=5;bs[k]=B.sand;continue}for(;y>=-DEEP;y--){b=at(wx,y,wz);if((b&&b!==B.water&&CUBE[b]&&!wild(b)&&!(b===B.rsand&&y>GH[col(wx,wz)]&&BOGC.has(col(wx,wz)))&&!(b===B.rotw&&pagOn&&y>GH[col(wx,wz)]&&wx>-40&&wx<-27&&Math.abs(wz-BRK)<2)))break}hs[k]=y;bs[k]=b}
  const quad=(v,n,col,l)=>{const b=m.p.length/3;for(const q of v){m.p.push(...q);m.n.push(...n);m.u.push(0,0);m.c.push(col[0]*l,col[1]*l,col[2]*l);m.lit.push(1,0,0,0);m.rn.push(0)}m.i.push(b,b+1,b+2,b,b+2,b+3)};
  for(let z=0;z<P;z++)for(let x=0;x<P;x++){const k=(z+1)*18+x+1,b=bs[k],t=b===B.grass&&SWEGC.has(col(X+x,Z+z))?WEGCUBE:b===B.grass&&waldG(X+x,Z+z)?WCUBE:b===B.grass&&pilzG(X+x,Z+z)?PCUBE:b===B.grass&&herbG(X+x,Z+z)?HCUBE:b===B.grass&&dschG(X+x,Z+z)?DCUBE:b===B.stone&&hs[k]>7&&GB[col(X+x,Z+z)]===2?FCUBE:b===B.stone&&GB[col(X+x,Z+z)]===7?KRST:CUBE[b]||CUBE[B.dirt],wx=X+x,wz=Z+z,y=hs[k]+(b===B.water?.86:1),l=.97*soft(wx,wz);
    if((b===B.snow||b===B.sand)&&snOk(wx,wz)===hs[k]){const du=b===B.sand,w=tone(du?'dune':'snow'),f=tone(du?'sand':'fels');snowFaces(wx,wz,hs[k],Q=>quad(Q,snN(wx+.5|0,wz+.5|0,hs[k]),w,1),(p,q,u,v,n)=>{const deep=!(snOk(wx+n[0],wz+n[2])>=hs[k]-1),low=deep?Math.max(-6,Math.min(u,(inW(wx+n[0],wz+n[2])?topH(wx+n[0],wz+n[2]):5)+.5)):0;quad([p,[p[0],deep?low:u,p[2]],[q[0],deep?low:v,q[2]],q],n,deep?f:w,.95)});continue}
    quad([[wx,y,wz],[wx,y,wz+1],[wx+1,y,wz+1],[wx+1,y,wz]],[0,1,0],tone(t[0]),l);
    for(const[dx,dz,v]of[[1,0,[[1,0],[1,1]]],[-1,0,[[0,1],[0,0]]],[0,1,[[1,1],[0,1]]],[0,-1,[[0,0],[1,0]]]]){const o=k+dz*18+dx,w=hs[o]+(bs[o]===B.water?.86:1);if(w>=y)continue;const col=b===B.grass?tone(t===PCUBE?'pilzD':t===DCUBE?'dschS':'dirt'):tone(t[2]||t[0]);
      // Wand vom tieferen Nachbarn bis zur eigenen Kante
      const[A,D]=v;quad([[wx+A[0],w,wz+A[1]],[wx+A[0],y,wz+A[1]],[wx+D[0],y,wz+D[1]],[wx+D[0],w,wz+D[1]]],[dx,0,dz],col,.86)}}
  for(const t of S.trees)if(t.x>=X&&t.z>=Z&&t.x<X+P&&t.z<Z+P)farTree(m,t);
  if(pagOn&&p===parcel(-34,BRK))schlauch(m,[0,.17,.33,.5,.67,.83,1].map(u=>[-38.6+11.2*u,9.4+3.2*Math.sin(u*Math.PI),BRK+.5,1.6,.4]),()=>'#a8432f',8,1);
  if(bamOn&&a<0&&c>5||c>10)for(let z=Z;z<Z+P;z++)for(let x=X;x<X+P;x++)if(hash(x,z,676)<.5&&at(x,GH[col(x,z)]+1,z)===B.bamb)m.add('blade',hash(z,x,676)<.5?'#7fae4a':'#93c95a',x+.5,GH[col(x,z)]+4.4,z+.5,.55,7,.55);
  if(bogOn&&p===parcel(...BOGEN))for(let i=0;i<=16;i++){const a=i/16*Math.PI;m.add('lo',i%2?'#b8643c':'#c4744a',BOGEN[0]+Math.cos(a)*7.4,8+Math.sin(a)*8.9,BOGEN[1]+.5,1.75,1.75,1.5+1.2*(1-Math.sin(a)))}
  return m.geo()}
function farTree(m,t){const x=t.x+.5,z=t.z+.5,b=old(t.x,t.z)?0:bio(t.x,t.z),r=hash(t.x,t.z,5),T_=t.y+t.h;if(b===9)return djFern(m,t);if(b!==6)m.add('blade','#9c6b45',x,t.y+t.h*.5,z,.3,t.h+1,.3);
  if(b===5&&treeKind(t)===9)return weideFern(m,t);
  if(b===3){for(let i=0;i<5;i++)m.add('blade','#5f9a45',x+Math.cos(i*1.257)*.9,T_+.9,z+Math.sin(i*1.257)*.9,.35,2.1,.35,Math.sin(i*1.257)*1.2,-Math.cos(i*1.257)*1.2);return}
  if(b===6)return pilzFern(m,t);if(b===8)return herbstFern(m,t);if(b===0&&t.h<10)return herbstFern(m,t,swPal(t),treeKind(t)===15);if(b===7&&treeKind(t)===10)return kieferFern(m,t);
  if(t.h>9){m.add('blade','#5f432e',x,t.y+t.h*.5,z,1.3,t.h+2,1.3);return m.add('lo','#478640',x,T_+.6,z,4.3,2.7,4.3)}
  if(b===1&&r<.75)return m.add('blade','#2f6a48',x,t.y+t.h*.5+2.6,z,2,t.h+3.4,2);
  if(b===2){if(treeKind(t)===6)return m.add('blade','#a29ca6',x,t.y+t.h*.5+.6,z,.9,t.h+1.4,.9);m.add('blade','#3d7466',x,t.y+t.h*.5+2,z,1.8,t.h+2.4,1.8);return m.add('blade','#f4faff',x,t.y+t.h*.5+3.3,z,1.25,t.h+.4,1.25)}
  if(b!==4&&b!==8&&r>=.42&&r<.66)return m.add('blade','#4a9660',x,t.y+t.h*.5+2.2,z,1.9,t.h+2.6,1.9);
  m.add('lo',(b===8?['#e8953f','#d9703a','#f0b840','#cf5f3c']:b===4?['#f7a8c4','#f9bcd2','#f394b6','#fccbdc']:b===1?['#4d8f3f','#569a45','#478539','#61a24b']:GREEN)[hash(t.x,t.z,9)*4|0],x,T_+.4,z,2.05,1.7,2.05)}

/* ---------- Nachladen: genau in der Nähe, grob bis zum Horizont ---------- */
const away=(p,x,z)=>{const[a,c]=pxz(p),X=a*P,Z=c*P;return Math.hypot(Math.max(X-x,x-X-P,0),Math.max(Z-z,z-Z-P,0))};
let wait_=0;   // neue Stücke einzeln und mit Pausen, damit das Laufen flüssig bleibt
function stream(all){
  const x=C.x,z=C.z,R=fp?mist>.1?27:17:Math.min(24,Math.max(14,C.d*.75)),L=fp?120:150;let best=null,bd=1e9,fb=[],moved=false;
  for(const p of ALLP){const d=away(p,x,z),c=chunks.get(p);
    if(c&&d>R+9){c.forEach(o=>{scene.remove(o);o.geometry.dispose()});chunks.delete(p);moved=true}
    else if(!c&&d<R){if(all){chunks.set(p,newChunk());dirty.add(p);moved=true}else if(d<bd){bd=d;best=p}}
    if(d<L&&(!far.has(p)||farOld.has(p)&&!chunks.has(p)))fb.push([d,p])}
  if(best!=null&&(all||bd<5||++wait_>5)){wait_=0;chunks.set(best,newChunk());dirty.add(best);moved=true}
  if(fb.length&&(all||best==null)){fb.sort((a,b)=>a[0]-b[0]);for(const[,p]of fb.slice(0,all?40:2)){let o=far.get(p);if(!o){o=new THREE.Mesh(new THREE.BufferGeometry,matP);far.set(p,o);scene.add(o)}o.geometry.dispose();o.geometry=farParcel(p);farOld.delete(p)}moved=true}
  if(moved)for(const[p,o]of far)o.visible=!chunks.has(p)}

/* ---------- Laufwege in der Ansicht von oben ---------- */
const soft_=b=>free(b)||PASS.has(b);
function stepY(x,z,y){   // Standhöhe im Nachbarfeld: eins hoch, bis vier hinunter
  if(!inW(x,z))return null;for(let h=y+1;h>=y-4&&h>-DEEP;h--){const b=at(x,h,z);if(b===B.water)return at(x,h+1,z)===B.water?null:h;
    if(soft_(b)&&soft_(at(x,h+1,z))){const u=at(x,h-1,z);if(!soft_(u)&&u!==B.fence&&u!==B.gate&&!TALL.has(u))return h}else if(h<=y)return null}return null}
function route(tx,tz,close){
  const sx=Math.floor(pos.x),sz=Math.floor(pos.z),K=(x,z)=>x+OFF+(z+OFF)*N,e=(x,z)=>Math.hypot(x-tx,z-tz),open=[[0,sx,sz,Math.round(pos.y)]],cost=new Map([[K(sx,sz),0]]),from=new Map;
  let end=null,near_=null,nd=1e9,n=0;
  const push=v=>{let i=open.push(v)-1;while(i){const q=i-1>>1;if(open[q][0]<=v[0])break;open[i]=open[q];i=q}open[i]=v},pop=()=>{const r=open[0],v=open.pop();if(open.length){let i=0;for(;;){let c=2*i+1;if(c>=open.length)break;if(c+1<open.length&&open[c+1][0]<open[c][0])c++;if(open[c][0]>=v[0])break;open[i]=open[c];i=c}open[i]=v}return r};
  while(open.length&&n++<9000){const[,x,z,y]=pop(),k=K(x,z),g=cost.get(k),d=e(x,z);if(d<nd){nd=d;near_=k}if(d<=close){end=k;break}
    const side={};for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      if(a&&c&&!(side[a+',0']&&side['0,'+c]))continue;const Y=stepY(x+a,z+c,y);if(Y==null)continue;if(!(a&&c))side[a+','+c]=1;
      const q=K(x+a,z+c),v=g+(a&&c?1.41:1)*(at(x+a,Y,z+c)===B.water?2.5:1);if(v>=(cost.get(q)??1e9))continue;cost.set(q,v);from.set(q,k);push([v+e(x+a,z+c),x+a,z+c,Y])}}
  const l=[];for(let k=end??near_;k!=null&&k!==K(sx,sz);k=from.get(k))l.push([k%N-OFF+.5,(k/N|0)-OFF+.5]);return{ok:end!=null,path:l.reverse()}}
function step(){const n=pos.path.shift();if(n){pos.tx=n[0];pos.tz=n[1]}else{pos.path=null;pos.follow=false}}
// 1 = unterwegs, 2 = auf eigenem Land wie bisher geradeaus, 0 = kein Weg
function travel(x,z,close){
  const home=owned(x,z)&&owned(pos.x,pos.z),r=route(x,z,close);
  if(!r.ok&&home&&!visit&&Math.hypot(x-pos.x,z-pos.z)<26)return 2;
  if(!r.ok&&close>1){job=null;jobs.length=0;tip('Dorthin finde ich keinen Weg. Wechsle mit dem Auge in die Ich-Perspektive und klettere selbst.');return 0}
  if(!r.ok&&!visit)tip('Näher komme ich nicht heran. Mit dem Auge kannst du selbst klettern oder graben.');
  pos.path=r.path;pos.follow=!home;pos.lx=x+.5;pos.lz=z+.5;pos.tx=pos.x;pos.tz=pos.z;if(!r.path.length)pos.path=null;return 1}
function walkTo(x,z){if(travel(x,z,.4)===2){pos.path=null;pos.tx=x+.5;pos.tz=z+.5}pos.lx=null}
/* ---------- Ins Haus gehen: Ist die Figur drinnen, verschwinden Dach und obere Wände ---------- */
let visit=null,visitGo=false,visitT=0,visitR=null,visitC=null;   // visit: Haus, das gerade offen ist; visitC: Ziel der Kamera
const roomOf=()=>{const i=idx(Math.floor(pos.x),Math.round(pos.y),Math.floor(pos.z));return ROOMS.find(r=>r.cells.has(i))};
function useDoor(i,l){
  const[x,y,z]=cellOf(i),here=roomOf(),r=l.find(r=>r!==here),side=q=>[[0,1],[1,0],[0,-1],[-1,0]].filter(([a,c])=>q?q.cells.has(idx(x+a,y,z+c)):!l.some(o=>o.cells.has(idx(x+a,y,z+c)))).filter(([a,c])=>stepY(x+a,z+c,y)!=null)[0];
  const go=r&&!(here&&l.includes(here)&&l.length<2)?r:null,s=side(go);if(!s)return tip(go?'Hinter der Tür steht etwas im Weg.':'Vor der Tür steht etwas im Weg.');
  job=null;jobs.length=0;const k=stepY(x+2*s[0],z+2*s[1],y)===y&&(!go||go.cells.has(idx(x+2*s[0],y,z+2*s[1])))?2:1;
  if(go){visit=go.h;visitR=go;visitGo=true;openRoof(go);let a=0,b=0,n=0;for(const j of go.cells){const c=cellOf(j);a+=c[0]+.5;b+=c[2]+.5;n++}visitC=[a/n,b/n]}
  walkTo(x+k*s[0],z+k*s[1])}
function visitTick(dt){
  if(fp||deco){if(visit){visit=null;if(!deco){CUT=null;redrawAll()}}visitT=0;return}
  if(visitC){if(g)visitC=null;else{const q=Math.min(1,dt*5);C.x+=(visitC[0]-C.x)*q;C.z+=(visitC[1]-C.z)*q;C.d+=(Math.min(C.d,18)-C.d)*q;C.pitch+=(Math.max(C.pitch,.95)-C.pitch)*q;if(Math.hypot(visitC[0]-C.x,visitC[1]-C.z)<.05)visitC=null}}
  if((visitT-=dt)>0)return;visitT=.15;checkHomes();
  // Türen öffnen sich, wenn die Figur davorsteht
  let o=null,X=Math.floor(pos.x),Y=Math.round(pos.y),Z=Math.floor(pos.z);for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)if(at(X+a,Y,Z+c)===B.door&&Math.hypot(X+a+.5-pos.x,Z+c+.5-pos.z)<1.3)o=idx(X+a,Y,Z+c);
  if(o!==OPEN){[o,OPEN].forEach(i=>i!=null&&markDoor(i));OPEN=o}
  const moving=pos.path||Math.hypot(pos.tx-pos.x,pos.tz-pos.z)>.1;let r=roomOf();if(r)visitGo=false;
  if(!r&&visit&&(visitGo&&moving||at(X,Y,Z)===B.door))r=ROOMS.find(q=>q.h===visit);
  if(r?.h===(visit||undefined)&&(!r||r===visitR))return;
  visit=r?r.h:null;visitR=r||null;visitGo=visitGo&&!!r;if(r)openRoof(r);else{CUT=null;redrawAll()}}
// Kamera bleibt bei der Figur oder beim eigenen Land und folgt der Geländehöhe
function leash(){
  if(fp)return;const J_=pos.z>N-OFF+20,lim=(v,a,b)=>Math.min(b,Math.max(a,v));C.x=lim(C.x,J_?JX0:-OFF,J_?JX1:N-OFF);C.z=lim(C.z,J_?JZ0:-OFF,J_?JZ1:N-OFF);if(deco)return;
  const dx=C.x-pos.x,dz=C.z-pos.z,d=Math.hypot(dx,dz);if(d>42&&!S.land.some(p=>away(p,C.x,C.z)<20)){C.x=pos.x+dx/d*42;C.z=pos.z+dz/d*42}
  let h=0;for(const a of[-5,0,5])for(const c of[-5,0,5])h+=Math.max(8,ground(Math.floor(C.x+a),Math.floor(C.z+c)).h);C.y+=(Math.max(9,h/9+1)-C.y)*.12}
function goHome(x0=24,z0=24,msg='Willkommen zu Hause!',R=20){
  if(BF.in){closeSheet();return tip('Erst einmal ankommen.')}if(fp&&stuck())return;let b=null;for(let r=0;r<R&&!b;r++)for(let a=-r;a<=r&&!b;a++)for(let c=-r;c<=r&&!b;c++){if(Math.max(Math.abs(a),Math.abs(c))!==r)continue;const x=x0+a,z=z0+c;if(!inW(x,z))continue;const y=topOf(x,z)+1,q=at(x,y-1,z);if(y===ground(x,z).h+1&&q!==B.water&&at(x,y,z)!==B.water&&!wild(at(x,y,z))&&!wild(at(x,y+1,z)))b=[x+.5,y,z+.5]}
  if(!b)return;const v=fp;if(v)setView(false);job=null;jobs.length=0;pos.path=null;pos.x=pos.tx=b[0];pos.z=pos.tz=b[2];pos.y=pos.gy=b[1];pos.lx=null;C.x=b[0];C.z=b[2];C.y=b[1];C.pitch=Math.max(.7,C.pitch);C.d=Math.max(18,C.d);stream(true);if(v)setView(true);closeSheet();tip(msg)}

/* ---------- Entdecken ---------- */
const TRUH=()=>CHESTS.filter(i=>BASE[i]===B.chest);   // nur Truhen, die es in der Welt wirklich gibt
const spots=()=>BIO.filter((_,i)=>i&&S.stats['da:'+i]).length;
function explore(){
  const a=Math.floor(pos.x/P),c=Math.floor(pos.z/P);for(let i=-1;i<2;i++)for(let k=-1;k<2;k++){const p=parcel((a+i)*P,(c+k)*P);if(inW((a+i)*P,(c+k)*P)&&!S.seen.includes(p))S.seen.push(p)}
  const b=bio(pos.x,pos.z);if(b&&!S.stats['da:'+b]&&!owned(pos.x,pos.z)){S.stats['da:'+b]=1;stat('ort');snd('level');const m=20+10*spots();S.coins+=m;floaty('coin','+'+m,[pos.x,pos.y+2.5,pos.z]);addXP(20);tip(`Neue Gegend entdeckt: ${BIO[b].n}!`)}}
// Inhalt je Gegend; dazu gibt es immer Münzen und eine Regenbogenkugel
const LOOT={1:[['log',30],['berry',12]],2:[['iron',10],['wool',10]],3:[['glass',20],['iron',8]],4:[['roseP',10],['lampP',6]],5:[['lampB',8],['crystal',4]],6:[['lampV',8],['shroom',15]],7:[['crystal',10],['iron',6]],8:[['pumpkin',12],['lampR',8]]};
function openChest(h){
  const dj=DCH.has(idx(h.x,h.y,h.z));
  const go=()=>{if(at(h.x,h.y,h.z)!==B.chest)return;const i=idx(h.x,h.y,h.z);set(h.x,h.y,h.z,0);burst(h.x,h.y,h.z,B.plank,10);snd('level');stat('truhe');
    const[m,l]=dj?djSchatz(i):[300+(hash(h.x,h.z,41)*5|0)*50,[['lampK',1],...LOOT[bio(h.x,h.z)]||LOOT[1]]];S.coins+=m;l.forEach(([k,n])=>give(k,n));addXP(dj?200:80);
    // Bei einem Levelaufstieg erst danach zeigen, was in der Truhe lag
    const show=()=>{if(!$('#shade').hidden)return setTimeout(show,250);sheet(dj?'Ein Dschungelschatz!':'Seltene Schatztruhe!',`<p>${dj?'Seit Ewigkeiten hat hier niemand hineingeschaut. Darin lag:':`In der ganzen Welt gibt es nur ${TRUH().length} davon. Darin lag:`}</p><div class="got"><div>${img('coin')}${m} Münzen</div>${l.map(([k,n])=>`<div>${img(k)}${n} ${ITEMS[k].n}</div>`).join('')}</div>${btn('ok','','Einpacken',0,'big')}`,()=>closeSheet(),null)};show();save()};
  if(fp){if(Math.hypot(h.x+.5-F.x,h.z+.5-F.z)>3.2)return tip('Eine Schatztruhe! Geh näher heran.');return go()}
  if(Math.hypot(h.x+.5-pos.x,h.z+.5-pos.z)<3)return go(); goto(h.x,h.z,1);tip('Eine Schatztruhe! Tippe sie noch einmal an, wenn du da bist.')}
// Gefällte Bäume in der Wildnis wachsen nach zehn Minuten nach, aber nie auf eigenem Land und auch nicht so nah, dass die Krone hineinragt
const nearOwn=(x,z)=>{for(let a=-3;a<4;a++)for(let c=-3;c<4;c++)if(owned(x+a,z+c))return true;return false};
// Steht etwas Gebautes in der Nähe? Dann wächst dort nichts nach, sonst stünde plötzlich ein Baum im Haus
function nearBuilt(x,y,z,r,h){for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(inW(x+a,z+c))for(let k=-1;k<=h&&y+k<H;k++){const i=idx(x+a,y+k,z+c),b=W[i];if(b&&b!==BASE[i]&&!wild(b)&&!FLORA.has(b))return true}return false}
function regrow(){for(let i=S.regrow.length;i--;){const[x,y,z,h,e]=S.regrow[i];if(e>now()||Math.hypot(x-pos.x,z-pos.z)<9)continue;S.regrow.splice(i,1);if(nearBuilt(x,y,z,h?3:2,h?h+3:2)){S.regrow.push([x,y,z,h,now()+600000]);continue}
  if(!h){const u=BASE[idx(x,y,z)];if(BERRY[u]){if(at(x,y,z)===BERRY[u])set(x,y,z,u);continue}   // Beeren reifen nach
    if(u>=B.zkO&&u<=B.strauss){if(!owned(x,z)&&!at(x,y,z)&&(u===B.kranz||at(x,y-1,z)===B.grass))set(x,y,z,u);continue}
    if(!owned(x,z)&&!at(x,y,z)&&[B.hemp,B.bamb,B.tuft,B.sun,B.cep,B.chant,B.iris,B.serose,B.leuchtp,...ids(B.orchP,B.kanne)].includes(BASE[idx(x,y,z)])&&(BASE[idx(x,y,z)]===B.serose?[B.water]:[B.grass,B.dirt]).includes(at(x,y-1,z)))set(x,y,z,BASE[idx(x,y,z)]);continue}   // Vogelhanf, wilder Weizen und Sonnenblumen
  if(nearOwn(x,z)||!free(at(x,y,z))||![B.grass,B.dirt,B.snow,...[3,9].includes(bio(x,z))?[B.sand]:[]].includes(at(x,y-1,z))||S.trees.some(t=>Math.hypot(t.x-x,t.z-z)<(t.h>9||h>9?5:2)))continue;const t={x,y,z,h};S.trees.push(t);growTree(t);for(const a of[-3,0,3])for(const c of[-3,0,3])if(inW(x+a,z+c))dirty.add(parcel(x+a,z+c))}}

/* ---------- Karte ---------- */
function mapSheet(){
  const L=nextLand();
  sheet('Karte',`<div id="map"><canvas width="${N}" height="${N}"></canvas></div><div class="mapinfo"><p><b>${BIO[bio(pos.x,pos.z)].n}</b></p><p>Entdeckt: ${spots()} von ${BIO.length-1} Gegenden, ${TRUH().filter(i=>W[i]!==B.chest).length} von ${TRUH().length} seltenen Schatztruhen</p>${pos.z>=JZ0?'':`<p>Gelb umrandet ist dein Land. Weiß umrandete Stücke kannst du kaufen: ${S.lvl<L[0]?`ab Level ${L[0]} für`:'antippen,'} ${L[1]} Münzen.</p>`}${btn('home','','Nach Hause',0,'big')}</div>`,d=>{if(d==='home')goHome()},null);
  $('#sheet .body').classList.add('wide');
  const c=$('#map canvas'),g=c.getContext('2d'),im=g.createImageData(N,N),D=im.data,seen=new Set(S.seen);S.land.forEach(p=>seen.add(p));
  for(let z=-OFF;z<N-OFF;z++)for(let x=-OFF;x<N-OFF;x++){const i=col(x,z)*4,k=GB[i/4],h=GH[i/4];let q;
    if(!seen.has(parcel(x,z)))q=((x+z)>>2&1)?[222,190,136]:[217,184,127];
    else{const w=h<WATER,b=at(x,h,z);q=w?[98,198,221]:(b===B.sand?[243,223,168]:b===B.ice?[176,222,244]:b===B.rsand?[196,112,70]:b===B.sstein?[226,196,140]:b===B.rotw?[168,67,47]:b===B.dach?[95,112,116]:b===B.snow?[238,244,250]:b===B.stone||b===B.coal||b===B.iron?[174,180,189]:[parseInt(BIO[k].c.slice(1,3),16),parseInt(BIO[k].c.slice(3,5),16),parseInt(BIO[k].c.slice(5),16)]);
      const s=w?1:Math.min(1.1,Math.max(.72,.92+(h-ground(x-1,z-1).h)*.09));q=q.map(v=>v*s);const t=topOf(x,z);if(t>h&&!w)q=[150,96,60]}
    D[i]=q[0];D[i+1]=q[1];D[i+2]=q[2];D[i+3]=255}
  g.putImageData(im,0,0);
  for(const t of S.trees)if(t.z<N-OFF&&seen.has(parcel(t.x,t.z))){const b=old(t.x,t.z)?0:bio(t.x,t.z);g.fillStyle=b===4?'#e58fb0':b===8?'#c9652f':b===6?'#b5483c':'#3f7f45';g.fillRect(t.x+OFF-1,t.z+OFF-1,3,3)}
  for(const i of CHESTS)if(W[i]===B.chest){const[x,,z]=cellOf(i);if(seen.has(parcel(x,z))){g.fillStyle='#4a3024';g.fillRect(x+OFF-2,z+OFF-2,5,5);g.fillStyle='#ffce4f';g.fillRect(x+OFF-1,z+OFF-1,3,3)}}
  for(const i of HIVES)if(W[i]===B.hive){const[x,,z]=cellOf(i);if(seen.has(parcel(x,z))){g.fillStyle='#3f2d26';g.fillRect(x+OFF-2,z+OFF-2,5,5);g.fillStyle='#ffcb3d';g.fillRect(x+OFF-2,z+OFF-1,5,1);g.fillRect(x+OFF-2,z+OFF+1,5,1)}}
  for(const p of PARCELS){const[a,b]=pxz(p),X=a*P+OFF,Z=b*P+OFF;if(!S.land.includes(p)&&near(p)&&sellable(p)){g.strokeStyle='#fff';g.lineWidth=1;g.strokeRect(X+1.5,Z+1.5,P-3,P-3)}}
  g.fillStyle='#ffce4f';for(const p of S.land){const[a,b]=pxz(p),X=a*P+OFF,Z=b*P+OFF;for(const[dx,dz,r]of[[1,0,[X+P-2,Z,2,P]],[-1,0,[X,Z,2,P]],[0,1,[X,Z+P-2,P,2]],[0,-1,[X,Z,P,2]]])if(!S.land.includes(parcel((a+dx)*P,(b+dz)*P)))g.fillRect(...r)}
  const pc=v=>(v+OFF)/N*100+'%';$('#map').insertAdjacentHTML('beforeend',LANDB.map((b,i)=>`<span style="left:${pc(Math.min(98,Math.max(-50,b.x)))};top:${pc(b.z-(i?0:14))}">${!i||S.stats['da:'+i]?b.n:'?'}</span>`).join('')+S.herd.filter(r=>r.l===2).map(r=>`<img src="${IC.rope}" alt="Angebundenes Tier" style="position:absolute;width:20px;height:20px;transform:translate(-50%,-50%);left:${pc(r.x)};top:${pc(r.z)}">`).join('')+(pos.z<N-OFF?`<u style="left:${pc(pos.x)};top:${pc(pos.z)}"></u>`:''));if(pos.z>=JZ0)djKarte(c,seen);
  c.onclick=e=>{if(pos.z>=JZ0)return;const X=e.offsetX/c.clientWidth*N-OFF,Z=e.offsetY/c.clientHeight*N-OFF,p=parcel(X,Z);if(!S.land.includes(p)&&near(p))landSheet(p)}}

/* ---------- Alte Spielstände (bis Version 8, Welt endete bei Null) ---------- */
function deeper(){
  const D=DEEP*N*N,key=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[+k+D,v]));
  for(let i=0;i<S.diff.length;i+=2)S.diff[i]+=D;S.crops=key(S.crops);S.st=key(S.st);S.big=key(S.big);S.hive=key(S.hive);S.pl=key(S.pl);S.rooms=S.rooms.map(i=>+i+D);S.homes?.forEach(h=>h.s=+h.s+D);
  const st={};for(const k in S.stats){const m=k.match(/^(fund:|seen:bien)(\d+)$/);if(m)st[m[1]+(+m[2]+D)]=S.stats[k];else if(!/^(funkel:|seen:cave)/.test(k))st[k]=S.stats[k]}S.stats=st}

/* ---------- Alte Spielstände (Version 3, kleine Insel) ---------- */
function grow4(){
  S.v=4;if(S.quest>=12)S.quest++;const key=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[oldIdx(k),v]));
  for(let i=0;i<S.diff.length;i+=2)S.diff[i]=oldIdx(S.diff[i]);S.crops=key(S.crops);S.st=key(S.st);S.rooms=S.rooms.map(oldIdx);S.homes?.forEach(h=>h.s=oldIdx(h.s));
  for(const k of Object.keys(S.stats))if(k.startsWith('fund:')){S.stats['fund:'+oldIdx(k.slice(5))]=S.stats[k];delete S.stats[k]}
  if(S.trees)S.wide=1}
