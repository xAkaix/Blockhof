// Runde Modelle: Bäume, Pflanzen, Blumen, Maschinen. Nur Farben, keine Texturen.
const GEO={ball:new THREE.SphereGeometry(1,14,10),lo:new THREE.SphereGeometry(1,8,6),cyl:new THREE.CylinderGeometry(1,1,1,20),taper:new THREE.CylinderGeometry(.72,1,1,10),cone:new THREE.ConeGeometry(1,1,12),blade:new THREE.ConeGeometry(1,1,4)};
// Hausformen mit Giebel nach vorn, Tiefe 1: Umriss als Punkte von unten links nach oben und zurück
const house=l=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(l.map(p=>new THREE.Vector2(...p))),{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.setIndex([...Array(g.attributes.position.count).keys()]);return g};
GEO.box=new THREE.BoxGeometry(1,1,1);
GEO.barn=house([[-2.15,0],[2.15,0],[2.15,2.55],[1.5,3.85],[0,4.6],[-1.5,3.85],[-2.15,2.55]]);
GEO.coop=house([[-1.15,.45],[1.15,.45],[1.15,1.75],[0,2.65],[-1.15,1.75]]);
// Sonnenblume aus wenigen Flächen, damit ganze Felder flüssig bleiben: Blattkranz, gewölbte Mitte, Laubblatt, Stiel
const flat2=(P,T)=>{const p=[],n=[],i=[],k=P.length,a=new THREE.Vector3,b=new THREE.Vector3,c=new THREE.Vector3,N=P.map(()=>new THREE.Vector3);for(const[u,v,w]of T){a.set(...P[u]);b.set(...P[v]).sub(a);c.set(...P[w]).sub(a);b.cross(c);for(const q of[u,v,w])N[q].add(b)}
  for(const s of[1,-1])P.forEach((q,j)=>{p.push(...q);n.push(...N[j].normalize().toArray().map(v=>v*s))});for(const[u,v,w]of T)i.push(u,v,w,u+k,w+k,v+k);const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(i);return g};
GEO.sunP=(()=>{const P=[],T=[],n=14;for(let i=0;i<n;i++){const a=i/n*6.2832,w=.21,o=P.length,at=(r,d,z)=>P.push([Math.cos(a+d)*r,Math.sin(a+d)*r,z]);at(.38,-w,0);at(.38,w,0);at(.74,w*.95,.05);at(1,0,-.04);at(.74,-w*.95,.05);T.push([o,o+4,o+1],[o+1,o+4,o+2],[o+4,o+3,o+2])}const g=flat2(P,T),q=g.attributes.normal;for(let i=0;i<q.count;i++)q.setXYZ(i,0,.8,i<q.count/2?.6:-.6);return g})();   // Normalen nach oben: die Blütenblätter leuchten, als schiene die Sonne hindurch
GEO.sunD=new THREE.SphereGeometry(1,12,3,0,6.2832,0,1.5708).rotateX(1.5708);
GEO.leaf=flat2([[0,0,0],[.3,.1,.42],[.3,.1,-.42],[.45,.02,0],[.75,.02,.26],[.75,.02,-.26],[1,-.14,0]],[[0,1,3],[0,3,2],[1,4,3],[3,5,2],[4,6,3],[3,6,5]]);
// Tannenstufe: hängende Zweigspitzen rund um den Stamm. hum = flaches Polster, lit = einzelnes Blatt am Boden
GEO.fir=(()=>{const P=[[0,1,0]],T=[],n=9;for(let i=0;i<n;i++){const a=i/n*6.2832,b=a+3.1416/n,o=1+i*3,q=1+((i+1)%n)*3,k=i%3===1?.86:1;P.push([Math.cos(a)*.52*k,.5,Math.sin(a)*.52*k],[Math.cos(a)*k,-.02-.1*(i%2),Math.sin(a)*k],[Math.cos(b)*.6,.27,Math.sin(b)*.6]);T.push([0,o+2,o],[0,q,o+2],[o,o+2,o+1],[q,q+1,o+2])}return flat2(P,T)})();
GEO.hum=new THREE.SphereGeometry(1,8,3,0,6.2832,0,1.5708);
GEO.lit=(()=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,0,.12,.55,1,0,0,0,.12,-.55],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,3,1,2,3]);return g})();
// Farnwedel: gebogen, mit gezackten Fiedern
GEO.frond=(()=>{const P=[],T=[],n=5;for(let i=0;i<=n;i++){const u=i/n,x=u,y=.62*Math.sin(u*2.5)*(1-.25*u),w=i===n?.01:.2*Math.sin(.5+u*2.45);P.push([x,y,0]);for(const s of[-1,1])P.push([x+.1*(1-u),y-.05-.1*w,s*w],[x-.03,y-.01,s*w*.42]);if(i){const a=(i-1)*5,b=i*5;for(const s of[0,2])T.push(s?[a,b,a+1+s]:[a,a+1,b],s?[a,b+2+s,b]:[a,b,b+2],s?[a+1+s,b,b+2+s]:[a+1,b+2,b])}}const g=flat2(P,T),k=P.length;g.setIndex([...g.index.array].filter((_,i)=>i%6<3));for(const n of['position','normal'])g.setAttribute(n,new THREE.BufferAttribute(g.attributes[n].array.slice(0,k*3),3));for(let i=0;i<k;i++)g.attributes.normal.setXYZ(i,0,1,0);return g})();
GEO.stem=new THREE.CylinderGeometry(.8,1,1,6,1,true);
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
// Baumart: 0 Laubbaum, 1 Tanne, 2 Birke, 3 Apfelbaum, 4 Riesenpilz
function treeKind(t){if(t.h>9)return 5;const r=hash(t.x,t.z,5),bi=old(t.x,t.z)?0:bio(t.x,t.z);return bi===3?7:bi===2?hash(t.x,t.z,8)<.13?6:1:bi===4?8:bi===5?t.h>6||r<.5?9:r<.78?2:0:bi===8?11+hwArt(t):bi===7?10:bi===6?4:bi===1&&r<.75?1:r<.42?0:r<.66?1:r<.84?2:3}
const hangable=t=>![1,4,5,6,7,10].includes(treeKind(t));   // an Tannen und Pilzen ist am Stamm kein Platz
function treeModel(m,t){
  const x=t.x+.5,z=t.z+.5,y=t.y,h=t.h,r=hash(t.x,t.z,5),bi=old(t.x,t.z)?0:bio(t.x,t.z),kind=treeKind(t),a0=hash(t.z,t.x)*6,g=(bi===8?['#e8953f','#d9703a','#f0b840','#cf5f3c']:bi===1?['#4d8f3f','#569a45','#478539','#61a24b']:bi===4?['#f7a8c4','#f9bcd2','#f394b6','#fccbdc']:GREEN)[hash(t.x,t.z,9)*4|0];
  if(kind===5)return giantModel(m,t);if(kind===6)return eisBaum(m,t);if(kind===7)return palmeModel(m,t);if(kind===8)return kirschModel(m,t);if(kind===9)return weideModel(m,t);if(kind===10)return kieferModel(m,t);if(kind>10)return herbstBaum(m,t);
  if(kind===4)return pilzModel(m,t);
  if(kind===1){ // Tanne mit hängenden Zweigen, im Tiefen Wald dunkler und höher
    const w=bi===1,k2=bi===2,H=h+(w?4.4:2.6),n=w?7:6,C=w?['#2f6e48','#387b51','#43895b','#4f9767']:k2?['#2f6357','#386f61','#437d6c','#4d8a77']:['#35794c','#3f8a5a','#4a9664','#59a672'];m.add('taper',w?'#6e4a30':'#94643f',x,y+H*.3,z,.25,H*.62,.25);m.add('hum',w?'#5f4029':'#85583a',x,y-.04,z,.48,.34,.48);
    if(w)for(let i=0;i<4;i++)m.add('stem','#5a3d28',x+Math.cos(a0+i*1.9)*.38,y+.55+i*.17,z+Math.sin(a0+i*1.9)*.38,.028,.6,.028,Math.sin(a0+i*1.9)*1.35,-Math.cos(a0+i*1.9)*1.35);
    for(let i=0;i<n;i++){const f=i/n,R=(1.95+.25*r)*(1-f*.8)+(i%2)*.1;m.add('fir',C[Math.min(3,(i*4/n+(i%2)*.8)|0)],x,y+(w?2:1.15)+f*(H-(w?1:0))*.86,z,R,1.05+.45*(1-f),R,0,0,a0+i*.72);if(k2){const Y=y+1.15+f*H*.86;m.add('fir','#fafdff',x,Y+.13,z,R*.9,(1.05+.45*(1-f))*.97,R*.9,0,0,a0+i*.72+.12)}}return}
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
  if(b===B.bamb)return;   // Bambus zeichnet kirsch.js, damit er im Wind schwanken kann
  if(b===B.leuchtp)return leuchtPilz(m,x,y,z);
  if(b===B.iris||b===B.serose)return seePflanze(m,b,x,y,z);
  if(b>=B.blueb&&b<=B.chant)return waldPlant(m,b,x,y,z);
  if(MAGF.has(b))return magicPlant(m,b,x,y,z);
  const r=hash(x,z,3),X=x+.3+r*.4,Z=z+.3+hash(z,x,4)*.4;
  if(b===B.tuft){   // wilder Weizen: goldene Halme mit Ähren zwischen grünem Gras
    for(let i=0;i<4;i++){const a=i*1.6+r*6;m.add('blade',i%2?'#8fd05f':'#70b84a',X+Math.cos(a)*.13,y+.14,Z+Math.sin(a)*.13,.05,.3+.08*(i%3),.05,Math.sin(a)*.35,-Math.cos(a)*.35)}
    for(let i=0;i<4;i++){const a=i*1.6+r*9,h=.44+.17*hash(x,i,z),q=.2+.1*(i%2),A=X+Math.cos(a)*(.05+h*q*.5),C=Z+Math.sin(a)*(.05+h*q*.5),E=X+Math.cos(a)*(.05+h*q),G=Z+Math.sin(a)*(.05+h*q),u=Math.sin(a)*q,v=-Math.cos(a)*q;
      m.add('stick','#d3ad4c',A,y+h/2,C,.016,h,.016,u,v);m.add('bead','#f2c653',E,y+h+.04,G,.05,.12,.05,u,v);m.add('blade','#ffe08a',E,y+h+.16,G,.03,.13,.03,u,v)}return}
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
  if(b===B.sun){   // Sonnenblume, mannshoch: zwei Kränze Blütenblätter, dunkle Mitte, große Blätter am Stiel. Alle schauen zur Sonne
    const h=1.42+hash(x,z,8)*.42,R=.37+hash(z,x,8)*.09,ry=(r-.5)*.7,rx=.16+hash(x,z,9)*.2,sx=Math.sin(ry)*Math.cos(rx),sz=Math.cos(ry),A=(d,c,k,s,q,rz=0)=>m.add(k,c,X+sx*d,y+h-Math.sin(rx)*d,Z+sz*d,s,s,q,rx,rz,ry);
    m.add('stem','#5a9a3e',X,y+h*.5,Z,.04,h,.04);for(let i=0;i<5;i++)m.add('leaf',i%2?'#5fa646':'#70b84e',X,y+.26+i*(h-.6)*.2,Z,.54-i*.05,.46,.52-i*.045,0,0,r*6+i*2.4);
    A(.03,'#5a9a3e','sunD',-R*.55,-.1);A(.07,'#ffb021','sunP',R*1.06,R);A(.1,'#ffd43c','sunP',R*.94,R,.224);A(.1,'#5b3618','sunD',R*.47,.07);A(.135,'#80522a','sunD',R*.27,.05);return}
  if(b===B.shroom){for(const[a,c,q]of[[0,0,1],[.2,.12,.6]]){m.add('taper','#f6ead2',X+a,y+.13*q,Z+c,.06*q,.28*q,.06*q);m.add('ball','#e0604c',X+a,y+.27*q,Z+c,.17*q,.12*q,.17*q);for(let i=0;i<3;i++)m.add('lo','#fff6e2',X+a+Math.cos(i*2.1)*.09*q,y+.36*q,Z+c+Math.sin(i*2.1)*.09*q,.03*q)}return}
  const c=b===B.flower?'#ee5a4a':b===B.flowerY?'#ffcb3d':'#4f86e8';m.add('cyl','#6db84a',X,y+.2,Z,.025,.42,.025);m.add('lo','#7cc257',X+.1,y+.1,Z,.12,.03,.06,0,.4);
  for(let i=0;i<5;i++)m.add('lo',c,X+Math.cos(i*1.257)*.12,y+.44,Z+Math.sin(i*1.257)*.12,.1,.05,.1);m.add('lo','#fff1c4',X,y+.47,Z,.075,.06,.075);
}
// Uralter Riesenbaum: dicker, bemooster Stamm mit Brettwurzeln, starken Ästen und mächtiger Krone
// Wurzel: läuft als Grat aus dem Stamm, wird flacher und dünner, folgt dem Boden und taucht am Ende ein. Gibt die Stelle für eine Abzweigung zurück
function giantRoot(m,x,z,y,dir,L,H0,w0,bend,moss){
  const n=10,C=[],gr=(X,Z)=>{const h=topOf(Math.floor(X),Math.floor(Z))+1;return Math.abs(h-y)>2?y:h};let g=y,X=x,Z=z,d=dir,fork;
  for(let r=.1;r<L;r+=.1){const e=dir+bend*r/L/2;if(gr(x+Math.cos(e)*r,z+Math.sin(e)*r)<y){if(r>.75)L=Math.max(.8,r-.12);else moss=false;break}}   // vor einer Geländekante hört sie auf, direkt am Stamm läuft sie hinunter

  for(let i=0;i<=n;i++){const u=i/n,h=H0*(1-u)**2.8+.17*(1-u)-.1*u,w=w0*(.22+.78*(1-u)**1.2),c=Math.cos(d),s=Math.sin(d);
    if(i)g=Math.max(g-.45,Math.min(g,Math.max(gr(X,Z),gr(X-c*.2,Z-s*.2))));C.push([X,Z,g,h,w,-s,c]);if(i===4)fork=[X,Z,g,d,h];d+=bend/n+.09*Math.sin(i*1.9+dir*7);X+=Math.cos(d)*L/n;Z+=Math.sin(d)*L/n}
  const skin=(col,R,i0,i1,up)=>{const P=[],T=[],k=R.length;for(let i=i0;i<=i1;i++){const[X,Z,g,h,w,a,b]=C[i],f=up?Math.sin((i-i0)/(i1-i0)*Math.PI):1;for(const[e,v]of R)P.push([X+a*w*e*(up?.25+.75*f:1),g+(v<0?v:h*v)+(up?.05*f-.02:0),Z+b*w*e*(up?.25+.75*f:1)])}
    for(let i=0;i<i1-i0;i++)for(let j=0;j<k-1;j++){const p=i*k+j;T.push(p,p+1,p+k,p+1,p+k+1,p+k)}
    const G=new THREE.BufferGeometry;G.setAttribute('position',new THREE.Float32BufferAttribute(P.flat(),3));G.setIndex(T);G.computeVertexNormals();GEO.root=G;m.add('root',col,0,0,0,1)};
  skin('#664730',[[-1.7,-.4],[-1.15,.22],[-.62,.72],[0,1],[.62,.72],[1.15,.22],[1.7,-.4]],0,n);
  if(moss)skin('#6f9440',[[-.75,.6],[-.35,.88],[0,1],[.35,.88],[.75,.6]],2,7,true);return fork}
function giantModel(m,t){const x=t.x+.5,z=t.z+.5,y=t.y,h=t.h,a0=hash(t.z,t.x)*6,q=(i,k=5)=>hash(t.x+i*3,t.z-i,k);
  m.add('taper','#6b4c34',x,y+h*.42,z,1.12,h*.9,1.12);m.add('cyl','#5b402c',x,y-.7,z,1.06,1.3,1.06);for(let i=0;i<9;i++){const a=a0+i*.698,L=h*(.5+.3*q(i));m.add('stem',i%2?'#7b5a3e':'#5b402c',x+Math.cos(a)*(.98-.09*L/h),y+L*.5-.6,z+Math.sin(a)*(.98-.09*L/h),.2,L+1.2,.2,-Math.sin(a)*.035,Math.cos(a)*.035)}
  for(let i=0;i<8;i++){const a=a0+i*.785+.35*(q(i,6)-.5),L=1.9+1.3*q(i,7),bd=(q(i,10)-.5)*1.3,e=giantRoot(m,x+Math.cos(a)*.72,z+Math.sin(a)*.72,y,a,L,1.25+.75*q(i,11),.36+.1*q(i,12),bd,i%3!==1);
    if(i%2===0)giantRoot(m,e[0],e[1],e[2],e[3]+(bd>0?-.75:.75),L*.55,e[4]*.8,.17,-bd*.6,false)}   // manche Wurzeln teilen sich
  for(let i=0;i<8;i++){const a=a0+i*2.4,Y=y+.8+i*.62,R=1.03-.02*i;m.add('ball',i%3?'#6a8f3c':'#86a94c',x+Math.cos(a)*R,Y,z+Math.sin(a)*R,.16+.1*q(i),.34,.42,0,0,-a)}
  for(let i=0;i<5;i++){const a=a0+i*1.257,u=Math.cos(a),v=Math.sin(a);m.add('taper','#6b4c34',x+u*1.5,y+h-2.3+.3*(i%2),z+v*1.5,.27,3.4,.27,v*.95,-u*.95)}
  const C=['#3d7a37','#478640','#529349','#61a252'];m.add('ball',C[1],x,y+h+.4,z,3.1,2.2,3.1);for(let i=0;i<7;i++){const a=a0+i*.898,R=1.75+.45*q(i,8);m.add('ball',C[i%2],x+Math.cos(a)*3,y+h-.55+(i%3)*.4,z+Math.sin(a)*3,R,R*.76,R)}
  for(let i=0;i<4;i++){const a=a0+.5+i*1.57;m.add('ball',C[2+i%2],x+Math.cos(a)*1.6,y+h+1.75,z+Math.sin(a)*1.6,1.7,1.3,1.7)}m.add('ball',C[3],x,y+h+2.7,z,1.5,1.1,1.5);
  for(let i=0;i<9;i++){const a=a0+i*.7,R=2.2+1.7*q(i,9),L=.8+1.1*q(i,3);m.add('lit','#5d8f42',x+Math.cos(a)*R,y+h-1.7-L*.4,z+Math.sin(a)*R,L,.1,.12,0,1.5708,a)}}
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
// An Bäumen sitzt sie genau auf der runden Krone oder am Stamm: orbAt liefert Mitte c, Richtung zum Halt u und den Baum t.
const orbPos=new Map;
function hitTree(t,o,u){   // erster Treffer eines Strahls auf dem Baummodell, als Entfernung
  const m=new Plain;treeModel(m,t);let best=1e9;const p=m.p,e=[0,0,0],f=[0,0,0],s=[0,0,0];
  for(let i=0;i<m.i.length;i+=3){const a=m.i[i]*3,b=m.i[i+1]*3,c=m.i[i+2]*3;for(let k=0;k<3;k++){e[k]=p[b+k]-p[a+k];f[k]=p[c+k]-p[a+k];s[k]=o[k]-p[a+k]}
    const h=[u[1]*f[2]-u[2]*f[1],u[2]*f[0]-u[0]*f[2],u[0]*f[1]-u[1]*f[0]],d=e[0]*h[0]+e[1]*h[1]+e[2]*h[2];if(d<1e-9)continue;const v=(s[0]*h[0]+s[1]*h[1]+s[2]*h[2])/d;if(v<0||v>1)continue;
    const q=[s[1]*e[2]-s[2]*e[1],s[2]*e[0]-s[0]*e[2],s[0]*e[1]-s[1]*e[0]],w=(u[0]*q[0]+u[1]*q[1]+u[2]*q[2])/d;if(w<0||v+w>1)continue;const l=(f[0]*q[0]+f[1]*q[1]+f[2]*q[2])/d;if(l>0&&l<best)best=l}
  return best<9?best:null}
function orbAt(i){
  const b=W[i],[x,y,z]=cellOf(i),d=ORB[b],C=[x+.5,y+.5,z+.5],std={c:C.map((q,k)=>q+d[k]*.27),u:d},s=at(x+d[0],y+d[1],z+d[2]);if(!wild(s))return std;
  const old_=orbPos.get(i);if(old_&&old_.b===b&&S.trees.includes(old_.t))return old_;const t=treeAt(x+d[0],y+d[1],z+d[2]);if(!t)return std;
  let u=d,l=null,o;const cast=r=>{o=C.map((q,k)=>q-u[k]*r);l=hitTree(t,o,u)};
  if(d[1]===1)cast(1);
  if(l==null){const e=[t.x+.5-C[0],Math.min(C[1],t.y+t.h+.4)-C[1],t.z+.5-C[2]],n=Math.hypot(...e)||1;u=e.map(q=>q/n);cast(s===B.tree&&treeKind(t)!==1?0:1.6)}
  if(l==null)return std;const r={b,t,u,c:o.map((q,k)=>q+u[k]*(l-.17))};orbPos.set(i,r);return r}
function orbModel(m,o,x,y,z){
  const at_=orbAt(idx(x,y,z));if(at_.t){const{c,u}=at_,s=m.sky,g=m.glow,q=TINT[ORBC[o]];
    m.add('cyl','#d9a15f',c[0]+u[0]*.18,c[1]+u[1]*.18,c[2]+u[2]*.18,.15,.07,.15,Math.atan2(u[2],u[1]),-Math.asin(Math.max(-1,Math.min(1,u[0]))));m.sky=.3;m.glow=q[1][3]?[.12,.12,.12,1.2]:ORBC[o]?[1.15,1.15,1.15]:[1.25,1.09,.78];
    m.add('ball',q[2],...c,.2);m.glow=[1.3,1.3,1.3];const n=Math.hypot(u[0],u[2])||1,v=[u[0]/n,u[2]/n];m.add('lo','#ffffff',c[0]-v[0]*.1+v[1]*.08,c[1]+.12,c[2]-v[1]*.1-v[0]*.08,.055);m.sky=s;m.glow=g;return}
  const[a,b,c]=ORB[o],X=x+.5,Y=y+.5,Z=z+.5,s=m.sky,g=m.glow,ry=b?0:c?Math.PI/2:0,rz=a?Math.PI/2:0;
  m.add('cyl','#d9a15f',X+a*.47,Y+b*.47,Z+c*.47,.15,.07,.15,ry,rz);m.sky=.3;m.glow=TINT[ORBC[o]][1][3]?[.12,.12,.12,1.2]:ORBC[o]?[1.15,1.15,1.15]:[1.25,1.09,.78];
  m.add('ball',TINT[ORBC[o]][2],X+a*.27,Y+b*.27,Z+c*.27,.2);m.glow=[1.3,1.3,1.3];
  for(const[p,q]of[[1,1],[-1,-1]])m.add('lo','#ffffff',X+a*.27+(a?-a*.09:.1*p),Y+b*.27+.12,Z+c*.27+(c?-c*.09:.1*q),.055);
  m.sky=s;m.glow=g}

// Kaktus, Kristall, Schatztruhe
function thing(m,b,x,y,z){if(b===B.klar||b===B.knoch)return;if(b===B.cactus&&inWu(x,z)&&BASE[idx(x,y,z)]===b)return kaktus(m,x,y,z);if(b===B.kranz)return kranzModel(m,x,y,z);if(b>=B.zkO&&b<=B.zkG)return zierKuerbis(m,b,x,y,z);if(QART[b])return quarzBlock(m,b,x,y,z);if(KLICHT[b])return eisKristall(m,x,y,z,KART[b]);
  const X=x+.5,Z=z+.5,r=hash(x,z,3);
  if(b>=B.rock&&b<=B.stump)return waldThing(m,b,x,y,z);
  if(b===B.cactus){m.add('ball','#5aa865',X,y+.62,Z,.27,.66,.27);m.add('ball','#6cba74',X+.32,y+.62,Z,.13,.28,.13);m.add('ball','#6cba74',X-.3,y+.8,Z,.12,.24,.12);m.add('lo','#5aa865',X+.22,y+.45,Z,.15,.09,.09);m.add('lo','#5aa865',X-.2,y+.64,Z,.15,.09,.09);m.add('lo','#f79cbc',X,y+1.27,Z,.13,.09,.13);
    for(let i=0;i<8;i++)m.add('lo','#eaf6d2',X+Math.cos(i*2.4)*.26,y+.25+i*.11,Z+Math.sin(i*2.4)*.26,.025);return}
  if(b===B.hive){   // runder Bienenstock in Bienenfarben, hängt an einem Ast am Stamm; o zeigt vom Stamm weg
    const o=hiveOut(idx(x,y,z)),hx=X-o[0]*.27,hz=Z-o[1]*.27,at_=(k,c,f,py,a,h,q)=>m.add(k,c,hx+o[0]*f,y+py,hz+o[1]*f,o[0]?q:a,h,o[0]?a:q);
    m.add('cyl','#8a5a3a',X-o[0]*.42,y+1.1,Z-o[1]*.42,.065,.95,.065,o[1]*Math.PI/2,o[0]*Math.PI/2);m.add('cyl','#7c4f33',hx,y+1.02,hz,.03,.2,.03);at_('ball','#8a5a3a',-.33,.32,.16,.07,.2);
    for(let i=0;i<10;i++){const d=(i-4.5)/5,r=.46*Math.sqrt(1-d*d*.92);m.add('ball',(i>>1)%2?'#4a342b':i%2?'#ffc52e':'#ffd255',hx,y+.5+d*.44,hz,r,.075,r)}
    m.add('ball','#ffd255',hx,y+.95,hz,.13,.07,.13);at_('ball','#c98b52',.405,.32,.17,.16,.07);at_('ball','#2f211b',.44,.32,.12,.115,.06);at_('ball','#c98b52',.47,.18,.16,.03,.1);return}
  if(b===B.diamond){   // Diamant: geschliffene, funkelnde Steine auf einem Felsbrocken
    m.add('ball','#a3aab6',X,y+.08,Z,.4,.2,.36);m.add('ball','#8f97a5',X+.2,y+.06,Z+.16,.2,.14,.2);const g=m.glow,s=m.sky;m.glow=[.75,.95,1.1,0].map((v,i)=>v+(g[i]||0)*.4);m.sky=Math.max(.6,s);
    for(const[a,c,q,w,t]of[[0,0,1,.05,.1],[-.25,.14,.6,.5,-.2],[.24,-.12,.55,-.55,.25]]){const u=y+.2+q*.12,L=q*.2;   // Spitze unten, Krone oben
      m.add('cone','#8fdcf2',X+a,u+L*.8,Z+c,L,L*1.7,L,Math.PI+t,w);m.add('taper','#d8f7ff',X+a-Math.sin(w)*L*1.9,u+L*1.95,Z+c+Math.sin(t)*L*1.9,L,L*.6,L,t,w);m.add('lo','#ffffff',X+a-Math.sin(w)*L*2.2+.03,u+L*2.25,Z+c+Math.sin(t)*L*2.2,L*.3,L*.12,L*.3)}
    m.glow=g;m.sky=s;return}
  if(b===B.crystal){const g=m.glow,s=m.sky;m.glow=[.5,.5,.7,0].map((v,i)=>v+(g[i]||0)*.5);m.sky=Math.max(.4,s);
    if(BASE[idx(x,y,z)]===b&&inKr(x,z)){for(let k=0;k<5;k++){const w=r*6+k*1.4,t=k?.45:.06;quarz(m,X+Math.cos(w)*(k?.17:0),y-.05,Z+Math.sin(w)*(k?.17:0),k?.09:.15,k?.45+.25*hash(k,x,z):1,Math.sin(w)*t,-Math.cos(w)*t,w,k%2,.9)}m.glow=g;m.sky=s;return}
    [['#8f80ea',0,0,1,0],['#b3a7f8',.22,.1,.62,.35],['#6fc6e8',-.2,.14,.7,-.3],['#a6e2f5',.04,-.24,.5,.1]].forEach(([c,a,d,h,t],i)=>m.add('blade',c,X+a,y+h*.42,Z+d,.17,h*.95,.17,i===3?-.35:.08,-t,r*3+i));m.glow=g;m.sky=s;return}
  if(b===B.scare){   // Vogelscheuche: Pfosten, geflicktes Karohemd, Strohhände, Sackkopf mit Knopfaugen, Hut mit Sonnenblume
    m.add('cyl','#8a5c3a',X,y+.4,Z,.05,.8,.05);m.add('cyl','#8a5c3a',X,y+1.12,Z,.035,1.3,.035,0,Math.PI/2);
    m.add('taper','#4f79b5',X,y+.62,Z,.2,.34,.15);for(const e of[-1,1])m.add('cyl','#456ba3',X+e*.1,y+.4,Z,.085,.3,.085,0,e*.08);for(const e of[-1,1])for(let i=0;i<4;i++)m.add('blade','#efc85e',X+e*.12+Math.cos(i*1.6)*.05,y+.22,Z+Math.sin(i*1.6)*.05,.03,.2,.03,Math.PI);
    m.add('ball','#d9533f',X,y+.98,Z,.24,.3,.17);for(const e of[-1,1]){m.add('taper','#d9533f',X+e*.36,y+1.12,Z,.1,.4,.1,0,e*1.5708);m.add('cyl','#f5c945',X+e*.44,y+1.12,Z,.09,.04,.09,0,1.5708);for(let i=0;i<6;i++){const a=i*1.047;m.add('blade',i%2?'#efc85e':'#dcae42',X+e*.64,y+1.12+Math.cos(a)*.06,Z+Math.sin(a)*.06,.025,.24,.025,Math.sin(a)*.4,-e*(1.5708+Math.cos(a)*.4))}}
    m.add('box','#f5c945',X-.08,y+.96,Z+.16,.11,.11,.03,-.1,.15);m.add('box','#5d8f4a',X+.1,y+.82,Z+.145,.09,.09,.03,.15,-.2);for(let i=0;i<8;i++){const a=i*.785;m.add('blade','#efc85e',X+Math.cos(a)*.12,y+1.27,Z+Math.sin(a)*.1,.03,.16,.03,Math.PI-Math.sin(a)*.7,Math.cos(a)*.7)}
    m.add('ball','#e6cb96',X,y+1.46,Z,.19,.2,.18);for(const e of[-1,1]){m.add('lo','#33261f',X+e*.075,y+1.5,Z+.16,.03,.033,.02);m.add('lo','#eaa58a',X+e*.12,y+1.42,Z+.135,.035,.025,.02)}m.add('cone','#e8803a',X,y+1.455,Z+.21,.03,.12,.03,1.5708);for(let i=-2;i<3;i++)m.add('lo','#6b4a33',X+i*.035,y+1.365+i*i*.009,Z+.165,.017,.012,.012);
    m.add('cyl','#d9a94a',X,y+1.6,Z,.34,.03,.34,.08);m.add('taper','#e8bd5e',X,y+1.72,Z-.01,.19,.24,.19,.08);m.add('cyl','#b8463a',X,y+1.64,Z,.195,.05,.195,.08);
    m.add('sunP','#ffc92e',X+.13,y+1.68,Z+.17,.11,.11,.11,-.1,0,.5);m.add('sunD','#5b3618',X+.135,y+1.68,Z+.18,.05,.05,.02,-.1,0,.5);return}
  if(b===B.gnome){   // Gartenzwerg
    for(const e of[-1,1]){m.add('ball','#6b4630',X+e*.11,y+.07,Z+.06,.1,.08,.15);m.add('ball','#4f86c8',X+e*.21,y+.42,Z+.05,.07,.16,.08,0,e*.4);m.add('lo','#ffd0a3',X+e*.25,y+.3,Z+.1,.055)}
    m.add('ball','#4f86c8',X,y+.34,Z,.23,.26,.2);m.add('cyl','#7a5236',X,y+.28,Z,.225,.05,.2);m.add('ball','#ffcf4a',X,y+.28,Z+.2,.045,.045,.02);m.add('ball','#ffd0a3',X,y+.68,Z,.17,.17,.16);
    m.add('ball','#ffffff',X,y+.55,Z+.12,.16,.19,.09);m.add('ball','#f0a07c',X,y+.68,Z+.17,.05);for(const e of[-1,1]){m.add('lo','#ffffff',X+e*.07,y+.63,Z+.17,.08,.035,.04);m.add('lo','#3b2b26',X+e*.065,y+.74,Z+.15,.022,.03,.015)}
    m.add('cone','#e0483c',X,y+1.02,Z-.01,.2,.56,.2,-.08);m.add('cyl','#c93d32',X,y+.79,Z,.2,.05,.19);return}
  if(b===B.goldhen){   // goldenes Huhn auf einem Sockel
    const g=m.glow;m.glow=[.22,.17,.04,0].map((v,i)=>v+(g[i]||0));m.add('cyl','#c5cad2',X,y+.1,Z,.4,.2,.4);m.add('cyl','#e3e6ea',X,y+.24,Z,.33,.1,.33);const o='#ffc93a',p='#ffe07a';
    for(const e of[-1,1]){m.add('cyl','#e39c1e',X+e*.09,y+.35,Z,.03,.16,.03);m.add('ball',p,X+e*.25,y+.62,Z-.04,.08,.16,.2)}m.add('ball',o,X,y+.62,Z,.27,.25,.32);m.add('ball',o,X,y+.76,Z-.3,.1,.2,.1,-.5);m.add('ball',o,X,y+.92,Z+.18,.16,.19,.16);
    m.add('cone','#e39c1e',X,y+.91,Z+.37,.055,.12,.05,Math.PI/2);for(const[h,v,q]of[[1.12,.22,.06],[1.13,.14,.055]])m.add('lo','#e8485a',X,y+h,Z+v,.03,q,q);m.add('lo','#e8485a',X,y+.8,Z+.33,.03,.05,.025);for(const e of[-1,1])m.add('lo','#4a3226',X+e*.12,y+.96,Z+.27,.022,.028,.022);m.glow=g;return}
  if(b===B.goldcow){   // goldene Kuh auf einem Sockel
    const g=m.glow;m.glow=[.22,.17,.04,0].map((v,i)=>v+(g[i]||0));m.add('box','#c5cad2',X,y+.08,Z,.9,.16,.98);m.add('box','#e3e6ea',X,y+.2,Z,.76,.1,.88);const o='#ffc93a',p='#ffe07a',d='#e39c1e';
    for(const e of[-1,1]){for(const f of[-.22,.2])m.add('cyl',o,X+e*.15,y+.38,Z+f,.065,.32,.065);m.add('ball',p,X+e*.25,y+1.06,Z+.3,.1,.05,.05,0,e*.3);m.add('cone',p,X+e*.1,y+1.2,Z+.3,.035,.13,.035,0,-e*.3);m.add('lo','#4a3226',X+e*.085,y+1.04,Z+.485,.026,.036,.02)}
    m.add('ball',o,X,y+.7,Z-.02,.29,.27,.4);m.add('ball',o,X,y+1,Z+.34,.18,.18,.17);m.add('ball',p,X,y+.92,Z+.47,.13,.09,.09);m.add('cyl',d,X,y+.72,Z-.43,.018,.3,.018,.3);m.add('lo',d,X,y+.57,Z-.47,.045,.07,.045);m.add('ball','#e8485a',X,y+.81,Z+.44,.05);m.glow=g;return}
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
  const lean=(col,u,h,v,Q,V,w,d)=>a('box',col,u,(h+Q)/2,(v+V)/2,Math.hypot(V-v,Q-h),w,d,Math.atan2(Q-h,V-v),-Math.PI/2);   // Balken einer Seitenwand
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
  if(b===B.sty){   // Schweinestall: Backsteinhäuschen mit Ziegeldach, daneben Schlammbad und Trog
    const c0=-1.08,V=-1,F=.22,Q=-2.25,q=Math.PI/2,stone='#d08468',alt='#bf7258',post='#9c6b45',cream='#fff3df',mud='#8a5f42';
    a('box','#b9bfc9',c0,.1,V,2.6,.2,2.66);a('box',stone,c0,.85,V,2.4,1.4,2.44);
    for(let r=0;r<6;r++)for(let i=0;i<5;i++){const u=c0-1.02+i*.48+(r%2?.12:0);if(Math.abs(u-c0)>.55||r>4)a('box',alt,u,.32+r*.23,F+.01,.38,.17,.05);a('box',alt,u,.32+r*.23,Q-.0,.38,.17,.05)}
    for(const e of[-1,1])for(let r=0;r<6;r++)for(let i=0;i<5;i++)a('box',alt,c0+e*1.2,.32+r*.23,Q+.28+i*.48,.05,.17,.38);
    for(let r=0;r<4;r++)for(const v of[F-.06,Q+.06])a('box',r%2?stone:'#c97a60',c0,1.64+r*.2,v,2.2-r*.52,.21,.12);
    for(const e of[-1,1]){roof(c0+e*1.5,1.42,c0,2.62,V,2.95,'#e0604c','#c94f3f');for(const v of[F+.24,Q-.24])bar(cream,c0+e*1.5,1.42,c0,2.64,v,.13,.07)}a('cyl','#b8453a',c0,2.66,V,.09,2.98,.09,q,q);
    a('box','#4d3228',c0,.62,F+.03,.84,.84,.06);a('cyl','#4d3228',c0,1.04,F+.03,.42,.06,.42,q,q);for(const e of[-1,1])a('box',cream,c0+e*.47,.62,F+.05,.1,.86,.08);for(let i=0;i<7;i++){const w=i*q/3;a('box',cream,c0+Math.cos(w)*.47,1.04+Math.sin(w)*.47,F+.05,.27,.1,.08,w+q)}
    a('ball','#efcb62',c0-.15,.22,F+.1,.42,.07,.2);a('ball','#e2b84c',c0+.2,.22,F+.16,.3,.06,.16);
    // Schild mit Schwein im Giebel
    a('ball','#f9c0ba',c0,1.92,F+.08,.24,.22,.1);a('ball','#ee8f8e',c0,1.87,F+.18,.12,.09,.05);for(const e of[-1,1]){a('cone','#ee9a98',c0+e*.16,2.14,F+.08,.07,.15,.05,-e*.4);a('ball','#3a2c26',c0+e*.09,1.98,F+.17,.024,.032,.015);a('ball','#b85f62',c0+e*.04,1.87,F+.225,.017,.028,.01)}
    // Schlammbad mit niedrigem Zaun, vorn offen
    a('ball',mud,1.3,.03,-.72,.98,.07,1.05);a('ball','#a0714f',1.22,.06,-.62,.72,.06,.76);a('ball','#b98a66',1.05,.09,-.45,.26,.045,.18);a('ball',mud,1.75,.09,.08,.3,.07,.22);
    for(const[u,v]of[[.34,Q],[1.3,Q],[2.28,Q],[2.28,-1.05],[2.28,F]]){a('cyl',post,u,.45,v,.085,.9,.085);a('ball','#c98b52',u,.92,v,.1,.07,.1)}
    for(const h of[.32,.66]){a('cyl','#c98b52',1.3,h,Q,.05,2,.05,q);a('cyl','#c98b52',2.28,h,-1,.05,2.5,.05,q,q)}
    // Trog mit Karotten
    a('box',post,1.32,.24,Q+.45,1.5,.34,.46);a('box','#5a3a28',1.32,.4,Q+.45,1.32,.04,.3);for(let i=0;i<5;i++){a('ball','#ff9440',.86+i*.23,.45,Q+.4+(i%2)*.1,.13,.05,.05,0,i);a('ball','#7cc257',.98+i*.23,.48,Q+.4+(i%2)*.1,.05,.035,.05)}return}
  if(b===B.fold){   // Schafstall: vorn offen, Strohdach, Heuraufe und Futtertrog
    const V=-1,F=.3,Q=-2.3,q=Math.PI/2,wood='#d9a267',alt='#cb9257',post='#9c6b45',hay='#efcb62',slope=(v,h,w,g,col,d)=>a('box',col,0,(h+g)/2,(v+w)/2,Math.hypot(w-v,g-h)+.05,d,4.96,Math.atan2(g-h,w-v),-q);
    a('box','#b9bfc9',0,.06,V,4.6,.12,2.8);a('box',hay,0,.13,V,4.3,.04,2.5);for(let i=0;i<14;i++)a('ball',i%2?'#f6dc86':'#e2b84c',-2+hash(i,3,5)*4,.15,Q+.3+hash(i,7,5)*2,.22,.05,.12,0,i);
    for(let r=0;r<6;r++)a('box',r%2?wood:alt,0,.28+r*.29,Q,4.4,.28,.1);
    for(const e of[-1,1]){for(let r=0;r<6;r++)a('box',r%2?alt:wood,e*2.2,.28+r*.29,V,.1,.28,2.6);for(let r=0;r<3;r++)a('box',r%2?alt:wood,e*2.2,2+r*.28,V,.1,.28,2.1-r*.75);for(const v of[F,V,Q])a('cyl',post,e*2.2,1,v,.11,2,.11);
      a('ball',hay,e*2.2,1.45,V,.09,.2,.3)}
    for(const u of[-.73,.73]){a('cyl',post,u,.95,F,.09,1.9,.09);for(const s of[-1,1])bar(post,u,1.5,u+s*.4,1.88,F,.08,.08)}a('cyl',post,0,1.9,F,.09,4.6,.09,q);
    for(let i=0;i<5;i++){const t=i/5,T=(i+1)/5,c=i%2?'#e6be5e':'#d8ab49';slope(F+.45-t*1.75,1.78+t*1.12,F+.45-T*1.75,1.78+T*1.12,c,.24+(i%2)*.05);slope(Q-.45+t*1.75,1.78+t*1.12,Q-.45+T*1.75,1.78+T*1.12,c,.24+(i%2)*.05)}
    a('cyl','#caa045',0,1.76,F+.46,.14,4.96,.14,q);a('cyl','#caa045',0,1.76,Q-.46,.14,4.96,.14,q);a('cyl','#caa045',0,2.96,V,.2,5.04,.2,q);for(const u of[-1.6,0,1.6])a('cyl','#a5704a',u,2.96,V,.215,.1,.215,q);
    // Heuraufe an der Rückwand
    a('ball',hay,-.7,1.12,Q+.28,1,.3,.2);a('box',post,-.7,1.42,Q+.45,2.1,.07,.07);a('box',post,-.7,.8,Q+.2,2.1,.07,.07);for(let i=0;i<9;i++)lean(post,-1.66+i*.24,.8,Q+.2,1.42,Q+.45,.045,.045);
    a('box',post,1.45,.36,Q+.55,1.1,.3,.5);a('box','#7fb8d8',1.45,.5,Q+.55,.95,.04,.36);
    // Schild mit Schaf
    for(let i=0;i<9;i++)a('ball','#ffffff',Math.cos(i*.698)*.25,2.12+Math.sin(i*.698)*.25,F+.56,.12,.12,.07);a('ball','#f2d6bd',0,2.08,F+.62,.17,.2,.06);for(const e of[-1,1]){a('ball','#f2d6bd',e*.2,2.18,F+.6,.09,.05,.04,-e*.3);a('ball','#3a2c26',e*.07,2.13,F+.675,.025,.032,.015)}a('ball','#d98f86',0,1.99,F+.675,.04,.025,.015);return}
  if(b===B.well){   // Brunnen: Steinring, Winde mit Kurbel, Eimer am Seil, Ziegeldach
    const V=-1,q=Math.PI/2;a('cyl','#a9afba',0,.05,V,1.42,.1,1.42);
    for(let r=0;r<4;r++)for(let i=0;i<14;i++){const w=(i+(r%2)*.5)*.4488;a('ball',['#c5cad2','#b3b9c4','#d3d7de','#bcc2cc'][(i*3+r)%4],Math.cos(w)*.98,.24+r*.25,V+Math.sin(w)*.98,.17,.15,.25,0,-w)}
    a('cyl','#8d95a4',0,.45,V,.93,.8,.93);a('cyl','#3f8fb0',0,.86,V,.86,.02,.86);a('cyl','#62c6dd',0,.87,V,.7,.02,.7);
    for(let i=0;i<14;i++){const w=i*.4488;a('ball',i%2?'#dfe3e8':'#cfd4db',Math.cos(w)*.98,1.12,V+Math.sin(w)*.98,.2,.08,.26,0,-w)}
    for(const e of[-1,1]){a('box','#9c6b45',e*1.1,1.6,V,.17,3.1,.17);a('box','#b57a44',e*1.1,.14,V,.36,.24,.5);bar('#b57a44',e*1.1,2.4,e*.7,2.98,V,.1,.1);
      a('box','#a5704a',e*1.1,3.02,V,.12,.12,1.9);for(const s of[-1,1])lean('#a5704a',e*1.1,2.98,V+s*.95,3.62,V,.1,.1)}
    a('cyl','#a5704a',0,2.2,V,.13,2.1,.13,q);for(let i=0;i<5;i++)a('cyl','#e3c78d',-.16+i*.08,2.2,V,.165,.07,.165,q);a('cyl','#8d95a4',1.32,2.2,V,.04,.34,.04,q);a('box','#8d95a4',1.48,2.02,V,.06,.42,.07);a('cyl','#c98b52',1.58,1.84,V,.05,.24,.05,q);
    a('cyl','#e3c78d',.03,1.85,V+.14,.025,.62,.025);a('taper','#b57a44',.03,1.36,V+.14,.24,.36,.24,Math.PI);a('cyl','#8d95a4',.03,1.29,V+.14,.215,.05,.215);a('cyl','#8d95a4',.03,1.48,V+.14,.24,.05,.24);a('cyl','#5cb8d4',.03,1.53,V+.14,.2,.03,.2);
    for(const s of[-1,1])for(let i=0;i<4;i++){const t=i/4,T=(i+1)/4;lean(i%2?'#d9604e':'#c94f3f',0,2.88+t*.8,V+s*(1.12-t*1.12),2.88+T*.8+.03,V+s*(1.12-T*1.12),.11+(i%2)*.03,2.7)}
    a('cyl','#b8463a',0,3.72,V,.1,2.78,.1,q);for(const e of[-1,1])a('ball','#ffcf4a',e*1.4,3.72,V,.12);return}
  if(b===B.glasshouse){   // Gewächshaus: Ziegelsockel, weißer Rahmen, Beete innen; die Scheiben setzt syncGlass
    const V=-1.5,F=.3,K=-3.3,w='#fbfaf4',g='#cfd8d6',n=4;a('box','#b9bfc9',0,.06,V,4.76,.12,3.76);a('box','#e2cda4',0,.13,V,1.2,.04,3.5);
    for(const e of[-1,1]){a('box','#c4714f',e*2.3,.36,V,.16,.6,3.7);for(let r=0;r<3;r++)a('box','#e0a58a',e*2.3,.2+r*.19,V,.175,.025,3.71);a('box',w,e*2.3,.69,V,.24,.07,3.8)}
    for(const f of[F,K])for(const e of f===F?[-1,1]:[0]){a('box','#c4714f',e*1.45,.36,f,e?1.75:4.6,.6,.16);for(let r=0;r<3;r++)a('box','#e0a58a',e*1.45,.2+r*.19,f,e?1.75:4.6,.025,.175);a('box',w,e*1.45,.69,f,e?1.8:4.7,.07,.24)}
    for(const e of[-1,1]){for(let i=0;i<=n;i++){const v=K+(F-K)*i/n;a('box',w,e*2.3,1.6,v,.11,1.8,.11);bar(w,e*2.36,2.48,0,3.78,v,.1,.1)}
      a('box',w,e*2.3,2.5,V,.15,.13,3.86);a('box',w,e*1.18,3.17,V,.08,.08,3.7);a('box',g,e*2.3,1.6,V,.05,.05,3.6);
      for(const f of[F,K]){a('box',w,e*1.45,1.6,f,1.6,.06,.07);a('box',w,e*1.45,1.6,f,.07,1.8,.07);a('box',w,e*1.45,2.72,f,.07,.5,.07)}}
    for(const f of[F,K]){a('box',w,0,2.5,f,4.6,.11,.11);a('box',w,0,3.1,f,.07,1.2,.07)}a('box',w,0,3.8,V,.17,.13,3.9);for(const f of[F+.1,K-.1])a('ball',g,0,3.92,f,.1,.14,.1);
    for(const e of[-1,1]){a('box',w,e*.62,1.27,F+.04,.1,2.42,.12);a('box',w,e*.05,1.27,F+.05,.07,2.3,.09)}a('box',w,0,1.05,F+.05,1.2,.08,.09);a('box','#6fae7b',0,.4,F+.05,1.16,.62,.06);a('ball','#ffcf4a',.15,1.2,F+.13,.06);
    for(const e of[-1,1]){a('box','#a5704a',e*1.45,.42,V,1.3,.5,3.2);a('box','#6d4a34',e*1.45,.66,V,1.18,.06,3.08);
      for(let i=0;i<4;i++){const v=K+.55+i*.83,u=e*1.45;if(e<0){a('cyl','#c98b52',u,1.4,v,.025,1.5,.025);for(let k=0;k<5;k++)a('lo',k%2?'#5fa646':'#7cc257',u+Math.cos(k*2.2+i)*.17,.9+k*.26,v+Math.sin(k*2.2+i)*.17,.24,.16,.22);for(let k=0;k<4;k++)a('lo','#e8483a',u+Math.cos(k*1.8+i)*.3,1+k*.24,v+Math.sin(k*1.8+i)*.3,.09)}
        else if(i%2){a('ball','#6db84a',u,.85,v,.42,.22,.36);for(let k=0;k<6;k++)a('lo','#ee4757',u+Math.cos(k)*.36,.82+(k%3)*.08,v+Math.sin(k)*.32,.08,.1,.08)}else{for(let k=0;k<6;k++){const w=k*1.047;a('ball',k%2?'#f5922f':'#ffa448',u+Math.cos(w)*.16,.9,v+Math.sin(w)*.16,.2,.25,.2)}a('cyl','#5fa646',u,1.18,v,.035,.14,.035);for(const s of[-1,1])a('lo','#6db84a',u+s*.42,.78,v+s*.15,.22,.05,.2)}}}
    return}
  if(b===B.tower){   // Aussichtsturm: Steinsockel, Holzgerüst mit Treppen, Plattform in 10 Blöcken Höhe, Zeltdach
    const V=-1,L='#a5704a',P1='#e0ad76',P2='#c98b52',q=Math.PI/2,r=h=>1.3-h*.045;
    a('box','#a9afba',0,.12,V,2.98,.24,2.98);a('box','#c5cad2',0,.75,V,2.72,1.1,2.72);for(let k=0;k<4;k++)for(let i=0;i<5;i++)for(const e of[-1,1]){const o=-1.08+i*.54,c=['#d6dae0','#b3b9c4','#c9ced6'][(i+k*2)%3];a('ball',c,o,.36+k*.26,V+e*1.34,.26,.13,.08);a('ball',c,e*1.34,.36+k*.26,V+o,.08,.13,.26)}a('box','#8d95a4',0,1.35,V,2.86,.14,2.86);
    a('box',L,0,.72,V+1.4,.9,1.3,.12);a('box','#7a5236',0,.7,V+1.45,.72,1.16,.1);for(const u of[-.18,.18])a('box',L,u,.7,V+1.51,.03,1.1,.03);a('ball','#ffcf4a',.24,.7,V+1.54,.05);
    for(const e of[-1,1])for(const f of[-1,1]){const A=r(1.4),Z=r(9.8);for(let i=0;i<4;i++){const h=1.4+i*2.1,t=(h-.35)/8.4;a('cyl',i%2?'#b57a44':L,e*(A+(Z-A)*((h+1.05-1.4)/8.4)),h+1.05,V+f*(A+(Z-A)*((h+1.05-1.4)/8.4)),.15,2.16,.15)}}
    for(let i=0;i<4;i++){const h=1.5+i*2.08,H2=h+2.08,A=r(h),Z=r(H2);
      for(const f of[-1,1]){const v=V+f*(A+Z)/2;bar(P2,-A,h,Z,H2,v+f*.05,.12,.09);bar(P2,A,h,-Z,H2,v+f*.09,.12,.09);lean(P2,f*((A+Z)/2+.05),h,V-A,H2,V+Z,.12,.09);lean(P2,f*((A+Z)/2+.09),h,V+A,H2,V-Z,.12,.09);
        a('box',L,0,H2,V+f*Z,2*Z+.2,.15,.15);a('box',L,f*Z,H2,V,.15,.15,2*Z+.2)}
      if(i<3)a('box',P1,0,H2+.02,V,2*Z-.1,.09,2*Z-.1);const s=i%2?-1:1;for(let k=0;k<8;k++)a('box',k%2?P1:'#d39c63',s*(-.75+k*.21),h+.2+k*.24,V+(i%2?-.35:.35),.26,.06,.6)}
    for(let i=0;i<9;i++)a('box',i%2?P1:'#d39c63',-1.4+i*.35,9.92,V,.34,.16,3.16);for(const f of[-1,1]){a('box',L,0,9.86,V+f*1.6,3.36,.22,.12);a('box',L,f*1.6,9.86,V,.12,.22,3.36);bar(L,f*1.05,9.1,f*1.55,9.8,V+1.2,.1,.1);bar(L,f*1.05,9.1,f*1.55,9.8,V-1.2,.1,.1)}
    for(const e of[-1,1])for(const f of[-1,1])a('cyl',L,e*1.52,11.3,V+f*1.52,.09,2.7,.09);
    for(const f of[-1,1]){for(const h of[10.35,10.9]){a('cyl',P1,0,h,V+f*1.52,.055,3.04,.055,q);a('cyl',P1,f*1.52,h,V,.055,3.04,.055,q,q)}for(let i=1;i<6;i++){a('cyl',P2,-1.52+i*.507,10.45,V+f*1.52,.035,.9,.035);a('cyl',P2,f*1.52,10.45,V-1.52+i*.507,.035,.9,.035)}}
    for(let k=0;k<5;k++)a('taper',k%2?'#d9604e':'#c94f3f',0,12.7+k*.3,V,2.6*(1-k*.2),.34,2.6*(1-k*.2),0,0);a('ball','#ffcf4a',0,14.25,V,.13);a('cyl','#8d95a4',0,14.7,V,.03,1,.03);a('box','#ffcf4a',.32,14.98,V,.6,.36,.03);return}
  if(b===B.fountain){   // Springbrunnen: rundes Becken, zwei Schalen, Wasserbögen
    const V=-2,S1='#d6dae0',S2='#bcc2cc',S3='#a9afba',W1_='#62c6dd',W2_='#a9e4f0',ci=(r,h,q,f)=>{for(let i=0;i<q;i++){const w=i*Math.PI*2/q;f(Math.cos(w)*r,h,V+Math.sin(w)*r,i,w)}};
    a('cyl',S3,0,.06,V,2.45,.12,2.45);a('cyl','#7fb6c8',0,.3,V,2.02,.4,2.02);a('cyl',W1_,0,.53,V,1.98,.03,1.98);a('cyl',W2_,0,.55,V,1.3,.02,1.3);a('cyl',W1_,0,.56,V,1.1,.02,1.1);
    ci(2.12,.36,22,(u,h,v,i,w)=>{a('ball',i%2?S1:S2,u,h,v,.2,.32,.33,0,-w);a('ball',i%2?'#e6e9ed':S1,u,h+.31,v,.24,.09,.34,0,-w)});
    ci(2.12,.95,8,(u,h,v)=>{a('ball','#ffcf4a',u,h-.1,v,.12)});
    a('cyl',S2,0,.62,V,.5,.3,.5);a('taper',S1,0,1.1,V,.3,.9,.3);a('ball',S1,0,1.62,V,1.12,.3,1.12);a('cyl',S2,0,1.76,V,1.16,.08,1.16);a('cyl',W1_,0,1.81,V,1.04,.03,1.04);
    a('taper',S1,0,2.15,V,.2,.75,.2);a('ball',S1,0,2.6,V,.6,.2,.6);a('cyl',S2,0,2.7,V,.63,.07,.63);a('cyl',W2_,0,2.74,V,.54,.03,.54);a('ball','#ffcf4a',0,2.95,V,.17,.24,.17);
    for(let k=0;k<5;k++)a('lo',k%2?W2_:'#e4f8fb',0,3.2+k*.14,V,.1-k*.012,.12,.1-k*.012);
    ci(1,0,8,(u,_,v,i,w)=>{for(let k=0;k<7;k++){const t=k/6,r=.58+t*.42;a('lo',k%2?W2_:'#d6f3f8',Math.cos(w)*r,2.76+.2*Math.sin(t*3)-t*t*.95,V+Math.sin(w)*r,.05,.09,.05)}});
    ci(1,0,12,(u,_,v,i,w)=>{for(let k=0;k<9;k++){const t=k/8,r=1.12+t*.5;a('lo',k%2?W2_:'#d6f3f8',Math.cos(w)*r,1.82+.2*Math.sin(t*3)-t*t*1.25,V+Math.sin(w)*r,.055,.1,.055)}a('lo','#f2fcfe',Math.cos(w)*1.64,.57,V+Math.sin(w)*1.64,.14,.03,.14)});return}
  if(b===B.balloon){   // Heißluftballon: Startplatz, Korb, Brenner, gestreifte Hülle
    const V=-2,q=Math.PI/2,C4=['#e8584a','#fff3df','#ffc638','#fff3df','#4f9fd8','#fff3df'];a('cyl','#a5704a',0,.07,V,1.9,.14,1.9);a('cyl','#e0ad76',0,.15,V,1.75,.04,1.75);for(let i=-4;i<5;i++)a('box','#c98b52',i*.38,.172,V,.03,.01,2*Math.sqrt(3.06-(i*.38)**2));
    a('box','#b57a44',0,.75,V,1.3,1.05,1.3);for(let k=0;k<5;k++)for(const f of[-1,1]){a('cyl',k%2?'#d9a35f':'#c98b52',0,.33+k*.21,V+f*.65,.09,1.32,.09,q);a('cyl',k%2?'#c98b52':'#d9a35f',f*.65,.33+k*.21,V,.09,1.32,.09,q,q)}
    a('box','#5c3d2b',0,1.24,V,1.14,.1,1.14);for(const f of[-1,1]){a('cyl','#8a5e3a',0,1.33,V+f*.66,.1,1.4,.1,q);a('cyl','#8a5e3a',f*.66,1.33,V,.1,1.4,.1,q,q);for(const e of[-1,1]){a('ball','#8a5e3a',e*.66,1.33,V+f*.66,.12);a('cyl','#c9a67c',e*.63,2.1,V+f*.63,.03,1.6,.03);a('ball','#d9b87f',e*.45,.62,V+f*.82,.14,.2,.12)}}
    a('box','#8d95a4',0,2.3,V,1.3,.06,.08);a('box','#8d95a4',0,2.3,V,.08,.06,1.3);a('cyl','#c3cad4',0,2.38,V,.17,.24,.17);const g=m.glow;m.glow=[.6,.4,.1,0];a('cone','#ffb03a',0,2.72,V,.14,.5,.14);a('cone','#fff0a0',0,2.65,V,.08,.32,.08);m.glow=g;
    a('cyl','#7a5038',0,2.93,V,.68,.1,.68);
    const n=12,P_=[[2.95,.66],[3.5,1.12],[4.1,1.62],[4.75,1.98],[5.4,2.1],[6.05,1.95],[6.65,1.52],[7.15,.92],[7.4,.35]];   // Hülle aus Streifen
    for(let i=0;i<n;i++){const w=(i+.5)*Math.PI*2/n;for(let k=0;k<8;k++){const[h,r]=P_[k],[H_,R_]=P_[k+1],rm=(r+R_)/2,l=Math.hypot(H_-h,R_-r);a('ball',C4[i%6],Math.cos(w)*rm*.86,(h+H_)/2,V+Math.sin(w)*rm*.86,rm*.2+.08,l*.72,rm*.275+.03,Math.atan2(r-R_,H_-h),-w)}}
    a('ball','#e8584a',0,7.42,V,.42,.14,.42);a('ball','#ffcf4a',0,7.6,V,.12);for(let i=0;i<10;i++){const w=i*.628;a('lo',['#ffcf4a','#e8584a'][i%2],Math.cos(w)*.72,2.8,V+Math.sin(w)*.72,.13,.17,.13)}return}
  if(b===B.castle){   // Burg: Mauer mit Zinnen, vier Ecktürme, Bergfried, Tor mit Zugbrücke
    const V=-2.5,q=Math.PI/2,S1='#cfd4db',S2='#b9bfc9',S3='#a3aab6',RO='#4f7fc0',RD_='#3f6aa6',win=(u,h,v,o)=>{a('box','#f3e6cd',u,h,v,.36,.62,.08,0,o);a('box','#4d3a52',u,h-.02,v,.24,.48,.11,0,o)};
    a('box',S3,0,.12,V,6.7,.24,5.7);const X_=2.65,Z_=2.15;
    for(const f of[-1,1]){a('box',S1,0,1.6,V+f*Z_,5.2,2.9,.6);a('box',S1,f*X_,1.6,V,.6,2.9,4.2);a('box',S2,0,3.08,V+f*Z_,5.2,.12,.76);a('box',S2,f*X_,3.08,V,.76,.12,4.2);
      for(let i=-3;i<4;i++)a('box',i%2?S1:'#dde1e6',i*.56,3.34,V+f*(Z_+.2),.34,.42,.26);for(let i=-2;i<3;i++)a('box',i%2?S1:'#dde1e6',f*(X_+.2),3.34,V+i*.6,.26,.42,.34);
      for(let k=0;k<5;k++)for(let i=0;i<7;i++){const o=-1.75+i*.58+(k%2)*.29;if((i*3+k*5)%4<2&&!(f>0&&Math.abs(o)<1&&k<4))a('ball',(i+k)%3?S2:'#dfe3e8',o,.55+k*.55,V+f*(Z_+.3),.24,.13,.05);if((i+k*3)%4<2&&i<6)a('ball',(i+k)%3?S2:'#dfe3e8',f*(X_+.3),.55+k*.55,V+o,.05,.13,.24)}}
    for(const e of[-1,1])for(const f of[-1,1]){const u=e*X_,v=V+f*Z_;a('cyl',S2,u,.25,v,.86,.5,.86);a('cyl',S1,u,2.4,v,.74,4.4,.74);for(const h of[1.4,2.9,4.2])a('cyl',S2,u,h,v,.76,.08,.76);a('cyl',S2,u,4.65,v,.88,.2,.88);for(let i=0;i<8;i++){const w=i*.785;a('box','#dde1e6',u+Math.cos(w)*.76,4.92,v+Math.sin(w)*.76,.24,.36,.34,0,-w)}
      a('cyl',S1,u,5,v,.6,.5,.6);a('cone',RO,u,6.1,v,.86,1.8,.86);a('cyl',RD_,u,5.24,v,.87,.08,.87);a('cyl','#8a5e3a',u,7.2,v,.025,.6,.025);a('box',f*e>0?'#e0604c':'#ffcf4a',u+.2,7.36,v,.38,.24,.03);
      win(u,2.2,v+f*.73,0);win(u,3.6,v+f*.73,0);win(u+e*.73,3.2,v,q)}
    // Bergfried
    a('box',S1,0,3.4,V-.4,2.3,6.4,2.1);for(const h of[2.2,4,5.6])a('box',S2,0,h,V-.4,2.36,.1,2.16);a('box',S2,0,6.6,V-.4,2.7,.24,2.5);for(let i=-2;i<3;i++)for(const f of[-1,1]){a('box','#dde1e6',i*.58,6.92,V-.4+f*1.15,.34,.42,.22);a('box','#dde1e6',f*1.25,6.92,V-.4+i*.53,.22,.42,.32)}
    a('box',S1,0,6.95,V-.4,1.7,.5,1.5);a('cone',RO,0,8,V-.4,1.35,1.8,1.25);a('cyl',RD_,0,7.14,V-.4,1.36,.08,1.26);a('cyl','#8a5e3a',0,9.1,V-.4,.03,.7,.03);a('box','#e0604c',.3,9.26,V-.4,.58,.34,.03);
    for(const h of[3.7,4.9])for(const u of[-.55,.55]){win(u,h,V+.66,0);win(u,h,V-1.46,0)}for(const e of[-1,1])win(e*1.16,4.9,V-.4,q);a('cyl','#fff6e2',0,5.95,V+.67,.26,.06,.26,q,q);a('box','#4a3226',.0,6.02,V+.71,.03,.17,.02);a('box','#4a3226',.06,5.95,V+.71,.14,.03,.02);
    // Tor
    const F=V+Z_+.3;a('box',S2,0,1.5,F+.02,1.9,2.9,.3);a('box','#dde1e6',0,3.05,F+.02,2.1,.2,.42);a('box','#4d3228',0,1.02,F+.12,1.12,1.7,.16);a('ball','#4d3228',0,1.86,F+.12,.56,.5,.08);for(let i=-2;i<3;i++)a('cyl','#8d95a4',i*.23,1.25,F+.21,.03,2,.03);for(const h of[.6,1.1,1.6,2.05])a('box','#8d95a4',0,h,F+.21,1.1,.05,.04);
    for(const e of[-1,1]){a('box','#e0604c',e*.76,2.15,F+.19,.24,.8,.04);a('ball','#ffcf4a',e*.76,2.25,F+.22,.07,.07,.02);a('cyl','#6b4630',e*.5,1.2,F+.42,.02,1.7,.02)}
    a('box','#a5704a',0,.27,F+.36,1.2,.1,.6);for(let i=-2;i<3;i++)a('box','#8a5e3a',i*.24,.33,F+.36,.03,.02,.6);return}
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
