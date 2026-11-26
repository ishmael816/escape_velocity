import {readFileSync,writeFileSync} from 'node:fs';
let s=readFileSync('src/engine.js','utf8');
const sub=(a,b)=>{if(!s.includes(a))throw Error('Missing '+a.slice(0,80));s=s.replace(a,b);};
sub("export const cardsInSlot=(p,s)=>(p.schedule[typeof s==='string'?s:slotKey(s)]||[]).map(uid=>cardAt(p,uid)).filter(Boolean);",`// Full-day cards have one AM anchor and a PM footprint, never a second instance.
export function cardsInSlot(p,s){const key=typeof s==='string'?s:slotKey(s),direct=(p.schedule[key]||[]).map(uid=>cardAt(p,uid)).filter(Boolean);if(key.endsWith('-1'))direct.push(...(p.schedule[key.replace('-1','-0')]||[]).map(uid=>cardAt(p,uid)).filter(c=>c&&hours(getCard(c).size)===8));return direct;}
export const slotHours=(p,s)=>cardsInSlot(p,s).reduce((n,c)=>n+Math.min(4,hours(getCard(c).size)),0);
const anchor=(d,s)=>hours(d.size)===8&&s.period!==2?{day:s.day,period:0}:s;
export const coveredSlots=(d,s)=>hours(d.size)===8?[{day:s.day,period:0},{day:s.day,period:1}]:[s];
const resolvingCards=(p,s)=>cardsInSlot(p,s).filter(c=>hours(getCard(c).size)!==8||s.period===1);
export const activityDanger=(g,p,c,s)=>coveredSlots(getCard(c),s).some(t=>inspected(g,p,t)||eventBlocksSlot(g,p,t));`);
sub("version:7,sanityModel:'track10-v1'","version:8,sanityModel:'track10-v2'");s=s.replaceAll('{1:[],2:[],4:[]}','{2:[],4:[],8:[]}');
sub('g.players.some(p=>cardsInSlot(p,s).length)','g.players.some(p=>resolvingCards(p,s).length)');
sub("if(old?.key===slotKey(s))", "if(hours(d.size)===8&&s.period===2)return '8h 活动需要完整白天，不能放入夜晚。';s=anchor(d,s);if(old?.key===slotKey(s))");
sub('if(eventBlocksSlot(g,p,s))return', 'if(coveredSlots(d,s).some(t=>eventBlocksSlot(g,p,t)))return');
sub("other=schedule[key]||[];if(s.period!==2&&other.length)","other=schedule[key]||[],candidate={...p,schedule};if(s.period!==2&&coveredSlots(d,s).some(t=>cardsInSlot(candidate,t).length))");
sub('if(other.reduce((n,x)=>n+hours', 'if(s.period===2&&other.reduce((n,x)=>n+hours');
sub('const moved=!!findPlacement(p,uid);const schedule=', 's=anchor(getCard(cardAt(p,uid)),s);const moved=!!findPlacement(p,uid);const schedule=');
sub("[['muse',d.route==='A']", "[['muse',d.route==='A'&&d.income]");
sub("[['automation','B'],['chain','C']]", "[['muse','A'],['automation','B'],['chain','C']]");
s=s.replace(/ if\(d.route==='A'&&upgrade\(g,p,'muse'\).*?\n/, '');
const start=s.indexOf('function resolveSlot('),end=s.indexOf('export function step',start);
s=s.slice(0,start)+`function resolveSlot(g,p,s){
 const cards=resolvingCards(p,s);if(!cards.length)return;
 const blockSanity=s.period===2&&slotHours(p,s)>2;
 for(const c of cards){const d=getCard(c),coverage=coveredSlots(d,s);
  if(coverage.some(t=>eventBlocksSlot(g,p,t))){log(g,p,slotLabel(s)+' · '+d.name+'：团建占用，活动暂停保留。','warning',s);continue;}
  const caughtHours=coverage.filter(t=>inspected(g,p,t)).reduce((n)=>n+Math.min(4,hours(d.size)),0);
  if(caughtHours){const money=caughtHours*g.inspection.money,sanity=caughtHours*g.inspection.sanity;p.money=Math.max(0,p.money-money);gain(g,p,{sanity:-sanity});p.caught++;log(g,p,slotLabel(s)+' · '+d.name+'：'+caughtHours+'h 摸鱼抓包，资金 −'+money+'、理智 −'+sanity+'，整项活动暂停保留。','caught',s);continue;}
  resolveActivity(g,p,s,c,blockSanity);
 }
}
`+s.slice(end);
s=s.replaceAll('g.decks[4]','g.decks[8]');
sub("!inspected(g,p,s)","!activityDanger(g,p,c,s)");
sub("(inspected(g,p,old)||eventBlocksSlot(g,p,old))", "activityDanger(g,p,c,old)");
sub("['1','2','4']", "['2','4','8']");
writeFileSync('src/engine.js',s);
