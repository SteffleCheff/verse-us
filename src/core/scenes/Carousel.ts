import Phaser from 'phaser';
import { audio } from '../audio.ts';
import { Card } from '../card.ts';
import { addExtras, shownMissions } from '../extras.ts';
import { t } from '../i18n.ts';
import { input } from '../input.ts';
import { smallLogo } from '../logo.ts';
import { Ring, pose } from '../ring.ts';
import { save, saved } from '../storage.ts';
import { UI } from '../palette.ts';
import { arrive, buttonBar, go, landscape, leaving } from '../ui.ts';

export class Carousel extends Phaser.Scene {
  private ring!: Ring;
  private cards: Card[] = [];
  private dots: Phaser.GameObjects.Arc[] = [];
  private start!: Phaser.GameObjects.Container;
  private shake = 0;
  private moveExtras!: (seconds: number) => void;

  constructor() {
    super('Carousel');
  }

  create() {
    arrive(this);
    landscape(this);
    const missions = shownMissions();
    const first = Math.max(0, missions.findIndex((mission) => mission.id === saved.lastMission));
    this.ring = new Ring(missions.length, first);
    this.cards = missions.map((mission) => new Card(this, mission));

    this.add.image(480, 44, 'core/banner').setScale(2).setDepth(200);
    smallLogo(this, 480, 42).setDepth(201);
    buttonBar(this, 112, 510, 'b', t('back'), 190).setDepth(200);
    this.start = buttonBar(this, 848, 510, 'a', t('start'), 190).setDepth(200);
    const gap = Math.min(26, 440 / missions.length);
    this.dots = missions.map((_, i) =>
      this.add.circle(480 + (i - (missions.length - 1) / 2) * gap, 512, 7, 0x26407a).setStrokeStyle(3, UI.dark).setDepth(200),
    );
    this.moveExtras = addExtras('carousel', this);
    audio.loop('menu');
    audio.setMusicLevel(1);
  }

  update(time: number, delta: number) {
    const seconds = delta / 1000;
    if (this.ring.update(leaving(this) ? 0 : input.now.x, seconds)) {
      audio.play('turn');
      save({ lastMission: this.cards[this.ring.selected].mission.id });
    }
    this.shake = Math.max(0, this.shake - seconds);
    this.cards.forEach((card, i) => {
      const offset = this.ring.offset(i);
      const place = pose(offset);
      const wobble = i === this.ring.selected ? Math.sin(this.shake * 40) * this.shake * 20 : 0;
      card.box.setPosition(Math.round(place.x + wobble), Math.round(place.y)).setScale(place.scale);
      card.box.setDepth(place.depth).setVisible(place.visible);
      if (place.visible) card.update(Math.max(0, 1 - Math.abs(offset) * 2.5), place.shade, time / 1000);
    });
    const mission = this.cards[this.ring.selected].mission;
    this.dots.forEach((dot, i) => dot.setFillStyle(i === this.ring.selected ? UI.border : 0x26407a).setScale(i === this.ring.selected ? 1.25 : 1));
    const playable = mission.status === 'playable';
    this.start.setAlpha(playable ? 1 : 0.45);

    this.moveExtras(seconds);
    if (leaving(this)) return;
    if (input.now.aHit) {
      if (playable) {
        audio.play('confirm');
        go(this, 'Play', { mission: mission.id });
      } else {
        this.shake = 0.35;
        audio.play('no');
      }
    } else if (input.now.bHit) {
      audio.play('back');
      go(this, 'Title');
    }
  }
}
