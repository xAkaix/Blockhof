// Waffen: liegen im Lager, werden unter „Waffen“ gewählt und nutzen sich mit jedem Treffer ab. S.wear merkt sich, wie viele Schläge die angefangene Waffe noch aushält.
const WEAPON={swordWood:{dmg:.5,uses:20}};
const weaponNow=()=>{if(!have(sel.weapon))sel.weapon=Object.keys(WEAPON).filter(k=>have(k)).pop();return tool==='weapon'&&sel.weapon||null}, wearOf=k=>S.wear?.[k]??WEAPON[k].uses;
function useWeapon(k){const W_=S.wear||(S.wear={});W_[k]=wearOf(k)-1;if(W_[k]<=0){delete W_[k];S.inv[k]--;snd('chop');const y=F.yaw;fume(F.x-Math.sin(y)*.9,F.eye-.3,F.z-Math.cos(y)*.9,8,{r:.3,v:.9,t:.6,z:.12,c:['#c98a4c','#94602f','#e0aa6a']});tip(`Dein ${ITEMS[k].n} ist kaputt.${have(k)?'':' An der Werkbank machst du ein neues.'}`);save()}hotbar()}
// Das Schwert in der Hand: Tiefe wird vorher gelöscht, damit es nie in einer Wand steckt
const swordG={}, swordM=[];
function swordMesh(k){if(swordG[k])return swordG[k];const un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),g=new THREE.Group,D=SWORD_GEO[k],c=new THREE.Color,o={transparent:true,fog:false};
  const tx=new THREE.Texture,im=new Image;im.onload=()=>{tx.image=im;tx.needsUpdate=true};im.src=SWORD_TEX[k];tx.flipY=false;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  for(const n of['blade','grip']){const[p,i,r]=D[n];let G=new THREE.BufferGeometry;G.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(un(p,Int16Array),v=>v/24000),3));
    if(n==='blade')G.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(un(D.uv,Int16Array),v=>v/30000),2));else{const C=[];for(const[h,m]of r){c.set(h);for(let q=0;q<m;q++)C.push(c.r,c.g,c.b)}G.setAttribute('color',new THREE.Float32BufferAttribute(C,3))}
    G.setIndex(new THREE.BufferAttribute(un(i,Uint16Array),1));if(n==='blade')G=G.toNonIndexed();G.computeVertexNormals();
    const m=new THREE.Mesh(G,new THREE.MeshLambertMaterial(n==='blade'?{map:tx,...o}:{vertexColors:true,...o}));m.renderOrder=n==='blade'?11:12;swordM.push(m.material);g.add(m)}
  g.children[0].onBeforeRender=r=>r.clearDepth();g.visible=false;g.userData.tool=1;arm.add(g);return swordG[k]=g}
function weaponTick(){const k=fp?weaponNow():null;for(const n in swordG)swordG[n].visible=n===k;if(!k)return;const g=swordMesh(k),w=Math.sin(F.swing*Math.PI);g.visible=true;
  // Eigener Schwung: von rechts oben quer durch die Bildmitte
  arm.position.x-=w*.2;arm.position.y+=w*.24;arm.rotation.set(-w*.12,-.25,w*.2);
  g.position.set(-.01,-.05,-.12);g.scale.setScalar(.6);g.rotation.set(-.45-w*.35,.5,.28+w*.85);const l=held.userData.li??1;for(const m of swordM)m.color.setScalar(l)}
