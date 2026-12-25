# AGENTS.md

Verse Us is a pixel art arcade game with small Bible adventures for children. It runs in the browser, with one stick and two buttons (TypeScript, Phaser 4, Vite). These are the rules for AI tools that work on it. [CONTRIBUTING.md](CONTRIBUTING.md) has the rules for everyone.

## Commands

| Command | What it does |
|---|---|
| `npm install` | first step in a new copy; needs Node 22.18 or newer |
| `npm run dev` | starts the game; `/?mission=ruth` opens one game directly |
| `npm run check` | types, unit tests and browser tests; must pass before every push. Before the first time: `npx playwright install chromium` |
| `npm run new-mission -- 22 jonah` | creates a new game from the template |
| `npm run paint` | paints the pictures again from `tools/paint` |

## Where things are

| Path | What is there |
|---|---|
| `src/missions/<name>/` | one game: rules, scene, demo, texts, pictures |
| `src/core/` | everything the games share: input, sound, texts, menu, result |
| `src/extras/` | things that can be switched off in `config.json`, also single games |
| `tools/paint/` | the code that paints the pictures |
| `docs/` | guides: [new game](docs/NEW-GAME.md), [pictures](docs/PICTURES.md), [style](docs/STYLE.md), [cabinet](docs/CABINET.md) |

Read [Building a new game](docs/NEW-GAME.md) before you add or change a game.

## Bible

- Take facts only from the New World Translation (Study Edition), jw.org or wol.jw.org. Open the account and read it. Do not write from memory.
- Check who does what. For example, the disciples handed out the bread, not Jesus.
- Invent nothing about the account. List what the game needs in addition under `inventedForGameplay` in `mission.json`.
- Copy no texts, verses, pictures or music from these sites. Write your own simple sentences.
- Jehovah and Jesus are never figures that you play, and they get no invented words. God is not drawn.
- Leave `storyChecked`, `artChecked` and `translationChecked` at `false`. Only a person sets them to `true`.

## Games

- One stick and two buttons are enough for everything.
- The title, the picture and the first text show which story it is, who you are and what you do.
- Playing shows something from the account, so that the child learns from it.
- Every game ends by itself, even when nobody is playing any more.
- Only hard games can be lost, after three mistakes. Then the game says what really happened.

## Look and texts

- All pictures share one pixel style: simple, few colours, one pixel size and the same level of detail everywhere. Compare a new picture with the games that are there.
- Every text exists in German, English, Italian, Spanish and Russian (`text.<language>.json`). Look at the screen in all five, because long words may not fit.
- Everything else is in English: code, comments, file names, guides and commits.

## Working together

- Never push to `main`. Use a branch and a small pull request with one game or one fix.
- Commits and pull request titles follow [Conventional Commits](https://www.conventionalcommits.org), for example `feat(jonah): add the storm`.
- Name the scripture or article for every story change, and say what you did not check.

## Never in this repository

It is public. Keep out names and other details of private people, notes, plans, handoff files, chat logs, passwords and keys.
