# Bilder hinzufügen oder ersetzen

Jedes Bild ist eine PNG-Datei. Zum Ersetzen reicht es, die Datei mit demselben Namen zu überschreiben. Am Code ändert sich nichts. Fehlt eine Karte, zeigt das Spiel „Bild folgt“.

## Die Karte eines Spiels

- Datei: `src/missions/<name>/art/card.png`
- Größe: **156 × 74** Pixel. Größere Bilder im gleichen Verhältnis gehen auch. Sehr große macht `npm run art` kleiner.
- Bewegte Karte: mehrere Bilder untereinander in einer Datei, zum Beispiel vier Bilder = 156 × 296.
- Die wichtigste Figur ist groß, unten abgeschnitten, und schaut freundlich.

## Bilder im Spiel

| Bild | Größe |
|---|---|
| Hintergrund | 480 × 270, im Spiel doppelt so groß |
| Mensch | 24 × 34 für jedes Einzelbild |
| Tier | je nach Tier; die Größe steht im Dateinamen |

Eine Datei mit mehreren Einzelbildern heißt `name.BREITExHÖHE.png`, zum Beispiel `ruth.24x34.png`. Die Einzelbilder stehen nebeneinander.

Die Reihenfolge bei Menschen:

| Nummer | Bewegung |
|---|---|
| 0 bis 1 | stehen |
| 2 bis 5 | gehen |
| 6 bis 8 | bücken und aufheben |
| 9 | Arm heben |
| 10 | Hand am Mund |
| 11 | knien |

Bei Tieren: 0 bis 1 stehen, 2 bis 5 gehen. Alle schauen nach rechts, das Spiel dreht sie selbst um.

## Woher die jetzigen Bilder kommen

Fast alle Bilder malt ein Programm: `tools/paint`. Nach einer Änderung dort malt `npm run paint` alles neu. Karten von Spielen mit `"artStatus": "final"` bleiben dabei, wie sie sind. **Achtung:** Alle anderen Bilder überschreibt der Befehl. Wer ein Bild im Spiel ersetzt, löscht deshalb den passenden Teil in `tools/paint/<name>.ts`.

## Danach

1. `npm run art` zeigt, welche Bilder fertig, gezeichnet oder noch offen sind.
2. In `mission.json` steht bei `artStatus`: `missing`, `drawn` (erste Fassung) oder `final`.
3. Ein Mensch vergleicht das Bild mit der Bibel und setzt dann `artChecked` auf `true`. Stimmen Kleidung, Ort, Zahl der Personen und das, was sie tun?
4. Kommt das Bild von einer KI oder von jemand anderem? Dann gehört es in `CREDITS.md`, mit Herkunft und Lizenz.

Wie die Bilder aussehen sollen, steht in [STYLE.md](STYLE.md).
