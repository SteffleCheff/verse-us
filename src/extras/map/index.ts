import type { Extra } from '../../core/extras.ts';
import { PlaceMap } from './PlaceMap.ts';
import data from './places.json';

/** After the fact, a map shows where the story happened. Stories without a known place have no map. */
export const extra: Extra = {
  scenes: [PlaceMap],
  afterGame: ({ mission }) => (mission in data.places ? 'PlaceMap' : null),
};
