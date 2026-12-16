// How one photo crops in the frames a site uses (object-fit: cover with an object-position): a phone hero, a
// desktop hero, a wide band, and a landscape, square and portrait card, side by side in one JPEG. Use it to pick a
// photo for a frame and to find its focus before you build; the focus goes on the section as `focus` (or
// object-position). A face cut off on the phone hero shows here, not after the build.
//
// Usage, from the project root:
//   npm run crops -- <photo> [--focus="50% 40%"] [<out.jpg>]
//   npm run crops -- src/assets/stock/koe.jpg --focus="60% 45%"    → qa/crops-koe.jpg
import { mkdirSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import sharp from 'sharp';

const args = process.argv.slice(2);
const option = (name, fallback) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const [photo, outArg] = args.filter((arg) => !arg.startsWith('--'));
if (!photo) {
  console.error('Usage: npm run crops -- <photo> [--focus="50% 40%"] [<out.jpg>]');
  process.exit(1);
}
const out = outArg ?? join('qa', `crops-${basename(photo, extname(photo))}.jpg`);

// "60% 45%", "center", "left top"… → fractions, like CSS object-position.
const keywords = { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 };
const parts = option('focus', '50% 50%').trim().split(/\s+/);
const fraction = (part) => (part in keywords ? keywords[part] : parseFloat(part) / 100);
const [fx, fy] = [fraction(parts[0] ?? '50%'), fraction(parts[1] ?? parts[0] ?? '50%')];
if ([fx, fy].some(Number.isNaN)) {
  console.error('--focus takes percentages or keywords, e.g. --focus="60% 45%"');
  process.exit(1);
}

const frames = [
  { name: 'Gsm-hero', w: 390, h: 780 },
  { name: 'Desktophero', w: 1440, h: 810 },
  { name: 'Band', w: 1280, h: 560 },
  { name: 'Kaart 4:3', w: 800, h: 600 },
  { name: 'Vierkant', w: 600, h: 600 },
  { name: 'Staand 4:5', w: 480, h: 600 },
];
const H = 360; // every frame shown at this height
const gap = 12;
const label = 26;

const source = sharp(photo).rotate();
const { width: W, height: Hs } = await source.metadata();
const layers = [];
let x = 0;
for (const frame of frames) {
  const scale = Math.max(frame.w / W, frame.h / Hs);
  const rw = Math.round(W * scale);
  const rh = Math.round(Hs * scale);
  const crop = await sharp(photo)
    .rotate()
    .resize(rw, rh)
    .extract({ left: Math.round((rw - frame.w) * fx), top: Math.round((rh - frame.h) * fy), width: frame.w, height: frame.h })
    .toBuffer();
  const shownW = Math.round((frame.w / frame.h) * H);
  layers.push({ input: await sharp(crop).resize(shownW, H).toBuffer(), left: x, top: label });
  layers.push({
    input: Buffer.from(
      `<svg width="${shownW}" height="${label}"><text x="2" y="18" font-family="Helvetica, Arial" font-size="14" fill="#111">` +
        `${frame.name} ${frame.w}×${frame.h}</text></svg>`,
    ),
    left: x,
    top: 0,
  });
  x += shownW + gap;
}

mkdirSync(dirname(out), { recursive: true });
await sharp({ create: { width: x - gap, height: H + label, channels: 3, background: '#fff' } })
  .composite(layers)
  .jpeg({ quality: 82 })
  .toFile(out);
console.log(`✓ ${photo} with focus ${Math.round(fx * 100)}% ${Math.round(fy * 100)}% → ${out}`);
