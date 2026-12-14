// Marshlight: Wild Catch — hand-in builder.
// Copies game/ and screenshots/ into the output directory and writes the
// dossier with the kit's own buildDossier, byte for byte deterministic.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const root = new URL('.', import.meta.url).pathname;

for (const name of ['game', 'screenshots']) {
  const src = join(root, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) throw new Error('missing ' + name + '/ in repository');
  rmSync(dst, { recursive: true, force: true });
  mkdirSync(dst, { recursive: true });
  cpSync(src, dst, { recursive: true });
}
const shots = readdirSync(join(outDir, 'screenshots')).sort();
if (shots.length < 3 || shots.length > 4) throw new Error('need 3 or 4 screenshots, found ' + shots.length);

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('marshlight: wrote game/, screenshots/ (' + shots.join(', ') + '), dossier.json ' + dossier.length + ' bytes');
