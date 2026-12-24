import type Phaser from 'phaser';
import { audio } from './audio.ts';
import type { Controls } from './input.ts';
import { t } from './i18n.ts';
import { missionById } from './missions.ts';
import { UI } from './palette.ts';
import { save, saved } from './storage.ts';
import { pin } from './pin.ts';
import { drawPanel, label } from './ui.ts';

const rows = ['resume', 'restart', 'overview', 'title', 'voice'] as const;
type Choice = Exclude<(typeof rows)[number], 'voice'>;

export class Pause {
  private box: Phaser.GameObjects.Container;
  private marks: Phaser.GameObjects.Graphics[] = [];
  private voiceLabel: Phaser.GameObjects.Text;
  private row = 0;
  private lastY = 0;

  constructor(scene: Phaser.Scene, depth: number) {
    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.55).fillRect(0, 0, 960, 540);
    drawPanel(g, 480, 270, 440, 420, { cut: 18 });
    this.box = scene.add.container(0, 0, [g, label(scene, 480, 92, t('pause'), 'name', { color: UI.gold })]).setDepth(depth);
    const labels = rows.map((row, i) => {
      const y = 148 + i * 62;
      const mark = scene.add.graphics();
      drawPanel(mark, 480, y, 380, 52, { cut: 10, fill: 0x1b57b5, shadow: false });
      const words = label(scene, 480, y, t(`pause.${row}`), 'name', { width: 350, height: 44 });
      this.marks.push(mark);
      this.box.add([mark, words]);
      return words;
    });
    pin(this.box);
    this.voiceLabel = labels[4];
    this.show();
  }

  update(input: Controls): Choice | null {
    if (input.y !== 0 && input.y !== this.lastY) {
      this.row = (this.row + input.y + rows.length) % rows.length;
      audio.play('turn');
      this.show();
    }
    this.lastY = input.y;
    if (input.bHit) return 'resume';
    if (!input.aHit) return null;
    audio.play('confirm');
    const row = rows[this.row];
    if (row !== 'voice') return row;
    save({ voice: !this.voiceOn() });
    this.show();
    return null;
  }

  close() {
    this.box.destroy();
  }

  private voiceOn() {
    return saved.voice ?? missionById(saved.lastMission)?.difficulty === 'leicht';
  }

  private show() {
    this.marks.forEach((mark, i) => mark.setVisible(i === this.row));
    this.voiceLabel.setText(`${t('pause.voice')}: ${t(this.voiceOn() ? 'on' : 'off')}`);
  }
}
