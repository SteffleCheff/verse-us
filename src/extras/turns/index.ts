import type Phaser from 'phaser';
import type { Extra } from '../../core/extras.ts';
import { audio } from '../../core/audio.ts';
import { input } from '../../core/input.ts';
import { UI } from '../../core/palette.ts';
import { leaving, panel } from '../../core/ui.ts';
import { Turns, match } from './Turns.ts';

/** Two children play the same game one after the other. Their stars are added together. */
export const extra: Extra = {
  scenes: [Turns],
  carousel: (scene: Phaser.Scene) => {
    match.turn = 0;
    panel(scene, 880, 40, 130, 50, { cut: 8 }).setDepth(200);
    const arrow = scene.add.triangle(836, 40, 0, 0, 9, 12, 18, 0, UI.border).setDepth(201);
    const children = ['core/child', 'core/sister'].map((key, i) => scene.add.sprite(872 + i * 32, 61, key).setOrigin(0.5, 1).setScale(1.3).setDepth(201));
    let lastY = input.now.y;
    return () => {
      const { y } = input.now;
      if (y === 1 && lastY !== 1 && !leaving(scene)) {
        match.players = match.players === 1 ? 2 : 1;
        audio.play('collect');
        scene.tweens.add({ targets: children[match.players - 1], y: { from: 44, to: 61 }, duration: 250, ease: 'Bounce.out' });
      }
      lastY = y;
      arrow.y = 40 + Math.round(Math.sin(scene.time.now / 250)) * 2;
      children[1].setTint(match.players === 2 ? 0xffffff : 0x0b1b4d).setAlpha(match.players === 2 ? 1 : 0.6);
    };
  },
  beforeGame: () => {
    if (match.players === 1) return null;
    match.turn = 1;
    match.results = [];
    return 'Turns';
  },
  beforeResult: (result) => {
    if (match.turn === 0) return null;
    match.results.push(result);
    match.turn++;
    return 'Turns';
  },
};
