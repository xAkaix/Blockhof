// Runde Modelle: Bäume, Pflanzen, Blumen, Maschinen. Nur Farben, keine Texturen.
const GEO={ball:new THREE.SphereGeometry(1,14,10),lo:new THREE.SphereGeometry(1,8,6),cyl:new THREE.CylinderGeometry(1,1,1,20),taper:new THREE.CylinderGeometry(.72,1,1,10),cone:new THREE.ConeGeometry(1,1,12),blade:new THREE.ConeGeometry(1,1,4)};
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
