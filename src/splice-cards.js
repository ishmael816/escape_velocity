import './splice-activities.js';
// Each axis uses one named archive plus a second archive (a) or activity (b).
// '*' accepts any route. Every recipe is optional each time the axis executes.
const axes = `
W09 深井联合班 4 W credit a * -W cash
W14 矿山救援站 4 W health b A -- brace
W16 井口互助社 5 W health a * -- brace
A08 矿区专栏签约 4 A health a * -- cash
A09 坑口巡演 4 A credit b C -C rehearse
A12 矿脉歌会 5 A health a * -A reserve
A13 工棚剧场 4 A health b * -- rehearse
A14 自费唱片 5 A credit a * -- cash
B09 备件合作社 4 B credit a * -B workshop
B10 炉前联营 4 B credit b * -- workshop
B12 旧城修复队 4 B health b W -W workshop
B14 公共工坊 5 B health a * -- refit
C06 星际集散站 5 C credit a * -C sale
C12 码头夜市 4 C health b * -A sale
C13 远航补给行 4 C credit b B -- sale
`;
export const schools={W:'矿工',A:'歌者',B:'炉匠',C:'掮客'};
export const markerNames={W:'头盔',A:'灵感',B:'零件',C:'货箱'};
export const trackNames={credit:'星际信用',health:'精神健康'};
export const stockText=p=>Object.entries(p.tokens).map(([r,n])=>markerNames[r]+' '+n).join(' · ');
export const socketText=d=>[...d.edges].map((r,i)=>r==='-'?'':(i?'↓':'↑')+markerNames[r]).filter(Boolean).join(' ');
const jobs={reserve:'可锁1张市场Ⅰ级待购',refit:'可用手牌换下已执行的Ⅰ级',workshop:'可给在场Ⅰ级牌装上1个零件',rehearse:'可用1灵感推进一张在场牌',brace:'本牌放有头盔时多得1元',encore:'本次用灵感多得1元',fit:'有零件时多得1元',sale:'可按行情出售货箱'};
const lines=s=>s.trim().split('\n').map(line=>line.split(' '));
export function splicePool(original,adapt){
 const byId=new Map(original.map(d=>[d.id,d]));
 function build(id,name,price,progress,cash,edges,job,recipe){
  const source=byId.get(id),route=source.route;
  const d=adapt({id:'S'+id,route,name,hours:recipe?8:4,price:+price,progress:+progress||undefined,
   copies:source.copies,cost:{},gain:{profit:+cash},kind:+progress?'growth':'repeat',advanced:!!recipe});
  Object.assign(d,{splice:true,artId:id,category:schools[route],edges,job,recipe,skillCount:recipe?2:0});
  const effect=[+cash?'得'+cash+'元':'',jobs[job]].filter(Boolean).join('，');
  d.rule=effect||'推进归档';
  if(recipe)d.deliveryText=schools[route]+'归档＋'+(recipe.zone==='a'?'任意归档':'弃'+(recipe.second==='*'?'任意':schools[recipe.second])+'在场Ⅰ级')+'，付'+recipe.fee+'元 → '+trackNames[recipe.track]+'+'+recipe.points;
  return d;
 }
 const markerCodes=Object.fromEntries(Object.entries(markerNames).map(([code,name])=>[name,code]));
 const basic=globalThis.spliceActivities.map(card=>{
  const edges=(markerCodes[card.top]||'-')+(markerCodes[card.bottom]||'-');
  const cash=card.job==='wage'?2:0;
  const d=build(card.id,card.name,card.price,card.progress,cash,edges,card.job);
  d.rule=card.effect;
  d.income=['wage','nightPay','soloPay','streetPay','closeMine','sale','retail','bulk'].includes(card.job);
  return d;
 });
 return [...basic,
  ...lines(axes).map(([id,n,p,r,track,zone,second,e,j])=>build(id,n,p,0,2,e,j,{route:r,track,zone,second,fee:3,points:zone==='a'||second!=='*'?3:2}))];
}

