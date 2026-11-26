from pathlib import Path
p=Path('tests/monday-market-v22.test.mjs');s=p.read_text(encoding='utf-8');head=s[:s.index("test('refresh waits")];tail=s[s.index("test('old display migration"):s.index("test('protection expires")];end=s[s.index("test('16-offer save"):]
body="""
const pair=(g,a='W',b='A',r=0,s=r)=>[E.marketCell(g,a,r),E.marketCell(g,b,s)].map(c=>c.uid);
test('ten orthogonal I pairs and four II choices; no diagonals or gaps',()=>{
 const g=make(),options=E.marketRefreshOptions(g);assert.equal(options.length,14);assert.equal(options.filter(a=>a.length===2).length,10);
 for(const coords of [['W','A',0,1],['W','B',0,0],['W','W',0,0]]){const snapshot=structuredClone(g);assert.throws(()=>E.refreshMarket(g,0,pair(g,...coords)));assert.deepEqual(g,snapshot);}
});
test('horizontal and vertical refresh cost one procurement action, preserve money and supply',()=>{
 for(const coords of [['W','A',0,0],['B','B',0,1]]){
  const g=make(),before=supply(g),target=pair(g,...coords),others=ids(g).filter(id=>!target.includes(id)),money=g.players[0].money;
  E.refreshMarket(g,0,target);assert.equal(g.actionCount,1);assert.equal(E.activeBuyer(g),1);assert.equal(g.players[0].money,money);
  assert(target.every(id=>!ids(g).includes(id)));assert(others.every(id=>ids(g).includes(id)));assert.deepEqual(supply(g),before);layout(g);
  assert.throws(()=>E.refreshMarket(g,0,[g.market[8][0].uid]));
 }
});
test('all Monday passes go directly to Tuesday without an extra refresh queue',()=>{
 const g=make({playerCount:4}),old=ids(g);for(let id=0;id<4;id++)E.pass(g,id);
 assert.equal(g.marketRefresh,null);assert.equal(g.day,1);assert.equal(g.actionCount,4);assert.deepEqual(ids(g),old);
 E.refreshMarket(g,0,[g.market[8][0].uid]);assert.equal(g.actionCount,5);
});
test('Wednesday disallows refresh, while schedule movement remains free',()=>{
 const g=make(),c=add(g,g.players[0],'A06');assert.throws(()=>E.place(g,0,c.uid,{day:3,period:0}),/周四/);
 for(let i=0;i<4;i++)E.pass(g,i%2);const before=structuredClone(g);assert.throws(()=>E.refreshMarket(g,0,[g.market[8][0].uid]));assert.deepEqual(g,before);
 g.players[0].schedule={'3-0':[c.uid]};const n=g.actionCount;E.place(g,0,c.uid,{day:0,period:0});assert.equal(g.actionCount,n);
});
test('protection covers only refreshed positions, permits buying, and survives reload',()=>{
 let g=make({startMoney:100});E.refreshMarket(g,0,pair(g));g=JSON.parse(JSON.stringify(g));
 const snapshot=structuredClone(g);assert.throws(()=>E.refreshMarket(g,1,pair(g)),/保护/);assert.deepEqual(g,snapshot);
 assert(E.marketCardProtected(g,E.marketCell(g,'W',0)));assert(!E.marketCardProtected(g,E.marketCell(g,'W',1)));
 E.refreshMarket(g,1,pair(g,'B','C'));skills(g.players[0],'WWAAABBBCCC');const target=E.marketCell(g,'A',0);E.buy(g,0,target.uid);
 assert(g.players[0].cards.some(c=>c.uid===target.uid));assert(E.marketCardProtected(g,E.marketCell(g,'A',0)));
});
test('II refresh draws from the common deck and changes only one slot',()=>{
 const g=make(),target=E.marketCell(g,0,3),replacement=g.decks[8].find(c=>getCard(c).route!==getCard(target).route);
 g.decks[8]=g.decks[8].filter(c=>c!==replacement);g.decks[8].push(replacement);const others=ids(g).filter(id=>id!==target.uid);
 E.refreshMarket(g,0,[target.uid]);assert.equal(E.marketCell(g,0,3).uid,replacement.uid);assert(others.every(id=>ids(g).includes(id)));
 const before=structuredClone(g);assert.throws(()=>E.refreshMarket(g,1,[replacement.uid]));assert.deepEqual(g,before);
});
test('invalid counts, stale cards, mixed tiers and repeated cards are rejected atomically',()=>{
 const g=make(),a=g.market[4][0].uid,b=g.market[8][0].uid,c=g.market[8][1].uid;
 for(const selected of [null,[],[a],[a,a],[a,b],[b,c],['missing'],[a,b,c]]){const before=structuredClone(g);assert.throws(()=>E.refreshMarket(g,0,selected));assert.deepEqual(g,before);}
 g.players[0].planningDoneWeek=g.week;assert.throws(()=>E.refreshMarket(g,0,[b]),/跳过/);
});
test('exhausted route reuses cards without losing supply or creating duplicates',()=>{
 const g=make();g.discard[4]=g.decks[4].filter(c=>getCard(c).route==='W');g.decks[4]=g.decks[4].filter(c=>getCard(c).route!=='W');
 const before=supply(g);E.refreshMarket(g,0,pair(g,'W','W',0,1));layout(g);assert.deepEqual(supply(g),before);
});
test('protection expires next week',()=>{
 const g=make();E.refreshMarket(g,0,pair(g));finish(g);next(g);assert.deepEqual(g.marketProtected,[]);
});
test('legacy Monday queue migrates to Tuesday exactly once, preserving ownership',()=>{
 const g=make();delete g.marketActionModel;g.turn=1;g.actionCount=2;g.marketRefresh={player:1,remaining:[]};const before=supply(g);
 E.upgradeProcurement(g);assert.equal(g.day,1);assert.equal(g.turn,0);assert.equal(g.actionCount,2);assert.equal(g.marketRefresh,null);assert.deepEqual(supply(g),before);
 const snapshot=structuredClone(g);E.upgradeProcurement(g);assert.deepEqual(g,snapshot);
});
"""
p.write_text(head+body+tail+end,encoding='utf-8')
p=Path('tests/fixed-week-v33.test.mjs');s=p.read_text(encoding='utf-8').replace("E.pass(g,0);E.pass(g,1);E.chooseMarketRefresh(g,0,0);E.chooseMarketRefresh(g,1);const c=", "E.refreshMarket(g,0,[E.marketCell(g,'W',0).uid,E.marketCell(g,'A',0).uid]);const c=").replace("assert(E.refreshProtected(g,0));", "assert(E.marketCardProtected(g,c));");p.write_text(s,encoding='utf-8')
p=Path('tests/ui-planning-completion-v24.1.test.mjs');s=p.read_text(encoding='utf-8');start=s.index("test('Monday row refresh");end=s.index("test('one settlement",start)
s=s[:start]+"""test('refresh picker can cancel freely and confirms two neighbors as one action',async()=>{
 const g=make(),targets=[E.marketCell(g,'W',0).uid,E.marketCell(g,'A',0).uid];
 await harness(g,async({click,saved,root})=>{
  assert(root.innerHTML.includes('data-action="refresh-start"'));
  click('refresh-start');assert(root.innerHTML.includes('data-action="refresh-confirm" disabled'));
  click('refresh-pick',{uid:targets[0]});assert(root.innerHTML.includes('refresh-neighbor'));
  click('refresh-cancel');assert.equal(saved().actionCount,0);
  click('refresh-start');for(const uid of targets)click('refresh-pick',{uid});
  assert(root.innerHTML.includes('确认刷新 2 张'));click('refresh-confirm');
  assert.equal(saved().actionCount,1);assert.equal(E.activeBuyer(saved()),1);assert.equal(saved().marketRefresh,null);
  assert(targets.every(uid=>!saved().market[4].some(c=>c.uid===uid)));
 });
});
test('II picker selects one card and consumes the normal action',async()=>{
 const g=make(),target=g.market[8][0].uid;
 await harness(g,async({click,saved,root})=>{
  click('refresh-start');click('refresh-pick',{uid:target});assert(root.innerHTML.includes('确认刷新 1 张'));click('refresh-confirm');
  assert.equal(saved().actionCount,1);assert(!saved().market[8].some(c=>c.uid===target));
 });
});

"""+s[end:];p.write_text(s,encoding='utf-8')
p=Path('src/tabletop-scene.css');s=p.read_text(encoding='utf-8');s+='''
/* Procurement refresh: keep card faces visible and show orthogonal neighbors. */
.market-cell{position:relative}
.market-cell.refresh-picked{outline:3px solid #e4c06f;outline-offset:3px;border-radius:6px}
.market-cell.refresh-neighbor{outline:2px dashed #91c8af;outline-offset:3px;border-radius:6px}
.market-cell .refresh-pick{position:absolute;z-index:4;left:6px;right:6px;bottom:6px;min-height:34px;background:#234f41;color:#fff5dc;border:1px solid #d5bb80;box-shadow:0 2px 8px #0005;font-weight:700}
.market-cell .refresh-pick[aria-pressed=true]{background:#e4c06f;color:#203b31}
.market-protected{display:block;text-align:center;color:#d9c99f;font-size:11px;padding-top:4px}
.selection-bar:has([data-action=refresh-confirm]){display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
''';p.write_text(s,encoding='utf-8')
