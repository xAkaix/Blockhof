// Tiere im Tiefen Wald: Rehe, Hasen, Eichhörnchen und Füchse, nachts Eulen. Reine Zierde: Sie laufen weg, lassen sich nicht fangen und werden nicht gespeichert.
const WT={deer:{n:3,see:8.5,run:5.6,go:.75,far:17,sp:[13,24]},hare:{n:3,see:5,run:5.2,go:.9,far:13,sp:[9,20]},squir:{n:4,see:4.2,run:4.2,go:1.1,far:9,sp:[7,18]},fox:{n:1,see:7,run:4.8,go:1,far:16,sp:[12,24]},
  // Schneeberge: m = Körperbau, b = Gegend, up = wie hoch das Tier springen kann
  share:{m:'hare',b:2,n:3,see:5,run:5.4,go:.9,far:13,sp:[9,20]},ibex:{m:'deer',b:2,up:3,n:3,see:7.5,run:5,go:.7,far:16,sp:[12,24]},pfox:{m:'fox',b:2,n:1,see:7,run:4.8,go:1,far:16,sp:[12,24]}};
const wtiere=[],eulen=[];let wtT=0,wtTrees=[];
const EYE_=(m,x,y,z,s=.022)=>{for(const e of[-1,1]){m.add('lo','#17110e',e*x,y,z,s*.7,s,s);m.add('lo','#ffffff',e*(x+s*.45),y+s*.4,z+s*.6,s*.28)}};
const wtAt=(a,x,z)=>{x=Math.floor(x);z=Math.floor(z);return inW(x,z)&&!old(x,z)&&GB[col(x,z)]===(WT[a.c].b||1)}, wtAir=a=>WT[a.c].b?bergAir.k:waldAir.wood;
function wtModel(c_,i){const k=WT[c_].m||c_,ibex=c_==='ibex',weiss=c_==='share'||c_==='pfox';
  const b=new Plain,h=new Plain,l=[],leg=(c,c2,x,y,z,r,L,foot)=>{const p=new Plain;p.add('ball',c,0,-L*.16,0,r*1.7,L*.27,r*1.9);p.add('taper',c2,0,-L*.66,0,r*.8,L*.62,r*.8,Math.PI);p.add('ball',foot,0,-L+.02,r*.35,r*1.05,r*.8,r*1.5);l.push([p,x,y,z])};let nk=null,neck=[0,0,0],tail=null,tp=null;
  if(k==='deer'){const stag=!ibex&&i%3===0,c=ibex?['#8a7563','#9a8573','#7d6a5a'][i%3]:stag?'#96603a':'#b0744a',d=ibex?'#4f4339':'#7d4e2f',w=ibex?'#d9cdbd':'#f0e0c4';
    b.add('ball',c,0,.93,0,.2,.23,.46);b.add('ball',c,0,.95,.28,.19,.25,.24,-.2);b.add('ball',c,0,.95,-.3,.205,.24,.24);b.add('ball',w,0,.82,-.02,.15,.15,.36);b.add('ball',w,0,.95,-.47,.13,.15,.09);nk=new Plain;nk.add('ball',c,0,.18,.11,.105,.32,.13,.55);nk.add('ball',w,0,.1,.16,.07,.22,.09,.55);
    if(ibex)b.add('ball',c,0,1.0,.05,.22,.2,.4);if(!stag&&!ibex)for(let q=0;q<14;q++){const e=q%2?1:-1,z=-.38+.055*q;b.add('lo','#f5e8d0',e*(.165+.02*Math.sin(q)),1.02+.05*Math.sin(q*2.3),z,.02,.022,.028)}
    neck=[0,.4,.24];h.add('ball',c,0,.05,.06,.1,.105,.14);h.add('ball',c,0,0,.19,.062,.062,.12,.12);h.add('ball',w,0,-.035,.17,.052,.04,.11,.12);h.add('lo','#221a18',0,.012,.305,.034,.028,.026);EYE_(h,.078,.075,.13,.024);
    if(ibex){h.add('cone',d,0,-.13,.13,.035,.16,.035,Math.PI);const n=i%3===1?4:7;for(const e of[-1,1])for(let q=0;q<n;q++){const a=q*.27;h.add('lo',q%2?'#6d5d4d':'#857361',e*(.05+q*.014),.12+.42*Math.sin(a),-.02-.42*(1-Math.cos(a)),.045-.004*q,.06,.045-.004*q,-a)}}
    for(const e of[-1,1]){h.add('ball',c,e*.15,.14,-.01,.11,.03,.055,0,e*.55,e*.35);h.add('ball','#e8c9ae',e*.155,.147,.012,.08,.02,.035,0,e*.55,e*.35);if(stag){const a=(x,y,z,L,r,rx,rz)=>h.add('taper','#d8c3a0',e*x,y,z,r,L,r,rx,e*rz);a(.08,.27,-.03,.32,.021,-.3,-.35);a(.17,.5,-.07,.3,.017,.05,-.5);a(.13,.37,.05,.2,.014,.9,-.2);a(.2,.52,.03,.17,.012,.8,-.3);a(.24,.68,-.06,.16,.011,.1,.15)}}
    for(const z of[.3,-.33])for(const e of[-1,1])leg(c,d,e*.11,.84,z,.045,.84,'#2b211d');tail=new Plain;tail.add('ball',c,0,-.05,-.03,.045,.1,.035);tail.add('ball','#ffffff',0,-.06,-.012,.038,.09,.03);tp=[0,1.04,-.53]}
  if(k==='hare'){const c=weiss?['#f7fafd','#eef3f8','#fbfcfe'][i%3]:['#a58560','#8f7352','#b8976e'][i%3],w=weiss?'#ffffff':'#efe3cf';b.add('ball',c,0,.17,-.05,.1,.115,.16,-.12);b.add('ball',c,0,.17,.08,.078,.095,.1);b.add('ball',w,0,.12,.03,.07,.07,.13);for(const e of[-1,1])b.add('ball',c,e*.075,.12,-.1,.05,.09,.09);b.add('ball','#ffffff',0,.2,-.21,.045,.05,.04);
    neck=[0,.27,.15];h.add('ball',c,0,.02,.02,.066,.068,.085);h.add('ball',w,0,-.012,.075,.038,.035,.035);h.add('lo','#e79a93',0,.006,.108,.012,.01,.01);EYE_(h,.055,.035,.045,.016);for(const e of[-1,1]){h.add('ball',c,e*.035,.17,-.03,.026,.115,.017,-.2,-e*.14);h.add('ball','#e9b6a4',e*.035,.17,-.018,.015,.09,.012,-.2,-e*.14);h.add('lo','#3a2b22',e*.05,.27,-.052,.016,.02,.012)}
    for(const z of[.1,-.1])for(const e of[-1,1])leg(c,z>0?c:w,e*.05,z>0?.12:.1,z,z>0?.017:.024,z>0?.12:.1,w)}
  if(k==='fox'){const c=weiss?'#eef3f8':'#dd7434',w=weiss?'#ffffff':'#fbefe0',d=weiss?'#8d98a6':'#33241f';b.add('ball',c,0,.4,0,.12,.13,.3);b.add('ball',c,0,.41,.19,.115,.13,.14);b.add('ball',w,0,.35,.26,.08,.11,.08);b.add('ball',c,0,.41,-.2,.115,.12,.13);
    neck=[0,.53,.33];h.add('ball',c,0,.02,.02,.1,.092,.1);h.add('cone',c,0,-.005,.15,.058,.17,.05,1.5708);h.add('cone',w,0,-.028,.13,.055,.16,.04,1.5708);for(const e of[-1,1]){h.add('ball',w,e*.062,-.015,.06,.045,.05,.05);h.add('cone',c,e*.062,.13,-.01,.042,.12,.026,0,-e*.18);h.add('cone',d,e*.068,.163,-.012,.024,.06,.02,0,-e*.18);h.add('cone','#f3d3bb',e*.06,.12,.008,.026,.08,.014,0,-e*.18)}h.add('lo',d,0,.005,.24,.02,.018,.018);EYE_(h,.052,.04,.085,.018);
    for(const z of[.2,-.2])for(const e of[-1,1])leg(c,d,e*.065,.34,z,.027,.34,d);tail=new Plain;tail.add('ball',c,0,-.03,-.16,.075,.075,.19,-.25);tail.add('ball',c,0,-.075,-.3,.085,.085,.16,-.2);tail.add('ball',w,0,-.105,-.42,.06,.06,.1,-.2);tp=[0,.44,-.28]}
  if(k==='squir'){const c=['#b9552b','#a34a28','#7a4a34'][i%3],w='#f8ead6';b.add('ball',c,0,.13,-.01,.062,.095,.068,.25);b.add('ball',w,0,.125,.035,.04,.075,.04,.2);for(const e of[-1,1]){b.add('ball',c,e*.052,.07,-.015,.032,.055,.06);b.add('lo',c,e*.045,.012,.045,.018,.012,.045);b.add('ball',c,e*.045,.155,.055,.014,.045,.016,1)}
    neck=[0,.235,.035];h.add('ball',c,0,.02,.015,.05,.048,.055);h.add('ball',w,0,-.005,.05,.028,.024,.03);h.add('lo','#2a1c18',0,.01,.078,.008);EYE_(h,.038,.03,.042,.014);for(const e of[-1,1]){h.add('ball',c,e*.032,.075,-.005,.013,.03,.01,0,-e*.2);h.add('blade',c,e*.038,.115,-.008,.009,.05,.009,0,-e*.2)}
    tail=new Plain;for(const[y,z,s]of[[.02,-.03,.04],[.09,-.085,.055],[.18,-.105,.062],[.27,-.085,.06],[.33,-.035,.045]])tail.add('ball',c,0,y,z,s*.75,s*1.15,s);tail.add('ball','#d98a56',0,.2,-.14,.03,.11,.03);tp=[0,.05,-.05]}
  const M=o=>{const q=new THREE.Mesh(o.geo(),matP);q.castShadow=true;return q},m=grp(M(b)),H=M(h);H.position.set(...neck);let K=null;if(nk){K=grp(M(nk),H);K.position.set(0,1.02,.36);m.add(K)}else m.add(H);const L=l.map(([p,x,y,z])=>{const q=M(p);q.position.set(x,y,z);m.add(q);return q});let T_=null;if(tail){T_=M(tail);T_.position.set(...tp);m.add(T_)}
  m.rotation.order='YXZ';H.rotation.order='YXZ';m.visible=false;scene.add(m);return{k,c:c_,m,H,K,L,T:T_,on:false,x:0,y:0,z:0,yaw:0,v:0,t:0,w:0,i:Math.random()*9,ph:'rest',s:(k==='squir'?1.35:k==='hare'?1.3:1)*(.92+.18*hash(i,7))}}
const wtFree=b=>free(b)&&b!==B.water||b===B.leaves;
// Standhöhe an einer Stelle, ausgehend von der Höhe y; null = hier kann kein Tier laufen
function wtY(x,z,y,up=1){const X=Math.floor(x),Z=Math.floor(z);if(!inW(X,Z))return null;for(let h=Math.floor(y+.3)+up;h>=y-2.5;h--){const u=at(X,h-1,Z);if(wtFree(at(X,h,Z))&&wtFree(at(X,h+1,Z))&&!free(u)&&!wild(u)&&u!==B.fence&&u!==B.gate)return h}return null}
const wtNear=(x,z,d)=>wtTrees.some(t=>Math.hypot(t.x+.5-x,t.z+.5-z)<d+(t.h>9?1.2:0));
const wtOwn=(x,z)=>owned(Math.floor(x),Math.floor(z));
function wtSpawn(a){const c=WT[a.c];for(let n=0;n<6;n++){let w=Math.random()*6.3,r=c.sp[0]+Math.random()*(c.sp[1]-c.sp[0]);const mate=a.k==='deer'&&wtiere.find(o=>o!==a&&o.c===a.c&&o.on);let x=F.x+Math.sin(w)*r,z=F.z+Math.cos(w)*r;if(mate){x=mate.x+(Math.random()-.5)*5;z=mate.z+(Math.random()-.5)*5}
    const d=Math.hypot(x-F.x,z-F.z),front=((x-F.x)*-Math.sin(F.yaw)+(z-F.z)*-Math.cos(F.yaw))/d;if(a.seen&&front>.55&&d<17||!wtAt(a,x,z)||wtOwn(x,z)||wtNear(x,z,1))continue;const X=Math.floor(x),Z=Math.floor(z),y=GH[col(X,Z)]+1;if(topOf(X,Z)!==y-1||![B.grass,B.snow].includes(at(X,y-1,Z)))continue;
    Object.assign(a,{x,y,z,on:true,seen:true,ph:'rest',t:0,w:1+Math.random()*5,v:0,yaw:Math.random()*6.3,flee:0});a.m.visible=true;return}}
function wtMove(a,v,dt){ // geht in Blickrichtung, weicht Stämmen, Wasser und Stufen aus
  for(const o of[0,.5,-.5,1,-1,1.7,-1.7]){const w=a.yaw+o,q=a.k==='deer'?.55:.25,x=a.x+Math.sin(w)*v*dt,z=a.z+Math.cos(w)*v*dt,X=x+Math.sin(w)*q,Z=z+Math.cos(w)*q,U=WT[a.c].up||1,y=wtY(X,Z,a.y,U),y0=wtY(x,z,a.y,U);if(y==null||y0==null||!wtAt(a,X,Z)||wtOwn(X,Z)&&!wtOwn(a.x,a.z)||wtNear(X,Z,a.k==='deer'?.75:.45)&&!a.tree)continue;
    a.yaw+=Math.max(-7*dt,Math.min(7*dt,o))+(o?Math.sign(o)*dt:0);a.x=x;a.z=z;a.gy=y0;return true}a.yaw+=dt*4;return false}
function tierTick(dt,t){
  const near=fp&&!below&&!deco&&Math.max(waldAir.wood,bergAir.k)>.05;if(!wtiere.length){if(!near)return;for(const k in WT)for(let i=0;i<WT[k].n;i++)wtiere.push(wtModel(k,i));for(let i=0;i<2;i++)eulen.push(newOwl(i))}
  if((wtT-=dt)<=0){wtT=.8;wtTrees=near?S.trees.filter(t=>Math.abs(t.x-F.x)<30&&Math.abs(t.z-F.z)<30):[]}
  for(const a of wtiere){const m=a.m,c=WT[a.c],near=fp&&!below&&!deco&&wtAir(a)>.05;let d=Math.hypot(a.x-F.x,a.z-F.z);
    if(a.on&&(!near&&d>12||!fp||below||d>31||a.k==='squir'&&sky.night&&d>12||d>9&&wtOwn(a.x,a.z))){a.on=m.visible=false}
    if(!a.on){if(near&&!(a.k==='squir'&&sky.night)&&Math.random()<dt*1.6)wtSpawn(a);if(!a.on)continue;d=Math.hypot(a.x-F.x,a.z-F.z)}
    a.t+=dt;a.i+=dt;let look=0,nod=0,want=0;
    if(a.ph==='climb'){ // Eichhörnchen flitzt am Stamm hinauf und verschwindet in der Krone
      a.y+=dt*2.6;a.ang+=dt*1.1;const R=a.tree.h>9?1.25:.34;a.x=a.tree.x+.5+Math.cos(a.ang)*R;a.z=a.tree.z+.5+Math.sin(a.ang)*R;m.position.set(a.x,a.y,a.z);m.rotation.set(-1.45,Math.atan2(a.tree.x+.5-a.x,a.tree.z+.5-a.z),Math.sin(a.i*22)*.12);if(a.T)a.T.rotation.x=-.9+Math.sin(a.i*18)*.12;a.H.rotation.set(.5,0,0);if(a.y>a.tree.y+Math.min(5,a.tree.h-.4)){a.on=m.visible=false;a.tree=null}continue}
    const fear=d<c.see&&Math.abs(F.y-a.y)<5;
    if(fear&&a.ph!=='run'){if(a.ph!=='alert'){a.ph='alert';a.t=0;a.w=a.k==='deer'?.55+Math.random()*.3:.15+Math.random()*.3;for(const o of wtiere)if(o!==a&&a.k==='deer'&&o.c===a.c&&o.on&&o.ph!=='run'&&o.ph!=='alert'){o.ph='alert';o.t=0;o.w=.7+Math.random()*.4}}}   // ein Reh warnt die anderen
    if(a.ph==='alert'){look=1;if(a.t>a.w){a.ph='run';a.t=0;a.yaw=Math.atan2(a.x-F.x,a.z-F.z)+(Math.random()-.5)*1.1;if(a.k==='squir'){a.tree=wtTrees.filter(t=>Math.hypot(t.x-a.x,t.z-a.z)<12).sort((p,q)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(q.x-a.x,q.z-a.z))[0]||null}}}
    else if(a.ph==='run'){want=c.run;
      if(a.tree){const u=a.tree.x+.5-a.x,v=a.tree.z+.5-a.z;let e=Math.atan2(u,v)-a.yaw;a.yaw+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*9);if(Math.hypot(u,v)<(a.tree.h>9?1.75:.75)){a.ph='climb';a.ang=Math.atan2(-v,-u);a.v=0;continue}if(a.t>5)a.tree=null}
      else{let e=Math.atan2(a.x-F.x,a.z-F.z)+(a.k==='hare'?Math.sin(a.i*3.4)*1.1:Math.sin(a.i*1.1)*.4)-a.yaw;a.yaw+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*2.4)}
      if(d>c.far&&a.t>1.2){a.ph='alert2';a.t=0;a.w=1.5+Math.random()*2}}
    else if(a.ph==='alert2'){look=.8;if(a.t>a.w){a.ph='rest';a.t=0;a.w=3+Math.random()*5}}
    else if(a.ph==='rest'){nod=sm(.2,.9,a.t)*sm(0,.6,a.w-a.t);if(a.t>a.w){a.t=0;if(Math.random()<.65){a.ph='go';a.w=1.2+Math.random()*3;a.yaw+=(Math.random()-.5)*2.4;const o=a.k==='deer'&&wtiere.find(o=>o!==a&&o.c===a.c&&o.on);if(o&&Math.hypot(o.x-a.x,o.z-a.z)>6)a.yaw=Math.atan2(o.x-a.x,o.z-a.z)}else{a.ph='alert2';a.w=1+Math.random()*2.5}}}
    else if(a.ph==='go'){want=c.go;if(a.t>a.w){a.ph='rest';a.t=0;a.w=2+Math.random()*6}}
    a.v+=(want-a.v)*Math.min(1,dt*(want>2?6:4));a.gy=null;if(a.v>.05)wtMove(a,a.v,dt);const g=a.gy??wtY(a.x,a.z,a.y,c.up||1);if(g==null){a.on=m.visible=false;continue}a.y+=(g-a.y)*Math.min(1,dt*(g>a.y?13:9));
    // Bewegung: Schritt, Galopp mit Sprüngen, Hoppeln
    const hop=a.k==='hare'||a.k==='squir',run=a.v>2.2,f=hop?(run?2.9:1.7):run?2.05:a.v*1.25,on=a.v>.08;a.p=(a.p||0)+dt*(on?f:0);if(!on)a.p=Math.round(a.p);const u=a.p%1,s=Math.sin(u*6.2832);let lift=0,pitch=0;
    if(on&&(hop||run)){lift=Math.abs(Math.sin(u*Math.PI))*(a.k==='deer'?.34:a.k==='fox'?.13:run?.17:.1);pitch=Math.cos(u*Math.PI*2)*(a.k==='deer'?.13:.2);a.L.forEach((q,i)=>q.rotation.x=(i<2?-1:1)*Math.cos(u*6.2832+(i%2)*.4)*(hop?.75:.8))}else a.L.forEach((q,i)=>q.rotation.x=on?Math.sin(u*6.2832+(i===0||i===3?0:Math.PI))*.42:q.rotation.x*(1-Math.min(1,dt*9)));
    const up=a.k==='hare'&&look&&!on;a.up=(a.up||0)+((up?1:0)-(a.up||0))*Math.min(1,dt*8);   // der Hase macht Männchen
    {const s=snowY(a.x,a.z),v=s!=null&&Math.abs(s-g)<1?s-g:0;a.dy=(a.dy||0)+(v-(a.dy||0))*Math.min(1,dt*9)}
    m.position.set(a.x,a.y+a.dy+lift,a.z);m.rotation.set(-pitch-a.up*.65,a.yaw,0);m.scale.setScalar(a.s*(1+(on?0:Math.sin(a.i*2.2)*.006)));
    let hy=0;if(look){hy=Math.atan2(F.x-a.x,F.z-a.z)-a.yaw;hy=Math.max(-1.3,Math.min(1.3,Math.atan2(Math.sin(hy),Math.cos(hy))))}else if(!on)hy=Math.sin(a.i*.5)*.35*(1-nod);a.hy=(a.hy||0)+(hy-(a.hy||0))*Math.min(1,dt*7);a.nd=(a.nd||0)+(nod-(a.nd||0))*Math.min(1,dt*5);
    const gr=a.k==='fox'?.5:.35;a.H.rotation.set(a.nd*(a.K?-.65:gr*1.15)+a.up*.6+(a.nd>.5?Math.sin(a.i*6)*.05:0),a.hy,0);
    if(a.K){const q=1+a.nd*.5;a.K.rotation.x=a.nd*2.15;a.K.children[0].scale.set(1,q,q);a.H.position.set(0,.4*q,.24*q)}   // das Reh senkt den Hals zum Fressen
    if(a.T)a.T.rotation.set(a.k==='deer'?(run||look?2.2:.1+Math.max(0,Math.sin(a.i*5))*.25):a.k==='squir'?Math.sin(a.i*3)*.1-(on?.7:0):Math.sin(a.i*2)*.1+(on?.25:-.35),a.k==='fox'?Math.sin(a.i*1.7)*.3:0,0)}
  for(const o of eulen)owlTick(o,dt,near)}

/* ---------- Eulen: sitzen nachts auf einem Ast und schauen dir nach ---------- */
function newOwl(k){const c=k?'#8f6d4c':'#a78a66',d=k?'#6b4e35':'#7f6447',w='#eadcc0',b=new Plain,h=new Plain;
  b.add('ball',c,0,.2,0,.15,.21,.14);b.add('ball',w,0,.18,.06,.11,.16,.1);for(let i=0;i<9;i++)b.add('lo',d,(i%3-1)*.05,.1+(i/3|0)*.075,.155-.02*Math.abs(i%3-1),.012,.02,.01);b.add('ball',d,0,.03,-.09,.06,.12,.03,.4);for(const e of[-1,1])for(let i=0;i<3;i++)b.add('lo','#e0a23c',e*.05+(i-1)*.02,.0,.08,.01,.014,.03);
  b.add('taper','#6e4c33',0,-.04,0,.05,1.3,.05,0,1.5708);h.add('ball',c,0,.09,0,.145,.125,.125);
  for(const e of[-1,1]){h.add('ball',w,e*.062,.09,.085,.066,.07,.04);const g=h.glow;h.glow=[.75,.55,.12,0];h.add('lo','#ffc832',e*.06,.095,.115,.04,.04,.02);h.glow=g;h.add('lo','#120d0b',e*.06,.095,.13,.021,.023,.012);h.add('cone',d,e*.1,.21,.01,.032,.1,.025,0,-e*.35)}h.add('cone','#e0a23c',0,.06,.13,.02,.05,.022,2.7);
  const wing=e=>{const q=new Plain;q.add('ball',c,e*.02,-.1,0,.04,.17,.1);q.add('ball',d,e*.025,-.19,-.03,.03,.11,.07);return q},M=(o,x,y,z)=>{const q=new THREE.Mesh(o.geo(),matP);q.castShadow=true;q.position.set(x,y,z);return q},H=M(h,0,.36,0),L=M(wing(-1),-.135,.29,0),R=M(wing(1),.135,.29,0),m=grp(M(b,0,0,0),H,L,R);m.visible=false;m.scale.setScalar(1.15);scene.add(m);return{m,H,L,R,on:false,i:Math.random()*9,fly:0}}
function owlTick(o,dt,near){const m=o.m;let d=Math.hypot(o.x-F.x,o.z-F.z);if(o.on&&(!near||d>28||!S.trees.includes(o.t)||!sky.night&&!o.fly&&d>9)){o.on=m.visible=false}
  if(!o.on){if(!near||!sky.night||Math.random()>dt*1.5)return;const l=wtTrees.filter(t=>{const q=Math.hypot(t.x-F.x,t.z-F.z);return q>6&&q<16&&t.h>=4&&(t.h>9||treeKind(t)!==1||bio(t.x,t.z)===1)&&waldAt(t.x,t.z)&&!eulen.some(e=>e!==o&&e.on&&Math.hypot(e.x-t.x,e.z-t.z)<8)}),t=l[Math.random()*l.length|0];if(!t)return;const big=t.h>9,a=Math.atan2(F.x-t.x-.5,F.z-t.z-.5)+(Math.random()-.5),q=big?1.35:.55;Object.assign(o,{t,x:t.x+.5+Math.sin(a)*q,z:t.z+.5+Math.cos(a)*q,y:t.y+(big?3.4:1.75),yaw:a,on:true,fly:0});m.children[0].visible=true;m.visible=true;d=9}
  o.i+=dt;if(!o.fly&&d<3.4)o.fly=.01;
  if(o.fly){o.fly+=dt;const a=Math.atan2(o.x-F.x,o.z-F.z);o.yaw+=Math.atan2(Math.sin(a-o.yaw),Math.cos(a-o.yaw))*Math.min(1,dt*5);o.x+=Math.sin(o.yaw)*dt*4.2;o.z+=Math.cos(o.yaw)*dt*4.2;o.y+=dt*2.1;const f=Math.sin(o.i*13);o.L.rotation.z=-1.5+f*.8;o.R.rotation.z=1.5-f*.8;o.L.scale.set(1,2.1,1.5);o.R.scale.set(1,2.1,1.5);m.position.set(o.x,o.y+f*.05,o.z);m.rotation.set(.5,o.yaw,0,'YXZ');if(o.fly>4)o.on=m.visible=false;return}
  o.L.rotation.z=o.R.rotation.z=0;o.L.scale.set(1,1,1);o.R.scale.set(1,1,1);let e=Math.atan2(F.x-o.x,F.z-o.z)-o.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.sin(o.i*.35)>.55)e=Math.sin(o.i*.8)*1.6;o.h=(o.h||0)+(Math.max(-2.4,Math.min(2.4,e))-(o.h||0))*Math.min(1,dt*3.5);o.H.rotation.set(0,o.h,Math.sin(o.i*.6)>.8?.35:0);m.position.set(o.x,o.y,o.z);m.rotation.set(0,o.yaw,0)}
