import type Phaser from 'phaser';
import type { Extra } from '../../core/extras.ts';
import { input } from '../../core/input.ts';
import { PERSON } from '../../core/view.ts';

/** Who walks by, one group after the other, each with the distance to the one in front. */
const LINE: [string, number][] = [
  ['core/noah', 0], ['core/elephant', 90], ['core/lion', 100], ['core/sheep', 80], ['core/rabbit', 60],
  ['core/ruth', 170], ['core/naomi', 56],
  ['core/shepherd', 170], ['core/sheep', 64], ['core/sheep', 50], ['core/sheep', 50],
  ['core/frog', 170], ['core/frog', 52], ['core/servant', 90],
  ['core/gideon', 170], ['core/elijah', 90], ['core/paul', 90], ['core/nehemiah', 90], ['core/child', 90], ['core/sister', 46],
];
const WAIT = 6;
const SPEED = 62;
const PATH = 468;

/** While nobody plays, the figures of the stories walk along the shore of the lake. */
export const extra: Extra = {
  title: (scene: Phaser.Scene) => {
    let behind = 0;
    const walkers = LINE.map(([key, gap]) => {
      behind += gap;
      return { behind, sprite: scene.add.sprite(-60, PATH, key).setScale(2).setOrigin(0.5, 1).setDepth(-895) };
    });
    let time = -WAIT;
    let jump = 0;
    return (seconds) => {
      // A small secret: the stick drives the line forward and back, and up makes everybody jump.
      const { x, y } = input.now;
      time += seconds * (x === 1 ? 4 : x === -1 ? -4 : 1);
      jump = y === -1 && jump === 0 ? 1 : Math.max(0, jump - seconds * 2);
      const way = (Math.max(0, time) * SPEED) % (behind + 1100);
      walkers.forEach(({ behind: gap, sprite }, i) => {
        const frame = PERSON.walk[Math.floor(time * 7 + i * 0.6) & 3];
        const hop = sprite.texture.key === 'core/frog' ? Math.round(Math.abs(Math.sin(time * 5 + i)) * 7) * 2 : 0;
        sprite.setPosition(Math.round((way - gap - 60) / 2) * 2, PATH - hop - Math.round(Math.sin(jump * Math.PI) * 14) * 2).setFlipX(x === -1).setFrame(frame < sprite.texture.frameTotal - 1 ? frame : 0);
      });
    };
  },
};
