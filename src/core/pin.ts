import type Phaser from 'phaser';

/** Keeps something at its place on the screen while a wide game scrolls. */
export function pin<T extends Phaser.GameObjects.GameObject>(object: T): T {
  (object as unknown as Phaser.GameObjects.Components.ScrollFactor).setScrollFactor?.(0);
  if ('list' in object) (object as unknown as Phaser.GameObjects.Container).list.forEach(pin);
  return object;
}
