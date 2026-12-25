import Phaser from 'phaser';
import { extraScenes } from './core/extras.ts';
import { input } from './core/input.ts';
import { HEIGHT, WIDTH } from './core/palette.ts';
import { go } from './core/ui.ts';
import { Boot } from './core/scenes/Boot.ts';
import { Groups } from './core/scenes/Groups.ts';
import { Stories } from './core/scenes/Stories.ts';
import { Language } from './core/scenes/Language.ts';
import { Play } from './core/scenes/Play.ts';
import { Result } from './core/scenes/Result.ts';
import { Title } from './core/scenes/Title.ts';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  // One picture point is 2 x 2 points of the layout. Drawing at this size keeps everything on one grid.
  width: WIDTH / 2,
  height: HEIGHT / 2,
  backgroundColor: '#000000',
  pixelArt: true,
  banner: false,
  // The core has its own input and sound.
  input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Boot, Title, Language, Groups, Stories, Play, Result, ...extraScenes],
});

/** After this many seconds without anybody, every screen goes back to the title, ready for the next child. */
const ALONE_SECONDS = 60;
let alone = 0;
let shown = '';

game.events.on(Phaser.Core.Events.PRE_STEP, (_time: number, delta: number) => {
  const seconds = Math.min(delta, 100) / 1000;
  input.update(seconds);
  const [scene] = game.scene.getScenes(true);
  const { x, y, a, b } = input.now;
  const playing = scene instanceof Play && !scene.waiting;
  alone = x || y || a || b || playing || scene?.scene.key !== shown ? 0 : alone + seconds;
  shown = scene?.scene.key ?? '';
  if (alone > ALONE_SECONDS && shown !== 'Title' && shown !== 'Boot') go(scene, 'Title');
});

// For the tests: which screen is showing.
Object.assign(window, { verseUs: game });
