import type Phaser from 'phaser';

const bounce = (t: number) => (t >= 1 ? 0 : (1 - t) ** 2 * Math.cos(t * 9));

/** The two words slide in from left and right and settle with a soft bounce. */
export function startLogo(scene: Phaser.Scene) {
  const verse = scene.add.image(480, 84, 'core/logo-verse-large').setScale(2);
  const us = scene.add.image(480, 208, 'core/logo-us-large').setScale(2);
  return (seconds: number) => {
    const away = bounce(Math.min(1, seconds / 1.1)) * 620;
    verse.setX(Math.round(480 - away));
    us.setX(Math.round(480 + away));
  };
}

/** One line for the banner above the carousel, with a clear gap between the words. */
export function smallLogo(scene: Phaser.Scene, x: number, y: number) {
  const verse = scene.add.image(0, 0, 'core/logo-verse').setScale(2);
  const us = scene.add.image(0, 0, 'core/logo-us').setScale(2);
  const gap = 26;
  const total = verse.displayWidth + gap + us.displayWidth;
  verse.setX(-total / 2 + verse.displayWidth / 2);
  us.setX(total / 2 - us.displayWidth / 2);
  return scene.add.container(x, y, [verse, us]);
}
