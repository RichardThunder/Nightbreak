import { writeFileSync } from 'node:fs';
import { header, bundle } from './build-shared.mjs';

const output = new URL('./极夜对决-十三斗士.html', import.meta.url);
writeFileSync(output, header + bundle() + '\n</script></body></html>\n');
console.log('已构建 ' + decodeURI(output.pathname));
