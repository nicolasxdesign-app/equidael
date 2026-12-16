// The QR code for the flyer of a demo: the demo's address with ?bron=flyer, so a scan is reported to Vexio
// (src/components/DemoVisit.astro) and the answer on /voorstel says the visitor came through the flyer.
// Writes an SVG (sharp at any print size, for the printer) and a 1200 px PNG (for a document or a preview) to
// werk/flyer/, which stays out of git.
//
// Usage, from the project root:
//   npm run qr                          the demo (demoUrl in site.config.ts) with ?bron=flyer
//   npm run qr -- --pad=/voorstel       straight to the proposal
//   npm run qr -- --bron=beurs          another source, e.g. a trade fair; the mail to Nicolas names it
//   npm run qr -- --url=https://…       any other address, as it is
// Check it before printing: scan it with a phone and see that the demo opens. Your own scans are reported too,
// unless this phone opened the demo once with ?ik=vexio.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import QRCode from 'qrcode';

const args = process.argv.slice(2);
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);

const config = readFileSync('src/site.config.ts', 'utf8');
const value = (key) => config.match(new RegExp(`^\\s{2}${key}:\\s*'([^']*)'`, 'm'))?.[1] ?? '';

let target = option('url');
if (!target) {
  const base = value('demoUrl') || value('previewUrl');
  if (!base) {
    console.error('No demoUrl (or previewUrl) in site.config.ts. Fill it in, or pass --url=https://…');
    process.exit(1);
  }
  const bron = option('bron') ?? 'flyer';
  if (!/^[a-z0-9-]{1,20}$/.test(bron)) {
    console.error(`--bron=${bron}: use lowercase letters, digits and dashes, at most 20 (DemoVisit.astro ignores anything else).`);
    process.exit(1);
  }
  const url = new URL(option('pad') ?? '/', base);
  url.searchParams.set('bron', bron);
  target = url.href;
}

// Dark on white with a quiet zone of 4 modules: what every phone camera reads, also on coloured paper. Error
// correction M survives a small scratch or fold without making the code much denser.
const settings = { errorCorrectionLevel: 'M', margin: 4, color: { dark: '#000000', light: '#ffffff' } };
const out = join('werk', 'flyer');
mkdirSync(out, { recursive: true });
const name = `qr-${new URL(target).searchParams.get('bron') ?? 'link'}`;
writeFileSync(join(out, `${name}.svg`), await QRCode.toString(target, { ...settings, type: 'svg' }));
await QRCode.toFile(join(out, `${name}.png`), target, { ...settings, width: 1200 });

console.log(`✓ ${target}`);
console.log(`  ${join(out, `${name}.svg`)} (for print) and ${join(out, `${name}.png`)} (1200 px)`);
console.log('  Print it at least 2.5 cm wide, and scan it with a phone before the flyers go out.');
