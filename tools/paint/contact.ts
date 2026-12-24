// Many pictures on one page, for looking at them: node tools/paint/contact.ts OUT.png FILE...
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { Canvas } from './canvas.ts';

const [out, ...files] = process.argv.slice(2);
const pictures = files.map((file) => PNG.sync.read(readFileSync(file)));
const page = new Canvas(400, 900, '#96A08C');
let [x, y, row] = [2, 2, 0];
for (const png of pictures) {
  if (x + png.width > 398) [x, y, row] = [2, y + row + 3, 0];
  for (let i = 0; i < png.width * png.height; i++)
    if (png.data[i * 4 + 3]) page.px(x + (i % png.width), y + Math.floor(i / png.width), '#' + png.data.subarray(i * 4, i * 4 + 3).toString('hex'));
  x += png.width + 3;
  row = Math.max(row, png.height);
}
const cut = new Canvas(400, y + row + 3);
cut.draw(page, 0, 0);
cut.save(out);
