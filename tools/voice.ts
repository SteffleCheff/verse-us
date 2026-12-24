// Lists all sentences to record: npm run voice
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { missions, texts } from './missions.ts';

const spoken = (key: string) => key === 'how' || key === 'intro' || key === 'ending' || key === 'extra' || /^(story|fact)\./.test(key);
const lines = ['# Sprechtexte', '', 'Jeden Satz als MP3 unter dem angegebenen Namen speichern.', ''];
let missing = 0;
for (const mission of missions.filter((one) => one.status === 'playable')) {
  const german = texts(mission.folder, 'de');
  lines.push(`## ${mission.number}. ${german.title}`, '');
  for (const [key, text] of Object.entries(german).filter(([key]) => spoken(key))) {
    const file = `${mission.folder}/voice/${key}.de.mp3`;
    if (!existsSync(file)) missing++;
    lines.push(`- [${existsSync(file) ? 'x' : ' '}] \`${file}\`: ${text}`);
  }
  lines.push('');
}
mkdirSync('_handoff', { recursive: true });
writeFileSync('_handoff/SPRECHTEXTE.md', lines.join('\n'));
console.log(`_handoff/SPRECHTEXTE.md ist geschrieben. Es fehlen ${missing} Aufnahmen.`);
