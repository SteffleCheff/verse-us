// Prints every story on one page, to compare it with the Bible: npm run story   or with a language: npm run story -- it
import { missions, texts } from './missions.ts';

const language = process.argv[2];
for (const mission of missions.filter((one) => one.status === 'playable')) {
  const german = texts(mission.folder, 'de');
  const other = language ? texts(mission.folder, language) : {};
  console.log(`\n==== ${mission.number}. ${german.title}: ${german.subtitle} (${mission.scripture}) ====`);
  console.log(`Story checked: ${mission.storyChecked ? 'yes' : 'NO'}   Picture checked: ${mission.artChecked ? 'yes' : 'NO'}`);
  if (language) console.log(`Translation checked: ${other.translationChecked ? 'yes' : 'NO'}`);
  console.log('\nTexts');
  for (const [key, text] of Object.entries(german)) {
    if (key === 'translationChecked') continue;
    console.log(`  ${key}: ${text}${language ? `\n  ${' '.repeat(key.length)}  ${other[key] ?? '(missing)'}` : ''}`);
  }
  console.log('\nFacts with scripture');
  for (const fact of mission.facts) console.log(`  ${fact.scripture}: ${german[fact.textKey]}`);
  console.log('\nInvented for the game');
  for (const invented of mission.inventedForGameplay) console.log(`  - ${invented}`);
}
