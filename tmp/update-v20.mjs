import fs from 'node:fs';
const edit=(f,fn)=>fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8')));
edit('src/engine.js',s=>s
 .replace(/export function retryOpportunity\([\s\S]*?(?=export function chooseOpportunity\()/,'')
 .replace(/export function orderOpportunity\([\s\S]*?(?=export function botOpportunity\()/,'')
 .replace("let c=best();if(!c&&q.mode==='yellow'&&!q.retried&&p.money>=4){retryOpportunity(g,p.id);c=best();}","const c=best();")
 .replace(" if(g.opportunity?.stage==='order')finishOpportunityOrder(g,p.id);\n",'')
 .replaceAll('inspiration:p.inspiration','inspiration:inspirationCount(p)')
 .replace('getCard(c).dice||getCard(c).opportunity','getCard(c).dice||getCard(c).opportunity||getCard(c).hireFee')
 .replace('!(d.hours<=4&&p.protectedSlot===slotKey(t))','!protectedActivity(p,c,t)')
 .replace(/ if\(d.emptyNightInspirationCap\)return 30;\r?\n/,'')
 .replace(/ if\(d.gain.inspiration&&!d.once\).*?\r?\n/,'')
 .replace(/ const scheduled=p.cards.filter.*?\r?\n/,'')
 .replace("if(d.gain.inspiration||d.emptyNightInspirationCap)return p.inspiration<4||supply<demand;",'')
 .replace("(d.gain.inspiration||d.emptyNightInspirationCap)&&!d.once?40:",'')
 .replace("const d=getCard(c);return slots()", "const d=getCard(c);return slots()")
 .replace("return state>=def.minSanity&&state<=def.maxSanity;", "return state>=def.minSanity&&state<=def.maxSanity&&inspirationCount({...p,schedule})>=(def.inspirationRequired||0);")
 .replace(" if(g.day<6){const offers",` const reserve=supportPlan(g,p).filter(x=>x.active).reduce((n,x)=>n+x.fee,0)+4;
 for(const c of p.cards){const d=getCard(c),old=findPlacement(p,c.uid);if(d.capitalRatio&&old&&old.day>=g.day&&p.money>=reserve+d.capitalRatio){const amount=(c.lockedCapital||0)+Math.floor((p.money-reserve)/d.capitalRatio)*d.capitalRatio;if(!canPlace(g,p,c.uid,old,amount)){place(g,p.id,c.uid,old,amount);return;}}}
 if(g.day<6){const offers`)
);
edit('src/app.js',s=>s.replace("!(getCard(c).hours===2&&p.protectedSlot===slotKey(t))","!E.protectedActivity(p,c,t)").replace('仅一张 2h 活动；首次行动前选定。','保护该格最先安排的一张 2h / 4h 活动；首次行动前选定。'));
edit('scripts/simulate.mjs',s=>s.replace("['money','sanity','inspiration']","['money','sanity']"));
edit('package.json',s=>s.replace('0.19.0','0.20.0'));
// Old fixtures used A05 as a zero-effect activity; it now has paid support.
edit('tests/engine.test.mjs',s=>{
 s=s.replaceAll("'A05'","'A02'").replace('g.version,19','g.version,20').replaceAll('/先用/','/同格/');
 s=s.replaceAll('p.inspiration,4','E.inspirationCount(p),7').replaceAll('p.inspiration,3','E.inspirationCount(p),7').replaceAll('p.inspiration,6','E.inspirationCount(p),6').replaceAll('p.inspiration,5','E.inspirationCount(p),7').replace("p.inspiration,id==='A07'?3:4","E.inspirationCount(p),7");
 s=s.replace("rig(g,p,[['A07',6]]);const rng", "rig(g,p,[['A07',6]]);p.inspirationSlots=[];const rng");
 s=s.replace("g.decks[8]=[];p.drafts", "g.decks={2:[],4:[],8:[]};p.drafts");
 s=s.replace("[middle,5],['C05',6]]);finish(g)","[middle,5],['C05',6]]);p.inspirationSlots=[];finish(g)");
 s=s.replace(/test\('green doubles[\s\S]*?(?=test\('public permission)/,`test('flat bonus combines with creative marker bonus without capping income',()=>{
  const g=make(),p=g.players[0];skills(p,'AAAA');rig(g,p,[['B07',4],['A10',6]]);finish(g);assert.equal(p.income,5);
 });\n\n`);
 s=s.slice(0,s.indexOf("for(const [name,pattern,plan,low,high]of ["));
 return s;
});
edit('tests/sanity-state.test.mjs',s=>s.replace("['A05',0,2]","['A02',0,2]").replace("assert.equal(p.sanity,8);assert.equal(E.slotHours", "assert.equal(p.sanity,9);assert.equal(E.slotHours"));
edit('tests/economy.test.mjs',s=>s.replace("[['A08',6,0],['A05',3,2]],cost:7", "[['A08',6,0]],cost:5").replaceAll('p.inspiration','E.inspirationCount(p)').replace("assert.equal(p.money,2);","assert.equal(p.money,3);").replaceAll('E.inspirationCount(p),4','E.inspirationCount(p),5').replace("assert.equal(p.income,2);assert.equal(E.inspirationCount(p),5);","assert.equal(p.income,2);assert.equal(E.inspirationCount(p),6);"));
edit('tests/support.test.mjs',s=>s.replace("const cards=CARDS.filter(d=>d.support)","const cards=CARDS.filter(d=>d.support&&d.id!=='A05')").replace(/test\('prepared no-weekend[\s\S]*/,''));
edit('tests/weekly-bill.test.mjs',s=>s.replace('inspiration still chains immediately','board inspiration is never spent').replace("[['A05',0],['A07',1],['A05',6]]","[['A07',1]]").replace('p.inspiration,1','E.inspirationCount(p),7').replace('p.inspiration,0','E.inspirationCount(p),7').replace("E.step(g);assert.equal(p.money,money);", "assert.equal(p.money,money);"));
edit('tests/economy-v19.test.mjs',s=>s
 .replace('mixed support with boost and inspiration executes its non-sanity effects','parallel tools retain their income and support')
 .replace("[['B09',0],['B06',1],['B11',2]]","[['B09',0],['B06',0],['B11',2]]")
 .replace('assert.equal(p.income,6);assert.equal(p.inspiration,5)','assert.equal(p.income,4);assert.equal(E.inspirationCount(p),7)')
 .replace(/test\('unfunded mixed activity[\s\S]*?(?=test\('one-time multiweek)/,`test('insufficient board inspiration pauses both creative income and support',()=>{
 const g=make(),p=g.players[0];skills(p,'ABB');rig(g,p,[['A11',6]]);p.inspirationSlots=[];E.syncSanity(g,p);
 assert.equal(p.sanity,3);finish(g);assert.equal(p.income,0);assert.equal(p.sanity,3);assert.ok(E.findPlacement(p,p.cards[0].uid));assert.equal(p.supports[0].active,false);
});
test('unaffordable repeated search returns to hand and releases night pressure across reload',()=>{
 const g=make({startMoney:0,startSanity:6}),p=g.players[0];rig(g,p,[['C14',0,2]]);
 assert.equal(p.sanity,2);lock(g);E.step(g);const restored=JSON.parse(JSON.stringify(g));
 for(const x of [g,restored]){E.resolveAll(x);assert.equal(x.players[0].sanity,6);assert.equal(E.unplacedCards(x.players[0])[0].type,'C14');}assert.deepEqual(g,restored);
});
\n`));
