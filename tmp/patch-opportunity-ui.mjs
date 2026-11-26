import {readFileSync,writeFileSync} from 'node:fs';
let s=readFileSync('src/app.js','utf8');
s="import {opportunityPanel} from './opportunity-ui.js';\n"+s;
s=s.replaceAll('v0.11','v0.12').replaceAll('v11','v12').replace('version===11','version===12').replace("rulesVersion:'0.11'","rulesVersion:'0.12'");
s=s.replace('dialog=null, detail=null','dialog=game.opportunity?\'opportunity\':null, detail=null');
s=s.replace('<button data-action="refresh" data-uid="${c.uid}" ${can?\'\':\'disabled\'} title="用一次行动刷新这张牌" aria-label="刷新${esc(d.name)}">${icon(\'repeat\',14)}</button>','');
s=s.replace("if(a==='refresh'){act(()=>E.refresh(game,p.id,t.dataset.uid));return;}",'');
s=s.replaceAll('整备：拿钱或刷新一张','整备：拿钱').replaceAll('购买 / 刷牌','公共市场').replace('市场 52 种（含4种付费支持牌）','市场 56 种（含4种付费支持牌、4种找牌活动）').replace("+' 钱或刷一张市场牌。当周副业达到 '","+' 钱。当周副业达到 '");
s=s.replace('v0.12：新增4张付费理智支持牌；逃离需要收入与理智同时达标。','v0.12：新增四色一次性找牌活动，执行中公开候选、原价购买；取消指定明牌刷新。');
s=s.replace(" ['周结与胜负'", " ['寻找机会','四色一次性找牌活动在执行时选一个暗牌堆公开候选，原价购买至多一张，不额外消耗行动，下周才能安排；可先买后凑技能。不买也归档，无空堆补偿。红翻3，黄翻2且可另付1钱换2张一次，绿翻3并整理余牌顶底顺序，灰翻2且只在工作槽、理智≤3时执行。普通未选牌放堆底，场上明牌不受影响。此前的研讨会与猎头仍在周末免费取得指定高级牌。'],\n ['周结与胜负'");
s=s.replace('if(dialog===\'detail\')',"if(dialog==='opportunity'){title='寻找机会';content=opportunityPanel(game);}else if(dialog==='detail')");
s=s.replace('${title}</h2>${content}', '${title}</h2>${game.opportunity&&dialog!==\'opportunity\'?\'<button class="outline-button" data-action="opportunity">返回寻找机会</button>\':\'\'}${content}');
s=s.replace('<button class="primary-button" data-action="step">','${game.opportunity?\'<button class="primary-button" data-action="opportunity">处理寻找机会</button>\':\'\'}<button class="primary-button" data-action="step" ${game.opportunity?\'disabled\':\'\'}>');
s=s.replace('<button class="outline-button" data-action="resolve">一键完成本周</button>','<button class="outline-button" data-action="resolve" ${game.opportunity?\'disabled\':\'\'}>结算至下一次选择</button>');
s=s.replace("'<button class=\"primary-button\" data-action=\"resolve\">一键结算</button>'", "game.opportunity?'<button class=\"primary-button\" data-action=\"opportunity\">处理寻找机会</button>':'<button class=\"primary-button\" data-action=\"resolve\">继续结算</button>'");
s=s.replace("if(['escape','ended'].includes(game.phase))dialog='summary';save();", "if(['escape','ended'].includes(game.phase))dialog='summary';if(game.opportunity){dialog='opportunity';playerId=game.opportunity.player;}else if(dialog==='opportunity')dialog=null;save();");
s=s.replace("if(game.phase==='planning'&&game.players[E.activeBuyer(game)].bot)botTimer=", "if(game.opportunity&&game.players[game.opportunity.player].bot)botTimer=setTimeout(()=>act(()=>E.botOpportunity(game)),420);else if(game.phase==='planning'&&game.players[E.activeBuyer(game)].bot)botTimer=");
s=s.replace("['settings','rules','catalogue','summary'].includes(a)","['settings','rules','catalogue','summary','opportunity'].includes(a)");
s=s.replace(" if(a==='step')",` if(a.startsWith('opp-')){act(()=>{
  const id=game.opportunity?.player;if(id===undefined||game.players[id].bot)throw Error('请等待自己的找牌选择。');
  if(a==='opp-lane')E.chooseOpportunityLane(game,id,Number(t.dataset.lane));
  else if(a==='opp-buy')E.chooseOpportunity(game,id,t.dataset.uid);
  else if(a==='opp-skip')E.chooseOpportunity(game,id);
  else if(a==='opp-retry')E.retryOpportunity(game,id);
  else if(a==='opp-order')E.orderOpportunity(game,id,t.dataset.uid,t.dataset.dest,Number(t.dataset.index));
  else if(a==='opp-finish')E.finishOpportunityOrder(game,id);
 });return;}
 if(a==='step')`.replaceAll('\n+','\n'));
writeFileSync('src/app.js',s);
