// Leben der Monster: Seifenblase und Maulwurf haben 5 Herzen. Mit einer Waffe aus der Nähe antippen trifft.
const MOBHP=5, HITR=4, heartM={};let hitWait=0,restEnd=0;
// Nach jedem Sieg ist 60 Sekunden Ruhe: Es erscheint kein neues Monster, egal welcher Art
const MOBREST=60, mobRest=()=>now()<restEnd;
function heartMat(n){if(!heartM[n]){const c=document.createElement('canvas');c.width=320;c.height=64;const g=c.getContext('2d');
  for(let i=0;i<MOBHP;i++){const p=new Path2D('M32 55C10 39 4 28 6 18 9 6 25 4 32 16 39 4 55 6 58 18 60 28 54 39 32 55z');g.save();g.translate(i*64,0);g.lineWidth=7;g.lineJoin='round';g.strokeStyle='#4a1c1c';g.stroke(p);g.fillStyle='#6b5350';g.fill(p);const v=Math.min(1,n-i);if(v>0){g.save();g.beginPath();g.rect(0,0,v<1?32:64,64);g.clip();g.fillStyle='#ee3b41';g.fill(p);g.restore();g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(20,20,5.5,4,-.6,0,7);g.fill()}g.restore()}
  heartM[n]=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),fog:false,transparent:true,depthWrite:false})}return heartM[n]}
function heartsAt(a,y,on){if(a.hp==null)a.hp=MOBHP;if(!a.hs){a.hs=new THREE.Sprite(heartMat(a.hp));a.hs.renderOrder=6;scene.add(a.hs)}a.hs.visible=on;if(!on)return;
  const x=a.m.position.x,z=a.m.position.z,d=fp?Math.hypot(x-F.x,z-F.z):8,k=(.76+.06*Math.min(12,d))*(1+.35*Math.max(0,(a.ouch||0)));a.hs.material=heartMat(a.hp);a.hs.scale.set(k,k/5,1);a.hs.position.set(x,y,z)}
const mobOut=a=>a.st!=='run'&&a.st!=='dive';
// Liegt ein Monster unter dem Finger, und zwar vor dem nächsten Block?
function mobAt(px,py){const r=rayAt(px,py),h=raycast(r.origin,r.direction);let b=null,bd=h?h.t+.4:1e9;
  for(const a of[...monsters,...moles,...gifts,...(shade&&shadeM.visible&&!shade.in?[shade]:[])]){const mole=!!a.st;if(mole&&!mobOut(a))continue;const p=a.m.position;V.set(p.x,p.y+(mole?.55:a.gift?.3+.35*a.w:0),p.z);const d=V.distanceTo(r.origin);if(r.distanceSqToPoint(V)<(mole?.36:a.gift?.1+.32*a.w:a.shade?.45:.75)&&d<bd){bd=d;b=a}}return b}
function hitMob(a){
  if(a.gift&&a.w<.5)return wakeGift(a);
  const k=weaponNow();if(!k){if(tool==='weapon')F.swing=.01;return tip(Object.keys(WEAPON).some(k=>have(k))?'Wähle unten „Waffen“, um dich zu wehren.':'Dafür brauchst du eine Waffe. Du machst sie an der Werkbank.')}
  if(Math.hypot(a.x-F.x,a.z-F.z)>HITR)return tip('Zu weit weg. Geh näher heran.');
  if(now()<hitWait)return;hitWait=now()+300;F.swing=.01;navigator.vibrate?.(20);if(a.hp==null)a.hp=MOBHP;a.hp-=WEAPON[k].dmg;a.ouch=1;useWeapon(k);
  const X=a.x-F.x,Z=a.z-F.z,D=Math.hypot(X,Z)||1,mole=!!a.st;
  if(a.hp>0){snd('chop');if(mole)earthPuff(a,4);else if(a.gift){a.puff=0;a.ok=false;a.spit=Math.max(a.spit,.9);fume(a.x,a.y+.7,a.z,5,{r:.6,v:1,t:.5,z:.22,c:SLIMEC})}else if(a.shade){a.stun=.32;fume(a.x,a.y,a.z,6,{r:.5,v:1.2,t:.5,z:.26,c:SHADEC})}else{a.vx+=X/D*3.5;a.vz+=Z/D*3.5;a.puff=0;a.ok=false;a.spit=Math.max(a.spit,1);fume(a.x,a.y,a.z,4,{r:1,v:1,t:.4,z:.2,c:['#cfe9ff','#f7d3ee','#d6f7df']})}return}
  // besiegt: verpufft
  restEnd=now()+MOBREST*1000;monNext=Math.min(monNext,MOBREST+Math.random()*10);moleNext=Math.min(moleNext,MOBREST+5+Math.random()*20);treeT=0;
  if(mole){fume(a.x,a.y+.5,a.z,14,{r:.7,v:1,t:.9,z:.5,c:['#f4efe6','#d9cdbd','#b99b7c']});snd('pop');dropMole(a)}else if(a.gift){dropGift(a);snd('pop');giftNext=MOBREST+Math.random()*10}else if(a.shade){shadeOff(true);snd('pop');shadeT=1+Math.random()*6}else popMonster(a)}
function fightTick(dt){for(const a of monsters){a.ouch=Math.max(0,(a.ouch||0)-dt*4);heartsAt(a,a.m.position.y+1.12,a.age>.8);const o=a.ouch;if(o>0)a.m.scale.set(a.m.scale.x*(1+.18*o),a.m.scale.y*(1-.22*o),a.m.scale.z*(1+.18*o))}
  for(const a of moles){a.ouch=Math.max(0,(a.ouch||0)-dt*4);heartsAt(a,a.y+(a.st==='stand'?1.42:1.02),mobOut(a)&&a.t>(a.st==='poke'?.35:0));a.m.scale.set(MOLZ*(1+.2*a.ouch),MOLZ*(1-.25*a.ouch),MOLZ*(1+.2*a.ouch))}}
const noHearts=a=>{if(a.hs){scene.remove(a.hs);a.hs=null}};
