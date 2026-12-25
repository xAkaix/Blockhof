// Gemalte, weiche Flächen und Symbole. Alles entsteht hier im Code, es gibt keine Bilddateien.
const TC = 8, PX = 64, atlas = document.createElement('canvas'); atlas.width = atlas.height = TC*PX;
const ax = atlas.getContext('2d',{willReadFrequently:true}), T = {};
let seed = 7; const rnd = () => (seed = (seed*16807)%2147483647)/2147483647;
// kleine Zeichenhilfen: R Rechteck mit runden Ecken, E Ellipse, L Linie, P SVG-Pfad
const pen = g => ({
  R(c,x,y,w,h,r=3){g.fillStyle=c;g.beginPath();r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()},
  E(c,x,y,rx,ry=rx,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,7);g.fill()},
  L(c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},
  P(c,d,w){const p=new Path2D(d);if(w){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(p)}else{g.fillStyle=c;g.fill(p)}} });
function tile(name, base, draw) {
  const i=Object.keys(T).length; T[name]=i; ax.save(); ax.translate(i%TC*PX,(i/TC|0)*PX); ax.beginPath(); ax.rect(0,0,PX,PX); ax.clip();
  ax.fillStyle=base; ax.fillRect(0,0,PX,PX); draw&&draw(pen(ax)); ax.restore();
}
// weiche Farbflecken, an den Rändern nahtlos
const blots=(k,cols,n,a,b)=>{for(let i=0;i<n;i++){const x=rnd()*64,y=rnd()*64,r=a+rnd()*(b-a),s=.6+rnd()*.5,c=cols[i%cols.length];for(const u of[-64,0,64])for(const v of[-64,0,64])k.E(c,x+u,y+v,r,r*s)}};
const boards=(a,b)=>k=>{for(let y=0;y<64;y+=32){k.R(y?a:b,0,y,64,32,0);k.L('rgb(120 72 34/.16)',2,6,y+9,40,y+10);k.L('rgb(120 72 34/.16)',2,22,y+21,58,y+20);k.L('rgb(110 64 28/.45)',2.5,0,y+31,64,y+31)}};
tile('grass','#86c95a',k=>blots(k,['rgb(150 214 102/.35)','rgb(104 178 66/.25)'],12,5,13));
tile('dirt','#b98a5c',k=>{blots(k,['rgb(202 158 112/.5)','rgb(160 114 72/.35)'],9,5,11);blots(k,['rgb(226 196 158/.6)'],4,1.5,3)});
tile('grassS','#b98a5c',k=>{blots(k,['rgb(202 158 112/.5)','rgb(160 114 72/.35)'],8,5,11);k.R('#7dc052',0,0,64,9,0);for(const[x,r]of[[0,12],[16,8],[32,13],[49,9],[64,12]])k.E('#7dc052',x,8,10,r)});
tile('stone','#aeb4bd',k=>{blots(k,['rgb(200 206 214/.5)','rgb(142 149 160/.3)'],9,7,15);k.L('rgb(120 127 139/.35)',2,12,40,24,46,34,42)});
tile('sand','#f3dfa8',k=>{blots(k,['rgb(252 238 196/.6)','rgb(226 202 142/.35)'],10,5,12)});
tile('water','#62c6dd',k=>{blots(k,['rgb(140 224 236/.45)','rgb(74 178 208/.4)'],9,7,15)});
tile('logS','#a5744a',k=>{for(const x of[8,24,40,56]){k.L('rgb(112 72 40/.55)',3,x,-4,x+3,22,x-1,44,x+1,68);k.L('rgb(206 158 112/.4)',2,x+7,4,x+6,30)}});
tile('logT','#e2ba84',k=>{for(const r of[26,18,10,4])k.L&&(ax.strokeStyle='rgb(168 116 64/.6)',ax.lineWidth=2.5,ax.beginPath(),ax.ellipse(32,32,r,r*.94,0,0,7),ax.stroke())});
tile('leaves','#68b04c'); tile('plank','#dba56c',boards('#d79f65','#e0ad76'));
tile('farm','#8a5d3b',k=>{for(let y=8;y<64;y+=16){k.R('#a06f49',0,y-6,64,10,0);k.R('rgb(188 138 96/.5)',0,y-6,64,3,0);k.R('rgb(74 44 24/.35)',0,y+4,64,5,0)}});
tile('cobble','#989fab',k=>{[[2,2,28,19],[33,2,29,17],[2,24,18,18],[23,22,22,20],[48,22,14,21],[2,45,26,17],[31,45,31,17]].forEach(([x,y,w,h],i)=>{k.R(['#bcc2cb','#b0b7c1','#c5cad2'][i%3],x,y,w,h,8);k.R('rgb(255 255 255/.25)',x+4,y+3,w-10,3,2)})});
tile('glass','rgba(0,0,0,0)',k=>{k.R('rgb(226 246 251)',0,0,64,6,0);k.R('rgb(226 246 251)',0,58,64,6,0);k.R('rgb(226 246 251)',0,0,6,64,0);k.R('rgb(226 246 251)',58,0,6,64,0);k.L('#fff',4,16,34,34,16);k.L('#fff',3,18,46,46,18)});
tile('brick','#ecd3bd',k=>{for(let y=0;y<4;y++)for(let x=-1;x<3;x++)k.R(['#d0775a','#c96d51','#d98467'][(x+y*2+3)%3],x*32+(y%2?16:0)+1.5,y*16+1.5,29,13,5)});
tile('straw','#f0cd6a',k=>{for(let i=0;i<26;i++){const x=rnd()*60,y=rnd()*54;k.L(i%2?'rgb(204 156 56/.6)':'rgb(255 236 160/.8)',2.5,x,y,x+3,y+10)}k.L('#b98a3a',4,0,20,64,20);k.L('#b98a3a',4,0,46,64,46)});
const ore=(c,h)=>k=>{blots(k,['rgb(200 206 214/.5)','rgb(142 149 160/.3)'],8,7,14);[[16,18,8],[44,14,6],[30,36,9],[52,46,7],[14,50,6]].forEach(([x,y,r])=>{k.E(c,x,y,r,r*.85);k.E(h,x-r*.3,y-r*.3,r*.35)})};
tile('coal','#aeb4bd',ore('#454854','#7b8092')); tile('iron','#aeb4bd',ore('#e39a6c','#ffd0ac')); tile('bed','#6c707c',k=>blots(k,['rgb(96 100 112)','rgb(126 130 142)'],10,5,12));
tile('snow','#f3f8fd',k=>blots(k,['rgb(255 255 255/.8)','rgb(206 224 242/.5)'],10,6,13));
tile('plaster','#fbf3e4',k=>blots(k,['rgb(238 226 204/.6)'],7,6,13)); tile('path','#d3c3a8',k=>{[[12,12,9],[34,10,8],[54,16,8],[22,30,9],[44,34,10],[10,48,8],[30,54,9],[54,55,8]].forEach(([x,y,r],i)=>k.E(['#e8dcc6','#dccdb3','#efe5d2'][i%3],x,y,r,r*.85))});
tile('roof','#b9503c',k=>{for(let y=4;y>=0;y--)for(let x=-1;x<4;x++)k.E(['#e0705a','#d9654f','#e67c65'][(x+y+2)%3],x*21.33+(y%2?10.6:0)+10,y*16-4,10.6,17)});
tile('wool','#6d9fd8',k=>blots(k,['rgb(150 190 232/.6)','rgb(84 134 194/.4)'],14,4,8));
tile('woolW','#f8f2e6',k=>blots(k,['rgb(255 255 255/.8)','rgb(222 210 190/.5)'],14,4,8));tile('woolR','#dd5b50',k=>blots(k,['rgb(240 132 118/.6)','rgb(186 62 56/.4)'],14,4,8));tile('woolY','#f5c945',k=>blots(k,['rgb(255 228 140/.6)','rgb(220 166 40/.4)'],14,4,8));
tile('benchT','#e0ad76',k=>{boards('#d79f65','#e0ad76')(k);k.L('#9a6a3c',5,14,48,34,28);k.R('#b9c0cb',28,14,20,12,5)});
tile('benchS','#dba56c',k=>{boards('#d79f65','#e0ad76')(k);k.R('#a5744a',0,0,64,12,0);k.R('#a5744a',12,24,40,26,7);k.R('#e8bf8c',16,28,32,18,5);k.E('#a5744a',32,37,4)});
tile('oven','#d59b76'); tile('dark','#8a5e3a',k=>blots(k,['rgb(120 78 46/.5)'],6,5,12)); tile('lamp','#ffe694');
tile('door','#c98b52',k=>{k.R('#b57a44',5,-6,24,76,7);k.R('#b57a44',35,-6,24,76,7);k.R('#d9a065',8,-6,18,76,5);k.R('#d9a065',38,-6,18,76,5);k.E('#ffd35a',52,34,5)});
tile('linen','#fdf8ee'); tile('quilt','#ea8a78',k=>{for(let y=0;y<64;y+=32)for(let x=0;x<64;x+=32){k.R((x+y)%64?'#f6c667':'#7fb8d6',x+3,y+3,26,26,8);k.E('#fff6e2',x+16,y+16,5)}});
tile('rug','#5f93c7',k=>{k.R('#fbe3a6',4,4,56,56,14);k.R('#5f93c7',9,9,46,46,11);k.E('#ea8a78',32,32,15);k.E('#fff6e2',32,32,7)});
tile('books','#8a5e3a',k=>{for(const y of[4,36]){let x=5;['#e0705a','#6d9fd8','#f6c667','#7dc052','#fdf8ee','#b58ad0'].forEach((c,i)=>{const h=[22,19,23,18,21,20][i];k.R(c,x,y+24-h,8,h,2.5);x+=9})}k.R('#dba56c',0,28,64,5,0);k.R('#dba56c',0,60,64,4,0)});
tile('stove','#6f7685',k=>{k.R('#c5cad2',4,5,56,8,4);k.R('#3b2b26',12,20,40,34,10);k.P('#ff9a45','M20 52c-3-12 7-12 8-22 7 6 5 10 9 12 3-3 2-5 2-7 7 7 7 17 1 17z');k.P('#ffd96a','M27 52c-1-6 4-7 5-11 5 4 5 11 1 11z')});
tile('barrel','#dba56c',boards('#d79f65','#e0ad76')); tile('fire','#3b2b26',k=>{k.P('#ff8a3a','M12 62c-6-20 10-20 12-42 12 10 8 18 14 22 5-5 4-9 4-13 13 13 13 33 2 33z');k.P('#ffd96a','M24 62c-3-11 7-13 8-22 9 8 9 22 2 22z')});
tile('gold','#ffc93a',k=>{k.R('#ffd95e',4,4,56,56,9);k.R('#ffe78f',9,9,46,8,4);k.R('#ffe78f',9,9,8,46,4);k.R('#eeb02c',12,50,44,6,3);k.R('#eeb02c',50,12,6,44,3);k.P('#fff6cf','M32 20q3 9 12 12-9 3-12 12-3-9-12-12 9-3 12-12z')}); tile('clay','#d98a63'); tile('pic','#fbe3a6',k=>{k.R('#a9dcee',7,7,50,50,5);k.E('#7dc052',22,58,20,16);k.E('#9ad46c',46,60,18,14);k.E('#ffd96a',44,20,6);k.R('#fbe3a6',0,57,64,7,0)});

/* ---------- Symbole ---------- */
const IC = {}, INK='#5a3a28';
function finish_(name, src) {       // dunkler, weicher Rand und ein Lichtschein
  const S_=src.width,c=document.createElement('canvas');c.width=c.height=S_;const g=c.getContext('2d'),m=document.createElement('canvas');m.width=m.height=S_;const h=m.getContext('2d');
  h.drawImage(src,0,0);h.globalCompositeOperation='source-in';h.fillStyle=INK;h.fillRect(0,0,S_,S_);
  for(let i=0;i<16;i++)g.drawImage(m,Math.cos(i*Math.PI/8)*4.2,Math.sin(i*Math.PI/8)*4.2);
  const s=src.getContext('2d');s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='source-atop';const l=s.createLinearGradient(0,0,S_*.7,S_);l.addColorStop(0,'rgb(255 255 255/.28)');l.addColorStop(.5,'rgb(255 255 255/0)');l.addColorStop(1,'rgb(90 40 20/.2)');s.fillStyle=l;s.fillRect(0,0,S_,S_);
  g.drawImage(src,0,0);IC[name]=c.toDataURL();
}
function icon(name, draw) { const c=document.createElement('canvas');c.width=c.height=112;const g=c.getContext('2d');g.setTransform(3.1,0,0,3.1,6.4,6.4);draw(pen(g));finish_(name,c) }   // Zeichenfläche 32×32
function cube(name, top, side) {    // runder Block aus zwei Flächen
  const c=document.createElement('canvas');c.width=c.height=112;const g=c.getContext('2d'),q=new Path2D('M50 9q6-3 12 0l36 18q7 4 7 11v36q0 7-7 11l-36 18q-6 3-12 0l-36-18q-7-4-7-11v-36q0-7 7-11z');g.clip(q);
  const put=(t,m,sh)=>{g.setTransform(...m);g.drawImage(atlas,T[t]%TC*PX,(T[t]/TC|0)*PX,PX,PX,0,0,PX+.6,PX+.6);if(sh){g.fillStyle=`rgb(90 40 20/${sh})`;if(t!=='glass')g.fillRect(0,0,PX+.6,PX+.6)}};
  if(name==='glass'){g.fillStyle='#c3e9f3';g.fillRect(0,0,112,112)}
  put(side,[.766,.383,0,.9,7,30,],.05);put(side,[.766,-.383,0,.9,56,54.5],.2);put(top,[.766,-.383,.766,.383,7,30],0);g.setTransform(1,0,0,1,0,0);g.strokeStyle='rgb(255 255 255/.35)';g.lineWidth=3;g.beginPath();g.moveTo(10,32);g.lineTo(56,55);g.lineTo(102,32);g.moveTo(56,55);g.lineTo(56,104);g.stroke();
  finish_(name,c);
}
for (const [n,t,s] of [['log','logT','logS'],['plank','plank','plank'],['dirt','dirt','dirt'],['sand','sand','sand'],['cobble','cobble','cobble'],['straw','straw','straw'],['path','path','dirt'],['glass','glass','glass'],['snow','snow','snow'],['brick','brick','brick'],['roof','roof','roof'],['plaster','plaster','plaster'],['wool','wool','wool'],['woolW','woolW','woolW'],['woolR','woolR','woolR'],['woolY','woolY','woolY'],['gold','gold','gold'],['bench','benchT','benchS'],['grass','grass','grassS']]) cube(n,t,s);
const G1='#6db84a',G2='#93d36b',W1='#c98b52',W2='#e0ad76',ST='#c9d0da',RD='#e0604c',YE='#ffcf4a';
icon('sapling',k=>{k.L('#a5744a',3,16,30,16,17);k.E(G1,16,11,10,9);k.E(G2,12,8,5,4)});
const bloom=c=>k=>{k.L(G1,2.5,16,31,16,14);k.E(G1,11,24,4.5,2.4,.5);k.E(G1,21,21,4.5,2.4,-.5);for(let i=0;i<5;i++)k.E(c,16+Math.cos(i*1.256-1.57)*5.5,10+Math.sin(i*1.256-1.57)*5.5,4.6);k.E('#fff1c4',16,10,3)};
icon('flower',bloom('#ee5a4a'));icon('flowerY',bloom('#ffcb3d'));icon('flowerB',bloom('#4f86e8'));
for(const[n,a,b,c]of[['roseR','#b92d2d','#df4a45','#f5807a'],['roseP','#e0709a','#f79cbc','#ffcadb'],['roseW','#d5cfc6','#f6f1e8','#ffffff'],['roseY','#e0a020','#ffcb3d','#ffe794'],['roseK','#1d1626','#3a2d4a','#7d5fa8']])
  icon(n,k=>{k.L(G1,2.6,16,31,16,15);k.E(G1,10.5,25,5,2.6,.5);k.E(G1,21.5,22,5,2.6,-.5);for(let i=0;i<5;i++)k.E(a,16+Math.cos(i*1.256-1.57)*4.6,10.5+Math.sin(i*1.256-1.57)*4.3,5);k.E(b,16,10.5,6);k.E(c,16,9.8,4);k.E(b,16.6,10.4,2.8);k.E(a,16.2,10,1.3)});
icon('fence',k=>{k.R(W2,1,10,30,4.5,2);k.R(W2,1,20,30,4.5,2);k.R(W1,5,3,6,27,3);k.R(W1,21,3,6,27,3)});
icon('door',k=>{k.P(W1,'M6 31V13a10 10 0 0 1 20 0v18z');k.P(W2,'M9 29V13a7 7 0 0 1 5.5-6.8V29zM17.5 29V6.2A7 7 0 0 1 23 13v16z');k.E(YE,20.5,19,1.8)});
for(const[n,h,a,b,c]of[['lamp','255 214 110','#ffc94a','#ffe27f','#fff3bf'],['lampR','255 90 70','#ee4a3a','#ff8070','#ffc4b8'],['lampB','80 140 255','#3f7df0','#74aaff','#c4dcff'],['lampG','90 220 110','#35b558','#74dd86','#ccf6cf'],['lampV','180 100 255','#9350e6','#b98af8','#e4d0ff']])
  icon(n,k=>{k.E(`rgb(${h}/.35)`,16,14,14);k.R('#b98350',11,24,10,5,2);k.R('#d9a15f',12,23,8,3,1.5);k.E(a,16,14,10.5);k.E(b,15.5,13.5,8.5);k.E(c,14.5,12.5,5.5);k.E('#ffffff',12,9.5,2.2)});
for(const[n,h,a,b,c]of[['lampP','255 140 190','#f277ab','#ffa6c9','#ffe0ec'],['lampW','235 242 255','#cfdcf0','#eef4ff','#ffffff']])
  icon(n,k=>{k.E(`rgb(${h}/.4)`,16,14,14);k.R('#b98350',11,24,10,5,2);k.R('#d9a15f',12,23,8,3,1.5);k.E(a,16,14,10.5);k.E(b,15.5,13.5,8.5);k.E(c,14.5,12.5,5.5);k.E('#ffffff',12,9.5,2.2)});
icon('lampK',k=>{k.E('rgb(200 170 255/.4)',16,14,14);k.R('#5a4470',11,24,10,5,2);k.R('#7d5fa8',12,23,8,3,1.5);['#ee4a3a','#ff9f3f','#ffcf4a','#46d468','#4f8cff','#a35cff'].forEach((c,i)=>k.E(c,16,14+i*.5,10.5-i*1.55));k.E('#ffffff',12,8.5,2.2)});
icon('gate',k=>{k.R(W2,4,9,24,4,2);k.R(W2,4,16,24,4,2);k.R(W2,4,23,24,4,2);k.L(W1,3.5,6,25,26,10);k.R(W1,1,4,5,27,2.5);k.R(W1,26,4,5,27,2.5);k.E('#ffcf4a',3.5,4,3);k.E('#ffcf4a',28.5,4,3)});
icon('rope',k=>{for(const[y,c]of[[20,'#b98a4c'],[16,'#d9ab63'],[12,'#ecc98a']]){k.P(c,`M5 ${y}a11 6 0 1 0 22 0a11 6 0 1 0 -22 0`,4)}k.L('#d9ab63',4,25,20,29,29)});
icon('fibre',k=>{for(const[x,c]of[[8,'#c9b566'],[12,'#e2d08a'],[16,'#d3bf70'],[20,'#efe0a4'],[24,'#c9b566']])k.L(c,3,16+(x-16)*.75,3,16+(x-16)*.75,29);k.R('#8a6a3a',8,13.5,16,5,2);k.R('#a9854c',8,13.5,16,2,1)});
icon('heart',k=>{k.P('#e8485a','M16 29Q2 19 3 11q1-7 7-7 4 0 6 4 2-4 6-4 6 0 7 7 1 8-13 18z');k.E('#ff9aa6',10,10,2.6,3.4,.5)});
icon('mill',k=>{k.P('#f3e6cd','M10 31l2.5-17h7L22 31z');k.P(RD,'M10.5 14.5q5.5-9 11 0z');k.R('#8a5e3a',14,24,4,7,2);for(let i=0;i<4;i++){const a=i*1.571+.6;k.L('#fff',4,16+Math.cos(a)*4,11+Math.sin(a)*4,16+Math.cos(a)*10,11+Math.sin(a)*10)}k.E('#8a5e3a',16,11,2)});
icon('oven',k=>{k.P('#dd9a74','M3 29q0-19 13-19t13 19z');k.R('#c07a56',20,3,5,10,2);k.P('#3b2b26','M9 29q0-11 7-11t7 11z');k.P('#ff9a45','M12 29q0-5 4-8 4 3 4 8z');k.E(YE,16,27,2,2.5)});
icon('dairy',k=>{k.P(ST,'M8 12q0-3 3-4h10q3 1 3 4v14q0 5-4 5h-8q-4 0-4-5z');k.R('#aab4c2',10,2,12,5,2.5);k.R('#6d9fd8',8,16,16,5,1);k.L('#aab4c2',2.4,7,13,4,17,7,21);k.L('#aab4c2',2.4,25,13,28,17,25,21)});
icon('coop',k=>{k.R(W2,5,14,22,16,3);k.P(RD,'M2 16Q3 13 8 9l6-5q2-1.5 4 0l6 5q5 4 6 7-1 2-3 1H5q-2 1-3-1z');k.P('#5a3a28','M12 30v-6a4 4 0 0 1 8 0v6z')});
icon('barn',k=>{k.P(RD,'M4 31V14l5-8q7-5 14 0l5 8v17z');k.P('#8a5e3a','M2 15l6-10q8-6 16 0l6 10',3);k.R('#fff3df',10,17,12,14,2);k.L(RD,2.2,11,18,21,30);k.L(RD,2.2,21,18,11,30)});
icon('cactus',k=>{k.L('#4f9a5a',8,16,28,16,8);k.L('#4f9a5a',5.5,16,20,7,19,7,13);k.L('#4f9a5a',5.5,16,17,25,16,25,9);k.L('#7cc27a',2,14.5,26,14.5,9);k.E('#f79cbc',16,4.5,3.4)});
icon('shroom',k=>{k.P('#f6ead2','M12 15h8l2 13q-6 4-12 0z');k.P('#e0604c','M2 17Q4 3 16 3t14 14q-14 5-28 0z');k.E('#fff6e2',10,10,2.6);k.E('#fff6e2',19,7.5,2.2);k.E('#fff6e2',23,13,2)});
icon('crystal',k=>{k.P('#8a7ae0','M12 30L8 14l6-12 6 12-2 16z');k.P('#b8acf7','M14 2l6 12-2 16h-4z');k.P('#6fc6e8','M20 30l-1-10 5-8 5 8-3 10z');k.P('#aee6f7','M24 12l5 8-3 10h-3z')});
icon('chest',k=>{k.P(W1,'M3 14q0-9 8-9h10q8 0 8 9z');k.R(W2,3,14,26,15,3);k.R('#8a5e3a',2,13,28,3,1);k.R(YE,13,11,6,9,2);k.E('#8a5e3a',16,16,1.5)});
icon('map',k=>{k.P('#fbe7c6','M2 7l9-3 10 3 9-3v21l-9 3-10-3-9 3z');k.P('#9bd07a','M2 13q5-3 9 1t10 2v12l-10-3-9 3z');k.P('#7fcbe0','M21 7l9-3v10q-5 3-9 0z');k.L(RD,2,6,22,12,18,17,21,24,14);k.E(RD,24.5,12,2.6)});
icon('coal',k=>{k.E('#4b4e5b',11,20,9,8);k.E('#5b5f6e',21,17,9,9);k.E('#8b90a3',18,12,3,2);k.E('#8b90a3',8,16,2.5,1.7)});
icon('iron',k=>{k.P('#c3cad4','M3 25l4-12q1-2 3-2h12q2 0 3 2l4 12q0 2-2 2H5q-2 0-2-2z');k.P('#eef1f5','M8 13q1-1 2-1h12q1 0 2 1l1.5 4h-19z')});
icon('wheat',k=>{k.L('#d9a53c',2.4,8,31,19,10);[[19,5,-.4],[14,10,-1.2],[23,10,.6],[12,16,-1.2],[20,17,.6],[10,22,-1.1],[17,23,.6]].forEach(([x,y,a])=>k.E('#f7cf5e',x,y,2.7,4.3,a))});
icon('carrot',k=>{k.L(G1,3.5,20,11,25,2);k.L(G2,3.5,21,11,30,7);k.L(G1,3,19,10,19,3);k.P('#ff9440','M4 28q-1-4 5-13 6-8 12-5 4 5-3 11Q9 29 4 28z');k.L('#e67a28',1.6,11,17,14,19);k.L('#e67a28',1.6,9,22,12,24)});
icon('corn',k=>{k.E('#ffd64f',16,13,6.5,12);for(let y=5;y<22;y+=4.5)for(const x of[13,17,20.5])k.E('#f1b730',x-.5,y,1.5,1.7);k.P(G1,'M16 31Q4 27 7 12q7 5 9 19z');k.P(G2,'M16 31q12-4 9-19-7 5-9 19z')});
icon('berry',k=>{k.P('#ee4757','M16 31Q4 24 5 14q2-6 11-5 9-1 11 5 1 10-11 17z');[[11,15],[17,14],[22,17],[13,21],[19,22],[16,26]].forEach(([x,y])=>k.E('#ffe3a0',x,y,1,1.5));k.P(G1,'M16 12q-6 2-9-2 4-2 6-2-1-3 0-5 3 1 3 4 0-3 3-4 1 2 0 5 2 0 6 2-3 4-9 2z')});
icon('pumpkin',k=>{k.E('#f08a2c',8,19,7,10);k.E('#f08a2c',24,19,7,10);k.E('#ffa448',12,19,6,11);k.E('#ffa448',20,19,6,11);k.E('#ffb765',16,19,4.5,11.3);k.L(G1,4,16,9,18,3)});
const sack=(c,d)=>k=>{k.P(c,'M6 28Q3 18 10 11L8 5q8-3 16 0l-2 6q7 7 4 17-2 3-10 3T6 28z');k.L(W1,2.6,10,11,22,11);d(k)};
icon('flour',sack('#fdf6e6',k=>{k.L('#d9a53c',1.6,16,27,16,17);[[13.5,19],[18.5,19],[13.5,23],[18.5,23],[16,16]].forEach(([x,y])=>k.E('#f0bf4a',x,y,1.7,2.2))}));
icon('hen',sack('#f7d36f',k=>{k.E('#fff',16,21,5.5,5);k.E('#ee4757',16,15.5,2.2,1.6);k.E('#4a3226',14,20,1);k.E('#4a3226',18,20,1);k.E('#ff9440',16,22.5,1.7,1.2)}));
icon('cow',sack('#a9d780',k=>{k.E('#fff',16,20,5.5,5.5);k.E('#5a3a28',12.5,17.5,2.5);k.E('#f6b3ae',16,23,4,2.5);k.E('#4a3226',18,19,1);k.E('#4a3226',14,19,1)}));
icon('sheep',sack('#cfe0f2',k=>{for(let i=0;i<8;i++)k.E('#fff',16+Math.cos(i*.785)*5,20+Math.sin(i*.785)*4.5,3);k.E('#f2d6bd',16,21,4,4.5);k.E('#4a3226',14.300,20,.9);k.E('#4a3226',17.700,20,.9);k.E('#d98f86',16,23,1.400,.9)}));
icon('fleece',k=>{for(const[x,y,r]of[[9,20,6],[16,22,7],[23,20,6],[11,13,6],[21,13,6],[16,10,6]])k.E('#e9dfcd',x,y+1,r);for(const[x,y,r]of[[9,19,5.500],[16,20,6.500],[23,19,5.500],[11,12.500,5.500],[21,12.500,5.500],[16,9.500,5.500]])k.E('#fffaf0',x,y,r);k.P('#e0d3bd','M12 16q3-4 7-1t-1 6-6-1',1.500)});
icon('shears',k=>{k.L('#eef1f5',4,8,3,19,20);k.L(ST,4,24,3,13,20);k.P(RD,'M7 25a4 4 0 1 0 8 0a4 4 0 1 0-8 0',3.200);k.P(RD,'M17 25a4 4 0 1 0 8 0a4 4 0 1 0-8 0',3.200);k.E('#8d95a4',16,16,1.800)});
icon('fold',k=>{k.R(W2,4,14,24,16,2);k.R('#5a3a28',8,17,16,13,2);k.P('#e6be5e','M1 16L7 5q9-3 18 0l6 11q-15 3-30 0z');k.L('#c99a3c',1.500,8,8,6,14);k.L('#c99a3c',1.500,16,6,16,15);k.L('#c99a3c',1.500,24,8,26,14);for(const[x,y]of[[13,23],[16,21.500],[19,23],[16,25]])k.E('#fff',x,y,3);k.E('#f2d6bd',16,24,2.500,3)});
icon('pig',k=>{k.P('#ee9a98','M5 12L6 3l9 5zM27 12L26 3l-9 5z');k.E('#f9c0ba',16,17,12.500,11.500);k.E('#ee8f8e',16,20.500,6,4.500);k.E('#b85f62',13.800,20.500,1.200,1.800);k.E('#b85f62',18.200,20.500,1.200,1.800);k.E('#3a2c26',10.500,14,1.600,2);k.E('#3a2c26',21.500,14,1.600,2)});
icon('sty',k=>{k.R('#d08468',4,14,24,16,2);k.P(RD,'M1 16L14 4q2-1.500 4 0l13 12q-1 2.500-4 1L16 8 5 17q-3 1.500-4-1z');k.P('#e0604c','M6 15L16 6l10 9z');k.E('#f9c0ba',16,22,7,6.500);k.P('#ee9a98','M10 18l0-5 5 3zM22 18l0-5-5 3z');k.E('#ee8f8e',16,24,3.500,2.600);k.E('#b85f62',14.800,24,.7,1.100);k.E('#b85f62',17.200,24,.7,1.100);k.E('#3a2c26',13,20.500,1);k.E('#3a2c26',19,20.500,1)});
const teller=k=>{k.E('#c9d0da',16,22,14.500,7);k.E('#f4f6f9',16,21,13.500,6);k.E('#dfe4ea',16,21,9.500,4)};
icon('meat',k=>{k.L('#fff6e6',4,22,9,27,4);k.E('#fff6e6',26,3.500,2.400);k.E('#fff6e6',28.500,6,2.400);k.P('#b9503c','M4 22Q2 12 11 8q9-4 13 2 3 7-3 13-6 6-12 5-4-1-5-6z');k.P('#df7a68','M7 20q-1-7 5-9.500 6-2 8 1.500 2 5-2.500 8.500-4 4-7.500 3-2.500-1-3-3.500z');k.L('#f4b3a4',1.800,10,17,14,13);k.L('#f4b3a4',1.800,13,20,17,15)});
icon('fried',k=>{teller(k);k.P('#ffffff','M7 20q-1-6 6-6 3-3 8 0 6 1 4 6-1 4-6 3-4 3-7 0-5 1-5-3z');k.E('#ffb52e',15.500,18,4.200,3.600);k.E('#ffdc7a',14.300,17,1.400,1)});
icon('ham',k=>{k.P('#d9954e','M3 24q0 5 4 5h18q4 0 4-5z');k.P('#f4a59b','M2 22q3-3 6 0t6 0 6 0 6 0 4 0q1 3-2 3H4q-3 0-2-3z');k.P('#7cc257','M3 20q3-3 6 0t6 0 6 0 7-1q2 3-1 3.500H5q-3 0-2-2.500z');k.P('#e2a055','M3 19Q3 7 16 7t13 12z');k.L('#fbe0ac',2.200,10,13,14,11);k.L('#fbe0ac',2.200,18,11,22,13)});
icon('stew',k=>{k.P('#5b6478','M4 15h24q0 14-9 15h-6Q4 29 4 15z');k.R('#7e8696',1,14,30,4,2);k.E('#a85a2e',16,14,12,4.500);k.E('#ff9440',11,13.500,2.400,1.600);k.E('#ffd05a',17,12.500,1.800,1.300);k.E('#ffd05a',20.500,14.500,1.800,1.300);k.E('#c9695a',15,15.500,2.600,1.600);k.L('#dfe6ec',1.800,12,7,13,3);k.L('#dfe6ec',1.800,19,7,20,3)});
icon('roast',k=>{teller(k);k.P('#8f4a2c','M6 20Q5 9 16 8t11 11q-1 5-10 5T6 20z');k.P('#b8683c','M9 18q0-7 7-7.500T24 17q-1 3-7.500 3T9 18z');k.L('#e8a870',1.800,12,16,15,12.500);k.L('#e8a870',1.800,16,17,19,12.500);k.P('#ff9440','M3 23q3-3 7 0-3 3-7 0zM21 24q4-4 8-1-4 3-8 1z');k.E('#7cc257',12,24,2,1.200);k.E('#7cc257',20,23,1.600,1)});
icon('egg',k=>{k.P('#fff0dc','M16 2q10 8 10 18a10 10.5 0 0 1-20 0Q6 10 16 2z');k.E('#fff',12,14,2.5,4,.3)});
icon('milk',k=>{k.P('#f7fbfe','M9 12q3-2 3-5V5h8v2q0 3 3 5v16q0 3-3 3h-8q-3 0-3-3z');k.R('#6d9fd8',11,1,10,4.5,2);k.R('#6d9fd8',9,18,14,6,0);k.E('#fff',16,21,2)});
icon('bread',k=>{k.P('#e2a055','M2 20Q1 11 9 9h14q8 2 7 11-1 7-6 7H8q-5 0-6-7z');k.L('#fbe0ac',2.6,9,12,12,18);k.L('#fbe0ac',2.6,15,11,18,18);k.L('#fbe0ac',2.6,21,11,24,17)});
const cake=(a,b,top)=>k=>{k.P(a,'M3 15h26v12q0 3-3 3H6q-3 0-3-3z');k.R(b,3,21,26,3,0);k.P(b,'M3 17q0-8 13-8t13 8q-1 4-4 1-2-2-4 1-2 3-5 0-2-3-4 0-3 3-5-1-3-2-4-1z');top(k)};
icon('cake',cake('#e0a266','#fff6e2',k=>{k.P('#ff9440','M13 10l3-8 3 8q-3 2-6 0z');k.L(G1,2,16,3,18,0)}));
icon('jam',cake('#ffe1a6','#ff93a4',k=>{k.P('#ee4757','M16 11q-6-3-4-7 4-2 8 0 2 4-4 7z');k.L(G1,2,14,3,18,3)}));
icon('pie',k=>{k.P('#e2a055','M2 17h28l-4 11q-1 2-3 2H9q-2 0-3-2z');k.P('#f6903a','M4 17q2-7 12-7t12 7z');k.R('#f0bd7a',1,15,30,5,2.5);k.E('#fff',16,9,5,3.5);k.E('#fff',16,6,3,3)});
icon('butter',k=>{k.R(ST,1,25,30,4.5,2.2);k.P('#ffe07a','M5 25V14q0-2 2-3l4-2h14q2 0 2 2v14z');k.P('#fff0b3','M5 14q0-2 2-3l4-2h14q2 0 2 2l-4 3z')});
icon('cheese',k=>{k.P('#ffcb45','M2 18L22 5q8 3 8 11v11q0 2-2 2H4q-2 0-2-2z');k.P('#ffe385','M2 18L22 5q8 3 8 12z');k.E('#e3a02c',9,24,2.8);k.E('#e3a02c',20,22,2.2);k.E('#e3a02c',25,26,1.7)});
icon('coin',k=>{k.E('#ffc638',16,16,14.5);k.E('#ffe07a',16,16,11);k.P('#e39c1e','M16 9q1.5 5 6 6-4.5 1.5-6 8-1.5-6.5-6-8 4.5-1 6-6z')});
icon('star',k=>k.P(YE,'M14.2 2.6q1.8-3 3.6 0l3.4 6.6 7.3 1.2q3.3.8 1.2 3.4l-5.2 5.3 1.2 7.4q.2 3.3-2.9 2.1L16 25.2l-6.8 3.4q-3.1 1.2-2.9-2.1l1.2-7.4-5.2-5.3q-2.1-2.6 1.2-3.4l7.3-1.2z'));
icon('hand',k=>{for(const[x,y]of[[10,6],[15,4],[20,5.5]])k.L('#ffd0a3',4.6,x,y,x+.5,17);k.L('#ffd0a3',4.6,5,15,10,21);k.R('#ffd0a3',7.7,14,17,13,6);k.R('#5fa87a',8.5,25,15,6,3)});
icon('axe',k=>{k.L(W1,4,8,29,21,7);k.P(ST,'M15 4q6-4 9 0 6 1 6 10-6-2-10 0-3-4-5-10z');k.P('#eef1f5','M25 4.5q5 2 5 9.5l-3-.8q0-5-2-8.7z')});
icon('pick',k=>{k.L(W1,4,8,29,19,11);k.P('#c3cad4','M5 8Q18-2 28 8t1 16Q26 14 21 10T5 8z')});
icon('hoe',k=>{k.L(W1,4,6,29,20,7);k.P('#c3cad4','M8 7Q15 1 24 4q3 2 1 5-8-2-12 1l-3 4q-4-3-2-7z')});
icon('can',k=>{k.P('#7fb8d6','M16 12a7 7 0 0 1 13 6',3);k.P('#7fb8d6','M13 20L4 11l3-2 9 6z');k.L('#5f9cc0',4,3,12,8,7);k.R('#8fcbe6',11,13,16,17,5);k.R('#b7e2f3',14,16,4,11,2)});
icon('can2',k=>{k.P('#e39c1e','M16 12a7 7 0 0 1 13 6',3);k.P('#e39c1e','M13 20L4 11l3-2 9 6z');k.L('#e39c1e',4,3,12,8,7);k.R('#ffc638',11,13,16,17,5);k.R('#ffe795',14,16,4,11,2)});
icon('lock',k=>{k.P('#8d95a4','M9 15V11a7 7 0 0 1 14 0v4',4);k.R(YE,5,14,22,16,4);k.E('#7a5236',16,21,2.600);k.L('#7a5236',2.400,16,21,16,25)});
icon('axe2',k=>{k.L(W1,4,8,29,21,7);k.P('#ffc638','M15 4q6-4 9 0 6 1 6 10-6-2-10 0-3-4-5-10z');k.P('#ffe795','M25 4.500q5 2 5 9.500l-3-.8q0-5-2-8.700z')});
icon('pick2',k=>{k.L(W1,4,8,29,19,11);k.P('#ffc638','M5 8Q18-2 28 8t1 16Q26 14 21 10T5 8z')});
icon('hoe2',k=>{k.L(W1,4,6,29,20,7);k.P('#ffc638','M8 7Q15 1 24 4q3 2 1 5-8-2-12 1l-3 4q-4-3-2-7z')});
icon('list2',k=>{k.R('#ffc638',4,3,24,28,4);k.R('#fff6e2',7,7,18,21,2);k.R(RD,11,1,10,6,3);for(const y of[13,18,23]){k.E(G1,11,y,1.800);k.L('#c9a67c',2,15,y,22,y)}});
icon('boots',k=>{for(const x of[2,15]){k.P('#a5573c',`M${x+2} 6h9v14q5 1 5 7v2H${x}V8q0-2 2-2z`);k.R('#ffc638',x,5,12,4,2);k.R('#5a3a28',x,27,16,3,1)}k.P('#fff','M3 14q-4 0-3 5 5 2 6-2z')});
icon('dog',k=>{k.P('#8a5534','M4 7q5-4 8 2l-2 12q-6-1-6-14z');k.P('#8a5534','M28 7q-5-4-8 2l2 12q6-1 6-14z');k.E('#d99a5c',16,15,9.500,10);k.E('#fff3df',16,21,6,5.500);k.E('#4a3226',12,13,1.700,2.200);k.E('#4a3226',20,13,1.700,2.200);k.E('#4a3226',16,18.500,2.600,2);k.P('#f0808a','M14 23h4v3q-2 3-4 0z');k.R(RD,8,27,16,4,2)});
icon('cape',k=>{k.P('#b8324a','M9 6q7 4 14 0 5 12 7 23-14 5-28 0Q4 18 9 6z');k.P('#d9506a','M13 9q-1 10-3 20h5V9z');k.P('#ffc638','M2 26q14 5 28 0l.5 4q-14.500 5-29 0z');k.R('#fff',6,3,20,6,3);k.E('#4a3226',11,6,.9);k.E('#4a3226',21,6,.9);k.E('#ffc638',16,8,2.600)});
icon('goldcow',k=>{k.R(ST,4,27,24,4,1.500);k.E('#ffc638',5,11,4,2.500);k.E('#ffc638',27,11,4,2.500);k.P('#ffe795','M8 8Q6 3 9 2q1 4 4 5zM24 8q2-5-1-6-1 4-4 5z');k.E('#ffc638',16,13,8.500,9);k.E('#ffe795',16,20,7.500,5.500);k.E('#c98a1e',13,20,1.300);k.E('#c98a1e',19,20,1.300);k.E('#4a3226',12.500,11,1.500,2);k.E('#4a3226',19.500,11,1.500,2)});
icon('fountain',k=>{for(const s of[-1,1]){k.P('#8fdcec',`M16 6q${s*8} 0 ${s*10} 14`,2.600);k.P('#c9f1f8',`M16 6q${s*4} 1 ${s*5} 8`,2.200)}k.R(ST,14,8,4,16,1.500);k.E('#dfe3e8',16,15,6.500,2.500);k.E('#62c6dd',16,23,13,4);k.P(ST,'M2 23q14 7 28 0v5q-14 6-28 0z')});
icon('balloon',k=>{k.E(RD,16,11.500,12,11.500);k.E('#fff3df',16,11.500,7.500,11.500);k.E('#4f9fd8',16,11.500,3.500,11.500);k.L('#8a5e3a',1.400,10,21,13,26);k.L('#8a5e3a',1.400,22,21,19,26);k.R('#c98b52',11.500,25,9,6.500,1.500);k.R('#8a5e3a',11,24.500,10,2,1)});
icon('castle',k=>{for(const x of[1,23]){k.R(ST,x,12,8,19,1);k.P('#4f7fc0',`M${x-1} 13l5-9 5 9z`)}k.R('#dfe3e8',9,14,14,17,1);for(const x of[9,14,19])k.R('#dfe3e8',x,11,4,5,1);k.P('#7a5236','M12 31v-7a4 4 0 0 1 8 0v7z');k.L('#7a5236',1.200,16,4,16,12);k.P(RD,'M16 3l7 2.500-7 2.500z');k.R('#4d3a52',4,18,2.500,4,1);k.R('#4d3a52',26,18,2.500,4,1)});
{const wolke=(k,c,y=0)=>{k.E(c,10,17+y,7,6);k.E(c,18,12+y,8,8);k.E(c,24,18+y,6,5.500);k.R(c,6,16+y,22,7.500,3.700)},GR='#b9c6d2';
icon('wSun',k=>{for(let i=0;i<8;i++){const a=i*.785;k.L('#ffb52e',3,16+Math.cos(a)*11,16+Math.sin(a)*11,16+Math.cos(a)*14,16+Math.sin(a)*14)}k.E('#ffcf4a',16,16,8.500)});
icon('wMoon',k=>{k.P('#f4efd2','M19 3a13.500 13.500 0 1 0 10 20A12 12 0 0 1 19 3z');k.E('#fff',26,8,1.600);k.E('#fff',29,15,1.100)});
icon('wCloud',k=>{k.E('#ffcf4a',23,10,6.500);wolke(k,'#ffffff',4)});
icon('wFog',k=>{wolke(k,GR,-3);k.L('#dfe6ec',3,5,25,24,25);k.L('#dfe6ec',3,9,30,28,30)});
icon('wDriz',k=>{wolke(k,GR,-3);for(const x of[10,18,25])k.L('#5aaee0',2.600,x,26,x-.8,28.500)});
icon('wRain',k=>{wolke(k,'#94a5b5',-3);for(const[x,y]of[[8,25],[14,27],[20,25],[26,27]])k.L('#3f97d6',2.800,x,y,x-1.800,y+4)});
icon('wSnow',k=>{wolke(k,GR,-3);for(const[x,y]of[[8,26],[15,29],[21,25],[27,29]])k.E('#ffffff',x,y,2.300)});
icon('wSand',k=>{k.P('#d9a54e','M3 9h17q5 0 5-3.500T21 2',3.400);k.P('#c98f3a','M3 16h22q5 0 5 4t-5 4',3.400);k.P('#e6bd72','M3 23h12q4 0 4 3.500T15 30',3.400)});}
icon('book',k=>{k.P('#b8463a','M3 7q0-3 3-3h20q3 0 3 3v20q0 3-3 3H6q-3 0-3-3z');k.P('#fff6e2','M5 6q6-1 10.5 2v19Q11 24 5 25zM27 6q-6-1-10.5 2v19q4.500-3 10.500-2z');k.P(YE,'M22 10l1.300 2.700 3 .4-2.200 2 .6 3-2.700-1.500-2.700 1.500.6-3-2.200-2 3-.4z');for(const y of[12,16,20])k.L('#c9a67c',1.800,8,y,13,y+.8)});
icon('well',k=>{k.L(W1,3,7,14,7,22);k.L(W1,3,25,14,25,22);k.P(RD,'M16 1L31 12q-1 3-4 3H5q-3 0-4-3z');k.L('#e3c78d',1.800,16,15,16,20);k.R('#8fcbe6',7,20,18,4,2);k.R(ST,4,22,24,9,3);for(const[x,y]of[[8,25],[15,25],[22,25],[11,28.500],[19,28.500]])k.R('#a9b0bc',x,y,4.500,1.800,.9)});
icon('glasshouse',k=>{k.P('#bfe8f5','M3 29V13L16 3l13 10v16z');k.E('#6db84a',10,24,4,5);k.E('#6db84a',22,24,4,5);k.E(RD,9,22,1.500);k.E('#ffa448',22,23,2.200);for(const x of[3,16,29])k.L('#fff',2.400,x,x===16?4:13,x,29);k.L('#fff',2.400,3,13,16,3);k.L('#fff',2.400,16,3,29,13);k.L('#fff',2,3,14,29,14);k.R('#c4714f',2,27,28,4,1)});
icon('tower',k=>{k.P(RD,'M16 1l12 9H4z');k.L(W1,2.200,7,10,7,15);k.L(W1,2.200,25,10,25,15);k.R(W2,4,13,24,4,1.500);k.L(W1,2.600,9,17,7,27);k.L(W1,2.600,23,17,25,27);k.L(W2,2,9,18,24,26);k.L(W2,2,23,18,8,26);k.R(ST,4,25,24,6,2)});
icon('gnome',k=>{k.P(RD,'M16 0Q24 9 24 14H8Q8 9 16 0z');k.R('#4f86c8',7,20,18,10,5);k.E('#ffd0a3',16,16,7,5);k.P('#fff','M9 16q7 4 14 0 0 11-7 12-7-1-7-12z');k.E('#f0a07c',16,17,2.200)});
icon('sun',k=>{k.L(G1,3,16,15,16,31);k.E(G2,11,26,4,2);k.E(G2,21,24,4,2);for(let i=0;i<10;i++){const a=i*.628;k.E(i%2?'#ffb21f':'#ffcb3d',16+Math.cos(a)*7.500,12+Math.sin(a)*7.500,4)}k.E('#7a4a28',16,12,5.500)});
icon('goldhen',k=>{k.R(ST,6,26,20,5,2);k.P('#ffc638','M4 12q5 2 8 3 1-10 8-11 6 0 6 7l3 2-3 2q1 11-10 11Q5 25 4 12z');k.P('#ffe795','M10 16q5 1 9 0-1 6-5 6t-4-6z');k.E('#e8485a',19,3.500,2.500,2);k.E('#4a3226',22,9,1.300)});
{const hut=(n,f)=>icon('hat_'+n,f),krempe=(k,c,d)=>{k.E(c,16,22,15,5);k.P(d,'M6 21Q6 7 16 7t10 14q-10 4-20 0z')};
hut('straw',k=>{krempe(k,'#f0c65a','#f7d47a');k.P('#ee7a5f','M6 21l.5-4q9.500 4 19 0l.5 4q-10 4-20 0z')});hut('gold',k=>{krempe(k,'#ffc638','#ffe27a');k.P('#fff','M6 21l.5-4q9.500 4 19 0l.5 4q-10 4-20 0z');k.E('#e8485a',16,20,2.400)});
hut('wreath',k=>{for(let i=0;i<10;i++){const a=i*.628+.3;k.E(G1,16+Math.cos(a)*11,17+Math.sin(a)*8,3.500,2.500)}for(let i=0;i<8;i++){const a=i*.785;k.E(['#ee5a4a','#ffcb3d','#f79cbc','#fff'][i%4],16+Math.cos(a)*11,17+Math.sin(a)*8,3.200)}});
hut('chef',k=>{k.E('#fff',9,11,7);k.E('#fff',23,11,7);k.E('#fff',16,8,7);k.R('#fff',8,12,16,16,2);k.R('#e6ded0',7,24,18,5,2)});
hut('miner',k=>{k.P('#ffc638','M4 23Q4 7 16 7t12 16z');k.R('#f0b020',14,6,4,16,2);k.R('#f0b020',1,21,30,5,2.500);k.E('#6d7a94',16,15,5);k.E('#fffbe0',16,15,3.300)});
hut('crown',k=>{k.P('#ffc638','M4 27L2 9l8 7 6-12 6 12 8-7-2 18z');k.R('#e39c1e',4,24,24,4,1.500);k.E('#e8485a',16,20,2.400);k.E('#5b8fd0',9,21,1.800);k.E('#58b84f',23,21,1.800)});
hut('wizard',k=>{k.E('#5a4a9e',16,26,15,4.500);k.P('#6f5cc0','M7 25Q13 14 14 2q9 8 11 23-9 4-18 0z');k.P(YE,'M7.500 24l1-3q8 3 15.500 0l1 3q-9 4-17.500 0z');k.E('#ffe07a',16,14,1.700);k.E('#ffe07a',19,18,1.200)})}
icon('hammer',k=>{k.L(W1,4.5,7,29,18,13);k.P('#c3cad4','M9 8q7-7 14-4l7 8q1 3-2 5l-4 1-3-5-6 1z')});
icon('box',k=>{k.R(W1,2,8,28,21,5);k.R(W2,2,8,28,9,5);k.R('#8a5e3a',2,16,28,2.5,0);k.R(YE,13,13,6,8,2.5)});
icon('list',k=>{k.R('#fff6e2',5,4,22,26,4);k.R(RD,11,1,10,6,3);for(const y of[12,18,24]){k.E(G1,10,y,2);k.L('#c9a67c',2.2,15,y,22,y)}});
icon('shop',k=>{k.R(W2,4,14,24,16,3);k.R('#5a3a28',17,19,7,11,3);k.R('#bfe8f5',7,18,7,6,2);for(let i=0;i<4;i++)k.P(i%2?'#fff':RD,`M${2+i*7} 3h7v11a3.5 3.5 0 0 1-7 0z`)});
icon('gear',k=>{for(let i=0;i<4;i++){const a=i*.785;k.L(ST,6,16-Math.cos(a)*12,16-Math.sin(a)*12,16+Math.cos(a)*12,16+Math.sin(a)*12)}k.E(ST,16,16,11);k.E('#7a5236',16,16,4.5)});
icon('table',k=>{k.L(W1,3.5,7,14,6,28);k.L(W1,3.5,25,14,26,28);k.E(W2,16,12,15,5.5)});
icon('chair',k=>{k.L(W1,3,9,20,8,30);k.L(W1,3,23,20,24,30);k.R(W2,8,2,16,15,6);k.R(RD,6,16,20,6,3)});
icon('bed2',k=>{k.R(W1,1,8,5,22,2.5);k.R(W1,26,15,5,15,2.5);k.R('#ea8a78',5,17,22,9,4);k.R('#fdf8ee',6,12,11,8,4);k.E(YE,20,21,2)});
icon('rug',k=>{k.E('#5f93c7',16,17,15,10);k.E('#fbe3a6',16,17,11.5,7);k.E('#ea8a78',16,17,7,4)});
icon('shelf',k=>{k.R(W1,3,2,26,28,3);k.R('#8a5e3a',6,5,20,10,1);k.R('#8a5e3a',6,18,20,9,1);['#e0705a','#6d9fd8',YE,'#7dc052'].forEach((c,i)=>{k.R(c,7+i*4.7,6+i%2,4,9-i%2,1);k.R(c,20-i*4.7+1,19+i%2,4,8-i%2,1)})});
icon('stove',k=>{k.R('#6f7685',21,1,5,9,2);k.R('#7e8696',4,9,24,21,4);k.R(ST,2,7,28,5,2.5);k.R('#3b2b26',9,16,14,10,4);k.P('#ff9a45','M12 26q0-5 4-8 4 3 4 8z')});
icon('barrel',k=>{k.P(W2,'M8 3h16q7 13 0 26H8Q1 16 8 3z');k.L('#7e8696',2.6,7,9,25,9);k.L('#7e8696',2.6,7,23,25,23);k.L(W1,1.5,13,4,11,16,13,28);k.L(W1,1.5,19,4,21,16,19,28)});
icon('hearth',k=>{k.R('#c5cad2',4,6,24,24,4);k.R(W1,1,4,30,5.5,2.7);k.P('#3b2b26','M9 30V20a7 7 0 0 1 14 0v10z');k.P('#ff9a45','M11 30q0-6 5-11 5 5 5 11z');k.P(YE,'M14 30q0-3 2-5 2 2 2 5z')});
icon('pot',k=>{k.E(G1,16,10,10,8.5);k.E(G2,12,7,4.5,3.5);k.E('#ff93a4',21,8,3);k.P('#d98a63','M7 17h18l-3 12q-1 2-3 2h-6q-2 0-3-2z');k.R('#e8a07c',6,16,20,4.5,2)});
icon('pic',k=>{k.R(YE,2,4,28,24,4);k.R('#a9dcee',5.5,7.5,21,17,2);k.P(G1,'M5.5 22q7-8 12-1 4-4 9-1v4.5h-21z');k.E('#fff1c4',21,12,2.5)});
icon('house',k=>{k.R('#fbe7c6',5,14,22,16,3);k.P(RD,'M1.5 17Q3 13 13 4.5q3-2.5 6 0Q29 13 30.5 17q-1 3-4 1L16 8.5 5.5 18q-3 2-4-1z');k.P(RD,'M5 15L16 5l11 10z');k.P(W1,'M9 30v-7a3.5 3.5 0 0 1 7 0v7z');k.R('#8fcbe6',19,19,5,5,1.5)});
icon('eye',k=>{k.P('#fff','M1 16Q8 6 16 6t15 10Q24 26 16 26T1 16z');k.E('#5fa87a',16,16,7);k.E('#4a3226',16,16,3.5);k.E('#fff',18.5,13.5,1.7)});
icon('bird',k=>{k.P('#93d36b','M3 20Q8 12 16 15t13 0v11q-6 4-13 1T3 28z');k.P(RD,'M9 14l5-5 5 5z');k.R('#fbe7c6',10.5,13,7,6,1);k.E('#6d9fd8',24,22,3.5,2);k.P('#fff','M21 2v6h3l-4.5 5L15 8h3V2z')});
const plain=(n,d)=>icon(n,k=>k.P('#fff',d,4.2));
plain('turn','M26 16a10 10 0 1 1-4-8M22 2v7h-7');plain('undo','M10 5L4 12l7 6M5 12h14a7 7 0 0 1 0 15h-7');plain('jump','M16 28V6M7 14l9-9 9 9');
