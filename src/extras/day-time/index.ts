import type Phaser from 'phaser';
import type { Extra } from '../../core/extras.ts';

/** Colour and strength of the light over the landscape. By day there is none. */
const LIGHT = { morning: [0xffa9a0, 0.16], evening: [0xe8662a, 0.3], night: [0x0a1238, 0.62] } as const;

export function timeOfDay(hour: number) {
  if (hour >= 21 || hour < 6) return 'night';
  if (hour >= 18) return 'evening';
  return hour < 9 ? 'morning' : 'day';
}

/** The landscape behind the title and the cards follows the clock of the computer. */
function light(scene: Phaser.Scene) {
  const now = timeOfDay(new Date().getHours());
  if (now === 'day') return () => {};
  scene.add.rectangle(480, 270, 960, 540, ...LIGHT[now]).setDepth(-890);
  if (now !== 'night') return () => {};

  // A full moon, square like the sun, stands exactly in front of it.
  const moon = scene.add.graphics().setDepth(-888);
  moon.fillStyle(0x3d5a96).fillRect(794, 22, 60, 60).fillStyle(0xfff6d0).fillRect(802, 30, 44, 44);
  moon.fillStyle(0xd9cfa8).fillRect(810, 38, 10, 10).fillRect(828, 50, 12, 12).fillRect(814, 60, 6, 6);
  const stars = Array.from({ length: 36 }, (_, i) => scene.add.rectangle((i * 263) % 960, 8 + ((i * 97) % 170), 4, 4, 0xfff6d0).setDepth(-889));
  const glowWorms = Array.from({ length: 14 }, () => scene.add.rectangle(0, 0, 4, 4, 0xe8ff8a).setDepth(-888));
  let time = 0;
  return (seconds: number) => {
    time += seconds;
    stars.forEach((star, i) => star.setAlpha(0.55 + 0.4 * Math.sin(time * (0.8 + (i % 5) * 0.3) + i)));
    glowWorms.forEach((worm, i) => {
      const [x, y] = [40 + ((i * 211) % 880), 360 + ((i * 67) % 130)];
      worm.setPosition(Math.round((x + Math.sin(time * 0.5 + i * 2) * 34) / 2) * 2, Math.round((y + Math.sin(time * 0.9 + i) * 16) / 2) * 2);
      worm.setAlpha(Math.max(0, Math.sin(time * 1.3 + i * 1.7)));
    });
  };
}

export const extra: Extra = { title: light, groups: light, stories: light };
