import type Phaser from 'phaser';
import { clamp, type GameEvent } from '../../core/game.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { ROW, THICK, TRUNK, leavesOf, rowY, type Branch, type ZacchaeusState } from './logic.ts';
import settings from './settings.json';

const PEOPLE = ['man', 'woman', 'harvester', 'child', 'naomi', 'shepherd', 'sister', 'harvester2', 'man'];
const UNDER = rowY(0);

export class MissionScene extends MissionView<ZacchaeusState> {
  readonly storyY = 116;
  private climber!: Sprite;
  private wood = new Map<Branch, { parts: Phaser.GameObjects.Image[]; tip: Sprite; row: number }>();
  private leaves = new Map<Branch, Sprite>();
  private twigs: Sprite[] = [];
  private people: Sprite[] = [];
  private bird!: Sprite;
  /** Seconds since he saw the road. */
  private since = 0;

  build() {
    const { add } = this.scene;
    const top = rowY(settings.rows + 1);
    add.image(480, 540, this.key('town')).setScale(2).setOrigin(0.5, 1).setDepth(-1000).setScrollFactor(1, 0.2);
    add.image(480, UNDER - 16, this.key('road')).setScale(2).setOrigin(0.5, 0).setDepth(-700);
    for (let i = 0; i < settings.rows * 2; i++) this.sprite('canopy', TRUNK + [-300, 260, -90, 330, 120, -210][i % 6], rowY(1.6 + i * 0.52), i % 3).setDepth(-800);
    for (let y = UNDER + 10; y > top; y -= ROW) add.image(TRUNK, y, this.key('trunk')).setScale(2).setOrigin(0.5, 1).setDepth(-300);
    // The crown of the tree hides the end of the trunk.
    for (let i = 0; i < 7; i++) this.sprite('canopy', TRUNK + (i - 3) * 90, rowY(settings.rows + 0.75 + (3 - Math.abs(i - 3)) * 0.35), i % 3).setDepth(-250);
    this.state.tree.forEach(({ branches, twig }, row) => {
      if (!row) return;
      for (const branch of branches) this.grow(branch, row);
      this.twigs[row] = this.sprite('twig', twig, rowY(row) + 6).setOrigin(0.5, 0).setDepth(-150);
    });
    this.people = PEOPLE.map((look) => this.sprite(`core/${look}`));
    this.bird = this.sprite('core/bird');
    this.climber = this.sprite('zacchaeus');
    this.scroll(1);
  }

  private grow(branch: Branch, row: number) {
    const { side, length, thin } = branch;
    const y = rowY(row) - 4;
    const wood = this.scene.add.image(TRUNK + side * (THICK - 12), y, this.key('branch'), thin ? 1 : 0).setOrigin(0, 0).setScale(side * 2, 2).setDepth(-200);
    wood.setCrop(0, 0, (length - THICK + 26) / 2, 16);
    const tip = this.sprite('tip', TRUNK + side * (length + 26), y + 40).setDepth(-190).setFlipX(side < 0);
    this.wood.set(branch, { parts: [wood], tip, row });
    if (branch.leaves !== null) this.leaves.set(branch, this.sprite('leaves', leavesOf(branch)!, y + 16, row % 2).setDepth(50));
  }

  get hero() {
    return this.climber;
  }

  update(seconds: number) {
    const { climber, jump, bending, phase, done, story, help, tree } = this.state;
    this.since = done ? this.since + seconds : 0;
    let y = rowY(climber.row);
    if (jump) {
      const part = 1 - Math.max(0, jump.left) / settings.jumpSeconds;
      const [from, to] = [rowY(jump.from), rowY(jump.to)];
      y = from + (to - from) * part - Math.sin(part * Math.PI) * (jump.to > jump.from ? 26 : 10);
    }
    let x = climber.x;
    const down = clamp((this.since - 1.6) / 2.6, 0, 1);
    if (done) {
      // He sees the road, then he hurries down the trunk.
      x += (TRUNK - 90 - x) * Math.min(1, down * 6);
      y += (UNDER - y) * down;
    }
    this.place(this.climber, x, y + Math.min(8, bending * 5), 20);
    this.animate(this.climber, (climber.moving && !story) || (down > 0 && down < 1), climber.facing, 11);
    if (jump || (done && (down === 0 || down === 1))) this.climber.setFrame(done && Math.floor(this.clock * 4) % 2 ? 0 : 9);
    if (bending > 0.8) this.climber.x += Math.round(Math.sin(this.clock * 40)) * 2;

    for (const [branch, { parts, tip, row }] of this.wood) {
      const here = bending > 0 && row === climber.row && (climber.x - TRUNK) * branch.side > THICK;
      parts.forEach((part) => part.setAngle(here ? branch.side * bending * 2.4 : 0));
      tip.setAngle(Math.sin(this.clock * 1.4 + row) * 2).setY(rowY(row) + 36 + (here ? bending * 14 : 0));
    }
    this.twigs.forEach((twig, row) => {
      const next = row === climber.row + 1 && !jump && phase === 'climb';
      twig.setAngle(Math.sin(this.clock * 2 + row) * (next ? 9 : 3)).setTint(next && (help || this.glow > 0.75) ? 0xffffa0 : 0xffffff);
    });
    for (const [branch, leaves] of this.leaves) if (branch.leaves === null) this.push(branch, leaves);

    this.people.forEach((one, i) => {
      // They come along the road and gather under the tree.
      const goal = 130 + i * 80 + (i > 2 ? 130 : 0);
      const start = -500 + i * 50 + Math.min(1, this.state.time / settings.seconds) * 330;
      const x = done ? start + (goal - start) * clamp(this.since / 2.4, 0, 1) : start + Math.sin(i) * 20;
      this.place(one, x, UNDER + 26 + (i % 3) * 12, 100 + i);
      this.animate(one, !done || this.since < 2.4, 1, 9);
      if (done && this.since >= 2.4) one.setFlipX(goal > TRUNK - 90);
    });
    const loop = (this.clock * 90) % 1500;
    this.place(this.bird, loop - 200, rowY(tree.length * 0.55) + Math.sin(this.clock) * 60, -780).setFrame(Math.floor(this.clock * 8) % 3);
    this.scroll(Math.min(1, seconds * (done ? 5 : 3.5)));
  }

  private push(branch: Branch, leaves: Sprite) {
    this.leaves.delete(branch);
    this.scene.tweens.add({ targets: leaves, y: leaves.y + 150, angle: 70, alpha: 0, duration: 700, ease: 'Quad.in', onComplete: () => leaves.destroy() });
  }

  private scroll(part: number) {
    const camera = this.scene.cameras.main;
    const goal = Math.min(UNDER - 370, this.climber.y - 370);
    camera.scrollY += (goal - camera.scrollY) * part;
  }

  onEvent(event: GameEvent) {
    if (event.type === 'slip') this.scene.cameras.main.shake(160, 0.005);
    if (event.type !== 'leaves' && event.type !== 'view') return;
    for (let i = 0; i < 12; i++) {
      const bit = this.scene.add.rectangle(event.x!, event.y!, 8, 6, [0x57a03e, 0x7fc04e, 0xb2dc74][i % 3]).setDepth(60);
      this.scene.tweens.add({ targets: bit, x: event.x! + Math.cos(i) * 90, y: event.y! + 60 + (i % 4) * 26, angle: 200, alpha: 0, duration: 800 + i * 30, onComplete: () => bit.destroy() });
    }
  }
}
