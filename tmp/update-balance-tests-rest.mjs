import fs from 'node:fs';
function edit(path,from,to){const s=fs.readFileSync(path,'utf8');if(!s.includes(from))throw Error(path+': missing '+from);fs.writeFileSync(path,s.replaceAll(from,to));}
const sanity='tests/sanity-engines.test.mjs';
edit(sanity,'assert.equal(g.players[0].income,3);assert.equal(g.players[0].settlement.otherIncome,sanity===8?1:0)','assert.equal(g.players[0].income,4);assert.equal(g.players[0].settlement.otherIncome,sanity===8?1:0)');
edit(sanity,'painting rolls once below 8, twice taking higher at 8; mean is 13/9','painting keeps income 1; bonus cash mean rises from 0.5 to 0.75 at sanity 8');
edit(sanity,'assert.equal(g.players[0].income,base===7?2:0);','assert.equal(g.players[0].income,1);assert.equal(g.players[0].settlement.otherIncome,base===7?1:0);');
edit(sanity,'/36,13/9);','/36,0.75);');
const markers='tests/v32-markers.test.mjs';
edit(markers,'assert.equal(p.money,66);','assert.equal(p.money,64);');
edit(markers,'finish(g);assert.equal(g.players[0].income,3);\n next(g);g.players[0].schedule','finish(g);assert.equal(g.players[0].income,2);\n next(g);g.players[0].schedule');
edit(markers,"g.players[0].schedule['0-0']=[];finish(g);assert.equal(g.players[0].income,2)","g.players[0].schedule['0-0']=[];finish(g);assert.equal(g.players[0].income,1)");
edit(markers,'finish(g);assert.equal(p.income,3);','finish(g);assert.equal(p.income,4);');
edit(markers,'assert.equal(p.income,1);assert.equal(p.money,70);','assert.equal(p.income,2);assert.equal(p.money,71);');
edit(markers,'assert.equal(p.money,52);','assert.equal(p.money,53);');
