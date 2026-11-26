import fs from 'node:fs';
const edit=(f,fn)=>fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8')));
edit('tests/helpers.mjs',s=>s.replace('E.syncSanity(g,p);}',"p.inspirationSlots=(p.inspirationSlots||[]).filter(k=>!(p.schedule[k]||[]).length);E.syncSanity(g,p);}"));
edit('tests/economy-v19.test.mjs',s=>s.replace("assert.equal(p.sanity,4);finish(g);\n assert.equal(p.income,4)","assert.equal(p.sanity,3);finish(g);\n assert.equal(p.income,4)").replace('E.inspirationCount(p),7);assert.equal(p.sanity,4)','E.inspirationCount(p),7);assert.equal(p.sanity,3)').replace("[['C14',0,2]]","[['C14',0,2],['A02',0,2]]"));
edit('tests/sanity-state.test.mjs',s=>s.replace('assert.equal(p.sanity,9);assert.equal(E.slotHours','assert.equal(p.sanity,8);assert.equal(E.slotHours'));
edit('tests/weekly-bill.test.mjs',s=>s.replace("[['A07',1]]","[['A07',1],['A02',6]]"));
edit('src/engine.js',s=>s.replace("if(d.professional)return p.money<8;","if(d.professional&&!d.opportunity)return p.money<8;"));
edit('scripts/design-cardpool-v10.mjs',s=>s.replaceAll('未亮出的 8h 高级牌','未亮出的高级牌'));
edit('src/app.js',s=>s.replace('>移动</button>','>${getCard(c).capitalRatio?\'移动 / 调本金\':\'移动\'}</button>'));
