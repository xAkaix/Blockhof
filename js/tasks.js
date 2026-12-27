// Aufgabenbuch: Kapitel mit Sternen, Tagesaufgaben, große Projekte und besondere Belohnungen
// S.book = geholte Sterne je Aufgabe, S.peak = Bestwerte für Aufgaben ohne Zähler, S.day = Aufgaben von heute,
// S.proj = Projekte {s Etappe, g abgegeben}, S.rew = geholte Belohnungen, S.hat = Hut
const nf=n=>n.toLocaleString('de-DE'), herdN=k=>S.herd.filter(r=>r.k===k).length, sumS=l=>l.reduce((s,k)=>s+(S.stats[k]||0),0);
// Stockwerke: Zimmer, die übereinander liegen
function storeys(){const l=ROOMS.map(r=>{const c=new Set;for(const i of r.cells)c.add(spalte(i));return{lo:r.lo,hi:r.hi,c}}).sort((a,b)=>a.lo-b.lo);let m=0;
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
    ['t10','sheep','Halte # Schafe gleichzeitig',()=>herdN('sheep'),[3,6,12],4],
    ['t11','fleece','Sammle # Schafwolle','get:fleece',[20,100,400],4],
    ['t12','pig','Halte # Schweine gleichzeitig',()=>herdN('pig'),[3,6,12],5],
    ['t13','honey','Sammle # Honig','get:honey',[5,30,120],5],
    ['t14','bee','Halte # Bienen gleichzeitig',()=>beeN(),[2,5,12],5],
    ['t5','heart','Ziehe # Jungtiere auf','born',[3,15,50],3],
    ['t6','hen','Füttere #-mal','feed',[50,250,1000],3],
    ['t7','rope','Fange # wilde Tiere',()=>sumS(['catch:hen','catch:cow','catch:sheep','catch:pig']),[3,10,25],3],
    ['t8','star','Halte # verschiedene Fell- und Federfarben',()=>new Set(S.herd.map(r=>r.k+r.c)).size,[2,4,6],3],
    ['t9','fence','Baue ein Gehege mit # Feldern',()=>Math.max(0,...animals.map(a=>a.pen?.cells.size||0)),[40,100,220],3] ]},
  {id:'back',n:'Koch und Bäcker',ic:'bread',l:[
    ['k1','flour','Mahle # Mehl','make:flour',[30,150,500],3],
    ['k2','hen','Mische # Tierfutter',()=>sumS(['make:hen','make:cow','make:sheep']),[30,150,500],3],
    ['k9','meat','Sammle # Fleisch','get:meat',[15,80,300],5],
    ['k10','roast','Koche # Gerichte auf dem Herd',()=>sumS(MAKE.stove.map(r=>'make:'+r.o)),[5,40,200],3],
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
    ['m5','dirt','Grabe dich # Blöcke tief',()=>Math.max(0,ground(Math.floor(pos.x),Math.floor(pos.z)).h+1-Math.round(pos.y)),[5,12,20]],
    ['m6','roseK','Finde # Schwarze Rosen','get:roseK',[1,3,6]],
    ['m8','diamond','Finde # Diamanten','get:diamond',[1,6,20],4],
    ['m9','mBell','Magische Höhlen entdecken: #','hoehle',[1,4,9],4],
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
    ['h5','star','Erreiche Level #',()=>S.lvl,[5,15,30]],
    ['h6','gear','Lerne # Fähigkeiten',()=>Object.values(S.skills).reduce((a,b)=>a+b,0),[3,10,22]],
    ['h7','book','Schaffe # Tagesaufgaben','tag',[3,20,75]] ]} ];
const GOALS=BOOK.flatMap(c=>c.l), STARMAX=GOALS.length*3;
// Ab welchem Level gibt es den Stern? Der erste früh, der zweite ab etwa Level 6 bis 17, der dritte ab Level 18 bis 37. Bei der Aufgabe „Erreiche Level“ zählt das Ziel selbst.
const starL=(g,i)=>{if(g[0]==='h5')return g[4][i];const n=GOALS.indexOf(g),b=g[5]||1;return[b,b+5+n%4,b+17+n%5*3][i]};
// Lohn: je höher das Level und je mehr Sterne, desto mehr Münzen und Erfahrung
const PAY=(g,i)=>{const l=starL(g,i);return[Math.round([1,2,4][i]*(30+l*6)/5)*5,Math.round([1,2.5,6][i]*(8+l*2))]};
const goalV=g=>typeof g[3]==='string'?S.stats[g[3]]||0:S.peak[g[0]]||0;
const got=g=>S.book[g[0]]||0, done_=g=>got(g)<3&&goalV(g)>=g[4][got(g)], ready=g=>done_(g)&&S.lvl>=starL(g,got(g)), starN=()=>Object.values(S.book).reduce((a,b)=>a+b,0);

/* ---------- Belohnungen für gesammelte Sterne ---------- */
const HATS={straw:'Strohhut',wreath:'Blumenkranz',chef:'Kochmütze',miner:'Grubenhelm',crown:'Krone',wizard:'Zauberhut',gold:'Goldener Strohhut'};
const REWARDS=[ {s:5,hat:'wreath'}, {s:12,o:'gnome',n:2}, {s:20,hat:'chef'}, {s:30,can:1,ic:'can2',t:'Goldene Gießkanne',d:'Gießt 3 × 3 Felder auf einmal und spart 50 % der Zeit'},
  {s:45,o:'scare',n:1,d:'Was du bis zu 4 Felder um sie herum säst, wächst 20 % schneller'}, {s:60,o:'lampK',n:12}, {s:80,o:'goldhen',n:1}, {s:105,hat:'crown'}, {s:135,hat:'wizard'}, {s:STARMAX,hat:'gold',c:5000} ];
const rewN=r=>r.hat?HATS[r.hat]:r.o?`${r.n>1?r.n+' × ':''}${ITEMS[r.o].n}`:r.t, rewI=r=>r.hat?'hat_'+r.hat:r.o||r.ic;
const rewReady=()=>REWARDS.filter(r=>!S.rew[r.s]&&starN()>=r.s);

/* ---------- Meisteraufgaben: ab Level 25, jede mit einer einmaligen Belohnung ---------- */
const MASTER=[
  {k:'axe',l:25,i:'log',t:'Fälle # Bäume',s:'chop',n:1500,ic:'axe2',rn:'Goldene Axt',d:'Doppeltes Holz von jedem Baum'},
  {k:'oven',l:26,i:'bread',t:'Backe # Brote, Kuchen und Torten',s:()=>sumS(['make:bread','make:cake','make:jam','make:pie','make:honeycake']),n:400,ic:'oven',rn:'Meisterofen',d:'Alle Maschinen arbeiten 15 % schneller'},
  {k:'pet',l:28,i:'heart',t:'Ziehe # Jungtiere auf',s:'born',n:100,ic:'dog',rn:'Hofhund',d:'Er begleitet dich, findet Münzen und bringt 5 % mehr Erfahrung'},
  {k:'pick',l:29,i:'cobble',t:'Baue # Stein ab',s:'mine:cobble',n:2500,ic:'pick2',rn:'Goldene Spitzhacke',d:'Doppelt Kohle, Eisen und Kristalle'},
  {k:'hoe',l:30,i:'wheat',t:'Ernte insgesamt #-mal',s:'harvest',n:7000,ic:'hoe2',rn:'Goldene Hacke',d:'Erntet 3 × 3 Felder auf einmal'},
  {k:'gold',l:32,i:'plank',t:'Verbaue # Blöcke',s:'built',n:5000,ic:'gold',rn:'64 Goldblöcke',d:'Bau dein Haus aus Gold. Mehr davon gibt es dann im Laden',give:['gold',64]},
  {k:'boots',l:33,i:'map',t:'Laufe # Meter',s:'dist',n:50000,ic:'boots',rn:'Siebenmeilenstiefel',d:'Du läufst 40 % schneller'},
  {k:'order',l:35,i:'list',t:'Liefere # Aufträge',s:'order',n:450,ic:'list2',rn:'Goldenes Auftragsbuch',d:'Zwei Aufträge mehr gleichzeitig'},
  {k:'cow',l:37,i:'milk',t:'Mach # Käse und Butter',s:()=>sumS(['make:cheese','make:butter']),n:350,ic:'goldcow',rn:'Goldene Kuh',d:'Prunkstück für deinen Hof',give:['goldcow',1]},
  {k:'cape',l:40,i:'coin',t:'Verdiene # Münzen mit Aufträgen und Verkauf',s:'earn',n:80000,ic:'cape',rn:'Königsmantel',d:'Den tragen nur die größten Bauern der Welt'} ];
const mV=m=>typeof m.s==='string'?S.stats[m.s]||0:m.s(), mReady=m=>!S.master[m.k]&&S.lvl>=m.l&&mV(m)>=m.n, mPay=m=>[m.l*80,m.l*25];

/* ---------- Große Projekte ---------- */
const PROJ=[
  {k:'well',l:4,d:'Pflanzen wachsen 10 % schneller',st:[['Fundament',{cobble:80,dirt:40}],['Mauer',{cobble:100,brick:30}],['Dach und Eimer',{plank:80,roof:24,iron:5}]]},
  {k:'glasshouse',l:6,d:'Jede Ernte bringt mit 25 % Chance ein Stück extra',st:[['Boden',{cobble:100,path:40}],['Glaswände',{glass:120,iron:20}],['Pflanzen und Licht',{sapling:20,pumpkin:20,lamp:12}]]},
  {k:'tower',l:8,d:'Antippen und hinaufsteigen. Von oben deckst du die Karte auf',st:[['Sockel',{cobble:200,brick:60}],['Turm',{log:150,plank:200,iron:30}],['Aussicht',{glass:30,roof:60,crystal:5}]]},
  {k:'fountain',l:16,d:'10 % mehr Münzen für jeden Auftrag',st:[['Becken',{cobble:300,brick:80}],['Schalen',{plaster:80,iron:40,glass:60}],['Wasserspiel',{crystal:12,lampB:16,roseW:10}]]},
  {k:'balloon',l:25,d:'Flieg in Sekunden zu jeder Gegend, die du entdeckt hast',st:[['Korb',{plank:250,fibre:60,straw:80}],['Hülle',{wool:250,fibre:80,flower:20,flowerB:20}],['Brenner',{iron:60,coal:120,crystal:15}]]},
  {k:'castle',l:35,d:'20 % mehr Erfahrung für alles',st:[['Mauern',{cobble:1000,brick:300}],['Türme',{log:400,plank:500,iron:80}],['Dächer und Fahnen',{roof:300,wool:100,glass:120,crystal:30}]]} ];
const projPay=(p,end)=>end?[p.l*100,p.l*20]:[p.l*30,p.l*6];
function balloonSheet(){
  if(fp&&stuck())return;const l=BIO.map((b,i)=>[b,i]).filter(([,i])=>!i||S.stats['da:'+i]);
  sheet('Heißluftballon',`<p>Wohin möchtest du fliegen? ${l.length<LANDB.length?`${LANDB.length-l.length} Gegenden musst du erst zu Fuß entdecken.`:''} Zurück kommst du über die Karte mit „Nach Hause“.</p>`+l.map(([b,i])=>`<div class="row">${img('balloon')}<div><b>${i?b.n:'Nach Hause'}</b></div>${btn('fly',i,'Fliegen')}</div>`).join(''),(d,v)=>{const b=BIO[v];if(+v===9)goHome(24,184,`Gelandet: ${b.n}`,40);else if(+v)goHome(b.x,b.z,`Gelandet: ${b.n}`,40);else goHome()},null)}
const hasBig=b=>Object.keys(S.big).some(i=>W[i]===b);
function climb(i){
  const[x,y,z]=cellOf(i),b=W[i],l=floorOf(x,z,b,S.big[i]),cx=l.reduce((s,c)=>s+c[0],0)/l.length+.5,cz=l.reduce((s,c)=>s+c[1],0)/l.length+.5;
  if(fp){if(Math.hypot(cx-F.x,cz-F.z)>4.5)return tip('Geh näher an den Turm heran.')}else setView(true);if(!fp)return;
  F.x=cx;F.z=cz;F.y=y+SIZE[b][2];F.eye=F.y+1.5;F.vy=0;F.pitch=-.12;Object.assign(pos,{x:cx,z:cz,y:F.y,gy:F.y,tx:cx,tz:cz});
  const a=Math.floor(cx/P),c=Math.floor(cz/P);let n=0;for(let u=-3;u<4;u++)for(let v=-3;v<4;v++)if(inW((a+u)*P,(c+v)*P)){const p=parcel((a+u)*P,(c+v)*P);if(!S.seen.includes(p)){S.seen.push(p);n++}}
  tip(n?`Was für eine Aussicht! ${n} neue Stücke auf der Karte.`:'Was für eine Aussicht!')}
// Steht die Figur oben auf einem großen Gebäude, kommt sie beim Wechsel der Ansicht vor die Tür
function offRoof(){const i=PARTS.get(idx(Math.floor(pos.x),Math.round(pos.y)-1,Math.floor(pos.z)));if(i==null||!inW(pos.x,pos.z))return;const[x,y,z]=cellOf(i),[c,s]=TURN[S.big[i]];pos.x=pos.tx=x+.5-1.2*s;pos.z=pos.tz=z+.5+1.2*c;pos.y=pos.gy=y}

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
  ['get:egg','egg','Sammle # Eier',l=>5+l,()=>herdN('hen')], ['get:milk','milk','Sammle # Milch',l=>2+(l/2|0),()=>herdN('cow')], ['get:fleece','fleece','Sammle # Schafwolle',l=>3+(l/2|0),()=>herdN('sheep')&&S.tools.shears], ['get:meat','meat','Sammle # Fleisch',l=>2+(l/3|0),()=>herdN('pig')], ['get:honey','honey','Sammle # Honig',l=>2+(l/4|0),()=>Object.values(S.hive).some(v=>v.f>=BEE.honey)], ['feed','hen','Füttere #-mal',l=>8+l,()=>S.herd.length],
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
  if(lastP){const d=Math.hypot(pos.x-lastP[0],pos.z-lastP[1]);if(d<9){distF+=d;if(distF>=5){const n=Math.floor(distF);distF-=n;S.stats.dist=(S.stats.dist||0)+n;if(S.master.pet&&(petF+=n)>=150){petF=0;const c=S.lvl+(Math.random()*20|0);S.coins+=c;floaty('coin','+'+c,[pet.x,pet.y+1,pet.z]);snd('coin')}}}}lastP=[pos.x,pos.z];
  newDay();for(const g of GOALS)if(typeof g[3]!=='string'&&got(g)<3){const v=g[3]();if(v>(S.peak[g[0]]||0))S.peak[g[0]]=v}
  const l=[...GOALS.filter(ready).map(g=>[g[0]+got(g),`Stern verdient: ${goalT(g,got(g))}`]),...dayReady().map(q=>['d'+S.day.d+q.k,'Tagesaufgabe geschafft! Hol dir die Belohnung.']),...rewReady().map(r=>['r'+r.s,`Neue Belohnung: ${rewN(r)}`]),...MASTER.filter(mReady).map(m=>['m'+m.k,`Meisteraufgabe geschafft: ${m.rn} wartet auf dich!`])];
  const first=!known;known=known||new Set(l.map(a=>a[0]));
  $('#side [data-a=tasks]')?.classList.toggle('dot',l.length>0);if(!qn())hud();
  if($('#tip').classList.contains('on')||!$('#shade').hidden)return;
  if(first&&!S.stats['seen:buch']&&S.quest>1){S.stats['seen:buch']=1;return tip('Neu: Oben unter „Aufgaben“ findest du jetzt dein Aufgabenbuch.')}
  const nw=l.find(a=>!known.has(a[0]));if(nw){known.add(nw[0]);snd('coin');tip(nw[1])}}
const ONE={b5:'Bringe ein Zimmer auf Stufe 3',m6:'Finde eine Schwarze Rose',e2:'Finde eine seltene Schatztruhe'};
const goalT=(g,s)=>s<1&&ONE[g[0]]||g[2].replace('#',nf(g[4][Math.min(2,s)]));
// Was die Karte oben links zeigt, wenn die Einstiegsaufgaben geschafft sind
function focusGoal(){
  const d=S.day?.l.find(q=>!q.c&&dayV(q)<q.n);if(d)return{t:'Heute: '+dayDef(d)[2].replace('#',nf(d.n)),p:dayV(d),n:d.n};
  const g=GOALS.filter(g=>got(g)<3&&!done_(g)&&starL(g,got(g))<=S.lvl).sort((a,b)=>goalV(b)/b[4][got(b)]-goalV(a)/a[4][got(a)])[0];
  return g?{t:goalT(g,got(g)),p:Math.min(goalV(g),g[4][got(g)]),n:g[4][got(g)]}:null}

/* ---------- Fenster ---------- */
let bTab='tag',bCh=null;
const bar=(p,n)=>`<div class="gm"><i style="width:${Math.min(100,p/n*100)}%"></i></div>`, pay=(c,x)=>`<div class="need"><span>${img('coin')}${nf(c)}</span><span>${img('star')}${nf(x)}</span></div>`;
function goalRow(g){const s=got(g),n=g[4][Math.min(2,s)],v=Math.min(goalV(g),n),L=s<3?starL(g,s):0,wait=L>S.lvl,lock=wait&&!s;
  return`<div class="row goal ${lock?'lock':''}">${img(g[1])}<div><b>${goalT(g,s)}</b>${s>2?'<small>Alle Sterne geholt!</small>':`${bar(v,n)}<small>${nf(v)} von ${nf(n)}</small>`}${stars(s)}</div>${s>2?'':ready(g)?btn('star',g[0],'Holen'):wait?lockTag(L):pay(...PAY(g,s))}</div>`}
const lockTag=l=>`<span class="lk">${img('lock')}Level ${l}</span>`;
function masterRow(m){const has=S.master[m.k],v=Math.min(mV(m),m.n),w=m.l>S.lvl;
  return`<div class="row goal ${w?'lock':''}">${img(m.ic)}<div><b>${m.rn}</b><small>${m.d}</small>${has?'<small><b>Geschafft!</b></small>':`${bar(v,m.n)}<small>${m.t.replace('#',nf(m.n))} (${nf(v)})</small>`}</div>${has?'':w?lockTag(m.l):mReady(m)?btn('master',m.k,'Holen'):pay(...mPay(m))}</div>`}
function bookSheet(){
  let h='';const S_=starN();
  if(bTab==='tag'){
    const q=qn();if(q){const p=qp(),d=p>=q.n;h+=`<h3>Nächster Schritt <small>${S.quest+1} von ${QUESTS.length}</small></h3><div class="row goal wide">${img('star')}<div><b>${q.t}</b><small>${q.h}</small>${bar(p,q.n)}<small>${nf(p)} von ${nf(q.n)}</small></div>${d?btn('quest','','Holen'):pay(q.c,q.xp)}</div>`}
    const pr=dayPay(),all=S.day.l.every(q=>q.c);
    h+=`<h3>Heute <small>Morgen gibt es drei neue</small></h3>`+S.day.l.map((q,i)=>{const d=dayDef(q),v=dayV(q);return`<div class="row goal">${img(d[1])}<div><b>${d[2].replace('#',nf(q.n))}</b>${bar(q.c?q.n:v,q.n)}<small>${q.c?'Geschafft!':`${nf(v)} von ${nf(q.n)}`}</small></div>${q.c?'':v>=q.n?btn('day',i,'Holen'):pay(...pr)}</div>`}).join('')
      +`<div class="row goal ${S.day.x?'lock':''}">${img('chest')}<div><b>Tagesbonus</b><small>${S.day.x?'Schon geholt. Bis morgen!':'Schaffe alle drei Aufgaben'}</small></div>${all&&!S.day.x?btn('bonus','','Öffnen'):''}</div>`}
  if(bTab==='kap'){
    const c=BOOK.find(c=>c.id===bCh);
    if(bCh==='meister')h=`<p class="benchp"><span><b>Meister</b>: die schwersten Aufgaben mit den besten Belohnungen</span>${btn('back','','Alle Kapitel',0,'alt')}</p>`+MASTER.map(masterRow).join('');
    else if(c)h=`<p class="benchp"><span><b>${c.n}</b>: ${c.l.reduce((s,g)=>s+got(g),0)} von ${c.l.length*3} Sternen</span>${btn('back','','Alle Kapitel',0,'alt')}</p>`+[...c.l].sort((a,b)=>ready(b)-ready(a)||(got(a)>2)-(got(b)>2)||(starL(a,Math.min(2,got(a)))>S.lvl)-(starL(b,Math.min(2,got(b)))>S.lvl)).map(goalRow).join('');
    else{const r=GOALS.filter(ready).length;h=(r>1?`<p class="benchp"><span>${r} Sterne warten auf dich!</span>${btn('all','','Alle holen')}</p>`:'')+BOOK.map(c=>{const s=c.l.reduce((s,g)=>s+got(g),0),r=c.l.filter(ready).length;return`<button class="row goal chap" data-do="ch" data-v="${c.id}">${img(c.ic)}<div><b>${c.n}</b>${bar(s,c.l.length*3)}<small>${s} von ${c.l.length*3} Sternen</small></div>${r?`<em>${r}</em>`:''}</button>`}).join('');
      const n=MASTER.filter(m=>S.master[m.k]).length,q=MASTER.filter(mReady).length;h+=`<button class="row goal chap mst" data-do="ch" data-v="meister">${img('hat_crown')}<div><b>Meister</b>${bar(n,MASTER.length)}<small>${S.lvl<25&&!n?'Ab Level 25':`${n} von ${MASTER.length} geschafft`}</small></div>${q?`<em>${q}</em>`:''}</button>`}}
  if(bTab==='proj')h=`<p>Sammle Material und gib es nach und nach ab. Am Ende bekommst du das Bauwerk für deinen Hof.</p>`+PROJ.map(p=>{
    const o=S.proj[p.k]||{s:0,g:{}},st=p.st[o.s],lock=p.l>S.lvl;
    return`<div class="order proj ${lock?'lock':''}"><div class="rh">${img(p.k)}<div><b>${ITEMS[p.k].n}</b><small>${p.d}</small></div></div>${lock?lockTag(p.l):st?`<small><b>Etappe ${o.s+1} von 3: ${st[0]}</b></small><div class="need">${Object.entries(st[1]).map(([k,n])=>`<span class="${(o.g[k]||0)>=n?'':'no'}">${img(k)}${o.g[k]||0}/${n}</span>`).join('')}</div>${btn('give',p.k,'Material abgeben',!Object.entries(st[1]).some(([k,n])=>have(k)&&(o.g[k]||0)<n),'big')}`:`<small><b>${have(p.k)?'Fertig! Stell es mit „Bauen“ auf.':'Fertig und aufgestellt.'}</b></small>`}</div>`}).join('');
  if(bTab==='rew')h=`<p>Du hast ${S_} von ${STARMAX} Sternen. Für viele Sterne gibt es ganz besondere Dinge.</p>`
    +(REWARDS.some(r=>r.hat&&S.rew[r.s])||S.tools.helm?`<div class="row">${img('hat_straw')}<div><b>Strohhut</b><small>Dein erster Hut</small></div>${btn('hat','straw',(S.hat||'straw')==='straw'?'Trägst du':'Aufsetzen',(S.hat||'straw')==='straw','alt')}</div>`:'')
    +(S.tools.helm?`<div class="row">${img('helm')}<div><b>Grubenhelm</b><small>Macht Licht im Dunkeln, läuft mit Lithium</small></div>${btn('hat','miner',S.hat==='miner'?'Trägst du':'Aufsetzen',S.hat==='miner','alt')}</div>`:'')
    +REWARDS.map(r=>{const has=S.rew[r.s],ok=S_>=r.s,on=S.hat===r.hat;return`<div class="row ${ok?'':'lock'}">${img(rewI(r))}<div><b>${rewN(r)}</b><small>${has?r.o?SHOP.some(q=>q.r===r.s)?'Gibt es jetzt auch im Laden':'Schon abgeholt':r.hat?'Hut für deine Figur':r.d:`${r.d||(r.hat?'Hut für deine Figur':'Besondere Deko')}${r.c?`, dazu ${nf(r.c)} Münzen`:''}. Bei ${r.s} Sternen`}</small></div>${!ok?'':!has?btn('rew',r.s,'Holen'):r.hat?btn('hat',r.hat,on?'Trägst du':'Aufsetzen',on,'alt'):''}</div>`}).join('')
    +(S.master.cape?`<div class="row">${img('cape')}<div><b>Königsmantel</b><small>Für die größten Bauern der Welt</small></div>${btn('cape','',S.master.cape===1?'Ablegen':'Anziehen',0,'alt')}</div>`:'')
    +`<h3>Ab Level 25</h3><p>Die besten Belohnungen gibt es für Meisteraufgaben, zum Beispiel einen Hofhund oder eine goldene Axt. Du findest sie unter „Kapitel“.</p>`;
  const dot={tag:dayReady().length||(S.day.l.every(q=>q.c)&&!S.day.x)||(qn()&&qp()>=qn().n),kap:GOALS.some(ready)||MASTER.some(mReady),rew:rewReady().length};
  sheet(`Aufgaben <span class="sum">${img('star')}${S_}</span>`,h,bookAct,view_('buch'+bTab+(bCh||''),bookSheet),`<div class="tabs">${[['tag','Heute'],['kap','Kapitel'],['proj','Projekte'],['rew','Belohnungen']].map(([k,n])=>`<button data-do="tab" data-v="${k}" class="${bTab===k?'on':''} ${dot[k]?'dot':''}">${n}</button>`).join('')}</div>`)}
// Erst das Fenster neu zeichnen, dann Erfahrung geben: ein Levelaufstieg öffnet sein eigenes Fenster
function gain(c,x){S.coins+=c;snd('coin');hud();bookSheet();if(x)addXP(x);save();bookT=9}
function bookAct(d,v){
  if(d==='tab'){bTab=v;bCh=null;return bookSheet()} if(d==='ch'){bCh=v;return bookSheet()} if(d==='back'){bCh=null;return bookSheet()}
  if(d==='quest'){const q=qn();if(!q||qp()<q.n)return;S.quest++;return gain(q.c,q.xp)}
  if(d==='star'){const g=GOALS.find(g=>g[0]===v);if(!g||!ready(g))return;const p=PAY(g,got(g));S.book[v]=got(g)+1;return gain(...p)}
  if(d==='all'){let c=0,x=0;for(const g of GOALS)while(ready(g)){const p=PAY(g,got(g));S.book[g[0]]=got(g)+1;c+=p[0];x+=p[1]}return gain(c,x)}
  if(d==='day'){const q=S.day.l[v];if(!q||q.c||dayV(q)<q.n)return;q.c=1;stat('tag');return gain(...dayPay())}
  if(d==='bonus'){if(S.day.x||!S.day.l.every(q=>q.c))return;S.day.x=1;const[k,n]=[['crystal',2],['lampK',3],['roseY',4],['iron',5],['glass',16],['roseP',4]][Math.random()*6|0],c=100+20*S.lvl;give(k,n);gain(c,0);return tip(`Tagesbonus: ${c} Münzen und ${n} × ${ITEMS[k].n}`)}
  if(d==='rew'){const r=REWARDS.find(r=>r.s==v);if(!r||S.rew[v]||starN()<r.s)return;S.rew[v]=r.s===60||r.s===45?2:1;if(r.o)give(r.o,r.n);if(r.can){S.tools.can=2;if(!S.stats['tool:can'])stat('tool:can')}if(r.hat){S.hat=r.hat;setHat()}gain(r.c||0,0);snd('level');return tip(`${rewN(r)}: gehört jetzt dir!`)}
  if(d==='master'){const m=MASTER.find(m=>m.k===v);if(!m||!mReady(m))return;S.master[v]=1;if(m.give)give(...m.give);setHat();while(S.orders.length<orderMax())S.orders.push(newOrder());gain(...mPay(m));snd('level');return tip(`${m.rn}: gehört jetzt dir!`)}
  if(d==='cape'){S.master.cape=S.master.cape===1?2:1;setHat();save();return bookSheet()}
  if(d==='hat'){S.hat=v;setHat();save();return bookSheet()}
  if(d==='give'){const p=PROJ.find(p=>p.k===v),o=S.proj[v]=S.proj[v]||{s:0,g:{}},st=p.st[o.s];if(!st||p.l>S.lvl)return;
    for(const[k,n]of Object.entries(st[1])){const m=Math.min(have(k),n-(o.g[k]||0));if(m>0){S.inv[k]-=m;o.g[k]=(o.g[k]||0)+m}}hotbar();
    if(Object.entries(st[1]).every(([k,n])=>o.g[k]>=n)){o.s++;o.g={};const end=o.s===3;if(end)give(p.k,1);gain(...projPay(p,end));snd('level');return tip(end?`${ITEMS[p.k].n} ist fertig! Stell das Bauwerk mit „Bauen“ auf.`:`Etappe geschafft: ${st[0]}!`)}
    snd('place');save();return bookSheet()}}

/* ---------- Hüte ---------- */
const HAT={
  wreath:()=>Array.from({length:9},(_,i)=>{const a=i*.698;return ball(['#ee5a4a','#ffcb3d','#f79cbc','#ffffff','#7aa7f0'][i%5],Math.sin(a)*.33,1.5,Math.cos(a)*.33-.02,.095,.085,.095)}).concat(Array.from({length:9},(_,i)=>{const a=i*.698+.35;return ball('#6db84a',Math.sin(a)*.33,1.47,Math.cos(a)*.33-.02,.08,.045,.08)})),
  chef:()=>[cyl('#ffffff',0,1.58,-.02,.29,.24,.29),ball('#ffffff',0,1.78,-.02,.36,.2,.36),ball('#fff6e8',.18,1.82,.06,.2,.17,.2),ball('#fff6e8',-.18,1.82,-.04,.2,.17,.2),cyl('#e9dfcf',0,1.49,-.02,.3,.05,.3)],
  miner:()=>[ball('#ffc638',0,1.46,-.02,.38,.3,.39),cyl('#f0b020',0,1.47,.02,.42,.045,.44),ball('#f0b020',0,1.6,-.02,.09,.19,.4),cyl('#6d7a94',0,1.58,.33,.1,.08,.1,Math.PI/2),ball('#fffbe0',0,1.58,.37,.085,.085,.04)],
  crown:()=>[cyl('#ffcf4a',0,1.55,-.02,.31,.15,.31),...Array.from({length:7},(_,i)=>{const a=i*.898;return cone('#ffcf4a',Math.sin(a)*.27,1.7,Math.cos(a)*.27-.02,.085,.2,.085)}),...Array.from({length:7},(_,i)=>{const a=i*.898;return ball(['#e8485a','#5b8fd0','#58b84f'][i%3],Math.sin(a)*.31,1.56,Math.cos(a)*.31-.02,.045)}),ball('#c04a7a',0,1.6,-.02,.24,.12,.24)],
  wizard:()=>[cyl('#5a4a9e',0,1.48,0,.52,.045,.52),cone('#6f5cc0',0,1.86,-.03,.34,.8,.34,-.08),cyl('#ffcf4a',0,1.54,0,.335,.07,.335),ball('#ffe07a',0,2.27,-.06,.06),...[[.15,1.75,.2],[-.13,1.92,.13],[.02,1.66,.3]].map(([x,y,z])=>ball('#ffe07a',x,y,z,.045))],
  gold:()=>[cyl('#ffcf3a',0,1.47,0,.56,.055,.56),ball('#ffe27a',0,1.5,0,.33,.27,.33),cyl('#ffffff',0,1.54,0,.337,.07,.337),ball('#fff4b8',.2,1.62,.2,.05),ball('#e8485a',0,1.55,.33,.06)] };
/* ---------- Lampe am Grubenhelm: 1 Lithium reicht für eine Stunde Licht. Gezählt wird nur, wenn es dunkel ist ---------- */
const LAMPT=3600;$('#sky').insertAdjacentHTML('afterend','<button id="lampe" aria-label="Grubenhelm" hidden></button>');
let lampAt=0;
function lampTick(){const t=now(),dt=Math.min(.5,(t-lampAt)/1000);lampAt=t;if(!(S.lamp>0))return 0;
  if(below||sky.day<.5){S.lamp=Math.max(0,S.lamp-dt);if(!S.lamp){snd('no');tip('Die Lampe am Grubenhelm ist leer. Zum Aufladen brauchst du Lithium.')}}
  return Math.min(1,.45+S.lamp/330)}   // in den letzten drei Minuten wird sie schwächer
let lampS='';
function lampHud(){const e=$('#lampe'),on=S.hat==='miner'&&!deco;e.hidden=!on;if(!on)return;const q=Math.ceil((S.lamp||0)/LAMPT*20)*5;if(lampS===q+'')return;lampS=q+'';e.classList.toggle('leer',q<=10);e.innerHTML=`${img('helm')}<span><i style="width:${q}%"></i></span>`}
function lampSheet(){const l=S.lamp||0,m=Math.ceil(l/60);
  sheet('Grubenhelm',`<div class="row">${img('helm')}<div><b>${l?`Noch ${m} ${m===1?'Minute':'Minuten'} Licht`:'Die Lampe ist leer'}</b><small>1 Lithium reicht für 1 Stunde. Am Tag verbraucht die Lampe draußen nichts.</small></div></div><div class="row">${img('lithium')}<div><b>Lithium</b><small>${have('lithium')?`Du hast ${have('lithium')} Stück.`:'Du hast keins. Es steckt tief unter der Erde im Fels.'}</small></div>${btn('laden','','Aufladen',!have('lithium')||l>LAMPT-120)}</div>${btn('ab','','Helm absetzen',0,'alt big')}`,
    d=>{if(d==='laden'&&have('lithium')){S.inv.lithium--;S.lamp=LAMPT;snd('coin');hotbar();save();lampHud();closeSheet();tip('Die Lampe ist wieder voll.')}if(d==='ab'){S.hat='straw';setHat();save();lampHud();closeSheet()}},view_('helm',lampSheet))}
$('#lampe').onclick=()=>{lampSheet();$('#lampe').blur()};
let hatG=null;
function setHat(){hatG?.parent?.remove(hatG);hatG=null;const h=HAT[S.hat];me.straw.visible=!h&&(me.kind!=='katze'||S.hat==='straw');if(h){me.head.add(hatG=grp(...h()));hatG.scale.setScalar(.5);hatG.position.y=me.kopfY+.095-.735}if(S.hat==='miner'){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:halo.material.map,color:'#ffe9b0',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));o.scale.setScalar(1.5);o.position.set(0,1.58,.45);hatG.add(o);hatG.shine=o}
  if(S.master.cape===1&&!cape){cape=grp(ball('#b8324a',0,.6,-.27,.4,.5,.12,.12),ball('#cc4560',-.14,.58,-.33,.09,.42,.07,.12),ball('#cc4560',.14,.58,-.33,.09,.42,.07,.12),cyl('#ffcf4a',0,.2,-.33,.34,.06,.12),ball('#ffffff',0,1,-.1,.33,.09,.24),ball('#ffcf4a',0,.96,.2,.07,.07,.04));for(const e of[-1,1])cape.add(ball('#ffffff',e*.24,.97,.05,.1,.08,.14),ball('#4a3226',e*.27,1.03,.1,.02));cape.scale.set(.62,1.02,.62);cape.position.y=me.kopfY-1.27;me.add(cape)}
  if(cape)cape.visible=S.master.cape===1}
let cape=null;

/* ---------- Hofhund (Meisteraufgabe) ---------- */
let petF=0;const pet={x:0,y:0,z:0,yaw:0,m:null};
function dogModel(){const f='#d99a5c',w='#fff3df',d='#8a5534',g=grp(ball(f,0,.46,-.04,.2,.19,.33),ball(w,0,.4,.14,.16,.15,.17),ball(f,0,.74,.3,.2,.19,.19),ball(w,0,.67,.44,.11,.085,.12),ball('#3b2b26',0,.71,.555,.042,.034,.03),cyl('#e0483c',0,.6,.2,.155,.05,.15,.5),ball('#ffcf4a',0,.52,.32,.04));
  for(const e of[-1,1])g.add(ball(d,e*.18,.76,.27,.055,.15,.09,0,e*.35),ball('#3b2b26',e*.08,.79,.47,.028,.035,.02),ball('#ffffff',e*.072,.802,.487,.009));
  g.T=limb(0,.55,-.33,ball(f,0,.12,-.05,.05,.17,.055,-.4),ball(w,0,.25,-.1,.045,.06,.045));g.L=[[-.1,.16],[.1,.16],[-.1,-.22],[.1,-.22]].map(([x,z])=>limb(x,.32,z,cyl(f,0,-.12,0,.055,.26,.055),ball(w,0,-.27,.03,.065,.05,.085)));g.add(g.T,...g.L);return g}
function petTick(dt,t){
  if(!S.master.pet)return;if(!pet.m){pet.m=dogModel();scene.add(pet.m);pet.x=1e4}
  const m=pet.m,dx=pos.x-pet.x,dz=pos.z-pet.z,d=Math.hypot(dx,dz);let run=0;m.visible=!deco&&(fp||meDa);
  if(d>12){for(const[a,c]of[[-1.3,0],[1.3,0],[0,1.3],[0,-1.3],[0,0]]){const y=standY(pos.x+a,pos.z+c,Math.round(pos.y));if(y!=null){pet.x=pos.x+a;pet.z=pos.z+c;pet.y=pet.gy=y;break}}if(Math.hypot(pos.x-pet.x,pos.z-pet.z)>12)m.visible=false}
  else if(d>(pet.go?1.5:2.4)){pet.go=1;run=Math.min(d-1.3,dt*Math.min(12,3+d*1.8));const x=pet.x+dx/d*run,z=pet.z+dz/d*run,y=standY(x,z,Math.round(pet.y));if(y!=null){pet.gy=y;pet.x=x;pet.z=z}else if(d>4&&Math.abs(pos.y-pet.y)<4){const q=standY(pos.x,pos.z,Math.round(pos.y));if(q!=null){pet.x=pos.x;pet.z=pos.z;pet.y=pet.gy=q}}pet.yaw=Math.atan2(dx,dz)}else pet.go=0;
  pet.y+=((pet.gy??pet.y)-pet.y)*Math.min(1,dt*12);const w=run?Math.sin(t*.02)*.7:0;m.L.forEach((l,i)=>l.rotation.x=(i===0||i===3?w:-w));m.T.rotation.z=Math.sin(t*.012)*.5;m.position.set(pet.x,pet.y+Math.abs(w)*.07,pet.z);let q=pet.yaw-m.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));m.rotation.y+=q*Math.min(1,dt*9)}
