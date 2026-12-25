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
