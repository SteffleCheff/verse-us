# Verse Us

A pixel art game with small Bible adventures for children. Everything can be played with one stick and two buttons.

## Getting started

1. Install [Node.js](https://nodejs.org) (version 22.18 or newer).
2. In this folder: `npm install`
3. Run `npm run dev` and open the address it shows in your browser.

| Action | Keyboard | Gamepad |
|---|---|---|
| Stick | arrow keys or WASD | D-pad or left stick |
| A | Space or Enter | button 0 |
| B | X or Backspace | button 1 |
| Pause | P or Escape, or hold A and B for 1.5 seconds | Start |

## Menu

First the player chooses Easy, Medium or Hard, then one of the stories in that group. The group is the `difficulty` in `mission.json`. Only hard games can be lost: after three mistakes, the game says what really happened in the Bible account.

A game is switched off for everybody with its name and `false` in `src/extras/config.json`. Five finished games are switched off there.

## Extras

| Extra | How it works |
|---|---|
| Menu for helpers | hold A and B for 5 seconds on the title screen: volume, language, which games are shown, larger text, slower play, clear the high scores |
| High scores | after every game. The child picks an animal instead of a name and sees its place. Among the stories, push the stick up from the top row |
| For two | switched off at the moment (`together`). Push the stick down in the demo: one child has the stick, the other the buttons. For the games in which both always have something to do (`"forTwo": true` in `mission.json`) |
| Demos | when nobody presses anything on the title screen for 25 seconds, one of the games shows itself. After a minute without input, every screen goes back to the title |
| Map | after "Did you know?", a map shows where the story happened. If the exact place is not known, the map says so. Stories without a known place have no map. Places: `src/extras/map/places.json` |
| Cheer | after a game, its figures come to the stars and celebrate too |
| Parade | when nobody presses anything on the title screen, figures from the games walk past after 6 seconds |
| Time of day | the landscape behind the title and the menus follows the computer's clock: morning, day, evening and night |

Each extra can be switched off with `false` in `src/extras/config.json`.

## Contributing

| Command | What it does |
|---|---|
| `npm run check` | checks everything; run it before every push. Before the first time: `npx playwright install chromium` |
| `npm run new-mission -- 22 jona` | creates a new game with a number and a name |
| `npm run story` | shows all texts and scriptures on one page, to compare them with the Bible |
| `npm run voice` | lists the sentences that somebody can still record |
| `npm run art` | shows which pictures are finished or missing |
| `npm run paint` | paints our own pictures again |
| `npm run build` | makes the version for a browser or an arcade cabinet, in the folder `dist` |

| Guide | Who it is for |
|---|---|
| [Rules for contributing](CONTRIBUTING.md) | everyone who wants to change something |
| [Building a new game](docs/NEUE-MISSION.md) (in German) | anyone who wants to make a game, or change or check texts |
| [Pictures](docs/BILDER.md) (in German) | anyone who wants to paint or replace a picture |
| [What Verse Us looks like](docs/STYLE.md) (in German) | colours, fonts and style |
| [In an arcade cabinet](docs/CABINET.md) (in German) | anyone who builds a cabinet |

Each game has its own folder in `src/missions`. Until somebody has compared the story with the Bible, the screen shows "Draft".
