import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import data from '../../../src/cardpool-data.js';

const root=path.dirname(fileURLToPath(import.meta.url));
for(const dir of ['cards','assets','output/pdf'])fs.mkdirSync(path.join(root,dir),{recursive:true});
fs.copyFileSync(path.join(root,'../card-concepts-v2.png'),path.join(root,'assets/route-art-v2.png'));
fs.copyFileSync(path.join(root,'../cover-concept-v2.png'),path.join(root,'assets/cover-art-v2.png'));
const narrative=fs.readFileSync(path.join(root,'../brand-and-narrative.md'),'utf8');
const names={};
for(const line of narrative.split('\n')){
 const cells=line.split('|').map(s=>s.trim());
 const id=cells[1]?.match(/^([WABCP E]\d{2})/)?.[1];
 if(id)names[id]={title:cells[2].replace(/[【】]/g,''),flavor:cells.at(-2)};
}
const ink='#293F42',paper='#FFFCF4', muted='#71817C';
const routes={W:{name:'职场',color:'#DBE0E8',dark:'#45566C',art:3},A:{name:'创作',color:'#F8B9AD',dark:'#9B413B',art:0},B:{name:'开发',color:'#BCE6D2',dark:'#226951',art:1},C:{name:'商业',color:'#FFE39B',dark:'#91641D',art:2},P:{name:'个人项目',color:'#DCDCF4',dark:'#68578F'},E:{name:'周事件',color:'#CBE8F6',dark:'#326D8D'}};
const shapes={
 money:'<circle cx="20" cy="20" r="15"/><path d="M15 13h10m-10 14h10m-5-16v18m-5-9h10"/>',
 inspiration:'<path d="M13 25c-9-12-2-21 7-21s16 9 7 21l-3 5h-8zM16 35h8M16 30h8"/>',
 sanity:'<path d="M20 33c-12 2-19-8-14-15-3-6 2-13 9-12 3-4 8-4 10 0 8-1 12 6 9 12 5 7-2 17-14 15zM20 7v26M10 16l5 3-2 6M30 15l-5 4 2 6"/>',
 stress:'<path d="M11 14h18l7 21H4zM15 14V8a5 5 0 0 1 10 0v6"/><path d="M17 23h6m-3-3v9"/>',
 W:'<rect x="3" y="12" width="34" height="24" rx="4"/><path d="M13 12V5h14v7M3 23h34M17 21h6v5h-6z"/>',
 A:'<path d="M20 3 5 25l10 11h10l10-11zM20 3v19M15 36h10"/><circle cx="20" cy="23" r="3"/>',
 B:'<path d="m15 3 10 0 1 5 5 3 5-1 3 8-4 3 0 5 4 3-4 7-5-1-4 3-1 5H15l-1-5-5-3-5 1-3-8 4-3v-5l-4-3 4-7 5 1 4-3z" transform="translate(0,-2) scale(.96)"/><circle cx="20" cy="20" r="7"/>',
 C:'<path d="M5 17v20h30V17M2 17 6 5h28l4 12M2 17q4 7 9 0 4 7 9 0 4 7 9 0 4 7 9 0M11 25h8v12M25 25h5v6"/>',
 clock:'<circle cx="20" cy="20" r="16"/><path d="M20 10v11l8 5"/>',
 lock:'<rect x="7" y="18" width="26" height="19" rx="4"/><path d="M12 18v-8a8 8 0 0 1 16 0v8M20 25v5"/>',
 repeat:'<path d="M8 13a14 14 0 0 1 25 1M33 5v10H23M32 27A14 14 0 0 1 7 26M7 35V25h10"/>',
 archive:'<path d="M3 12h34v8H3zM6 20v16h28V20M14 26h12M15 4h10v8"/>',
 professional:'<path d="M8 37V5h24v32M14 11h3m6 0h3m-12 7h3m6 0h3m-12 7h3m6 0h3M17 37v-6h6v6"/>',
 support:'<path d="M20 35C1 23 0 12 9 7c5-2 9 1 11 5 2-4 6-7 11-5 9 5 8 16-11 28zM10 20h6l3-6 4 12 3-6h5"/>',
 next:'<path d="M3 12h15v18H3zM25 12h12v18H25zM10 21h21m-5-5 5 5-5 5"/>',
 search:'<path d="M3 8h18v23H3zM11 4h18v9M18 12h18v22H18"/><circle cx="26" cy="22" r="5"/><path d="m30 26 5 5"/>',
 project:'<path d="M7 3h26v34H7zM13 12l3 3 6-6M13 24h14M13 30h14"/>',
 event:'<path d="M7 8h26v28H7zM12 3v10M28 3v10M7 17h26M15 25h10M20 21v8"/>',
 rocket:'<path d="M16 27C7 15 22 3 35 4c1 13-11 28-23 19zM16 27l-5 9-7-7 9-5M12 15l-8 2v9M26 28l-2 9h-9"/><circle cx="26" cy="13" r="4"/>',
 shield:'<path d="M20 3 35 9v12q-2 11-15 17Q7 32 5 21V9zM12 20l6 6 11-13"/>'
};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=(name,x,y,size=34,color=ink)=>`<g transform="translate(${x},${y}) scale(${size/40})" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${shapes[name]||shapes.project}</g>`;
const text=(s,x,y,size=28,weight=400,color=ink,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" ${extra}>${esc(s)}</text>`;
const box=(x,y,w,h,fill,rx=12,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
function wrap(s,max=19){const out=[];for(const p of s.split('\n')){let line='';let units=0;for(const c of p){const n=/[\x00-\xff]/.test(c)?.55:1;if(units+n>max){out.push(line);line='';units=0;}line+=c;units+=n;}if(line)out.push(line);}return out;}
function lines(s,x,y,size=28,max=19,weight=400,color=ink){return wrap(s,max).map((l,i)=>text(l,x,y+i*35,size,weight,color)).join('');}
const chip=(label,x,y,w,bg='#EEF2F4',name=null)=>box(x,y,w,44,bg)+ (name?icon(name,x+9,y+6,30):'')+text(label,x+(name?48:13),y+31,27,600);
function art(route,y,h){const r=routes[route];if(r.art!==undefined){const x=[30,467,909,1352][r.art];return `<svg x="34" y="${y}" width="562" height="${h}" viewBox="${x} 194 394 578" preserveAspectRatio="xMidYMid slice"><image href="../assets/route-art-v2.png" width="1774" height="887"/></svg>`;}return `<svg x="34" y="${y}" width="562" height="${h}" viewBox="100 400 1050 600" preserveAspectRatio="xMidYMid slice"><image href="../assets/cover-art-v2.png" width="1254" height="1254"/></svg>`;}
const definitions={};
const specs=[];
const height=c=>c.hours?c.hours*220:880;
function start(c,route,kind){
 const r=routes[route],title=names[c.id].title,H=height(c),isHelp=c.id.startsWith('H');
 let out=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="63mm" height="${H/10}mm" viewBox="0 0 630 ${H}" role="img"><title>${esc(title)}</title><desc>${esc(c.name)} · ${data.version} · ${c.id}</desc><g font-family="Microsoft YaHei, Noto Sans CJK SC, sans-serif">${box(1,1,628,H-2,paper,23,'#98A9A2')}<circle cx="51" cy="54" r="30" fill="${r.color}"/>${icon(isHelp?'archive':route==='P'?'project':route==='E'?'event':route,33,36,36,r.dark)}${text(title,94,61,title.length>13?28:title.length>10?31:35,900)}${text(isHelp?'帮助卡':`${r.name} · ${kind}`,96,93,21,500,muted)}`;
 if(c.professional)out+=icon('professional',316,74,23,muted)+text('履职',344,94,21,500,muted);
 if(c.stress)out+=icon('stress',408,74,24,r.dark)+text(`压力 +${c.stress}`,438,94,21,500,r.dark);
 if(c.hours)out+=`<circle cx="575" cy="53" r="29" fill="${r.color}"/>`+text(`${c.hours}h`,575,64,29,700,ink,'text-anchor="middle"');
 else out+=text(isHelp?'辅助':'事件',574,92,20,500,muted,'text-anchor="middle"');
 return out;
}
function finish(c,kind,flavor){
 const H=height(c);let out=box(24,H-52,582,1,'#CCD5CC',0);
 if(c.price!==undefined)out+=text(c.kind==='project'?'启动':'购入',32,H-20,23,500,muted)+icon('money',92,H-41,28)+text(c.price,131,H-19,30,700);
 else out+=text(c.id.startsWith('H')?'阅读辅助':'仅本周 · 全体在职',32,H-20,23,500,muted);
 out+=text(c.id,598,H-20,20,500,muted,'text-anchor="end"');
 if(flavor)out+=text(flavor,315,H-76,23,400,muted,'text-anchor="middle" font-family="KaiTi, SimKai, serif"');
 return out+'</g></svg>';
}
function hero(route,y,h,id,long=false){
 const r=routes[route];let view,file,iw,ih;
 if(long&&r.art!==undefined){view=`${[30,467,909,1352][r.art]} 194 394 578`;file='route-art-v2.png';iw=1774;ih=887;}
 else if(r.art!==undefined){view={A:'0 0 768 512',B:'768 0 768 512',C:'0 512 768 512',W:'768 512 768 512'}[route];file='landscape-art.png';iw=1536;ih=1024;}
 else {view='0 180 1254 940';file='cover-art-v2.png';iw=1254;ih=1254;}
 return `<defs><clipPath id="hero-${id}"><rect x="20" y="${y}" width="590" height="${h}" rx="13"/></clipPath></defs><g clip-path="url(#hero-${id})"><svg x="20" y="${y}" width="590" height="${h}" viewBox="${view}" preserveAspectRatio="xMidYMid slice"><image href="../assets/${file}" width="${iw}" height="${ih}"/></svg></g>`;
}
function traits(c){let out='',x=34;const y=176;if(c.professional){out+=chip('履职',x,y,118,'#E7EBF0','professional');x+=126;}if(c.stress){out+=chip(`压力 +${c.stress}`,x,y,164,'#FCE6E1','stress');x+=172;}if(c.support)out+=chip('整周支持',x,y,180,'#E9EFFB','support');return out;}
function conditions(c,y){let out='',x=106;const chips=[];if(c.minSanity>0)chips.push({label:`理智 ≥${c.minSanity}`,w:170,name:'sanity'});if(c.maxSanity<10)chips.push({label:`理智 ≤${c.maxSanity}`,w:170,name:'sanity'});if(c.requires){chips.push({skill:c.requires,w:c.requires.length*42+28});}if(c.capital)chips.push({label:`本金 ${c.capital}`,w:147,name:'lock',bg:'#FCF0D1'});if(!chips.length)return {svg:'',height:0};out+=text(c.kind==='project'?'启动':'安排',34,y+31,26,600,muted);let line=0;for(const p of chips){if(x+p.w>598){line++;x=106;}if(p.skill){out+=box(x,y+line*51,p.w,44,'#EEF2F4');[...p.skill].forEach((s,i)=>out+=icon(s,x+12+i*42,y+line*51+6,31,routes[s].dark));}else out+=chip(p.label,x,y+line*51,p.w,p.bg,p.name);x+=p.w+9;}return{svg:out,height:51*(line+1)};}
function resourceRow(label,entries,y,bg='#EEF4F8'){
 let out=box(34,y,562,62,bg)+text(label,48,y+40,27,600,muted);let x=134;
 for(const e of entries){out+=icon(e.icon,x,y+15,32,e.color||ink)+text(e.label,x+40,y+42,31,700,e.color||ink);x+=e.width||190;}
 return out;
}
const special={
 A06:'每个留白夜晚：灵感 +1。\n本次最多获得 4。',
 A09:'本周留白夜晚 ≥3：\n本次副业额外 +1。',A10:'本周留白夜晚 ≥5：\n本次副业额外 +1。',
 A11:'本周此前成功执行过开发牌：\n本次少付 1 灵感。',A12:'本周此前成功执行过有本金的\n副业：本次副业额外 +1。',
 W12:'本周此前成功执行过履职活动：\n本次副业额外 +1。',
 B07:'只增强下一张活动：若为副业，\n收入额外 +1；否则失效。',
 B09:'只增强下一张活动：若为副业，\n印刷基础收入 ×2；否则失效。\n该牌含所有加成最多收入 4。',
 B12:'只增强下一张活动：若为有本金\n的副业，印刷基础收入 ×2；\n否则失效。含所有加成最多 4。',
 B11:'本周留白夜晚 ≥3：\n本次灵感额外 +1。',
 C12:'执行时理智 ≤1：\n本次副业额外 +1。',
 P01:'每周最多推进一次；每次须本周\n此前成功执行过一次副业。\n完成：永久释放周六，工资不变；\n自主状态 +2（不按周累加）。',
 P02:'完成后下周起：每周查岗骰落定前，\n固定标记一个工作时段；其一张\n2h 非履职牌免查岗，本周不可移。\n不保护 4h/8h、团建或熬夜。'
};
function makeActivityOld(c){
 if(c.hours===2)return makeShort(c);
 const route=c.kind==='project'?'P':c.route;
 const kind=c.kind==='project'?'项目':c.support?'支持':c.advanced?'高级 · 常驻':c.kind==='growth'?'成长 · 归档':'常驻';
 let out=start(c,route,kind)+traits(c);
 const rules=[];
 if(c.search)rules.push('周末从未亮出的 8h 高级牌中，\n找同路线两张，免费留一张。');
 if(special[c.id])rules.push(special[c.id]);
 if(c.capital)rules.push('安排时锁定本金；撤回才退还。');
 if(c.support)rules.push('查岗揭晓后、活动执行前付维持费。\n付清则支持整周，撤回即失去。\n查停、团建、同晚合计 4h 或\n付不起费：本周无支持，不扣费。');
 const length=rules.map(s=>wrap(s,19).length).reduce((a,b)=>a+b,0);
 const h=(c.support||length>=4?134:length>=3?154:194)+(height(c)-880);
 out+=art(route,234,h);
 let y=234+h+15;
 const cond=conditions(c,y);out+=cond.svg;y+=cond.height;
 const cost=Object.entries(c.cost||{}).filter(([,v])=>v).map(([k,v])=>({icon:k,label:`−${v}`}));
 if(c.support){out+=resourceRow('维持费',[{icon:'money',label:`−${c.upkeep} /周`,width:240}],y,'#FBEDD9');y+=69;out+=resourceRow('支持',[{icon:'support',label:`+${c.support} 理智`,width:250}],y,'#EAF0FB');y+=72;}
 else{
  if(cost.length){out+=resourceRow(c.kind==='project'?'每推进':'执行',cost,y,'#FAEEE5');y+=69;}
  const gains=Object.entries(c.gain||{}).filter(([,v])=>v).map(([k,v])=>({icon:k==='inspiration'?'inspiration':'money',label:k==='profit'?`副业 +${v}`:k==='salary'?`奖金 +${v}`:k==='cash'?`现金 +${v}`:`+${v}`,width:k==='inspiration'?138:239,color:k==='profit'?'#2C7057':ink}));
  if(c.kind==='project'){out+=resourceRow('进度',[{icon:'project',label:`${c.progress} 次完成`,width:250}],y,'#EFEAF9');y+=70;}
  else if(gains.length){out+=resourceRow('获得',gains,y,'#EAF5ED');y+=69;}
 }
 if(c.dice){out+=text(c.dice.resource==='salary'?'掷骰得奖金':c.gain.profit?'掷骰得额外副业收入':'掷骰得副业收入',34,y+29,27,700);y+=38;
  const groups=[];for(let i=0;i<6;){let end=i;while(end<5&&c.dice.faces[end+1]===c.dice.faces[i])end++;groups.push(`${i+1}${end>i?'–'+(end+1):''} → +${c.dice.faces[i]}`);i=end+1;}
  const w=562/groups.length;groups.forEach((s,i)=>out+=box(34+i*w,y,w-7,49,'#EEF2F5')+text(s,34+i*w+(w-7)/2,y+34,29,700,ink,'text-anchor="middle"'));y+=61;
 }
 for(const rule of rules){out+=lines(rule,34,y+28,27,19);y+=wrap(rule,19).length*35+9;}
 if(c.kind==='growth'){out+=icon('archive',34,y+2,30)+text('成功后归档，获得',76,y+28,27,600)+icon(c.route,313,y+2,30,routes[c.route].dark)+text('技能 1',353,y+28,27,600);y+=43;}
 if(c.search){out+=text('无候选：补偿 1 资金。',34,y+28,26,400,muted);y+=37;}
 if(y>height(c)-99)throw Error(`${c.id} layout overflow ${y}`);
 const foot=c.kind==='growth'?'成功后离场':c.kind==='project'?'完成后离场':'留在日程 · 每周执行';
 // Flavor text is used only where it adds no reading pressure.
 const flavor=y<height(c)-176?names[c.id].flavor:'';
 out+=finish(c,foot,flavor);
 return {svg:out,kind,route,contentBottom:y};
}
function makeShortOld(c){
 const r=routes[c.route],title=names[c.id].title,kind=c.support?'支持':c.kind==='growth'?'成长 · 归档':'常驻';
 let out=`<svg xmlns="http://www.w3.org/2000/svg" width="63mm" height="44mm" viewBox="0 0 630 440" role="img"><title>${esc(title)}</title><desc>${esc(c.name)} · v0.11 · ${c.id}</desc><g font-family="Microsoft YaHei, sans-serif">${box(1,1,628,438,paper,20,ink)}${box(12,12,606,103,r.color,14)}${icon(c.route,27,26,38,r.dark)}${text(title,78,49,title.length>10?29:33,700)}${text(`${r.name} · ${kind}`,28,96,26,600,r.dark)}${icon('clock',520,72,24,r.dark)}${text('2h',552,98,28,700,r.dark)}`;
 let x=28;
 if(c.professional){out+=chip('履职',x,123,116,'#E7EBF0','professional');x+=123;}
 if(c.stress){out+=chip(`压力 +${c.stress}`,x,123,161,'#FCE6E1','stress');x+=168;}
 if(c.minSanity>0||c.maxSanity<10)out+=chip(`理智 ${c.minSanity>0?'≥'+c.minSanity:'≤'+c.maxSanity}`,x,123,171,'#EEF2F4','sanity');
 const ax=[30,467,909,1352][r.art];
 const begin=c.support?123:178;
 out+=`<svg x="28" y="${begin}" width="172" height="${373-begin}" viewBox="${ax} 194 394 578" preserveAspectRatio="xMidYMid slice"><image href="../assets/route-art-v2.png" width="1774" height="887"/></svg>`;
 function row(label,resource,value,y,bg){return box(218,y,384,47,bg)+text(label,231,y+32,26,600,muted)+icon(resource,325,y+8,29)+text(value,367,y+33,30,700);}
 let y=begin;
 for(const [k,v]of Object.entries(c.cost||{})){out+=row('执行',k,`−${v}`,y,'#FAEEE5');y+=54;}
 for(const[k,v]of Object.entries(c.gain||{})){out+=row(k==='salary'?'奖金':k==='cash'?'现金':k==='profit'?'副业':'灵感',k==='inspiration'?'inspiration':'money',`+${v}`,y,'#EAF5ED');y+=54;}
 if(c.kind==='growth'){out+=icon('archive',223,y+8,29)+text('成功后归档',266,y+32,26,600)+icon(c.route,431,y+8,29,r.dark)+text('+1',471,y+32,29,700);y+=48;}
 if(c.support){out+=row('维持费','money',`−${c.upkeep}/周`,y,'#FBEDD9');y+=54;out+=row('支持','support',`+${c.support} 理智`,y,'#EAF0FB');y+=54;out+=lines('活动执行前付费，支持整周。\n查停、团建、同晚 4h 或\n缺钱：无支持，不扣维持费。\n撤回即失去支持。',218,y+21,24,15);y+=126;}
 out+=box(27,385,576,2,'#D8E0E2',0)+text('购入价',28,416,25,500,muted)+icon('money',119,391,30)+text(c.price,157,418,30,700)+text(c.kind==='growth'?'成功后离场':'留在日程 · 每周执行',601,416,24,600,muted,'text-anchor="end"')+text(c.id+' · v0.11',28,367,19,400,muted)+'</g></svg>';
 return{svg:out,kind,route:c.route,contentBottom:y};
}
function makeActivity(c){
 if(c.hours===2)return makeShort(c);
 const route=c.kind==='project'?'P':c.route,H=height(c);
 const kind=c.kind==='project'?'项目':c.support?'支持 · 常驻':c.advanced?'高级 · 常驻':c.kind==='growth'?'成长':'常驻';
 const rules=[];
 if(c.search)rules.push('周末检索未亮出的同路线 8h 高级牌，\n至多 2 张，免费留 1 张；无候选得 1 资金。');
 if(special[c.id])rules.push(special[c.id]);
 if(c.capital)rules.push('本金安排时锁定，撤回退还。');
 if(c.support)rules.push('查岗后、执行前付费，支持整周；撤回失去。\n查停、团建、同晚合计 4h 或缺钱：\n本周无支持，不扣维持费。');
 let body='',y=0;
 const cond=[];
 if(c.minSanity>0)cond.push({i:'sanity',t:`≥${c.minSanity}`,w:100});
 if(c.maxSanity<10)cond.push({i:'sanity',t:`≤${c.maxSanity}`,w:100});
 if(c.requires)cond.push({skill:c.requires,w:c.requires.length*36+12});
 if(c.capital)cond.push({i:'lock',t:`本金 ${c.capital}`,w:140});
 if(cond.length){body+=text(c.kind==='project'?'启动条件':'条件',32,31,23,500,muted);let x=c.kind==='project'?140:105;
  for(const p of cond){if(p.skill){[...p.skill].forEach((s,i)=>body+=icon(s,x+36*i,6,30,routes[s].dark));}else body+=icon(p.i,x,6,30)+text(p.t,x+38,31,27,600);x+=p.w;}
  y+=50;body+=box(30,y-5,570,1,'#D9DED5',0);
 }
 const stats=[];
 for(const[k,v]of Object.entries(c.cost||{}))if(v)stats.push({heading:c.kind==='project'?'每次推进消耗':'每次消耗',i:k,t:`−${v}`,color:ink});
 for(const[k,v]of Object.entries(c.gain||{}))if(v)stats.push({heading:k==='profit'?'收益 · 副业':k==='salary'?'收益 · 奖金':k==='cash'?'收益 · 现金':'收益 · 灵感',i:k==='inspiration'?'inspiration':'money',t:`+${v}`,color:k==='profit'?'#347454':ink});
 if(c.support)stats.push({heading:'每周维持费',i:'money',t:`−${c.upkeep}`,color:ink},{heading:'整周支持',i:'support',t:`+${c.support} 理智`,color:'#567691'});
 if(c.kind==='project')stats.push({heading:'推进进度',i:'project',t:`${c.progress} 次完成`,color:routes.P.dark});
 if(stats.length){stats.forEach((s,n)=>{const x=32+n*294;body+=text(s.heading,x,y+21,22,500,muted)+icon(s.i,x,y+33,38,s.color)+text(s.t,x+49,y+67,36,700,s.color);});if(stats.length===2)body+=box(309,y+8,1,64,'#DADED5',0);y+=89;}
 if(c.dice){body+=text(c.dice.resource==='salary'?'掷骰获得奖金':c.gain.profit?'另掷骰获得额外副业':'掷骰获得副业',32,y+23,24,600);y+=31;
  const groups=[];for(let i=0;i<6;){let end=i;while(end<5&&c.dice.faces[end+1]===c.dice.faces[i])end++;groups.push(`${i+1}${end>i?'–'+(end+1):''}：+${c.dice.faces[i]}`);i=end+1;}
  groups.forEach((s,i)=>body+=text(s,32+i*194,y+29,27,600));y+=44;
 }
 if(c.kind==='growth'){body+=icon('archive',32,y+3,29)+text('成功归档',73,y+28,25,600)+icon(c.route,200,y+3,29,routes[c.route].dark)+text('技能 +1',240,y+28,25,600);y+=42;}
 for(const rule of rules){const rows=wrap(rule,21);rows.forEach((l,i)=>body+=text(l,32,y+25+i*32,26,400));y+=rows.length*32+8;}
 const artH=H-118-y-90;
 if(artH<260)throw Error(`${c.id}: illustration too small (${artH})`);
 const artBottom=118+artH;
 let out=start(c,route,kind)+hero(route,118,artH,c.id,c.hours===8);
 out+=`<g transform="translate(0,${artBottom+17})">${body}</g>`;
 out+=finish(c,kind,'');
 return{svg:out,kind,route,contentBottom:artBottom+17+y};
}
function makeShort(c){
 const r=routes[c.route],title=names[c.id].title,kind=c.support?'支持 · 常驻':c.kind==='growth'?'成长':'常驻';
 const narrow=!!c.support,ax=narrow?20:20,aw=narrow?174:245,rx=narrow?219:290;
 const frame=`<svg xmlns="http://www.w3.org/2000/svg" width="63mm" height="44mm" viewBox="0 0 630 440" role="img"><title>${esc(title)}</title><desc>${esc(c.name)} · v0.11 · ${c.id}</desc><g font-family="Microsoft YaHei, sans-serif">${box(1,1,628,438,paper,23,'#98A9A2')}`;
 const vx=[30,467,909,1352][r.art];
 let out=frame+`<defs><clipPath id="short-${c.id}"><rect x="${ax}" y="20" width="${aw}" height="357" rx="13"/></clipPath></defs><g clip-path="url(#short-${c.id})"><svg x="${ax}" y="20" width="${aw}" height="357" viewBox="${vx} 194 394 578" preserveAspectRatio="xMidYMid slice"><image href="../assets/route-art-v2.png" width="1774" height="887"/></svg></g>`;
 out+=icon(c.route,rx,21,24,r.dark)+text(`${r.name} · ${kind}`,rx+33,41,20,500,muted)+`<circle cx="580" cy="36" r="23" fill="${r.color}"/>`+text('2h',580,44,24,700,ink,'text-anchor="middle"');
 const titleRows=wrap(title,narrow?12:9);titleRows.forEach((s,i)=>out+=text(s,rx,85+i*39,narrow?31:32,900));
 let y=titleRows.length===1?119:158;
 if(c.minSanity>0||c.maxSanity<10){out+=icon('sanity',rx,y-16,26)+text(`理智 ${c.minSanity>0?'≥'+c.minSanity:'≤'+c.maxSanity}`,rx+35,y+6,23,500,muted);y+=33;}
 if(c.professional||c.stress){let x=rx;if(c.professional){out+=icon('professional',x,y-14,23)+text('履职',x+30,y+7,21,500,muted);x+=95;}if(c.stress)out+=icon('stress',x,y-14,23,r.dark)+text(`压力 +${c.stress}`,x+30,y+7,21,500,r.dark);y+=34;}
 const row=(label,i,t,color=ink)=>{out+=text(label,rx,y+23,22,500,muted)+icon(i,rx+67,y+1,31,color)+text(t,rx+108,y+28,33,700,color);y+=43;};
 for(const[k,v]of Object.entries(c.cost||{}))row('消耗',k,`−${v}`);
 for(const[k,v]of Object.entries(c.gain||{}))row(k==='salary'?'奖金':k==='cash'?'现金':k==='profit'?'副业':'灵感',k==='inspiration'?'inspiration':'money',`+${v}`,k==='profit'?'#347454':ink);
 if(c.kind==='growth'){out+=icon('archive',rx,y+3,26)+text('归档',rx+35,y+25,23,500)+icon(c.route,rx+101,y+3,26,r.dark)+text('技能 +1',rx+138,y+25,24,600);y+=37;}
 if(c.support){row('周费','money',`−${c.upkeep}`);row('支持','support',`+${c.support} 理智`,'#567691');
  const rows=['执行前付费，支持整周；撤回失去。','查停、团建、同晚合计 4h 或','缺钱：无支持，不扣维持费。'];
  const wrapped=rows.flatMap(s=>wrap(s,16));wrapped.forEach((s,i)=>out+=text(s,rx,y+24+i*30,23,400));y+=wrapped.length*30+1;
 }
 if(y>383)throw Error(`${c.id}: short overflow ${y}`);
 out+=finish(c,kind,'');return{svg:out,kind,route:c.route,contentBottom:y};
}
function makeEvent(c){let out=start(c,'E','全体共用')+hero('E',118,280,c.id);let y=426;
 if(c.inspectionCount){out+=resourceRow('查岗',[{icon:'event',label:`掷骰 ${c.inspectionCount} 次`,width:250}],y);y+=90;out+=lines('日程锁定后掷骰。\n1–6 对应周一至周六，\n查当天上午与下午，重复不重掷。\n非履职活动：整项暂停；\n每张罚 1 资金，仅罚一次。\n履职与休息不受影响。',34,y,29,18);}
 else if(c.blocked){out+=resourceRow('团建',[{icon:'event',label:`周日${c.blocked.slot==='am'?'上午':'下午'}`,width:260}],y);y+=98;out+=lines('本周该时段被占用，\n不能安排或执行活动。',34,y,30,18);}
 else if(c.cash){out+=resourceRow('周末',[{icon:'money',label:`现金 +${c.cash}`,width:240}],y,'#EAF5ED');y+=98;out+=lines('计入资金；不计副业收入。',34,y,29,18);}
 else {out+=resourceRow('本周',[{icon:'event',label:'周六临时自由',width:290}],y,'#EAF5ED');y+=98;out+=lines('周六无需上班，履职暂停。\n不改变长期理智；\n本周不推进争取双休项目。',34,y,29,18);}
 out+=finish(c,'事件牌',names[c.id].flavor);return{svg:out,route:'E',kind:'周事件'};
}
for(const c of [...data.cards,...data.projects,...data.events]){
 if(!names[c.id])throw Error(`Missing name ${c.id}`);
 const layout=c.id[0]==='E'?makeEvent(c):makeActivity(c);
 fs.writeFileSync(path.join(root,'cards',c.id+'.svg'),layout.svg);
 specs.push({...c,widthMM:63,heightMM:height(c)/10,designName:names[c.id].title,designKind:layout.kind,designRoute:layout.route,svg:'cards/'+c.id+'.svg',contentBottom:layout.contentBottom});
}

function help(id,title,subtitle,body){const c={id,name:subtitle};const svg=start(c,'E','阅读辅助')+body+finish(c,'帮助卡','第二宇宙速度：逃逸计划');fs.writeFileSync(path.join(root,'cards',id+'.svg'),svg);specs.push({id,widthMM:63,heightMM:88,designName:title,designKind:'帮助卡',designRoute:'H',svg:'cards/'+id+'.svg'});}
names.H01={title:'符号各司其职'};
help('H01','符号各司其职','资源与用途',[
 ['money','资金','购入、执行、锁定本金使用。'],['inspiration','灵感','可支付，也可获得。'],['sanity','理智','状态门槛，不能作为消耗支付。'],['stress','压力','安排时计入，降低当前理智。'],['support','支持','付费后整周提供理智支持。'],['lock','本金','锁定至撤回，不是执行消耗。'],['professional','履职','只能排在仍需上班的白天。']
].map(([i,t,b],n)=>icon(i,34,190+n*79,42)+text(t,96,219+n*79,30,700)+text(b,96,250+n*79,25,400,muted)).join(''));
names.H02={title:'收益别算错'};
help('H02','收益别算错','资金、副业与归档',box(34,190,562,168,'#EAF5ED')+text('副业 +n',56,231,34,700,'#2C7057')+lines('资金 +n，同时计入本周副业。\n每张含所有加成最多收入 4。',56,276,29,17)+box(34,377,562,136,'#EEF2F5')+text('现金 / 奖金 +n',56,417,33,700)+lines('只增加资金，不计入副业。\n奖金不提高每周工资。',56,459,29,17)+icon('archive',34,536,35)+text('归档获得永久技能；技能不消耗。',80,565,28,600)+lines('成长牌成功后离场，同名技能只计一次。\n常驻牌保留在日程，每周可执行。\n高级牌可先买，技能齐备后才可安排。',34,609,27,19)+box(34,722,562,48,'#DDEBF5')+text('逃逸：本周副业 ≥10 且理智 ≥6',315,755,29,700,ink,'text-anchor="middle"'));
names.H03={title:'从上往下读'};
help('H03','从上往下读','卡面与执行时序',[
 ['01','身份栏','路线、牌种、时长；履职与压力标记。'],['02','安排栏','技能与理智条件；锁定本金。'],['03','执行栏','每次执行需付出的资源。'],['04','获得栏','直接收益；额外收益看后面的条件。'],['05','规则栏','掷骰、下一张增强、归档、项目进度。'],['06','底栏','购入价或启动价，和执行消耗分开。']
].map(([n,t,b],i)=>box(34,193+i*88,47,47,'#DDEBF5')+text(n,57,226+i*88,28,700,ink,'text-anchor="middle"')+text(t,99,219+i*88,31,700)+text(b,99,254+i*88,25,400,muted)).join(''));
for(const [id,h,label] of [['BACK2',2,'机会牌堆'],['BACK4',4,'机会牌堆'],['BACK8',8,'机会牌堆'],['BACKP',4,'个人项目'],['BACKP8',8,'个人项目'],['BACKE',null,'周事件']]){
 const color=id.startsWith('BACKP')?'#E3DEF3':h===2?'#DBEAF6':h===4?'#D3EADD':h===8?'#F9E6BA':'#DDECF6';
 const H=h?h*220:880;
 const cy=H*.51,radius=H===440?80:160;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="63mm" height="${H/10}mm" viewBox="0 0 630 ${H}"><g font-family="Microsoft YaHei, sans-serif">${box(1,1,628,H-2,paper,23,'#98A9A2')}${box(18,18,594,H-36,'none',17,'#D3DDD2')}${text('第二宇宙速度',315,79,36,900,ink,'text-anchor="middle"')}${text('逃逸计划',315,119,26,500,muted,'text-anchor="middle"')}<circle cx="315" cy="${cy}" r="${radius}" fill="${color}"/><ellipse cx="315" cy="${cy}" rx="${radius*1.35}" ry="${radius*.63}" fill="none" stroke="#A6BAB3" stroke-width="2" transform="rotate(-25 315 ${cy})"/>${icon(id==='BACKE'?'event':id.startsWith('BACKP')?'project':'rocket',315-radius*.57,cy-radius*.57,radius*1.14)}<g fill="none" stroke="#91ACA3" stroke-width="2">${[[-198,-90],[192,-40],[-160,140],[185,130]].map(([x,y])=>`<path d="M${315+x-8} ${cy+y}h16m-8-8v16"/>`).join('')}</g>${text(h?`${h}h`:label,315,H-69,38,700,ink,'text-anchor="middle"')}${h?text(label,315,H-36,22,400,muted,'text-anchor="middle"'):''}</g></svg>`;
 fs.writeFileSync(path.join(root,'cards',id+'.svg'),svg);specs.push({id,hours:h,widthMM:63,heightMM:H/10,designName:id.startsWith('BACKP')?`${h}h 项目牌背`:h?`${h}h 牌背`:label+'牌背',designKind:'牌背',designRoute:'BACK',svg:'cards/'+id+'.svg'});
}
fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify({version:data.version,cardWidthMM:63,cardHeightMM:{2:44,4:88,8:176},source:'src/cardpool-data.js',cards:specs},null,2));
const legendSVG=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="450" viewBox="0 0 1200 450"><g font-family="Microsoft YaHei, sans-serif">${box(0,0,1200,450,paper)}${text('一个符号，只负责一种含义',36,65,36,700)}${Object.keys(shapes).filter(k=>['money','inspiration','sanity','stress','support','lock','professional','W','A','B','C','archive','repeat','clock'].includes(k)).map((k,i)=>{const x=36+(i%7)*165,y=110+Math.floor(i/7)*160;const label={money:'资金',inspiration:'灵感',sanity:'理智',stress:'压力',support:'支持',lock:'本金锁定',professional:'履职',W:'职场技能',A:'创作技能',B:'开发技能',C:'商业技能',archive:'归档',repeat:'常驻',clock:'时长'}[k];return icon(k,x+37,y,60,routes[k]?.dark||ink)+text(label,x+67,y+105,24,600,ink,'text-anchor="middle"');}).join('')}</g></svg>`;
fs.writeFileSync(path.join(root,'symbol-system.svg'),legendSVG);
const json=JSON.stringify(specs.map(c=>({...c,markup:fs.readFileSync(path.join(root,c.svg),'utf8').replaceAll('../assets/','assets/')}))).replaceAll('<','\\u003c');
fs.writeFileSync(path.join(root,'index.html'),`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>逃逸计划 · 卡面设计</title><style>
*{box-sizing:border-box}body{margin:0;background:#EEF6F8;color:${ink};font-family:'Microsoft YaHei',sans-serif}header{padding:40px 5vw 24px;max-width:1600px;margin:auto}h1{font-size:34px;margin:8px 0}p{line-height:1.8;margin:10px 0}.eyebrow{letter-spacing:.18em;color:#45748C;font-size:13px}.tools{position:sticky;top:0;z-index:3;background:#EEF6F8ee;padding:16px 5vw;display:flex;gap:8px;flex-wrap:wrap;border-bottom:1px solid #d6e1e5;backdrop-filter:blur(10px)}button,input{font:inherit;color:${ink};border:1px solid #b8cbd4;background:#FFFCF3;border-radius:12px;padding:10px 16px}button{cursor:pointer}button.active{background:${ink};color:white}input{min-width:220px}.count{margin-left:auto;padding:10px}main{padding:24px 5vw 60px;display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:26px;max-width:1700px;margin:auto}.item{margin:0;text-align:center}.item img{width:100%;display:block;filter:drop-shadow(0 6px 7px #28435417);cursor:zoom-in}.item figcaption{padding:12px;font-size:13px}.item a{color:#406B83}dialog{background:${paper};border:0;border-radius:18px;max-width:95vw;max-height:95vh;padding:18px}dialog::backdrop{background:#233d59aa}dialog img{height:80vh;max-width:90vw;display:block}dialog button{float:right}aside{max-width:1100px;margin:24px auto;padding:24px 5vw;background:${paper};border-radius:18px}aside img{width:100%}a{color:#306880}.note{font-size:13px;color:#526879}@media print{header,.tools,aside,dialog,figcaption{display:none}main{display:block;padding:0}.item{display:inline-block;margin:2mm}.item img{width:63mm;height:88mm;filter:none}}
</style><header><div class="eyebrow">ESCAPE VELOCITY / CARD DESIGN 01</div><h1>第二宇宙速度：逃逸计划</h1><p>61 张独立卡面 · 3 张帮助卡 · 5 款牌背<br>清新漫画插画 × 可编辑矢量排版 · 暂定 63 × 88 mm</p><p class="note">依据当前 v0.11 数值逐张排版。点击卡面放大，支持按路线、用途或时长查看。沿用已认可的四路线插画作为共用视觉，后续可逐张替换。</p><a href="output/pdf/cards-proof-a4.pdf">下载 A4 打印校样</a> · <a href="design-spec.md">查看排版与符号规范</a></header><div class="tools"><button class="active" data-filter="all">全部</button><button data-filter="W">职场</button><button data-filter="A">创作</button><button data-filter="B">开发</button><button data-filter="C">商业</button><button data-filter="support">支持</button><button data-filter="P">项目</button><button data-filter="E">事件</button><button data-filter="H">帮助</button><button data-filter="BACK">牌背</button><button data-filter="2">2h</button><button data-filter="4">4h</button><button data-filter="8">8h</button><input type="search" placeholder="搜索牌名 / ID / 原活动"><span class="count"></span></div><main></main><aside><img src="symbol-system.svg" alt="完整符号图例"><p>钱使用同一种资源图标，靠“副业／奖金／现金”标明计分用途；理智、压力和支持各用不同形状。路线图标只表示路线或技能。</p></aside><dialog><button aria-label="关闭">关闭</button><img alt="卡面放大"></dialog><script>const cards=${json};let filter='all',query='';const main=document.querySelector('main'),dlg=document.querySelector('dialog');function render(){const shown=cards.filter(c=>(filter==='all'||c.designRoute===filter||(filter==='support'&&c.support)||String(c.hours)===filter)&&[c.id,c.designName,c.name||''].join(' ').includes(query));main.innerHTML=shown.map(c=>'<figure class="item"><img src="'+c.svg+'" alt="'+c.designName+'" data-id="'+c.id+'"><figcaption>'+c.id+' · '+c.designKind+' · <a href="'+c.svg+'" download>SVG 源文件</a></figcaption></figure>').join('');document.querySelector('.count').textContent=shown.length+' 张';main.querySelectorAll('img').forEach(el=>el.onclick=()=>{dlg.querySelector('img').src=el.src;dlg.querySelector('img').alt=el.alt;dlg.showModal()})}document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));render()});document.querySelector('input').oninput=e=>{query=e.target.value;render()};dlg.querySelector('button').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};render();</script></html>`);
// Inline SVG in the gallery: browsers intentionally block linked raster images
// when an SVG is loaded via <img>. Editable SVG files keep normal asset links.
let gallery=fs.readFileSync(path.join(root,'index.html'),'utf8');
gallery=gallery.replace('暂定 63 × 88 mm','统一宽 63 mm · 2h / 4h / 8h 高 44 / 88 / 176 mm · 严格 1 : 2 : 4');
gallery=gallery.replace('<dialog><button aria-label="关闭">关闭</button><img alt="卡面放大"></dialog>','<dialog><button aria-label="关闭">关闭</button><div class="preview"></div></dialog>');
gallery=gallery.replace('<figure class="item"><img src="\'+c.svg+\'" alt="\'+c.designName+\'" data-id="\'+c.id+\'">','<figure class="item"><div class="face" data-id="\'+c.id+\'">\'+c.markup+\'</div>');
gallery=gallery.replace("main.querySelectorAll('img').forEach", "main.querySelectorAll('.face').forEach");
gallery=gallery.replace("dlg.querySelector('img').src=el.src;dlg.querySelector('img').alt=el.alt;", "dlg.querySelector('.preview').innerHTML=el.innerHTML;");
gallery=gallery.replace('</style>','.face > svg{display:block;width:100%;height:auto;filter:drop-shadow(0 6px 7px #28435417);cursor:zoom-in}main{align-items:end}.preview > svg{height:80vh;max-width:90vw;width:auto}dialog{overflow:auto}@media print{.face > svg{width:63mm;height:auto;filter:none}}</style>');
fs.writeFileSync(path.join(root,'index.html'),gallery);
console.log(JSON.stringify({sourceCards:data.cards.length,projects:data.projects.length,eventKinds:data.events.length,totalSVG:specs.length,dimensions:manifestDimensions()}));
function manifestDimensions(){return Object.fromEntries([2,4,8].map(h=>[h,{width:63,height:h*22}]))}
