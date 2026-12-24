import Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import { isOn } from '../../core/extras.ts';
import { languages, t, translate } from '../../core/i18n.ts';
import { input } from '../../core/input.ts';
import { UI } from '../../core/palette.ts';
import { save, saved } from '../../core/storage.ts';
import { arrive, buttonBar, drawPanel, go, label, landscape, leaving } from '../../core/ui.ts';

const HOLD_SECONDS = 1.5;
const TOP = 78;
const GAP = 48;

interface Row {
  key: string;
  value?: () => string;
  act: () => void;
  /** Rows that delete something need A to be held. */
  hold?: boolean;
}

const say = (key: string) => translate('helper', key);
const onOff = (on: boolean) => t(on ? 'on' : 'off');

export class Helper extends Phaser.Scene {
  private rows: Row[] = [];
  private row = 0;
  private lastY = 0;
  private held = 0;
  private mark!: Phaser.GameObjects.Graphics;
  private sheep!: Phaser.GameObjects.Sprite;
  private values: Phaser.GameObjects.Text[] = [];

  constructor() {
    super('Helper');
  }

  create(data: { row?: number }) {
    arrive(this);
    landscape(this);
    this.row = data.row ?? 0;
    this.lastY = this.held = 0;
    this.rows = [
      { key: 'group', hold: true, act: () => this.newGroup() },
      { key: 'volume', value: () => `${Math.round(saved.volume * 100)} %`, act: () => this.louder() },
      { key: 'language', value: () => t('language.name'), act: () => this.nextLanguage() },
      { key: 'games', act: () => go(this, 'HelperGames') },
      ...(isOn('easier')
        ? [
            { key: 'bigText', value: () => onOff(saved.bigText), act: () => this.change({ bigText: !saved.bigText }) },
            { key: 'slow', value: () => onOff(saved.slow), act: () => save({ slow: !saved.slow }) },
          ]
        : []),
      { key: 'scores', hold: true, act: () => save({ best: {}, scores: {} }) },
    ];
    const g = this.add.graphics();
    drawPanel(g, 480, 246, 760, 456, { cut: 18 });
    label(this, 480, 44, say('title'), 'name', { width: 700, height: 40, color: UI.gold });
    this.mark = this.add.graphics();
    this.values = this.rows.map((row, i) => {
      const y = this.y(i);
      label(this, 176, y, say(row.key), 'text', { align: 'left', width: row.value ? 420 : 620, height: 40 });
      return label(this, 800, y, row.value?.() ?? '', 'text', { color: UI.soft }).setOrigin(1, 0.5);
    });
    this.sheep = this.add.sprite(144, this.y(this.row), 'core/sheep').setScale(2);
    label(this, 480, 440, say('hold'), 'small', { width: 700, height: 28, color: UI.soft });
    buttonBar(this, 112, 510, 'b', t('back'), 190);
    buttonBar(this, 848, 510, 'a', say('change'), 190);
  }

  update(time: number, delta: number) {
    const { y, a, aHit, bHit } = input.now;
    const row = this.rows[this.row];
    // The sheep jumps to the chosen row.
    this.sheep.y += (this.y(this.row) - 4 - this.sheep.y) * Math.min(1, delta / 60);
    this.sheep.setFrame(Math.floor(time / 180) % 2 ? 2 : 4);
    this.mark.clear();
    drawPanel(this.mark, 480, this.y(this.row), 700, 44, { cut: 8, fill: 0x1b57b5, shadow: false });
    if (row.hold && this.held) this.mark.fillStyle(UI.border, 0.7).fillRect(138, this.y(this.row) + 13, 684 * Math.min(1, this.held / HOLD_SECONDS), 6);
    this.rows.forEach(({ value }, i) => value && this.values[i].setText(value()));
    if (leaving(this)) return;

    if (y !== 0 && y !== this.lastY) {
      this.row = (this.row + y + this.rows.length) % this.rows.length;
      this.held = 0;
      audio.play('turn');
    }
    this.lastY = y;
    if (bHit) {
      audio.play('back');
      return go(this, 'Title');
    }
    if (aHit && !row.hold) {
      row.act();
      audio.play('confirm');
    }
    // A must be pressed here: holding it since the title does not count.
    if (row.hold && (aHit || (a && this.held))) {
      this.held += delta / 1000;
      if (this.held < HOLD_SECONDS) return;
      this.held = 0;
      this.finish(row);
    } else this.held = 0;
  }

  private finish(row: Row) {
    row.act();
    audio.play('success');
    this.cameras.main.flash(250, 255, 255, 255);
  }

  private y(row: number) {
    return TOP + 22 + row * GAP;
  }

  private newGroup() {
    save({ album: [] });
    go(this, 'Title');
  }

  private louder() {
    const volume = saved.volume >= 1 ? 0 : Math.round(saved.volume * 5 + 1) / 5;
    save({ volume });
    audio.setVolume(volume);
  }

  private nextLanguage() {
    this.change({ language: languages[(languages.indexOf(saved.language) + 1) % languages.length] });
  }

  /** Changes how texts look, so the screen is built again. */
  private change(what: Parameters<typeof save>[0]) {
    save(what);
    this.scene.restart({ row: this.row });
  }
}
