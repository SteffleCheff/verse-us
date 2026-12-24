// Shows a picture enlarged on a grey ground: node tools/paint/preview.ts IN.png OUT.png 6
import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const [input, output, factor = '6'] = process.argv.slice(2);
const from = PNG.sync.read(readFileSync(input));
const size = Number(factor);
const to = new PNG({ width: from.width * size, height: from.height * size });
for (let y = 0; y < to.height; y++)
  for (let x = 0; x < to.width; x++) {
    const i = (Math.floor(y / size) * from.width + Math.floor(x / size)) * 4;
    const color = from.data[i + 3] ? from.data.subarray(i, i + 3) : [150, 160, 140];
    to.data.set([...color, 255], (y * to.width + x) * 4);
  }
writeFileSync(output, PNG.sync.write(to));
