// Checks all card pictures and makes very large ones smaller: npm run art
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { missions } from './missions.ts';

const RATIO = 74 / 156;
const MAX_WIDTH = 936;

for (const mission of missions) {
  const path = `${mission.folder}/art/card.png`;
  const report = (text: string) => console.log(`${String(mission.number).padStart(2)}. ${mission.id.padEnd(12)} ${text}`);
  if (!existsSync(path)) {
    report('fehlt: im Spiel steht "Bild folgt"');
    continue;
  }
  const picture = PNG.sync.read(readFileSync(path));
  const frames = Math.max(1, Math.round(picture.height / (picture.width * RATIO)));
  const ratio = picture.height / frames / picture.width;
  const notes = [mission.artStatus === 'final' ? 'fertig' : 'gezeichnet', `${picture.width} x ${picture.height / frames}`];
  if (frames > 1) notes.push(`${frames} Bilder`);
  if (Math.abs(ratio - RATIO) > 0.03) notes.push('ACHTUNG: Das Bild sollte etwa 2,1 mal so breit wie hoch sein');
  if (!mission.artChecked) notes.push('noch nicht mit der Bibel verglichen');
  if (picture.width > MAX_WIDTH) {
    const small = new PNG({ width: MAX_WIDTH, height: Math.round((picture.height * MAX_WIDTH) / picture.width) });
    for (let y = 0; y < small.height; y++)
      for (let x = 0; x < small.width; x++) {
        const from = (Math.floor((y * picture.height) / small.height) * picture.width + Math.floor((x * picture.width) / small.width)) * 4;
        picture.data.copy(small.data, (y * small.width + x) * 4, from, from + 4);
      }
    writeFileSync(path, PNG.sync.write(small));
    notes.push(`verkleinert auf ${small.width} x ${small.height}`);
  }
  report(notes.join(', '));
}
