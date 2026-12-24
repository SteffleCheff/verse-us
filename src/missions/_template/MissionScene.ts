import { MissionView, type Sprite } from '../../core/view.ts';
import type { State } from './logic.ts';
import settings from './settings.json';

/** Draws the game. The rules are in logic.ts. */
export class MissionScene extends MissionView<State> {
  /** The figure of the player; the core shows its name (text "hero") at the start. */
  private child!: Sprite;
  private things: Sprite[] = [];

  build() {
    this.backdrop('core/background');
    this.child = this.sprite('core/child');
    this.things = this.state.things.map(() => this.sprite('core/star'));
  }

  get hero() {
    return this.child;
  }

  update() {
    const { hero, things, collected } = this.state;
    this.place(this.child, hero.x, hero.y);
    this.animate(this.child, hero.moving, hero.facing);
    this.things.forEach((sprite, i) => {
      this.place(sprite, things[i].x, things[i].y);
      sprite.setAlpha(this.state.help ? this.glow : 1).setVisible(collected < settings.stars);
    });
  }
}
