import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Script } from 'node:vm';
import { read, header, bundle } from './build-shared.mjs';

// The site is deliberately isolated from the downloadable release and repository files.
const site = new URL('./dist/site/', import.meta.url);
rmSync(site, { force: true, recursive: true });
for (const dir of ['icons/', 'assets/']) mkdirSync(new URL(dir, site), { recursive: true });
const digest = (data) => createHash('sha256').update(data).digest('hex').slice(0, 16);
const hashes = {};
function emit(name, data) {
  writeFileSync(new URL(name, site), data);
  hashes[name] = digest(data);
  return './' + name;
}
const emitImage = (data) => emit('assets/' + digest(data) + '.webp', data);
for (const size of [180, 192, 512]) {
  const path = 'icons/' + size + '.png';
  emit(path, readFileSync(new URL('./web/' + path, import.meta.url)));
}
emit('manifest.webmanifest', read('web/manifest.webmanifest'));

// Keep the supplied animations and original soundtrack timing, including sound-sprite offsets.
// AAC works on WebKit versions that cannot decode the original Ogg containers.
const work = mkdtempSync(join(tmpdir(), 'nightbreak-aac-'));
let assets;
try {
  let clips = 0;
  assets = read('src/assets.js').replace(
    /"(data:image\/webp;base64,)?([A-Za-z0-9+/=]{1000,})"/g,
    (_, image, raw) => {
      const data = Buffer.from(raw, 'base64');
      if (image) return JSON.stringify(emitImage(data));
      if (data.toString('ascii', 0, 4) !== 'OggS') throw Error('Unexpected audio asset');
      const path = join(work, clips + '.m4a');
      execFileSync(
        'ffmpeg',
        [
          '-v',
          'error',
          '-i',
          'pipe:0',
          '-map_metadata',
          '-1',
          '-c:a',
          'aac',
          '-b:a',
          clips++ ? '144k' : '112k',
          '-movflags',
          '+faststart',
          path,
        ],
        { input: data },
      );
      return JSON.stringify(readFileSync(path).toString('base64'));
    },
  );
  if (clips !== 2 || !assets.includes('.webp') || assets.includes('data:image'))
    throw Error('Incomplete assets');
} finally {
  rmSync(work, { recursive: true, force: true });
}
const code = '"use strict";' + bundle(assets, emitImage);
const script = emit('assets/game-' + digest(code) + '.js', code);
const boot = read('web/start.js').replace('__GAME__', script);
new Script(boot);
const page =
  header
    .slice(0, header.lastIndexOf('<script>'))
    .replace('</head>', read('web/meta.html') + '</head>')
    .replace(/<div id="load">[^<]*<\/div>/, read('web/loading.html')) +
  '<script>\n' +
  boot +
  '\n</script></body></html>\n';
emit('index.html', page);
const template = read('web/sw.js');
const version = digest(template + JSON.stringify(hashes));
const worker = template.replace('__BUILD__', version).replace('__FILES__', JSON.stringify(hashes));
new Script(worker);
writeFileSync(new URL('sw.js', site), worker);
console.log('Nightbreak Pages', version, Object.keys(hashes).length, 'offline files');
