from pathlib import Path
p=Path('src/card-studio.js');s=p.read_text(encoding='utf-8');s="import {riskText} from './sanity-rules.js';\n"+s;s=s.replace('<footer>公共事件 · ${c.copies} 张</footer>','${c.wellbeing?`<p>${esc(riskText(c.wellbeing))}</p>`:\'\'}<footer>公共事件 · ${c.copies} 张</footer>');p.write_text(s,encoding='utf-8')
p=Path('src/minimal-ui.js');s=p.read_text(encoding='utf-8');s=s.replace('<h2>寻找机会</h2>','<h2>${g.opportunity.stage===\'wellbeing\'?\'事件处理\':\'活动选择\'}</h2>');s=s.replace("g.inspection.inspectionCount+' 轮，排完后掷骰'","g.inspection.inspectionCount+' 轮，排完后掷骰'")
s=s.replace("${g.inspectionResolved?'查岗已揭晓':g.inspection.inspectionCount?'查岗 '+g.inspection.inspectionCount+' 轮，排完后掷骰':esc(g.inspection.text)}", "${esc(g.inspection.text)}")
p.write_text(s,encoding='utf-8')
p=Path('src/rules-v31.js');s=p.read_text(encoding='utf-8').replace(" ['成长',", " ['精神状态事件','部分事件附带低理智惩罚，周初公开。查岗和支持预付后，统一记录理智并只触发一次；就医掷骰暂停周一至周六某天的全部活动，支持失效且退费。其他事件自选弃手牌或撤回多次活动；理智0才可能永久弃置日程。场上正理智牌不被撤回或弃置，没有合法目标则略过。'],\n ['高理智奖励','卡牌执行时检查理智：6或8可获得卡面额外收益、更多候选、联动或收益骰掷2取高；不是全体自动奖励。理智不足仍执行基础效果，整牌门槛另见卡面。'],\n ['成长',")
p.write_text(s,encoding='utf-8')
