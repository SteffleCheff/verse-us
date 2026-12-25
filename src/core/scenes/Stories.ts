import Phaser from 'phaser';
import { audio } from '../audio.ts';
import { cardFrames } from '../art.ts';
import { PICTURE, cardPicture } from '../card.ts';
import { addExtras, groups, missionsOf } from '../extras.ts';
import { t, translate } from '../i18n.ts';
import { input } from '../input.ts';
import type { MissionInfo } from '../missions.ts';
import { GROUP, UI } from '../palette.ts';
import { save, saved } from '../storage.ts';
import { arrive, buttonBar, drawPanel, go, label, landscape, leaving, panel, selection } from '../ui.ts';

const CARD = { width: 254, height: 178, gap: 18 };
const COLUMNS = 3;
const PICTURES_PER_SECOND = 5;

/** The stories of one group, three in a row. It opens at the game that was chosen last. */
export class Stories extends Phaser.Scene {
  private missions: MissionInfo[] = [];
  private chosen = 0;
  private last = { x: 0, y: 0 };
  private cards: Phaser.GameObjects.Container[] = [];
  private pictures: Phaser.GameObjects.GameObject[] = [];
  private frame!: Phaser.GameObjects.Graphics;
  private line?: Phaser.GameObjects.Text;
  private moveExtras!: (seconds: number) => void;

  constructor() {
    super('Stories');
  }

  create() {
    arrive(this);
    landscape(this);
    const isLast = ({ id }: MissionInfo) => id === saved.lastMission;
    const group = groups().find((one) => missionsOf(one).some(isLast)) ?? groups()[0];
    this.missions = missionsOf(group);
    this.chosen = Math.max(0, this.missions.findIndex(isLast));
    this.last = { x: input.now.x, y: input.now.y };
    this.line = undefined;

    panel(this, 112, 32, 190, 40, { cut: 8, fill: GROUP[group], border: GROUP[group] });
    label(this, 112, 31, t(`group.${group}`), 'text', { width: 170 }).setStroke('#0B1B4D', 6);
    label(this, 480, 31, t('choose.story'), 'name', { width: 500 }).setStroke('#0B1B4D', 8);
    this.frame = this.add.graphics();
    this.pictures = [];
    this.cards = this.missions.map((mission, i) => {
      const g = this.add.graphics();
      drawPanel(g, 0, 0, CARD.width, CARD.height, { border: GROUP[group] });
      const picture = cardPicture(this, 0, -25, mission.id, PICTURE.width / 2);
      this.pictures.push(picture);
      const title = label(this, 0, 57, translate(mission.id, 'title'), 'text', { width: CARD.width - 16, height: 50 });
      const row = Math.floor(i / COLUMNS);
      const inRow = Math.min(COLUMNS, this.missions.length - row * COLUMNS);
      const x = 480 + ((i % COLUMNS) - (inRow - 1) / 2) * (CARD.width + CARD.gap);
      return this.add.container(x, 148 + row * (CARD.height + 12), [g, picture, title, ...this.bestPlayer(mission.id)]);
    });
    buttonBar(this, 112, 506, 'b', t('back'), 190).setDepth(200);
    buttonBar(this, 848, 506, 'a', t('start'), 190).setDepth(200);
    panel(this, 480, 470, 500, 64, { cut: 10 });
    this.moveExtras = addExtras('stories', this);
    this.choose(this.chosen);
    audio.loop('menu');
    audio.setMusicLevel(1);
  }

  /** The animal of the best player stands in the corner with the points. */
  private bestPlayer(mission: string) {
    const best = saved.scores[mission]?.[0];
    if (!best) return [];
    return [
      this.add.sprite(88, 10, `core/${best.animal}`, 0).setOrigin(0.5, 1).setScale(2),
      panel(this, 88, 18, 64, 28, { cut: 6, shadow: false }),
      label(this, 88, 17, String(best.score), 'text', { color: UI.gold }),
    ];
  }

  private choose(index: number) {
    this.chosen = index;
    const { id } = this.missions[index];
    save({ lastMission: id });
    this.line?.destroy();
    this.line = label(this, 480, 469, translate(id, 'description'), 'text', { width: 470, height: 50 });
  }

  /** The next card in this direction. Down from any card leads into a shorter row too. */
  private neighbour(x: number, y: number) {
    const { missions, chosen } = this;
    if (x) return (chosen + x + missions.length) % missions.length;
    const below = chosen + y * COLUMNS;
    const row = Math.floor(chosen / COLUMNS) + y;
    if (row < 0 || row > Math.floor((missions.length - 1) / COLUMNS)) return chosen;
    return Math.min(below, missions.length - 1);
  }

  update(time: number, delta: number) {
    const { x, y, aHit, bHit } = input.now;
    const push = { x: x !== this.last.x ? x : 0, y: y !== this.last.y ? y : 0 };
    this.last = { x, y };
    // The extras use the stick where it leads to no other card: "up" and "down".
    let edge = '';
    if ((push.x || push.y) && !leaving(this)) {
      const next = this.neighbour(push.x, push.y);
      if (next !== this.chosen) {
        audio.play('turn');
        this.choose(next);
      } else if (push.y) edge = push.y < 0 ? 'up' : 'down';
    }
    this.data.set('edge', edge);

    const mission = this.missions[this.chosen];
    this.pictures.forEach((picture, i) => {
      const moves = i === this.chosen;
      if (picture instanceof Phaser.GameObjects.Sprite) picture.setFrame(moves ? Math.floor((time / 1000) * PICTURES_PER_SECOND) % cardFrames(this, mission.id) : 0);
    });
    selection(this.frame, this.cards[this.chosen], CARD, time);
    this.moveExtras(delta / 1000);
    if (leaving(this)) return;
    if (aHit) {
      audio.play('confirm');
      go(this, 'Play', { mission: mission.id });
    } else if (bHit) {
      audio.play('back');
      go(this, 'Groups');
    }
  }
}
