# Adding or replacing pictures

Every picture is a PNG file. To replace one, overwrite the file and keep its name. The code stays the same. If a game has no card picture, the menu shows "Picture coming soon".

## The card of a game

- File: `src/missions/<name>/art/card.png`
- Size: **234 × 111** pixels. Larger pictures with the same proportions work too. `npm run art` makes very large ones smaller.
- Moving card: several frames below each other in one file. Our cards have eight frames, so the file is 234 × 888.
- The most important figure is easy to see and looks friendly.

## Pictures in the game

| Picture | Size |
|---|---|
| Background | 480 × 270, shown twice as large in the game |
| Person | 24 × 34 for each frame |
| Animal | depends on the animal; the size is in the file name |

A file with several frames is called `name.WIDTHxHEIGHT.png`, for example `ruth.24x34.png`. The frames stand side by side.

The order for people:

| Number | Movement |
|---|---|
| 0 to 1 | standing |
| 2 to 5 | walking |
| 6 to 8 | bending down and picking up |
| 9 | raising an arm |
| 10 | hand at the mouth |
| 11 | kneeling |

For animals: 0 to 1 standing, 2 to 5 walking. All of them look to the right. The game turns them around.

## Where the present pictures come from

A program paints almost all pictures: `tools/paint`. After a change there, `npm run paint` paints everything again. Cards of games with `"artStatus": "final"` stay as they are. **Careful:** the command overwrites all other pictures. If you replace a picture in the game, delete the matching part in `tools/paint/<name>.ts`.

## Afterwards

1. `npm run art` shows which pictures are final, drawn or missing.
2. `artStatus` in `mission.json` is `missing`, `drawn` (first version) or `final`.
3. A person compares the picture with the Bible and then sets `artChecked` to `true`. Are the clothes, the place, the number of people and what they do correct?
4. Was the picture made by an AI or by somebody else? Then list it in `CREDITS.md` with its source and licence.

[STYLE.md](STYLE.md) describes what the pictures should look like.
