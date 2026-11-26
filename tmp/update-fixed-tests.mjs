import fs from 'node:fs';
for(const f of fs.readdirSync('tests').filter(f=>f.endsWith('.test.mjs'))){
 const path='tests/'+f;let s=fs.readFileSync(path,'utf8').replaceAll('escape-velocity-game-v32-balance-2','escape-velocity-game-v33-fixed-week');
 if(['v32-markers.test.mjs','mixed-pool-v32.test.mjs','v32-safety.test.mjs'].includes(f)){
  s="import {placementTurn,adjustmentTurn} from './helpers.mjs';\n"+s;
  // Tests of individual play effects explicitly prepare an appropriate phase.
  s=s.replace(/E\.place\(g,0,([^;]+)\);/g,(all,args)=>`(E.findPlacement(g.players[0],${args.split(',')[0]})?adjustmentTurn:placementTurn)(g);E.place(g,0,${args});`);
  s=s.replace(/E\.unplace\(g,0,/g,'adjustmentTurn(g);E.unplace(g,0,');
  s=s.replace(/E\.discardCard\(g,0,/g,'adjustmentTurn(g);E.discardCard(g,0,');
 }
 fs.writeFileSync(path,s);
}
let p='src/app.js',s=fs.readFileSync(p,'utf8');s=s.replace(/(data-action="unplace"[^\n]+?)editable\(p\)&&game.day===2/, '$1editable(p)&&[2,3,4].includes(game.day)');fs.writeFileSync(p,s);
p='tests/monday-market-v22.test.mjs';s=fs.readFileSync(p,'utf8').replace("assert.equal(g.phase,'resolving');assert(g.endedByPass);","assert.equal(g.phase,'planning');assert.equal(g.day,1);assert(!g.endedByPass);").replace("assert.equal(g.phase,'resolving');assert(E.refreshProtected", "assert.equal(g.phase,'planning');assert.equal(g.day,1);assert(E.refreshProtected");
s=s.replace("const g=make({startMoney:100});const c=add(g,g.players[0],'A06');E.place(g,0,c.uid,{day:6,period:0});E.pass(g,1);", "const g=make({startMoney:100});E.pass(g,0);E.pass(g,1);");
const start=s.indexOf("test('arranging qualifies"),end=s.indexOf("test('protection rejects",start);
s=s.slice(0,start)+`test('Monday rejects arrangement; Wednesday movement is free until confirmed',()=>{
 const g=make(),c=add(g,g.players[0],'A06');assert.throws(()=>E.place(g,0,c.uid,{day:3,period:0}),/周四/);
 E.pass(g,0);E.pass(g,1);E.chooseMarketRefresh(g,0);E.chooseMarketRefresh(g,1);E.pass(g,0);E.pass(g,1);
 g.players[0].schedule={'3-0':[c.uid]};const n=g.actionCount;E.place(g,0,c.uid,{day:0,period:0});assert.equal(g.actionCount,n);assert.equal(E.activeBuyer(g),0);
});
`+s.slice(end);fs.writeFileSync(p,s);
p='tests/retirement.test.mjs';s=fs.readFileSync(p,'utf8').replace('assert.equal(g.actionCount,3);','assert.equal(g.actionCount,15);').replace("assert.equal(g.phase,'resolving');assert.equal(g.actionCount,2);","assert.equal(g.phase,'planning');assert.equal(g.day,1);assert.equal(g.actionCount,2);").replace('assert.equal(g.endedByPass,true);','assert.equal(g.endedByPass,false);');fs.writeFileSync(p,s);
p='tests/planning-completion-v24.1.test.mjs';s=fs.readFileSync(p,'utf8').replace('passKeeping(restored,1);E.resolveAll(restored);','passKeeping(restored,1);finish(restored);').replace("E.setPlanningDone(g,1,true);E.autoPassPlanning(g);assert.equal(g.phase,'resolving');", "E.setPlanningDone(g,1,true);while(E.autoPassPlanning(g)){};assert(g.weekendReserve);assert.equal(g.inspectionResolved,false);keepMarket(g);assert.equal(g.phase,'resolving');");fs.writeFileSync(p,s);
p='tests/ui-planning-completion-v24.1.test.mjs';s=fs.readFileSync(p,'utf8').replace("tick();tick();assert.equal(saved().phase,'resolving');", "for(let i=0;i<12;i++)tick();assert(saved().weekendReserve);click('reserve-skip');assert.equal(saved().phase,'resolving');").replace("click('market-keep');assert.equal(saved().phase,'resolving');", "click('market-keep');assert.equal(saved().phase,'planning');assert.equal(saved().day,1);");fs.writeFileSync(p,s);
