import { existsSync, readFileSync, readdirSync } from 'node:fs';

const readJson = (path: string) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {});

/** All missions except the template, in the order of their numbers. */
export const missions = readdirSync('src/missions')
  .filter((id) => id !== '_template' && existsSync(`src/missions/${id}/mission.json`))
  .map((id) => ({ ...readJson(`src/missions/${id}/mission.json`), id, folder: `src/missions/${id}` }))
  .sort((a, b) => a.number - b.number);

export const texts = (folder: string, language: string): Record<string, string> => readJson(`${folder}/text.${language}.json`);
