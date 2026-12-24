import type Phaser from 'phaser';
import type { Extra } from '../../core/extras.ts';
import { audio } from '../../core/audio.ts';
import { input } from '../../core/input.ts';
import { UI } from '../../core/palette.ts';
import { go } from '../../core/ui.ts';
import { Games } from './Games.ts';
import { Helper } from './Helper.ts';

const HOLD_SECONDS = 5;

/** A menu for the guide: hold A and B on the title for five seconds. */
export const extra: Extra = {
  scenes: [Helper, Games],
  title: (scene: Phaser.Scene) => {
    const bar = scene.add.graphics();
    let held = 0;
    return (seconds) => {
      held = input.now.a && input.now.b ? held + seconds : 0;
      bar.clear();
      if (held > 1) bar.fillStyle(UI.dark).fillRect(376, 450, 208, 12).fillStyle(UI.border).fillRect(380, 453, 200 * Math.min(1, held / HOLD_SECONDS), 6);
      if (held < HOLD_SECONDS) return;
      audio.play('confirm');
      go(scene, 'Helper');
    };
  },
};
