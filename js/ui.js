// Anzeigen, Menüs, Fenster
const img=k=>`<img src="${IC[k]}" alt="">`, needs=i=>`<div class="need">${Object.entries(i).map(([k,n])=>`<span data-n="${ITEMS[k]?.n||''}" class="${have(k)<n?'no':''}">${img(k)}${have(k)}/${n}</span>`).join('')}</div>`;
let tipT;function tip(t){const e=$('#tip');e.textContent=t;e.classList.add('on');clearTimeout(tipT);tipT=setTimeout(()=>e.classList.remove('on'),2600)}
const qn=()=>QUESTS[S.quest], qp=()=>Math.min(qn().n,S.stats[qn().k]||0);
function hud(){
  $('#lvl').innerHTML=`<u>${img('star')}<b>${S.lvl}</b></u><span class="xp"><i style="width:${S.xp/need()*100}%"></i></span>`;$('#lvl').className=S.sp?'dot':'';
  $('#coins').innerHTML=img('coin')+S.coins;
  const q=qn(),e=$('#quest'),z=q?null:focusGoal();e.hidden=!q&&!z;if(z){e.classList.remove('done');e.innerHTML=`<b>${z.t}</b><span>${nf(z.p)} von ${nf(z.n)}</span><div class="m"><i style="width:${z.p/z.n*100}%"></i></div>`}if(q){const p=qp(),d=p>=q.n;e.classList.toggle('done',d);e.innerHTML=d?`<b>${q.t}: geschafft!</b><span>Antippen für ${q.xp} Erfahrung${q.c?` und ${q.c} Münzen`:''}</span>`:`<b>${q.t}${q.n>1?` (${p}/${q.n})`:''}</b><span>${q.h}</span><div class="m"><i style="width:${p/q.n*100}%"></i></div>`}
  // Klein gemacht bleiben nur Symbol und Fortschritt stehen
  const pc=z?z.p/z.n:q?qp()/q.n:0;e.classList.toggle('mini',!!S.qmin);e.setAttribute('aria-label',S.qmin?'Aufgabe zeigen':'');
  if(S.qmin)e.innerHTML=`${img('book')}<div class="m"><i style="width:${pc*100}%"></i></div>`;else e.innerHTML+='<u class="qx" aria-label="Aufgabe klein machen"></u>';
  document.querySelector('#side [data-a=orders]')?.classList.toggle('dot',S.orders.some(o=>can(o.it)));
}
$('#quest').onclick=ev=>{if(S.qmin||ev?.target.closest?.('.qx')){S.qmin=!S.qmin;hud();save();return}const q=qn();if(!q||qp()<q.n){bTab='tag';bCh=null;return bookSheet()}S.quest++;S.coins+=q.c;snd('coin');addXP(q.xp);hud();save()};
$('#lvl').onclick=()=>skillSheet();$('#coins').onclick=()=>shopSheet();
const TOOLS=[['hand','hand','Hand'],['mine','pick','Abbauen'],['build','hammer','Bauen'],['weapon','sword','Waffen']], onTool=k=>tool===k||k==='build'&&tool==='field';
function hotbar(){
  const h=$('#hot'),sc=h.scrollLeft;let l=[];
  if(tool==='build'){l=Object.keys(ITEMS).filter(k=>ITEMS[k].b&&have(k)>0);const b0=l[0];if(fp&&!deco&&have('banane'))l.unshift('banane');else if(sel.build==='banane')sel.build=b0||'plank';if(deco)l.sort((a,b)=>FURN.has(ITEMS[b].b)-FURN.has(ITEMS[a].b));if(l.length&&!l.includes(sel.build)&&!have(sel.build))sel.build=b0||l[0]}
  if(tool==='field')l=['hoe',...(have('seed')||sel.field==='seed'?['seed']:[]),...Object.keys(CROPS).filter(k=>CROPS[k].l<=S.lvl),'sapling'];
  if(tool==='weapon'){weaponNow();l=[...Object.keys(WEAPON),'snowb'].filter(k=>have(k)>0)}
  const html=l.map(k=>`<button data-h="${k}" class="${sel[tool]===k?'on':''}" aria-label="${ITEMS[k]?.n||'Hacke'}">${img(k)}${k==='hoe'?'':`<small>${have(k)}</small>`}${WEAPON[k]?`<s><i style="width:${wearOf(k)/WEAPON[k].uses*100}%"></i></s>`:''}</button>`).join('')||(tool==='build'?'<p>Noch keine Blöcke. Fälle Bäume und stelle Bretter her.</p>':tool==='weapon'?'<p>Du hast noch keine Waffen. Du machst sie an der Werkbank.</p>':'');
  h.innerHTML=(tool==='build'&&!deco?`<button data-h="make" class="make">${img('hammer')}Herstellen</button>`:'')+(tool==='build'&&!deco?`<button data-h="field" class="make">${img('hoe')}Feld</button>`:tool==='field'?`<button data-h="blocks" class="make">${img('plank')}Blöcke</button>`:'')+(tool==='build'&&undo.length?`<button data-h="undo" aria-label="Rückgängig">${img('undo')}</button>`:'')+html;h.scrollLeft=sc;
}
function tools(){if(!fp&&!birdOk())setView(true);eyeShow();if(onTool('build'))eyeHint();$('#tools').innerHTML=TOOLS.map(([k,i,n])=>`<button data-t="${k}" class="${onTool(k)?'on':''}" aria-pressed="${onTool(k)}">${img(i)}${n}</button>`).join('');hotbar()}
$('#tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(onTool(b.dataset.t))return;tool=b.dataset.t;tools();toolTip()};
function toolTip(){
  if(tool!=='weapon'&&!S.stats['seen:'+tool]){S.stats['seen:'+tool]=1;tip({hand:'Antippen: Bäume fällen, ernten, Tiere füttern',mine:'Antippen, um Blöcke abzubauen',build:'Antippen setzt einen Block.',field:'Auf Gras tippen sät. Halten und ziehen sät eine ganze Reihe.'}[tool])}}
$('#hot').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.h;if(k==='make')return handSheet();if(k==='undo')return undoLast(),hotbar();if(k==='field'||k==='blocks'){tool=k==='field'?'field':'build';tools();return toolTip()}sel[tool]=k;hotbar();if(k==='banane'&&!S.stats.banhand){S.stats.banhand=1;return tip('Du hältst eine Banane. Tippe den Affen an oder leg sie auf den Boden.')}if(ITEMS[k])tip(ITEMS[k].n)};
function ui(){
  $('#side').innerHTML=[['tasks','book','Aufgaben'],['orders','list','Aufträge'],['homes','house','Häuser'],['store','box','Lager'],['shop','shop','Laden']].map(([a,i,n])=>`<button data-a="${a}">${img(i)}${n}</button>`).join('')+`<button class="s" data-a="turn" aria-label="Kamera drehen">${img('turn')}</button><button class="k" data-a="map" aria-label="Karte">${img('map')}<em>Karte</em></button><button class="s" data-a="menu" aria-label="Menü">${img('gear')}</button>`;
  tools();hud();$('#eye').innerHTML=img('eye');$('#jump').innerHTML=img('jump');
}
$('#side').onclick=e=>{const a=e.target.closest('button')?.dataset.a;({tasks:bookSheet,orders:orderSheet,homes:()=>homeSheet(),store:storeSheet,shop:shopSheet,menu:menuSheet,map:mapSheet,turn:()=>{const s=C.yaw,t0=performance.now();(function f(){const p=Math.min(1,(performance.now()-t0)/260);C.yaw=s+p*Math.PI/4;if(p<1)requestAnimationFrame(f)})()}})[a]?.()};

/* ---------- Fenster ---------- */
let redraw=null,onAct=null,tab={craft:'Blöcke'};
function sheet(title,body,acts,again,tabs=''){const b=$('#sheet .body'),keep=redraw&&again&&redraw.id===again.id?b?.scrollTop:0;$('#sheet').innerHTML=`<header><h2>${title}</h2><button class="x" data-x aria-label="Schließen">×</button></header>${tabs}<div class="body">${body}</div>`;$('#shade').hidden=false;delete $('#sheet').dataset.fest;onAct=acts;redraw=again;if(keep)$('#sheet .body').scrollTop=keep}
function closeSheet(){$('#shade').hidden=true;redraw=onAct=null}
// Nur Tipper zählen, die im Fenster begonnen haben. Sonst schließt der Tipp, der es öffnet, es gleich wieder.
let inShade=false;addEventListener('pointerdown',e=>inShade=!!e.target.closest?.('#shade'),true);
// Antippen einer Zutat zeigt kurz ihren Namen darüber
let tagT=0;function nameTag(s){const was=s?.querySelector('em');clearTimeout(tagT);document.querySelectorAll('[data-n] em').forEach(e=>e.remove());if(!s||was||!s.dataset.n)return;const e=document.createElement('em');e.textContent=s.dataset.n;s.append(e);tagT=setTimeout(()=>e.remove(),2200)}
$('#shade').onclick=e=>{if(e.detail&&!inShade)return;if(e.target.id==='shade'||e.target.closest('[data-x]'))return $('#sheet').dataset.fest||closeSheet();nameTag(e.target.closest('[data-n]'));const b=e.target.closest('[data-do]');if(b&&!b.disabled)onAct?.(b.dataset.do,b.dataset.v)};
const view_=(id,f)=>Object.assign(f,{id});
function uiTick(){if($('#shade').hidden)return;let done=false;document.querySelectorAll('#sheet [data-e]').forEach(e=>{const r=+e.dataset.e-now();e.textContent=clock(r);if(r<=0)done=true});if(done)redraw?.()}
const btn=(d,v,t,off,c='')=>`<button class="go ${c}" data-do="${d}" data-v="${v}" ${off?'disabled':''}>${t}</button>`;

// Wie oft reicht das Material? Höchstens 5 auf einmal
const many=i=>Math.min(5,...Object.entries(i).map(([k,n])=>Math.floor(have(k)/n)));
const bulk=r=>r.c==='Blöcke'||r.c==='Licht';
// Steht die Figur an einer Werkbank (höchstens 3 Blöcke entfernt)?
function atBench(r=3){const Y=Math.round(fp?F.y:pos.y),X=Math.floor(pos.x),Z=Math.floor(pos.z);for(let y=Math.max(1-DEEP,Y-2);y<=Y+2&&y<H;y++)for(let z=Z-r-1;z<=Z+r+1;z++)for(let x=X-r-1;x<=X+r+1;x++)if(inW(x,z)&&at(x,y,z)===B.bench&&Math.hypot(x+.5-pos.x,z+.5-pos.z)<=r+.5)return true;return false}
// Zur Werkbank laufen; sobald die Figur dort ist, geht sie auf
let benchGo=false;
function useBench(x,z){if(atBench()&&(fp||Math.hypot(x+.5-pos.x,z+.5-pos.z)<=3.5))return craftSheet();if(fp)return tip('Geh näher an die Werkbank heran.');job=null;jobs.length=0;closeSheet();goto(x,z,1);benchGo=true}
function benchTick(){if(!benchGo)return;if(!$('#shade').hidden||fp)return benchGo=false;const still=!pos.path&&Math.hypot(pos.tx-pos.x,pos.tz-pos.z)<.25;if(still||atBench(1)){benchGo=false;if(atBench())craftSheet()}}
// Alles gibt es nur an der Werkbank. Bretter und die Werkbank selbst gehen überall, unter „Bauen“ (hand)
const handSheet=()=>craftSheet(true);
function craftSheet(hand){
  const hasBench=atBench(),me=hand===true||!hasBench?handSheet:craftSheet;hand=me===handSheet;
  const rows=CRAFT.map((r,i)=>[r,i]).filter(([r])=>hand?!r.w:r.c===tab.craft&&!(r.t&&((S.tools[r.t]||0)>=r.v||(S.tools[r.t]||0)<r.v-1))).map(([r,i])=>{const lock=r.l>S.lvl;
    return`<div class="row ${lock?'lock':''}">${img(r.o||r.t)}<div><b>${r.n||ITEMS[r.o].n}${r.q>1?` ×${r.q}`:''}</b>${r.d?`<small>${r.d}</small>`:''}${lock?`<small>Ab Level ${r.l}</small>`:needs(r.i)}</div>${lock?'':(bulk(r)?btn('c5',i,(many(r.i)>1?many(r.i):5)+'×',many(r.i)<2,'alt'):'')+btn('c',i,bulk(r)?'1×':'Bauen',!can(r.i))}</div>`}).join('')||'<p>Du hast schon jedes Werkzeug. Stark!</p>';
  sheet(hand?'Herstellen':'An der Werkbank',rows+(hand?'<p>Alles andere machst du an der Werkbank.</p>':''),(d,v)=>{if(d==='tab')tab.craft=v;else{const r=CRAFT[v];if(r.w&&!atBench())return craftSheet();const m=d==='c5'?many(r.i):1;if(m<1||!can(r.i)||r.l>S.lvl)return;for(let j=0;j<m;j++)take(r.i);if(r.t){S.tools[r.t]=r.v;if(r.t==='helm'){S.hat='miner';S.lamp=0;setHat()}stat('tool:'+r.t);addXP(5);tip(`${r.n} ist bereit.${r.t==='helm'?' Lade die Lampe mit Lithium auf.':''}`)}else{let q=r.q*m;if(bulk(r)){const e=q*perk('shop');q+=Math.floor(e)+(Math.random()<e%1?1:0)}give(r.o,q);stat('craft:'+r.o,r.q*m);if(r.c==='Hof'||r.o==='bench'){addXP(4);sel.build=r.o;tool='build';tools();tip(`${ITEMS[r.o].n} fertig. Tippe auf den Boden zum Aufstellen.`);snd('place');return closeSheet()}if(WEAPON[r.o]){sel.weapon=r.o;tip(`${ITEMS[r.o].n} fertig. Du findest es unten unter „Waffen“.`)}}snd('place');hotbar()}me()},view_(hand?'hand':'craft',me),
    hand?'':`<div class="tabs">${['Blöcke','Licht','Möbel','Hof','Werkzeug','Waffen'].map(t=>`<button data-do="tab" data-v="${t}" class="${tab.craft===t?'on':''}">${t}</button>`).join('')}</div>`);
}
function orderSheet(){
  sheet('Aufträge',S.orders.map((o,i)=>o.wait?`<div class="order"><b>Neuer Auftrag in <span data-e="${o.wait}">${clock(o.wait-now())}</span></b></div>`:`<div class="order"><b>${o.who} braucht</b>${needs(o.it)}<footer><div class="need"><span>${img('coin')}${payout(o.c)}</span><span>${img('star')}${o.xp}</span></div>${btn('skip',i,'Ablehnen',0,'alt')}${btn('ok',i,'Liefern',!can(o.it))}</footer></div>`).join(''),
   (d,v)=>{const o=S.orders[v];if(!o||o.wait)return;if(d==='skip')S.orders[v]={wait:now()+20000,it:{x:1}};else{if(!can(o.it))return;take(o.it);S.coins+=payout(o.c);stat('earn',payout(o.c));S.orders[v]=newOrder();snd('coin');stat('order');orderSheet();addXP(o.xp);hotbar();save();return}orderSheet();hud()},view_('orders',()=>{S.orders.forEach((o,i)=>{if(o.wait&&o.wait<=now())S.orders[i]=newOrder()});orderSheet()}));
}
function storeSheet(){
  const l=Object.keys(ITEMS).filter(k=>have(k)>0);
  sheet('Lager',(l.length?'<p>Aufträge bringen mehr ein als der Direktverkauf.</p>':'<p>Noch leer. Fälle einen Baum!</p>')+l.map(k=>{const p=ITEMS[k].p;return`<div class="row">${img(k)}<div><b>${ITEMS[k].n}</b><small>${have(k)} Stück${p?`, je ${bonus(p)} Münzen`:''}</small></div>${p?btn('1',k,'1',0,'alt')+btn('5',k,'5',have(k)<5,'alt'):''}</div>`}).join(''),(n,k)=>{n=+n;if(have(k)<n)return;S.inv[k]-=n;S.coins+=bonus(ITEMS[k].p)*n;stat('earn',bonus(ITEMS[k].p)*n);snd('coin');hud();hotbar();storeSheet()},view_('store',storeSheet));
}
function shopSheet(){
  sheet('Laden',SHOP.map((s,i)=>s.r&&!S.rew[s.r]||s.m&&!S.master[s.m]?'':`<div class="row ${s.l>S.lvl?'lock':''}">${img(s.o)}<div><b>${ITEMS[s.o].n}</b><small>${s.l>S.lvl?`Ab Level ${s.l}`:`Du hast ${have(s.o)}`}</small></div>${s.l>S.lvl?'':btn('b',i,img('coin')+s.c,S.coins<s.c)}</div>`).join(''),(d,v)=>{const s=SHOP[v];if(S.coins<s.c)return;S.coins-=s.c;give(s.o,1);S.stats['get:'+s.o]--;snd('coin');hud();shopSheet()},view_('shop',shopSheet));
}
function skillSheet(){
  const nx=unlocks(S.lvl+1);
  sheet(`Level ${S.lvl}`,`<p>${S.xp} von ${need()} Erfahrung bis Level ${S.lvl+1}. Freie Punkte: ${S.sp}</p>`+Object.entries(SKILLS).map(([k,s])=>`<div class="row">${img(s.ic)}<div><b>${s.n}</b><small>${s.d}</small><div class="pips">${Array.from({length:s.m},(_,i)=>`<i class="${i<sk(k)?'on':''}"></i>`).join('')}</div></div>${sk(k)<s.m?btn('s',k,'Lernen',!S.sp):''}</div>`).join('')+(nx.length?`<h3>Das kommt mit Level ${S.lvl+1}</h3><div class="got">${nx.map(([i,n])=>`<div>${img(i)}${n}</div>`).join('')}</div>`:''),
   (d,k)=>{if(!S.sp||sk(k)>=SKILLS[k].m)return;S.sp--;S.skills[k]=sk(k)+1;snd('level');hud();skillSheet()},view_('skill',skillSheet));
}
function unlocks(l){const o=[];for(const k in CROPS)if(CROPS[k].l===l)o.push([k,ITEMS[k].n]);CRAFT.forEach(r=>r.l===l&&o.push([r.o||r.t,r.n||ITEMS[r.o].n]));for(const t in MAKE)MAKE[t].forEach(r=>r.l===l&&o.push([r.o,ITEMS[r.o].n]));if(l>1&&LAND.some(a=>a[0]===l))o.push(['grass','Neues Land']);PROJ.forEach(p=>p.l===l&&o.push([p.k,'Projekt: '+ITEMS[p.k].n]));MASTER.forEach(m=>m.l===l&&o.push([m.ic,'Meister\u00adaufgabe: '+m.rn]));{const n=GOALS.reduce((s,g)=>s+[0,1,2].filter(i=>starL(g,i)===l).length,0);if(n&&l>1)o.push(['star',n>1?n+' neue Sterne':'Neuer Stern'])}return o}
function levelUp(){const u=unlocks(S.lvl);sheet(`Level ${S.lvl} erreicht!`,`<p>Du bekommst ${S.lvl*10} Münzen und einen Fähigkeitspunkt.</p>${u.length?`<h3>Neu freigeschaltet</h3><div class="got">${u.map(([i,n])=>`<div>${img(i)}${n}</div>`).join('')}</div>`:''}${btn('sk','','Punkt einsetzen',0,'alt big')}${btn('ok','','Weiter',0,'big')}`,d=>d==='sk'?skillSheet():closeSheet(),null)}
function station(i){
  const s=S.st[i];
  const got=collect(i);if(got&&!$('#sheet').dataset.open&&$('#shade').hidden)return;
  if(!$('#shade').hidden&&redraw?.id!=='st')return;
  const again=view_('st',()=>station(i)),f=1-.1*sk('hands')-(s.type==='oven'||s.type==='stove'?perk('kitchen'):0)-(S.master.oven?.15:0);
  sheet(ITEMS[s.type].n,`<div class="slots">${[0,1,2].map(n=>{const q=s.q[n];return q?`<div>${img(q.o)}<span data-e="${q.e}">${clock(q.e-now())}</span></div>`:'<div>frei</div>'}).join('')}</div>`+MAKE[s.type].map((r,n)=>`<div class="row ${r.l>S.lvl?'lock':''}">${img(r.o)}<div><b>${ITEMS[r.o].n}${r.q>1?` ×${r.q}`:''}</b>${r.l>S.lvl?`<small>Ab Level ${r.l}</small>`:`<small>${clock(r.s*1000*f)}, du hast ${have(r.o)}</small>${needs(r.i)}`}</div>${r.l>S.lvl?'':btn('m',n,'Los',s.q.length>2||!can(r.i))}</div>`).join('')+(s.type==='dairy'&&!(i in S.big)?`<p>Die Molkerei gibt es jetzt auch in groß, mit 3 × 3 Feldern und 5 Blöcken Höhe. Das kostet nichts.</p>${btn('big','','Größer machen',0,'alt big')}`:''),
   (d,n)=>{if(d==='big'){closeSheet();return growStall(...cellOf(+i),B.dairy)}const r=MAKE[s.type][n];if(!can(r.i)||s.q.length>2)return;take(r.i);s.q.push({o:r.o,e:Math.max(now(),...s.q.map(q=>q.e))+r.s*1000*f});snd('place');hotbar();station(i)},again);
}
const stars=n=>`<span class="stars">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}">${img('star')}</i>`).join('')}</span>`;
const wants=(k,c)=>`<div class="need">${Object.entries(ROOMTYPE[k].need).map(([f,n])=>`<span class="${(c[f]||0)<n?'no':''}">${img(f)}${ITEMS[f].n} ${Math.min(n,c[f]||0)}/${n}</span>`).join('')}</div>`;
function homeSheet(first){
  checkHomes();const l=first?[first,...ROOMS.filter(r=>r!==first)]:ROOMS;
  sheet('Häuser',(l.length?'':'<p>Noch kein Haus. Baue rundum Wände, ein Dach und eine Tür. Innen brauchst du mindestens 2×2 Felder, 2 hoch.</p>')+l.map(r=>{const i=ROOMS.indexOf(r),t=ROOMTYPE[r.as],nx=STAR[r.star],max=r.star===3;
    return`<div class="order room"><div class="rh">${img(t?.ic||'house')}<div><b>${t?t.n:'Leeres Zimmer'}</b><small>${t?use(r.as,r.star):'Stelle Möbel hinein, dann bekommt es einen Nutzen.'}</small></div>${t?stars(r.star):''}</div>
      ${t?`<div class="m"><i style="width:${max?100:Math.min(100,r.comfort/nx*100)}%"></i></div><small>${max?`Komfort ${r.comfort}, höchste Stufe erreicht`:`Komfort ${r.comfort} von ${nx} bis Stufe ${r.star+1}`}</small>`:''}
      ${r.ok.length>1?`<div class="as"><small>Nutzen als</small>${r.ok.map(k=>`<button data-do="as" data-v="${i}:${k}" class="${k===r.as?'on':''}">${ROOMTYPE[k].n}</button>`).join('')}</div>`:''}${btn('in',i,'Einrichten',0,'big')}</div>`}).join('')
    +`<h3>Zimmertypen</h3><p>Jedes Zimmer hat einen Nutzen. Bei gleichen Zimmern zählt das beste. Mehr verschiedene Möbel, Fenster und Platz bringen Komfort und damit höhere Stufen.</p>`
    +Object.entries(ROOMTYPE).map(([k,t])=>`<div class="row ${t.l>S.lvl?'lock':''}">${img(t.ic)}<div><b>${t.n}</b><small>${use(k,1,3)}</small>${t.l>S.lvl?`<small>Ab Level ${t.l}</small>`:wants(k,(first||{cnt:{}}).cnt)}</div></div>`).join(''),
   (d,v)=>{const[i,k]=v.split(':'),r=ROOMS[i];if(!r)return;if(d==='in')return enter(r);r.h.as=k;homesOld=true;checkHomes();save();homeSheet(ROOMS.find(o=>o.h===r.h))},null);
}
function decoBar(){
  const e=$('#deco');document.body.classList.toggle('deco',!!deco);e.hidden=!deco;if(!deco)return;const r=ROOMS.find(r=>r.h===deco),t=r&&ROOMTYPE[r.as];
  const txt=!r?'Der Raum ist offen. Schließe Wände, Dach und Tür.':t?`${t.n}, Stufe ${r.star}. Komfort ${r.comfort}${r.star<3?' von '+STAR[r.star]:''}`:'Noch ohne Nutzen. Möbel machst du an der Werkbank.';
  e.innerHTML=`<span>${txt}</span><button class="go alt" data-d="types">Zimmer</button><button class="go" data-d="out">Fertig</button>`}
$('#deco').onclick=e=>{const d=e.target.closest('button')?.dataset.d;if(d==='out')leave();if(d==='types')homeSheet(ROOMS.find(r=>r.h===deco))};
function landSheet(p){
  const L=nextLand();if(S.land.includes(p))return;if(!sellable(p))return tip('Hier ist fast nur Wasser. Dieses Stück kann man nicht kaufen.');if(!near(p))return tip('Kaufe zuerst das Land direkt neben deinem.');
  sheet('Neues Land',`<p>${BIO[bio(...pxz(p).map(v=>v*P+8))].n}: ein Stück mit 16 × 16 Feldern, samt Bäumen und Bodenschätzen. Danach kannst du hier Felder anlegen, Tiere halten und Maschinen aufstellen.</p>${S.lvl<L[0]?`<p>Ab Level ${L[0]} kannst du es für ${L[1]} Münzen kaufen.</p>`:btn('land','',`Kaufen ${img('coin')}${L[1]}`,S.coins<L[1],'big')}`,()=>{if(S.coins<L[1]||S.lvl<L[0])return;S.coins-=L[1];S.land.push(p);dirty.add(p);signs();closeSheet();stat('land');snd('level');tip('Willkommen auf deinem neuen Land!');save()},null);
}
// Kurze Anleitung: beim ersten Start und über das Menü
function introSheet(){
  sheet('Willkommen in Blockhof!',`<div class="intro">${[['axe','Holz holen','Tippe auf einen Baum.'],['hammer','Bauen','Mach aus Holz Bretter und bau dein Haus.'],['wheat','Hof führen','Säe, ernte und liefere Aufträge.'],['map','Entdecken','Reise überall hin und baue, wo du willst.'],['eye','Von oben bauen','Wähle „Bauen“ und tippe auf das Auge.']].map(([i,t,x])=>`<div>${img(i)}<b>${t}</b><span>${x}</span></div>`).join('')}</div><p class="introp">Links laufen, rechts wischen zum Umsehen, tippen zum Benutzen. Oben links steht deine nächste Aufgabe, alle anderen findest du unter „Aufgaben“.</p>${btn('ok','','Los geht’s',0,'big')}`,()=>{S.intro=1;closeSheet();save();S.stats['seen:fp']=1},null);
}
function fpHint(){if(!S.stats['seen:fp']){S.stats['seen:fp']=1;tip('Links laufen, rechts wischen zum Umsehen, tippen zum Benutzen.')}}
// Zeigt beim Bauen auf das Auge, bis es zum ersten Mal benutzt wurde
let hintT=0;
function eyeHint(){if(S.eyed>1||!S.intro||!fp||below||deco)return;const e=$('#eyehint');e.hidden=false;clearTimeout(hintT);hintT=setTimeout(()=>e.hidden=true,25000);$('#eye').classList.add('look')}
function eyeSeen(){if(!(S.eyed>1)){S.eyed=2;save()}clearTimeout(hintT);$('#eyehint').hidden=true;$('#eye').classList.remove('look')}
$('#eyehint').onclick=()=>$('#eye').click();
function menuSheet(ask){
  sheet('Menü',`${btn('fig','','Figur wählen',0,'alt big')}${btn('intro','','Kurze Anleitung',0,'alt big')}<h3>Reisen</h3><p>Du kannst überall hinlaufen, abbauen, sammeln und Häuser bauen. Felder, Ställe und Maschinen gehen nur auf deinem Land, das helle Steine umranden. Neues Land kaufst du auf der Karte.</p><h3>Steuerung</h3><p>Links laufen, rechts wischen zum Umsehen, antippen zum Benutzen. Beim Abbauen, Säen und Ernten kannst du den Finger halten.</p><p>Beim Bauen wechselt das Auge oben in die Ansicht von oben: Ein Finger verschiebt, zwei Finger zoomen, drehen und kippen. Halten und ziehen setzt eine Reihe.</p>${document.fullscreenEnabled?btn('full','',document.fullscreenElement?'Vollbild beenden':'Vollbild',0,'alt big'):''}${btn('mute','',S.mute?'Ton einschalten':'Ton ausschalten',0,'alt big')}${ask===true?`<p style="margin-top:14px">Wirklich alles löschen? Dein Hof ist dann weg.</p>${btn('wipe','','Ja, Hof löschen',0,'big')}`:btn('ask','','Neu anfangen',0,'alt big')}<p style="margin-top:14px">Dein Spielstand liegt nur in diesem Browser auf diesem Gerät.</p>`,
   d=>{if(d==='fig')return figurSheet();if(d==='intro')return introSheet();if(d==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().then(()=>screen.orientation?.lock?.('landscape'))).catch(()=>{});return closeSheet()}if(d==='mute'){S.mute=!S.mute;menuSheet()}if(d==='ask')menuSheet(true);if(d==='wipe'){wiped=true;try{localStorage.removeItem(KEY)}catch{}location.reload()}},null);
}
window.claude?.hot?.snapshot?.(()=>S&&!wiped?{save:pack()}:{});
if(!window.THREE)$('#loadt').textContent='Die 3D-Technik konnte nicht geladen werden. Bitte Seite neu öffnen.';
else if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);

// Kleiner Stall aus einem älteren Spielstand
function stallSheet(x,y,z,b){
  const[w,d,h]=SIZE[b];sheet(NAME_(b),`<p>Diesen Stall gibt es jetzt viel größer. Er braucht ${w} × ${d} ebene, freie Felder und ${h} Blöcke Höhe. Kosten tut es nichts.</p><div class="row">${img(b===B.coop?'coop':'barn')}<div><b>${NAME_(b)}</b><small>Größe jetzt: 1 Feld</small></div></div>${btn('big','','Größer machen',0,'big')}`,()=>{closeSheet();growStall(x,y,z,b)})}
