// Blockhof – alle Spielwerte an einem Ort. Hier lässt sich das Balancing ändern.
const N = 208, OFF = 80, H = 32, DEEP = 12, P = 16, WATER = 7;   // Weltbreite, Abstand der alten Insel zum Weltrand, Höhe, Schichten unter Null (y läuft von -DEEP bis H-1), Größe eines Landstücks, Wasserhöhe

// Block-Nummern (nie umnummerieren: Spielstände hängen daran)
const B = { air:0, grass:1, dirt:2, stone:3, sand:4, water:5, log:6, leaves:7, plank:8, farm:9, cobble:10, glass:11,
  brick:12, straw:13, coal:14, iron:15, bed:16, plaster:17, tree:18, path:19, bench:20, mill:21, oven:22, dairy:23,
  coop:24, barn:25, fence:26, lamp:27, door:28, doorTop:29, tuft:30, flower:31, flowerY:32, roof:33, wool:34,
  table:35, chair:36, bed2:37, shelf:38, rug:39, stove:40, barrel:41, hearth:42, pot:43, pic:44,
  orbUp:45, orbE:46, orbW:47, orbS:48, orbN:49,
  flowerB:50, lampR:51, lampB:57, lampG:63, lampV:69,
  roseR:75, roseP:76, roseW:77, roseY:78, roseK:79,
  snow:80, cactus:81, shroom:82, crystal:83, chest:84, lampP:85, lampW:91, lampK:97, gate:103, hemp:104, part:105, well:106, glasshouse:107, tower:108, gnome:109, sun:110, goldhen:111, gold:112, goldcow:113, fountain:114, balloon:115, castle:116, fold:117, woolW:118, woolR:119, woolY:120, sty:121, hive:122, diamond:123,
  moss:124, gwood:125, gstem:126, gtWillow:127, gtCrystal:128, gtRainbow:129, gtSpiral:130, gtStar:131, gtMush:132, gtTier:133, gtPalm:134, mFern:135, mBell:136, mSpiral:137, mCoral:138, mPuff:139, mStar:140, mGrass:141, sBlue:142, sPink:143, sRing:144, hVine:145, hBell:146, hStar:147, hMoss:148, hFruit:149, hJelly:150, lithium:151, scare:152,
  blueb:153, raspb:154, bushB:155, bushR:156, cep:157, chant:158, rock:159, logX:160, logZ:161, stump:162, ice:163, icec:164, icep:165, icev:166, iceg:167, icey:168, klar:169, rsand:170, sstein:171, glyph:172, knoch:173, bamb:174, bambw:175, rotw:176, dach:177, iris:178, serose:179, leuchtp:180, amethyst:181, rosenq:182, citrin:183, zkO:184, zkW:185, zkG:186, kranz:187, strauss:188,
  orchP:189, orchW:190, orchB:191, hibis:192, strel:193, helik:194, blatt:195, farn:196, schnapp:197, kanne:198, mstein:199, goldaffe:200 };   // Dschungel: Orchideen, Hibiskus, Strelitzie, Helikonie, Riesenblatt, Farn, fleischfressende Pflanzen, moosiger Tempelstein, goldener Affe. Davor   // Tiefer Wald: Beerensträucher (voll, leer), Waldpilze, Felsbrocken, liegende Stämme, Baumstumpf. Schneeberge: Eis, leuchtende Eiskristalle (blau, rosa, violett, grün, gold), hartes klares Eis. Goldwüste: roter Sandstein, Tempelstein, leuchtendes Wandbild, unsichtbarer harter Block (alte Knochen, alte Pfosten). Kirschblütental: Bambusrohr, Bambuswand, altes rotes Holz, alte Dachziegel
//   // ab hier: magische Höhlen   // Kugeln belegen wieder je 6 Nummern, bis 102
//   // bunte Kugeln belegen je 6 Nummern (51 bis 74), Reihenfolge wie bei ORB
// Leuchtkugeln: lamp am Boden, orbUp an der Decke, die übrigen an Wänden

// Gegenstände: n Name, p Verkaufspreis, b gesetzter Block
const ITEMS = {
  log:{n:'Baumstamm',p:1,b:B.log}, plank:{n:'Bretter',b:B.plank}, dirt:{n:'Erde',b:B.dirt}, sand:{n:'Sand',b:B.sand},
  cobble:{n:'Stein',p:1,b:B.cobble}, straw:{n:'Strohblock',b:B.straw}, fence:{n:'Zaun',b:B.fence}, gate:{n:'Gatter',b:B.gate}, door:{n:'Tür',b:B.door},
  path:{n:'Kiesweg',b:B.path}, glass:{n:'Glas',b:B.glass}, lamp:{n:'Leuchtkugel',b:B.lamp}, lampR:{n:'Rote Leuchtkugel',b:B.lampR}, lampB:{n:'Blaue Leuchtkugel',b:B.lampB},
  lampG:{n:'Grüne Leuchtkugel',b:B.lampG}, lampV:{n:'Lila Leuchtkugel',b:B.lampV},
  lampP:{n:'Rosa Leuchtkugel',b:B.lampP}, lampW:{n:'Weiße Leuchtkugel',b:B.lampW}, lampK:{n:'Regenbogen\u00adkugel',b:B.lampK}, brick:{n:'Ziegel',b:B.brick},
  roof:{n:'Dachziegel',b:B.roof}, plaster:{n:'Putz',b:B.plaster}, wool:{n:'Blaue Wolle',b:B.wool}, woolW:{n:'Weiße Wolle',b:B.woolW}, woolR:{n:'Rote Wolle',b:B.woolR}, woolY:{n:'Gelbe Wolle',b:B.woolY},
  sapling:{n:'Setzling'}, flower:{n:'Mohnblume',b:B.flower}, flowerY:{n:'Butterblume',b:B.flowerY}, flowerB:{n:'Kornblume',b:B.flowerB},
  roseR:{n:'Rote Rose',b:B.roseR}, roseP:{n:'Rosa Rose',b:B.roseP}, roseW:{n:'Weiße Rose',b:B.roseW}, roseY:{n:'Gelbe Rose',b:B.roseY}, roseK:{n:'Schwarze Rose',b:B.roseK},
  bench:{n:'Werkbank',b:B.bench}, mill:{n:'Mühle',b:B.mill}, oven:{n:'Backofen',b:B.oven}, dairy:{n:'Molkerei',b:B.dairy},
  coop:{n:'Hühnerstall',b:B.coop}, barn:{n:'Kuhstall',b:B.barn}, fold:{n:'Schafstall',b:B.fold}, sty:{n:'Schweinestall',b:B.sty}, hive:{n:'Bienenstock',b:B.hive}, well:{n:'Brunnen',b:B.well}, glasshouse:{n:'Gewächshaus',b:B.glasshouse}, tower:{n:'Aussichtsturm',b:B.tower},
  gnome:{n:'Gartenzwerg',b:B.gnome}, sun:{n:'Sonnenblume',b:B.sun}, scare:{n:'Vogel\u00adscheuche',b:B.scare}, goldhen:{n:'Goldenes Huhn',b:B.goldhen}, gold:{n:'Goldblock',b:B.gold}, goldcow:{n:'Goldene Kuh',b:B.goldcow},
  fountain:{n:'Springbrunnen',b:B.fountain}, balloon:{n:'Heißluft\u00adballon',b:B.balloon}, castle:{n:'Burg',b:B.castle},
  table:{n:'Tisch',b:B.table}, chair:{n:'Stuhl',b:B.chair}, bed2:{n:'Bett',b:B.bed2}, rug:{n:'Teppich',b:B.rug}, shelf:{n:'Regal',b:B.shelf},
  stove:{n:'Herd',b:B.stove}, barrel:{n:'Fass',b:B.barrel}, pot:{n:'Blumentopf',b:B.pot}, hearth:{n:'Kamin',b:B.hearth}, pic:{n:'Bild',b:B.pic},
  snow:{n:'Schnee',b:B.snow}, ice:{n:'Eisblock',p:2,b:B.ice}, icec:{n:'Eiskristall',p:18,b:B.icec}, icep:{n:'Rosa Eiskristall',p:20,b:B.icep}, icev:{n:'Violetter Eiskristall',p:20,b:B.icev}, iceg:{n:'Grüner Eiskristall',p:20,b:B.iceg}, icey:{n:'Goldener Eiskristall',p:22,b:B.icey}, snowb:{n:'Schneeball'}, leuchtp:{n:'Leuchtpilz',p:5,b:B.leuchtp}, amethyst:{n:'Amethyst',p:20,b:B.amethyst}, rosenq:{n:'Rosenquarz',p:20,b:B.rosenq}, citrin:{n:'Citrin',p:22,b:B.citrin}, zkO:{n:'Zierkürbis',p:6,b:B.zkO}, apfel:{n:'Äpfel',p:6}, strauss:{n:'Wiesenblumenstrauß',p:10,b:B.strauss}, zkW:{n:'Weißer Zierkürbis',p:7,b:B.zkW}, zkG:{n:'Grüner Zierkürbis',p:7,b:B.zkG}, kranz:{n:'Laubkranz',p:12,b:B.kranz}, rsand:{n:'Roter Sandstein',p:3,b:B.rsand}, sstein:{n:'Tempelstein',p:4,b:B.sstein}, glyph:{n:'Leuchtendes Wandbild',p:20,b:B.glyph}, dattel:{n:'Datteln',p:6}, kirsch:{n:'Kirschen',p:6}, bambus:{n:'Bambus',p:2,b:B.bambw}, banane:{n:'Bananen',p:7}, kokos:{n:'Kokosnuss',p:9}, orchP:{n:'Lila Orchidee',p:14,b:B.orchP}, orchW:{n:'Weiße Orchidee',p:22,b:B.orchW}, orchB:{n:'Blaue Orchidee',p:80,b:B.orchB}, hibis:{n:'Hibiskus',p:7,b:B.hibis}, strel:{n:'Strelitzie',p:9,b:B.strel}, helik:{n:'Helikonie',p:8,b:B.helik}, blatt:{n:'Riesenblatt',p:3,b:B.blatt}, farn:{n:'Farn',p:2,b:B.farn}, schnapp:{n:'Venusfliegenfalle',p:12,b:B.schnapp}, kanne:{n:'Kannenpflanze',p:12,b:B.kanne}, mstein:{n:'Moosiger Tempelstein',p:4,b:B.mstein}, goldaffe:{n:'Goldener Affe',b:B.goldaffe}, rotw:{n:'Altes rotes Holz',p:3,b:B.rotw}, dach:{n:'Alte Dachziegel',p:3,b:B.dach}, iris:{n:'Schwertlilie',p:4,b:B.iris}, serose:{n:'Seerose',p:5,b:B.serose}, cactus:{n:'Kaktus',p:5,b:B.cactus}, shroom:{n:'Pilz',p:6,b:B.shroom}, crystal:{n:'Kristall',p:30,b:B.crystal}, diamond:{n:'Diamant',p:60,b:B.diamond},
  moss:{n:'Zaubermoos',p:4,b:B.moss}, gwood:{n:'Glitzerholz',p:14,b:B.gwood}, mFern:{n:'Neonfarn',p:8,b:B.mFern}, mBell:{n:'Mondglocke',p:9,b:B.mBell}, mSpiral:{n:'Kringelkraut',p:8,b:B.mSpiral}, mCoral:{n:'Korallenbusch',p:9,b:B.mCoral}, mPuff:{n:'Leuchtpuste',p:8,b:B.mPuff}, mStar:{n:'Sternblume',p:10,b:B.mStar}, mGrass:{n:'Glimmergras',p:6,b:B.mGrass},
  sBlue:{n:'Leuchtpilz',p:9,b:B.sBlue}, sPink:{n:'Zauberhut',p:9,b:B.sPink}, sRing:{n:'Ringelpilz',p:9,b:B.sRing}, hVine:{n:'Leuchtranke',p:9,b:B.hVine}, hBell:{n:'Neonglocken',p:10,b:B.hBell}, hStar:{n:'Sternenschnur',p:12,b:B.hStar}, hMoss:{n:'Zauberbart',p:8,b:B.hMoss}, hFruit:{n:'Lampionfrucht',p:11,b:B.hFruit}, hJelly:{n:'Quallenblume',p:12,b:B.hJelly},
  swordWood:{n:'Holzschwert'}, swordIron:{n:'Eisenschwert'}, swordDia:{n:'Diamant\u00adschwert'},
  fibre:{n:'Hanffasern',p:3}, coal:{n:'Kohle',p:3}, iron:{n:'Eisen',p:8}, lithium:{n:'Lithium',p:20},
  blueb:{n:'Blaubeeren',p:4}, raspb:{n:'Himbeeren',p:5}, cep:{n:'Steinpilz',p:10}, chant:{n:'Pfifferlinge',p:6},
  seed:{n:'Weizensamen',p:1}, kern:{n:'Sonnenblumen\u00adkerne',p:3}, wheat:{n:'Weizen',p:2}, carrot:{n:'Karotte',p:4}, corn:{n:'Mais',p:7}, berry:{n:'Erdbeere',p:10}, pumpkin:{n:'Kürbis',p:14},
  flour:{n:'Mehl',p:5}, hen:{n:'Hühnerfutter',p:4}, cow:{n:'Kuhfutter',p:8}, sheep:{n:'Schaffutter',p:5}, fleece:{n:'Schafwolle',p:16}, meat:{n:'Fleisch',p:22}, honey:{n:'Honig',p:38}, egg:{n:'Ei',p:9}, milk:{n:'Milch',p:18},
  bread:{n:'Brot',p:20}, cake:{n:'Karottenkuchen',p:42}, jam:{n:'Erdbeertorte',p:70}, honeycake:{n:'Honigkuchen',p:95}, pie:{n:'Kürbiskuchen',p:80},
  fried:{n:'Spiegelei',p:24}, ham:{n:'Schinkenbrot',p:62}, stew:{n:'Eintopf',p:68}, roast:{n:'Braten',p:85}, shpan:{n:'Pilzpfanne',p:52}, pancake:{n:'Beeren\u00adpfannkuchen',p:46}, bjam:{n:'Waldbeer\u00admarmelade',p:40},
  butter:{n:'Butter',p:42}, cheese:{n:'Käse',p:60} };

// Pflanzen: s Wachstum in Sekunden, l ab Level
const CROPS = { wheat:{s:25,l:1,xp:2}, carrot:{s:50,l:2,xp:3}, corn:{s:90,l:5,xp:5}, berry:{s:150,l:7,xp:7}, pumpkin:{s:240,l:8,xp:10} };

// Von Hand nur Bretter und Werkbank, alles andere direkt an der Werkbank (w:1). t = Werkzeug mit Stufe
const CRAFT = [
  {c:'Blöcke',o:'plank',q:4,i:{log:1},l:1}, {c:'Blöcke',o:'door',q:1,i:{plank:4},l:1,w:1}, {c:'Blöcke',o:'fence',q:3,i:{plank:2},l:1,w:1},
  {c:'Blöcke',o:'straw',q:2,i:{wheat:3},l:2,w:1}, {c:'Blöcke',o:'path',q:2,i:{cobble:1},l:2,w:1},
  {c:'Blöcke',o:'glass',q:2,i:{sand:2},l:3,w:1}, {c:'Licht',o:'lamp',q:2,i:{glass:1,coal:1},l:3,w:1},
  {c:'Licht',o:'lampR',q:2,i:{lamp:2,flower:1},l:3,w:1}, {c:'Licht',o:'lampB',q:2,i:{lamp:2,flowerB:1},l:3,w:1},
  {c:'Licht',o:'lampP',q:2,i:{lamp:2,roseP:1},l:3,w:1}, {c:'Licht',o:'lampW',q:2,i:{lamp:2,roseW:1},l:3,w:1},
  {c:'Licht',o:'lampK',q:4,i:{lamp:4,roseK:1},l:3,w:1}, {c:'Licht',o:'lampG',q:2,i:{lamp:2,flowerY:1,flowerB:1},l:4,w:1}, {c:'Licht',o:'lampV',q:2,i:{lamp:2,flower:1,flowerB:1},l:4,w:1},
  {c:'Blöcke',o:'brick',q:4,i:{dirt:3,coal:1},l:4,w:1}, {c:'Blöcke',o:'roof',q:4,i:{dirt:3,coal:1},l:5,w:1},
  {c:'Blöcke',o:'woolW',q:4,i:{fleece:1},l:4,w:1}, {c:'Blöcke',o:'wool',q:4,i:{fleece:1,flowerB:1},l:4,w:1}, {c:'Blöcke',o:'woolR',q:4,i:{fleece:1,flower:1},l:4,w:1}, {c:'Blöcke',o:'woolY',q:4,i:{fleece:1,flowerY:1},l:4,w:1},
  {c:'Blöcke',o:'plaster',q:4,i:{sand:2,cobble:1},l:6,w:1},
  {c:'Werkzeug',o:'bench',q:1,i:{plank:8},l:1}, {c:'Hof',o:'mill',q:1,i:{plank:12,cobble:10},l:3,w:1,d:'5 Blöcke hoch, für Mehl und Tierfutter'}, {c:'Hof',o:'coop',q:1,i:{plank:20,wheat:6},l:3,w:1,d:'3 × 2 Felder groß. Zuerst bauen, dann einzäunen, dann Hühner holen'},
  {c:'Hof',o:'fold',q:1,i:{plank:24,straw:8},l:4,w:1,d:'5 × 3 Felder groß. Zuerst bauen, dann einzäunen, dann Schafe holen'}, {c:'Hof',o:'sty',q:1,i:{plank:16,cobble:20,straw:4},l:5,w:1,d:'5 × 3 Felder groß. Zuerst bauen, dann einzäunen, dann Schweine holen'}, {c:'Hof',o:'oven',q:1,i:{cobble:16,coal:3},l:4,w:1}, {c:'Hof',o:'barn',q:1,i:{plank:30,straw:8},l:6,w:1,d:'5 × 4 Felder groß. Zuerst bauen, dann einzäunen, dann Kühe holen'}, {c:'Hof',o:'dairy',q:1,i:{plank:16,iron:4},l:7,w:1,d:'3 × 3 Felder groß, 5 Blöcke hoch. Macht Butter und Käse'},
  {c:'Möbel',o:'table',q:1,i:{plank:4},l:1,w:1}, {c:'Möbel',o:'chair',q:1,i:{plank:2},l:1,w:1},
  {c:'Möbel',o:'bed2',q:1,i:{plank:4,straw:2},l:2,w:1}, {c:'Möbel',o:'rug',q:1,i:{straw:2},l:2,w:1}, {c:'Möbel',o:'shelf',q:1,i:{plank:6},l:3,w:1},
  {c:'Möbel',o:'stove',q:1,i:{cobble:8,coal:1},l:3,w:1,d:'Antippen zum Kochen'}, {c:'Möbel',o:'barrel',q:1,i:{plank:5},l:3,w:1}, {c:'Möbel',o:'hearth',q:1,i:{cobble:10,coal:2},l:4,w:1},
  {c:'Möbel',o:'pic',q:1,i:{plank:2,wheat:2},l:4,w:1}, {c:'Möbel',o:'pot',q:1,i:{dirt:2,sapling:1},l:5,w:1},
  {c:'Waffen',o:'swordWood',q:1,i:{plank:6,log:1},l:2,w:1,d:'Halbes Herz Schaden, hält 20 Schläge'}, {c:'Waffen',o:'swordIron',q:1,i:{iron:4,plank:4},l:10,w:1,d:'1 Herz Schaden, hält 55 Schläge'}, {c:'Waffen',o:'swordDia',q:1,i:{diamond:4,iron:4,plank:4},l:20,w:1,d:'1,5 Herzen Schaden, hält 105 Schläge'},
  {c:'Werkzeug',t:'hoe',v:1,n:'Hacke',i:{plank:4},l:1,w:1,d:'Macht aus Gras einen Acker'},
  {c:'Werkzeug',t:'axe',v:1,n:'Holzaxt',i:{plank:6},l:1,w:1,d:'Fällt Bäume fast doppelt so schnell'},
  {c:'Werkzeug',t:'pick',v:1,n:'Holz\u00adspitzhacke',i:{plank:6,log:2},l:2,w:1,d:'Baut Stein und Kohle ab'},
  {c:'Werkzeug',t:'axe',v:2,n:'Steinaxt',i:{plank:4,cobble:8},l:3,w:1,d:'Schneller, +1 Holz je Baum'},
  {c:'Werkzeug',t:'pick',v:2,n:'Steinspitzhacke',i:{plank:4,cobble:12},l:4,w:1,d:'Baut auch Eisen ab'},
  {c:'Werkzeug',t:'can',v:1,n:'Gießkanne',i:{cobble:6,iron:2},l:5,w:1,d:'Antippen spart 30 % der Wachstumszeit'},
  {c:'Werkzeug',t:'axe',v:3,n:'Eisenaxt',i:{plank:6,iron:5},l:7,w:1,d:'Fällt sofort, +2 Holz je Baum'},
  {c:'Werkzeug',t:'pick',v:3,n:'Eisenspitzhacke',i:{plank:6,iron:6},l:8,w:1,d:'Baut alles blitzschnell ab'},
  {c:'Werkzeug',t:'rope',v:1,n:'Seil',i:{fibre:5},l:1,w:1,d:'Zum Tiere fangen. Hanffasern gibt es von Vogelhanf im Wald.'},
  {c:'Werkzeug',t:'shears',v:1,n:'Schere',i:{iron:2,plank:1},l:4,w:1,d:'Zum Scheren, wenn die Wolle deiner Schafe dick genug ist'},
  {c:'Werkzeug',t:'helm',v:1,n:'Grubenhelm',i:{iron:4,glass:2,coal:2},l:6,w:1,d:'Die Lampe macht unter der Erde und nachts Licht um dich herum. Sie läuft mit Lithium.'},
  {c:'Werkzeug',t:'dshovel',v:1,n:'Diamantschaufel',i:{diamond:3,iron:2,plank:4},l:15,w:1,d:'Löst Bienenstöcke vom Baum. Diamanten gibt es nur tief unter der Erde.'},
  {c:'Blöcke',o:'gate',q:1,i:{plank:4},l:1,w:1} ];

// Maschinen (laufen auch weiter, wenn das Spiel zu ist)
const MAKE = {
  mill:[{o:'flour',q:1,i:{wheat:2},s:10,l:3,xp:2},{o:'hen',q:3,i:{wheat:3},s:12,l:3,xp:2},{o:'sheep',q:3,i:{wheat:2,carrot:1},s:14,l:4,xp:2},{o:'cow',q:2,i:{corn:2,wheat:1},s:20,l:5,xp:3}],
  oven:[{o:'bread',q:1,i:{flour:2},s:25,l:4,xp:6},{o:'cake',q:1,i:{flour:1,carrot:3,egg:1},s:45,l:5,xp:10},{o:'honeycake',q:1,i:{flour:2,honey:1,egg:1},s:70,l:6,xp:18},{o:'jam',q:1,i:{flour:2,berry:2,milk:1},s:80,l:7,xp:16},{o:'pie',q:1,i:{flour:1,pumpkin:2,egg:2},s:100,l:8,xp:20}],
  stove:[{o:'fried',q:1,i:{egg:2},s:15,l:3,xp:4},{o:'bjam',q:1,i:{blueb:3,raspb:3},s:30,l:3,xp:6},{o:'pancake',q:1,i:{flour:1,egg:1,blueb:3},s:30,l:4,xp:7},{o:'shpan',q:1,i:{cep:1,chant:2,egg:1},s:35,l:4,xp:8},{o:'ham',q:1,i:{bread:1,meat:1},s:25,l:5,xp:9},{o:'stew',q:1,i:{meat:1,corn:2,carrot:2},s:50,l:5,xp:11},{o:'roast',q:1,i:{meat:2,carrot:3},s:75,l:5,xp:15}],
  dairy:[{o:'butter',q:1,i:{milk:2},s:40,l:7,xp:9},{o:'cheese',q:1,i:{milk:3},s:75,l:7,xp:14}] };
// life: so viele gespielte Sekunden bleibt ein erwachsenes Tier, dann verpufft es. Schweine gehen mit dem Fleisch. hearts, litter: eigene Werte für Nachwuchs
// Tiere: eat Futter (das erste zählt für Nachwuchs doppelt), s Sekunden bis zum Produkt, room Platz im Gehege, grow Sekunden bis erwachsen
// fluff: so viele Fütterungen, bis das Tier dick genug ist (Schaf: Wolle zum Scheren, Schwein: satt), meter, full, take: Texte dazu, icon: Bild in der Blase. neck, loop, gap: Seil am Hals
const KIND = {
  hen:{n:'Huhn',your:'Dein Huhn',baby:'Ein Küken ist geschlüpft!',out:'egg',eat:[['hen',1],['kern',1],['wheat',1]],s:40,xp:3,room:2,grow:120,h:1.1,run:2.3,stall:'coop',snd:'cluck',life:1800,many:'Hühner',two:'ein zweites Huhn',need:'Ein Huhn braucht 2 Felder.',wild:'Ein wildes Huhn! Mit einem Seil kannst du es fangen.',neck:[.12,.62],loop:.8,gap:1.5,flee:6.5},
  cow:{n:'Kuh',your:'Deine Kuh',baby:'Ein Kälbchen ist geboren!',out:'milk',eat:[['cow',1],['wheat',3]],s:100,xp:6,room:5,grow:240,h:1.75,run:1.7,stall:'barn',snd:'moo',life:3600,many:'Kühe',two:'eine zweite Kuh',need:'Eine Kuh braucht 5 Felder.',wild:'Eine wilde Kuh! Mit einem Seil kannst du sie fangen.',neck:[.62,1],loop:1.25,gap:2.1,flee:6},
  sheep:{n:'Schaf',your:'Dein Schaf',baby:'Ein Lämmchen ist geboren!',out:'fleece',fluff:4,eat:[['sheep',1],['wheat',2]],s:45,xp:3,room:3,grow:180,h:1.4,run:1.9,stall:'fold',snd:'baa',life:2700,many:'Schafe',two:'ein zweites Schaf',need:'Ein Schaf braucht 3 Felder.',wild:'Ein wildes Schaf! Mit einem Seil kannst du es fangen.',neck:[.52,.8],loop:1,gap:1.8,flee:6.2,meter:'Wolle',full:'Dick genug zum Scheren',take:'Scheren',icon:'shears',first:'Lecker! Mit jedem Füttern wird die Wolle dicker und das Schaf runder.'},
  pig:{n:'Schwein',your:'Dein Schwein',baby:'Ein Ferkel ist geboren!',out:'meat',fluff:4,eat:[['carrot',2]],s:45,xp:3,room:3,grow:180,h:1.3,run:1.9,stall:'sty',snd:'oink',hearts:3,litter:2,many:'Schweine',two:'ein zweites Schwein',need:'Ein Schwein braucht 3 Felder.',wild:'Ein wildes Schwein! Mit einem Seil kannst du es fangen.',neck:[.46,.7],loop:1.1,gap:1.8,flee:6.4,meter:'Bauch',full:'Kugelrund und satt',take:'Fleisch holen',icon:'meat',first:'Schmatz! Mit jedem Füttern wird das Schwein runder. Ist es satt, gibt es Fleisch.'} };
const HEARTS = 5, HERD = 30, LEASH = 2;   // Fütterungen bis zum Nachwuchs, höchstens eigene Tiere, Tiere am Seil

const SKILLS = {
  wood:{n:'Holzfäller',d:'+1 Holz je Baum',m:3,ic:'axe'}, green:{n:'Grüner Daumen',d:'Pflanzen wachsen 10 % schneller',m:4,ic:'sapling'},
  luck:{n:'Reiche Ernte',d:'+12 % Chance auf eine Extra-Ernte',m:4,ic:'wheat'}, trade:{n:'Händler',d:'+8 % Münzen für Aufträge und Verkauf',m:4,ic:'coin'},
  hands:{n:'Flinke Hände',d:'Maschinen arbeiten 10 % schneller',m:4,ic:'flour'}, love:{n:'Tierfreund',d:'Tiere liefern 12 % schneller',m:3,ic:'egg'} };

// Zimmer: need Möbel, d Nutzen. Stufe 1 bei passenden Möbeln, Stufe 2 und 3 ab STAR Komfort. PERK = Bonus je Stufe
const PERK=[0,.10,.18,.25], STAR=[0,15,26];
const ROOMTYPE = {
  bed:{n:'Schlafzimmer',ic:'bed2',l:2,need:{bed2:1,rug:1,chair:1},d:'# mehr Erfahrung für alles'},
  kitchen:{n:'Küche',ic:'stove',l:3,need:{stove:1,table:1,shelf:1},d:'Backofen und Herd # schneller'},
  shop:{n:'Werkstatt',ic:'bench',l:3,need:{bench:1,shelf:1,barrel:1},d:'# mehr Blöcke beim Herstellen'},
  pantry:{n:'Vorratskammer',ic:'barrel',l:3,need:{barrel:2,shelf:2},d:'# Chance auf ein Extra-Stück aus jeder Maschine'},
  living:{n:'Wohnzimmer',ic:'hearth',l:4,need:{hearth:1,table:1,chair:2},d:'# mehr Münzen für Aufträge'},
  green:{n:'Pflanzstube',ic:'pot',l:5,need:{pot:3,glass:2},d:'Pflanzen wachsen # schneller'} };
const COMFY = {table:2,chair:1,bed2:4,rug:2,shelf:3,stove:4,barrel:2,hearth:5,pot:2,pic:2,lamp:2,bench:3,oven:3,dairy:3,glass:1}; // höchstens 3 Stück je Sorte zählen

const SHOP = [ {o:'sapling',c:4,l:1}, {o:'wheat',c:3,l:1}, {o:'carrot',c:6,l:2}, {o:'flower',c:5,l:1}, {o:'flowerY',c:5,l:1}, {o:'flowerB',c:5,l:1},
  {o:'roseR',c:12,l:2}, {o:'roseP',c:12,l:2}, {o:'roseW',c:12,l:2}, {o:'roseY',c:12,l:2},
  {o:'corn',c:10,l:5}, {o:'berry',c:14,l:7}, {o:'pumpkin',c:20,l:8}, {o:'wool',c:4,l:4}, {o:'coal',c:8,l:3}, {o:'iron',c:25,l:5},
  {o:'gnome',c:60,l:1,r:12}, {o:'sun',c:30,l:1}, {o:'scare',c:500,l:1,r:45}, {o:'goldhen',c:900,l:1,r:80},
  {o:'gold',c:80,l:1,m:'gold'}, {o:'goldcow',c:5000,l:1,m:'cow'} ];   // r = erst nach dieser Stern-Belohnung, m = erst nach dieser Meisteraufgabe
const LAND = [ [3,120],[4,250],[5,450],[6,700],[7,1000],[8,1400],[9,1900],[10,2500],
  [11,3200],[12,4000],[13,4900],[14,5900],[15,7000] ];  // [Level, Münzen] je weitere Parzelle
const XP = [0,25,60,110,180,270,380,500,650,850,1100,1400];                              // XP von Level n zu n+1

const QUESTS = [
  {t:'Fälle 3 Bäume',h:'Tippe mit der Hand auf einen Baum.',k:'chop',n:3,xp:8,c:5},
  {t:'Stelle 16 Bretter her',h:'Wähle unten „Bauen“ und tippe auf „Herstellen“.',k:'craft:plank',n:16,xp:8,c:5},
  {t:'Stelle eine Werkbank auf',h:'Unter „Bauen“ herstellen, dann auf den Boden tippen.',k:'place:bench',n:1,xp:10,c:10},
  {t:'Baue dein Holzhaus',h:'Rundum Wände, Dach und eine Tür von der Werkbank. Innen mindestens 2×2 Felder und 2 hoch. Form frei!',k:'house',n:1,xp:35,c:40},
  {t:'Baue eine Hacke',h:'Tippe auf deine Werkbank, Bereich „Werkzeug“.',k:'tool:hoe',n:1,xp:6,c:5},
  {t:'Säe 6 Weizen',h:'Unter „Bauen“ auf „Feld“ tippen, dann auf Gras. Oder halten und ziehen für eine ganze Reihe.',k:'sow',n:6,xp:8,c:5},
  {t:'Ernte 6 Weizen',h:'Mit der Hand über reifen Weizen wischen.',k:'harvest',n:6,xp:10,c:10},
  {t:'Liefere einen Auftrag',h:'Öffne „Aufträge“.',k:'order',n:1,xp:12,c:15},
  {t:'Richte ein Schlafzimmer ein',h:'Tippe auf „Häuser“, dann auf „Einrichten“. Nötig: Bett, Teppich und Stuhl.',k:'room:bed',n:1,xp:25,c:30},
  {t:'Baue 12 Stein ab',h:'Spitzhacke herstellen, dann „Abbauen“ am grauen Felsen.',k:'mine:cobble',n:12,xp:15,c:15},
  {t:'Bringe 2 Leuchtkugeln an',h:'Schmilz Sand zu Glas, dann Glas und Kohle zu Leuchtkugeln. Sie halten an Boden, Wand und Decke.',k:'place:lamp',n:2,xp:15,c:20},
  {t:'Stelle eine Mühle auf',h:'Sie macht Mehl und Hühnerfutter.',k:'place:mill',n:1,xp:20,c:20},
  {t:'Geh auf Reisen',h:'Verlasse dein Land und entdecke eine neue Gegend. Die Karte zeigt dir den Weg.',k:'ort',n:1,xp:30,c:30},
  {t:'Baue einen Hühnerstall',h:'An der Werkbank, Bereich „Hof“. Er braucht 3 × 2 freie Felder.',k:'place:coop',n:1,xp:15,c:15},
  {t:'Zäun den Hühnerstall ein',h:'Zaun rundherum und ein Gatter hinein. So groß, wie du möchtest.',k:'pen:hen',n:1,xp:15,c:15},
  {t:'Bring 2 Hühner in dein Gehege',h:'Mach ein Seil aus Hanffasern, Vogelhanf wächst nur im Wald. Fang die Hühner und tippe zu Hause in dein Gehege.',k:'tame:hen',n:2,xp:20,c:20},
  {t:'Sammle 3 Eier',h:'Hühner antippen zum Füttern, warten, wieder antippen.',k:'get:egg',n:3,xp:20,c:20},
  {t:'Backe 2 Brote',h:'Du brauchst einen Backofen und Mehl.',k:'make:bread',n:2,xp:30,c:40},
  {t:'Richte eine Küche ein',h:'Herd, Tisch und Regal in ein eigenes Zimmer. Dann backt der Ofen schneller.',k:'room:kitchen',n:1,xp:35,c:50},
  {t:'Kaufe ein neues Stück Land',h:'Öffne die Karte und tippe auf ein Stück neben deinem.',k:'land',n:1,xp:40,c:0},
  {t:'Baue einen Schafstall',h:'Ab Level 4 an der Werkbank. Er braucht 5 × 3 freie Felder und einen Zaun rundherum.',k:'place:fold',n:1,xp:25,c:25},
  {t:'Bring 2 Schafe in dein Gehege',h:'Schafe leben auf Wiesen und in den Bergen. Fang sie mit dem Seil.',k:'tame:sheep',n:2,xp:35,c:40},
  {t:'Schere ein Schaf',h:'Füttere es, bis die Wolle ganz dick ist. Die Schere machst du an der Werkbank.',k:'shear',n:1,xp:35,c:40},
  {t:'Baue einen Schweinestall',h:'Ab Level 5 an der Werkbank. Er braucht 5 × 3 freie Felder und einen Zaun rundherum.',k:'place:sty',n:1,xp:25,c:25},
  {t:'Bring 2 Schweine in dein Gehege',h:'Schweine leben im Wald. Fang sie mit dem Seil und füttere sie mit Karotten.',k:'tame:pig',n:2,xp:40,c:45},
  {t:'Koche einen Braten',h:'Satte Schweine geben Fleisch und sind dann weg. Zieh vorher Ferkel auf. Kochen kannst du am Herd.',k:'make:roast',n:1,xp:45,c:60},
  {t:'Baue einen Kuhstall',h:'Ab Level 6 an der Werkbank. Er braucht 5 × 4 freie Felder.',k:'place:barn',n:1,xp:30,c:30},
  {t:'Zäun den Kuhstall ein',h:'Zaun rundherum und ein Gatter hinein. Er darf auch ins Gehege der Hühner.',k:'pen:cow',n:1,xp:20,c:20},
  {t:'Bring 2 Kühe in dein Gehege',h:'Kühe leben in der Wildnis. Sie brauchen mehr Platz als Hühner.',k:'tame:cow',n:2,xp:50,c:60},
  {t:'Mach 2 Käse',h:'In der Molkerei, aus je 3 Milch.',k:'make:cheese',n:2,xp:70,c:100},
  {t:'Backe einen Kürbiskuchen',h:'Das Meisterstück im Backofen.',k:'make:pie',n:1,xp:120,c:250},
  {t:'Bringe 4 bunte Leuchtkugeln an',h:'Mische Leuchtkugeln mit Blumen, im Bereich „Licht“. Gelb und Blau ergibt Grün, Rot und Blau ergibt Lila.',k:'place:color',n:4,xp:60,c:80},
  {t:'Finde eine Schwarze Rose',h:'Sie wächst nur tief unter der Erde, höchstens eine je Landstück. Riechst du Rosen, bist du nah dran.',k:'get:roseK',n:1,xp:80,c:150},
  {t:'Finde 3 seltene Schatztruhen',h:'In jeder fernen Gegend ist nur eine versteckt, in einer alten Ruine.',k:'truhe',n:3,xp:90,c:150},
  {t:'Entdecke alle 8 Gegenden',h:'Auf der Karte siehst du, wo du noch nicht warst.',k:'ort',n:8,xp:200,c:400},
  {t:'Finde einen Diamanten',h:'Diamanten gibt es nur tief unter der Erde. Da hilft nur graben.',k:'get:diamond',n:1,xp:150,c:200},
  {t:'Mach eine Diamantschaufel',h:'Ab Level 15 an der Werkbank, aus 3 Diamanten, 2 Eisen und 4 Brettern.',k:'tool:dshovel',n:1,xp:150,c:200},
  {t:'Hol dir einen Bienenstock',h:'Wilde Bienenstöcke hängen an Bäumen, die meisten im Kirschblütental. Nur die Diamantschaufel löst sie.',k:'place:hive',n:1,xp:250,c:400} ];
const FOLK = ['Müllerin Grete','Fischer Ole','Bäcker Anton','Lehrerin Mila','Wirt Hannes','Oma Trude','Schmiedin Ida','Bürgermeister Knut'];
