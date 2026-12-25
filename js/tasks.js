// Aufgabenbuch: Kapitel mit Sternen, Tagesaufgaben, große Projekte und besondere Belohnungen
// S.book = geholte Sterne je Aufgabe, S.peak = Bestwerte für Aufgaben ohne Zähler, S.day = Aufgaben von heute,
// S.proj = Projekte {s Etappe, g abgegeben}, S.rew = geholte Belohnungen, S.hat = Hut
const nf=n=>n.toLocaleString('de-DE'), herdN=k=>S.herd.filter(r=>r.k===k).length, sumS=l=>l.reduce((s,k)=>s+(S.stats[k]||0),0);
// Stockwerke: Zimmer, die übereinander liegen
function storeys(){const l=ROOMS.map(r=>{const c=new Set;for(const i of r.cells)c.add(i%(N*N));return{lo:r.lo,hi:r.hi,c}}).sort((a,b)=>a.lo-b.lo);let m=0;
  l.forEach((r,i)=>{r.n=1;for(let k=0;k<i;k++){const o=l[k];if(o.hi<r.lo&&r.lo-o.hi<4&&[...r.c].some(c=>o.c.has(c)))r.n=Math.max(r.n,o.n+1)}m=Math.max(m,r.n)});return m}
const FURNK=Object.keys(ITEMS).filter(k=>FURN.has(ITEMS[k].b));
// Aufgabe: [Kürzel, Bild, Text (# = Ziel), Zähler oder Funktion, Ziele für 1, 2, 3 Sterne, ab Level]
const BOOK=[
  {id:'bau',n:'Baumeister',ic:'house',l:[
    ['b1','plank','Verbaue # Blöcke','built',[150,700,2500]],
    ['b2','log','Fälle # Bäume','chop',[40,200,800]],
    ['b3','house','Besitze # Zimmer gleichzeitig',()=>ROOMS.length,[2,5,10]],
    ['b4','bed2','Richte # verschiedene Zimmertypen ein',()=>Object.keys(S.best).length,[2,4,6]],
    ['b5','star','Bringe # Zimmertypen auf Stufe 3',()=>Object.values(S.best).filter(v=>v===3).length,[1,3,6]],
    ['b6','door','Baue ein Haus mit # Stockwerken',storeys,[2,3,4]],
    ['b7','rug','Baue ein Zimmer mit # Feldern Platz',()=>Math.max(0,...ROOMS.map(r=>r.size)),[50,120,250]],
    ['b8','lamp','Bringe # Leuchtkugeln an','place:lamp',[10,40,120]],
    ['b9','lampV','Bringe # bunte Leuchtkugeln an','place:color',[8,30,90]],
    ['b10','chair','Stelle # Möbel auf',()=>sumS(FURNK.map(k=>'place:'+k)),[12,40,100]] ]},
  {id:'feld',n:'Bauer',ic:'wheat',l:[
    ['f1','wheat','Ernte #-mal Weizen','harvest:wheat',[50,250,1000]],
    ['f2','carrot','Ernte #-mal Karotten','harvest:carrot',[30,150,500],2],
    ['f3','corn','Ernte #-mal Mais','harvest:corn',[25,100,400],5],
    ['f4','berry','Ernte #-mal Erdbeeren','harvest:berry',[20,80,300],7],
    ['f5','pumpkin','Ernte #-mal Kürbisse','harvest:pumpkin',[15,60,200],8],
    ['f6','box','Ernte insgesamt #-mal','harvest',[200,1000,4000]],
    ['f7','sapling','Pflanze # Setzlinge','plant',[10,50,200]],
    ['f8','hoe','Habe # Felder gleichzeitig bepflanzt',()=>Object.keys(S.crops).length,[25,60,120]],
    ['f9','can','Ernte # verschiedene Pflanzenarten',()=>Object.keys(CROPS).filter(k=>S.stats['harvest:'+k]).length,[2,4,5]] ]},
  {id:'tier',n:'Tierfreund',ic:'heart',l:[
    ['t1','egg','Halte # Hühner gleichzeitig',()=>herdN('hen'),[4,8,16],3],
    ['t2','milk','Halte # Kühe gleichzeitig',()=>herdN('cow'),[2,5,10],6],
    ['t3','egg','Sammle # Eier','get:egg',[30,150,600],3],
    ['t4','milk','Sammle # Milch','get:milk',[15,80,300],6],
    ['t5','heart','Ziehe # Jungtiere auf','born',[3,15,50],3],
    ['t6','hen','Füttere #-mal','feed',[50,250,1000],3],
    ['t7','rope','Fange # wilde Tiere',()=>sumS(['catch:hen','catch:cow']),[3,10,25],3],
    ['t8','star','Halte # verschiedene Fell- und Federfarben',()=>new Set(S.herd.map(r=>r.k+r.c)).size,[2,4,6],3],
    ['t9','fence','Baue ein Gehege mit # Feldern',()=>Math.max(0,...animals.map(a=>a.pen?.cells.size||0)),[40,100,220],3] ]},
  {id:'back',n:'Bäcker und Käser',ic:'bread',l:[
    ['k1','flour','Mahle # Mehl','make:flour',[30,150,500],3],
    ['k2','hen','Mische # Tierfutter',()=>sumS(['make:hen','make:cow']),[30,150,500],3],
    ['k3','bread','Backe # Brote','make:bread',[10,50,200],4],
    ['k4','cake','Backe # Karottenkuchen','make:cake',[5,25,100],5],
    ['k5','jam','Backe # Erdbeertorten','make:jam',[3,15,60],7],
    ['k6','pie','Backe # Kürbiskuchen','make:pie',[3,15,60],8],
    ['k7','butter','Mach # Butter','make:butter',[5,30,120],7],
    ['k8','cheese','Mach # Käse','make:cheese',[5,30,120],7] ]},
  {id:'berg',n:'Bergmann',ic:'pick',l:[
    ['m1','cobble','Baue # Stein ab','mine:cobble',[60,300,1200],2],
    ['m2','coal','Sammle # Kohle','get:coal',[20,100,400],2],
    ['m3','iron','Sammle # Eisen','get:iron',[10,50,200],4],
    ['m4','crystal','Sammle # Kristalle','get:crystal',[3,12,40],4],
    ['m5','dirt','Grabe dich # Blöcke tief',()=>Math.max(0,ground(Math.floor(pos.x),Math.floor(pos.z)).h+1-Math.round(pos.y)),[3,5,7]],
    ['m6','roseK','Finde # Schwarze Rosen','get:roseK',[1,3,6]],
    ['m7','glass','Schmilz # Glas','craft:glass',[20,100,400],3] ]},
  {id:'welt',n:'Entdecker',ic:'map',l:[
    ['e1','map','Entdecke # Gegenden',()=>spots(),[2,5,8]],
    ['e2','chest','Finde # seltene Schatztruhen','truhe',[1,4,8]],
    ['e3','eye','Decke # Stücke der Karte auf',()=>S.seen.length,[25,70,140]],
    ['e4','hand','Laufe # Meter','dist',[1000,5000,20000]],
    ['e5','roseR','Sammle Rosen in # Farben',()=>['R','P','W','Y','K'].filter(c=>S.stats['get:rose'+c]).length,[2,4,5]],
    ['e6','flower','Pflücke # Blumen','pick',[20,100,400]],
    ['e7','fibre','Pflücke # Vogelhanf','hanf',[10,40,120]],
    ['e8','shroom','Sammle # Pilze','get:shroom',[10,50,200]] ]},
  {id:'geld',n:'Händler',ic:'coin',l:[
    ['h1','list','Liefere # Aufträge','order',[10,50,200]],
    ['h2','coin','Verdiene # Münzen mit Aufträgen und Verkauf','earn',[500,5000,25000]],
    ['h3','box','Habe # Münzen auf einmal',()=>S.coins,[500,2500,10000]],
    ['h4','grass','Besitze # Landstücke',()=>S.land.length,[2,5,12]],
    ['h5','star','Erreiche Level #',()=>S.lvl,[5,10,16]],
    ['h6','gear','Lerne # Fähigkeiten',()=>Object.values(S.skills).reduce((a,b)=>a+b,0),[3,10,22]],
    ['h7','book','Schaffe # Tagesaufgaben','tag',[3,20,75]] ]} ];
const GOALS=BOOK.flatMap(c=>c.l), STARMAX=GOALS.length*3, PAY=[[40,10],[120,25],[400,60]];   // Münzen, Erfahrung je Stern
const goalV=g=>typeof g[3]==='string'?S.stats[g[3]]||0:S.peak[g[0]]||0;
const got=g=>S.book[g[0]]||0, ready=g=>got(g)<3&&goalV(g)>=g[4][got(g)], starN=()=>Object.values(S.book).reduce((a,b)=>a+b,0);

/* ---------- Belohnungen für gesammelte Sterne ---------- */
const HATS={straw:'Strohhut',wreath:'Blumenkranz',chef:'Kochmütze',miner:'Grubenhelm',crown:'Krone',wizard:'Zauberhut',gold:'Goldener Strohhut'};
const REWARDS=[ {s:5,hat:'wreath'}, {s:12,o:'gnome',n:2}, {s:20,hat:'chef'}, {s:30,can:1,ic:'can2',t:'Goldene Gießkanne',d:'Gießt 3 × 3 Felder auf einmal und spart 50 % der Zeit'},
  {s:45,o:'sun',n:6}, {s:60,hat:'miner'}, {s:80,o:'goldhen',n:1}, {s:105,hat:'crown'}, {s:135,hat:'wizard'}, {s:STARMAX,hat:'gold',c:5000} ];
const rewN=r=>r.hat?HATS[r.hat]:r.o?`${r.n>1?r.n+' × ':''}${ITEMS[r.o].n}`:r.t, rewI=r=>r.hat?'hat_'+r.hat:r.o||r.ic;
const rewReady=()=>REWARDS.filter(r=>!S.rew[r.s]&&starN()>=r.s);

/* ---------- Große Projekte ---------- */
const PROJ=[
  {k:'well',l:4,d:'Pflanzen wachsen 10 % schneller',st:[['Fundament',{cobble:80,dirt:40}],['Mauer',{cobble:100,brick:30}],['Dach und Eimer',{plank:80,roof:24,iron:5}]]},
  {k:'glasshouse',l:6,d:'Jede Ernte bringt mit 25 % Chance ein Stück extra',st:[['Boden',{cobble:100,path:40}],['Glaswände',{glass:120,iron:20}],['Pflanzen und Licht',{sapling:20,pumpkin:20,lamp:12}]]},
  {k:'tower',l:8,d:'Antippen und hinaufsteigen. Von oben deckst du die Karte auf',st:[['Sockel',{cobble:200,brick:60}],['Turm',{log:150,plank:200,iron:30}],['Aussicht',{glass:30,roof:60,crystal:5}]]} ];
const hasBig=b=>Object.keys(S.big).some(i=>W[i]===b);
function climb(i){
  const[x,y,z]=cellOf(i),b=W[i],l=floorOf(x,z,b,S.big[i]),cx=l.reduce((s,c)=>s+c[0],0)/l.length+.5,cz=l.reduce((s,c)=>s+c[1],0)/l.length+.5;
  if(fp){if(Math.hypot(cx-F.x,cz-F.z)>4.5)return tip('Geh näher an den Turm heran.')}else setView(true);if(!fp)return;
  F.x=cx;F.z=cz;F.y=y+SIZE[b][2];F.eye=F.y+1.5;F.vy=0;F.pitch=-.12;Object.assign(pos,{x:cx,z:cz,y:F.y,gy:F.y,tx:cx,tz:cz});
  const a=Math.floor(cx/P),c=Math.floor(cz/P);let n=0;for(let u=-3;u<4;u++)for(let v=-3;v<4;v++)if(inW((a+u)*P,(c+v)*P)){const p=parcel((a+u)*P,(c+v)*P);if(!S.seen.includes(p)){S.seen.push(p);n++}}
  tip(n?`Was für eine Aussicht! ${n} neue Stücke auf der Karte.`:'Was für eine Aussicht!')}
// Steht die Figur oben auf einem großen Gebäude, kommt sie beim Wechsel der Ansicht vor die Tür
function offRoof(){const i=PARTS.get(idx(Math.floor(pos.x),Math.max(0,Math.round(pos.y)-1),Math.floor(pos.z)));if(i==null||!inW(pos.x,pos.z))return;const[x,y,z]=cellOf(i),[c,s]=TURN[S.big[i]];pos.x=pos.tx=x+.5-1.2*s;pos.z=pos.tz=z+.5+1.2*c;pos.y=pos.gy=y}

// Goldene Gießkanne: gießt das angetippte Feld und alle rundherum
function goldCan(h){let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=S.crops[idx(h.x+a,h.y,h.z+b)];if(c&&!c.w&&stage(c)<2){c.w=1;c.e-=dur(c.c)*.5;n++;floaty('can2','',[h.x+a+.5,h.y+1.4,h.z+b+.5])}}if(n){snd('pop');goto(h.x,h.z)}return n}
// Durchsichtige Scheiben der Gewächshäuser (eigenes Netz, weil sie als Letztes gezeichnet werden müssen)
const panes=new Map,matG=new THREE.MeshLambertMaterial({color:'#c9eef8',transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide});
function syncGlass(){
  for(const[i,g]of panes)if(!(i in S.big)||S.big[i]!==g.k){scene.remove(g);panes.delete(i)}
  for(const i in S.big)if(W[i]===B.glasshouse&&!panes.has(i)){
    const g=new THREE.Group,[x,y,z]=cellOf(+i),p=(u,h,v,a,b,c,r=0)=>{const m=new THREE.Mesh(GEO.box,matG);m.position.set(u,h,v);m.scale.set(a,b,c);m.rotation.z=r;g.add(m)},w=Math.hypot(2.3,1.28),r=Math.atan2(1.28,2.3);
    for(const e of[-1,1]){p(e*2.3,1.6,-1.5,.03,1.75,3.6);p(e*1.15,3.13,-1.5,w,.03,3.7,-e*r)}p(0,1.6,-3.3,4.6,1.75,.03);p(0,1.6,.3,4.6,1.75,.03);
    g.k=S.big[i];g.position.set(x+.5,y,z+.5);g.rotation.y=-g.k*Math.PI/2;scene.add(g);panes.set(i,g)}}

/* ---------- Tagesaufgaben ---------- */
const DAILY=[ ['chop','log','Fälle # Bäume',l=>8+l], ['harvest','wheat','Ernte #-mal',l=>20+4*l], ['order','list','Liefere # Aufträge',l=>2+(l/3|0)], ['built','plank','Verbaue # Blöcke',l=>40+5*l],
  ['pick','flower','Pflücke # Blumen',l=>8+l], ['dist','hand','Laufe # Meter',l=>300+30*l], ['earn','coin','Verdiene # Münzen',l=>40+30*l], ['plant','sapling','Pflanze # Setzlinge',l=>4+(l/3|0)],
  ['hanf','fibre','Pflücke # Vogelhanf',l=>4+(l/4|0)], ['mine:cobble','cobble','Baue # Stein ab',l=>15+3*l,()=>S.tools.pick], ['get:coal','coal','Sammle # Kohle',l=>6+l,()=>S.tools.pick&&S.lvl>2],
  ['get:egg','egg','Sammle # Eier',l=>5+l,()=>herdN('hen')], ['get:milk','milk','Sammle # Milch',l=>2+(l/2|0),()=>herdN('cow')], ['feed','hen','Füttere #-mal',l=>8+l,()=>S.herd.length],
  ['make:flour','flour','Mahle # Mehl',l=>6+l,()=>S.stats['place:mill']], ['make:bread','bread','Backe # Brote',l=>2+(l/2|0),()=>S.stats['place:oven']], ['make:cheese','cheese','Mach # Käse',l=>1+(l/4|0),()=>S.stats['place:dairy']] ];
const today=()=>{const d=new Date;return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()}, dayPay=()=>[40+15*S.lvl,12+4*S.lvl];
const dayDef=q=>DAILY.find(d=>d[0]===q.k), dayV=q=>Math.max(0,Math.min(q.n,(S.stats[q.k]||0)-q.b));
function newDay(){
  if(S.day?.d===today())return;let c=0,x=0;   // Geschafftes von gestern geht nicht verloren
  for(const q of S.day?.l||[])if(!q.c&&dayV(q)>=q.n){const[a,b]=dayPay();c+=a;x+=b;stat('tag')}
  const l=DAILY.filter(d=>!d[4]||d[4]()).sort(()=>Math.random()-.5).slice(0,3);
  S.day={d:today(),l:l.map(d=>({k:d[0],n:Math.round(d[3](S.lvl)/(d[3](S.lvl)>=100?10:1))*(d[3](S.lvl)>=100?10:1),b:S.stats[d[0]]||0}))};
  if(c){S.coins+=c;addXP(x);tip(`Von gestern: ${c} Münzen für geschaffte Tagesaufgaben.`)}}
const dayReady=()=>S.day.l.filter(q=>!q.c&&dayV(q)>=q.n);

/* ---------- Ablauf ---------- */
let bookT=0,known=null,lastP=null,distF=0;
function bookStart(){
  if(!S.book){   // erster Start mit dem Buch: Früheres zählt mit
    S.book={};S.stats['seen:buch']=0;const h=S.stats.harvest||0;for(const k in CROPS)if(S.stats['get:'+k]&&!S.stats['harvest:'+k])S.stats['harvest:'+k]=Math.min(h,Math.floor(S.stats['get:'+k]/2))}
  newDay();setHat()}
function bookTick(dt){
  if((bookT+=dt)<1)return;bookT=0;
  if(lastP){const d=Math.hypot(pos.x-lastP[0],pos.z-lastP[1]);if(d<9){distF+=d;if(distF>=5){const n=Math.floor(distF);distF-=n;S.stats.dist=(S.stats.dist||0)+n}}}lastP=[pos.x,pos.z];
  newDay();for(const g of GOALS)if(typeof g[3]!=='string'&&got(g)<3){const v=g[3]();if(v>(S.peak[g[0]]||0))S.peak[g[0]]=v}
  const l=[...GOALS.filter(ready).map(g=>[g[0]+got(g),`Stern verdient: ${goalT(g,got(g))}`]),...dayReady().map(q=>['d'+S.day.d+q.k,'Tagesaufgabe geschafft! Hol dir die Belohnung.']),...rewReady().map(r=>['r'+r.s,`Neue Belohnung: ${rewN(r)}`])];
  const first=!known;known=known||new Set(l.map(a=>a[0]));
  $('#side [data-a=tasks]')?.classList.toggle('dot',l.length>0);if(!qn())hud();
  if($('#tip').classList.contains('on')||!$('#shade').hidden)return;
  if(first&&!S.stats['seen:buch']&&S.quest>1){S.stats['seen:buch']=1;return tip('Neu: Oben unter „Aufgaben“ findest du jetzt dein Aufgabenbuch.')}
  const nw=l.find(a=>!known.has(a[0]));if(nw){known.add(nw[0]);snd('coin');tip(nw[1])}}
const goalT=(g,s)=>g[2].replace('#',nf(g[4][Math.min(2,s)]));
// Was die Karte oben links zeigt, wenn die Einstiegsaufgaben geschafft sind
function focusGoal(){
  const d=S.day?.l.find(q=>!q.c&&dayV(q)<q.n);if(d)return{t:'Heute: '+dayDef(d)[2].replace('#',nf(d.n)),p:dayV(d),n:d.n};
  const g=GOALS.filter(g=>got(g)<3&&!ready(g)&&!(g[5]>S.lvl)).sort((a,b)=>goalV(b)/b[4][got(b)]-goalV(a)/a[4][got(a)])[0];
  return g?{t:goalT(g,got(g)),p:Math.min(goalV(g),g[4][got(g)]),n:g[4][got(g)]}:null}

/* ---------- Fenster ---------- */
let bTab='tag',bCh=null;
const bar=(p,n)=>`<div class="gm"><i style="width:${Math.min(100,p/n*100)}%"></i></div>`, pay=(c,x)=>`<div class="need"><span>${img('coin')}${nf(c)}</span><span>${img('star')}${nf(x)}</span></div>`;
function goalRow(g){const s=got(g),n=g[4][Math.min(2,s)],v=Math.min(goalV(g),n),lock=g[5]>S.lvl&&!goalV(g);
  return`<div class="row goal ${lock?'lock':''}">${img(g[1])}<div><b>${goalT(g,s)}</b>${lock?`<small>Ab Level ${g[5]}</small>`:s>2?'<small>Alle Sterne geholt!</small>':`${bar(v,n)}<small>${nf(v)} von ${nf(n)}</small>`}${stars(s)}</div>${ready(g)?btn('star',g[0],'Holen'):''}</div>`}
function bookSheet(){
  let h='';const S_=starN();
  if(bTab==='tag'){
    const q=qn();if(q){const p=qp(),d=p>=q.n;h+=`<h3>Nächster Schritt <small>${S.quest+1} von ${QUESTS.length}</small></h3><div class="row goal wide">${img('star')}<div><b>${q.t}</b><small>${q.h}</small>${bar(p,q.n)}<small>${nf(p)} von ${nf(q.n)}</small></div>${d?btn('quest','','Holen'):pay(q.c,q.xp)}</div>`}
    const pr=dayPay(),all=S.day.l.every(q=>q.c);
    h+=`<h3>Heute <small>Morgen gibt es drei neue</small></h3>`+S.day.l.map((q,i)=>{const d=dayDef(q),v=dayV(q);return`<div class="row goal">${img(d[1])}<div><b>${d[2].replace('#',nf(q.n))}</b>${bar(q.c?q.n:v,q.n)}<small>${q.c?'Geschafft!':`${nf(v)} von ${nf(q.n)}`}</small></div>${q.c?'':v>=q.n?btn('day',i,'Holen'):pay(...pr)}</div>`}).join('')
      +`<div class="row goal ${S.day.x?'lock':''}">${img('chest')}<div><b>Tagesbonus</b><small>${S.day.x?'Schon geholt. Bis morgen!':'Schaffe alle drei Aufgaben'}</small></div>${all&&!S.day.x?btn('bonus','','Öffnen'):''}</div>`}
  if(bTab==='kap'){
    const c=BOOK.find(c=>c.id===bCh);
    if(c)h=`<p class="benchp"><span><b>${c.n}</b>: ${c.l.reduce((s,g)=>s+got(g),0)} von ${c.l.length*3} Sternen</span>${btn('back','','Alle Kapitel',0,'alt')}</p>`+[...c.l].sort((a,b)=>ready(b)-ready(a)||(a[5]>S.lvl)-(b[5]>S.lvl)||(got(a)>2)-(got(b)>2)).map(goalRow).join('');
    else{const r=GOALS.filter(ready).length;h=(r>1?`<p class="benchp"><span>${r} Sterne warten auf dich!</span>${btn('all','','Alle holen')}</p>`:'')+BOOK.map(c=>{const s=c.l.reduce((s,g)=>s+got(g),0),r=c.l.filter(ready).length;return`<button class="row goal chap" data-do="ch" data-v="${c.id}">${img(c.ic)}<div><b>${c.n}</b>${bar(s,c.l.length*3)}<small>${s} von ${c.l.length*3} Sternen</small></div>${r?`<em>${r}</em>`:''}</button>`}).join('')}}
  if(bTab==='proj')h=`<p>Sammle Material und gib es nach und nach ab. Am Ende bekommst du das Bauwerk für deinen Hof.</p>`+PROJ.map(p=>{
    const o=S.proj[p.k]||{s:0,g:{}},st=p.st[o.s],lock=p.l>S.lvl;
    return`<div class="order proj ${lock?'lock':''}"><div class="rh">${img(p.k)}<div><b>${ITEMS[p.k].n}</b><small>${p.d}</small></div></div>${lock?`<small>Ab Level ${p.l}</small>`:st?`<small><b>Etappe ${o.s+1} von 3: ${st[0]}</b></small><div class="need">${Object.entries(st[1]).map(([k,n])=>`<span class="${(o.g[k]||0)>=n?'':'no'}">${img(k)}${o.g[k]||0}/${n}</span>`).join('')}</div>${btn('give',p.k,'Material abgeben',!Object.entries(st[1]).some(([k,n])=>have(k)&&(o.g[k]||0)<n),'big')}`:`<small><b>${have(p.k)?'Fertig! Stell es mit „Bauen“ auf.':'Fertig und aufgestellt.'}</b></small>`}</div>`}).join('');
  if(bTab==='rew')h=`<p>Du hast ${S_} von ${STARMAX} Sternen. Für viele Sterne gibt es Dinge, die man sonst nirgends bekommt.</p>`
    +(REWARDS.some(r=>r.hat&&S.rew[r.s])?`<div class="row">${img('hat_straw')}<div><b>Strohhut</b><small>Dein erster Hut</small></div>${btn('hat','straw',(S.hat||'straw')==='straw'?'Trägst du':'Aufsetzen',(S.hat||'straw')==='straw','alt')}</div>`:'')
    +REWARDS.map(r=>{const has=S.rew[r.s],ok=S_>=r.s,on=S.hat===r.hat;return`<div class="row ${ok?'':'lock'}">${img(rewI(r))}<div><b>${rewN(r)}</b><small>${has?r.o?'Gibt es jetzt auch im Laden':r.hat?'Hut für deine Figur':r.d:`${r.d||(r.hat?'Hut für deine Figur':'Besondere Deko')}${r.c?`, dazu ${nf(r.c)} Münzen`:''}. Bei ${r.s} Sternen`}</small></div>${!ok?'':!has?btn('rew',r.s,'Holen'):r.hat?btn('hat',r.hat,on?'Trägst du':'Aufsetzen',on,'alt'):''}</div>`}).join('');
  const dot={tag:dayReady().length||(S.day.l.every(q=>q.c)&&!S.day.x)||(qn()&&qp()>=qn().n),kap:GOALS.some(ready),rew:rewReady().length};
  sheet(`Aufgaben <span class="sum">${img('star')}${S_}</span>`,h,bookAct,view_('buch'+bTab+(bCh||''),bookSheet),`<div class="tabs">${[['tag','Heute'],['kap','Kapitel'],['proj','Projekte'],['rew','Belohnungen']].map(([k,n])=>`<button data-do="tab" data-v="${k}" class="${bTab===k?'on':''} ${dot[k]?'dot':''}">${n}</button>`).join('')}</div>`)}
// Erst das Fenster neu zeichnen, dann Erfahrung geben: ein Levelaufstieg öffnet sein eigenes Fenster
function gain(c,x){S.coins+=c;snd('coin');hud();bookSheet();if(x)addXP(x);save();bookT=9}
function bookAct(d,v){
  if(d==='tab'){bTab=v;bCh=null;return bookSheet()} if(d==='ch'){bCh=v;return bookSheet()} if(d==='back'){bCh=null;return bookSheet()}
  if(d==='quest'){const q=qn();if(!q||qp()<q.n)return;S.quest++;return gain(q.c,q.xp)}
  if(d==='star'){const g=GOALS.find(g=>g[0]===v);if(!g||!ready(g))return;const p=PAY[got(g)];S.book[v]=got(g)+1;return gain(...p)}
  if(d==='all'){let c=0,x=0;for(const g of GOALS)while(ready(g)){const p=PAY[got(g)];S.book[g[0]]=got(g)+1;c+=p[0];x+=p[1]}return gain(c,x)}
  if(d==='day'){const q=S.day.l[v];if(!q||q.c||dayV(q)<q.n)return;q.c=1;stat('tag');return gain(...dayPay())}
  if(d==='bonus'){if(S.day.x||!S.day.l.every(q=>q.c))return;S.day.x=1;const[k,n]=[['crystal',2],['lampK',3],['roseY',4],['iron',5],['glass',16],['roseP',4]][Math.random()*6|0],c=100+20*S.lvl;give(k,n);gain(c,0);return tip(`Tagesbonus: ${c} Münzen und ${n} × ${ITEMS[k].n}`)}
  if(d==='rew'){const r=REWARDS.find(r=>r.s==v);if(!r||S.rew[v]||starN()<r.s)return;S.rew[v]=1;if(r.o)give(r.o,r.n);if(r.can){S.tools.can=2;if(!S.stats['tool:can'])stat('tool:can')}if(r.hat){S.hat=r.hat;setHat()}gain(r.c||0,0);snd('level');return tip(`${rewN(r)}: gehört jetzt dir!`)}
  if(d==='hat'){S.hat=v;setHat();save();return bookSheet()}
  if(d==='give'){const p=PROJ.find(p=>p.k===v),o=S.proj[v]=S.proj[v]||{s:0,g:{}},st=p.st[o.s];if(!st||p.l>S.lvl)return;
    for(const[k,n]of Object.entries(st[1])){const m=Math.min(have(k),n-(o.g[k]||0));if(m>0){S.inv[k]-=m;o.g[k]=(o.g[k]||0)+m}}hotbar();
    if(Object.entries(st[1]).every(([k,n])=>o.g[k]>=n)){o.s++;o.g={};const end=o.s===3;if(end)give(p.k,1);gain(end?600:150,end?120:40);snd('level');return tip(end?`${ITEMS[p.k].n} ist fertig! Stell das Bauwerk mit „Bauen“ auf.`:`Etappe geschafft: ${st[0]}!`)}
    snd('place');save();return bookSheet()}}

/* ---------- Hüte ---------- */
const HAT={
  wreath:()=>Array.from({length:9},(_,i)=>{const a=i*.698;return ball(['#ee5a4a','#ffcb3d','#f79cbc','#ffffff','#7aa7f0'][i%5],Math.sin(a)*.33,1.5,Math.cos(a)*.33-.02,.095,.085,.095)}).concat(Array.from({length:9},(_,i)=>{const a=i*.698+.35;return ball('#6db84a',Math.sin(a)*.33,1.47,Math.cos(a)*.33-.02,.08,.045,.08)})),
  chef:()=>[cyl('#ffffff',0,1.58,-.02,.29,.24,.29),ball('#ffffff',0,1.78,-.02,.36,.2,.36),ball('#fff6e8',.18,1.82,.06,.2,.17,.2),ball('#fff6e8',-.18,1.82,-.04,.2,.17,.2),cyl('#e9dfcf',0,1.49,-.02,.3,.05,.3)],
  miner:()=>[ball('#ffc638',0,1.46,-.02,.38,.3,.39),cyl('#f0b020',0,1.47,.02,.42,.045,.44),ball('#f0b020',0,1.6,-.02,.09,.19,.4),cyl('#6d7a94',0,1.58,.33,.1,.08,.1,Math.PI/2),ball('#fffbe0',0,1.58,.37,.085,.085,.04)],
  crown:()=>[cyl('#ffcf4a',0,1.55,-.02,.31,.15,.31),...Array.from({length:7},(_,i)=>{const a=i*.898;return cone('#ffcf4a',Math.sin(a)*.27,1.7,Math.cos(a)*.27-.02,.085,.2,.085)}),...Array.from({length:7},(_,i)=>{const a=i*.898;return ball(['#e8485a','#5b8fd0','#58b84f'][i%3],Math.sin(a)*.31,1.56,Math.cos(a)*.31-.02,.045)}),ball('#c04a7a',0,1.6,-.02,.24,.12,.24)],
  wizard:()=>[cyl('#5a4a9e',0,1.48,0,.52,.045,.52),cone('#6f5cc0',0,1.86,-.03,.34,.8,.34,-.08),cyl('#ffcf4a',0,1.54,0,.335,.07,.335),ball('#ffe07a',0,2.27,-.06,.06),...[[.15,1.75,.2],[-.13,1.92,.13],[.02,1.66,.3]].map(([x,y,z])=>ball('#ffe07a',x,y,z,.045))],
  gold:()=>[cyl('#ffcf3a',0,1.47,0,.56,.055,.56),ball('#ffe27a',0,1.5,0,.33,.27,.33),cyl('#ffffff',0,1.54,0,.337,.07,.337),ball('#fff4b8',.2,1.62,.2,.05),ball('#e8485a',0,1.55,.33,.06)] };
const strawHat=me.head.children.slice(-3);let hatG=null;
function setHat(){if(hatG)me.head.remove(hatG);hatG=null;const h=HAT[S.hat];strawHat.forEach(o=>o.visible=!h);if(h)me.head.add(hatG=grp(...h()))}
