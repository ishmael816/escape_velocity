import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const sharp=require('C:/Users/luozhongqian/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
await sharp(new URL('./card-ratio-guide.svg',import.meta.url).pathname.replace(/^\/(\w:)/,'$1')).png().toFile('E:/Projects/escape_velocity/designs/escape-plan/card-ratio-guide.png');
