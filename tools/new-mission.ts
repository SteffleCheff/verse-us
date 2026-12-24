// Makes a new mission from the template: npm run new-mission -- 14 jona
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const [number, id] = process.argv.slice(2);
const folder = `src/missions/${id}`;
const stop = (message: string) => {
  console.error(message);
  process.exit(1);
};
if (!Number.isInteger(Number(number)) || Number(number) < 1 || !/^[a-z][a-z0-9-]*$/.test(id ?? '')) {
  stop('So geht es: npm run new-mission -- 14 jona   (Nummer, dann Name aus Kleinbuchstaben)');
}
if (existsSync(folder)) stop(`${folder} gibt es schon.`);
for (const other of readdirSync('src/missions').filter((name) => existsSync(`src/missions/${name}/mission.json`))) {
  if (JSON.parse(readFileSync(`src/missions/${other}/mission.json`, 'utf8')).number === Number(number)) stop(`Die Nummer ${number} hat schon: ${other}`);
}
cpSync('src/missions/_template', folder, { recursive: true });
const mission = JSON.parse(readFileSync(`${folder}/mission.json`, 'utf8'));
writeFileSync(`${folder}/mission.json`, `${JSON.stringify({ ...mission, id, number: Number(number) }, null, 2)}\n`);
console.log(`Fertig: ${folder}\nWeiter mit docs/NEUE-MISSION.md. Ansehen: npm run dev, dann /?mission=${id}`);
