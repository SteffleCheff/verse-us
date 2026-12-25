# Contributing

These rules apply to every change, so that new games fit Verse Us and agree with the Bible. AI tools also read [AGENTS.md](AGENTS.md).

## Getting started

1. Start the game: see the [README](README.md#getting-started).
2. Create your own branch, for example `git switch -c jonah`.
3. Create a new game: `npm run new-mission -- 22 jonah`. You find it in `src/missions/jonah`. The number must be free. The next steps are in [Building a new game](docs/NEW-GAME.md).

## Facts

- Only from the New World Translation (Study Edition), jw.org or wol.jw.org. Name the source in the pull request.
- Write your own simple sentences. Do not copy texts, pictures or music from there.
- List everything that is invented for the game in `mission.json` under `inventedForGameplay`.

## Games

- One stick and two buttons are enough.
- The story is easy to recognize: from the title, the picture and the first text.
- Playing shows something from the story itself. The children learn something from it.
- Every game comes to an end, even when nobody is playing any more.

## Style

- All pictures are as simple and rough as the small people in the game: few colours, no fine shading. More about this in [Pictures](docs/PICTURES.md) and [Style](docs/STYLE.md).
- All texts exist in five languages: German, English, Italian, Spanish and Russian.
- Use pictures, fonts and sounds made by others only with a suitable licence. List them in the [credits](CREDITS.md).

## Pull requests

1. One game or one fix per pull request.
2. Run `npm run check` first. It must finish without errors.
3. Describe what changes and, for stories, name the source. A picture of the game helps the reviewer.
4. Nobody pushes directly to `main`. Every pull request needs an approval. After another change, it needs a new approval.
