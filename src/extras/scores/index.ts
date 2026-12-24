import type Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import type { Extra } from '../../core/extras.ts';
import { translate } from '../../core/i18n.ts';
import { input } from '../../core/input.ts';
import { UI } from '../../core/palette.ts';
import { saved } from '../../core/storage.ts';
import { go, label, leaving, panel } from '../../core/ui.ts';
import { Scores } from './Scores.ts';

/** High scores without names: the child picks an animal. They come after every game, and with the stick up in the carousel. */
export const extra: Extra = {
  scenes: [Scores],
  carousel: (scene: Phaser.Scene) => {
    const arrow = scene.add.triangle(26, 40, 0, 12, 9, 0, 18, 12, UI.border);
    scene.add.container(0, 0, [
      panel(scene, 112, 40, 214, 44, { cut: 8 }),
      arrow,
      label(scene, 124, 39, translate('scores', 'best'), 'text', { width: 170, height: 34 }),
    ]).setDepth(200);
    return () => {
      arrow.y = 40 + Math.round(Math.sin(scene.time.now / 250)) * 2;
      if (input.now.y !== -1 || leaving(scene)) return;
      audio.play('confirm');
      go(scene, 'Scores', { mission: saved.lastMission });
    };
  },
  afterGame: () => 'Scores',
};
