# Verse Us

Ein Pixel-Art-Spiel mit kleinen Bibel-Abenteuern für Kinder. Alles lässt sich mit einem Stick und zwei Knöpfen spielen.

## Starten

1. [Node.js](https://nodejs.org) installieren (Version 22.18 oder neuer).
2. In diesem Ordner: `npm install`
3. `npm run dev` und die angezeigte Adresse im Browser öffnen.

| Aktion | Tastatur | Gamepad |
|---|---|---|
| Stick | Pfeiltasten oder WASD | Steuerkreuz oder linker Stick |
| A | Leertaste oder Enter | Knopf 0 |
| B | X oder Rücktaste | Knopf 1 |
| Pause | P, oder A und B 1,5 Sekunden halten | Start |

## Extras

| Extra | Wie es geht |
|---|---|
| Menü für Helfer | auf dem Titelbild A und B 5 Sekunden halten: Lautstärke, Sprache, welche Spiele zu sehen sind, größere Schrift, langsamer spielen, Bestenliste löschen |
| Bestenliste | nach jedem Spiel. Das Kind wählt ein Tier statt eines Namens und sieht seinen Platz. In der Übersicht den Stick nach oben |
| Zu zweit | in der Vorführung den Stick nach unten: Ein Kind hat den Stick, das andere die Knöpfe. Bei den Spielen, in denen beide immer etwas zu tun haben (`"forTwo": true` in `mission.json`) |
| Vorführungen | wenn auf dem Titelbild 25 Sekunden niemand drückt, zeigt sich irgendein Spiel. Nach einer Minute ohne Eingabe geht jeder Bildschirm zurück zum Titel |
| Karte | nach „Wusstest du?“ zeigt eine Karte, wo die Geschichte war. Ist die genaue Stelle nicht bekannt, steht das dabei. Geschichten ohne bekannten Ort haben keine Karte. Orte: `src/extras/map/places.json` |
| Jubel | nach einem Spiel kommen seine Figuren zu den Sternen und freuen sich mit |
| Parade | wenn auf dem Titelbild niemand drückt, laufen nach 6 Sekunden Figuren aus den Spielen vorbei |
| Tageszeit | die Landschaft hinter Titel und Übersicht folgt der Uhr des Computers: Morgen, Tag, Abend und Nacht |

Jedes Extra lässt sich in `src/extras/config.json` mit `false` ausschalten.

## Mitmachen

| Befehl | Was er tut |
|---|---|
| `npm run check` | prüft alles; vor jedem Hochladen ausführen. Beim ersten Mal vorher: `npx playwright install chromium` |
| `npm run new-mission -- 14 jona` | legt ein neues Spiel mit Nummer und Name an |
| `npm run story` | zeigt alle Texte und Bibelstellen auf einer Seite, zum Vergleichen mit der Bibel |
| `npm run voice` | listet die Sätze auf, die noch jemand einsprechen kann |
| `npm run art` | zeigt, welche Bilder fertig sind oder fehlen |
| `npm run paint` | malt die eigenen Bilder neu |
| `npm run build` | macht die Version für Browser oder Automat, im Ordner `dist` |

| Anleitung | Für wen |
|---|---|
| [Regeln zum Mitmachen](CONTRIBUTING.md) | alle, die etwas ändern wollen |
| [Ein neues Spiel bauen](docs/NEUE-MISSION.md) | wer ein Spiel machen, Texte ändern oder prüfen will |
| [Bilder](docs/BILDER.md) | wer ein Bild malen oder ersetzen will |
| [So sieht Verse Us aus](docs/STYLE.md) | Farben, Schrift und Stil |
| [Im Spielautomaten](docs/CABINET.md) | wer einen Automaten baut |

Jedes Spiel liegt in einem eigenen Ordner unter `src/missions`. Solange niemand die Geschichte mit der Bibel verglichen hat, steht „Entwurf“ auf dem Bildschirm.
