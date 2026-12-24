import type Phaser from 'phaser';
import { shownMissions, type Extra } from '../../core/extras.ts';
import { audio } from '../../core/audio.ts';
import { translate } from '../../core/i18n.ts';
import { input } from '../../core/input.ts';
import { UI } from '../../core/palette.ts';
import { saved } from '../../core/storage.ts';
import { go, label, leaving, panel } from '../../core/ui.ts';
import { Album } from './Album.ts';

/** One landscape that all children of a group fill together, one picture for each game. */
export const extra: Extra = {
  scenes: [Album],
  carousel: (scene: Phaser.Scene) => {
    const missions = shownMissions();
    const done = missions.filter(({ id }) => saved.album.includes(id)).length;
    const arrow = scene.add.triangle(26, 40, 0, 12, 9, 0, 18, 12, UI.border);
    scene.add.container(0, 0, [
      panel(scene, 100, 40, 190, 44, { cut: 8 }),
      arrow,
      label(scene, 112, 39, `${translate('album', 'title')} ${done}/${missions.length}`, 'text', { width: 140, height: 34 }),
    ]).setDepth(200);
    return () => {
      arrow.y = 40 + Math.round(Math.sin(scene.time.now / 250)) * 2;
      if (input.now.y !== -1 || leaving(scene)) return;
      audio.play('confirm');
      go(scene, 'Album');
    };
  },
  afterGame: ({ mission }) => (saved.album.includes(mission) ? null : 'Album'),
};
