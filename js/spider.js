// Mini-Spinnen: Wer nachts zu lange unter einem Baum steht, bekommt Besuch. Sie seilen sich ab, landen auf dem Arm und beißen.
const SPWAIT=8, SPMAX=3, SPZ=.058, spiders=[];let treeT=0;
const spGeo=(()=>{const un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),c=new THREE.Color,o={};
  for(const g in SPIDER_GEO){const[p,i,r]=SPIDER_GEO[g],G=o[g]=new THREE.BufferGeometry,C=[];for(const[h,n]of r){c.set(h);for(let k=0;k<n;k++)C.push(c.r,c.g,c.b)}
    G.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(un(p,Int16Array),v=>v/12000),3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(new THREE.BufferAttribute(un(i,Uint16Array),1));if(g==='silk')G.translate(0,-1.3,.22);G.computeVertexNormals()}return o})();
// Zwei Sätze Farben: einmal in der Welt am Faden, einmal auf dem Arm (über allem anderen gezeichnet)
const spMats=on=>{const o=on?{transparent:true,fog:false}:{};return{b:new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#2a1a16',...o}),e:new THREE.MeshBasicMaterial({color:'#ff2018',...o}),s:new THREE.MeshBasicMaterial({color:'#cfd2dc',...o})}}, spW=spMats(false), spA=spMats(true);
function spiderMesh(){const g=new THREE.Group,add=(k,m)=>{const o=new THREE.Mesh(spGeo[k],spW[m]);o.mk=m;g.add(o);return o};g.first=add('body','b');add('eyes','e');g.L=add('legL','b');g.R=add('legR','b');g.silk=add('silk','s');g.silk.position.set(0,1.3,-.22);g.scale.setScalar(SPZ);return g}
const armLimb=arm.children.find(o=>o!==held), spSeat=(a,v)=>v.set(Math.sin(a.w)*.085,a.at+a.walk,-Math.cos(a.w)*.085);
function dropSpider(a){const i=spiders.indexOf(a);if(i<0)return;spiders.splice(i,1);a.m.parent?.remove(a.m)}
// Steht man unter Laub, ohne Dach dazwischen?
function underTree(){const X=Math.floor(F.x),Z=Math.floor(F.z);for(let y=Math.floor(F.y)+2;y<H;y++){const b=at(X,y,Z);if(b===B.leaves||b===B.tree)return true;if(!free(b))return false}return S.trees.some(t=>Math.hypot(t.x+.5-F.x,t.z+.5-F.z)<1.6&&Math.abs(t.y-F.y)<3)}
function newSpider(){const n=[0,1,2].find(k=>!spiders.some(a=>a.k===k));if(n==null)return;const a={m:spiderMesh(),k:n,st:'drop',t:0,at:[-.44,-.6,-.3][n],w:[-.2,.1,-.35][n],walk:0,n:3,i:Math.random()*9};scene.add(a.m);spiders.push(a);return a}
function spiderBite(){hitT=.75;hitBox.className='biss';F.swing=.01;snd('no');navigator.vibrate?.(30)}
function spiderTick(dt,t){
  const calm=!!nap||deco||!$('#shade').hidden||!S.intro,ok=fp&&isNight()&&!below&&!owned(F.x,F.z);
  if(!fp||!isNight()||below){treeT=0;for(const a of spiders.slice())dropSpider(a);return}
  if(!calm){const u=ok&&underTree();treeT=u?treeT+dt:Math.max(0,treeT-dt*2.5);if(u&&treeT>SPWAIT&&!mobRest()&&spiders.length<SPMAX){newSpider();treeT=SPWAIT-3.5-Math.random()*3}}
  for(const a of spiders.slice()){const m=a.m;if(!calm||a.st==='drop')a.t+=dt;a.walk=Math.sin(t*.0011+a.i)*.025;
    const leg=Math.sin(t*(a.st==='drop'?.009:.016)+a.i)*(a.st==='drop'?.16:.09);m.L.rotation.x=leg;m.R.rotation.x=-leg;
    if(a.st==='drop'){ // am Faden herunter, genau auf den Arm zu
      const u=Math.min(1,a.t/2),h=2.1*(1-sm(0,1,u))+.02;armLimb.updateWorldMatrix(true,false);spSeat(a,m.position).applyMatrix4(armLimb.matrixWorld);m.position.y+=h;m.position.x+=Math.sin(t*.003+a.i)*.05*(1-u);m.rotation.set(0,F.yaw+Math.sin(t*.0021+a.i)*.4*(1-u),0);const z=SPZ*(1-.45*u)*1.25;m.scale.setScalar(z);m.silk.scale.y=3/1.35/z;
      if(u>=1){a.st='arm';a.t=0;scene.remove(m);armLimb.add(m);m.silk.visible=false;for(const o of m.children){if(o.mk){o.material=spA[o.mk];o.renderOrder=o===m.first?20:21}}m.first.onBeforeRender=r=>{if(spiders[spiders.findIndex(s=>s.st!=='drop')]===a)r.clearDepth()};snd('pop')}}
    else{const s=arm.scale.x||.5,z=SPZ*1.15;spSeat(a,m.position);V.set(Math.sin(a.w),0,-Math.cos(a.w));m.quaternion.setFromRotationMatrix(bM.makeBasis(new THREE.Vector3(Math.cos(a.w),0,Math.sin(a.w)),V.clone(),new THREE.Vector3(0,1,0)));
      if(a.st==='arm'){const q=a.t%1.7,l=sm(.75,.88,q)*(1-sm(.92,1.15,q));m.rotateX(.75*l-.25*sm(.5,.72,q)*(1-l));m.position.addScaledVector(V,.03+.02*l);m.scale.setScalar(z*(1+.12*l));
        if(q>.88&&a.bit!==(a.t/1.7|0)){a.bit=a.t/1.7|0;if(!calm){spiderBite();if(--a.n<=0){a.st='off';a.t=0}}}}
      else{const u=a.t/.7;m.position.addScaledVector(V,.03+Math.sin(Math.min(1,u*1.4)*Math.PI)*.16-u*u*.25);m.position.x+=u*.5;m.scale.setScalar(z*(1-u*.5));m.rotateZ(-u*4);if(u>=1)dropSpider(a)}}}
}
