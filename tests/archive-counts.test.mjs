import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import {advanceProgress} from '../src/engine-v32.js';
import {getCard} from '../src/cards.js';
import {archiveText,setArchiveCount} from '../src/routes.js';
import {cardFace} from '../src/card-face.js';
import {specialRules} from '../src/card-visuals.js';
import {make,add,placementTurn} from './helpers.mjs';
import source from '../src/cardpool-data.js';
import {validatePool} from '../src/card-studio-model.js';

test('same-name completed cards each satisfy one archive requirement',()=>{
 const g=make({startMoney:100}),p=g.players[0];
 for(let i=0;i<3;i++){
  const c=add(g,p,'A04');c.progress=getCard(c).progressTarget-1;
  advanceProgress(g,p,c);
 }
 assert.equal(p.skills.length,3);assert.equal(E.skillCounts(p).A,3);
 assert.equal(E.canBuy(g,p,getCard('A09')),null);
 assert.match(E.canBuy(g,p,getCard('W09')),/履职归档 ×2/);
});

test('replaying one of two same-name archives removes just that contribution and returns it once',()=>{
 const g=make({startMoney:100}),p=g.players[0];
 p.skills=[{uid:'pipe-1',type:'B05'},{uid:'pipe-2',type:'B05'}];
 assert.equal(E.skillCounts(p).B,2);placementTurn(g);
 E.place(g,0,'pipe-1',{day:0,period:0});
 assert.equal(E.skillCounts(p).B,1);
 advanceProgress(g,p,E.cardAt(p,'pipe-1'));
 assert.equal(E.skillCounts(p).B,2);assert.equal(p.skills.length,2);
});

test('requirements render route names and counts rather than development codes',()=>{
 assert.equal(archiveText('BCC'),'技术归档 ×1、商业归档 ×2');
 assert.equal(setArchiveCount('BCC','C',3),'BCCC');
 assert.equal(setArchiveCount('BCCC','B',0),'CCC');
 const html=cardFace(getCard('C12'));
 assert(html.includes('技术归档 ×1、商业归档 ×2'));assert(!html.includes('BCC'));
 assert(specialRules(getCard('A04')).some(x=>x.includes('同名牌分别计数')));
});

test('studio validates archive requirements against physical copies rather than names',()=>{
 const pool=structuredClone(source);
 pool.cards=pool.cards.filter(c=>c.route!=='A'||c.kind!=='growth'||c.id==='A04');
 const target=pool.cards.find(c=>c.id==='A09');target.requires='AAAA';
 assert.deepEqual(validatePool(pool),[]);
 target.requires='AAAAA';
 assert(validatePool(pool).some(x=>x.includes('创意归档门槛超过该流派实体牌总数')));
});
