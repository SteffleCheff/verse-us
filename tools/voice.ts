// Lists all sentences to record: npm run voice
import { existsSync, writeFileSync } from 'node:fs';
import { missions, texts } from './missions.ts';

const spoken = (key: string) => key === 'how' || key === 'intro' || key === 'ending' || key === 'extra' || /^(story|fact)\./.test(key);
const lines = ['# Sentences to record', '', 'Save each sentence as an MP3 file with the name shown.', ''];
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
writeFileSync('voice-lines.md', lines.join('\n'));
console.log(`voice-lines.md is written. ${missing} recordings are missing.`);
