import Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import { cardPicture } from '../../core/card.ts';
import { isOn } from '../../core/extras.ts';
import { t, textsOf, translate } from '../../core/i18n.ts';
import { input } from '../../core/input.ts';
import { allMissions } from '../../core/missions.ts';
import { UI } from '../../core/palette.ts';
import { save, saved } from '../../core/storage.ts';
import { arrive, buttonBar, drawPanel, go, label, landscape, leaving } from '../../core/ui.ts';

const COLUMNS = 6;
const WIDTH = 142;
const LINE = 82;
const say = (key: string) => translate('helper', key);

/** All games at once: which ones the carousel shows, and what nobody has checked yet. */
export class Games extends Phaser.Scene {
  private missions = allMissions;
  private chosen = 0;
  private last = { x: 0, y: 0 };
  private frame!: Phaser.GameObjects.Graphics;
  private covers: Phaser.GameObjects.GameObject[][] = [];
  private lines: Phaser.GameObjects.Text[] = [];

  constructor() {
    super('HelperGames');
  }

  create() {
    arrive(this);
    landscape(this);
    this.missions = allMissions.filter((mission) => isOn(mission.id));
    this.chosen = 0;
    drawPanel(this.add.graphics(), 480, 244, 930, 470, { cut: 18 });
    this.covers = this.missions.map((mission, i) => {
      const { x, y } = this.place(i);
      cardPicture(this, x, y, mission.id, WIDTH - 10);
      const dark = this.add.rectangle(x, y, WIDTH - 10, LINE - 19, UI.dark, 0.72);
      const cross = this.add.graphics().lineStyle(8, UI.red).lineBetween(x - 18, y - 18, x + 18, y + 18).lineBetween(x + 18, y - 18, x - 18, y + 18);
      return [dark, cross];
    });
    this.frame = this.add.graphics();
    buttonBar(this, 112, 510, 'b', t('back'), 190);
    buttonBar(this, 848, 510, 'a', say('show'), 190);
    this.show();
  }

  update(time: number) {
    const { x, y } = this.place(this.chosen);
    this.frame.clear().lineStyle(6, 0xf6cf55, 0.75 + 0.25 * Math.sin(time / 150)).strokeRect(x - WIDTH / 2, y - LINE / 2 + 4, WIDTH, LINE - 9);
    if (leaving(this)) return;
    const { now } = input;
    const step = (now.x !== this.last.x ? now.x : 0) + (now.y !== this.last.y ? now.y : 0) * COLUMNS;
    this.last = { x: now.x, y: now.y };
    if (step && this.missions[this.chosen + step]) {
      this.chosen += step;
      audio.play('turn');
      this.show();
    }
    if (now.bHit) {
      audio.play('back');
      go(this, 'Helper', { row: 3 });
    } else if (now.aHit) {
      const { id } = this.missions[this.chosen];
      const hidden = saved.hidden.includes(id) ? saved.hidden.filter((other) => other !== id) : [...saved.hidden, id];
      // One game always stays.
      if (this.missions.every((mission) => hidden.includes(mission.id))) return audio.play('no');
      save({ hidden });
      audio.play('confirm');
      this.show();
    }
  }

  private place(i: number) {
    return { x: 480 + ((i % COLUMNS) - (COLUMNS - 1) / 2) * (WIDTH + 6), y: 62 + Math.floor(i / COLUMNS) * LINE };
  }

  private show() {
    this.missions.forEach(({ id }, i) => this.covers[i].forEach((part) => (part as Phaser.GameObjects.Graphics).setVisible(saved.hidden.includes(id))));
    this.lines.forEach((line) => line.destroy());
    const mission = this.missions[this.chosen];
    const checks = [
      { key: 'check.story', done: mission.storyChecked },
      { key: 'check.art', done: mission.artChecked },
      { key: 'check.translation', done: saved.language === 'de' || textsOf(mission.id, saved.language).translationChecked === true },
    ];
    this.lines = [
      label(this, 480, 360, translate(mission.id, 'title'), 'name', { width: 860, height: 40 }),
      ...checks.map(({ key, done }, i) =>
        label(this, 190 + i * 290, 420, `${say(key)}\n${say(done ? 'checked' : 'unchecked')}`, 'text', { width: 280, height: 64, size: 24, color: done ? UI.soft : UI.gold }),
      ),
    ];
  }
}
