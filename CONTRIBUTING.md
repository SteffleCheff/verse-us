# Mitmachen

Damit neue Spiele zu Verse Us passen und in der Bibel stimmen, gelten für jede Änderung diese Regeln.

## Anfangen

1. Das Spiel starten: siehe [README](README.md#starten).
2. Einen eigenen Branch anlegen, zum Beispiel `git switch -c jona`.
3. Ein neues Spiel anlegen: `npm run new-mission -- 22 jona`. Es liegt danach in `src/missions/jona`. Die Nummer muss frei sein. Wie es weitergeht, steht in [Ein neues Spiel bauen](docs/NEUE-MISSION.md).

## Fakten

- Nur aus der Neuen-Welt-Übersetzung (Studienbibel), von jw.org oder wol.jw.org. Die Quelle steht im Pull Request.
- Eigene, einfache Sätze schreiben. Keine Texte, Bilder oder Musik von dort kopieren.
- Was für das Spiel erfunden ist, steht in `mission.json` unter `inventedForGameplay`.

## Spiele

- Ein Stick und zwei Knöpfe reichen.
- Man erkennt die Geschichte sofort: am Titel, am Bild und am ersten Text.
- Das Spielen selbst zeigt etwas aus der Geschichte. Die Kinder lernen dabei etwas.
- Jedes Spiel geht zu Ende, auch wenn niemand mehr spielt.

## Stil

- Alle Bilder sind so einfach und grob wie die kleinen Menschen im Spiel: wenige Farben, keine feinen Schatten. Mehr dazu in [Bilder](docs/BILDER.md) und [Stil](docs/STYLE.md).
- Alle Texte gibt es in fünf Sprachen: Deutsch, Englisch, Italienisch, Spanisch und Russisch.
- Fremde Bilder, Schriften und Töne nur mit passender Lizenz. Sie kommen in die [Credits](CREDITS.md).

## Pull Requests

1. Ein Spiel oder eine Korrektur je Pull Request.
2. Vorher `npm run check` ausführen. Es muss ohne Fehler durchlaufen.
3. In der Beschreibung steht, was sich ändert, und bei Geschichten die Quelle. Ein Bild vom Spiel hilft beim Ansehen.
4. Niemand schiebt direkt nach `main`. Jeder Pull Request braucht eine Freigabe. Nach einer weiteren Änderung ist eine neue Freigabe nötig.
