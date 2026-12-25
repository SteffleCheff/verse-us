# Verse Us im Spielautomaten

Das Spiel braucht einen Bildschirm im Format 16:9, einen Stick, zwei Knöpfe und einen Computer mit Browser. Es lädt nichts aus dem Internet.

An einem echten Automaten hat das noch niemand ausprobiert.

## Stick und Knöpfe

Die meisten Bausätze melden sich am Computer als Gamepad oder als Tastatur. Beides geht. Welche Taste was macht, steht in `src/core/controls.json`:

- Bei `keyboard` stehen Namen von Tasten, zum Beispiel `Space` oder `ArrowLeft`.
- Bei `gamepad` stehen Nummern von Knöpfen. Ist der falsche Knopf belegt, tausche die Nummern bei `a` und `b`.

Eine eigene Pause-Taste ist nicht nötig: A und B zusammen 1,5 Sekunden halten.

## Aufbauen

1. Einmal mit Internet: `npm install` und `npm run build`. Das fertige Spiel liegt danach im Ordner `dist`.
2. Das Spiel starten: `npm run preview`. Der Befehl zeigt eine Adresse, meistens `http://localhost:4173`. Ein Doppelklick auf `dist/index.html` reicht nicht, denn der Browser braucht diesen kleinen Server.
3. Chrome oder Chromium im Vollbild starten:

```bash
chromium --kiosk --autoplay-policy=no-user-gesture-required http://localhost:4173
```

Schritt 2 und 3 kommen in den Autostart des Computers.

## Prüfen

- Kommt man in der Übersicht mit dem Stick zu jeder Karte, auch bei vielen schnellen Bewegungen?
- Machen A und B das, was auf dem Bildschirm steht?
- Hört man Musik und Geräusche? Die Lautstärke stellt man am Computer ein.
- Sind alle vier Ränder des Bildes zu sehen?
