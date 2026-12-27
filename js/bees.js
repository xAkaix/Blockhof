// Bienen: seltene Bienenstöcke, kugelrunde Bienen, Honig und Nachwuchs aus gepflanzten Blumen
// S.hive = {Zelle: {n:[erwachsen ab je Biene], h: Gläser Honig, t: zuletzt gerechnet, p: gespielte Sekunden bis zum Nachwuchs, q: so viele sind nötig}}
// S.pl = selbst gepflanzte Blumen an Stellen, an denen früher die gleiche wild stand
// S.bq = Völker aus mitgenommenen Stöcken, sie ziehen beim nächsten Aufstellen wieder ein
const BEE={honey:10,brood:20,range:6,jar:480,store:5,max:6,grow:600};   // Blumen für Honig und Nachwuchs, Umkreis, Sekunden je Glas und Biene, höchstens Gläser, höchstens Bienen, Sekunden bis erwachsen
const newColony=()=>({n:[0,0],h:0,t:now(),p:0,q:broodTime()}), broodTime=()=>3600+Math.random()*2400;   // 60 bis 100 gespielte Minuten
const beeN=()=>Object.values(S.hive).reduce((s,v)=>s+v.n.length,0), grownBees=v=>v.n.filter(g=>g<=now()).length;
// Blumen im Umkreis; mine = nur selbst gepflanzte
function flowersAt(i,mine){const[X,Y,Z]=cellOf(+i),l=[],R=BEE.range;for(let x=X-R;x<=X+R;x++)for(let z=Z-R;z<=Z+R;z++)if(inW(x,z)&&Math.hypot(x-X,z-Z)<=R+.5)for(let y=Math.max(1,Y-3);y<=Math.min(H-1,Y+3);y++){const b=at(x,y,z);if(BLOOM(b)&&b!==B.hemp&&b!==B.tuft&&b!==B.shroom&&!(b>=B.blueb&&b!==B.iris)&&!MAGF.has(b)&&!(mine&&BASE[idx(x,y,z)]===b&&!S.pl[idx(x,y,z)]))l.push([x+.5,y+(b===B.sun?1.3:.75),z+.5])}return l}
// Mitgenommene Stöcke: das Volk bleibt zusammen
function hiveSweep(){for(const i in S.hive)if(W[i]!==B.hive){const v=S.hive[i],n=Math.floor(v.h);if(n)give('honey',n);S.bq.push(v);delete S.hive[i]}}

/* ---------- Am Baum ---------- */
const SIDES=[[0,1],[1,0],[-1,0],[0,-1]];
const hiveTree=i=>{const[x,y,z]=cellOf(+i);return S.trees.find(t=>t.y===y-1&&Math.abs(t.x-x)+Math.abs(t.z-z)===1)};
const hiveOut=i=>{const t=S.trees&&hiveTree(i)||HTREE.get(+i),[x,,z]=cellOf(+i);return t?[x-t.x,z-t.z]:[0,1]};
function hiveOn(t){for(const[a,c]of SIDES)if(at(t.x+a,t.y+1,t.z+c)===B.hive){const i=idx(t.x+a,t.y+1,t.z+c);if(hiveTree(i)===t)return i}return null}
const SHOVEL=CRAFT.find(r=>r.t==='dshovel').l;   // ab diesem Level gibt es die Diamantschaufel
const hiveTool=()=>{if(S.tools.dshovel)return true;snd('no');tip(`Der Stock sitzt zu fest. Nur eine Diamantschaufel löst ihn${S.lvl<SHOVEL?` (ab Level ${SHOVEL})`:', die machst du an der Werkbank'}.`);return false};
// Aufhängen: nur am Stamm eines ausgewachsenen Baums auf eigenem Land, auf der Seite, von der man schaut
function hangHive(h){
  const no=m=>{snd('no');tip(m)};if(!have('hive'))return no('Du hast gerade keinen Bienenstock.');
  if(!wild(h.b))return no('Bienenstöcke hängen an Bäumen. Tippe auf einen ausgewachsenen Baum auf deinem Land.');
  const t=treeAt(h.x,h.y,h.z);if(!t)return no('Hier ist kein Baumstamm.');if(!owned(t.x,t.z))return no('Das geht nur an einem Baum auf deinem eigenen Land.');
  if(!hangable(t))return no(treeKind(t)===1?'An der Tanne sind die Äste zu tief. Nimm einen Laubbaum.':'Am Riesenpilz hält kein Bienenstock. Nimm einen Laubbaum.');
  if(hiveOn(t)!=null)return no('An diesem Baum hängt schon ein Bienenstock.');
  const X=(fp?F.x:cam.position.x)-t.x-.5,Z=(fp?F.z:cam.position.z)-t.z-.5,y=t.y+1;
  const s=[...SIDES].sort((a,b)=>b[0]*X+b[1]*Z-a[0]*X-a[1]*Z).find(([a,c])=>{const x=t.x+a,z=t.z+c,b=at(x,y,z);return inW(x,z)&&owned(x,z)&&(free(b)&&b!==B.water||b===B.leaves)&&!inBody(x,y,z)&&!S.trees.some(o=>o.x===x&&o.z===z)});
  if(!s)return no('Am Stamm ist kein Platz frei.');const x=t.x+s[0],z=t.z+s[1],i=idx(x,y,z);
  S.inv.hive--;set(x,y,z,B.hive);undo.push([x,y,z,B.hive,'hive']);if(undo.length>60)undo.shift();hivePlaced(i);stat('place:hive');stat('built');snd('place');goto(x,z);hotbar();save()}
// Alte Spielstände (Version 7): Stöcke standen noch am Boden. Eigene kommen samt Volk ins Lager, schon geholte wilde bleiben geholt
function hiveMove(diff){
  const D=new Map;for(let i=0;i<diff.length;i+=2)D.set(diff[i],diff[i+1]);
  [510048,431047,458578,509141].map(o=>o+DEEP*N*N).forEach((o,k)=>{if((D.has(o)&&D.get(o)!==B.hive||S.hive[o])&&HIVES[k]!=null)W[HIVES[k]]=0});
  for(let i=0;i<W.length;i++)if(W[i]===B.hive&&!HIVES.includes(i)){W[i]=0;if(!S.hive[i])S.hive[i]=newColony()}
  for(const i in S.hive){const v=S.hive[i],n=Math.floor(v.h);v.h-=n;if(n)S.inv.honey=(S.inv.honey||0)+n;S.inv.hive=(S.inv.hive||0)+1;S.bq.push(v);delete S.hive[i]}}
// Wurde der Baum eines wilden Stocks früher gefällt, wächst er wieder
function hiveTrees(){for(const i of HIVES)if(W[i]===B.hive&&!hiveTree(i)){const t={...HTREE.get(i)};if(free(at(t.x,t.y,t.z))&&!free(at(t.x,t.y-1,t.z))&&!S.trees.some(o=>Math.hypot(o.x-t.x,o.z-t.z)<2)){S.trees.push(t);growTree(t)}else W[i]=0}}
function hivePlaced(i){hiveSweep();const v=S.bq.pop()||newColony();v.t=now();v.h%=1;S.hive[i]=v;S.stats['seen:stock']=1;tip(`Deine Bienen ziehen ein! Pflanz rundherum ${BEE.honey} Blumen, dann machen sie Honig.`)}

let beeT=0,beeNews=null;
function hivesTick(dt){
  hiveSweep();for(const i of HIVES)if(W[i]===B.hive&&!S.hive[i]){const[x,y,z]=cellOf(i);
    if(owned(x,z))S.hive[i]=newColony();   // stand schon auf gekauftem Land
    else if(!S.stats['seen:bien'+i]&&!below&&$('#shade').hidden&&Math.hypot(x-pos.x,z-pos.z)<11){S.stats['seen:bien'+i]=1;tip('Hier summt es! Ganz in der Nähe hängt ein seltener Bienenstock am Baum.')}}
  for(const i in S.hive){const v=S.hive[i],f=v.f=flowersAt(i,true).length,a=grownBees(v);
    if(f>=BEE.honey&&a)v.h=Math.min(BEE.store,v.h+Math.min(28800,(now()-v.t)/1000)*a/BEE.jar*(f>=BEE.brood?1.25:1));v.t=now();
    if(f>=BEE.brood&&a&&(v.p+=dt)>=v.q)brood(+i)}
  if(beeNews!=null&&$('#shade').hidden){const m=beeNews;beeNews=null;snd('level');sheet('Nachwuchs im Bienenstock!',`<p>Zwei kleine Bienen sind geschlüpft. Eine fleißige alte Biene ist dafür verpufft.</p><p class="thanks">${img('bee')}<b>Wir danken dir für deine harte Arbeit!</b></p>${m?`<p>${m}</p>`:''}${btn('ok','','Danke, kleine Biene',0,'big')}`,()=>closeSheet(),null)}}
// Zwei junge Bienen, dafür verpufft die älteste. Wird es zu eng, zieht ein Schwarm in einen neuen Stock
function brood(i){const v=S.hive[i],[x,y,z]=cellOf(i);v.p=0;v.q=broodTime();let o=0;v.n.forEach((g,k)=>{if(g<v.n[o])o=k});v.n.splice(o,1);
  const b=bees.find(b=>b.hive===i&&b.k===o);if(b)puff(b.p.x,b.p.y-.5,b.p.z);else puff(x+.5,y+.8,z+.5);bees.filter(b=>b.hive===i).forEach(dropBee);
  v.n.push(now()+BEE.grow*1000,now()+BEE.grow*1000);beeNews='';stat('bee',2);addXP(60);
  if(v.n.length>BEE.max){S.bq.push({n:v.n.splice(0,3),h:0,t:now(),p:0,q:broodTime()});give('hive',1,[x+.5,y+1.4,z+.5]);beeNews='Im Stock ist es zu eng geworden. Drei Bienen sind ausgeschwärmt: Du bekommst einen neuen Bienenstock!'}save()}

/* ---------- Antippen ---------- */
function hiveTap(h){
  const i=idx(h.x,h.y,h.z),d=Math.hypot(h.x+.5-pos.x,h.z+.5-pos.z);
  if(!owned(h.x,h.z)){
    if(d>3.2){if(fp)return tip('Ein Bienenstock! Geh näher heran.');goto(h.x,h.z,1);return tip('Ein wilder Bienenstock! Tippe ihn noch einmal an, wenn du da bist.')}
    return sheet('Wilder Bienenstock',`<p>So einen Fund macht man selten. In der ganzen Welt gibt es nur ${HIVES.length} davon. Er hängt fest am Stamm: ${S.tools.dshovel?'Mit deiner Diamantschaufel kannst du ihn lösen und zu Hause an einen Baum hängen.':`Nur eine Diamantschaufel löst ihn. Die machst du ${S.lvl<SHOVEL?`ab Level ${SHOVEL} `:''}an der Werkbank, aus Diamanten aus tiefen Höhlen.`}</p>${btn('take','','Mitnehmen',!S.tools.dshovel,'big')}${btn('ok','','Hängen lassen',0,'alt big')}`,d=>{closeSheet();if(d==='take')takeHive(h)},null)}
  if(!S.hive[i])S.hive[i]=newColony();const v=S.hive[i],n=Math.floor(v.h);
  if(n){v.h-=n;give('honey',n,[h.x+.5,h.y+1.4,h.z+.5]);addXP(6*n);snd('pop');goto(h.x,h.z);return save()}
  hiveSheet(i)}
function takeHive(h){if(at(h.x,h.y,h.z)!==B.hive||!hiveTool())return;set(h.x,h.y,h.z,0);give('hive',1,[h.x+.5,h.y+1.4,h.z+.5]);addXP(40);snd('level');tip('Der Bienenstock gehört dir! Häng ihn zu Hause an einen Baum und pflanz Blumen.');save()}
function hiveSheet(i){const v=S.hive[i];if(!v||W[i]!==B.hive)return closeSheet();const f=flowersAt(i,true).length,a=grownBees(v),y=v.n.length-a,left=BEE.jar*(1-v.h%1)/(a||1)/(f>=BEE.brood?1.25:1);
  sheet('Bienenstock',`<div class="row">${img('bee')}<div><b>${v.n.length} Bienen</b><small>${y?`${y} davon noch klein. `:''}Platz ist für ${BEE.max}.</small></div></div>
   <div class="row">${img('flower')}<div><b>${f} ${f===1?'gepflanzte Blume':'gepflanzte Blumen'}</b><small>Im Umkreis von ${BEE.range} Feldern. ${f<BEE.honey?`Für Honig fehlen noch ${BEE.honey-f}.`:f<BEE.brood?`Für Nachwuchs fehlen noch ${BEE.brood-f}.`:'Das gefällt den Bienen sehr!'}</small>${bar(f,BEE.brood)}</div></div>
   <div class="row">${img('honey')}<div><b>Honig</b><small>${v.h>=1?'Fertig!':f<BEE.honey?'Ohne genug Blumen gibt es keinen Honig.':a?`Nächstes Glas in etwa ${Math.max(1,Math.ceil(left/60))} min`:'Die Bienen sind noch zu klein.'}</small></div>${v.h>=1?btn('honey','','Nehmen'):''}</div>
   <div class="row">${img('heart')}<div><b>Nachwuchs</b><small>${f<BEE.brood?`Ganz selten, und nur mit ${BEE.brood} gepflanzten Blumen.`:'Kommt von selbst, braucht aber sehr viel Geduld.'}</small>${bar(v.p,v.q)}</div></div>`,
   d=>{if(d==='honey'){closeSheet();const[x,y,z]=cellOf(i);hiveTap({x,y,z})}},view_('hive',()=>hiveSheet(i)))}

/* ---------- Aussehen: kugelrund ---------- */
const bees=[];let beeGeo=null;
function beeMesh(){
  if(!beeGeo){const m=new Plain,k='#3f2d26',y='#ffcb3d';m.add('ball',y,0,0,0,.2,.195,.2);
    for(const[z,w]of[[-.02,.032],[-.105,.03]]){const r=Math.sqrt(.2*.2-z*z)+.004;m.add('cyl',k,0,0,z,r,w*2,r,Math.PI/2)}m.add('cone',k,0,-.01,-.215,.028,.07,.028,-Math.PI/2);
    for(const e of[-1,1]){m.add('lo','#ffffff',e*.075,.045,.165,.05,.058,.035);m.add('lo','#2b2430',e*.077,.045,.19,.03,.038,.02);m.add('lo','#ffffff',e*.07,.062,.207,.01);m.add('lo','#ff9a86',e*.115,-.03,.15,.032,.022,.022);m.add('cyl',k,e*.06,.215,.09,.009,.1,.009,.35,-e*.3);m.add('lo',k,e*.077,.265,.11,.024)}
    m.add('lo','#b5563f',0,-.045,.188,.028,.013,.012);const w=new Plain;w.add('lo','#eaf6ff',0,.1,0,.075,.115,.02);w.add('lo','#ffffff',.01,.11,.012,.045,.075,.012);beeGeo=[m.geo(),w.geo()]}
  const b=new THREE.Mesh(beeGeo[0],matP),l=new THREE.Mesh(beeGeo[1],matP),r=new THREE.Mesh(beeGeo[1],matP);b.castShadow=true;l.position.set(-.07,.14,-.03);r.position.set(.07,.14,-.03);const m=grp(b,l,r);m.l=l;m.r=r;scene.add(m);return m}
function dropBee(b){scene.remove(b.m);const i=bees.indexOf(b);if(i>=0)bees.splice(i,1)}
const hiveS=new Map, home=i=>{const[x,y,z]=cellOf(i),o=hiveOut(i);return[x+.5+o[0]*.4,y+.34,z+.5+o[1]*.4]};
// Alle Stöcke in der Nähe bekommen sichtbare Bienen, wilde Stöcke drei
function beesSync(){
  const near=new Map;for(const i of[...HIVES,...Object.keys(S.hive).map(Number)])if(W[i]===B.hive){const[x,,z]=cellOf(i);if(Math.hypot(x-C.x,z-C.z)<38)near.set(i,S.hive[i]?S.hive[i].n:[0,0,0])}
  for(const b of bees.slice())if(!near.has(b.hive)||b.k>=near.get(b.hive).length)dropBee(b);
  for(const[i,n]of near){const f=flowersAt(i);n.forEach((g,k)=>{let b=bees.find(b=>b.hive===i&&b.k===k);if(!b){const q=home(i);b={hive:i,k,m:beeMesh(),p:new THREE.Vector3(...q),v:new THREE.Vector3,to:q,w:Math.random()*3,i:Math.random()*9,yaw:0};bees.push(b)}b.f=f;b.g=g})}
  for(const[i,s]of hiveS)if(!S.hive[i]){scene.remove(s);hiveS.delete(i)}
  for(const i in S.hive)if(!hiveS.has(i)){const[x,y,z]=cellOf(+i),s=spr();s.position.set(x+.5,y+1.05,z+.5);hiveS.set(i,s)}
  for(const[i,s]of hiveS){const v=S.hive[i],r=v.h>=1;s.visible=!deco&&(r||v.f<BEE.honey);if(s.visible){s.material=bubble(r?'honey':'flower');s.z=r?1:.7}}}
function beesTick(dt,t){
  if((beeT+=dt)>=1){hivesTick(beeT);beeT=0;beesSync()}
  for(const s of hiveS.values())if(s.visible){const z=s.z*(fp?Math.min(1,Math.hypot(s.position.x-F.x,s.position.z-F.z)/4):1);s.scale.set(z,z,1)}
  for(const b of bees){b.i+=dt;const q=home(b.hive),rest=sky.night||weather(bio(q[0],q[2])).lv>1;   // nachts und bei schlechtem Wetter bleiben alle zu Hause
    if(rest)b.to=q;const X=b.to[0]-b.p.x,Y=b.to[1]-b.p.y,Z=b.to[2]-b.p.z,D=Math.hypot(X,Y,Z);
    if(D<.12){b.v.multiplyScalar(.8);if(rest){b.m.visible=false;continue}
      if((b.w-=dt)<=0){const r=Math.random();b.w=1+Math.random()*2.5;if(r<.7&&b.f.length)b.to=b.f[Math.random()*b.f.length|0];else if(r<.82)b.to=q;else{const a=Math.random()*6.3,d=1+Math.random()*3.5,x=q[0]+Math.cos(a)*d,z=q[2]+Math.sin(a)*d;b.to=[x,Math.min(q[1]+1.2,topOf(Math.floor(x),Math.floor(z))+1.6+Math.random()),z]}}}
    else{const s=Math.min(1.7,D*2.2),k=Math.min(1,dt*4),up=D>1.2&&inW(b.p.x,b.p.z)&&opaque(at(Math.floor(b.p.x+X/D*.5),Math.floor(b.p.y),Math.floor(b.p.z+Z/D*.5)))?1.6:0;b.v.x+=(X/D*s-b.v.x)*k;b.v.y+=(Y/D*s+up+(D>1.5?.25:0)-b.v.y)*k;b.v.z+=(Z/D*s-b.v.z)*k}
    b.p.addScaledVector(b.v,dt);b.m.visible=!deco;const z=(b.g>now()?.62:1)*1.15;b.m.scale.setScalar(z);
    if(Math.hypot(b.v.x,b.v.z)>.15){let d=Math.atan2(b.v.x,b.v.z)-b.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));b.yaw+=d*Math.min(1,dt*6)}
    b.m.position.set(b.p.x,b.p.y+Math.sin(b.i*3.1)*.06,b.p.z);b.m.rotation.set(Math.sin(b.i*2)*.08,b.yaw+Math.sin(b.i*1.3)*.15,Math.sin(b.i*2.6)*.1);
    const w=Math.sin(b.i*55)*.5;b.m.l.rotation.z=.75+w;b.m.r.rotation.z=-.75-w}}
