from pathlib import Path
import re

def edit(name,fn):
 p=Path('tests')/name;s=p.read_text('utf-8');p.write_text(fn(s),'utf-8')
def block(s,start,new):
 pattern=r"test\('"+re.escape(start)+r".*?(?=\ntest\(|\Z)"
 out,n=re.subn(pattern,new+'\n',s,flags=re.S)
 assert n==1,(start,n)
 return out

def markers(s):
 s=s.replace("add(g,'B14',0)","add(g,'A15',0)").replace("g.players[0].inspirationSlots=['4-2'];pending(g)","const source=add(g,'B03',1);source.auto=1;pending(g)").replace("{resource:'4-2'});finish(g);assert.equal(g.players[0].income,3)","{resource:source.uid});finish(g);assert.equal(g.players[0].income,1);assert.equal(g.players[0].settlement.otherIncome,5)")
 s=s.replace('assert.equal(q.money,62)','assert.equal(q.money,63)')
 s=s.replace("add(g,'B11',0);finish(g)","add(g,'B11',0);const tool=add(g,'B03',1);tool.auto=1;finish(g)").replace("assert.equal(p.income,0);assert.equal(p.money,64)","assert.equal(g.players[0].income,1);assert.equal(g.players[0].money,69)")
 # choice commits replace references; follow current game player
 s=s.replace("assert.equal(E.skillCounts(p).B,2);assert.equal(p.skills.length,3)","assert.equal(E.skillCounts(g.players[0]).B,2);assert.equal(g.players[0].skills.length,3)")
 s=s.replace("wholesale and retail earn four cash on two goods, including in legacy saves","wholesale buys an indivisible batch; retail sells two and leaves one")
 s=s.replace("{trade:'buy',quantity:2,capitalTarget:'reserve'}","{trade:'buy',quantity:3,capitalTarget:'reserve'}").replace('money,56);assert.equal(g.players[0].principal,2)','money,55);assert.equal(g.players[0].principal,3)').replace('money,67);assert.equal(g.players[0].principal,0)','money,66);assert.equal(g.players[0].principal,1)')
 s=block(s,'duty attaches once',"""test('duty stays in salary and cannot be attached during placement',()=>{
 const g=make(),p=g.players[0],c=add(g,'A06');p.duty=1;placementTurn(g);const before=JSON.stringify(g);
 assert.throws(()=>E.place(g,0,c.uid,{day:0,period:0},{duty:true}),/履职/);assert.equal(JSON.stringify(g),before);
 E.place(g,0,c.uid,{day:0,period:0});assert.equal(p.duty,1);assert(!E.protectedActivity(p,c,{day:0,period:0}));
});""")
 s=s.replace("c=add(g,'B13');placementTurn(g)","c=add(g,'W12');placementTurn(g)")
 s=s.replace('scores the same visible pile each week','moves at most two from distinct nights and scores the same visible pile each week')
 s=s.replace("E.place(g,0,artist.uid,{day:1,period:0});assert.equal(artist.art,3);assert.deepEqual(p.inspirationSlots,['4-2','5-2'])","E.place(g,0,artist.uid,{day:1,period:0},{art:2});assert.equal(artist.art,2);assert.deepEqual(p.inspirationSlots,['4-2','5-2','6-2'])")
 s=s.replace('preview.incomeHigh,5','preview.incomeHigh,4').replace('preview.incomeLow,5','preview.incomeLow,4').replace('assert.equal(p.income,5)','assert.equal(p.income,4)')
 s=block(s,'full shelf can ship',"""test('a full branded counter sells one for five cash without side income',()=>{
 const g=make(),c=add(g,'C04',0);c.principal=2;pending(g);E.chooseActivity(g,0,{trade:'sell',quantity:1});finish(g);
 assert.equal(g.players[0].income,0);assert.equal(g.players[0].settlement.otherIncome,5);assert.equal(E.cardAt(g.players[0],c.uid).principal,1);
 next(g);pending(g);E.chooseActivity(g,0,{trade:'sell',quantity:1});finish(g);assert.equal(g.players[0].settlement.otherIncome,4);
});""")
 s=s.replace("E.chooseActivity(g,0,{sellFull:false});pending(g);",'')
 s=s.replace("automation relay scores the visible marker on the night under it","Agent reads other cards' existing automatic markers, without creating new ones") # apostrophe breaks test title; fix
 s=s.replace("test('Agent reads other cards' existing automatic markers, without creating new ones'",'test("Agent reads other cards existing automatic markers, without creating new ones"')
 s=s.replace("const evening=add(g,'W01',0,2);","const evening=add(g,'W01',0,2);evening.auto=1;")
 s=s.replace('assert.equal(p.money,53)','assert.equal(p.money,55)')
 return s
edit('v32-markers.test.mjs',markers)

def mixed(s):
 s=s.replace('assert.equal(g.players[0].money,67)','assert.equal(g.players[0].money,69)').replace('assert.equal(g.players[0].money,71)','assert.equal(g.players[0].money,73)')
 s=s.replace('money-2+g.config.salary+5','money-2+g.config.salary+5+(week===3?3:0)').replace('c.projectDuty,week','c.progressCoins,week')
 s=s.replace("assert.equal(g.opportunity.stage,'lane')","assert.equal(g.opportunity.stage,'choose')").replace('E.chooseOpportunityLane(g,0,4);assert.equal','assert.equal').replace('p.settlement.otherIncome,3','p.settlement.otherIncome,2')
 s=s.replace("['A13','WA',3],['B12','WB',4]","['A13','WA',2],['B12','WB',3]")
 s=re.sub(r"if\(id==='B14'\)\{assert.equal\(result.cards.length,count\+1\);.*?;\}","if(id==='B14')assert.equal(result.cards.length,count);",s)
 s=block(s,'publishing optional inspiration',"""test('publishing consumes one real good at placement, not inspiration every week',()=>{
 const g=make({startMoney:60}),p=g.players[0],c=add(g,p,'A14');placementTurn(g);const before=structuredClone(g);
 assert.throws(()=>E.place(g,0,c.uid,{day:0,period:0}));assert.deepEqual(g,before);
 p.principal=1;E.place(g,0,c.uid,{day:0,period:0});assert.equal(p.principal,0);finish(g);assert.equal(p.income,3);assert.equal(p.settlement.otherIncome,0);
});""")
 s=block(s,'new duty cannot undo',"""test('inspection duty protects a hit but does not cancel the rolled chase or remain attached',()=>{
 const g=make({startMoney:60}),p=g.players[0],c=scheduled(g,'B03',0);p.duty=1;g.inspection.inspectionCount=1;g.diceRandom=seedFor([1,2]);lock(g);E.rollInspections(g);
 assert(E.activityDanger(g,p,c,{day:0,period:0}));assert.equal(g.opportunity.stage,'duty');E.chooseActivity(g,0,c.uid);
 assert.equal(p.duty,0);assert.equal(c.duty,undefined);assert(!E.activityDanger(g,p,c,{day:0,period:0}));assert.deepEqual(g.inspection.rolls,[1,2]);finish(g);assert.equal(p.income,1);assert.equal(p.caught,0);
 next(g);assert.equal(p.inspectionProtected,undefined);g.inspection.inspectionCount=1;g.diceRandom=seedFor([1,2]);finish(g);assert.equal(p.income,0);assert.equal(p.caught,1);
});""")
 return s
edit('mixed-pool-v32.test.mjs',mixed)

def sanity(s):
 s=s.replace('cards.length,15','cards.length,3').replace('sanity>=6?1:0','0').replace("g.opportunity.stage,'lane'","g.opportunity.stage,'choose'").replace('60+3+(sanity===6?1:0)','63')
 s=s.replace('g.players[0].cards[0].progress=getCard(\'B09\').maturation.steps','g.players[0].cards[0].auto=1').replace('sanity===6?1:0','0').replace('sanity===8?1:0','0')
 s=block(s,'painting keeps income',"""test('painting spends one inspiration for a 50 percent four-cash bonus, never extra side income',()=>{
 for(const face of [1,2,3,4,5,6]){
  const g=board(6,[['A11',0]]);g.diceRandom=seedFor([face]);lock(g);E.resolveAll(g);const count=E.inspirationCount(g.players[0]);
  E.chooseActivity(g,0,{useInspiration:true,optionalSource:'0-2'});drain(g);
  assert.equal(g.players[0].income,1);assert.equal(g.players[0].settlement.otherIncome,face>=4?4:0);assert.equal(E.inspirationCount(g.players[0]),count-1);
 }
});""")
 s=s.replace('retains maturity','clears progress and automatic markers').replace('assert.equal(c.progress,1);assert.equal(c.auto,1)','assert.equal(c.progress,undefined);assert.equal(c.auto,undefined)')
 return s
edit('sanity-engines.test.mjs',sanity)

def cards(s):
 s=s.replace("m=pool.cards.find(c=>c.maturation)","m=pool.cards.find(c=>c.id==='B09');m.maturation={steps:2,initial:1,mature:3}")
 s=s.replace(";E.chooseOpportunityLane(g,0,4);assert.equal(g.opportunity.options.length,5)",";assert.equal(g.opportunity.stage,'choose');assert.equal(g.opportunity.options.length,5)")
 return s
edit('card-studio.test.mjs',cards)

def safety(s):
 s=s.replace("p.cards[1].duty=1","p.duty=1")
 s=s.replace("assert.equal(g.opportunity.stage,'lane');E.chooseOpportunityLane(g,0,4);E.chooseOpportunity(g,0);E.resolveAll(g);","assert.equal(g.opportunity.stage,'duty');E.chooseActivity(g,0,p.cards[1].uid);E.resolveAll(g);assert.equal(g.opportunity.stage,'choose');E.chooseOpportunity(g,0);E.resolveAll(g);")
 s=s.replace('g.inspection.rolls,[2]','g.inspection.rolls,[2,1]').replace("assert(html.includes('marker-play-duty'))","assert(!html.includes('marker-play-duty'))")
 return s
edit('v32-safety.test.mjs',safety)

def inspections(s):
 s=s.replace("checked([['B03',0]],[1,2]);h.players[0].cards[0].duty=1","checked([['W04',0]],[1,2])")
 s=s.replace("checked([['A12',0]],[1,2])","checked([['A11',0]],[1,2])").replace('p.sanity,7','p.sanity,4').replace("c.type==='A12'","c.type==='A11'")
 return s
edit('inspection-cap-v33.test.mjs',inspections)

def images(s):
 s=s.replace('all current cards use matching local physical faces; edited rules fall back to live rendering','only exact matching physical faces are used; revised rules use live rendering')
 s=s.replace('const url=cardImage(d);assert(url,d.id);const png=',"const url=cardImage(d);if(!url){assert.equal(cardImage({...d,name:d.name+'改'}),null);continue;}const png=")
 s=s.replace('(html.match(/class="card-image-button"/g)||[]).length','(html.match(/class="mini-card-head"/g)||[]).length+(html.match(/class="card-image-button"/g)||[]).length')
 return s
edit('market-images-v33.test.mjs',images)
