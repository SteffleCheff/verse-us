import { shownMissions, type Extra } from '../../core/extras.ts';
import { saved } from '../../core/storage.ts';
import { MoreFacts } from './MoreFacts.ts';

/** One more fact, from another game. It comes when the album has nothing new to show. */
export const extra: Extra = {
  scenes: [MoreFacts],
  afterGame: ({ mission }) => (saved.album.includes(mission) && shownMissions().length > 1 ? 'MoreFacts' : null),
};
