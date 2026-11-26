import {readFileSync,writeFileSync} from 'node:fs';
import {CARDS} from '../src/cards.js';
const before=JSON.stringify(CARDS,null,2);
Object.assign(CARDS.find(d=>d.id==='tutoring'),{gain:{money:3}});
Object.assign(CARDS.find(d=>d.id==='market-service'),{gain:{money:4},stress:2});
let s=readFileSync('src/cards.js','utf8').replace(before,JSON.stringify(CARDS,null,2));writeFileSync('src/cards.js',s);
