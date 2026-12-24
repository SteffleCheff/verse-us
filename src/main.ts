import Phaser from 'phaser';
import { extraScenes } from './core/extras.ts';
import { input } from './core/input.ts';
import { HEIGHT, WIDTH } from './core/palette.ts';
import { Boot } from './core/scenes/Boot.ts';
import { Carousel } from './core/scenes/Carousel.ts';
import { Language } from './core/scenes/Language.ts';
import { Play } from './core/scenes/Play.ts';
import { Result } from './core/scenes/Result.ts';
import { Title } from './core/scenes/Title.ts';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#000000',
  pixelArt: true,
  banner: false,
  // The core has its own input and sound.
  input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Boot, Title, Language, Carousel, Play, Result, ...extraScenes],
});

game.events.on(Phaser.Core.Events.PRE_STEP, (_time: number, delta: number) => input.update(Math.min(delta, 100) / 1000));

// For the tests: which screen is showing.
Object.assign(window, { verseUs: game });
