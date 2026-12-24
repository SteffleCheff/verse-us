import type Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import { input } from '../../core/input.ts';
import { leaving } from '../../core/ui.ts';
import { PERSON } from '../../core/view.ts';

const CODE = 'up up down down left right left right';
const FLOCK = 99;
const EVERY = 0.05;
const SPEED = 330;
const LATE = 2.4;

/** Stick down: a fish jumps out of the lake. The secret signs of old arcade games: ninety-nine sheep run by, then one more on its shepherd's arm. */
export function title(scene: Phaser.Scene) {
  const fish = scene.add.sprite(0, 0, 'core/fish').setScale(2).setDepth(-894).setVisible(false);
  const herd: Phaser.GameObjects.Sprite[] = [];
  let jump = 1;
  let running = -1;
  let before = '';
  let signs: string[] = [];

  return (seconds: number) => {
    const { x, y } = input.now;
    const sign = y === -1 ? 'up' : y === 1 ? 'down' : x === -1 ? 'left' : x === 1 ? 'right' : '';
    if (sign && sign !== before && !leaving(scene)) {
      signs = [...signs, sign].slice(-8);
      if (signs.join(' ') === CODE && running < 0) {
        running = 0;
        audio.play('success');
        for (let i = 0; i < FLOCK; i++) herd.push(scene.add.sprite(-60, 440 + ((i * 37) % 92), 'core/sheep').setScale(2).setOrigin(0.5, 1).setDepth(400 + ((i * 37) % 92)));
        herd.push(scene.add.sprite(-60, 500, 'lost-sheep/carrier').setScale(2).setOrigin(0.5, 1).setDepth(600));
      } else if (sign === 'down' && jump >= 1) {
        jump = 0;
        // Left or right of the words.
        fish.x = (Math.random() < 0.5 ? 170 : 700) + Math.floor(Math.random() * 50) * 2;
        audio.play('splash');
      }
    }
    before = sign;

    jump = Math.min(1, jump + seconds / 0.9);
    fish.setVisible(jump < 1).setY(Math.round((400 - Math.sin(jump * Math.PI) * 90) / 2) * 2).setAngle(jump < 0.5 ? -45 : 45);

    if (running < 0) return;
    const last = running;
    running += seconds;
    if (Math.floor(last * 1.6) !== Math.floor(running * 1.6) && running < 6) audio.play('sheep');
    herd.forEach((sprite, i) => {
      const late = i === FLOCK;
      const way = (running - i * EVERY - (late ? LATE : 0)) * (late ? SPEED / 2 : SPEED);
      sprite.x = Math.round((way - 60) / 2) * 2;
      sprite.setFrame(PERSON.walk[Math.floor(running * 12 + i) & 3]);
    });
    if (herd[FLOCK].x < 1040) return;
    herd.splice(0).forEach((sprite) => sprite.destroy());
    running = -1;
  };
}
