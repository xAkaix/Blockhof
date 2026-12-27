// Wasser der Oberwelt: bewegte Seen und das Meer mit Meeresgrund, Algen, Seerosen, Schilf, Steinen, Fischen und Fröschen. Die Höhlenseen zeichnet magic.js.
const WTOP=WATER+.86, WRIP=8, isSea=(x,z)=>rimD(x,z)<9;
// Wassertiefe einer Zelle in Blöcken, 0 = kein Wasser an der Oberfläche
function wetD(x,z){if(!inW(x,z))return Math.max(.6,WTOP-seaY(x+.5,z+.5));if(W[idx(x,WATER,z)]!==B.water||hallOn&&hallQ(x,z)<1.15)return 0;let y=WATER;while(y>-DEEP&&W[idx(x,y,z)]===B.water)y--;return WTOP-y-1}
const wetF=(x,z)=>wetD(Math.floor(x),Math.floor(z));

/* ---------- Die Wasserfläche ---------- */
const WU={uT:{value:0},uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color},uTop:{value:new THREE.Color},uHor:{value:new THREE.Color},uLit:{value:new THREE.Color},uFog:{value:new THREE.Color},uFar:{value:new THREE.Vector2},uRain:{value:0},uSee:{value:new THREE.Vector4(0,0,1,1)},uSp:{value:null},uSpM:{value:new THREE.Matrix4},uSpA:{value:0},uMoor:{value:[new THREE.Vector4(0,0,.001,.001),new THREE.Vector4(0,0,.001,.001)]},uRip:{value:[...Array(WRIP)].map(()=>new THREE.Vector4(0,0,-99,0))}};
const matWasser=new THREE.ShaderMaterial({uniforms:WU,transparent:true,side:THREE.DoubleSide,vertexShader:`attribute vec3 wa;attribute vec3 ba;varying vec3 vB;varying vec3 vP;varying vec3 vA;varying float vZ;void main(){vP=position;vA=wa;vB=ba;vec4 m=viewMatrix*vec4(position,1.);vZ=-m.z;gl_Position=projectionMatrix*m;}`,
fragmentShader:`precision highp float;uniform float uT,uRain;uniform vec3 uSun,uSunC,uTop,uHor,uLit,uFog;uniform vec2 uFar;uniform vec4 uRip[${WRIP}],uSee,uMoor[2];uniform sampler2D uSp;uniform mat4 uSpM;uniform float uSpA;varying vec3 vB;varying vec3 vP;varying vec3 vA;varying float vZ;
float rnd(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),f.x),f.y);}
vec2 wave(vec2 p,vec2 d,float k,float w,float a){return d*(a*cos(dot(d,p)*k-uT*w));}
void main(){
  vec2 p=vP.xz;float dist=length(cameraPosition-vP),D=vA.x,S=vA.y,sea=vA.z;
  vec2 fl=vec2(.22,.09)*uT,w=p+1.6*vec2(vn(p*.21+uT*.05),vn(p.yx*.21+9.-uT*.04));   // Strömung
  if(D<-.5){ // Ausläufer: Wasser läuft den Sand hinauf und zurück, der Sand bleibt nass
    float ph=uT*.66+vn(p*.13)*9.,reach=.95+.75*sin(ph)+.3*vn(p*1.4+uT*.1),wet=1.-smoothstep(1.7,2.15,S+.3*vn(p*1.4)),in_=smoothstep(0.,.05,reach-S),m=vn(p*5.+fl*2.)*.55+vn(p*11.-fl*3.)*.45;
    float edge=in_*smoothstep(.32,.0,reach-S),lace=in_*smoothstep(.52,.74,m)*.6;float fo=clamp(edge*(.6+.6*m)+lace,0.,1.);
    vec3 c=mix(vec3(.36,.27,.17)*uLit,mix(vec3(.42,.86,.86),uHor,.35)*uLit,in_*.8);c=mix(c,vec3(.98,1.,1.)*uLit,fo);float a=max(wet*.3,max(in_*.42,fo*.95)),h=smoothstep(uFar.x,uFar.y,vZ);if(a<.01)discard;gl_FragColor=vec4(mix(c,uFog,h),a);return;}
  float fine=1./(1.+dist*dist*.004);
  vec2 g=wave(w,vec2(.86,.51),1.15,1.25,.050)+wave(w,vec2(-.35,.94),1.9,1.6,.042)+wave(w,vec2(.97,-.24),2.9,2.1,.034*fine)+wave(w,vec2(.42,-.91),.55,.8,.055*sea)+wave(w,vec2(.6,.8),4.6,2.7,.028*fine);
  vec2 q=p*2.3+fl*2.3,r=p*5.1-fl.yx*3.2;float a0=vn(q),b0=vn(r);
  g+=fine*(vec2(vn(q+vec2(.35,0.))-a0,vn(q+vec2(0.,.35))-a0)*.34+vec2(vn(r+vec2(.35,0.))-b0,vn(r+vec2(0.,.35))-b0)*(.2+.5*uRain));
  g*=mix(.62,1.15,sea)*mix(1.,.45,smoothstep(25.,100.,dist));float ring=0.,calm=(1.-smoothstep(.5,1.,length((p-uSee.xy)/uSee.zw)))*(1.-.75*uRain),moor=0.;for(int i=0;i<2;i++)moor=max(moor,1.-smoothstep(1.,1.7,length((p-uMoor[i].xy)/uMoor[i].zw)));calm=max(calm,moor*.8*(1.-.7*uRain));g*=1.-.9*calm;   // in der Mitte des Spiegelsees ist es fast windstill

  for(int i=0;i<${WRIP};i++){vec4 R=uRip[i];float a=uT-R.z;if(a<0.||a>2.4)continue;vec2 d=p-R.xy;float l=length(d)+.001,e=l-.15-a*.95,h=exp(-e*e*46.)+.6*exp(-(e+.32)*(e+.32)*60.);h*=(1.-a/2.4)*R.w;g+=d/l*h*.55;ring+=h;}
  vec3 n=normalize(vec3(-g.x,1.,-g.y)),V=(cameraPosition-vP)/dist,R=reflect(-V,n);R.y=abs(R.y);
  float fr=.025+.975*pow(1.-max(dot(n,V),0.),5.);fr=mix(fr,.12+.88*pow(1.-max(dot(n,V),0.),1.7),calm);
  vec3 sky=mix(uHor,uTop,smoothstep(.02,.62,R.y));
  if(uSpA>.01){vec4 sc=uSpM*vec4(vP,1.);vec2 su=clamp(sc.xy/sc.w+vec2(g.x,g.y)*.13,.003,.997);sky=mix(sky,texture2D(uSp,su).rgb,uSpA*mix(.65,1.,calm));}
  float thick=1.-exp(-D*mix(.5,.25,sea));
  vec3 body=mix(mix(vec3(.34,.70,.55),vec3(.16,.84,.88),sea),mix(vec3(.04,.33,.36),vec3(.01,.33,.62),sea),thick)*uLit;body=mix(body,mix(vec3(.20,.17,.08),vec3(.045,.04,.025),thick)*uLit,moor);
  body*=.92+.55*dot(g,vec2(.7,.5));
  // Lichtnetz am Grund
  vec2 c=p*1.25;float k=abs(vn(c+fl*1.6)-vn(c*1.07-fl.yx*2.+4.)),net=smoothstep(.13,.0,k)*exp(-D*.75)*fine;body+=net*.5*uSunC;
  vec3 col=mix(body,sky,fr*mix(.82,.96,calm));
  float al=max(max(.1+.9*thick,fr),smoothstep(24.,42.,dist));al=mix(al,max(.12+.7*thick,fr),calm*(1.-smoothstep(18.,40.,dist)));
  // Sonne und Mond glitzern auf den Wellen
  float s=max(dot(R,uSun),0.);col+=uSunC*(pow(s,260.)*2.2+pow(s,28.)*.16);al=max(al,min(1.,pow(s,260.)*2.));
  // Schaum: ein schmaler Saum am Ufer, am Meer laufen Wellen auf den Strand
  float m=vn(p*3.1+fl*3.)*.6+vn(p*7.3-fl*4.)*.4,f=smoothstep(.3+.07*sin(uT*.9+p.x*.6+p.y*.4),.04,S)*smoothstep(.36,.62,m+.12)*mix(.35,.8,sea);
  if(sea>.5&&S<5.6)for(int i=0;i<2;i++){ // Brandung: Wellenkämme laufen auf den Strand zu, dahinter bleibt Schaum zurück
    float u=fract(uT*.085+vn(p*.09)*1.1+float(i)*.5),x=5.2*(1.-u)-S,k=smoothstep(.05,.4,u)*(.55+.45*vn(p*.45+float(i)*7.)); // x>0: vor der Welle
    float crest=smoothstep(.05,-.03,x)*smoothstep(-.5-.5*u,-.05,x),trail=step(x,0.)*exp(x*1.1)*smoothstep(.5,.72,m)*.75;f+=k*(crest*smoothstep(.1,.42,m)*1.35+trail);col*=1.-.14*k*smoothstep(.5,.0,abs(x-.28));}
  if(vB.z>.01){ // Bach: Strähnen und kleine Schaumkronen ziehen mit der Strömung
    float st=vB.x-uT*1.15,qy=vB.y+.25*sin(vB.x*1.3),e1=vn(vec2(qy*2.8,st*.75)),e2=vn(vec2(qy*6.+9.,st*1.7-uT*.25)),k=e1*.6+e2*.4;
    col+=vB.z*(k-.5)*.34*uLit;f+=vB.z*(smoothstep(.66,.84,k)*.5+smoothstep(.5,.0,S)*smoothstep(.45,.75,e2)*.45);al=max(al,vB.z*.35);}
  f+=ring*.16;f=clamp(f,0.,1.);col=mix(col,(uLit*.85+.12*uSunC)*vec3(.98,1.,1.),f);al=max(al,f*.9);
  float h=smoothstep(uFar.x,uFar.y,vZ);gl_FragColor=vec4(mix(col,uFog,h),max(al,h));}`});
// 16 Felder zu 52 × 52 Zellen und das Meer ringsum: So muss beim Bauen im Wasser nur ein kleines Stück neu berechnet werden
const WREG=N/4, WRJ=48, WRN=17+12, wrBox=k=>k<17?[-OFF+(k%4)*WREG,-OFF+(k>>2)*WREG,WREG,WREG]:[JX0+(k-17)%4*WRJ,JZ0+((k-17)/4|0)*WRJ,Math.min(WRJ,JX1-JX0-(k-17)%4*WRJ),WRJ], wasser=grp(...[...Array(WRN)].map(()=>{const o=new THREE.Mesh(new THREE.BufferGeometry,matWasser);o.frustumCulled=false;o.renderOrder=-1;return o}));scene.add(wasser);
const wetReg=new Set([...Array(WRN).keys()]);let wripN=0;const wetDirty=new Set;
function wripple(x,z,s){WU.uRip.value[wripN++%WRIP].set(x,z,WU.uT.value,s)}
function wetChanged(x,z){for(const a of[-1,0,1])for(const c of[-1,0,1]){wetDirty.add(((x+a)>>4)+','+((z+c)>>4));const X=x+a*3,Z=z+c*3;if(inJ(X,Z))wetReg.add(17+((X-JX0)/WRJ|0)+4*((Z-JZ0)/WRJ|0));else if(inW(X,Z))wetReg.add(((X+OFF)/WREG|0)+4*((Z+OFF)/WREG|0))}}
function buildWater(k){wetReg.delete(k);
  const p=[],w=[],bq=[],ix=[],[X0,Z0,XL,ZL]=wrBox(k),w_=XL+16,D=new Float32Array(w_*(ZL+16));if(k!==16)for(let z=0;z<ZL+16;z++)for(let x=0;x<w_;x++)D[z*w_+x]=wetD(X0-8+x,Z0-8+z);
  const d=(x,z)=>D[(z-Z0+8)*w_+x-X0+8],cor=(x,z)=>(d(x,z)+d(x-1,z)+d(x,z-1)+d(x-1,z-1))/4,V=(x,z,a,b,c)=>{p.push(x,WTOP,z);w.push(a,b,c);const r=c?0:brookRun(x,z);if(r){const o=brookAt(x,z);bq.push(o[0],o[1],r)}else bq.push(0,0,0)};
  const quad=(b,n)=>{for(let c=0;c<n;c++)for(let a=0;a<n;a++){const q=b+c*(n+1)+a;ix.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}};
  if(k!==16)for(let z=Z0;z<Z0+ZL;z++)for(let x=X0;x<X0+XL;x++){if(!d(x,z))continue;const s=+isSea(x,z),K=s?6:2;let near=false;for(let c=-K;c<=K&&!near;c++)for(let a=-K;a<=K;a++)if(!d(x+a,z+c)){near=true;break}
    const n=near?2:1,b=p.length/3,K1=s?7:3,q=[cor(x,z),cor(x+1,z),cor(x,z+1),cor(x+1,z+1)];
    for(let c=0;c<=n;c++)for(let a=0;a<=n;a++){const u=a/n,v=c/n;let e=s?6:2.5;if(near)for(let C=-K1;C<=K1;C++)for(let A=-K1;A<=K1;A++)if(!d(x+A,z+C))e=Math.min(e,Math.hypot(Math.max(0,A-u,u-A-1),Math.max(0,C-v,v-C-1)));V(x+u,z+v,(q[0]*(1-u)+q[1]*u)*(1-v)+(q[2]*(1-u)+q[3]*u)*v,e,s)}
    quad(b,n)}
  // Auslaufende Wellen auf dem Sand: wa.x = -1, wa.y = Abstand vom Wasser
  if(k!==16)for(let z=Z0;z<Z0+ZL;z++)for(let x=X0;x<X0+XL;x++){if(rimD(x,z)>9||d(x,z)||topOf(x,z)!==WATER||at(x,WATER,z)!==B.sand)continue;let hit=false;for(let c=-2;c<3;c++)for(let a=-2;a<3;a++)if(d(x+a,z+c))hit=true;if(!hit)continue;const b=p.length/3;
    for(let c=0;c<3;c++)for(let a=0;a<3;a++){const u=a/2,v=c/2;let e=3;for(let C=-3;C<4;C++)for(let A=-3;A<4;A++)if(d(x+A,z+C))e=Math.min(e,Math.hypot(Math.max(0,A-u,u-A-1),Math.max(0,C-v,v-C-1)));p.push(x+u,WATER+1.018,z+v);w.push(-1,e,1);bq.push(0,0,0)}quad(b,2)}
  // Meer rund um die Karte: innen feiner, draußen bis zum Horizont
  if(k===16){const L=-OFF,R=N-OFF,U=JZ1,f=(x,z)=>WTOP-seaY(x,z);for(let z=L-48;z<U+48;z+=4)for(let x=L-48;x<R+48;x+=4){if(inW(x,z))continue;const b=p.length/3;for(const[a,c]of[[0,0],[4,0],[0,4],[4,4]])V(x+a,z+c,f(x+a,z+c),6,1);quad(b,1)}
  const o=[L-460,L-48,R+48,R+460],oz=[L-460,L-48,U+48,U+460];for(let j=0;j<3;j++)for(let i=0;i<3;i++){if(i===1&&j===1)continue;const b=p.length/3;for(const[a,c]of[[0,0],[1,0],[0,1],[1,1]])V(o[i+a],oz[j+c],14,6,1);quad(b,1)}}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('wa',new THREE.Float32BufferAttribute(w,3));g.setAttribute('ba',new THREE.Float32BufferAttribute(bq,3));g.setIndex(ix);const m=wasser.children[k];m.geometry.dispose();m.geometry=g;m.visible=ix.length>0}

/* ---------- Was im und am Wasser wächst ---------- */
// sw = wie weit etwas in der Strömung schwingt, Versatz, wie weit es auf und ab schaukelt
const matSway=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});matSway.onBeforeCompile=s=>{matP.onBeforeCompile(s);s.uniforms.uT=WU.uT;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 sw;uniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=(sin(uT*.95+sw.y+position.y*1.1)*.7+.45)*sw.x;transformed.z+=cos(uT*.8+sw.y*1.7+position.y*.9)*.5*sw.x;transformed.y+=(sin(uT*1.3+position.x*.9+position.z*.6)*.6+sin(uT*.8+sw.y))*sw.z;')};
class Pond extends Plain{
  constructor(){super();this.sw=[]}
  // ein flaches Blatt: vom Fuß (x,y,z) nach oben, h hoch, w breit, k = Schwung an der Spitze, l = Neigung
  blade(c,x,y,z,h,w,a,k,ph,l=.15){const C=hex(c),n=h>1.4?5:3,b=this.p.length/3,u=Math.cos(a)*w,v=Math.sin(a)*w;for(let i=0;i<=n;i++){const e=i/n,t=(1-.8*e*e),q=.55+.5*e;for(const s of[-1,1]){this.p.push(x-Math.sin(a)*l*h*e*e+u*s*t,y+h*e,z+Math.cos(a)*l*h*e*e+v*s*t);this.n.push(-Math.sin(a)*.4,.85,Math.cos(a)*.4);this.c.push(C[0]*q,C[1]*q,C[2]*q);this.u.push(0,0);this.lit.push(1,0,0,0);this.rn.push(0);this.sw.push(k*e*e,ph,0)}if(i){const q=b+i*2;this.i.push(q-2,q-1,q,q,q-1,q+1)}}}
  bob(k,f){f();while(this.sw.length<this.p.length)this.sw.push(0,this.ph||0,k)}
  geo(){while(this.sw.length<this.p.length)this.sw.push(0,0,0);const g=super.geo();g.setAttribute('sw',new THREE.Float32BufferAttribute(this.sw,3));return g}}
// Seerosenblatt mit Kerbe, leicht gewölbt
GEO.pad=(()=>{const n=13,p=[0,0,0],m=[0,1,0],i=[];for(let k=0;k<=n;k++){const a=.22+k/n*(6.2832-.44);p.push(Math.cos(a),.05+.03*Math.sin(k*2.6),Math.sin(a));m.push(Math.cos(a)*-.12,1,Math.sin(a)*-.12);if(k)i.push(0,k+1,k)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m,3));g.setIndex(i);return g})();
const wetCh=new Map;   // 'a,c' -> {o:[Netze], pads:[[x,z,r]]}, auch draußen im Meer
function lily(m,o,x,z,r,v){m.ph=x*3+z;m.bob(.018,()=>{m.add('pad',['#4f9a48','#5fae52','#438b46'][v*3|0],x,WTOP+.025,z,r,.5,r,0,0,v*6.3);
  if(v>.72){const c=v>.86?['#f58fb4','#ffc2d8']:['#f4ecf0','#ffffff'],y=WTOP+.1;for(let q=0;q<2;q++)for(let i=0;i<7;i++){const a=i*.898+q*.45,d=(q?.07:.13)*1.25;m.add('lo',c[q],x+Math.cos(a)*d,y+q*.045,z+Math.sin(a)*d,.042,.028+.014*q,.11,-.5-.35*q,0,1.5708-a)}m.add('lo','#ffcf4a',x,y+.07,z,.04,.035,.04)}});o.pads.push([x,z,r])}
// Muscheln: 0 Jakobsmuschel mit Rippen, 1 Schneckenhaus, 2 offene Herzmuschel
GEO.fan=(()=>{const n=14,p=[0,.1,-.62],i=[],P=[[...p]];for(let k=0;k<=n;k++){const a=-1.25+2.5*k/n,q=k%2,R=.9+.07*q;P.push([Math.sin(a)*R*.55,.42+(q?.09:0),-.62+Math.cos(a)*R*.85]);P.push([Math.sin(a)*R,.02+(q?.06:0),-.62+Math.cos(a)*R*1.6])}for(let k=0;k<n;k++){const b=1+k*2;i.push([0,b,b+2],[b,b+1,b+3],[b,b+3,b+2])}return flat2(P,i)})();
function shell(s,x,y,z,r,q){const A=r*40,k=.18+.12*q,t=(r*97|0)%5,c=['#f6b7a6','#fff0dc','#f3a07a','#e9c2e0','#ffd9a8'][(q*31|0)%5];
  if(t<3){s.add('fan',c,x,y+.005,z,k,k*.62,k,0,0,A);s.add('lo','#fff6ea',x-Math.sin(A)*k*.62,y+.02,z-Math.cos(A)*k*.62,k*.3,k*.16,k*.14,0,0,A)}
  else if(t<4){const u=Math.cos(A),v=Math.sin(A);for(let i=0;i<6;i++){const e=i/5;s.add('lo',i%2?'#d99a6a':'#f7e3c6',x+u*(e*k*1.5-k*.6),y+k*.42*(1-e*.75),z+v*(e*k*1.5-k*.6),k*.52*(1-e*.82),k*.5*(1-e*.82),k*.52*(1-e*.82))}s.add('lo','#f4a58e',x-u*k*.75,y+k*.25,z-v*k*.75,k*.3,k*.2,k*.36,0,0,-A)}
  else{for(const e of[-1,1])s.add('fan',c,x+Math.cos(A)*e*k*.2,y+.02,z-Math.sin(A)*e*k*.2,k*.9,k*.6,k*.9,0,e*.35,A+e*.9);s.add('lo','#fffdf6',x,y+k*.32,z,k*.17)}}
const beachAt=(x,z)=>inW(x,z)&&rimD(x,z)<16&&GS[col(x,z)]===1&&(y=>y>=WATER&&y<=WATER+1&&W[idx(x,y,z)]===B.sand)(topOf(x,z));
function wetBuild(a,c){
  const X=a*16,Z=c*16,m=new Pond,s=new Plain,o={o:[],pads:[]},out=!inW(X,Z);
  if(out){ // Meeresgrund: sanfte Dünen aus Sand, nach draußen immer tiefer
    const b=s.p.length/3,e=.6;for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){const x=X+i*2,z=Z+j*2,y=seaY(x,z),n=new THREE.Vector3(seaY(x-e,z)-seaY(x+e,z),2*e,seaY(x,z-e)-seaY(x,z+e)).normalize(),l=.86+.14*noise(x,z,5,152)-.012*(WTOP-y);s.p.push(x,y,z);s.n.push(n.x,n.y,n.z);s.c.push(.93*l,.84*l,.64*l);s.u.push(0,0);s.lit.push(1,0,0,0);s.rn.push(0)}
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){const q=b+j*9+i;s.i.push(q,q+9,q+1,q+1,q+9,q+10)}}
  for(let z=Z;z<Z+16;z++)for(let x=X;x<X+16;x++){const D=wetD(x,z);if(!D)continue;const r=hash(x,z,153),r2=hash(z,x,154),r3=hash(x,z,155),px=x+.2+.6*r2,pz=z+.2+.6*r3,ph=r*20,sea=isSea(x,z),y=WTOP-D,edge=!out&&[[1,0],[-1,0],[0,1],[0,-1]].find(([A,C])=>!wetD(x+A,z+C));
    const run=!sea&&brookRun(x+.5,z+.5)>.3,shal=sea&&D<2.4;const rock=(R,cs,n=3)=>{for(let i=0;i<n;i++){const q=hash(x+i*7,z,156),A=i*2.1+r*6,k=R*(i?.35+.35*q:1);s.add('lo',cs[i%cs.length],px+(i?Math.cos(A)*R*.95:0),y+k*.28,pz+(i?Math.sin(A)*R*.95:0),k*(.9+.3*q),k*(.62+.3*r3),k*(.85+.3*r2),q*.4,.3*r2,A)}};
    if(!sea){ // Süßwasser: Schilf und Kiesel am Rand, Algen am Grund, Seerosen
      const g=noise(x,z,4,157);
      if(edge&&r<(run?.09:.2+g*.35)){const n=3+(r2*4|0);for(let i=0;i<n;i++){const A=i*2.4+r*9,h=D+.55+.75*hash(i,x,z),u=x+.5+edge[0]*.3+Math.cos(A)*.2,v=z+.5+edge[1]*.3+Math.sin(A)*.2;m.blade(['#5a9a3e','#74b04a','#8bbf55'][i%3],u,y,v,h,.035,A,.07,ph+i,.1);
          if(i%3===0){m.bob(0,()=>{m.add('stem','#7d9a48',u+.05,y+h*.5,v,.012,h+.25,.012);m.add('ball','#7a4c2a',u+.05,y+h+.12,v,.036,.12,.036)})}}}
      else if(edge&&r<.75)rock(.13+.12*r2,['#9aa1a8','#b9b4a8','#868d92'],2+(r3*3|0));
      if(r2<(hbOn&&inHb(x,z)?.3:bachOn&&inKi(x,z)?.16:inSe(x,z)&&x>43&&z>79?.2:.62)){const n=3+(r3*4|0),c=['#3f8f4a','#5aa84c','#2f7a52','#7fb346'];for(let i=0;i<n;i++){const A=i*2.4+r*7,h=Math.min(D-.12,(.35+.75*hash(x,i,z))*Math.max(.7,D*.75));m.blade(c[(i+(r*4|0))%4],px+Math.cos(A)*.16,y,pz+Math.sin(A)*.16,h,.04,A,.16*h,ph+i*.4,.12)}}
      if(!run&&D>.5&&!(edge&&r<.4)&&noise(x,z,5,158)>.4&&hash(z,x,159)<(hbOn&&inHb(x,z)?.3:bachOn&&inKi(x,z)?koiQ(x,z)>.72&&koiQ(x,z)<1.1?.3:0:inSe(x,z)&&x>43&&z>79?seQ(x,z)>.92?.45:0:.72)){const R=.3+.16*r;lily(m,o,x+.5,z+.5,R,r3);if(r2>.35)lily(m,o,x+.5+Math.cos(ph)*(R+.18),z+.5+Math.sin(ph)*(R+.18),R*.6,r2*.7)}}
    else{ // Meer: Felsen, Seegraswiesen, Tang, Korallen, Seesterne und Muscheln
      const g=noise(x,z,7,160),big=hash(x*3,z*5,161);
      if(big<(shal?.009:.022)){rock((out?.55+.75*r2:.4+.4*r2)*(D>4?1.35:1),['#7f868c','#94938c','#6d7a76'],4);if(D<9)for(let i=0;i<3;i++)m.blade('#4c8f4a',px+Math.cos(i*2.1)*.5,y+.3,pz+Math.sin(i*2.1)*.5,.5+.3*r,.05,i*2,.14,ph+i,.2)}
      else if(g>.52&&r<(shal?.16:.55)&&D<9){const n=3+(r3*4|0),c=['#4f9c56','#79b65a','#3b8a5e'];for(let i=0;i<n;i++){const A=i*2.4+r*9;m.blade(c[i%3],px+Math.cos(A)*.22,y,pz+Math.sin(A)*.22,Math.min(D-.2,.45+.6*hash(x,i,z)),.035,A,.17,ph+i*.3,.15)}}
      else if(D>2.6&&g<.34&&r<.3){for(let i=0;i<3;i++)m.blade(['#6f7f33','#8c8f3a','#566e35'][i],px+i*.14-.14,y,pz+Math.sin(i*2)*.16,Math.min(D-.35,1.6+3*hash(x,i,z)),.085,i*1.3+r*6,.5,ph+i*.5,.05)}
      else if(D>1.4&&D<8&&r<.035){const c=['#ff7f6a','#ff9fc0','#ffb347','#b98cf0'][r2*4|0];for(let i=0;i<6;i++){const A=i*1.05+r2*5,L=.3+.3*hash(i,x,z);s.add('taper',c,px+Math.cos(A)*.14,y+L*.5,pz+Math.sin(A)*.14,.05,L,.05,Math.sin(A)*.45,-Math.cos(A)*.45);s.add('lo','#fff1ea',px+Math.cos(A)*(.14+L*.2),y+L*.98,pz+Math.sin(A)*(.14+L*.2),.05)}}
      else if(r>.985)for(let i=0;i<5;i++){const A=i*1.2566+r2*6;s.add('lo',r3<.5?'#f08a4a':'#e8606a',px+Math.cos(A)*.1,y+.04,pz+Math.sin(A)*.1,.11,.035,.045,0,0,-A)}
      else if(r>.93)shell(s,px,y+.01,pz,r2,r3);
      else if(r>.9)rock(.12+.14*r2,['#a7a49a','#8c9296'],2)}}
  // Strandgut im Sand: Muscheln, ab und zu ein Seestern oder ein Stück Treibholz
  if(!out)for(let z=Z;z<Z+16;z++)for(let x=X;x<X+16;x++){if(!beachAt(x,z))continue;const r=hash(x,z,172);if(r>.13)continue;const y=topOf(x,z)+1,r2=hash(z,x,173),r3=hash(x,z,174),px=x+.2+.6*r2,pz=z+.2+.6*r3;if(at(x,y,z)||wetD(x,z))continue;
    if(r<.085)shell(s,px,y,pz,r2,r3);else if(r<.1)for(let i=0;i<5;i++){const A=i*1.2566+r2*6;s.add('lo',r3<.5?'#f08a4a':'#e8606a',px+Math.cos(A)*.085,y+.025,pz+Math.sin(A)*.085,.1,.032,.04,0,0,-A)}
    else if(r<.112){const A=r2*6.3,L=.7+.6*r3;s.add('taper','#b9a48a',px,y+.06,pz,.075,L,.075,1.5708,A);s.add('taper','#a8947b',px+Math.cos(A*2)*.1,y+.12,pz+Math.sin(A*2)*.1,.035,L*.35,.035,.9,A+.8)}
    else s.add('lo','#a7a49a',px,y+.04,pz,.12,.07,.1,0,0,r2*6)}
  for(const[g,mt]of[[s,matP],[m,matSway]])if(g.p.length){const q=new THREE.Mesh(g.geo(),mt);q.receiveShadow=mt===matP;scene.add(q);o.o.push(q)}
  return o}
let wetT=0;
function wetStream(all){const x=fp?F.x:C.x,z=fp?F.z:C.z,A=Math.floor(x/16),E=Math.floor(z/16),dst=(a,c)=>Math.hypot(Math.max(a*16-x,x-a*16-16,0),Math.max(c*16-z,z-c*16-16,0));
  const drop=k=>{wetCh.get(k).o.forEach(q=>{scene.remove(q);q.geometry.dispose()});wetCh.delete(k)};
  for(const k of wetCh.keys()){const[a,c]=k.split(',').map(Number);if(dst(a,c)>50)drop(k)}
  let best=null,b=all?99:38;for(let c=E-3;c<=E+3;c++)for(let a=A-3;a<=A+3;a++){const k=a+','+c,d=dst(a,c);if(d>38||wetCh.has(k)&&!wetDirty.has(k))continue;if(all){if(wetCh.has(k))drop(k);wetCh.set(k,wetBuild(a,c));wetDirty.delete(k)}else if(d<b){b=d;best=[k,a,c]}}
  if(best){if(wetCh.has(best[0]))drop(best[0]);wetDirty.delete(best[0]);wetCh.set(best[0],wetBuild(best[1],best[2]))}}

/* ---------- Fische ---------- */
const TEICHF=[{c:'#f0812e',s:'#ffffff',f:'#ffb066',h:1},{c:'#8c9a5a',s:'#c9cf9a',f:'#7a7f46',h:.85},{c:'#b9c3c9',s:'#8796a0',f:'#d86a4a',h:1.05},{c:'#e9e2d2',s:'#f0672e',f:'#fff3e4',h:1.1}],
  MEERF=[{c:'#7fa7c4',s:'#dfeaf0',f:'#5b86a8',h:.8},{c:'#ffcc33',s:'#fff2b0',f:'#f0a91e',h:1.5},{c:'#ff8a3a',s:'#ffffff',f:'#ffb27a',h:1},{c:'#4f7fd0',s:'#ffe066',f:'#3a63b0',h:1.25}];
const wfish=[], WFN=low()?16:20;
function wfNew(i,sea){const L=sea?MEERF:TEICHF,g=sea?(i/5|0):i,f=newFish(g,L,matP,sea?1.7+.9*hash(g,3):1.35);f.sea=sea;f.g=g;f.i=Math.random()*9;f.on=false;f.m.visible=false;return f}
function wfTick(dt,near){
  if(!wfish.length)for(let i=0;i<WFN;i++)wfish.push(wfNew(i,false),wfNew(i,true));
  for(let i=0;i<wfish.length;i++){const f=wfish[i];
    if(!f.on||Math.hypot(f.x-F.x,f.z-F.z)>26||!near){f.on=false;f.m.visible=false;if(!near||Math.random()>.12)continue;
      for(let n=0;n<4;n++){const a=Math.random()*6.3,d=5+Math.random()*17,x=F.x+Math.sin(a)*d,z=F.z+Math.cos(a)*d,D=wetF(x,z);if(D<.7||isSea(Math.floor(x),Math.floor(z))!==f.sea)continue;
        const p=f.sea&&wfish.find(q=>q!==f&&q.on&&q.sea&&q.g===f.g);f.x=p?p.x+(Math.random()-.5)*1.4:x;f.z=p?p.z+(Math.random()-.5)*1.4:z;const e=wetF(f.x,f.z);if(e<.7)continue;f.y=WTOP-.25-Math.random()*Math.min(1.6,e-.45);f.yaw=Math.random()*6.3;f.to=null;f.on=true;f.m.visible=true;f.fear=0;f.rest=0;break}
      if(!f.on)continue}
    f.i+=dt;const d=Math.hypot(f.x-F.x,f.z-F.z);if(d<1.9&&F.wet&&f.fear<=0){f.fear=1.2;f.rest=0;f.to=null}f.fear-=dt;
    if(!f.to&&(f.rest-=dt)<=0){const p=f.sea&&wfish.find(q=>q!==f&&q.on&&q.sea&&q.g===f.g&&q.to&&!q.fol);f.fol=!!p;   // im Meer schwimmen sie in kleinen Schwärmen
      for(let n=0;n<6;n++){const a=Math.random()*6.3,r=1.2+Math.random()*(f.sea?7:3.4);let x=p?p.to[0]+(Math.random()-.5)*1.5:f.x+Math.sin(a)*r,z=p?p.to[2]+(Math.random()-.5)*1.5:f.z+Math.cos(a)*r;if(f.fear>0){x=f.x+(f.x-F.x)/(d||1)*3+(Math.random()-.5)*2;z=f.z+(f.z-F.z)/(d||1)*3+(Math.random()-.5)*2}
        const L=Math.hypot(x-f.x,z-f.z);let ok=isSea(Math.floor(x),Math.floor(z))===f.sea;for(let s=0;s<=L+.4&&ok;s+=.4){const u=Math.min(1,s/(L||1));ok=wetF(f.x+(x-f.x)*u,f.z+(z-f.z)*u)>=.7}if(!ok)continue;const D=wetF(x,z);f.to=[x,WTOP-.22-Math.random()*Math.min(f.sea?2.2:1.2,D-.42),z];break}if(!f.to)f.rest=.5}
    let v=f.to?(f.fear>0?2.3:f.sea?.95:.5):.05;
    if(f.to){const a=f.to[0]-f.x,c=f.to[2]-f.z,r=Math.hypot(a,c);let e=Math.atan2(a,c)-f.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));f.yaw+=e*Math.min(1,dt*(f.fear>0?9:2.8));if(Math.abs(e)>1)v*=.35;f.y+=(f.to[1]-f.y)*Math.min(1,dt*.8);if(r<.3){f.to=null;f.rest=f.sea?0:Math.random()*2}}
    f.v+=(v-f.v)*Math.min(1,dt*3);const x=f.x+Math.sin(f.yaw)*f.v*dt,z=f.z+Math.cos(f.yaw)*f.v*dt,D=wetF(x+Math.sin(f.yaw)*.25,z+Math.cos(f.yaw)*.25);if(D>=.7){f.x=x;f.z=z;f.y=Math.max(f.y,WTOP-D+.16)}else{f.v=0;f.to=null;f.yaw+=dt*3;if(!wetF(f.x,f.z))f.on=false}
    f.t.rotation.y=Math.sin(f.i*(5+f.v*6)-1)*.5;f.m.rotation.set(0,f.yaw+Math.sin(f.i*(5+f.v*6))*.08,0,'YXZ');f.m.position.set(f.x,f.y+Math.sin(f.i*1.3)*.02,f.z)}}

/* ---------- Frösche: hocken am Ufer und auf Seerosen, hüpfen herum und springen ins Wasser ---------- */
const frogs=[],FROGN=7,FROGC=[['#5fae3c','#d6e8a0','#3f7f2c'],['#7a8f3c','#e4dfae','#56682a'],['#4fa86a','#d9efc0','#2f7a4c'],['#8bbf3a','#f0f0b8','#5c8a2a'],['#4fd03a','#f4f7c0','#2a6fe0'],['#e0402a','#2a4fc8','#1c2f80'],['#ffc22e','#fff0a8','#1c1a1a']];let frogT=0,frogS=[];
function newFrog(k){const[c,b,d]=FROGC[k>99?k-96:k%4],m=new Plain,l=new Plain;
  m.add('ball',c,0,.115,-.01,.105,.078,.14,-.28);m.add('ball',b,0,.09,.035,.09,.06,.105,-.2);m.add('ball',c,0,.155,.105,.088,.055,.075,-.1);m.add('lo',b,0,.132,.125,.075,.035,.062);
  for(const e of[-1,1]){m.add('lo',c,e*.056,.205,.095,.034,.034,.034);m.add('lo','#ffd84a',e*.066,.212,.108,.024,.026,.022);m.add('lo','#15130f',e*.074,.213,.119,.013,.019,.013);m.add('lo','#2c3a18',e*.02,.17,.176,.006,.005,.005);
    m.add('cyl',c,e*.085,.07,.085,.022,.12,.022,.25,e*.25);for(let i=-1;i<2;i++)m.add('lo',c,e*.1+i*.02,.01,.115,.01,.008,.03,0,0,i*.5);
    l.add('ball',c,e*.115,.075,-.055,.04,.052,.085,.35,0,e*.35);l.add('ball',d,e*.125,.035,-.03,.028,.024,.085,0,0,-e*.3);for(let i=-1;i<2;i++)l.add('lo',c,e*.15+i*.022,.01,.055,.012,.008,.045,0,0,i*.45+e*.2)}
  for(const[x,z,s]of[[.03,-.05,.02],[-.04,-.02,.017],[.01,-.1,.016],[-.02,.05,.013]])m.add('lo',d,x,.19-Math.abs(z)*.3,z,s,.008,s);
  const L=new THREE.Mesh(l.geo(),matP),g=grp(new THREE.Mesh(m.geo(),matP),L);g.children.forEach(o=>o.castShadow=true);g.L=L;g.rotation.order='YXZ';g.visible=false;g.scale.setScalar(.95+.3*hash(k,7));scene.add(g);return{m:g,on:false,ph:'sit',t:0,x:0,y:0,z:0,yaw:0,i:Math.random()*9}}
const frogY=(x,z)=>{const X=Math.floor(x),Z=Math.floor(z);if(!inW(X,Z)||!free(at(X,WATER+1,Z))||!free(at(X,WATER+2,Z))&&at(X,WATER+1,Z))return null;const y=topOf(X,Z);return(y===WATER||y===WATER+1)&&free(at(X,y+1,Z))&&wetD(X,Z)===0?y+1:null};
function frogScan(){frogS=[];const X=Math.floor(F.x),Z=Math.floor(F.z);for(let z=Z-15;z<=Z+15;z++)for(let x=X-15;x<=X+15;x++){if(!inW(x,z)||isSea(x,z)||[2,3].includes(bio(x,z))||wetD(x,z)||![[1,0],[-1,0],[0,1],[0,-1]].some(([a,c])=>inW(x+a,z+c)&&wetD(x+a,z+c)))continue;const y=frogY(x+.5,z+.5);if(y!=null)frogS.push([x+.5,y,z+.5])}
  for(const o of wetCh.values())for(const[x,z,r]of o.pads)if(r>.22&&Math.hypot(x-F.x,z-F.z)<15&&wetF(x,z))frogS.push([x,WTOP+.05,z,1])}
function frogHop(a,x,y,z,wet){const d=Math.hypot(x-a.x,z-a.z);a.ph='hop';a.t=0;a.T=.3+d*.11;a.a=[a.x,a.y,a.z];a.b=[x,y,z];a.h=.28+d*.2;a.wet=wet;a.yaw=Math.atan2(x-a.x,z-a.z)}
const frogUsed=(a,s)=>frogs.some(q=>q!==a&&q.on&&Math.hypot((q.b?q.b[0]:q.x)-s[0],(q.b?q.b[2]:q.z)-s[2])<.6);
function frogWater(a,far){let b=null,bv=-9;for(let n=0;n<14;n++){const w=Math.random()*6.3,d=.7+Math.random()*1.3,x=a.x+Math.sin(w)*d,z=a.z+Math.cos(w)*d;if(wetF(x,z)<.5||wetF(x+Math.sin(w)*.3,z+Math.cos(w)*.3)<.5)continue;const v=(far?Math.hypot(x-F.x,z-F.z):0)+Math.random();if(v>bv){bv=v;b=[x,z]}}if(b)frogHop(a,b[0],WTOP-.12,b[1],true);return!!b}
function frogTick(dt,t,near){
  if(!frogs.length)for(let i=0;i<FROGN;i++)frogs.push(newFrog(i));if((frogT-=dt)<=0){frogT=1.2;near?frogScan():frogS=[]}
  const want=Math.min(FROGN,Math.ceil(frogS.length/4));
  frogs.forEach((a,i)=>{const m=a.m;
    if(a.on&&(!near||Math.hypot(a.x-F.x,a.z-F.z)>21))a.on=m.visible=false;
    if(!a.on){m.visible=false;if(i>=want||!near)return;const l=frogS.filter(s=>Math.hypot(s[0]-F.x,s[2]-F.z)>(a.new?5:3)&&!frogUsed(a,s)),s=l[Math.random()*l.length|0];if(!s||Math.random()>.1)return;[a.x,a.y,a.z]=s;a.pad=!!s[3];a.b=null;a.on=a.new=true;a.ph='sit';a.t=0;a.w=1+Math.random()*4;a.yaw=Math.random()*6.3;m.visible=true}
    a.t+=dt;a.i+=dt;const d=Math.hypot(a.x-F.x,a.z-F.z);let y=a.y,rx=0,leg=0,sq=1;
    if(a.ph==='sit'){
      if(!a.pad){const g=frogY(a.x,a.z);if(g==null)return void(frogWater(a,true)||(a.on=false));a.y=y=g}else y+=Math.sin(WU.uT.value*1.3+a.x*.9+a.z*.6)*.011;
      sq=1+Math.max(0,Math.sin(a.i*7))*.045;   // die Kehle pulsiert
      if(d<2.5&&Math.abs(F.y-a.y)<3)a.w=Math.min(a.w,a.t+.12*Math.random());
      if(a.t>a.w){a.w=a.t+1;if(d<2.5||Math.random()<.34){if(frogWater(a,d<4))return}
        const l=frogS.filter(s=>{const q=Math.hypot(s[0]-a.x,s[2]-a.z);return q>.5&&q<2.1&&Math.abs(s[1]-a.y)<1.3&&!frogUsed(a,s)&&(d>4||Math.hypot(s[0]-F.x,s[2]-F.z)>d)}),s=l[Math.random()*l.length|0];if(s){a.next=!!s[3];frogHop(a,s[0]+(s[3]?0:(Math.random()-.5)*.5),s[1],s[2]+(s[3]?0:(Math.random()-.5)*.5),false)}else a.yaw+=(Math.random()-.5)*2}}
    if(a.ph==='hop'){const u=Math.min(1,a.t/a.T),k=a.b[1]>a.a[1]?a.b[1]-a.a[1]:0;a.x=a.a[0]+(a.b[0]-a.a[0])*u;a.z=a.a[2]+(a.b[2]-a.a[2])*u;y=a.y=a.a[1]+(a.b[1]-a.a[1])*u+Math.sin(u*Math.PI)*(a.h+k*.3);rx=-.75+1.5*u;leg=Math.sin(Math.min(1,u*1.25)*Math.PI);
      if(u>=1){if(a.wet){a.ph='swim';a.w=3+Math.random()*5;wripple(a.x,a.z,1.3);fume(a.x,WTOP+.1,a.z,5,{r:.25,v:1,t:.45,z:.12,c:['#e8f7ff','#bfe4f2']});if(d<9)snd('pop')}else{a.ph='sit';a.pad=a.next;a.y=y=a.b[1];a.w=.8+Math.random()*(Math.random()<.4?1:5);if(a.pad)wripple(a.x,a.z,.5)}a.t=0;a.b=null}}
    else if(a.ph==='swim'){ // nur Augen und Rücken schauen heraus, mit kräftigen Stößen
      const p=(a.t*1.15)%1,v=.25+1.1*Math.max(0,1-p*1.6);if(p<dt*1.3&&a.t>.2)wripple(a.x,a.z,.35);leg=Math.max(0,1-p*2);rx=-.12;y=a.y=WTOP-.145+Math.sin(a.i*2)*.012;
      const x=a.x+Math.sin(a.yaw)*v*dt,z=a.z+Math.cos(a.yaw)*v*dt;if(wetF(x+Math.sin(a.yaw)*.25,z+Math.cos(a.yaw)*.25)>.5){a.x=x;a.z=z}else a.yaw+=dt*4;a.yaw+=Math.sin(a.i*.7)*dt*.5;
      if(a.t>a.w&&d>3.2){const s=frogS.filter(s=>Math.hypot(s[0]-a.x,s[2]-a.z)<1.7&&!frogUsed(a,s)).sort((p,q)=>Math.hypot(p[0]-a.x,p[2]-a.z)-Math.hypot(q[0]-a.x,q[2]-a.z))[0];if(s){a.next=!!s[3];frogHop(a,s[0],s[1],s[2],false);wripple(a.x,a.z,.8)}}}
    m.position.set(a.x,y,a.z);m.rotation.set(rx,a.yaw,0);m.L.position.z=-leg*.09;m.L.rotation.x=leg*.55;m.L.scale.set(1,1,1+leg*.9);const q=.95+.3*hash(i,7);m.scale.set(q*sq,q*(2-sq),q)})}

/* ---------- Krebse am Strand und im flachen Meer ---------- */
const crabs=[],CRABN=7;let crabT=0,crabS=[];
function newCrab(k){const[c,d]=[['#e2532f','#ff9a6b'],['#d9713a','#ffc08a'],['#c8443f','#ff8f7a']][k%3],b=new Plain,L=[new Plain,new Plain],C=[new Plain,new Plain];
  b.add('ball',c,0,.1,0,.17,.075,.115);b.add('ball',d,0,.075,.015,.15,.055,.1);for(const[x,z]of[[-.07,-.02],[.06,-.04],[0,.04]])b.add('lo',d,x,.168-Math.abs(x)*.12,z,.02,.01,.02);
  for(const e of[-1,1]){b.add('cyl',c,e*.05,.19,.085,.011,.07,.011);b.add('lo','#ffffff',e*.05,.235,.088,.027);b.add('lo','#1a1512',e*.05,.24,.108,.015);
    const l=L[e<0?0:1];for(let i=0;i<4;i++){const z=-.085+i*.05,o=i%2*.02;l.add('cyl',c,e*(.2+o),.1,z,.014,.13,.014,0,e*1.15);l.add('taper',d,e*(.285+o),.05,z-.01+i*.007,.013,.12,.013,0,e*.42)}
    const q=C[e<0?0:1];q.add('cyl',c,e*.035,0,.05,.022,.12,.022,1.2,-e*.5);q.add('ball',c,e*.075,.03,.13,.052,.04,.07);q.add('cone',c,e*.05,.045,.215,.027,.1,.022,1.45,0);q.add('cone',d,e*.1,.03,.2,.018,.08,.018,1.45,e*.25)}
  const M=o=>{const m=new THREE.Mesh(o.geo(),matP);m.castShadow=true;return m},g=grp(M(b),...L.map(M),...C.map(M));g.L=g.children.slice(1,3);g.C=g.children.slice(3);g.C.forEach((m,i)=>m.position.set(i?.13:-.13,.1,.07));g.rotation.order='YXZ';g.visible=false;scene.add(g);return{m:g,on:false,x:0,y:0,z:0,yaw:0,dir:1,t:0,w:0,go:0,up:0,i:Math.random()*9,z0:.8+.45*hash(k,9)}}
// Boden unter dem Krebs: Strand oder flacher Meeresgrund, sonst null
function crabY(x,z){const X=Math.floor(x),Z=Math.floor(z);if(!inW(X,Z))return seaY(x,z)>4.4?seaY(x,z):null;if(beachAt(X,Z)&&!at(X,topOf(X,Z)+1,Z))return topOf(X,Z)+1;const D=isSea(X,Z)?wetD(X,Z):0;return D&&D<3?WTOP-D:null}
function crabTick(dt,near){
  const sea=near&&Math.max(-rimD(F.x,F.z),0)<9&&rimD(F.x,F.z)<30;if(!crabs.length){if(!sea)return;for(let i=0;i<CRABN;i++)crabs.push(newCrab(i))}
  for(const a of crabs){const m=a.m;let d=Math.hypot(a.x-F.x,a.z-F.z);if(a.on&&(!sea||d>22))a.on=m.visible=false;
    if(!a.on){if(!sea||Math.random()>.06)continue;for(let n=0;n<8;n++){const w=Math.random()*6.3,r=(a.new?7:3)+Math.random()*9,x=F.x+Math.sin(w)*r,z=F.z+Math.cos(w)*r,y=crabY(x,z);if(y==null||y<WATER&&Math.random()<.6)continue;Object.assign(a,{x,y,z,on:true,new:true,yaw:Math.random()*6.3,go:0,w:Math.random()*2,t:0});m.visible=true;break}if(!a.on)continue;d=99}
    a.i+=dt;a.t+=dt;const fear=d<2.6&&Math.abs(F.y-a.y)<3;
    if(fear&&!a.run){a.run=true;a.up=1;a.w=.35;a.go=0;a.t=0;a.yaw=Math.atan2(F.x-a.x,F.z-a.z)}if(d>5)a.run=false;   // erst droht er mit den Scheren, dann flitzt er weg
    if(a.t>a.w){a.t=0;if(a.go&&!a.run){a.go=0;a.w=1+Math.random()*3.5;a.up=Math.random()<.35?1:0}else{a.go=a.run?2.3:.55+Math.random()*.4;a.w=a.run?.9:.7+Math.random()*1.6;a.up=0;
        const s=Math.cos(a.yaw)*(a.x-F.x)-Math.sin(a.yaw)*(a.z-F.z);if(a.run){a.yaw=Math.atan2(F.x-a.x,F.z-a.z)+1.5708+(Math.random()-.5)*.7;a.dir=1}else{a.yaw+=(Math.random()-.5)*1.6;a.dir=Math.random()<.5?-1:1}}}
    if(a.go){const x=a.x+Math.cos(a.yaw)*a.dir*a.go*dt,z=a.z-Math.sin(a.yaw)*a.dir*a.go*dt,y=crabY(x,z);if(y!=null&&Math.abs(y-a.y)<1.6){a.x=x;a.z=z;if(Math.abs(y-a.y)>.3&&y<WTOP!==a.y<WTOP)wripple(x,z,.5);a.g=y}else{a.dir*=-1;a.yaw+=.5}}else a.g=crabY(a.x,a.z);
    if(a.g==null){a.on=m.visible=false;continue}a.y+=(a.g-a.y)*Math.min(1,dt*12);
    const s=a.i*(a.go?14+a.go*5:0),q=a.go?1:0;m.L.forEach((l,i)=>{l.rotation.z=Math.sin(s+i*3.14)*.16*q;l.rotation.y=Math.cos(s+i*3.14)*.2*q});a.u=(a.u||0)+((a.up?1:0)-(a.u||0))*Math.min(1,dt*9);m.C.forEach((c,i)=>{c.rotation.x=-a.u*1.1+Math.sin(a.i*(a.u>.5?8:1.8)+i*2)*.09;c.rotation.y=(i?1:-1)*(.12+a.u*.35)});
    m.position.set(a.x,a.y+Math.abs(Math.sin(s))*.012*q,a.z);m.rotation.set(0,a.yaw,0);m.scale.setScalar(a.z0*1.15)}}

/* ---------- Quallen: schweben im tieferen Meer und leuchten nachts ein wenig ---------- */
const jellies=[],JELN=8,JELC=[['#ff9fd0','#ffd6ec'],['#a9a0ff','#dcd6ff'],['#7fd8ff','#d2f3ff'],['#ffb894','#ffe4d2']];
const jelBell=(()=>{const n=20,p=[],i=[],P=[[.0,1],[.38,.93],[.7,.72],[.92,.4],[1,.06],[.94,-.12]];P.forEach(([r,y],j)=>{for(let k=0;k<=n;k++){const a=k/n*6.2832,w=j===5?Math.abs(Math.sin(a*5))*.16:0;p.push(Math.cos(a)*r,y-w,Math.sin(a)*r);if(j&&k){const b=j*(n+1)+k;i.push(b-n-2,b-1,b,b-n-2,b,b-n-1)}}});const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();return g})();
function newJelly(k){const[c,d]=JELC[k%4],mt=(c,o)=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.25,transparent:true,opacity:o,side:THREE.DoubleSide}),b=new THREE.Mesh(jelBell,mt(c,.62)),n=new THREE.Mesh(jelBell,mt(d,.85)),t=new Pond;n.scale.set(.55,.6,.55);n.position.y=.12;
  for(let i=0;i<10;i++){const a=i*.628;t.blade(i%2?c:d,Math.cos(a)*.78,0,Math.sin(a)*.78,-1.9-.9*hash(i,k),.035,a,.3,i*.7+k,.02)}for(let i=0;i<4;i++){const a=i*1.571+.4;t.blade(d,Math.cos(a)*.22,.1,Math.sin(a)*.22,-1.5-.3*hash(k,i),.13,a+.8,.2,i+k,.05)}
  const T_=new THREE.Mesh(t.geo(),matSway),g=grp(T_,n,b);b.renderOrder=-2;n.renderOrder=-3;g.b=b;g.n=n;g.T=T_;g.visible=false;scene.add(g);return{m:g,on:false,x:0,y:0,z:0,i:Math.random()*9,yaw:Math.random()*6,z0:.2+.16*hash(k,11)}}
function jellyTick(dt,near){const sea=near&&rimD(F.x,F.z)<22;if(!jellies.length){if(!sea)return;for(let i=0;i<JELN;i++)jellies.push(newJelly(i))}
  jellies.forEach((a,k)=>{const m=a.m;if(a.on&&(!sea||Math.hypot(a.x-F.x,a.z-F.z)>27))a.on=m.visible=false;
    if(!a.on){if(!sea||Math.random()>.08)return;for(let n=0;n<8;n++){const w=Math.random()*6.3,r=4+Math.random()*16,x=F.x+Math.sin(w)*r,z=F.z+Math.cos(w)*r,D=wetF(x,z);if(D<2.3||!isSea(Math.floor(x),Math.floor(z)))continue;Object.assign(a,{x,z,y:WTOP-.4-Math.random()*Math.min(1.1,D-1.7),on:true});m.visible=true;break}if(!a.on)return}
    a.i+=dt;const p=(a.i*.42)%1,s=p<.32?Math.sin(p/.32*Math.PI):0,v=p<.45?.34:.06;   // zusammenziehen, dann gleiten
    a.yaw+=Math.sin(a.i*.21+k)*dt*.3;const x=a.x+Math.sin(a.yaw)*v*dt*.8+.05*dt,z=a.z+Math.cos(a.yaw)*v*dt*.8,D=wetF(x,z);if(D>1.9&&isSea(Math.floor(x),Math.floor(z))){a.x=x;a.z=z}else a.yaw+=dt*2;
    a.y+=((p<.45?.2:-.13)+Math.sin(a.i*.13+k)*.05)*dt;a.y=Math.min(WTOP-.42,Math.max(WTOP-Math.max(1,Math.min(1.9,wetF(a.x,a.z)-.95)),a.y));
    m.position.set(a.x,a.y,a.z);m.rotation.set(Math.cos(a.yaw)*.22,a.yaw*.3,-Math.sin(a.yaw)*.22);const q=a.z0;m.scale.setScalar(q);m.b.scale.set(1-.24*s,1+.22*s,1-.24*s);m.T.scale.set(1-.2*s,1+.06*s,1-.2*s);m.b.material.emissiveIntensity=m.n.material.emissiveIntensity=.42+.4*(1-sky.day)})}

const diveC=new THREE.Color('#2a8fb0');let wwT=0,seaTold=false;
function waterTick(dt,t){
  WU.uT.value+=dt;if(WU.uT.value>4000){WU.uT.value=0;WU.uRip.value.forEach(v=>v.z=-99)}
  for(const k of wetReg){if(k<17)buildWater(k);else if(C.z>95){buildWater(k);break}}const deep=fp&&below&&F.y<4;wasser.visible=!deep;if((wetT-=dt)<=0&&!deep){wetT=.1;wetStream()}
  // Kopf unter Wasser: blau und trüb
  if(fp&&!deep&&F.eye<WTOP&&wetF(F.x,F.z)>.5){scene.fog.color.copy(diveC).multiplyScalar(.25+.75*sky.day);scene.fog.near=.5;scene.fog.far=20;scene.background.copy(scene.fog.color);skyG.visible=false}
  WU.uSun.value.copy(sky.dir);WU.uSunC.value.copy(sun.color).multiplyScalar(Math.min(1,sun.intensity*1.6));WU.uTop.value.copy(skyU.top.value);WU.uHor.value.copy(skyU.hor.value);WU.uLit.value.copy(colB).multiplyScalar(1-.3*sm(.3,1,sky.cloud));WU.uFog.value.copy(scene.fog.color);WU.uFar.value.set(scene.fog.near,scene.fog.far);WU.uRain.value=sky.wet;
  const near=fp&&!deep&&!deco;wfTick(dt,near);frogTick(dt,t,near);crabTick(dt,near);jellyTick(dt,near);
  if(near&&F.wet&&(wwT-=dt)<0){const go=Math.hypot(stick.x,stick.y)>.1||keys.size;wwT=go?.34:1.6;wripple(F.x,F.z,go?1:.5)}
  if(sky.wet>.2&&near&&Math.random()<dt*9){const x=F.x+(Math.random()-.5)*12,z=F.z+(Math.random()-.5)*12;if(wetF(x,z))wripple(x,z,.4)}
  if(!seaTold&&(rimD(F.x,F.z)<1-SEAW||F.z>JZ0-11&&F.z<JZ0-8.5)){seaTold=true;tip('Weiter draußen ist das Meer noch unerforscht.')}}
