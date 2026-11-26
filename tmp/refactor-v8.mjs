import {readFileSync,writeFileSync} from 'node:fs';
import {CARDS,ADVANCED,DEFAULTS,EVENTS} from '../src/cards.js';
const patch=(id,values)=>Object.assign([...CARDS,...ADVANCED].find(d=>d.id===id),values);
const life={shopping:[1,2,{money:2},1],mall:[2,4,{money:1},2],outing:[2,5,{money:1},3],walk:[1,3,{},1],nap:[2,4,{},3],handcraft:[2,4,{inspiration:1},3],hike:[2,4,{money:1},3],spa:[1,5,{money:2},2],festival:[3,6,{money:2},4]};
for(const [id,[size,price,cost,sanity]]of Object.entries(life))patch(id,{size,price:{money:price},cost,gain:{sanity,...(['hike','festival'].includes(id)?{inspiration:1}:{})},once:true,consumable:true});
patch('music',{size:1,gain:{inspiration:1},price:{money:3}});
patch('reading',{size:2,gain:{inspiration:3}});
patch('microjob',{gain:{money:2}});
patch('tutoring',{cost:{inspiration:1},gain:{money:4}});
patch('market-service',{cost:{inspiration:2},gain:{money:6},stress:1});
patch('journal',{gain:{inspiration:1}});patch('poetry',{gain:{inspiration:3},stress:0});
patch('hackathon',{gain:{money:4,inspiration:1},stress:0});patch('taste',{gain:{money:3,inspiration:2},stress:0});
patch('headhunter',{size:2,price:{money:5},rule:'周末从未亮出的 8h 高级牌抽二选一'});
CARDS.push(
 {id:'podcast',name:'通勤播客',kind:'activity',size:1,category:'灵感',icon:'headphones',price:{money:4},cost:{money:1},gain:{inspiration:2}},
 {id:'library',name:'图书馆自习',kind:'activity',size:2,category:'灵感',icon:'book',price:{money:5},cost:{},gain:{inspiration:2}},
 {id:'proofread',name:'文字校对',kind:'activity',size:1,category:'创作',icon:'pen',price:{money:3},cost:{inspiration:1},gain:{money:2},income:true,route:'A',minSanity:2,stress:1},
 {id:'errands',name:'邻里代办',kind:'activity',size:1,category:'经营',icon:'shop',price:{money:3},cost:{inspiration:1},gain:{money:2},income:true,route:'C',minSanity:2,stress:1}
);
for(const d of ADVANCED){d.minSanity=d.core?4:3;d.price.money=d.core?12:9;}
for(const [id,money,inspiration]of [['newsletter',9,2],['illustration',8,1],['freelance',9,2],['microtool',7,0],['stall',11,3],['consulting',10,2],['workshop',8,1]])patch(id,{gain:{money},cost:inspiration?{inspiration}:{}});
patch('stall',{cost:{inspiration:3,money:1}});
patch('workshop',{jobBonus:2,jobBonusUses:1,rule:'本周下一次成功副业收入 +2'});
patch('retreat',{once:true,consumable:true,cost:{money:1},gain:{sanity:4,inspiration:3}});
patch('maker-break',{cost:{money:1},gain:{inspiration:5}});
patch('community',{cost:{money:1},gain:{inspiration:2},jobBonus:4,jobBonusUses:1,rule:'本周下一次成功副业收入 +4'});
patch('editorial',{gain:{inspiration:3},jobBonus:3,rule:'本周下一次成功副业收入 +3'});
patch('royalty',{passiveIncome:4,rule:'永久：从下周起每周版税收入 +4，不占日程'});
patch('muse',{discount:1,powerSanity:0,powerIncome:3,rule:'永久：每周首个创作副业少消耗至多 1 灵感，收入 +3'});
patch('automation',{powerIncome:3,rule:'永久：每周首个技术副业少消耗至多 2 灵感，收入 +3'});
patch('chain-store',{powerSanity:0,rule:'永久：每周首个经营副业收入 +4'});
patch('brand',{passiveIncome:8,rule:'永久：一周成功执行创作、技术、经营各一次，周末收入 +8'});
const checks=[[[0,1],[2,0],[4,1]],[[0,0],[2,0],[4,0]],[[1,1],[3,1],[5,1]],[[5,0],[5,1],[2,1]],[[4,0],[2,1],[4,1]],[[1,0],[3,0],[5,0]],[[0,1],[3,0],[4,1]],[[0,0],[1,1],[5,0]]];
let i=0;for(const e of EVENTS){if(e.kind==='quiet')Object.assign(e,{kind:'inspection',name:'线上考勤核对',money:2,sanity:1});if(e.kind==='inspection'){e.times=checks[i++];e.money=1;e.sanity=1;e.text='公开抽查'+e.times.map(([d,p])=>['周一','周二','周三','周四','周五','周六'][d]+['上午','下午'][p]).join('、')+'；每涉事小时扣 1 资金、1 理智，活动暂停。';}}
DEFAULTS.escapeIncome=16;
let src=readFileSync('src/cards.js','utf8');
src=src.slice(0,src.indexOf('export const DEFAULTS'))+`export const DEFAULTS = ${JSON.stringify(DEFAULTS,null,2)};\n// v0.8: size codes 1/2/3 represent 2/4/8 hours.\nexport const STARTERS = ['outing','handcraft','hike','nap'];\nexport const CARDS = ${JSON.stringify(CARDS,null,2)};\nexport const ADVANCED = ${JSON.stringify(ADVANCED,null,2)};\nexport const CARD_MAP = Object.fromEntries([...CARDS,...ADVANCED].map(d=>[d.id,d]));\nexport const MARKET_LIMITS = {2:5,4:4,8:3};\nexport const marketLane = d => String({1:2,2:4,3:8}[d.size]);\nexport const getCard = value => CARD_MAP[typeof value==='string'?value:value?.type];\nexport const slotLabel = slot => \u0060\u0024{DAYS[slot.day]}\u0024{['上午','下午','夜晚'][slot.period]}\u0060;\nexport const slotKey = slot => \u0060\u0024{slot.day}-\u0024{slot.period}\u0060;\nexport const EVENTS = ${JSON.stringify(EVENTS,null,2)};\nexport const INSPECTIONS = EVENTS;\n`;
writeFileSync('src/cards.js',src);
let visual=readFileSync('src/card-visuals.js','utf8').replace('{ 1: 1, 2: 2, 3: 4 }','{ 1: 2, 2: 4, 3: 8 }');writeFileSync('src/card-visuals.js',visual);
