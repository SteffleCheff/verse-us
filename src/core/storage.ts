export const languages = ['de', 'en', 'it', 'es', 'ru'] as const;
export type Language = (typeof languages)[number];

interface Saved {
  language: Language;
  lastMission: string;
  /** null: spoken in easy missions only. */
  voice: boolean | null;
  volume: number;
  /** Games that the helper menu hides. */
  hidden: string[];
  /** All results of each game, the best one first. An animal stands for the child. */
  scores: Record<string, { animal: string; score: number; day?: string }[]>;
  bigText: boolean;
  slow: boolean;
}

const KEY = 'verse-us';
const empty = (): Saved => ({ language: 'de', lastMission: 'ruth', voice: null, volume: 0.8, hidden: [], scores: {}, bigText: false, slow: false });

/** Folders that were renamed. Results saved under the old names stay. */
const RENAMED: Record<string, string> = { elia: 'elijah', nehemia: 'nehemiah', paulus: 'paul' };
const newName = (mission: string) => RENAMED[mission] ?? mission;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Takes only what has the right form, so that damaged data can never stop the game. */
export function clean(data: unknown): Saved {
  const result = empty();
  if (!isObject(data)) return result;
  if (languages.includes(data.language as Language)) result.language = data.language as Language;
  if (typeof data.lastMission === 'string') result.lastMission = newName(data.lastMission);
  if (typeof data.voice === 'boolean') result.voice = data.voice;
  if (typeof data.volume === 'number' && data.volume >= 0 && data.volume <= 1) result.volume = data.volume;
  if (Array.isArray(data.hidden)) result.hidden = data.hidden.filter((id) => typeof id === 'string').map(newName);
  for (const key of ['bigText', 'slow'] as const) if (typeof data[key] === 'boolean') result[key] = data[key];
  for (const [mission, list] of Object.entries(isObject(data.scores) ? data.scores : {})) {
    if (!Array.isArray(list)) continue;
    result.scores[newName(mission)] = list
      .filter((entry) => isObject(entry) && typeof entry.animal === 'string' && Number.isFinite(entry.score))
      .sort((a, b) => b.score - a.score);
  }
  return result;
}

function load(): Saved {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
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
