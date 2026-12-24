import type { Language } from './i18n.ts';

interface Saved {
  language: Language;
  lastMission: string;
  /** null: spoken in easy missions only. */
  voice: boolean | null;
  volume: number;
  /** Games that the helper menu hides. */
  hidden: string[];
  /** All results of each game, the best one first. An animal stands for the child. */
  scores: Record<string, { animal: string; score: number }[]>;
  bigText: boolean;
  slow: boolean;
}

const KEY = 'verse-us';
const empty = (): Saved => ({ language: 'de', lastMission: 'ruth', voice: null, volume: 0.8, hidden: [], scores: {}, bigText: false, slow: false });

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
