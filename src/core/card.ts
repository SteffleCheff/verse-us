import type Phaser from 'phaser';
import { cardFrames } from './art.ts';
import { t } from './i18n.ts';
import { label } from './ui.ts';

export const PICTURE = { width: 468, height: 222 };

/** The card picture, or "Bild folgt" where there is none yet. */
export function cardPicture(scene: Phaser.Scene, x: number, y: number, mission: string, width = PICTURE.width) {
  const height = (width * PICTURE.height) / PICTURE.width;
  if (cardFrames(scene, mission)) return scene.add.sprite(x, y, `${mission}/card`, 0).setDisplaySize(width, height);
  const strip = scene.add.image(0, 0, 'core/background').setCrop(0, 21, 480, 228);
  strip.setDisplaySize(width, (width * 270) / 480);
  return scene.add.container(x, y, [strip, label(scene, 0, 0, t('picture.missing'), 'name')]);
}
