// Ich-Perspektive: laufen, springen, umsehen. Regeln und Aktionen bleiben die aus game.js.
let fp=false; const F={x:24.5,y:9,z:24.5,eye:10.5,vy:0,yaw:0,pitch:-.15,ground:false,sx:0,sz:0,swing:0,bob:0}, REACH=6.5;
const stick={id:null,x:0,y:0,cx:0,cy:0}, keys=new Set;
const PASS=new Set([B.gate,B.door,B.doorTop,B.rug,B.pic,B.kranz,B.strauss,B.chair,B.leaves,...Object.keys(ORB).map(Number)]);
function solid(x,y,z){if(y===WATER&&SWTR.has(col(x,z))&&inW(x,z))return true;const b=at(x,y,z);if(!free(b)&&!PASS.has(b))return true;return upper(x,y,z)>0||at(x,y-1,z)===B.fence}
function blocked(x,y,z){for(let a=Math.floor(x-.28);a<=Math.floor(x+.28);a++)for(let c=Math.floor(z-.28);c<=Math.floor(z+.28);c++)for(let h=Math.floor(y+.01);h<=Math.floor(y+1.65);h++)if(solid(a,h,c))return true;return false}
// Abstand vom Körper zum Block (bei Bäumen zum Stamm), in Blöcken
const MINE=3;
function gap(j){const g=S.big[idx(j.x,j.y,j.z)],b=at(j.x,j.y,j.z);if(g!=null&&SIZE[b])return Math.min(...floorOf(j.x,j.z,b,g).map(([x,z])=>gap1({x,y:j.y,z,tree:{h:SIZE[b][2]}})));return gap1(j)}
function gap1(j){const o=(a,lo,hi)=>Math.max(lo-a,a-hi,0),dx=o(pos.x,j.x,j.x+1),dz=o(pos.z,j.z,j.z+1);if(!fp)return Math.hypot(dx,dz);const top=j.y+(j.tree?j.tree.h:1);return Math.hypot(dx,dz,Math.max(j.y-(F.y+1.65),F.y-top,0))}
function mineGap(h){const t=wild(h.b)&&treeAt(h.x,h.y,h.z);return gap(t?{x:t.x,y:t.y,z:t.z,tree:t}:h)}
// Unter der Erde: mindestens `deep` Blöcke unter der natürlichen Oberfläche und von Erde umgeben oder überdeckt.
// Abgetragene Hügel zählen nicht, weil dort ringsum offen ist.
function under(x,y,z,deep=2){
  const X=Math.floor(x),Y=Math.round(y),Z=Math.floor(z);if(!inW(X,Z)||ground(X,Z).h+1-Y<deep)return false;
  for(let h=Y+1;h<H;h++)if(NATUR.has(at(X,h,Z))||at(X,h,Z)===B.sstein)return true;
  let n=0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])over:for(let k=1;k<=4;k++)for(let h=Y+1;h<Math.max(Y+2,9);h++)if(NATUR.has(at(X+a*k,h,Z+c*k))){n++;break over}   // auch die Decke einer Höhle neben dem Schacht zählt
  return n>=6}
let below=false;
function checkBelow(){const b=under(pos.x,pos.y,pos.z);if(b!==below){below=b;eyeShow();if(!b&&fp)tip('Du bist wieder oben.')}if(b&&fp&&now()>smell)sniff();return b}
// Rosenduft verrät, dass eine unentdeckte Schwarze Rose nah ist
let smell=0;
function sniff(){smell=now()+1500;
  // Je Höhle nur ein einziger Hinweis, ohne Richtung
  for(const i of CAVES)if(!S.stats['funkel:'+i]){const[X,,Z]=cellOf(i),R=CAVER.get(i);if(Math.hypot(X-F.x,Z-F.z)<R+4&&F.y<(R>5?5:CAVE+8)){S.stats['funkel:'+i]=1;smell=now()+9000;return tip('Etwas funkelt im Fels …')}}
  let d=99;for(const i of ROSES){const[x,y,z]=cellOf(i);if(W[i]===B.roseK&&!S.stats['fund:'+i])d=Math.min(d,Math.hypot(x+.5-F.x,y-F.y,z+.5-F.z))}
  if(d>7)return;smell=now()+9000;tip(d<3.5?'Der Rosenduft ist ganz stark. Gleich hier muss sie sein!':'Es duftet nach Rosen. Irgendwo hier unten …')}
function stuck(){if(!fp||!checkBelow())return false;tip('Du bist unter der Erde. Grabe oder baue dir erst einen Weg nach oben.');snd('no');return true}
const inBody=(x,y,z)=>fp&&x<F.x+.28&&x+1>F.x-.28&&z<F.z+.28&&z+1>F.z-.28&&y<F.y+1.65&&y+1>F.y+.01;

// Hand mit dem gewählten Gegenstand, hängt an der Kamera
const handM={}, held=new THREE.Mesh(new THREE.PlaneGeometry(.52,.52)), arm=grp(held); arm.visible=false; cam.add(arm); scene.add(cam);
{const a=new THREE.Mesh(new THREE.CylinderGeometry(.1,.065,1.4,14),new THREE.MeshBasicMaterial({color:'#ffd0a3',transparent:true,depthTest:false,fog:false}));a.position.set(.17,-.39,.46);a.rotation.set(.5+Math.PI/2,0,-.25);a.renderOrder=9;arm.add(a);held.renderOrder=10}
function heldMat(k){if(!handM[k]){const t=new THREE.TextureLoader().load(IC[k]);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;handM[k]=new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,fog:false,side:THREE.DoubleSide})}return handM[k]}
const clouds=grp();{const m=new THREE.MeshBasicMaterial({color:'#fff',fog:false});for(let i=0;i<14;i++){const c=grp();for(let k=0;k<5;k++){const o=new THREE.Mesh(GEO.ball,m),r=2.5+hash(i,k)*2.5;o.scale.set(r*1.3,r*.8,r);o.position.set((k-2)*3.2,hash(k,i)*1.2,hash(i,k,3)*2);c.add(o)}c.position.set(hash(i,3)*180-66,38+hash(i,4)*8,hash(i,5)*180-66);clouds.add(c)}}clouds.visible=false;scene.add(clouds);

// Von oben gibt es nur zum Bauen (samt Abbauen von selbst Gebautem) und beim Einrichten. Alles andere läuft in der Ich-Perspektive.
function birdOk(){return!!deco||tool==='build'||tool==='field'||tool==='mine'}
const builtBy=h=>{const i=idx(h.x,h.y,h.z);return W[i]!==BASE[i]&&!wild(h.b)&&!S.crops[i]};
function eyeShow(){const e=$('#eye');e.hidden=!!deco||fp&&(below||tool!=='build'&&tool!=='field');if(e.hidden)$('#eyehint').hidden=true}
function freiPlatz(Y){let best=null;for(let r=0;r<6&&!best;r++)for(let a=-r;a<=r&&!best;a++)for(let c=-r;c<=r&&!best;c++){if(Math.max(Math.abs(a),Math.abs(c))!==r)continue;const x=Math.floor(pos.x)+a+.5,z=Math.floor(pos.z)+c+.5,y=standY(x,z,Y);if(y!=null&&!blocked(x,y,z))best=[x,y,z]}return best}
// Wurde der Figur beim Bauen von oben ein Block auf den Platz gesetzt, rückt sie unbemerkt daneben oder darauf
function raus(){if(fp||deco)return;const Y=Math.round(pos.gy??pos.y);if(!blocked(pos.x,Y,pos.z))return;const b=freiPlatz(Y);if(!b)return;pos.path=null;pos.x=pos.tx=b[0];pos.z=pos.tz=b[2];pos.y=pos.gy=b[1];pos.lx=null}
function setView(on){
  if(on===fp||BF.in)return;if(LK.o)liaAus();if(BT.in)bootAus();if(SCH.in)schAus();if(on&&deco){leave();if(fp)return}fp=on;jobs.length=0;job=null;pts.clear();g=null;clearTimeout(hold);stick.id=null;stick.x=stick.y=0;keys.clear();
  if(on){ // freien Platz in der Nähe suchen
    let best=freiPlatz(Math.round(pos.y));
    if(!best){let y=9;while(y<H&&blocked(pos.x,y,pos.z))y++;best=[pos.x,y,pos.z]}
    [F.x,F.y,F.z]=best;F.eye=F.y+1.5;F.vy=0;F.base=Math.floor(F.y+.01);rise=null;F.yaw=C.yaw;F.pitch=-.15;
  }else{C.x=F.x;C.z=F.z;C.y=9;C.yaw=F.yaw;pos.path=null;pos.x=pos.tx=F.x;pos.z=pos.tz=F.z;pos.lx=null;offRoof();C.x=pos.x;C.z=pos.z;if(OPEN!=null){markDoor(OPEN);OPEN=null}}
  arm.visible=clouds.visible=on;signM.forEach(s=>s.visible=!on);document.body.classList.toggle('fp',on);$('#eye').setAttribute('aria-pressed',!on);eyeShow();fit();stickDraw();
}
const markDoor=i=>{const[x,,z]=cellOf(i);dirty.add(parcel(x,z))};
function jump(){if(BF.in)return fahrAus();if(LK.o)return liaAus();if(BT.in)return bootAus();if(SCH.in)return schAus();if(fp&&(F.ground||F.wet)){F.vy=7.4;F.ground=false;F.still=0}}

// Sich nach oben bauen: springen und den Block unter die Füße setzen. Tippt man zu früh, wartet der Block, bis man hoch genug ist.
// Im engen Schacht zählt auch ein Tipp an die Wand. Tippt man schon vor dem Landen wieder, geht es nach dem Landen weiter.
let rise=null,riseNext=0;
function buildUp(x,y,z,f){
  const b=ITEMS[sel.build]?.b,Y=F.base,air=!F.ground&&!F.wet;if(!fp||!opaque(b)||x!==Math.floor(F.x)||z!==Math.floor(F.z)||y<Y||y>Y+2||f[1]===-1)return false;
  if(air&&(rise||!free(at(x,Y,z)))){riseNext=now();return true}
  if(!air&&f[1]!==1&&y>Y+1)return false;
  if(isOrb(at(x,Y,z))){const o=orbItem(at(x,Y,z));set(x,Y,z,0);give(o,1)}   // eine Leuchtkugel am Fuß wird dabei eingesammelt
  if(!free(at(x,Y,z)))return false;
  if(!air){if(blocked(F.x,Y+1,F.z)){tip('Über dir ist zu wenig Platz. Bau zuerst einen Block über dir ab.');return true}jump()}
  rise=[x,Y,z];return true}
function riseTick(){
  if(F.ground||F.wet){F.base=Math.floor(F.y+.01);if(!rise&&riseNext){const ok=now()-riseNext<900;riseNext=0;if(ok&&tool==='build')buildUp(Math.floor(F.x),F.base,Math.floor(F.z),[0,1,0])}}
  if(!rise)return;const[x,y,z]=rise;
  if(F.y>=y+1){rise=null;place(x,y,z)}else if(F.ground&&F.vy<=0)rise=null}

// Beim Schwimmen liegt man tiefer im Wasser, und die Arme ziehen wie beim Brustschwimmen. Gibt die Augenhöhe über F.y zurück
const STILL=3, SZUG=[[0,.09,-.3,-1.02],[.28,.1,-.29,-1.08],[.6,.6,-.33,-.78],[.82,.26,-.44,-.56],[1,.09,-.3,-1.02]], SW={h:1.5,v:0,p:0,g:null};
function schwimmen(dt,q){const an=F.deep&&!F.ground;SW.h+=((an?.92:1.5)-SW.h)*Math.min(1,dt*5);const zieht=an&&q>.1&&!(F.swing>0);SW.v+=((zieht?1:0)-SW.v)*Math.min(1,dt*(zieht?6:9));if(zieht)SW.p=(SW.p+dt*.62)%1;return SW.h}
function schwArme(){const an=fp&&SW.v>.04&&!BF.in&&!LK.o&&!BT.in&&!SCH.in;arm.visible=fp&&!(an&&SW.v>.35);if(!an){if(SW.g)SW.g.visible=false;return}
  if(!SW.g){SW.g=new THREE.Group;SW.m=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,fog:false});for(const e of[-1,1]){const p=new Plain,hf=()=>'#ffd0a3';schlauch(p,[[0,0,0,.018,.012],[0,.003,.035,.05,.022],[0,.004,.1,.064,.03],[0,0,.17,.056,.032],[0,0,.225,.04,.034],[0,0,.34,.046,.044],[0,0,.6,.064,.062],[0,0,1.3,.08,.08]],hf,14,3);schlauch(p,[[-e*.045,0,.16,.02,.018],[-e*.078,.002,.115,.019,.017],[-e*.088,.002,.07,.015,.014],[-e*.088,.002,.05,.004,.004]],hf,10,3);const m=new THREE.Mesh(p.geo(),SW.m);m.renderOrder=11;m.userData.e=e;if(e<0)m.onBeforeRender=r=>r.clearDepth();SW.g.add(m)}SW.g.userData.tool=1;cam.add(SW.g)}
  let i=0;while(SZUG[i+1][0]<SW.p)i++;const A=SZUG[i],Z=SZUG[i+1],u=sm(0,1,(SW.p-A[0])/(Z[0]-A[0])),k=n=>A[n]+(Z[n]-A[n])*u,hh=Math.tan(cam.fov*Math.PI/360);SW.g.visible=true;SW.g.scale.setScalar(hh/.64);SW.m.color.setScalar(held.userData.li??1);
  for(const m of SW.g.children){const e=m.userData.e;m.position.set(e*k(1),k(2)-(1-SW.v)*.5,k(3));V.set(e*.42,-.62,.1).sub(m.position).normalize();m.quaternion.setFromUnitVectors(SZ_,V)}}
const SZ_=new THREE.Vector3(0,0,1);
function fpTick(dt){
  // Bewegung
  let mx=stick.x+(keys.has('d')||keys.has('ArrowRight'))-(keys.has('a')||keys.has('ArrowLeft')), mz=stick.y+(keys.has('s')||keys.has('ArrowDown'))-(keys.has('w')||keys.has('ArrowUp'));
  if(!$('#shade').hidden)mx=mz=0;const q=Math.hypot(mx,mz);if(q>1){mx/=q;mz/=q}
  if(BF.in||LK.o){BF.in?fahrt(dt):liaTick(dt,mx,mz);clouds.position.set(F.x-24,0,F.z-24);return fpRest(dt,0)}
  if(BT.in){bootRudern(dt,mx,mz);clouds.position.set(F.x-24,0,F.z-24);return fpRest(dt,0)}
  if(SCH.in){schaukeln(dt,mx,mz);clouds.position.set(F.x-24,0,F.z-24);return fpRest(dt,0)}
  F.wet=at(Math.floor(F.x),Math.floor(F.y+.4),Math.floor(F.z))===B.water;
  const sp=(F.wet?3.4:4.4)*(S.master.boots?1.4:1)*dt,s=Math.sin(F.yaw),c=Math.cos(F.yaw);let wx=(mx*c+mz*s)*sp,wz=(-mx*s+mz*c)*sp;
  // Auf Eis rutscht man: Die Geschwindigkeit ändert sich nur langsam
  {const e=F.ground&&at(Math.floor(F.x),Math.floor(F.y-.1),Math.floor(F.z))===B.ice,u=Math.min(1,dt*1.5);if(e){F.sx+=(wx/dt*1.25-F.sx)*u;F.sz+=(wz/dt*1.25-F.sz)*u;wx=F.sx*dt;wz=F.sz*dt;if(Math.hypot(F.sx,F.sz)<.05&&!q)wx=wz=0}else if(F.ground||F.wet){F.sx=wx/dt;F.sz=wz/dt}}const ox=F.x,oz=F.z;
  const J_=F.z>JZ0-9.5,go=(nx,nz)=>{nx=Math.min((J_?JX1:N-OFF)+SEAW,Math.max((J_?JX0:-OFF)-SEAW,nx));nz=J_?Math.min(JZ1+SEAW,Math.max(JZ0-9,nz)):Math.min(JZ0-10,Math.max(-OFF-SEAW,nz));if(!blocked(nx,F.y,nz)){F.x=nx;F.z=nz;return}
    if(F.ground||F.wet)for(let u=1;u<=(F.wet?2:1);u++){const y=Math.floor(F.y+.01)+u;if(!blocked(nx,y,nz)&&!blocked(F.x,y,F.z)){F.x=nx;F.z=nz;F.y=y;F.vy=0;return}}};
  if(wx)go(F.x+wx,F.z);if(wz)go(F.x,F.z+wz);if(wx&&F.x===ox)F.sx=0;if(wz&&F.z===oz)F.sz=0;
  // Fallen, Schwimmen
  // An der Oberfläche treibt man ruhig auf einer Höhe, statt ständig ein- und aufzutauchen
  const wy_=Math.floor(F.y+.4),top_=F.wet&&F.vy>-.5&&F.vy<2.7&&at(Math.floor(F.x),wy_+1,Math.floor(F.z))!==B.water?(wy_+.58-F.y)*6:9;
  F.vy=top_<2.6?Math.max(-.6,top_<1.2?top_:Math.min(top_,F.vy+7*dt)):F.wet?F.vy<0?Math.min(.6,F.vy+32*dt):Math.min(F.vy+7*dt,Math.max(F.vy-20*dt,F.y>0&&F.y<WTOP-1.7?2.6:1.2)):Math.max(-18,F.vy-21*dt);
  // Schwimmen: Wer im tiefen Wasser länger als 3 Sekunden stillhält, geht unter. Sobald man sich bewegt, geht es wieder nach oben
  const X_=Math.floor(F.x),Z_=Math.floor(F.z);F.deep=F.wet&&(at(X_,wy_-1,Z_)===B.water||at(X_,wy_+1,Z_)===B.water);
  if(!F.deep||q>.1)F.still=0;else if($('#shade').hidden)F.still=(F.still||0)+dt;const sinkt=F.still>STILL;
  F.vs=sinkt?Math.max(-1,(F.vs||0)-1.1*dt):0;if(sinkt){F.vy=F.vs;if(!S.stats.sinkt){S.stats.sinkt=1;tip('Du gehst unter! Beweg dich, dann kommst du wieder hoch.')}}
  let ny=F.y+F.vy*dt;F.ground=false;
  if(blocked(F.x,ny,F.z)){if(F.vy<=0){ny=Math.floor(ny+.01)+1;if(blocked(F.x,ny,F.z))ny=F.y;F.ground=true}else ny=F.y;F.vy=0}
  else if((!F.wet||sinkt)&&F.vy<=0&&F.vy>-1&&blocked(F.x,ny-.02,F.z)){ny=Math.floor(ny-.01)+1;F.ground=true;F.vy=0}   // knapp über dem Boden heißt: steht
  F.y=Math.max(1-DEEP,ny);if(blocked(F.x,F.y,F.z)){let y=Math.ceil(F.y);while(y<H&&blocked(F.x,y,F.z))y++;F.y=y}
  riseTick();
  // Der Blick folgt der Schneedecke, auch beim Hinuntergehen; nur im Sprung nicht
  if(F.ground||F.wet)F.hop=false;else if(F.vy>0)F.hop=true;
  const sy_=F.hop||F.wet?null:snowY(F.x,F.z),on_=sy_!=null&&Math.abs(sy_-F.y)<2.6;F.eye+=((on_?Math.max(F.y-1,Math.min(F.y+.6,sy_)):F.y)+schwimmen(dt,q)-F.eye)*Math.min(1,dt*(on_?11:F.ground?14:40));
  if(F.ground)checkBelow();clouds.position.set(F.x-24,0,F.z-24);fpRest(dt,q)}
function fpRest(dt,q){
  Object.assign(pos,{x:F.x,z:F.z,tx:F.x,tz:F.z,y:F.y,gy:F.y});C.x=F.x;C.z=F.z;
  if(job&&gap(job)>MINE){job=null;jobs.length=0;tip('Zu weit weg, Abbauen abgebrochen.')}
  while(!job&&jobs.length&&gap(jobs[0])>MINE)jobs.shift();
  // Türen öffnen sich von selbst
  let o=null;for(let a=-1;a<=1;a++)for(let e=-1;e<=1;e++){const x=Math.floor(F.x)+a,z=Math.floor(F.z)+e,y=Math.floor(F.y+.1);if(at(x,y,z)===B.door&&Math.hypot(x+.5-F.x,z+.5-F.z)<1.45)o=idx(x,y,z)}
  if(o!==OPEN){[o,OPEN].forEach(i=>i!=null&&markDoor(i));OPEN=o}
  // Hand
  if(job)F.swing=Math.max(F.swing,.01);if(F.swing>0){F.swing+=dt*4;if(F.swing>1)F.swing=job?.01:0}
  if(q&&F.ground)F.bob+=dt*9;const k=tool==='build'?(have(sel.build)?sel.build:null):tool==='mine'?(S.tools.pick?'pick':null):tool==='field'?(S.tools.hoe?(sel.field==='hoe'?'hoe':sel.field):null):ballNow()?'snowb':null;   // mit der Hand bleibt die Hand leer
  const[dl,...gl_]=lightAt(Math.floor(F.x),Math.floor(F.eye),Math.floor(F.z)),li=Math.min(1,dl+Math.max(...gl_)*.8);held.userData.li=li;arm.children.forEach(o=>o!==held&&o.material&&o.material.color.set('#ffd0a3').multiplyScalar(li));held.visible=!!k;if(k){held.material=heldMat(k);held.material.color.setScalar(isOrb(ITEMS[k]?.b)?1:li)}const w=Math.sin(F.swing*Math.PI),hh=Math.tan(cam.fov*Math.PI/360),hw=hh*cam.aspect;
  arm.scale.setScalar(Math.min(.55,hw));arm.position.set(Math.min(hw*.66,.66)-w*.12,-hh*.36+Math.sin(F.bob*2)*.012-w*.1,-1);arm.rotation.set(-w*.9,-.25,w*.25);schwArme();
}
function fpAim(){const c=Math.cos(F.pitch);cam.position.set(F.x,F.eye+Math.sin(F.bob*2)*.03+SW.v*.035*Math.sin(SW.p*6.283),F.z);cam.lookAt(F.x-Math.sin(F.yaw)*c,cam.position.y+Math.sin(F.pitch),F.z-Math.cos(F.yaw)*c);cam.updateMatrixWorld()}
function fpAct(px,py){if(BF.in)return;if(tool==='build'&&sel.build==='banane'&&have('banane')&&!LK.o)return bananTap(px,py);if(tool==='hand'&&(affeTap(px,py)||fahrTap(px,py)||liaTap(px,py)))return;if(LK.o)return;if(ballNow())return throwBall(px,py);
  if(tool==='hand'||tool==='weapon'){const mob=mobAt(px,py);if(mob)return hitMob(mob)}else if(tool==='mine'){const mob=mobAt(px,py);if(mob?.gift&&mob.w<.5)return wakeGift(mob)}
  // Unter der Erde im Sprung: Der Block kommt immer unter die Füße, egal wohin man tippt
  if(tool==='build'&&below&&!F.ground&&!F.wet&&buildUp(Math.floor(F.x),F.base,Math.floor(F.z),[0,1,0])){F.swing=.01;return}
  if(bootTap(px,py)||schTap(px,py))return;if(tool==='build'&&seePlant(px,py)){F.swing=.01;return}
  const p=pick(px,py);F.swing=.01;if(!p)return;const d=p.a?Math.hypot(p.a.x-F.x,p.a.z-F.z):p.h.t;if(d>REACH){if(tool==='hand'&&p.h&&!wild(p.h.b))return;return tip('Zu weit weg. Geh näher heran.')}
  if(p.h&&(tool==='mine'||tool==='hand'&&(wild(p.h.b)||at(p.h.x,p.h.y+1,p.h.z)===B.hemp))&&mineGap(p.h)>MINE)return tip('Zu weit weg. Geh bis auf 3 Blöcke heran.');act(p)}

/* Finger: links unten Laufkreuz, sonst umsehen; kurzes Tippen handelt */
const fpp=new Map;let rep=0;
function stickDraw(){const e=$('#stick'),r=e.firstElementChild;if(stick.id!=null){e.style.left=stick.cx-55+'px';e.style.top=stick.cy-55+'px';e.style.bottom='auto'}else e.removeAttribute('style');r.style.transform=`translate(${stick.x*34}px,${stick.y*34}px)`}
function fpDown(e){const w=view.clientWidth,h=view.clientHeight,r={x:ex(e),y:ey(e),sx:ex(e),sy:ey(e),t:now()};
  if(e.pointerType!=='mouse'&&stick.id==null&&r.x<w*.45&&r.y>h*.4){r.stick=1;stick.id=e.pointerId;stick.cx=r.x;stick.cy=r.y;stickDraw()}
  else{const q=pick(r.x,r.y)?.a;if(q?.r)r.info=setTimeout(()=>{if(fp&&!r.moved&&fpp.has(e.pointerId)&&Math.hypot(q.x-F.x,q.z-F.z)<=REACH&&holdAnimal(q))r.held=1},HOLD_);clearInterval(rep);if(tool!=='build')rep=setInterval(()=>{if(!fp||r.moved)return clearInterval(rep);if(now()-r.t<320)return;const p=pick(r.x,r.y);if(tool==='mine'&&p?.h&&mineGap(p.h)<=MINE&&!jobs.length&&!job){r.held=1;if(p.h.f[1]===1&&BLOOM(at(p.h.x,p.h.y+1,p.h.z))||S.crops[idx(p.h.x,p.h.y,p.h.z)])clearInterval(rep);queue(p.h)}},120);r.rep=rep}
  // Säen und Ernten: halten, dann mit dem Finger über das Feld ziehen
  if(!r.stick&&(tool==='field'||tool==='hand')){const p=pick(r.x,r.y)?.h,c=p&&S.crops[idx(p.x,p.y,p.z)];if(p&&(tool==='field'?p.b===B.farm||p.b===B.grass||p.b===B.dirt||p.b===B.snow:c&&stage(c)===2))r.hold=setTimeout(()=>{if(fp&&!r.moved&&fpp.has(e.pointerId)&&$('#shade').hidden){r.held=r.paint=1;r.seen=new Set;navigator.vibrate?.(15);fpPaint(r)}},280)}
  fpp.set(e.pointerId,r)}
function fpPaint(r){const h=pick(r.x,r.y)?.h;if(!h||h.t>REACH)return;const k=idx(h.x,h.y,h.z);if(r.seen.has(k))return;r.seen.add(k);F.swing=F.swing||.01;if(tool==='field')field(h,true);else if(S.crops[k]&&stage(S.crops[k])===2)harvest(h.x,h.y,h.z)}
function fpMove(e){const r=fpp.get(e.pointerId);if(!r)return;if(r.paint){r.x=ex(e);r.y=ey(e);return fpPaint(r)}const dx=ex(e)-r.x,dy=ey(e)-r.y;if(!r.moved&&Math.hypot(ex(e)-r.sx,ey(e)-r.sy)<9)return;r.moved=1;
  if(r.stick){let x=(ex(e)-stick.cx)/46,y=(ey(e)-stick.cy)/46;const q=Math.hypot(x,y);if(q>1){x/=q;y/=q}stick.x=x;stick.y=y;stickDraw()}
  else{F.yaw-=dx*.0062;F.pitch=Math.min(1.45,Math.max(-1.45,F.pitch-dy*.0055))}
  r.x=ex(e);r.y=ey(e)}
function fpUp(e){const r=fpp.get(e.pointerId);if(!r)return;fpp.delete(e.pointerId);clearTimeout(r.info);clearTimeout(r.hold);if(r.rep)clearInterval(r.rep);if(r.stick){stick.id=null;stick.x=stick.y=0;stickDraw()}if(fp&&e.type==='pointerup'&&!r.moved&&!r.held)fpAct(r.x,r.y)}
addEventListener('keydown',e=>{if(!fp||!$('#shade').hidden)return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(k===' '){e.preventDefault();jump()}else keys.add(k)});
addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));addEventListener('blur',()=>keys.clear());
$('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
$('#eye').onclick=()=>{eyeSeen();if(!stuck())setView(!fp);$('#eye').blur()};
