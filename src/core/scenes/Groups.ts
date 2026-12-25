import Phaser from 'phaser';
import { audio } from '../audio.ts';
import { PICTURE, cardPicture } from '../card.ts';
import { addExtras, groups, missionsOf } from '../extras.ts';
import { GROUP } from '../palette.ts';
import { t } from '../i18n.ts';
import { input } from '../input.ts';
import { save, saved } from '../storage.ts';
import { arrive, buttonBar, drawPanel, go, label, landscape, leaving, selection } from '../ui.ts';

const DOOR = { width: 270, height: 262, gap: 24 };

/** Easy, medium or hard: the first choice after the title. */
export class Groups extends Phaser.Scene {
  private shown = groups();
  private chosen = 0;
  private last = 0;
  private doors: Phaser.GameObjects.Container[] = [];
  private frame!: Phaser.GameObjects.Graphics;
  private moveExtras!: (seconds: number) => void;

  constructor() {
    super('Groups');
  }

  create() {
    arrive(this);
    landscape(this);
    this.last = 0;
    this.shown = groups();
    this.chosen = Math.max(0, this.shown.findIndex((group) => missionsOf(group).some(({ id }) => id === saved.lastMission)));
    label(this, 480, 58, t('choose.group'), 'huge', { width: 900 }).setStroke('#0B1B4D', 10);
    this.frame = this.add.graphics();
    this.doors = this.shown.map((group, i) => {
      const g = this.add.graphics();
      drawPanel(g, 0, 0, DOOR.width, DOOR.height, { border: GROUP[group] });
      g.fillStyle(GROUP[group]).fillRect(-DOOR.width / 2 + 6, -DOOR.height / 2 + 8, DOOR.width - 12, 50);
      const [large, ...small] = missionsOf(group).slice(0, 3);
      const parts: Phaser.GameObjects.GameObject[] = [g, label(this, 0, -DOOR.height / 2 + 34, t(`group.${group}`), 'name', { width: DOOR.width - 30 }).setStroke('#0B1B4D', 6)];
      parts.push(cardPicture(this, 0, -10, large.id, PICTURE.width / 2));
      small.forEach(({ id }, k) => parts.push(cardPicture(this, (k * 2 - 1) * 60, 82, id, PICTURE.width / 4 - 3)));
      return this.add.container(480 + (i - (this.shown.length - 1) / 2) * (DOOR.width + DOOR.gap), 260, parts);
    });
    buttonBar(this, 112, 506, 'b', t('back'), 190);
    buttonBar(this, 848, 506, 'a', t('go'), 190);
    this.moveExtras = addExtras('groups', this);
    audio.loop('menu');
    audio.setMusicLevel(1);
  }

  update(time: number, delta: number) {
    const { x, aHit, bHit } = input.now;
    if (x !== this.last && x && !leaving(this)) {
      this.chosen = (this.chosen + x + this.shown.length) % this.shown.length;
      audio.play('turn');
    }
    this.last = x;
    this.doors.forEach((door, i) => door.setY(i === this.chosen ? 254 : 260));
    selection(this.frame, this.doors[this.chosen], DOOR, time);
    this.moveExtras(delta / 1000);
    if (leaving(this)) return;
    if (aHit) {
      const missions = missionsOf(this.shown[this.chosen]);
      if (!missions.some(({ id }) => id === saved.lastMission)) save({ lastMission: missions[0].id });
      audio.play('confirm');
      go(this, 'Stories');
    } else if (bHit) {
      audio.play('back');
      go(this, 'Title');
    }
  }
}
