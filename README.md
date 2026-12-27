# Blockhof

Ein gemütliches Handyspiel: frei bauen mit Blöcken, einen Hof führen, Tiere halten, Aufträge erfüllen und eine offene Welt entdecken.

- Für das Handy gemacht, im Querformat
- Der Spielstand liegt nur im Browser des jeweiligen Handys

## Aufbau

Reines HTML, CSS und JavaScript, ohne Installation oder Build-Schritt.

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Seite und Aussehen |
| `js/data.js` | Alle Spielwerte (Preise, Rezepte, Level, Aufgaben) |
| `js/textures.js`, `js/models.js` | Oberflächen, Symbole und 3D-Formen |
| `js/world.js`, `js/explore.js` | Weltaufbau, Licht, Nachladen, Karte |
| `js/magic.js` | Magische Höhlen: Aufbau, Licht, Glitzerbäume, Pilze und Hängepflanzen |
| `js/game.js`, `js/fp.js` | Spielregeln, Steuerung, Ich-Perspektive |
| `js/animals.js`, `js/bees.js`, `js/birds.js` | Tiere, Bienen, Vögel (nur Zierde) |
| `js/sky.js` | Tag und Nacht, Himmel, Wetter |
| `js/tasks.js` | Aufgabenbuch, Tagesaufgaben, große Projekte, Belohnungen |
| `js/dschungel.js`, `js/dschungelbau.js`, `js/dschungeltiere.js` | Dschungelinsel ab Level 30: Gelände, Riesenbäume, Lianen, Überfahrt, Tiere |
| `js/figur.js` | Die eigene Figur (Mann, Frau, Katze) und ihre Auswahl |
| `js/affe.js` | Affen und der Affe als Begleiter |
| `js/ui.js` | Menüs und Fenster |

Bei jeder Änderung die Zahl hinter `?v=` in `index.html` erhöhen, damit Browser alle Dateien zusammen neu laden.

Block-Nummern in `js/data.js` nie ändern, sonst passen alte Spielstände nicht mehr.

Lokal starten: `python3 -m http.server` im Projektordner, dann `http://localhost:8000` öffnen.
