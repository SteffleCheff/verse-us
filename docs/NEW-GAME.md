# Ein neues Spiel bauen

Jedes Spiel (im Code „Mission“) liegt in einem eigenen Ordner unter `src/missions`. Für ein neues Spiel änderst du nur Dateien in diesem Ordner.

## 1. Anlegen

```bash
npm run new-mission -- 14 jona
```

Die Zahl ist die Nummer auf der Karte, das Wort ist der Name des Ordners. Danach gibt es schon ein kleines Spiel, das läuft. So siehst du es: `npm run dev` starten und `/?mission=jona` an die Adresse hängen.

## 2. Die Dateien

| Datei | Was darin steht |
|---|---|
| `mission.json` | Nummer, Schwierigkeit, Bibelstelle, Musik, Fakten, was erfunden ist |
| `text.de.json` | alle deutschen Texte; ebenso `text.en.json`, `text.it.json`, `text.es.json`, `text.ru.json` |
| `settings.json` | alle Zahlen zum Einstellen: Tempo, Zeit, Punkte |
| `logic.ts` | die Regeln, ohne Bilder |
| `MissionScene.ts` | die Bilder; sie zeigen nur, was in den Regeln passiert |
| `demo.ts` | spielt das Spiel von allein, für die Vorführung und für die Tests |
| `logic.test.ts` | prüft die Regeln |
| `art/` | die Bilder, siehe [BILDER.md](BILDER.md) |
| `voice/` | gesprochene Sätze, zum Beispiel `intro.de.mp3` |

### Wichtige Felder in `mission.json`

- `difficulty`: `leicht`, `mittel` oder `schwer`. Jedes Spiel hat genau eine Stufe.
- `status`: `planned` zeigt „Bald verfügbar“, `playable` macht das Spiel spielbar.
- `music`: `calm`, `run`, `work`, `night`, `menu` oder leer.
- `facts`: Sätze, die nach dem Spiel kommen, jeder mit Bibelstelle. Die Namen der Bibelbücher stehen englisch darin, zum Beispiel `Ruth 2:17`. Das Spiel übersetzt sie.
- `inventedForGameplay`: alles, was nicht in der Bibel steht und nur für das Spiel erfunden ist.
- `storyChecked`: bleibt `false`, bis ein Mensch die Geschichte mit der Bibel verglichen hat. So lange steht „Entwurf“ auf dem Bildschirm.

## 3. Der Ablauf

1. Das Spiel führt sich selbst vor. Man sieht dabei, wie sich Stick und Knöpfe bewegen.
2. Mit A geht es los. Zuerst kommt ein kurzer Text (`intro`). Über der Spielfigur steht, wer man ist: `hero` in den Texten und `get hero()` in `MissionScene.ts`.
3. Das Kind spielt.
4. Am Ende kommt ein Text (`ending`), dann Sterne, dann ein Fakt mit Bibelstelle.

Um die Texte, Sterne, Pause, Ton und Sprachen kümmert sich `src/core`. In `logic.ts` setzt du am Ende nur `state.stars` (1 bis 3), `state.done = true` und rufst `tell(state, 'ending')` auf. Bei weniger als drei Sternen zeigt das Ergebnis den Text `tip`: Schreib dort, wie man mehr Sterne bekommt.

## 4. Regeln, die immer gelten

- Nur ein Stick und zwei Knöpfe. Stick, A und B kommen alle in der Vorführung vor.
- Man erkennt die Geschichte sofort: Die Person oder das Ereignis steht im Titel, der Anfangstext sagt, was man tut und warum.
- Das Spielen selbst zeigt etwas aus der Geschichte, zum Beispiel wie mühsam das Suchen war. Ein Geschicklichkeitsspiel ohne Bezug gehört nicht hinein.
- Jedes Spiel geht von allein zu Ende, auch wenn niemand mehr spielt.
- Alle Bilder sind so einfach wie die kleinen Figuren im Spiel: wenige Farben, keine feinen Schatten, ein Bildpunkt ist immer gleich groß.
- Nur schwere Spiele kann man verlieren, nach drei Fehlern (`mistake(state)`). Die Texte `lost.title` und `lost` sagen, wie es wirklich war. Bei den anderen geht es nach einem Fehler ein kleines Stück zurück.
- Leichte Spiele haben keine Uhr und gehen auch ohne Lesen.
- Alles, was in der Bibel steht, stimmt. Vergleiche mit der Neuen-Welt-Übersetzung. Erfundenes kommt auf die Liste `inventedForGameplay`.
- Jehova und Jesus sind nie Spielfiguren und bekommen keine erfundenen Worte. Gott wird nicht gezeichnet, auch keine Hand und kein Gesicht.
- Keine Verse abschreiben, sondern eigene, einfache Sätze. Nichts aus jw.org oder wol.jw.org kopieren.
- Kein Blut, kein Töten im Bild.

## 5. Prüfen

```bash
npm run check
```

Die Tests lassen `demo.ts` das ganze Spiel fünfmal spielen. Sie melden, wenn es nicht zu Ende geht, zu kurz oder zu lang ist (20 Sekunden bis 3,5 Minuten), oder wenn ein Text fehlt.

`npm run story` schreibt alle Texte und Bibelstellen auf eine Seite. Damit vergleicht jemand die Geschichte mit der Bibel. Stimmt alles, setzt diese Person `storyChecked` auf `true`.

## 6. Eine Übersetzung prüfen

`npm run story -- it` zeigt Italienisch neben Deutsch (`en`, `es` und `ru` gehen genauso). Wenn jemand mit dieser Muttersprache alles gelesen und verbessert hat, setzt er `translationChecked` in der Textdatei auf `true`.
