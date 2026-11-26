from pathlib import Path
p=Path('src/engine.js');s=p.read_text(encoding='utf-8')
s=s.replace("marketModel:'mixed-II-v3-12',planningModel", "marketModel:'mixed-II-v3-12',marketActionModel:'purchase-refresh-v1',planningModel")
s=s.replace("export const refreshProtected=(g,row,slot=null)=>(g.marketProtected||[]).includes(row===3?'II:'+slot:'I:'+row);", """export const refreshProtected=(g,row,slot=null)=>(g.marketProtected||[]).includes(row===3?'II:'+slot:'I:'+row)||(row!==3&&slot!==null&&(g.marketProtected||[]).includes('I:'+slot+':'+row));
const marketProtectionKey=c=>getCard(c).hours===8?'II:'+c.marketSlot:'I:'+getCard(c).route+':'+c.marketRow;
export const marketCardProtected=(g,c)=>refreshProtected(g,c.marketRow,getCard(c).hours===8?c.marketSlot:getCard(c).route);
export function adjacentMarketCards(a,b){
 if(!a||!b||a.uid===b.uid||getCard(a).hours!==4||getCard(b).hours!==4)return false;
 return Math.abs(a.marketRow-b.marketRow)+Math.abs(MARKET_ROUTES.indexOf(getCard(a).route)-MARKET_ROUTES.indexOf(getCard(b).route))===1;
}
export function marketRefreshOptions(g){
 const basic=g.market[4].filter(c=>!marketCardProtected(g,c));
 return [...basic.flatMap((a,i)=>basic.slice(i+1).filter(b=>adjacentMarketCards(a,b)).map(b=>[a,b])),...g.market[8].filter(c=>!marketCardProtected(g,c)).map(c=>[c])];
}
export function refreshMarket(g,id,uids){
 assertTurn(g,id);
 if(planningStage(g)!=='purchase')throw Error('只能在周一、周二刷新市场。');
 if(planningDone(g,id))throw Error('已跳过本周剩余行动，请先取消跳过。');
 if(!Array.isArray(uids)||![1,2].includes(uids.length)||new Set(uids).size!==uids.length)throw Error('请选择相邻两张I级牌，或一张II级牌。');
 const old=uids.map(uid=>Object.values(g.market).flat().find(c=>c.uid===uid));
 if(old.some(c=>!c))throw Error('所选牌已不在市场。');
 if(!(old.length===1&&getCard(old[0]).hours===8)&&!(old.length===2&&adjacentMarketCards(...old)))throw Error('I级须选择横向或纵向相邻的两张；II级每次一张。');
 if(old.some(c=>marketCardProtected(g,c)))throw Error('所选位置本周已受保护，不能再次刷新。');
 const lane=getCard(old[0]).hours;
 g.market[lane]=g.market[lane].filter(c=>!uids.includes(c.uid));
 // Set old offers aside until their replacements have been drawn.
 fillMarket(g);returnBottom(g,lane,old);fillMarket(g);
 (g.marketProtected??=[]).push(...old.map(marketProtectionKey));
 log(g,g.players[id],`刷新${old.map(c=>'「'+getCard(c).name+'」').join('、')}；旧牌回牌堆底，新展示位本周受保护。`,'market');
 advance(g);
}
export function upgradeProcurement(g){
 if(g.marketActionModel==='purchase-refresh-v1')return;
 // A legacy free-refresh queue starts after everyone already acted on Monday.
 if(g.marketRefresh){g.marketRefresh=null;if(g.phase==='planning'&&g.day===0)finishTurn(g);}
 g.marketActionModel='purchase-refresh-v1';
}""")
s=s.replace(" if(g.day===0&&g.turn===playingPlayers(g).length-1&&!g.mondayMarketBought&&!g.mondayRefreshOffered){\n  const order=turnOrder(g).map(p=>p.id);g.mondayRefreshOffered=true;\n  g.marketRefresh={player:order[0],remaining:order.slice(1)};return;\n }\n",'')
s=s.replace("pass(g,p.id);return;}\n if(g.day===2)","""const refresh=marketRefreshOptions(g).sort((a,b)=>a.reduce((n,c)=>n+botValue(g,p,c),0)/a.length-b.reduce((n,c)=>n+botValue(g,p,c),0)/b.length)[0];
 if(refresh){refreshMarket(g,p.id,refresh.map(c=>c.uid));return;}
 pass(g,p.id);return;}
 if(g.day===2)""")
p.write_text(s,encoding='utf-8')
p=Path('src/app.js');s=p.read_text(encoding='utf-8');s=s.replace('E.upgradeMarket(game);','E.upgradeMarket(game);\nE.upgradeProcurement(game);');s=s.replace('let pendingPlacement=null, autoResolving=false;','let pendingPlacement=null, autoResolving=false, refreshSelection=null;')
s=s.replace('周一全员首次行动均未购牌，按行动顺序各可刷新一行I级或一张II级。刷新后保护至下周，仍可购买。','周一、周二每次购买一张，或刷新横向／纵向相邻两张I级牌、或一张II级牌。刷新占用当天行动；刷新的位置本周受保护，仍可购买。')
s=s.replace('marketNotice:marketRefreshNotice,autoResolving})','marketNotice:marketRefreshNotice,autoResolving,refreshSelection})')
s=s.replace('function act(fn){try{fn();clearToast();','function act(fn){try{fn();refreshSelection=null;clearToast();')
s=s.replace("if(a==='player'){playerId", "if(a==='player'){refreshSelection=null;playerId")
needle=" if(a==='market-row'||a==='market-card'||a==='market-keep')"
pos=s.index(needle);s=s[:pos]+""" if(a==='refresh-start'){if(!editable(p)||game.day>1)return;refreshSelection=[];render();focusTable('market');return;}
 if(a==='refresh-cancel'){refreshSelection=null;render();return;}
 if(a==='refresh-pick'){
  if(refreshSelection===null||!editable(p)||game.day>1)return;
  const c=Object.values(game.market).flat().find(c=>c.uid===t.dataset.uid);if(!c||E.marketCardProtected(game,c))return;
  if(refreshSelection.includes(c.uid))refreshSelection=refreshSelection.filter(uid=>uid!==c.uid);
  else if(getCard(c).hours===8)refreshSelection=[c.uid];
  else {const first=game.market[4].find(x=>x.uid===refreshSelection[0]);refreshSelection=first&&E.adjacentMarketCards(first,c)?[first.uid,c.uid]:[c.uid];}
  render();return;
 }
 if(a==='refresh-confirm'){act(()=>E.refreshMarket(game,p.id,refreshSelection));return;}
"""+s[pos:];p.write_text(s,encoding='utf-8')
p=Path('src/minimal-ui.js');s=p.read_text(encoding='utf-8');start=s.index('export function routeMarket(');end=s.index('\nexport function minimalPage',start)
s=s[:start]+"""export function routeMarket(g,p,can,selected,refreshSelection=null){
 const choosing=refreshSelection!==null&&can&&g.day<2;
 const first=choosing&&g.market[4].find(c=>c.uid===refreshSelection[0]);
 const cell=(c,row,slot)=>{
  if(!c)return '<div class="market-empty">牌源已用尽</div>';
  const protectedCard=E.marketCardProtected(g,c),picked=choosing&&refreshSelection.includes(c.uid),neighbor=choosing&&first&&E.adjacentMarketCards(first,c)&&!protectedCard;
  return `<div class="market-cell ${picked?'refresh-picked':neighbor?'refresh-neighbor':''}">${miniCard(g,p,c,true,can&&!choosing,selected)}${protectedCard?'<small class="market-protected">已保护 · 可购买</small>':choosing?`<button class="refresh-pick" data-action="refresh-pick" data-uid="${c.uid}" aria-label="${picked?'取消选择':'选择刷新'}${esc(getCard(c).name)}" aria-pressed="${picked}">${picked?'已选中':neighbor?'选为相邻牌':'选择刷新'}</button>`:''}</div>`;
 };
 return `<section class="simple-market"><div class="section-head"><h2>公共市场</h2><span>I 级按流派 · II 级混合</span></div>
 <div class="route-market-scroll"><div class="route-market-grid"><div class="market-row-label">I 级</div>${E.MARKET_ROUTES.map(r=>`<div class="route-market-title family-${ROUTES[r].family}">${icon(ROUTES[r].icon,18)} ${esc(ROUTES[r].name)}</div>`).join('')}
 ${E.MARKET_I_ROWS.map(row=>`<div class="market-row-label"><span>I · ${row+1}</span></div>${E.MARKET_ROUTES.map(r=>cell(E.marketCell(g,r,row),row,r)).join('')}`).join('')}
 <div class="market-row-label"><span>II 级</span><small>混合牌堆</small></div>${[0,1,2,3].map(slot=>cell(E.marketCell(g,slot,3),3,slot)).join('')}
 </div></div></section>`;
}
"""+s[end:]
s=s.replace('marketNotice,autoResolving=false})','marketNotice,autoResolving=false,refreshSelection=null})')
s=s.replace(" const owner=g.config.mode", " const refreshing=refreshSelection!==null&&can&&g.day<2,refreshReady=refreshing&&(refreshSelection.length===2||refreshSelection.length===1&&g.market[8].some(c=>c.uid===refreshSelection[0]));\n const owner=g.config.mode")
s=s.replace(':`<button data-action="pass"',':`${g.day<2&&can?`<button data-action="${refreshing?\'refresh-cancel\':\'refresh-start\'}">${refreshing?\'取消刷新\':\'刷新市场\'}</button>`:\'\'}<button data-action="pass"')
s=s.replace("${picked?`已选择：", "${refreshing?`选择横向／纵向相邻两张I级牌，或一张II级牌。<button data-action=\"refresh-confirm\" ${refreshReady?'':'disabled'}>确认刷新${refreshSelection.length?' '+refreshSelection.length+' 张':''}</button>`:picked?`已选择：")
s=s.replace('从市场或待买区购买一张，也可跳过。','购买一张，或刷新相邻两张I级／一张II级牌，也可跳过。')
s=s.replace('${routeMarket(g,p,can,selected)}','${routeMarket(g,p,can,selected,refreshSelection)}')
p.write_text(s,encoding='utf-8')
p=Path('src/rules-v31.js');s=p.read_text(encoding='utf-8').replace('周一所有未逃离玩家首次行动均未购牌，依次各可刷新一行I级或一张II级，也可保留；刷新的行或牌保护至下周，仍能购买','周一、周二每次购买一张，或刷新横向／纵向相邻两张I级或一张II级；刷新占用当天行动，刷新的位置本周受保护，仍能购买');p.write_text(s,encoding='utf-8')
