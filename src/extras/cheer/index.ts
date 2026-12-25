import type Phaser from 'phaser';
import type { Extra, GameResult } from '../../core/extras.ts';
import { PERSON } from '../../core/view.ts';

/** Who comes to celebrate: two from the left, two from the right. */
const GUESTS: Record<string, string[]> = {
  noah: ['noah', 'sheep', 'elephant', 'lion'],
  moses: ['sister', 'child', 'princess', 'servant'],
  frogs: ['servant', 'frog', 'frog', 'frog'],
  jericho: ['joshua', 'priest', 'priest', 'soldier'],
  gideon: ['gideon', 'soldier', 'man', 'shepherd'],
  ruth: ['ruth', 'naomi', 'harvester', 'boaz'],
  david: ['david/david', 'david/sheep', 'david/sheep', 'david/sheep'],
  elia: ['elijah', 'child', 'man', 'woman'],
  nehemia: ['nehemiah', 'man', 'woman', 'child'],
  paulus: ['paul', 'man', 'soldier', 'woman'],
  'lost-sheep': ['shepherd', 'sheep', 'sheep', 'woman'],
  creation: ['lion', 'rabbit', 'gazelle', 'sheep'],
  oil: ['naomi', 'child', 'sister', 'woman'],
  bread: ['man', 'child', 'woman', 'sister'],
  net: ['shepherd', 'man', 'fish', 'harvester2'],
  joseph: ['servant', 'harvester', 'woman', 'child'],
  'joseph-flees': ['servant', 'harvester', 'child', 'woman'],
  zacchaeus: ['man', 'woman', 'child', 'harvester'],
  wells: ['harvester2', 'sheep', 'sheep', 'shepherd'],
};
const ANYBODY = ['man', 'child', 'woman', 'sister'];
const PLACES = [122, 44, 838, 916];
const GROUND = 500;
const COLORS = [0xf6cf55, 0xe8504a, 0x49a5f2, 0x7dc84a, 0xffffff];

/** The figures of the game come to the stars and are glad. With three stars it rains confetti. */
export const extra: Extra = {
  result: (scene: Phaser.Scene) => {
    const { mission, stars } = scene.scene.settings.data as GameResult;
    const guests = (GUESTS[mission] ?? ANYBODY).map((name) => scene.add.sprite(-90, GROUND, name.includes('/') ? name : `core/${name}`).setScale(2).setOrigin(0.5, 1).setDepth(5));
    const confetti = Array.from({ length: stars === 3 ? 130 : 0 }, (_, i) => ({
      piece: scene.add.rectangle(0, -20, 8, 8, COLORS[i % COLORS.length]).setDepth(4),
      x: (i * 197) % 960,
      start: (i * 83) % 620,
      speed: 90 + ((i * 37) % 70),
    }));
    let time = 0;
    return (seconds) => {
      time += seconds;
      guests.forEach((guest, i) => {
        const left = i < 2;
        const person = guest.texture.frameTotal > 12;
        const missing = Math.max(0, 210 - (time - i * 0.12) * 190);
        guest.x = Math.round((PLACES[i] + (left ? -missing : missing)) / 2) * 2;
        // They look at the stars in the middle.
        guest.setFlipX(!left);
        const hop = missing > 0 ? 0 : Math.round((Math.abs(Math.sin(time * 5 + i * 1.1)) * (6 + stars * 6)) / 2) * 2;
        guest.y = GROUND - (i % 2) * 22 - hop;
        if (missing > 0) guest.setFrame(guest.texture.frameTotal > 6 ? PERSON.walk[Math.floor(time * 9 + i) & 3] : 0);
        else guest.setFrame(person && hop > 6 ? 9 : 0);
      });
      const falling = Math.max(0, time - 1.6);
      confetti.forEach(({ piece, x, start, speed }, i) => {
        const y = falling * speed * 1.6 - start;
        piece.setPosition(Math.round((x + Math.sin(time * 2 + i) * 14) / 2) * 2, y < 0 ? -20 : Math.round((y % 580) / 2) * 2);
        piece.setSize(8, Math.floor(time * 6 + i) % 2 ? 8 : 4);
      });
    };
  },
};
