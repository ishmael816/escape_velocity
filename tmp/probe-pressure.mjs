import fs from 'node:fs';
fs.mkdirSync('tmp/pressure-probe/src',{recursive:true});
fs.cpSync('src','tmp/pressure-probe/src',{recursive:true});
const d=(await import('../src/cardpool-data.js')).default;
for(const c of d.cards)if(['A-E','B-E','C-E'].includes(c.id))c.stress=1;
fs.writeFileSync('tmp/pressure-probe/src/cardpool-data.js','export default '+JSON.stringify(d)+';\n');
