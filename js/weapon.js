// Waffen: liegen im Lager, werden unter „Waffen“ gewählt und nutzen sich mit jedem Treffer ab. S.wear merkt sich, wie viele Schläge die angefangene Waffe noch aushält.
// blade/grip: Farben aus der glb-Datei (Parierstange, Griff, 4 Bänder, Knauf). Die Form ist bei allen Schwertern dieselbe.
const WEAPON={swordWood:{dmg:.5,uses:20,bits:['#c98a4c','#94602f','#e0aa6a']},
  swordIron:{dmg:1,uses:55,bits:['#cdd1dc','#8d92a3','#854ea9'],blade:'#cdd1dc',grip:['#b9bccb','#532d6f','#854ea9','#854ea9','#854ea9','#854ea9','#b9bccb']},
  swordDia:{dmg:1.5,uses:105,bits:['#38d9ff','#8cf2ff','#0a66c7'],blade:'#adc4ed',grip:['#b9bccb','#532d6f','#854ea9','#854ea9','#854ea9','#854ea9','#b9bccb']}};
const weaponNow=()=>{if(!have(sel.weapon))sel.weapon=Object.keys(WEAPON).filter(k=>have(k)).pop()||(have('snowb')?'snowb':null);return tool==='weapon'&&sel.weapon||null}, wearOf=k=>S.wear?.[k]??WEAPON[k].uses;
function useWeapon(k){const W_=S.wear||(S.wear={});W_[k]=wearOf(k)-1;if(W_[k]<=0){delete W_[k];S.inv[k]--;snd('chop');const y=F.yaw;fume(F.x-Math.sin(y)*.9,F.eye-.3,F.z-Math.cos(y)*.9,8,{r:.3,v:.9,t:.6,z:.12,c:WEAPON[k].bits});tip(`Dein ${ITEMS[k].n} ist kaputt.${have(k)?'':' An der Werkbank machst du ein neues.'}`);save()}hotbar()}
// Das Schwert in der Hand: Tiefe wird vorher gelöscht, damit es nie in einer Wand steckt
const swordG={}, swordM=[];
function swordMesh(k){if(swordG[k])return swordG[k];const un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),g=new THREE.Group,W0=SWORD_GEO.swordWood,D={blade:W0.blade,grip:W0.grip,...(k==='swordWood'?{}:SWORD_GEO[k])},Q=WEAPON[k],c=new THREE.Color,o={transparent:true,fog:false};g.sparks=[];
  let tx;if(!Q.blade){tx=new THREE.Texture;const im=new Image;im.onload=()=>{tx.image=im;tx.needsUpdate=true};im.src=SWORD_TEX[k];tx.flipY=false;tx.wrapS=tx.wrapT=THREE.RepeatWrapping}
  for(const n of['blade','grip',...Object.keys(D).filter(n=>!['blade','grip','uv'].includes(n))]){const[p,i,r]=D[n],bl=n==='blade',star=n[0]==='s';let G=new THREE.BufferGeometry;G.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(un(p,Int16Array),v=>v/24000),3));
    if(bl&&tx)G.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(un(W0.uv,Int16Array),v=>v/30000),2));
    else{const C=[];r.forEach(([h,m],j)=>{c.set(bl?Q.blade:n==='grip'&&Q.grip?Q.grip[j]:h);for(let q=0;q<m;q++)C.push(c.r,c.g,c.b)});G.setAttribute('color',new THREE.Float32BufferAttribute(C,3))}
    G.setIndex(new THREE.BufferAttribute(un(i,Uint16Array),1));if(n!=='grip')G=G.toNonIndexed();G.computeVertexNormals();
    const mat=bl&&tx?{map:tx,...o}:{vertexColors:true,...o},M=star?new THREE.MeshBasicMaterial({...mat,side:THREE.DoubleSide}):n==='gem'?new THREE.MeshPhongMaterial({...mat,shininess:60,specular:'#2f5566',emissive:'#083648'}):Q.blade?new THREE.MeshPhongMaterial({...mat,shininess:45,specular:'#7f8798'}):new THREE.MeshLambertMaterial(mat),m=new THREE.Mesh(G,M);
    m.renderOrder=bl?11:star?13:12;if(star){G.computeBoundingSphere();m.position.copy(G.boundingSphere.center);const q=m.position;G.translate(-q.x,-q.y,-q.z);g.sparks.push(m)}else swordM.push(M);if(n==='gem')M.userData.k=.8;g.add(m)}
  g.children[0].onBeforeRender=r=>r.clearDepth();g.visible=false;g.userData.tool=1;arm.add(g);return swordG[k]=g}
function weaponTick(){let k=fp?weaponNow():null;if(k==='snowb')k=null;for(const n in swordG)swordG[n].visible=n===k;if(!k)return;const g=swordMesh(k),w=Math.sin(F.swing*Math.PI);g.visible=true;
  // Eigener Schwung: von rechts oben quer durch die Bildmitte
  arm.position.x-=w*.2;arm.position.y+=w*.24;arm.rotation.set(-w*.12,-.25,w*.2);
  g.position.set(-.01,-.05,-.12);g.scale.setScalar(.6);g.rotation.set(-.45-w*.35,.5,.28+w*.85);const l=Math.max(held.userData.li??1,LAMP.value.w?.85:.4);for(const m of swordM)m.color.setScalar(l*(m.userData.k||1));
  g.sparks.forEach((m,i)=>{const v=Math.max(0,Math.sin(performance.now()*.0028+i*2.3));m.scale.setScalar(.01+1.25*v);m.rotation.z=v*.6})}
