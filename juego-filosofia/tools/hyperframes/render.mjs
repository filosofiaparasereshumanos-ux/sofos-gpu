// Saca un MP4 (o fotogramas de prueba) de una lección con HyperFrames.
//   node tools/hyperframes/render.mjs s1-01                 -> academia-video-s1-01.mp4 (carpeta actual)
//   node tools/hyperframes/render.mjs s1-01 --snap 5,40,90  -> PNG de esos segundos
// Necesita: npx hyperframes (npm i hyperframes), ffmpeg y Chrome/Chromium.
import { readFileSync, writeFileSync, mkdirSync, symlinkSync, existsSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const [key, flag, val] = process.argv.slice(2);
if (!/^s\d-\d\d(-p)?$/.test(key || '')) { console.error('uso: render.mjs sN-KK[-p] [--snap 1,2,3] [--out archivo.mp4]'); process.exit(1); }
const dir = join(process.env.HF_TMP || tmpdir(), 'hf-' + key);
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
let html = readFileSync(join(ROOT, 'academia/video', key + '.html'), 'utf8').replaceAll('../../img/', 'img/').replaceAll('../../audio/', 'audio/');
writeFileSync(join(dir, 'index.html'), html);
writeFileSync(join(dir, 'hyperframes.json'), JSON.stringify({ paths: { assets: 'assets' } }));
writeFileSync(join(dir, 'meta.json'), JSON.stringify({ id: key, name: key }));
for (const [a, b] of [['img', 'img'], ['audio', 'audio'], ['academia/video/assets', 'assets']]) if (!existsSync(join(dir, b))) symlinkSync(join(ROOT, a), join(dir, b));
const hf = process.env.HYPERFRAMES || 'npx';
const pre = hf === 'npx' ? ['hyperframes'] : [];
const args = flag === '--snap' ? ['snapshot', '--at', val] : ['render', '-o', resolve(flag === '--out' ? val : `academia-video-${key}.mp4`), '-f', '30', '-q', 'standard', '--quiet'];
const r = spawnSync(hf, [...pre, ...args], { cwd: dir, stdio: 'inherit' });
process.exit(r.status || 0);
