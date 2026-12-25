import type Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import { input } from '../../core/input.ts';
import { saved } from '../../core/storage.ts';
import { leaving } from '../../core/ui.ts';

/** Who looks up from below when the stick goes down, and what one hears. */
const GUEST: Record<string, [picture: string, sound: string]> = {
  noah: ['elephant', 'elephant'], moses: ['princess', 'splash'], frogs: ['frog-big', 'frog'], jericho: ['priest', 'horn'], gideon: ['soldier', 'drink'],
  ruth: ['rabbit', 'rustle'], david: ['lion', 'lion'], elijah: ['horse', 'rumble'], nehemiah: ['fox', 'stone'], paul: ['paul', 'splash'],
  'lost-sheep': ['sheep', 'sheep'], creation: ['gazelle', 'bird'], oil: ['child', 'splash'], manna: ['sister', 'collect'], net: ['fish', 'splash'],
  bread: ['bird', 'bird'], wells: ['cow', 'cow'], zacchaeus: ['bird', 'bird'], joseph: ['donkey', 'step'], 'joseph-flees': ['cow', 'cow'],
};
const OFTEN = 7;

/** Stick down: a guest looks up from below. Whoever calls seven times sees them all fly or run by. */
export function carousel(scene: Phaser.Scene) {
  const guest = scene.add.sprite(480, 540, 'core/sheep').setScale(2).setOrigin(0.5, 1).setDepth(300).setVisible(false);
  let friends: Phaser.GameObjects.Sprite[] = [];
  let time = 9;
  let calls = 0;
  let mission = '';
  let before = 0;

  return (seconds: number) => {
    const { y } = input.now;
    if (saved.lastMission !== mission) {
      mission = saved.lastMission;
      calls = 0;
      time = 9;
    }
    if (y === 1 && before !== 1 && !leaving(scene) && GUEST[mission]) {
      const [picture, sound] = GUEST[mission];
      audio.play(sound);
      guest.setTexture(`core/${picture}`, 0);
      // Always somewhere else along the lower edge.
      guest.x = 310 + ((calls * 7) % 9) * 40 + (calls % 2) * 10;
      time = 0;
      calls++;
      if (calls % OFTEN === 0 && !friends.length) friends = Array.from({ length: 12 }, (_, i) => scene.add.sprite(-60 - i * 74 - (i % 3) * 20, 470 + (i % 3) * 22, `core/${picture}`, 0).setScale(2).setOrigin(0.5, 1).setDepth(300 + (i % 3)));
    }
    before = y;

    time += seconds;
    const up = Math.max(0, Math.min(1, time * 6, (1.6 - time) * 6));
    guest.setVisible(up > 0).setY(Math.round((540 + guest.displayHeight * (1 - up)) / 2) * 2);
    friends.forEach((sprite, i) => {
      sprite.x += Math.round(seconds * 180) * 2;
      sprite.y = 470 + (i % 3) * 22 - Math.round(Math.abs(Math.sin(scene.time.now / 110 + i)) * 7) * 2;
    });
    if (friends.length && friends.every(({ x }) => x > 1020)) friends.splice(0).forEach((sprite) => sprite.destroy());
  };
}
