import {SPLICE_CARDS,cardCopies} from '../src/cards.js';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist');
// Publish only browser files; the local Node server is not a production function.
await mkdir(path.join(output, 'designs'), { recursive: true });
for (const entry of ['index.html', 'card-studio.html', 'src', 'assets', 'designs/board-art-background.png']) {
  await cp(path.join(root, entry), path.join(output, entry), { recursive: true });
}
console.log('Static site built in dist/');
const pkg=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));

let commit=process.env.VERCEL_GIT_COMMIT_SHA||null;
if(!commit)try{commit=execFileSync('git',['-c','safe.directory=E:/Projects/escape_velocity','rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();}catch{}
await writeFile(path.join(output,'version.json'),JSON.stringify({version:pkg.version,commit,rules:'splice-v1',cardTypes:SPLICE_CARDS.length,totalCards:SPLICE_CARDS.reduce((n,c)=>n+cardCopies(c),0),hours:[4,8]},null,2)+'\n');
