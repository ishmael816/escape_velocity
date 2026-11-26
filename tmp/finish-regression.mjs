import fs from 'node:fs';
const edit=(file,fn)=>fs.writeFileSync(file,fn(fs.readFileSync(file,'utf8')));
edit('src/engine.js',s=>s.replace('g.eventSplitDone=false;','g.eventSplitDone=false;g.dutyAwards=[];').replace("'principal','duty','art']","'principal','duty','art','projectDuty']").replace('getCard(c).handDiscardBonus))','getCard(c).handDiscardBonus||getCard(c).mechanic?.eventSplit||getCard(c).mechanic?.salaryDice||getCard(c).mechanic?.focusDraw))'));
edit('tests/sanity-engines.test.mjs',s=>s.replace("g.players[0].income,sanity===6?4:3);\n }\n});\n\ntest('capital", "g.players[0].income,sanity===6?3:2);\n }\n});\n\ntest('capital").replaceAll("[['W10',0]]","[['W10',6]]").replace("['W10',0,1]","['A05',0,1]"));
edit('tests/v32-markers.test.mjs',s=>s.replace("assert.equal(p.skills.length,3);assert.equal(p.duty,0);assert.equal(p.money,54)","assert.equal(p.skills.length,3);assert.equal(p.duty,0);assert.equal(p.money,52)"));
edit('tests/ui-planning-completion-v24.1.test.mjs',s=>s.replace("assert(root.innerHTML.includes('暂无职场II级牌'));","assert(root.innerHTML.includes('II 级混合'));" )
 .replace("click('pass');assert.equal(saved().marketRefresh.player,0);assert.equal(saved().actionCount,1);","click('pass');assert.equal(saved().marketRefresh,null);click('pass');assert.equal(saved().marketRefresh.player,0);assert.equal(saved().actionCount,2);")
 .replace('/data-action="market-card"/g)||[]).length,3','/data-action="market-card"/g)||[]).length,4')
 .replace('assert.equal(changed.actionCount,1);assert.equal(changed.marketRefresh,null);','assert.equal(changed.actionCount,2);assert.equal(changed.marketRefresh.player,1);assert(E.refreshProtected(changed,0));')
 .replace("assert(!root.innerHTML.includes('data-action=\"market-row\"'));\n  click('pass');assert.equal(saved().marketRefresh.player,1);","assert.equal((root.innerHTML.match(/data-action=\"market-row\"/g)||[]).length,2);\n  assert.equal(saved().marketRefresh.player,1);")
 .replace('const g=make();E.pass(g,0);','const g=make();E.pass(g,0);E.pass(g,1);')
 .replace("E.marketCell(g,'C',3)","E.marketCell(g,2,3)")
 .replace("click('pass');assert(!root.innerHTML.includes", "click('pass');click('pass');assert(!root.innerHTML.includes")
 .replace("{route:'C'}","{route:'2'}")
 .replace('assert.equal(after.marketRefresh,null);assert.equal(after.actionCount,1);','assert.equal(after.marketRefresh.player,1);assert(E.refreshProtected(after,3,2));assert.equal(after.actionCount,2);'));
edit('src/minimal-ui.js',s=>s.replace("const phase=g.phase", "const event=E.eventFor(g,p);\n const phase=g.phase").replaceAll('esc(g.inspection.name)','esc(event.name)').replaceAll('esc(g.inspection.text)','esc(event.text)'));
