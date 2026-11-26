import * as E from './engine.js';
export const COMBOS=[
 {id:'sidebranch',name:'侧枝脱落',columns:[['N1','N1'],['N3','N7'],['N2','N2'],['N4']],inlet:1,cash:{'2:1':{amount:2,track:'business'},'3:0':{amount:1,track:'sanity'}},expected:[1,3],generated:2,moved:5,removed:1,returned:1,
 idea:'一次性桥放在第二层，结算后只拆掉侧枝；上层接力线路继续留场。',route:'入口1枚与左列产出分两层送出 → 第3列再产1，消费2枚得副业3 → 第4列消费1枚得理智1 → N7弃置，右下N2回手。',tradeoff:'7张牌，结算后保留5张。与顶部拆桥相比，回手范围更小；未重新铺牌时原路线不再产出同样收益。'},
 {id:'longhaul',name:'七列双收',columns:[['N9','N9'],['N13','N11'],['N3','N10'],['N6','N14'],['N12','N2'],['N13','N4'],['N1','N3']],inlet:0,cash:{'6:0':{amount:1,track:'sanity'},'6:1':{amount:2,track:'business'}},expected:[2,5],generated:3,moved:11,removed:0,returned:0,
 idea:'两条横线跨越四色，前两列生产并接力，最后一列补产后分两次兑现。',route:'第1列产1 → 第2列补产1 → 两条线路接力到第7列 → 上层消费1枚得理智2 → 下层再产1，消费2枚得副业5。',tradeoff:'14张常驻牌、至少14次出牌建设；成形收益高，但收集与铺设成本也最高。'},
 {id:'triple',name:'三层接驳',columns:[['N3','N5','N9'],['N6','N11','N13'],['N14','N10','N1']],inlet:0,cash:{'2:0':{amount:2,track:'sanity'},'2:1':{amount:1,track:'business'}},expected:[3,1],generated:3,moved:3,removed:0,returned:0,
 idea:'在四色汇接下方加一层绿色生产，先汇出2枚补理智，再用右列自产补副业。',route:'左列红接产1 → 中列绿色下层再产1 → 合流到第3列上层，消费2枚得理智3 → 中层白接产1得副业1。',tradeoff:'9张常驻牌，相比6张的四色汇接多产1枚，并增加双轨分配能力。'},
 {id:'bank',name:'隔次凑对',columns:[['N3','N5'],['N2','N11'],['N2','N10']],inlet:0,cash:{'2:0':{amount:2,track:'business'}},expected:[0,0],generated:1,moved:2,removed:0,returned:0,demoEscapes:2,
 idea:'每次只生产1枚，送到第三列等下一枚，凑够2枚才兑现。',route:'第一次送1枚到第3列保留 → 第二次再送1枚 → N2消费2枚得副业3。',tradeoff:'6张常驻牌，两次逃离共3点；就地逐枚兑现只有2点，但要承担首轮零收益。'},
 {id:'doublebridge',name:'双口连爆',columns:[['N7','N7'],['N8','N8'],['N1','N1']],inlet:2,cash:{'0:1':{amount:2,track:'sanity'},'1:1':{amount:2,track:'business'},'2:0':{amount:2,track:'sanity'},'2:1':{amount:1,track:'sanity'}},expected:[6,2],generated:5,moved:4,removed:4,returned:2,
 idea:'两组双竖口一次性牌连续生产，先传递，再把前两列剩余资源分别兑现，右列继续补产补分。',route:'入口预存2枚 → 前两列各双口产2枚并传递 → 前两列下层各消费2枚、双轨各1 → 第3列上层消费2枚得理智3，下层再产1得理智1 → 四张一次性牌弃置，两张常驻牌回手。',tradeoff:'6张牌、初始外部资源2枚；一次性消耗大，结算后整片网络拆除。展示爆发与重建成本，不能原地重复这次收益。'},
 {id:'greenconfluence',name:'绿白汇流',columns:[['N9','N9','N11'],['N9','N11','N10'],['N9','N10','N10']],inlet:0,cash:{'2:0':{amount:2,track:'sanity'},'2:2':{amount:2,track:'business'}},expected:[3,3],generated:4,moved:5,removed:0,returned:0,
 idea:'斜阶汇流的绿白对应形态，验证同一种结构可由另一组颜色搭成。',route:'左列产2并传2 → 中列补产1并传3 → 右列上层消费2得理智3 → 下层白接再产1，凑2枚得副业3。',tradeoff:'9张常驻牌，与红黄汇流等效；可按抽到的颜色选择建设方向。'},
 {id:'fourcolor',name:'四色汇接',columns:[['N3','N5'],['N6','N11'],['N14','N10']],inlet:0,cash:{'2:1':{amount:2,track:'business'}},expected:[0,3],generated:2,moved:2,removed:0,returned:0,
  idea:'红色竖接生产，经绿色横接送入中列，再借上层白色横接进入右列，与白色竖接的产出合并兑现。黄色接口承担上层铺设支撑。',
  route:'N3→N5的红色竖接产1 → N5沿绿轨右传 → 中列N6沿白轨右传 → N14保留资源 → N10通过白色竖接再产1，消费2枚得副业3。',
  tradeoff:'6张常驻牌，使用红黄绿白全部四色。颜色约束接口，资源仍由整列共享；中列可以从绿口接入、由白口送出。提前兑现则只有理智1、副业1。'},
 {id:'vertical',name:'竖向换轨',columns:[['N1','N3','N5']],inlet:0,cash:{'0:2':{amount:2,track:'sanity'}},expected:[2,0],generated:2,moved:0,removed:0,returned:0,
  idea:'中层生产后不兑现，把两枚都交给底层的任选轨道牌。整列从固定副业输出变成可集中补齐任一轨道。',
  route:'N3产1枚并保留 → N5再产1枚 → N5消费2枚。示范全部投理智，也可以手动改投副业。',
  tradeoff:'总分没有增加，收益是分配自由。自动结算会提前兑现，得到理智1、副业1。'},
 {id:'relay',name:'接力攒对',columns:[['N1','N3'],['N3','N2'],['N2','N4']],inlet:0,cash:{'2:1':{amount:2,track:'sanity'}},expected:[3,0],generated:2,moved:2,removed:0,returned:0,
  idea:'左列的产出经过中列，送到第三列，再与第三列自己的产出合并。两处生产连接只产2枚，却能兑现3点。',
  route:'1列下层产1并右传 → 2列上层借用本列资源继续右传 → 3列上层不兑现 → 下层再产1，合并消费2枚。',
  tradeoff:'需要6张支撑牌。若第三列上层先兑现，最后只能得到理智1、副业1，少1点。'},
 {id:'pipeline',name:'隔轮快线',demoEscapes:2,columns:[['N1','N1'],['N3'],['N2'],['N4'],['N1']],inlet:0,cash:{'4:0':{amount:1,track:'sanity'}},expected:[0,0],generated:1,moved:0,removed:0,returned:0,
  idea:'下层生产发生在本列上层传递之后。先把资源存一轮，下一次由上层线路一路送到第五列，提高单枚价值。',
  route:'第一次：下层产1并保留，得0点。第二次起：上层把旧资源连传4次，第5列消费1枚得2点；下层继续生产下一轮的资源。',
  tradeoff:'6张牌、首轮零收益，连续三次逃离为0/2/2点。一直就地兑现则为1/1/1点；短局可能来不及回本。'},
 {id:'burst',name:'可拆卸冲刺',columns:[['N1','N1'],['N7','N3'],['N2','N2'],['N4']],inlet:1,cash:{'1:1':{amount:1,track:'business'},'2:1':{amount:2,track:'business'},'3:0':{amount:1,track:'sanity'}},expected:[1,4],generated:3,moved:5,removed:1,returned:4,
  idea:'一次性牌放在第二列顶部，作为临时桥梁。先让下游整片网络结算，再拆掉桥梁，把下方和右侧常驻牌一起拿回手。',
  route:'入口预留1枚（来自N7打出）→ 左列再产1 → 中列再产1 → 第3列上层保留余量，下层补产后消费2枚 → 第4列消费1枚。',
  tradeoff:'7张牌换一次理智1、副业4。结束弃N7、回手4张，只留下左列2张。重建同形至少需5次出牌，其中还需新N7；回手没有额外得分。'},
 {id:'confluence',name:'斜阶汇流',columns:[['N1','N1','N3'],['N1','N3','N2'],['N1','N2','N2']],inlet:0,cash:{'2:0':{amount:2,track:'sanity'},'2:2':{amount:2,track:'business'}},expected:[3,3],generated:4,moved:5,removed:0,returned:0,
  idea:'三列的生产连接错开分布。前两列不兑现，把产出汇到第三列，上层先用2枚换理智，下层再凑2枚换副业。',
  route:'第1列产2并传2 → 第2列再产1，共向右传3 → 第3列上层消费2得理智3 → 中层保留1 → 下层再产1，消费2得副业3。',
  tradeoff:'需要9次出牌建设；成形后零外部资源、每次稳定3+3。自动结算会在第2列提前花掉1枚，变成理智4、副业1。长期效率很高，是需要真人重点检验的强势结构。'},
];
export const comboById=id=>COMBOS.find(c=>c.id===id);
export function createCombo(id){const c=comboById(id);if(!c)throw Error('组合不存在');const s=E.createGame({players:1,seed:20261117}),p=E.player(s);s.scenario=id;s.rewards=0;
 for(let col=0;col<c.columns.length;col++)for(const cardId of c.columns[col]){const slot=E.placement(p,cardId,col);if(!slot.ok)throw Error(slot.reason);const i=s.deck.indexOf(cardId);if(i<0)throw Error('卡池数量不足');s.deck.splice(i,1);p.board[col][slot.row]={id:cardId,uid:s.nextId++,tokens:0};}
 E.put(p,0,c.inlet);E.assertState(s);return s;
}
export function comboChoice(s){const c=comboById(s.scenario),x=E.current(s);if(!c||!x)return{skip:true};if(x.step<2)return E.options(s).length?{}:{skip:true};const wish=c.cash[`${x.col}:${x.row}`];return wish&&E.options(s).some(o=>o.amount===wish.amount&&o.track===wish.track)?wish:{skip:true};}
export function settleCombo(s,choice=comboChoice){if(s.phase==='action'){E.act(s,'escape');E.finishPlay(s);}while(s.phase==='resolve')E.resolve(s,choice(s));E.assertState(s);return s;}
export function compareCombo(id){const planned=settleCombo(createCombo(id)),automatic=settleCombo(createCombo(id),E.autoChoice);return{planned:planned.history[0],automatic:automatic.history[0]};}

