from pathlib import Path

def edit(file,old,new):
    p=Path(file); s=p.read_text(encoding='utf-8'); assert old in s,file; p.write_text(s.replace(old,new),encoding='utf-8')

edit('tests/sanity-engines.test.mjs','assert.equal(cards.length,12)','assert.equal(cards.length,14)')
edit('src/engine.js',"for(const s of slots())resolveSlot(clone,p,s);endResources(clone,p);", "for(const s of slots())resolveSlot(clone,p,s);if(clone.inspection.wellbeing)log(clone,p,'试算未扣除精神状态事件造成的停工、撤回或弃牌损失；按周初预告安排。','warning');endResources(clone,p);")
edit('src/engine.js',"throw Error('请先完成寻找机会。')", "throw Error('请先完成当前结算选择。')")
edit('src/app.js',"const STORAGE='escape-velocity-game-v32-markers'", "const STORAGE='escape-velocity-game-v32-sanity'")
edit('src/minimal-ui.js','<h2>活动选择</h2>','<h2>${g.opportunity.stage===\'wellbeing\'?\'事件处理\':\'活动选择\'}</h2>')
edit('src/minimal-ui.js','未被查停且可支付费用时的预计收入；不含工资','未计查岗和精神状态事件损失、能支付费用时的预计收入；不含工资')
edit('src/card-studio.js',"form+=section('持久度与归档'", "form+=section('高理智奖励',effectToggle('focus','高理智奖励',c.mechanic?.focus)+(c.mechanic?.focus?num('理智 ≥','mechanic.focus.min',1,10)+Object.entries({profit:'额外副业 +',cash:'额外资金 +',look:'看牌数改为',belowBonus:'下邻加成改为 +'}).filter(([key])=>c.mechanic.focus[key]!==undefined).map(([key,label])=>num(label,'mechanic.focus.'+key,1,key==='look'?12:10)).join('')+(c.dice?check('收益骰掷两次取高','mechanic.focus.reroll'):''):''),!!c.mechanic?.focus);\n  form+=section('持久度与归档'")
edit('src/card-studio.js'," }\n el.innerHTML=`<div class=\"editor-top\"", "  form+=section('精神状态事件',effectToggle('wellbeing','精神状态事件',c.wellbeing)+(c.wellbeing?num('触发理智 ≤','wellbeing.max',0,3)+select('后果','wellbeing.effect',[['hand','自选弃1张手牌'],['hospital','骰定一天全部活动暂停'],['withdraw','撤回1张非正理智多次活动'],['discard','理智0：弃置1张非正理智多次活动']]):''),!!c.wellbeing);\n }\n el.innerHTML=`<div class=\"editor-top\"")
edit('src/card-studio.js',"if(t.dataset.effect){snapshot();const key=t.dataset.effect;if(t.checked)get()[key]=clone({dice:", "if(t.dataset.effect==='focus'){snapshot();const c=get();c.mechanic??={};if(t.checked)c.mechanic.focus={min:6,...(c.opportunity?{look:Math.max(1,c.opportunity.count+1)}:{cash:1})};else delete c.mechanic.focus;rawDirty=false;persist();renderEditor();renderGrid();return;}\n if(t.dataset.effect){snapshot();const key=t.dataset.effect;if(t.checked)get()[key]=clone({wellbeing:{max:2,effect:'hospital'},dice:")
edit('src/card-studio.js',"if(path==='requires')", "if(path==='wellbeing.effect'&&value==='discard')c.wellbeing.max=0;\n if(path==='requires')")
edit('src/card-studio.js',"['kind','permission','condition'].includes(path)", "['kind','permission','condition','wellbeing.effect'].includes(path)")
