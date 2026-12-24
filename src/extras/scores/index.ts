import type { Extra } from '../../core/extras.ts';
import { missionById } from '../../core/missions.ts';
import { Scores, isGood } from './Scores.ts';

/** High scores without names: the child picks an animal. Not for easy games. */
export const extra: Extra = {
  scenes: [Scores],
  afterGame: (result) => (!result.together && missionById(result.mission).difficulty !== 'leicht' && isGood(result) ? 'Scores' : null),
};
