# Verse Us in an arcade cabinet

The game needs a 16:9 screen, one stick, two buttons and a computer with a browser. It loads nothing from the internet.

Nobody has tried it in a real cabinet yet.

## Stick and buttons

Most kits appear on the computer as a gamepad or as a keyboard. Both work. `src/core/controls.json` says which key does what:

- `keyboard` holds the names of keys, for example `Space` or `ArrowLeft`.
- `gamepad` holds the numbers of buttons. If the wrong button reacts, swap the numbers of `a` and `b`.

A separate pause button is not needed: hold A and B together for 1.5 seconds.

## Setting it up

1. Once, with internet: `npm install` and `npm run build`. The finished game is then in the folder `dist`.
2. Start the game: `npm run preview`. The command shows an address, usually `http://localhost:4173`. A double click on `dist/index.html` is not enough, because the browser needs this small server.
3. Start Chrome or Chromium in full screen:

```bash
chromium --kiosk --autoplay-policy=no-user-gesture-required http://localhost:4173
```

Steps 2 and 3 belong in the autostart of the computer.

## Checking

- Does the stick reach every card in the menu, also with many quick movements?
- Do A and B do what the screen says?
- Can you hear music and sounds? Set the volume on the computer.
- Are all four edges of the picture visible?
