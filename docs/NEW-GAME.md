# Building a new game

Every game (called "mission" in the code) has its own folder in `src/missions`. For a new game you only change files in that folder.

## 1. Create it

```bash
npm run new-mission -- 22 jonah
```

The number decides the place in the menu, the word is the name of the folder. After that there is already a small game that runs. To see it, start `npm run dev` and add `/?mission=jonah` to the address.

## 2. The files

| File | What is in it |
|---|---|
| `mission.json` | number, difficulty, scripture, music, facts, what is invented |
| `text.de.json` | all German texts; the same in `text.en.json`, `text.it.json`, `text.es.json` and `text.ru.json` |
| `settings.json` | all numbers for fine-tuning: speed, time, points |
| `logic.ts` | the rules, without pictures |
| `MissionScene.ts` | the pictures; they only show what happens in the rules |
| `demo.ts` | plays the game by itself, for the demo and for the tests |
| `logic.test.ts` | checks the rules |
| `art/` | the pictures, see [PICTURES.md](PICTURES.md) |
| `voice/` | spoken sentences, for example `intro.de.mp3` |

### Important fields in `mission.json`

- `difficulty`: `easy`, `medium` or `hard`. It is also the group in the menu. Every group shows five games, and a test checks this. For a new game, switch another one off in `src/extras/config.json`.
- `status`: `playable` shows the game in the menu, `planned` hides it.
- `music`: `calm`, `run`, `work`, `night`, `menu` or empty.
- `facts`: sentences that come after the game, each with a scripture. The names of the Bible books are in English, for example `Ruth 2:17`. The game translates them.
- `inventedForGameplay`: everything that is not in the Bible and is only invented for the game.
- `storyChecked`: stays `false` until a person has compared the story with the Bible. Until then the screen shows "Draft".

## 3. How a game runs

1. The game shows itself. You can see how the stick and the buttons move.
2. A starts it. First there is a short text (`intro`). Above the player's figure stands who you are: `hero` in the texts and `get hero()` in `MissionScene.ts`.
3. The child plays.
4. At the end there is a text (`ending`), then stars, then a fact with its scripture.

`src/core` takes care of texts, stars, pause, sound and languages. At the end, `logic.ts` only sets `state.stars` (1 to 3) and `state.done = true`, and calls `tell(state, 'ending')`. With fewer than three stars, the result shows the text `tip`: say there how to get more stars.

## 4. Rules that always apply

- Only one stick and two buttons. The demo uses the stick, A and B.
- The story is recognized at once: the person or the event is in the title, and the first text says what you do and why.
- Playing itself shows something from the story, for example how much work the search was. A game of skill without this connection does not belong here.
- Every game comes to an end by itself, even when nobody is playing any more.
- All pictures are as simple as the small figures in the game: few colours, no fine shading, and one pixel always has the same size.
- Only hard games can be lost, after three mistakes (`mistake(state)`). The texts `lost.title` and `lost` say what really happened. In the other games, a mistake takes you back a little.
- Easy games have no clock and work without reading.
- Everything that is in the Bible is correct. Compare it with the New World Translation. Invented things go on the list `inventedForGameplay`.
- Jehovah and Jesus are never figures that you play, and they get no invented words. God is not drawn, not even a hand or a face.
- Do not copy verses. Write your own simple sentences. Copy nothing from jw.org or wol.jw.org.
- No blood and no killing in the pictures.

## 5. Check it

```bash
npm run check
```

In the tests, `demo.ts` plays the whole game five times. They fail when the game does not end, when it is too short or too long (20 seconds to 3.5 minutes), or when a text is missing.

`npm run story` prints all texts and scriptures on one page, so that somebody can compare the story with the Bible. When everything is correct, this person sets `storyChecked` to `true`.

## 6. Check a translation

`npm run story -- it` shows Italian next to German (`en`, `es` and `ru` work the same way). When a native speaker has read and corrected everything, they set `translationChecked` in the text file to `true`.
