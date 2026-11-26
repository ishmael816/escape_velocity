// Columns are illustration ID, title, price, executions to archive, cash, facing
// sockets (top / bottom), and optional execution. A dash is a blank edge.
const activities = `
W01 探井取样 2 2 1 -W brace
W02 支架维护 3 2 2 --
W03 深井加固班 2 2 1 -- brace
W04 矿脉勘测 2 2 1 W-
W05 井底接班 3 3 1 AW brace
W06 坑口巡检 2 2 1 -B
W10 矿灯点检 2 2 1 W-
W11 井壁测绘 3 3 2 --
W12 夜班推车 2 2 1 -C
W13 轨道验收 2 2 1 B-
W15 露天采矿 3 0 2 -W
A01 整理歌稿 2 2 1 A-
A02 改编矿谣 3 2 1 -A encore
A03 排演小调 2 2 1 -A
A04 采集乡音 2 2 1 W-
A05 矿口说书 3 2 2 --
A06 即兴对唱 3 3 1 AC encore
A07 街头采风 2 2 1 A-
A10 井下回声 2 2 1 -W
A11 粉笔壁画 2 2 1 B-
A15 码头驻唱 3 0 1 CA encore
B01 学徒锉刀 2 2 1 B-
B02 拆旧泵 2 2 1 -B
B03 废铁打样 3 2 2 --
B04 炉前试焊 2 2 1 -W
B05 活接支架 3 3 1 WB fit
B06 拆件分类 2 2 1 C-
B07 仪表校准 2 2 1 -A
B08 二手钻头魔改 3 2 1 -- fit
B11 出炉验货 2 2 1 -B
B13 公共修理台 3 0 1 WC fit
C01 码头问价 2 2 1 C-
C02 样品试卖 2 2 0 -C sale
C03 星港摆摊 3 0 1 C- sale
C04 紧俏货展柜 3 3 1 -C sale
C05 清点舱单 2 2 1 -B
C07 联系货主 2 2 1 A-
C08 拼单运输 3 3 1 CA sale
C09 零散出货 2 2 0 C- sale
C10 矿市寄售 3 2 2 --
C11 预订舱位 2 2 1 -W
`;
// Each axis uses one named archive plus a second archive (a) or activity (b).
// '*' accepts any route. Every recipe is optional each time the axis executes.
const axes = `
W09 深井联合班 4 W credit a * 2 -W advance
W14 矿山救援站 4 W health b A 1 -- brace
W16 井口互助社 5 W health a * 2 -- brace
A08 矿区专栏签约 4 A health a * 2 -- cash
A09 坑口巡演 4 A credit b C 1 -C rehearse
A12 矿脉歌会 5 A health a * 2 -A reserve
A13 工棚剧场 4 A health b * 1 -- rehearse
A14 自费唱片 5 A credit a * 2 -- cash
B09 备件合作社 4 B credit a * 2 -B workshop
B10 炉前联营 4 B credit b * 1 -- workshop
B12 旧城修复队 4 B health b W 1 -W workshop
B14 公共工坊 5 B health a * 2 -- refit
C06 星际集散站 5 C credit a * 2 -C sale
C12 码头夜市 4 C health b * 1 -A sale
C13 远航补给行 4 C credit b B 1 -- sale
`;
export const schools={W:'矿工',A:'歌者',B:'炉匠',C:'掮客'};
export const markerNames={W:'支护',A:'灵感',B:'焊件',C:'货箱'};
export const trackNames={credit:'星际信用',health:'精神健康'};
export const stockText=p=>Object.entries(p.tokens).map(([r,n])=>markerNames[r]+' '+n).join(' · ');
export const socketText=d=>[...d.edges].map((r,i)=>r==='-'?'':(i?'↓':'↑')+markerNames[r]).filter(Boolean).join(' ');
const jobs={advance:'预领1元周薪',reserve:'可锁1张市场Ⅰ级待购',refit:'可用手牌换下已执行的Ⅰ级',workshop:'可给在场Ⅰ级装1焊件',rehearse:'可用1灵感推进一张在场牌',brace:'有支护时多得1元',encore:'本次用灵感多得1元',fit:'有焊件时多得1元',sale:'可按行情出售货箱'};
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
 return [...lines(activities).map(([id,n,p,t,c,e,j])=>build(id,n,p,t,c,e,j)),
  ...lines(axes).map(([id,n,p,r,track,zone,second,fee,e,j])=>build(id,n,p,0,1,e,j,{route:r,track,zone,second,fee:+fee,points:zone==='a'||second!=='*'?4:3}))];
}

