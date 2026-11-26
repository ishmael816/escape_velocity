import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import {getCard} from '../src/cards.js';
import {make,add,finish,next,skills} from './helpers.mjs';
const offers=g=>Object.values(g.market).flat();
const supply=g=>[...offers(g),...Object.values(g.decks).flat(),...Object.values(g.discard).flat(),...g.players.flatMap(p=>p.cards)].map(c=>c.uid).sort();
const ids=g=>offers(g).map(c=>c.uid).sort();
const rowIds=(g,row)=>E.MARKET_ROUTES.map(r=>E.marketCell(g,r,row)?.uid).filter(Boolean);
function layout(g){
 assert.equal(g.market[4].length,8);assert.equal(g.market[8].length,4);
 for(const r of E.MARKET_ROUTES)for(let row=0;row<2;row++){const c=E.marketCell(g,r,row);assert.equal(getCard(c).route,r);assert.equal(getCard(c).hours,4);}
 for(let slot=0;slot<4;slot++)assert.equal(getCard(E.marketCell(g,slot,3)).hours,8);
}
test('four I route columns and four mixed II offers use a fixed 224-card supply',()=>{
 for(const playerCount of [2,3,4])for(const seed of [1,7,42]){const g=make({playerCount,seed});layout(g);assert.equal(supply(g).length,224);assert.equal(new Set(supply(g)).size,224);}
});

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
test('old display migration is idempotent and preserves all cards',()=>{
 const g=make(),before=supply(g);g.marketModel='route-columns-v1';E.upgradeMarket(g);layout(g);assert.deepEqual(supply(g),before);
 const snapshot=structuredClone(g);E.upgradeMarket(g);assert.deepEqual(g,snapshot);
});
test('16-offer save shrinks to 12 while preserving queue, protected rows and ownership',()=>{
 const g=make();for(const route of E.MARKET_ROUTES){const i=g.decks[4].findIndex(c=>getCard(c).route===route);const [c]=g.decks[4].splice(i,1);c.marketRow=2;g.market[4].push(c);}
 g.marketModel='mixed-II-v2';g.marketProtected=['I:0','I:2','II:1'];g.marketRefresh={player:1,remaining:[]};
 const before=supply(g),players=structuredClone(g.players),queue=structuredClone(g.marketRefresh),kept=g.market[4].filter(c=>c.marketRow<2).map(c=>c.uid);
 E.upgradeMarket(g);layout(g);assert.deepEqual(supply(g),before);assert.deepEqual(g.players,players);assert.deepEqual(g.marketRefresh,queue);assert.deepEqual(g.marketProtected,['I:0','II:1']);assert.deepEqual(g.market[4].map(c=>c.uid),kept);
 const snapshot=structuredClone(g);E.upgradeMarket(g);assert.deepEqual(g,snapshot);
});

test('bot without a purchase uses a valid refresh action instead of passing',()=>{
 const g=make({mode:'bots'});E.pass(g,0);g.players[1].money=0;
 g.market[4].forEach(c=>{if(getCard(c).price.money===0)c.type=g.decks[4].find(d=>getCard(d).route===getCard(c).route&&getCard(d).price.money>0).type;});
 const before=g.actionCount;E.botAct(g);assert.equal(g.actionCount,before+1);assert(g.marketProtected.length>0);assert.equal(g.players[1].money,0);
});
