import type { Extra } from '../../core/extras.ts';
import { shownMissions } from '../../core/extras.ts';
import { input } from '../../core/input.ts';
import { go } from '../../core/ui.ts';

const QUIET_SECONDS = 25;
let last = '';

/** When nobody is there, the title shows the demo of any game, so that people come and look. A starts that game at once. */
export const extra: Extra = {
  title: (scene) => {
    let quiet = 0;
    return (seconds) => {
      const { x, y, a, b } = input.now;
      quiet = x || y || a || b ? 0 : quiet + seconds;
      if (quiet < QUIET_SECONDS) return;
      const others = shownMissions().filter(({ id, status }) => status === 'playable' && id !== last);
      if (!others.length) return;
      last = others[Math.floor(Math.random() * others.length)].id;
      go(scene, 'Play', { mission: last });
    };
  },
};
