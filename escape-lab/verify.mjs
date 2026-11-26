import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import * as E from './engine.js';
const checks=[];
function test(name,fn){fn();checks.push(name);}
function extract(s,id){const i=s.deck.indexOf(id);assert.ok(i>=0);s.deck.splice(i,1);return{id,uid:s.nextId++};}
function install(s,id,col,row=E.player(s).board[col].findIndex(c=>!c)){const c={...extract(s,id),tokens:0};E.player(s).board[col][row]=c;return c;}
function begin(s){E.act(s,'escape');E.finishPlay(s);}
function trim(s){if(s.phase==='discard')E.discardHand(s,E.player(s).hand.slice(0,E.player(s).hand.length-7).map(c=>c.uid));}
function settle(s,choose=E.autoChoice){while(s.phase==='resolve')E.resolve(s,choose(s));trim(s);if(s.phase==='reward'){const p=E.player(s);E.reward(s,p.sanity<=p.business?'sanity':'business');}E.assertState(s);}
test('64张单一牌堆与固定种子复现',()=>{const a=E.createGame({seed:7}),b=E.createGame({seed:7});assert.deepEqual(a,b);assert.equal(a.deck.length,64);E.assertState(a);});
test('左侧同层同色连接、列内从上到下、每回合一张',()=>{const s=E.createGame({players:1}),p=E.player(s);assert.equal(E.placement(p,'N1',6).ok,false);install(s,'N1',0);assert.equal(E.placement(p,'N2',1).ok,false);assert.equal(E.placement(p,'N3',1).ok,true);assert.equal(E.placement(p,'N1',2).ok,false);p.hand.push(extract(s,'N3'));E.act(s,'draw');E.play(s,p.hand[0].uid,1);assert.throws(()=>E.play(s,p.hand[0].uid,0));E.finishPlay(s);E.assertState(s);});
test('每条竖接点生产1、横接点传递1，按列兑现',()=>{const s=E.createGame({players:1});install(s,'N3',0);install(s,'N3',0);install(s,'N2',1);install(s,'N2',1);
 assert.equal(E.vertical(E.CARD.N3,E.CARD.N3),0);assert.equal(E.vertical(E.CARD.N1,E.CARD.N3),1);assert.equal(E.vertical(E.CARD.N7,E.CARD.N7),2);
 E.put(E.player(s),0,2);begin(s);settle(s);assert.ok(s.history[0].moved>=1);assert.ok(s.history[0].generated>=1);E.assertState(s);});
test('一次性先弃置；失去上方或左方支撑的牌连锁回手',()=>{const s=E.createGame({players:1}),p=E.player(s);const a=install(s,'N7',0),b=install(s,'N1',0),c=install(s,'N2',1),d=install(s,'N3',1),e=install(s,'N2',2);c.tokens=1;d.tokens=2;e.tokens=2;E.put(p,0,1);begin(s);settle(s,q=>{const x=E.current(q);return x.uid===a.uid&&x.step===1?{}:{skip:true};});assert.deepEqual(s.resolution.removed,['临时冲刺']);assert.equal(s.resolution.returned.length,4);assert.equal(p.board.flat().filter(Boolean).length,0);assert.equal(p.hand.length,4);assert.equal(p.inlet,2);assert.equal(s.resolution.lost,4);assert.ok(p.hand.some(x=>x.uid===b.uid));E.assertState(s);});
test('未执行的一次性保留；已执行的一次性不会因失去支撑回手',()=>{const s=E.createGame({players:1}),p=E.player(s);const a=install(s,'N7',0),b=install(s,'N8',1);begin(s);settle(s,()=>({skip:true}));assert.equal(p.board[0][0].uid,a.uid);assert.equal(p.board[1][0].uid,b.uid);E.continueGame(s);E.put(p,0,2);E.put(p,1,1);begin(s);settle(s);assert.equal(s.resolution.removed.length,2);assert.equal(s.resolution.returned.length,0);E.assertState(s);});
test('回手超过上限时整理手牌，再领奖和记录且只结算一次',()=>{const s=E.createGame({players:2}),p=E.player(s);const a=install(s,'N7',0);install(s,'N1',0);install(s,'N2',1);for(const id of ['N5','N6','N9','N10','N11','N12','N13'])p.hand.push(extract(s,id));E.put(p,0,1);begin(s);while(s.phase==='resolve'){const x=E.current(s);E.resolve(s,x.uid===a.uid&&x.step===1?{}:{skip:true});}assert.equal(s.phase,'discard');assert.equal(s.discardAfter,'cleanup');assert.equal(s.history.length,0);assert.throws(()=>E.discardHand(s,[]));trim(s);assert.equal(s.phase,'recap');assert.equal(s.history.length,1);assert.equal(s.players[1].hand.length,1);E.assertState(s);});
test('常驻跨五次逃离保留，无剩余次数字段',()=>{const s=E.createGame({players:1}),p=E.player(s);const a=install(s,'N1',0);install(s,'N1',0);for(let i=0;i<5;i++){begin(s);settle(s);assert.equal(p.board[0][0].uid,a.uid);assert.equal('left' in a,false);if(i<4)E.continueGame(s);}assert.equal(p.escapes,5);E.assertState(s);});
test('封顶、双10胜利、奖励有效收益门槛',()=>{const s=E.createGame({players:1}),p=E.player(s);install(s,'N1',0);p.sanity=9;p.business=10;E.put(p,0,2);begin(s);settle(s,q=>E.current(q).step===2?{amount:2,track:'sanity'}:{skip:true});assert.equal(s.winner,0);assert.equal(s.rewards,4);assert.equal(s.history[0].waste,1);assert.throws(()=>E.continueGame(s));E.assertState(s);});
test('结算中序列化恢复一致',()=>{const s=E.createGame({players:1});install(s,'N1',0);install(s,'N3',0);begin(s);E.resolve(s,{skip:true});const copy=JSON.parse(JSON.stringify(s));settle(s);settle(copy);assert.deepEqual(s,copy);});
test('弃二换一仅进左列、长期抽牌回收与卡牌守恒',()=>{const s=E.createGame({players:1});E.act(s,'draw');E.finishPlay(s);E.act(s,'exchange',{ids:E.player(s).hand.slice(0,2).map(c=>c.uid)});assert.equal(E.player(s).inlet,1);E.finishPlay(s);for(let i=0;i<40;i++){E.act(s,'draw');E.finishPlay(s);trim(s);E.assertState(s);}assert.equal(E.player(s).hand.length,7);});
test('第七列第二层需要14张支撑、七列收益表',()=>{const s=E.createGame({players:1}),p=E.player(s);for(const [col,id] of ['N1','N3','N2','N4','N1','N3','N2'].entries())install(s,id,col);assert.equal(E.placement(p,'N1',6).ok,false);for(const [col,id] of ['N9','N11','N10','N12','N9','N13'].entries()){assert.equal(E.placement(p,id,col).ok,true);install(s,id,col);}assert.equal(E.placement(p,'N1',6).ok,true);install(s,'N1',6);assert.equal(p.board.flat().filter(Boolean).length,14);assert.deepEqual(Array.from({length:7},(_,c)=>E.valueAt(c,2)),[2,2,3,3,4,4,5]);E.assertState(s);});
test('公共奖励最多四份、每次逃离只给一份',()=>{const s=E.createGame({players:1}),p=E.player(s);install(s,'N5',0);for(let i=0;i<5;i++){E.put(p,0,2);begin(s);settle(s);assert.equal(p.rewards,Math.min(i+1,4));assert.equal(s.rewards,Math.max(3-i,0));if(i<4)E.continueGame(s);}E.assertState(s);});

test('四色接口完整、等量、可互通；白色不是万能接口',()=>{
 const colors=['R','Y','G','W'];assert.equal(E.CARDS.length,16);
 for(const color of colors){assert.equal(E.CARDS.filter(d=>d.left===color).reduce((n,d)=>n+d.count,0),16);assert.equal(E.CARDS.filter(d=>d.right===color).reduce((n,d)=>n+d.count,0),16);
 const seen=new Set([color]);for(let k=0;k<4;k++)for(const d of E.CARDS)if(seen.has(d.left))seen.add(d.right);assert.equal(seen.size,4);}
 for(const a of E.CARDS){assert.equal(a.top.length,4);assert.equal(a.bottom.length,4);for(const c of [a.left,a.right,...a.top,...a.bottom].filter(Boolean))assert.ok(colors.includes(c));const s=E.createGame({players:1});install(s,a.id,0);for(const b of E.CARDS)assert.equal(E.placement(E.player(s),b.id,1).ok,a.right===b.left);}
 for(const id of ['N1','N2','N9','N10']){const s=E.createGame({players:1});install(s,id,0);install(s,id,0);begin(s);settle(s);assert.equal(s.history[0].generated,1);}
 assert.equal(E.vertical(E.CARD.N9,E.CARD.N10),0);assert.equal(E.vertical(E.CARD.N10,E.CARD.N12),1);assert.equal(E.vertical(E.CARD.N15,E.CARD.N15),2);
});

// Real shuffled draws; no fixture injection. Greedy policy grows matching permanent links,
// escapes after two preparation turns, and uses the same auto-settlement as the UI.
function candidate(p,maxCols=4){let best=null;for(const c of p.hand)for(let col=0;col<maxCols;col++){const x=E.placement(p,c.id,col);if(!x.ok)continue;const d=E.def(c);const need=d.track==='choice'?2:d.track==='both'?2:p[d.track]<10?1:-4;const score=x.production*5+(d.life==='stay'?4:-3)+need+(x.row?2:0)-col*.35;
 if(!best||score>best.score)best={uid:c.uid,col,score};}return best;}
function simulate(players,seed,maxCols=4){const s=E.createGame({players,seed});const prep=Array(players).fill(0);while(s.winner===null&&s.turn<501){const p=E.player(s),i=s.active;const has=p.board.flat().some(Boolean);const escape=has&&prep[i]>=2;E.act(s,escape?'escape':s.deck.length||s.discard.length?'draw':'escape');const c=candidate(p,maxCols);if(c)E.play(s,c.uid,c.col);E.finishPlay(s);trim(s);E.assertState(s);if(s.phase==='resolve'){settle(s);prep[i]=0;if(s.winner===null)E.continueGame(s);}else prep[i]++;}
const winner=s.winner===null?null:s.players[s.winner];return{players,seed,maxCols,won:!!winner,escapes:winner?.escapes??null,turns:winner?.turns??null,curve:winner?s.history.filter(r=>r.player===s.winner).map(r=>r.cardGain[0]+r.cardGain[1]+r.reward):[]};}
const runs=[];for(const players of [1,2,3,4])for(let seed=1;seed<=50;seed++)runs.push(simulate(players,seed));
function stats(rows){const finished=rows.filter(r=>r.won),a=finished.map(r=>r.escapes).sort((a,b)=>a-b);return{runs:rows.length,finished:finished.length,min:a[0]??null,median:a.length?a[Math.floor(a.length/2)]:null,max:a.at(-1)??null,in5to7:finished.filter(r=>r.escapes>=5&&r.escapes<=7).length,meanTurns:finished.length?+(finished.reduce((a,r)=>a+r.turns,0)/finished.length).toFixed(1):null};}
const report={version:E.VERSION,checks,policy:'每两轮准备后逃离；优先永久、纵向匹配、未满轨道；最多前四列；自动结算同界面。500手截断；非最优策略。',summary:[1,2,3,4].map(players=>({players,...stats(runs.filter(r=>r.players===players))})),sample:runs.slice(0,5),runs};
writeFileSync(new URL('./verification.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify({checks:checks.length,summary:report.summary,sample:report.sample},null,2));


