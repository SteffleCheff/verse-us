import type Phaser from 'phaser';
import { isOn } from './extras.ts';
import { t } from './i18n.ts';
import type { MissionInfo } from './missions.ts';
import { UI } from './palette.ts';
import { label, panel } from './ui.ts';

/** Two children play at the same time: one has the stick, the other the two buttons. The rules stay the same. Ends at the title. */
export const pair = { on: false };

/** Only games in which both have something to do all the time. */
export const forTwo = (mission: MissionInfo) => Boolean(mission.forTwo) && isOn('together');

/** Both children stand on the bar with the stick and the buttons, each above their own part. */
export function children(scene: Phaser.Scene) {
  return [['core/child', 1, 150], ['core/sister', 2, 480]].flatMap(([key, number, x]) => [
    scene.add.sprite(Number(x) - 66, 470, String(key)).setScale(2).setOrigin(0.5, 1),
    panel(scene, Number(x) + 14, 446, 116, 34, { cut: 8, shadow: false }),
    label(scene, Number(x) + 14, 446, t('together.child', { number }), 'text', { color: UI.gold, width: 108 }),
  ]);
}
