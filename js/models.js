// Runde Modelle: Bäume, Pflanzen, Blumen, Maschinen. Nur Farben, keine Texturen.
const GEO={ball:new THREE.SphereGeometry(1,14,10),lo:new THREE.SphereGeometry(1,8,6),cyl:new THREE.CylinderGeometry(1,1,1,20),taper:new THREE.CylinderGeometry(.72,1,1,10),cone:new THREE.ConeGeometry(1,1,12),blade:new THREE.ConeGeometry(1,1,4)};
// Hausformen mit Giebel nach vorn, Tiefe 1: Umriss als Punkte von unten links nach oben und zurück
const house=l=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(l.map(p=>new THREE.Vector2(...p))),{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.setIndex([...Array(g.attributes.position.count).keys()]);return g};
GEO.box=new THREE.BoxGeometry(1,1,1);
GEO.barn=house([[-2.15,0],[2.15,0],[2.15,2.55],[1.5,3.85],[0,4.6],[-1.5,3.85],[-2.15,2.55]]);
GEO.coop=house([[-1.15,.45],[1.15,.45],[1.15,1.75],[0,2.65],[-1.15,1.75]]);
const _c=new THREE.Color,_m=new THREE.Matrix4,_q=new THREE.Quaternion,_e=new THREE.Euler,_v=new THREE.Vector3,_s=new THREE.Vector3,_p=new THREE.Vector3;
class Plain extends Mesh_ {
  // Form k, Farbe, Mitte, Größe, Drehung; Unterseiten werden etwas dunkler gemalt
  add(k,col,x,y,z,sx,sy=sx,sz=sx,rx=0,rz=0,ry=0){
    const g=GEO[k],P=g.attributes.position,Q=g.attributes.normal,b=this.p.length/3;_c.set(col);_q.setFromEuler(_e.set(rx,ry,rz));
    for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i);_v.set(_v.x*sx,_v.y*sy,_v.z*sz).applyQuaternion(_q);this.p.push(_v.x+x,_v.y+y,_v.z+z);
      _v.fromBufferAttribute(Q,i);_v.set(_v.x/sx,_v.y/sy,_v.z/sz).normalize().applyQuaternion(_q);this.n.push(_v.x,_v.y,_v.z);const l=.87+.13*_v.y;this.c.push(_c.r*l,_c.g*l,_c.b*l);this.u.push(0,0);this.lit.push(this.sky,this.glow[0],this.glow[1],this.glow[2]);this.rn.push(this.glow[3]||0)}
    for(const i of g.index.array)this.i.push(i+b);return this}
}
const GREEN=['#6fb84e','#7cc257','#62ad4a','#8acb5d'];
function treeModel(m,t){
  const x=t.x+.5,z=t.z+.5,y=t.y,h=t.h,r=hash(t.x,t.z,5),bi=old(t.x,t.z)?0:bio(t.x,t.z),kind=bi===2?1:bi===4||bi===8?0:bi===6?4:bi===1&&r<.75?1:r<.42?0:r<.66?1:r<.84?2:3,a0=hash(t.z,t.x)*6,g=(bi===8?['#e8953f','#d9703a','#f0b840','#cf5f3c']:bi===4?['#f7a8c4','#f9bcd2','#f394b6','#fccbdc']:GREEN)[hash(t.x,t.z,9)*4|0];
  if(kind===4){ // Riesenpilz
    const c=['#e0604c','#c98ac0','#e8953f'][r*3|0],T=y+h+.3;m.add('taper','#f6ead2',x,y+h*.5,z,.42,h+.6,.42);m.add('ball','#ead9ba',x,T-.1,z,1.7,.35,1.7);m.add('ball',c,x,T+.35,z,2.2,1.15,2.2);
    for(let i=0;i<7;i++){const a=a0+i*.9,q=i%2?1.55:.8;m.add('lo','#fff6e2',x+Math.cos(a)*q,T+.35+1.15*Math.sqrt(Math.max(0,1-(q/2.2)**2)),z+Math.sin(a)*q,.26,.1,.26)}return}
  if(kind===1){ // Tanne
    m.add('taper','#94643f',x,y+.8,z,.24,1.8,.24);const H=h+2.6;
    for(let i=0;i<4;i++){const f=i/4,R=1.85*(1-f*.68);m.add('cone',['#3f8a5a','#479563','#51a06c','#5dac76'][i],x,y+.9+f*H*.8+.9,z,R,1.95,R,0,0,i*.4)}return}
  const bark=kind===2?'#f1ebe0':'#9c6b45',top=y+h;
  m.add('taper',bark,x,y+h*.5,z,.27,h+.4,.27);m.add('cone',bark,x,y+.18,z,.5,.5,.5);
  if(kind===2)for(let i=0;i<4;i++)m.add('lo','#6b5a50',x+Math.cos(i*2.1+a0)*.2,y+.5+i*.55,z+Math.sin(i*2.1+a0)*.2,.1,.05,.1);
  else for(const s of[0,2.4])m.add('taper',bark,x+Math.cos(a0+s)*.45,top-.75,z+Math.sin(a0+s)*.45,.1,1.3,.1,Math.sin(a0+s)*.8,-Math.cos(a0+s)*.8);
  const col=kind===2?'#a8d56b':g,L=new THREE.Color(col).offsetHSL(0,.02,.05).getStyle(),D=new THREE.Color(col).offsetHSL(0,0,-.05).getStyle();
  if(kind===2){m.add('ball',D,x,top+.1,z,1.35,1.2,1.35);m.add('ball',col,x+.3,top+1,z-.2,1.15,1.15,1.15);m.add('ball',L,x-.2,top+1.8,z+.15,.8,.85,.8);for(let i=0;i<3;i++)m.add('ball',col,x+Math.cos(a0+i*2.1)*.95,top+.3,z+Math.sin(a0+i*2.1)*.95,.8,.75,.8);return}
  m.add('ball',col,x,top+.45,z,1.6,1.4,1.6);for(let i=0;i<5;i++){const a=a0+i*1.257,q=.95+hash(t.x,i,t.z)*.3;m.add('ball',i%2?col:D,x+Math.cos(a)*1.15,top+.05+(i%2)*.35,z+Math.sin(a)*1.15,q,q*.86,q)}
  m.add('ball',L,x+Math.cos(a0)*.35,top+1.35,z+Math.sin(a0)*.35,1.05,.9,1.05);
  if(kind===3)for(let i=0;i<9;i++){const a=a0+i*.7;m.add('lo','#ee5a4a',x+Math.cos(a)*(1.95-(i%3)*.25),top+.05+(i%3)*.5,z+Math.sin(a)*(1.95-(i%3)*.25),.17)}
}
function flora(m,b,x,y,z){
  const r=hash(x,z,3),X=x+.3+r*.4,Z=z+.3+hash(z,x,4)*.4;
  if(b===B.tuft){for(let i=0;i<5;i++){const a=i*1.26+r*6;m.add('blade',i%2?'#8fd05f':'#70b84a',X+Math.cos(a)*.13,y+.17,Z+Math.sin(a)*.13,.05,.36+.12*(i%3),.05,Math.sin(a)*.35,-Math.cos(a)*.35)}return}
  if(b===B.hemp){   // Vogelhanf: hohe Stängel mit schmalen Blättern und Samenständen
    for(let i=0;i<3;i++){const a=i*2.09+r*6,x0=X+Math.cos(a)*.13,z0=Z+Math.sin(a)*.13,t=.95+.2*hash(x,i,z);m.add('cyl','#8aa84a',x0,y+t/2,z0,.024,t,.024);
      for(let k=0;k<4;k++){const w=a+k*1.9,h=y+t*(.3+k*.17);m.add('lo',k%2?'#5f9e4c':'#79b559',x0+Math.cos(w)*.12,h,z0+Math.sin(w)*.12,.2,.025,.065,0,.4,-w)}
      m.add('lo','#b9a852',x0,y+t,z0,.06,.13,.06);m.add('lo','#d8c873',x0,y+t+.11,z0,.038,.08,.038)}return}
  if(b>=B.roseR&&b<=B.roseK){   // Rose: Stiel mit Blättern, außen Blütenblätter, innen eine gedrehte Knospe
    const[c1,c2,c3]=[['#c03230','#df4a45','#f0716b'],['#ec86aa','#f79cbc','#ffc4d6'],['#e6dfd4','#f8f3ea','#ffffff'],['#eeb02c','#ffcb3d','#ffe07a'],['#2a2036','#3d2f50','#6d5296']][b-B.roseR],h=y+.46;
    m.add('cyl','#4f9a48',X,y+.22,Z,.028,.46,.028);for(const s of[0,2.6])m.add('lo','#5fae52',X+Math.cos(r*6+s)*.11,y+.15+s*.04,Z+Math.sin(r*6+s)*.11,.11,.03,.07,0,.4);
    const gl=m.glow,sk=m.sky;if(b===B.roseK){m.glow=[1.1,.8,1.5];m.sky=Math.max(sk,.6)}
    for(let i=0;i<5;i++){const a=i*1.257+r*6;m.add('lo',c1,X+Math.cos(a)*.1,h,Z+Math.sin(a)*.1,.105,.085,.105)}
    for(let i=0;i<3;i++){const a=i*2.094+r*9;m.add('lo',c2,X+Math.cos(a)*.05,h+.055,Z+Math.sin(a)*.05,.08,.085,.08)}
    m.add('lo',c3,X,h+.11,Z,.055,.06,.055);m.glow=gl;m.sky=sk;return}
  if(b===B.shroom){for(const[a,c,q]of[[0,0,1],[.2,.12,.6]]){m.add('taper','#f6ead2',X+a,y+.13*q,Z+c,.06*q,.28*q,.06*q);m.add('ball','#e0604c',X+a,y+.27*q,Z+c,.17*q,.12*q,.17*q);for(let i=0;i<3;i++)m.add('lo','#fff6e2',X+a+Math.cos(i*2.1)*.09*q,y+.36*q,Z+c+Math.sin(i*2.1)*.09*q,.03*q)}return}
  const c=b===B.flower?'#ee5a4a':b===B.flowerY?'#ffcb3d':'#4f86e8';m.add('cyl','#6db84a',X,y+.2,Z,.025,.42,.025);m.add('lo','#7cc257',X+.1,y+.1,Z,.12,.03,.06,0,.4);
  for(let i=0;i<5;i++)m.add('lo',c,X+Math.cos(i*1.257)*.12,y+.44,Z+Math.sin(i*1.257)*.12,.1,.05,.1);m.add('lo','#fff1c4',X,y+.47,Z,.075,.06,.075);
}
function saplingModel(m,x,y,z){m.add('cyl','#9c6b45',x+.5,y+.25,z+.5,.05,.5,.05);m.add('lo','#7cc257',x+.5,y+.62,z+.5,.27,.24,.27);m.add('lo','#93d36b',x+.6,y+.8,z+.45,.16)}
function cropModel(m,c,s,x,y,z){
  const q=[.4,.72,1][s],G='#6db84a',H='#93d36b',spots=[[.25,.25],[.75,.3],[.3,.75],[.72,.72]],j=i=>(hash(x+i,z,y)-.5)*.12;
  if(c==='wheat')spots.concat([[.5,.5]]).forEach(([a,b],i)=>{const X=x+a+j(i),Z=z+b+j(i+3),h=.78*q,k=s>1?'#e3b548':'#93cc5c';m.add('cyl',k,X,y+h/2,Z,.022,h,.022,0,j(i));if(s>1){m.add('lo','#f9d264',X,y+h+.04,Z,.075,.19,.075);m.add('lo','#ffe290',X+.03,y+h+.16,Z,.05,.1,.05)}else m.add('blade',H,X+.05,y+h*.6,Z,.05,h*.8,.03,0,-.4)});
  if(c==='carrot')spots.forEach(([a,b],i)=>{const X=x+a,Z=z+b;for(let k=0;k<4;k++)m.add('blade',k%2?G:H,X+Math.cos(k*1.6+i)*.07,y+.2*q+.08,Z+Math.sin(k*1.6+i)*.07,.05,.48*q,.05,Math.sin(k*1.6+i)*.4,-Math.cos(k*1.6+i)*.4);if(s>1)m.add('lo','#ff9440',X,y+.02,Z,.12,.13,.12)});
  if(c==='corn')[[.3,.3],[.7,.7]].forEach(([a,b],i)=>{const X=x+a,Z=z+b,h=1.2*q;m.add('taper',G,X,y+h/2,Z,.05,h,.05);for(let k=0;k<4;k++)m.add('lo',k%2?H:G,X+Math.cos(k*1.7+i)*.16,y+h*(.25+k*.17),Z+Math.sin(k*1.7+i)*.16,.2*q,.04,.07,0,.5,-k*1.7-i);if(s>1){m.add('lo','#ffd64f',X+.12,y+.72,Z,.09,.2,.09,0,-.3);m.add('lo',H,X+.1,y+.6,Z,.1,.12,.1)}m.add('blade','#e8cf86',X,y+h+.08,Z,.06,.2,.06)});
  if(c==='berry'){m.add('ball',G,x+.5,y+.2*q,z+.5,.4*q,.3*q,.4*q);m.add('ball',H,x+.6,y+.32*q,z+.42,.24*q,.2*q,.24*q);if(s===1)m.add('lo','#fff',x+.4,y+.36,z+.65,.07,.05,.07);if(s>1)for(let i=0;i<7;i++){const a=i*.9;m.add('lo','#ee4757',x+.5+Math.cos(a)*.37,y+.17+(i%3)*.1,z+.5+Math.sin(a)*.37,.085,.1,.085)}}
  if(c==='pumpkin'){m.add('lo',G,x+.25,y+.07,z+.7,.2*q+.05,.06,.14);m.add('lo',H,x+.75,y+.07,z+.25,.2*q+.05,.06,.14);if(s){const R=s>1?.27:.12;for(let i=0;i<6;i++){const a=i*1.047;m.add('ball',i%2?'#f5922f':'#ffa448',x+.5+Math.cos(a)*R*.55,y+R*.95,z+.5+Math.sin(a)*R*.55,R*.72,R,R*.72)}m.add('cyl',G,x+.5,y+R*2.05,z+.5,.04,.14,.04,0,.3)}else m.add('lo',H,x+.5,y+.1,z+.5,.14,.12,.14)}
}
// Maschinen und Möbel mit runden Formen; a() dreht um die Blockmitte, Rückseite liegt bei z=0
const ROUND={
  [B.mill]:a=>{a('taper','#f6ead2',.5,.75,.5,.46,1.5,.46);a('taper','#c5cad2',.5,.12,.5,.5,.26,.5);a('cone','#e0604c',.5,1.72,.5,.46,.5,.46);a('ball','#e0604c',.5,1.52,.5,.38,.14,.38);a('ball','#8a5e3a',.5,.22,.9,.14,.26,.08);a('ball','#8fcbe6',.5,.85,.86,.09,.11,.06)},
  [B.oven]:a=>{a('ball','#dd9a74',.5,.12,.48,.5,.82,.47);a('cyl','#b9744f',.5,.05,.5,.5,.1,.5);a('ball','#3b2b26',.5,.2,.8,.24,.3,.17);a('ball','#ff9a45',.5,.14,.9,.13,.17,.08);a('ball','#ffd96a',.5,.1,.95,.07,.1,.04);a('cyl','#c07a56',.72,.98,.35,.09,.36,.09)},
  [B.dairy]:a=>{a('cyl','#dfe5ec',.5,.4,.5,.36,.72,.36);a('ball','#dfe5ec',.5,.76,.5,.36,.2,.36);a('cyl','#c3cad4',.5,.94,.5,.17,.16,.17);a('ball','#aab4c2',.5,1.03,.5,.2,.07,.2);a('cyl','#6d9fd8',.5,.45,.5,.368,.16,.368);for(const s of[.1,.9])a('ball','#aab4c2',s,.6,.5,.06,.12,.06)},
  [B.barrel]:a=>{a('ball','#dba56c',.5,.44,.5,.42,.62,.42);a('cyl','#c98b52',.5,.44,.5,.34,.88,.34);a('cyl','#8d95a4',.5,.24,.5,.4,.06,.4);a('cyl','#8d95a4',.5,.64,.5,.4,.06,.4);a('cyl','#b57a44',.5,.885,.5,.28,.02,.28)},
  [B.pot]:a=>{a('taper','#d98a63',.5,.2,.5,.24,.4,.24,Math.PI);a('cyl','#e8a07c',.5,.4,.5,.26,.08,.26);a('ball','#6db84a',.5,.68,.5,.3,.27,.3);a('ball','#93d36b',.6,.84,.42,.18);for(let i=0;i<4;i++)a('lo','#ff93a4',.5+Math.cos(i*1.7)*.26,.72+(i%2)*.12,.5+Math.sin(i*1.7)*.26,.075)},
  [B.table]:a=>{a('cyl','#e0ad76',.5,.7,.5,.5,.1,.5);a('cyl','#c98b52',.5,.35,.5,.09,.66,.09);a('ball','#c98b52',.5,.04,.5,.28,.07,.28)},
  [B.chair]:a=>{for(const x of[.28,.72])for(const z of[.3,.72])a('cyl','#b57a44',x,.2,z,.045,.4,.045);a('ball','#e0604c',.5,.46,.51,.32,.08,.3);a('cyl','#e0ad76',.5,.4,.51,.32,.06,.3);a('ball','#e0ad76',.5,.82,.22,.29,.32,.06)},
  [B.rug]:a=>{a('cyl','#5f93c7',.5,.02,.5,.49,.04,.49);a('cyl','#fbe3a6',.5,.03,.5,.38,.04,.38);a('cyl','#ea8a78',.5,.04,.5,.24,.04,.24)} };
function roundModel(m,b,x,y,z,k){const[c,s]=[[1,0],[0,1],[-1,0],[0,-1]][k];ROUND[b]((f,col,px,py,pz,sx,sy=sx,sz=sx,rx=0)=>{const u=px-.5,v=pz-.5;m.add(f,col,x+.5+u*c-v*s,y+py,z+.5+u*s+v*c,k%2?sz:sx,sy,k%2?sx:sz,rx)})}

// Leuchtkugel: glühende Glaskugel in einer kleinen Fassung, d zeigt zur Fläche, an der sie hält
function orbModel(m,o,x,y,z){
  const[a,b,c]=ORB[o],X=x+.5,Y=y+.5,Z=z+.5,s=m.sky,g=m.glow,ry=b?0:c?Math.PI/2:0,rz=a?Math.PI/2:0;
  m.add('cyl','#d9a15f',X+a*.47,Y+b*.47,Z+c*.47,.15,.07,.15,ry,rz);m.sky=.3;m.glow=TINT[ORBC[o]][1][3]?[.12,.12,.12,1.2]:ORBC[o]?[1.15,1.15,1.15]:[1.25,1.09,.78];
  m.add('ball',TINT[ORBC[o]][2],X+a*.27,Y+b*.27,Z+c*.27,.2);m.glow=[1.3,1.3,1.3];
  for(const[p,q]of[[1,1],[-1,-1]])m.add('lo','#ffffff',X+a*.27+(a?-a*.09:.1*p),Y+b*.27+.12,Z+c*.27+(c?-c*.09:.1*q),.055);
  m.sky=s;m.glow=g}

// Kaktus, Kristall, Schatztruhe
function thing(m,b,x,y,z){
  const X=x+.5,Z=z+.5,r=hash(x,z,3);
  if(b===B.cactus){m.add('ball','#5aa865',X,y+.62,Z,.27,.66,.27);m.add('ball','#6cba74',X+.32,y+.62,Z,.13,.28,.13);m.add('ball','#6cba74',X-.3,y+.8,Z,.12,.24,.12);m.add('lo','#5aa865',X+.22,y+.45,Z,.15,.09,.09);m.add('lo','#5aa865',X-.2,y+.64,Z,.15,.09,.09);m.add('lo','#f79cbc',X,y+1.27,Z,.13,.09,.13);
    for(let i=0;i<8;i++)m.add('lo','#eaf6d2',X+Math.cos(i*2.4)*.26,y+.25+i*.11,Z+Math.sin(i*2.4)*.26,.025);return}
  if(b===B.crystal){const g=m.glow,s=m.sky;m.glow=[.5,.5,.7,0].map((v,i)=>v+(g[i]||0)*.5);m.sky=Math.max(.4,s);
    [['#8f80ea',0,0,1,0],['#b3a7f8',.22,.1,.62,.35],['#6fc6e8',-.2,.14,.7,-.3],['#a6e2f5',.04,-.24,.5,.1]].forEach(([c,a,d,h,t],i)=>m.add('blade',c,X+a,y+h*.42,Z+d,.17,h*.95,.17,i===3?-.35:.08,-t,r*3+i));m.glow=g;m.sky=s;return}
  m.add('cyl','#8c4a5e',X,y+.24,Z,.46,.48,.33);m.add('ball','#a85a70',X,y+.5,Z,.47,.3,.34);m.add('cyl','#ffcf4a',X,y+.48,Z,.48,.06,.35);for(const a of[-.27,.27])m.add('ball','#ffcf4a',X+a,y+.45,Z,.05,.38,.355);m.add('ball','#e8485a',X,y+.48,Z+.34,.1,.12,.06);
}

// Gatter: zwei Pfosten und ein Flügel, der aufschwingt, wenn jemand davorsteht
let GATE=null;
function gateModel(m,x,y,z){
  const w=(a,c)=>{const b=at(x+a,y,z+c);return b===B.fence||b===B.gate||opaque(b)},A=w(1,0)||w(-1,0)||!(w(0,1)||w(0,-1)),op=GATE===idx(x,y,z);
  const P_=(u,v)=>A?[x+u,z+v]:[x+v,z+u],bar=(k,c,u,v,h,len,r,tilt=0)=>{const[X,Z]=P_(u,v),al=A!==op;m.add(k,c,X,y+h,Z,r,len,r,al?0:Math.PI/2+tilt,al?Math.PI/2+tilt:0)};
  for(const u of[.06,.94]){const[X,Z]=P_(u,.5);m.add('taper','#a86f3d',X,y+.55,Z,.1,1.1,.1);m.add('ball','#ffcf4a',X,y+1.13,Z,.12)}
  const u=op?.1:.5,v=op?.9:.5;for(const h of[.3,.58,.86])bar('cyl','#e8b87e',u,v,h,.78,.05);bar('cyl','#c98b52',u,v,.58,.86,.045,.6);
}

// Mühle: fünf Blöcke hoher Turm mit Steinsockel, Holzringen und rotem Dach, k = Anteil der vollen Höhe
function millModel(m,x,y,z,k){
  const X=x+.5,Z=z+.5,a=(g,c,h,r,l,d=0,w=r,o=0)=>m.add(g,c,X+o,y+h*k,Z+d,r,l*k,w);
  a('taper','#b9bfc9',.4,.64,.8);a('cyl','#a5704a',.84,.64,.09);a('taper','#f6ead2',2.35,.57,3.1);
  a('cyl','#c98b52',1.95,.515,.09);a('cyl','#c98b52',3.05,.465,.09);a('cyl','#a5704a',3.88,.54,.1);a('ball','#e0604c',3.95,.53,.22);a('cone','#e0604c',4.38,.56,.95);a('ball','#ffcf4a',4.88,.08,.09);
  a('ball','#8a5e3a',.5,.2,.46,.55,.1);a('ball','#6b4630',.5,.13,.36,.61,.08);a('ball','#ffcf4a',.5,.03,.04,.68,.03,.07);
  for(const h of[1.45,2.5]){a('ball','#c98b52',h,.17,.22,.47,.09);a('ball','#8fcbe6',h,.12,.16,.52,.08)}
  m.add('cyl','#8a5e3a',X,y+3.55*k,Z+.45,.07,.4,.07,Math.PI/2);
}

// Große Ställe. u nach rechts, v nach vorn (Feldmitte vorn = 0), k = Blickrichtung
function stallModel(m,b,x,y,z,k){
  const[c,s]=TURN[k],R=-k*Math.PI/2,a=(g,col,u,h,v,sx,sy,sz,rz=0,ry=0)=>m.add(g,col,x+.5+u*c-v*s,y+h,z+.5+u*s+v*c,sx,sy,sz,0,rz,R+ry);
  // Balken zwischen zwei Punkten der Vorderseite
  const bar=(col,u,h,U,Q,v,w,d)=>a('box',col,(u+U)/2,(h+Q)/2,v,Math.hypot(U-u,Q-h),w,d,Math.atan2(Q-h,U-u));
  // Dachfläche mit runder Unterkante und Ziegelreihen
  const roof=(u,h,U,Q,v,d,col,dark)=>{const n=Math.max(2,Math.round(Math.hypot(U-u,Q-h)/.42)),w=Math.atan2(Q-h,U-u);for(let i=0;i<n;i++){const t=(i+.5)/n;a('box',i%2?col:dark,u+(U-u)*t,h+(Q-h)*t,v,Math.hypot(U-u,Q-h)/n+.03,.13+(i%2)*.03,d,w)}a('cyl',dark,u,h,v,.09,d,.09,Math.PI/2,Math.PI/2)};
  if(b===B.barn){
    const V=-1.5,D=3.5,F=V+D/2,red='#cf4a3c',deep='#b83e33',cream='#fff3df';
    a('box','#aeb5c0',0,.17,V,4.46,.34,D+.16);a('barn',red,0,0,V,1,1,D);
    for(let i=-6;i<7;i++){const u=i*.33,q=Math.abs(u),h=q>1.5?3.85-(q-1.5)*2:4.6-q*.5;a('box',deep,u,(h+.3)/2,F,.035,h-.3,.03);a('box',deep,u,(h+.3)/2,V-D/2,.035,h-.3,.03)}
    for(const e of[-1,1]){for(let i=0;i<10;i++)a('box',deep,e*2.15,1.43,V-1.55+i*.345,.03,2.2,.035);
      roof(e*2.45,2.4,e*1.55,3.95,V,D+.5,'#6f5a63','#5f4c55');roof(e*1.6,3.92,0,4.72,V,D+.5,'#7b656e','#6f5a63');
      bar(cream,e*2.42,2.42,e*1.55,4,F+.27,.17,.07);bar(cream,e*1.56,3.94,0,4.74,F+.27,.17,.07);bar(cream,e*2.42,2.42,e*1.55,4,V-D/2-.27,.17,.07);bar(cream,e*1.56,3.94,0,4.74,V-D/2-.27,.17,.07);
      for(const f of[F,V-D/2])a('cyl',cream,e*2.13,1.4,f,.1,2.5,.1);
      for(const v of[-2.5,-.6]){a('box',cream,e*2.16,1.55,v,.08,.82,.82);a('box','#8fcbe6',e*2.18,1.55,v,.08,.62,.62);a('box',cream,e*2.2,1.55,v,.07,.06,.64);a('box',cream,e*2.2,1.55,v,.07,.64,.06)}
      // Torflügel mit Kreuz
      const u=e*.62;a('box',deep,u,1.18,F+.04,1.2,2.1,.08);for(const h of[.2,2.16])a('box',cream,u,h,F+.09,1.2,.13,.07);for(const q of[-.54,.54])a('box',cream,u+q,1.18,F+.09,.13,2.1,.07);bar(cream,u-.5,.25,u+.5,2.1,F+.085,.12,.06);bar(cream,u-.5,2.1,u+.5,.25,F+.085,.12,.06);a('ball','#ffcf4a',e*.13,1.2,F+.15,.06,.06,.06)}
    a('cyl','#8d95a4',0,2.38,F+.08,.045,2.9,.045,Math.PI/2);
    a('box',cream,0,3.3,F+.03,1.06,1,.08);a('box','#4d3228',0,3.3,F+.05,.84,.78,.08);a('ball','#f2c95c',0,3.06,F+.08,.4,.22,.1);a('ball','#ffdf86',.14,3.17,F+.1,.2,.12,.08);
    a('cyl','#8a5e3a',0,4.28,F+.2,.06,.5,.06,Math.PI/2,Math.PI/2);a('cyl','#8d95a4',0,4.1,F+.36,.02,.36,.02);
    a('cyl','#7b656e',0,4.78,V,.1,D+.5,.1,Math.PI/2,Math.PI/2);return}
  if(b===B.dairy){   // Molkerei als Maschine: großer Milchtank, Kupferkessel, Rohre, Schaltpult, Ausguss mit Kanne; das Schwungrad dreht sich in syncDecor
    const steel='#dfe5ec',mid='#c3cad4',rim='#97a2b2',blue='#5b8fd0',cop='#d98a56',copL='#eba877',H2=Math.PI/2,T=-.4,Q=-1.1;
    const pu=(u,U,h,v,r,col)=>a('cyl',col,(u+U)/2,h,v,r,Math.abs(U-u),r,H2),pv=(u,h,v,V,r,col)=>a('cyl',col,u,h,(v+V)/2,r,Math.abs(V-v),r,H2,H2),ph=(u,h,G,v,r,col)=>a('cyl',col,u,(h+G)/2,v,r,Math.abs(G-h),r),knee=(u,h,v,r,col)=>a('ball',col,u,h,v,r*1.15,r*1.15,r*1.15);
    // Sockel
    a('box','#8d95a4',0,.09,-1,2.94,.18,2.94);a('box','#aeb5c0',0,.2,-1,2.8,.06,2.8);
    // Tank auf vier Beinen
    for(const[i,j]of[[1,1],[1,-1],[-1,1],[-1,-1]]){ph(T+i*.66,.2,1.3,Q+j*.66,.08,rim);a('cyl',rim,T+i*.66,.24,Q+j*.66,.15,.08,.15)}
    a('ball',mid,T,1.05,Q,.98,.42,.98);ph(T,1.05,3.65,Q,1,steel);a('ball',steel,T,3.65,Q,1,.62,1);
    for(const h of[1.08,3.62])a('cyl',rim,T,h,Q,1.03,.09,1.03);a('cyl',blue,T,2.72,Q,1.015,.62,1.015);for(const h of[2.38,3.06])a('cyl','#fff6e2',T,h,Q,1.02,.06,1.02);
    // Milchtropfen auf dem Band
    a('ball','#fff6e2',T,2.64,Q+1.01,.19,.19,.05);a('cone','#fff6e2',T,2.87,Q+1.01,.15,.34,.05);
    // Schauglas mit Milchstand
    a('box',rim,T-.52,1.72,Q+.86,.2,1.02,.12,0,-.54);a('box','#4d5563',T-.54,1.72,Q+.9,.12,.9,.1,0,-.54);a('box','#ffffff',T-.55,1.6,Q+.92,.11,.66,.1,0,-.54);
    // Deckel, Druckanzeige und Dampfrohr
    a('cyl',rim,T,4.26,Q,.36,.14,.36);a('ball',mid,T,4.33,Q,.32,.16,.32);a('ball','#e0604c',T,4.52,Q,.09);
    ph(T-.55,3.9,4.72,Q-.3,.1,rim);a('cyl',mid,T-.55,4.75,Q-.3,.17,.07,.17);a('cone',mid,T-.55,4.87,Q-.3,.2,.16,.2);
    // Rohr vom Tank zum Kupferkessel
    ph(T+.55,3.95,4.45,Q,.1,cop);knee(T+.55,4.45,Q,.1,cop);pu(T+.55,1.02,4.45,Q,.1,cop);knee(1.02,4.45,Q,.1,cop);ph(1.02,2.25,4.45,Q,.1,cop);for(const h of[2.5,3.3,4.1])a('cyl',copL,1.02,h,Q,.15,.08,.15);
    a('cyl','#e0604c',1.02,3.7,Q+.2,.17,.05,.17,H2,H2);pv(1.02,3.7,Q,Q+.2,.04,rim);
    // Kupferkessel
    for(const[i,j]of[[1,1],[1,-1],[-1,1],[-1,-1]])ph(1.02+i*.24,.2,.8,Q+j*.24,.05,rim);
    a('ball',cop,1.02,.95,Q,.42,.3,.42);ph(1.02,.95,1.85,Q,.43,cop);a('ball',copL,1.02,1.85,Q,.43,.36,.43);for(const h of[1,1.82])a('cyl',copL,1.02,h,Q,.455,.07,.455);
    pu(T+.8,1.02,1.35,Q,.08,rim);
    // Schaltpult vorn rechts
    a('box',blue,.98,.62,-.02,.74,.84,.44);a('box',mid,.98,1.12,-.02,.8,.34,.36);a('box','#4d5563',.98,1.12,.15,.66,.24,.06);
    ['#e0604c','#ffcf4a','#6db84a'].forEach((c,i)=>a('ball',c,.78+i*.2,1.12,.19,.065));a('cyl','#fff6e2',.98,.66,.21,.17,.05,.17,H2,H2);a('box','#e0604c',1.02,.7,.24,.03,.15,.02,-.6);
    // Ausguss mit Milchkanne
    pv(T,.78,Q+.5,.06,.09,rim);knee(T,.78,.06,.09,rim);ph(T,.62,.78,.06,.08,rim);a('cyl','#e0604c',T,1,.0,.13,.04,.13);ph(T,.78,1,0,.03,rim);
    a('cyl',steel,T,.36,.08,.18,.32,.18);a('ball',steel,T,.52,.08,.18,.06,.18);a('cyl',blue,T,.35,.08,.187,.08,.187);
    a('cyl',steel,-1.12,.5,.1,.2,.56,.2);a('ball',steel,-1.12,.78,.1,.2,.15,.2);a('cyl',rim,-1.12,.92,.1,.11,.14,.11);a('ball',rim,-1.12,1,.1,.14,.05,.14);a('cyl',blue,-1.12,.5,.1,.207,.1,.207);
    // Leiter am Tank
    for(const q of[-.17,.17])ph(T-1.03,.2,3.9,Q+q,.035,'#ffcf4a');for(let i=0;i<9;i++)pv(T-1.03,.5+i*.4,Q-.17,Q+.17,.028,'#ffcf4a');
    // Lager des Schwungrads
    pv(T+.38,1.78,Q+.8,Q+1.1,.09,rim);return}
  // Hühnerstall auf Stelzen mit Leiter, Fenster und Nestkasten
  const V=-.72,D=1.3,F=V+D/2,wall='#f2d08c',line='#dcb56c',cream='#fff6e2',red='#e0604c';
  for(const u of[-1,1])for(const v of[V-.5,V+.5])a('cyl','#8a5e3a',u,.25,v,.08,.5,.08);
  a('box','#a5704a',0,.48,V,2.42,.12,D+.14);a('coop',wall,0,0,V,1,1,D);
  for(let i=1;i<5;i++)for(const f of[F,V-D/2])a('box',line,0,.45+i*.26,f,2.3,.03,.03);
  for(const e of[-1,1]){for(let i=1;i<5;i++)a('box',line,e*1.15,.45+i*.26,V,.03,.03,D);
    roof(e*1.42,1.58,0,2.7,V,D+.34,red,'#c94f3f');for(const f of[F+.18,V-D/2-.18])bar(cream,e*1.42,1.58,0,2.72,f,.13,.06);
    for(const f of[F,V-D/2])a('cyl',cream,e*1.13,1.1,f,.07,1.25,.07)}
  a('cyl','#c94f3f',0,2.74,V,.08,D+.36,.08,Math.PI/2,Math.PI/2);
  a('box',cream,-.35,.9,F+.03,.7,.8,.06);a('box','#4d3228',-.35,.87,F+.05,.52,.68,.06);
  a('box',cream,.55,1.1,F+.03,.6,.56,.06);a('box','#8fcbe6',.55,1.1,F+.05,.44,.4,.06);a('box',cream,.55,1.1,F+.08,.05,.42,.04);a('box',cream,.55,1.1,F+.08,.46,.05,.04);
  a('cyl',cream,0,2.05,F+.03,.2,.06,.2,Math.PI/2,Math.PI/2);a('cyl','#4d3228',0,2.05,F+.05,.14,.06,.14,Math.PI/2,Math.PI/2);
  // Leiter: schräges Brett mit Sprossen
  {const v0=F+.03,v1=.44,n=6,L=Math.hypot(v1-v0,.5);a('box','#c98b52',-.35,.27,(v0+v1)/2,L,.06,.44,-Math.atan2(.5,v1-v0),-Math.PI/2);for(let i=0;i<n;i++){const t=(i+.5)/n;a('box','#8a5e3a',-.35,.55-.5*t,v0+(v1-v0)*t,.44,.05,.05)}}
  a('box','#c98b52',1.28,.82,V,.34,.42,.8);a('box',red,1.3,1.07,V,.44,.08,.92,-.2);
}
