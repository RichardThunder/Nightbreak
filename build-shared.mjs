import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
export const read = (file) => readFileSync(new URL('./' + file, import.meta.url), 'utf8');
export const header = read('src/head.html');
const modules = [
  'core',
  'audio',
  'modes',
  'arsenal',
  'combat',
  'keyboard',
  'input',
  'art',
  'stage',
  'lobby',
  'effects',
  'vfx',
  'hud',
  'loop',
];
const inlineImage = (data) => 'data:image/webp;base64,' + data.toString('base64');
export function bundle(assets = read('src/assets.js'), imageSource = inlineImage) {
  const sheets = ['long', 'zai', 'duo'].map((name) =>
    imageSource(readFileSync(new URL('./src/sprites/' + name + '.webp', import.meta.url))),
  );
  // sprites.js records the original sheet count before core.js loads the full roster.
  const code = [
    '\n// assets\n' + assets,
    '\n// sprites\n' + read('src/sprites.js') + '\nfiles.push(...' + JSON.stringify(sheets) + ');',
    ...modules.map((m) => '\n// ' + m + '\n' + read('src/' + m + '.js')),
  ].join('\n');
  new Script('"use strict";' + code);
  return code;
}
