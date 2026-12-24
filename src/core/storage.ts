import type { Language } from './i18n.ts';

export interface Best {
  score: number;
  stars: number;
}

interface Saved {
  language: Language;
  best: Record<string, Best>;
  lastMission: string;
  /** null: spoken in easy missions only. */
  voice: boolean | null;
  volume: number;
  /** Games that the helper menu hides. */
  hidden: string[];
  /** The games this group has finished. */
  album: string[];
  /** The best five of each game. An animal stands for the child. */
  scores: Record<string, { animal: string; score: number }[]>;
  bigText: boolean;
  slow: boolean;
}

const KEY = 'verse-us';
const empty = (): Saved => ({ language: 'de', best: {}, lastMission: 'ruth', voice: null, volume: 0.8, hidden: [], album: [], scores: {}, bigText: false, slow: false });

function load(): Saved {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return empty();
  }
}

export const saved = load();

/** Changes some values and keeps them on this device. The game goes on if saving is not possible. */
export function save(change: Partial<Saved>) {
  Object.assign(saved, change);
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Private windows can refuse to save. The values still hold until the page is closed.
  }
}

export function saveBest(mission: string, result: Best) {
  const old = saved.best[mission] ?? { score: 0, stars: 0 };
  const best = { score: Math.max(old.score, result.score), stars: Math.max(old.stars, result.stars) };
  save({ best: { ...saved.best, [mission]: best } });
}
