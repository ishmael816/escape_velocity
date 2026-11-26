import fs from 'node:fs';
import { CARDS, ADVANCED, DEFAULTS, EVENTS } from '../src/cards.js';
const file='src/cards.js';
let source=fs.readFileSync(file,'utf8');
const all=[...CARDS,...ADVANCED], by=Object.fromEntries(all.map(d=>[d.id,d]));
function set(id,changes){Object.assign(by[id],changes);}
for(const d of all){delete d.gain.sanity;delete d.cost.sanity;delete d.price.sanity;delete d.powerSanity;}
// Life purchases are inspiration supplies, never purchases of mental health.
const life={
 shopping:[1,1,{money:2},3],mall:[2,2,{money:2},5],outing:[2,4,{},5],
 walk:[1,2,{},2],nap:[2,3,{},4],handcraft:[2,2,{money:1},4],
 hike:[2,3,{money:1},5],spa:[1,4,{},3],exhibition:[2,5,{money:1},7],festival:[3,6,{money:2},10]
};
for(const [id,[size,price,cost,n]]of Object.entries(life))set(id,{size,price:{money:price},cost,gain:{inspiration:n},category:'生活',once:true,minSanity:0,stress:0});
set('weekend',{price:{money:4},cost:{money:1}});
set('music',{price:{money:3},cost:{},gain:{inspiration:1}});
set('reading',{price:{money:5},cost:{money:1},gain:{inspiration:4}});
set('library',{price:{money:5},cost:{},gain:{inspiration:3}});
set('podcast',{price:{money:4},cost:{money:1},gain:{inspiration:2}});
for(const id of ['microjob','proofread','errands'])set(id,{price:{money:3},stress:1,minSanity:1,cost:{inspiration:1},gain:{money:2}});
set('tutoring',{price:{money:5},stress:1,minSanity:1,cost:{inspiration:1},gain:{money:4}});
set('market-service',{price:{money:6},stress:1,minSanity:1,cost:{inspiration:2},gain:{money:7}});
// Each route offers a cheap lesson, a self-funding lesson, a substantial project, and search.
for(const d of CARDS.filter(d=>d.skill)){d.minSanity=1;d.stress=0;d.price={money:d.size===1?3:d.size===2?4:5};}
set('journal',{cost:{},gain:{inspiration:1}});
set('sketch',{cost:{money:1},gain:{inspiration:3}});
set('story',{cost:{inspiration:1},gain:{money:4}});
set('photo',{cost:{money:1},gain:{inspiration:4}});
set('script',{cost:{inspiration:1},gain:{money:2}});
set('repair',{cost:{},gain:{inspiration:1}});
set('prototype',{cost:{inspiration:1},gain:{money:3,inspiration:1}});
set('open-source',{cost:{},gain:{inspiration:3}});
set('interview',{cost:{},gain:{inspiration:1}});
set('resale',{cost:{money:1},gain:{money:3}});
set('salon',{cost:{money:1},gain:{inspiration:4}});
set('trial-stall',{cost:{inspiration:1},gain:{money:4}});
for(const id of ['poetry','hackathon','taste'])set(id,{cost:{inspiration:1},gain:{money:6,inspiration:2},income:true});
for(const id of ['seminar-A','seminar-B','seminar-C'])set(id,{price:{money:6},cost:{money:2}});
set('headhunter',{price:{money:4},cost:{money:2},minSanity:1});
set('newsletter',{price:{money:9},cost:{inspiration:2},gain:{money:9}});
set('illustration',{price:{money:9},cost:{inspiration:1},gain:{money:8}});
set('freelance',{price:{money:9},cost:{inspiration:1},gain:{money:8}});
set('microtool',{price:{money:9},cost:{},gain:{money:6}});
set('stall',{price:{money:9},cost:{money:2,inspiration:2},gain:{money:11}});
set('consulting',{price:{money:9},cost:{money:1,inspiration:1},gain:{money:9}});
set('retreat',{once:false,consumable:false,price:{money:7},cost:{money:1},gain:{inspiration:6},rule:undefined});
set('royalty',{price:{money:8},cost:{money:1,inspiration:1},passiveIncome:6,rule:'完成后下周起，每周版税收入 6，不占日程'});
set('muse',{price:{money:8},cost:{money:2,inspiration:1},powerIncome:4,rule:'完成后下周起，每周首次创作副业少耗 1 灵感、收入加 4'});
set('automation',{price:{money:8},cost:{money:1,inspiration:1},powerIncome:4,rule:'完成后下周起，每周首次技术副业少耗 2 灵感、收入加 4'});
set('chain-store',{price:{money:8},cost:{money:1,inspiration:1},powerIncome:6,rule:'完成后下周起，每周首次经营副业收入加 6'});
set('brand',{price:{money:9},cost:{money:2,inspiration:2},passiveIncome:10,rule:'完成后下周起，本周成功执行创作、技术、经营各一项，获得副业收入 10'});
set('remote',{price:{money:8},cost:{money:3,inspiration:1}});
for(const e of EVENTS){if(e.kind==='inspection')e.text=e.text.replace('1 理智','1 点当周问责压力');}
DEFAULTS.starterActivity=DEFAULTS.starterRecovery;delete DEFAULTS.starterRecovery;
DEFAULTS.nightStress4=4;
function replaceArray(name,value){source=source.replace(new RegExp(`export const ${name} = [\\s\\S]*?;`),`export const ${name} = ${JSON.stringify(value,null,2)};`);}
replaceArray('DEFAULTS',DEFAULTS);replaceArray('CARDS',CARDS);replaceArray('ADVANCED',ADVANCED);replaceArray('EVENTS',EVENTS);
source=source.replace('v0.8:','v0.9:');fs.writeFileSync(file,source);

let e=fs.readFileSync('src/engine.js','utf8');
function rep(a,b){if(!e.includes(a))throw Error('Missing engine pattern: '+a.slice(0,100));e=e.replace(a,b);}
rep('// Sanity is a single 0–10 marker. Schedule changes move it once, never subtract a second pool.\nfunction changeSchedule(g,p,schedule){const delta=scheduleStress(g,p)-scheduleStress(g,p,schedule);p.schedule=schedule;gain(g,p,{sanity:delta});}',`// State is derived from circumstances. There is no spendable/recoverable sanity pool.
export function sanityState(g,p,schedule=p.schedule){
 const experience=Math.min(3,new Set(p.skills.map(c=>c.type)).size),freedom=p.escaped?4:p.weekend?2:0;
 const baseline=Math.min(10,g.config.startSanity+experience+freedom),pressure=scheduleStress(g,p,schedule),accountability=p.accountability||0;
 const raw=baseline-pressure-accountability;
 return {base:g.config.startSanity,experience,freedom,baseline,pressure,accountability,raw,value:Math.max(0,Math.min(10,raw))};
}
export function syncSanity(g,p){p.sanity=sanityState(g,p).value;return p.sanity;}
function changeSchedule(g,p,schedule){p.schedule=schedule;syncSanity(g,p);}`);
rep("function gain(g,p,values={},blockSanity=false){for(const [k,n]of Object.entries(values)){if(k==='sanity')p.sanity=Math.max(0,Math.min(g.config.maxSanity,p.sanity+(blockSanity&&n>0?0:n)));else p[k]=(p[k]||0)+n;}}", "function gain(g,p,values={}){for(const [k,n]of Object.entries(values)){if(k==='sanity')throw Error('理智不是可增减资源。');p[k]=(p[k]||0)+n;}}");
rep("version:8,sanityModel:'track10-v2'","version:9,sanityModel:'circumstances-v1'");
rep("STARTERS.includes(config.starterRecovery)?config.starterRecovery:'nap'","STARTERS.includes(config.starterActivity)?config.starterActivity:'nap'");
rep('caught:0,jobsDone:0','caught:0,accountability:0,jobsDone:0');
rep('p.activeRoutes=[];}','p.activeRoutes=[];p.accountability=0;syncSanity(g,p);}');
rep('const after=Math.min(10,p.sanity+scheduleStress(g,p)-scheduleStress(g,p,schedule));','const after=sanityState(g,p,schedule).raw;');
rep('function resolveActivity(g,p,s,c,blockSanity){','function resolveActivity(g,p,s,c){\n syncSanity(g,p);');
rep('gain(g,p,d.gain,blockSanity);','gain(g,p,d.gain);');
rep('gain(g,p,{sanity:core.powerSanity||0},blockSanity);','');
rep("const names={money:'资金',sanity:'理智',inspiration:'灵感'},result=Object.entries(d.gain).filter(([k,n])=>n&&!(k==='sanity'&&blockSanity&&n>0))", "syncSanity(g,p);const names={money:'资金',inspiration:'灵感'},result=Object.entries(d.gain).filter(([,n])=>n)");
rep("${blockSanity&&d.gain.sanity?'；熬夜理智加成失效':''}",'');
rep(' const blockSanity=s.period===2&&slotHours(p,s)>2;\n','');
rep('gain(g,p,{sanity:-sanity});','p.accountability+=sanity;syncSanity(g,p);');
rep("'、理智 −'+sanity", "'、当周问责压力 +'+sanity");
rep('resolveActivity(g,p,s,c,blockSanity);','resolveActivity(g,p,s,c);');
rep('if(shortage)gain(g,p,{sanity:-shortage});','if(shortage){p.accountability+=shortage;syncSanity(g,p);}');
rep('（缺款扣 ${shortage} 理智）','（缺款产生 ${shortage} 当周压力）');
rep('p.escapedWeek=g.week;log','p.escapedWeek=g.week;syncSanity(g,p);log');
// Avoid bots repeatedly withdrawing a legal low-threshold starter then replacing it.
rep('if(p.sanity<3){','if(p.sanity<1){');
rep("return d.gain.sanity?(p.sanity<4?45:p.sanity<6?22:1):1;", "return d.gain.inspiration&&d.once?(p.inspiration<3?18:1):1;");
rep('d.gain.sanity&&p.sanity<6?50:', '');
rep('||getCard(c).gain.sanity','');
fs.writeFileSync('src/engine.js',e);
