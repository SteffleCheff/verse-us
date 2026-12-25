// Makes a new mission from the template: npm run new-mission -- 22 jonah
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const [number, id] = process.argv.slice(2);
const folder = `src/missions/${id}`;
const stop = (message: string) => {
  console.error(message);
  process.exit(1);
};
if (!Number.isInteger(Number(number)) || Number(number) < 1 || !/^[a-z][a-z0-9-]*$/.test(id ?? '')) {
  stop('Usage: npm run new-mission -- 22 jonah   (number, then a name in lower case)');
}
if (existsSync(folder)) stop(`${folder} already exists.`);
for (const other of readdirSync('src/missions').filter((name) => existsSync(`src/missions/${name}/mission.json`))) {
  if (JSON.parse(readFileSync(`src/missions/${other}/mission.json`, 'utf8')).number === Number(number)) stop(`Number ${number} is already used by ${other}`);
}
cpSync('src/missions/_template', folder, { recursive: true });
const mission = JSON.parse(readFileSync(`${folder}/mission.json`, 'utf8'));
writeFileSync(`${folder}/mission.json`, `${JSON.stringify({ ...mission, id, number: Number(number) }, null, 2)}\n`);
console.log(`Done: ${folder}\nNext steps: docs/NEW-GAME.md. To see it: npm run dev, then open /?mission=${id}`);
