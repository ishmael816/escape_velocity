import {readFileSync,writeFileSync} from 'node:fs';
function edit(path,fn){const before=readFileSync(path,'utf8'),after=fn(before);if(before===after)throw Error('No edit: '+path);writeFileSync(path,after);}
edit('src/engine.js',s=>s.replace('version:11,','version:12,opportunity:null,opportunityHistory:[],resolutionQueue:null,')
 .replace("g.timeline=[];g.cursor=0;g.inspectionResolved=false;","g.timeline=[];g.cursor=0;g.resolutionQueue=null;g.inspectionResolved=false;")
 .replace(/^export function refresh\(.*\n/m,'')
 .replace("\n}\nfunction resolveSlot",`\n if(d.opportunity){
  if(g.previewMode)log(g,p,'寻找机会：候选与花费待执行时决定，未计入试算。','warning',s);
  else g.opportunity={player:p.id,source:d.name,sourceType:d.id,...d.opportunity,stage:'lane',lane:null,options:[],retried:false,seen:[],bought:null};
 }
}\nfunction resolveSlot`)
 .replace('&&getCard(c).dice)', '&&(getCard(c).dice||getCard(c).opportunity))')
 .replace(/^ if\(p.money<10\).*\n/m,' pass(g,p.id);\n'));
edit('scripts/design-cardpool-v10.mjs',s=>s.replaceAll('0.11','0.12').replace('支持牌规则见 [v0.12 实验说明](support-design-v0.12.md)。','找牌活动见 [v0.12 实验说明](opportunity-design-v0.12.md)；支持牌规则沿用 [v0.11](support-design-v0.11.md)。'));
edit('scripts/export-runtime-v10.mjs',s=>s.replace('the reviewed v0.10 card pool.','the reviewed card pool.').replace('Exported v0.10 runtime card pool.','Exported runtime card pool.'));
edit('scripts/check-cardpool-v10.mjs',s=>s.replace('cards.size,52','cards.size,56').replace('group.length,13','group.length,14').replace("kind==='growth').length,4","kind==='growth').length,5").replace('[[2,14],[4,18],[8,20]]','[[2,17],[4,19],[8,20]]').replace('52 种市场牌；每色 4 归档','56 种市场牌；每色 5 归档').replace('分别 14/18/20','分别 17/19/20'));
edit('package.json',s=>s.replace('0.11.0','0.12.0'));
edit('tests/engine.test.mjs',s=>s.replace('g.version,11','g.version,12').replace('CARDS.length,36','CARDS.length,40').replace(/^test\('refresh draws.*\n/m,"test('整备只拿钱，不破坏公共市场',()=>{const g=make(),before=structuredClone(g.market),money=g.players[0].money;E.pass(g,0);assert.deepEqual(g.market,before);assert.equal(g.players[0].money,money+1);assert.equal(E.refresh,undefined);});\n"));
edit('scripts/simulate.mjs',s=>s.replace('  E.resolveAll(g);',"  while(g.phase==='resolving'){E.resolveAll(g);if(g.opportunity)E.botOpportunity(g);}").replace('escapeWeeks:g.players',"opportunities:g.opportunityHistory.length,opportunityPurchases:g.opportunityHistory.filter(x=>x.bought).length,opportunityRetries:g.opportunityHistory.filter(x=>x.retried).length,escapeWeeks:g.players"));
