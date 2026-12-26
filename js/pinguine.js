// Pinguine am Eissee: watscheln, putzen sich und rutschen auf dem Bauch über das Eis. Kommt man ihnen nahe, flitzen sie davon.
const pingus=[];
function pinguModel(i){const b=new Plain,h=new Plain,d='#2d3646',w='#fbfaf4',o='#f39a3c',M=(q,x,y,z)=>{const e=new THREE.Mesh(q.geo(),matP);e.castShadow=true;e.position.set(x,y,z);return e};
  b.add('ball',d,0,.36,0,.21,.32,.19);b.add('ball',w,0,.34,.055,.165,.27,.155);b.add('ball',d,0,.1,-.16,.09,.05,.11,.4);b.add('ball','#ffd77a',0,.6,.05,.12,.06,.12);
  h.add('ball',d,0,.08,0,.135,.13,.13);for(const e of[-1,1]){h.add('ball',w,e*.055,.075,.055,.065,.075,.075);h.add('ball','#ffc64d',e*.115,.05,.01,.03,.06,.05);h.add('lo','#14110f',e*.058,.1,.118,.02,.024,.014);h.add('lo','#ffffff',e*.064,.109,.13,.008)}h.add('cone',o,0,.055,.155,.032,.12,.024,1.5708);
  const wing=e=>{const q=new Plain;q.add('ball',d,e*.02,-.13,0,.03,.16,.085);return q},foot=()=>{const q=new Plain;for(const e of[-1,0,1])q.add('ball',o,e*.032,.015,.05,.022,.016,.065,0,0,-e*.3);return q},B_=M(b,0,0,0),H=M(h,0,.64,.01),L=M(wing(-1),-.2,.53,0),R=M(wing(1),.2,.53,0),fl=M(foot(),-.085,0,.02),fr=M(foot(),.085,0,.02),body=grp(B_,H,L,R),m=grp(body,fl,fr);
  m.rotation.order='YXZ';m.visible=false;m.scale.setScalar([1.12,1.05,1,.95,1.08,.62,.66][i]);scene.add(m);return{m,body,H,L,R,fl,fr,on:false,x:0,y:IY+1,z:0,yaw:Math.random()*6.3,ph:'steh',t:0,w:1+i*.7,v:0,i:i*1.9,sl:0,chick:i>4}}
const pinguOk=(x,z)=>{const X=Math.floor(x),Z=Math.floor(z);return seeQ(X,Z)<1.1&&GH[col(X,Z)]===IY&&[B.ice,B.snow].includes(at(X,IY,Z))&&free(at(X,IY+1,Z))&&!owned(X,Z)};
function pinguFlee(a){if(a.ph==='rutsch'&&a.v>2)return;a.ph='rutsch';a.t=0;a.w=2.2+Math.random();a.v=4.6;const w=Math.atan2(a.x-F.x,a.z-F.z);a.yaw=w+(Math.random()-.5)*.9;for(let k=0;k<8&&!pinguOk(a.x+Math.sin(a.yaw)*2.5,a.z+Math.cos(a.yaw)*2.5);k++)a.yaw=w+(k%2?1:-1)*(k+1)*.4}
function pinguTick(dt){const D=Math.hypot(F.x-ISEE[0],F.z-ISEE[1]),near=bergOn&&fp&&!below&&!deco&&D<46;if(!near){for(const a of pingus)a.on=a.m.visible=false;return}
  if(!pingus.length)for(let i=0;i<7;i++)pingus.push(pinguModel(i));
  pingus.forEach((a,n)=>{const m=a.m;if(!a.on){for(let k=0;k<12;k++){const w=Math.random()*6.3,r=.3+.65*Math.random(),x=ISEE[0]+2+Math.cos(w)*r*(ISEE[2]-2.5),z=ISEE[1]+Math.sin(w)*r*ISEE[3];if(pinguOk(x,z)&&Math.hypot(x-F.x,z-F.z)>4){a.x=x;a.z=z;a.on=true;break}}if(!a.on)return}
    if(!pinguOk(a.x,a.z)){a.on=m.visible=false;return}m.visible=true;a.t+=dt;a.i+=dt;const d=Math.hypot(a.x-F.x,a.z-F.z);if(d<2.3&&a.ph!=='rutsch')pinguFlee(a);
    let turn=0;
    if(a.ph==='steh'){a.v*=1-Math.min(1,dt*6);if(a.t>a.w){a.t=0;const r=Math.random();if(r<.22&&!a.chick){a.ph='rutsch';a.v=3.4;a.w=1.6+Math.random()*1.4}else{a.ph='geh';a.w=2+Math.random()*3.5}a.yaw+=(Math.random()-.5)*2.2;if(a.chick&&pingus[n-5].on)a.yaw=Math.atan2(pingus[n-5].x-a.x,pingus[n-5].z-a.z)}}
    else if(a.ph==='geh'){a.v+=(.55-a.v)*Math.min(1,dt*4);if(a.t>a.w||a.chick&&pingus[n-5].on&&Math.hypot(pingus[n-5].x-a.x,pingus[n-5].z-a.z)<.8){a.ph='steh';a.t=0;a.w=1.5+Math.random()*5}}
    else{a.v=Math.max(0,a.v-dt*(at(Math.floor(a.x),IY,Math.floor(a.z))===B.ice?1.15:4));if(a.v<.35){a.ph='steh';a.t=0;a.w=1.5+Math.random()*2}}
    const st=a.v*dt,q=.35;if(a.v>.05){let ok=false;for(const o of[0,.5,-.5,1.1,-1.1,1.8,-1.8,2.7]){const w=a.yaw+o;if(pinguOk(a.x+Math.sin(w)*(st+q),a.z+Math.cos(w)*(st+q))&&!pingus.some(b=>b!==a&&b.on&&Math.hypot(b.x-a.x-Math.sin(w)*st,b.z-a.z-Math.cos(w)*st)<.45&&Math.hypot(b.x-a.x,b.z-a.z)>Math.hypot(b.x-a.x-Math.sin(w)*st,b.z-a.z-Math.cos(w)*st))){turn=o;ok=true;break}}a.yaw+=turn*Math.min(1,dt*7);if(ok){const w=turn?a.yaw+turn:a.yaw;a.x+=Math.sin(w)*st;a.z+=Math.cos(w)*st}else a.v*=.8}
    // Aufrecht watscheln oder flach auf dem Bauch
    a.sl+=((a.ph==='rutsch'?1:0)-a.sl)*Math.min(1,dt*6);const s=a.sl,wk=a.ph==='geh'?1:0,u=Math.sin(a.i*9);const gy=snowY(a.x,a.z)??IY+1;a.gy=(a.gy??gy)+(gy-(a.gy??gy))*Math.min(1,dt*10);m.position.set(a.x,a.gy,a.z);m.rotation.set(0,a.yaw,0);
    a.body.rotation.set(s*1.45,0,wk*u*.14*(1-s));a.body.position.set(0,s*.2,-s*.32);a.H.rotation.set(-s*1.15+(a.ph==='steh'&&Math.sin(a.i*.4)>.75?.55+.12*Math.sin(a.i*8):0),(1-s)*Math.sin(a.i*.7)*(a.ph==='steh'?.7:.2),0);
    const flap=a.ph==='steh'&&Math.sin(a.i*.33+2)>.9?Math.abs(Math.sin(a.i*13))*1.1:0;a.L.rotation.z=-.16-flap-s*.9-wk*.25;a.R.rotation.z=.16+flap+s*.9+wk*.25;
    a.fl.position.set(-.085,Math.max(0,u)*.045*wk+s*.17,.02+wk*Math.cos(a.i*9)*.04-s*.42);a.fr.position.set(.085,Math.max(0,-u)*.045*wk+s*.17,.02-wk*Math.cos(a.i*9)*.04-s*.42);a.fl.rotation.x=a.fr.rotation.x=s*1.9})}
