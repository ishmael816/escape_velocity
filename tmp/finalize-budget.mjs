import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>fs.writeFileSync(p,s);
const p='data/cardpool-v24.2.json',data=JSON.parse(read(p));
const reason={
 'W-M':'4h收入基准：WW、买价4、收入2，无额外支持。',
 'W-H':'8h收入基准：WW、买价5、收入3；支持需要另行构筑。',
 'A-M':'4h收入2、支持1：AA、买价5，比无支持基准多付1。',
 'A-H':'8h收入3、支持1：AA、买价6，比无支持基准多付1。',
 'A-X':'8h收入3、支持2：AC、买价5、锁本金3；额外支持以部署资金和跨色成长交换。',
 'B-M':'4h收入2、白天并行：BB、买价5，比纯收入基准多付1。',
 'B-H':'8h收入基准：BB、买价5、收入3，无支持无压力。',
 'B-X':'4h收入2、白天并行：AB、买价5；与同色并行牌等额收益，提供另一种成长路径。',
 'C-M':'4h收入2：CC、买价3、锁本金2，部署需5现金；本金可退，不视作永久花费。',
 'C-H':'8h收入3、支持1：CC、买价4、锁本金3；部署需7现金，本金可退。',
 'C-X':'8h收入2、支持2：WC、买价3、锁本金3；以少1收入换多1支持及少1买价。'
};
for(const c of data.cards)if(reason[c.id])c.reason=reason[c.id];
write(p,JSON.stringify(data,null,2)+'\n');
let s=read('src/app.js').replaceAll('rulesV241','rulesV242').replaceAll('rules-v24.1.js','rules-v24.2.js').replace('成长后用高级牌替换小单。','技能与时间投入换取更高效率。').replace('旧v0.21/v0.22/v0.23/v0.24存档保留','旧版本存档保留').replace('高级牌按实际时长分布在两个牌堆。','所有牌仅按4h／8h分池，不另分等级。');write('src/app.js',s);
s=read('src/rules-v24.1.js').replace('rulesV241','rulesV242').replace('普通牌与同色双技能高阶牌，每种共玩家人数张；跨色高阶牌每种为玩家人数的一半向上取整。','除双技能跨色收入牌外，每种共玩家人数张；双技能跨色收入牌每种为玩家人数的一半向上取整。').replace('高级要求同色两个技能或两色各一个。','按各牌图标检查技能；没有中级／高级等级或额外等级规则。').replace('全员同日跳过可提前结算；N−1人逃离即结束。没有新增排名、递减支持或手工结算步骤。','逃离后退出后续行动和结算；所有未逃离玩家同日跳过即提前周结。N−1人逃离即结束。');write('src/rules-v24.2.js',s);
const scenarioPath='scripts/scenarios-v24.2.mjs';
const {scenarios}=await import('../'+scenarioPath);
for(const s of scenarios){s.name=s.name.replaceAll('高级','成长牌');}
for(const r of ['w','b','c']){
 const R=r.toUpperCase();
 scenarios.push({id:'four-invested-'+r,stage:'后期',name:R+'四张成长收入牌3+3+2+2',cards:[R+'-H',R+'-H',R+'-M',R+'-M','B-S'],archives:[R+'-G1',R+'-G2'],freedom:0,placements:['周日全天','周六全天','周一上午','周一下午','周二上午'],qualifies:true});
}
write(scenarioPath,"import fs from 'node:fs';\nexport const {cards,rules}=JSON.parse(fs.readFileSync(new URL('../data/cardpool-v24.2.json',import.meta.url),'utf8'));\nexport const scenarios=[\n"+scenarios.map(s=>' '+JSON.stringify(s)).join(',\n')+'\n];\n');
const routePath='tests/routes-regression-v22.test.mjs';s=read(routePath);
const start=s.indexOf('const routes=')+'const routes='.length,end=s.indexOf(';',start);
const routes=JSON.parse(s.slice(start,end));
for(const R of ['W','A','B','C'])routes.push({name:'two-player-'+R,players:2,growth:[R+'-G1',R+'-G2'],permission:false,board:[[R+'-H',6,0],[R+'-H',5,0],[R+'-M',0,0],[R+'-M',0,1],...(R==='A'?[]:[['B-S',1,0]])],income:10,sanity:R==='A'?7:R==='C'?8:6,capital:R==='C'?10:0});
write(routePath,s.slice(0,start)+'[\n'+routes.map(r=>' '+JSON.stringify(r)).join(',\n')+'\n]'+s.slice(end));
