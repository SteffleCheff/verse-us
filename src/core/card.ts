import Phaser from 'phaser';
import { cardFrames } from './art.ts';
import type { MissionInfo } from './missions.ts';
import { t, translate } from './i18n.ts';
import { saved } from './storage.ts';
import { UI } from './palette.ts';
import { difficultySheep, drawPanel, label } from './ui.ts';

export const PICTURE = { width: 468, height: 222 };

/** The card picture, or "Bild folgt" where there is none yet. */
export function cardPicture(scene: Phaser.Scene, x: number, y: number, mission: string, width = PICTURE.width) {
  const height = (width * PICTURE.height) / PICTURE.width;
  if (cardFrames(scene, mission)) return scene.add.sprite(x, y, `${mission}/card`, 0).setDisplaySize(width, height);
  const strip = scene.add.image(0, 0, 'core/background').setCrop(0, 21, 480, 228);
  strip.setDisplaySize(width, (width * 270) / 480);
  return scene.add.container(x, y, [strip, label(scene, 0, 0, t('picture.missing'), 'name')]);
}

const CARD_ANIMATION_SPEED = 5;

/** One card of the carousel. Small cards show only number, name and picture. */
export class Card {
  readonly box: Phaser.GameObjects.Container;
  private details: Phaser.GameObjects.Container;
  private shade: Phaser.GameObjects.Graphics;
  private picture: Phaser.GameObjects.GameObject;
  private dust: Phaser.GameObjects.Rectangle[] = [];
  private frames: number;

  constructor(
    scene: Phaser.Scene,
    readonly mission: MissionInfo,
  ) {
    const g = scene.add.graphics();
    drawPanel(g, 0, 0, 500, 366, { cut: 18 });
    drawPanel(g, 0, -181, 84, 40, { cut: 10, shadow: false });
    this.frames = cardFrames(scene, mission.id);
    this.picture = cardPicture(scene, 0, -13, mission.id);
    const frame = scene.add.graphics();
    frame.lineStyle(3, UI.dark).strokeRect(-235, -125, 470, 224);
    const title = label(scene, 0, -145, translate(mission.id, 'title'), 'name', { width: 460, height: 40 });
    const number = label(scene, 0, -182, String(mission.number), 'name', { russian: false });

    const ribbon = scene.add.graphics();
    const sheep = mission.status === 'planned' ? undefined : difficultySheep(scene, 0, 94, mission.difficulty);
    const board = 24 + (sheep?.length ?? 0) * 32;
    // The subtitle takes the room between the sheep and the best player.
    const left = sheep ? -230 + board : -138;
    const right = sheep ? 150 : 138;
    drawPanel(ribbon, (left + right) / 2, 94, right - left, 38, { cut: 10, shadow: false });
    const subtitle = label(scene, (left + right) / 2, 94, translate(mission.id, 'subtitle'), 'text', { width: right - left - 12, height: 32 });
    const description = label(scene, 0, 142, translate(mission.id, 'description'), 'text', { width: 470, height: 50 });
    this.details = scene.add.container(0, 0, [ribbon, subtitle, description]);
    if (!sheep) {
      this.details.add(label(scene, 0, -78, t('soon'), 'name', { color: UI.gold }).setStroke('#0B1B4D', 8));
    } else {
      drawPanel(ribbon, -236 + board / 2, 94, board, 38, { cut: 10, shadow: false });
      this.details.add(sheep.setX(-208));
      const best = saved.scores[mission.id]?.[0];
      if (best) {
        // The best player stands on the board with the points.
        const animal = scene.add.sprite(196, 78, `core/${best.animal}`, 0).setOrigin(0.5, 1).setScale(2);
        drawPanel(ribbon, 196, 94, 80, 38, { cut: 10, shadow: false });
        this.details.add([animal, label(scene, 196, 94, String(best.score), 'text', { color: UI.gold })]);
      }
    }
    for (let i = 0; i < 7; i++) this.dust.push(scene.add.rectangle(0, 0, 3, 3, 0xfff3c4, 0.7));
    this.details.add(this.dust);

    this.shade = scene.add.graphics();
    this.shade.fillStyle(UI.dark).fillRect(-250, -183, 500, 366);
    this.box = scene.add.container(0, 0, [g, this.picture, frame, title, number, this.details, this.shade]);
  }

  /** Only the big card moves. Everything on the others stands still. */
  update(big: number, shade: number, time: number) {
    this.details.setAlpha(big);
    this.shade.setAlpha(shade).setVisible(shade > 0.01);
    if (this.picture instanceof Phaser.GameObjects.Sprite) {
      this.picture.setFrame(big > 0.99 ? Math.floor(time * CARD_ANIMATION_SPEED) % this.frames : 0);
    }
    this.dust.forEach((speck, i) => {
      const drift = (time * (9 + i * 2) + i * 67) % 460;
      speck.setPosition(Math.round(drift - 230), Math.round(-100 + ((i * 53) % 170) + Math.sin(time + i * 2) * 8));
      speck.setAlpha(0.25 + 0.4 * Math.abs(Math.sin(time * 1.3 + i)));
    });
  }
}
