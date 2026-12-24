import names from './names.json';
import { saved } from './storage.ts';

export const languages = ['de', 'en', 'it', 'es', 'ru'] as const;
export type Language = (typeof languages)[number];
export type Texts = Record<string, string | boolean>;

const files = import.meta.glob<Texts>(['./text.*.json', '../missions/*/text.*.json', '../extras/*/text.*.json'], {
  eager: true,
  import: 'default',
});

/** All texts of one folder: "core", or the name of a mission or extra. */
export function textsOf(owner: string, language: Language): Texts {
  const path = Object.keys(files).find((file) =>
    owner === 'core' ? file === `./text.${language}.json` : file.endsWith(`/${owner}/text.${language}.json`),
  );
  return path ? files[path] : {};
}

/** The text in the chosen language, or in German where a translation is missing. */
export function translate(owner: string, key: string, values: Record<string, string | number> = {}) {
  const text = textsOf(owner, saved.language)[key] ?? textsOf(owner, 'de')[key] ?? key;
  return String(text).replace(/\{(\w+)\}/g, (whole, name) => String(values[name] ?? whole));
}

export const t = (key: string, values?: Record<string, string | number>) => translate('core', key, values);

/** "Ruth 2:17" with the name of the Bible book in the chosen language. */
export function scripture(reference: string) {
  const [, book, place] = /^(.+?) ([\d:, –-]+)$/.exec(reference) ?? [];
  const translated = (names.books as Record<string, Record<Language, string>>)[book];
  if (!translated) throw new Error(`Unknown Bible book in "${reference}"`);
  return `${translated[saved.language]} ${place}`;
}
