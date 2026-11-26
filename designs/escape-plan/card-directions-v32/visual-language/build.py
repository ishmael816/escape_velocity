from pathlib import Path
import json, collections, html

ROOT = Path(__file__).resolve().parent
POOL = ROOT.parents[3] / 'data/cardpool-v31.json'
pool = json.loads(POOL.read_text(encoding='utf-8'))
cards = pool['cards']
byid = {c['id']:c for c in cards}
INK = '#243638'
# One geometric vocabulary; tokens always have square silhouettes.
paths = {
 'money': ('资金', '<circle cx="16" cy="16" r="12"/><path d="M13 10h6m-6 6h6m-6 6h6M16 7v18"/>'),
 'income': ('副业', '<path d="M4 14h24l-3-8H7zM7 14v13h18V14M12 27v-8h8v8M5 14q3 5 6 0q5 5 10 0q3 5 6 0"/>'),
 'eye': ('看', '<path d="M2 16q14-19 28 0q-14 19-28 0Z"/><circle cx="16" cy="16" r="4"/>'),
 'card1': ('一级牌', '<rect x="7" y="3" width="18" height="26" rx="2"/><path d="M16 10v12M13 10h6m-6 12h6"/>'),
 'card2': ('二级牌', '<rect x="7" y="3" width="18" height="26" rx="2"/><path d="M12 10v12m8-12v12M10 10h4m4 0h4M10 22h4m4 0h4"/>'),
 'mind': ('理智', '<path d="M12 27v-5c-6-3-7-11-2-15c5-5 14-2 14 5l4 6h-5v9M13 11h5m-3-3v6"/>'),
 'archive': ('归档', '<path d="M5 13h22v15H5zM3 8h26v5H3zM12 19h8M16 2v6m-3-3l3 3 3-3"/>'),
 'repeat': ('重复', '<path d="M26 12A11 11 0 0 0 7 8L3 12m0-8v8h8M6 20a11 11 0 0 0 19 4l4-4m0 8v-8h-8"/>'),
}
tokens = {
 'inspiration': ('灵感','#C95D49','<path d="M16 9v14M9 16h14M11 11l10 10m0-10L11 21"/>'),
 'auto': ('自动','#247C70','<path d="m18 7-8 11h6l-2 7 9-12h-7z"/>'),
 'principal': ('本金','#AD7126','<path d="M10 11h12m-12 5h12m-12 5h12"/>'),
 'duty': ('履职','#354E60','<path d="m9 16 5 5 9-11"/>'),
 'progress': ('进度','#75746D','<path d="M11 16h10"/>'),
}
icons={}
for key,(label,body) in paths.items():
 icons[key]={'label':label,'body':body,'type':'symbol'}
for key,(label,color,body) in tokens.items():
 icons[key]={'label':label,'color':color,'body':f'<rect x="4" y="4" width="24" height="24" fill="{color}" stroke="{color}"/><g stroke="#fff9eb">{body}</g>','type':'token'}
(ROOT/'icons').mkdir(parents=True,exist_ok=True)
def svg(k):
 v=icons[k]
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="{v["label"]}"><title>{v["label"]}</title>{v["body"]}</svg>'
for k in icons:(ROOT/'icons'/f'{k}.svg').write_text(svg(k),encoding='utf-8')
for k,(label,color,body) in tokens.items():
 (ROOT/'icons'/f'{k}-slot.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img" aria-label="{label}空槽"><rect x="4" y="4" width="24" height="24" fill="none" stroke="{color}" stroke-width="2.2"/></svg>',encoding='utf-8')
(ROOT/'icons.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg"><defs>'+''.join(f'<symbol id="{k}" viewBox="0 0 32 32" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">{v["body"]}</symbol>' for k,v in icons.items())+'</defs></svg>',encoding='utf-8')
def i(k):return f'<span class="icon">{svg(k)}</span>'
def t(k,n=''):return i(k)+str(n)

M,I,E,L1,L2,S,R = [i(k) for k in ['money','income','eye','card1','card2','mind','archive']]
P,A,D,F=[i(k) for k in ['principal','auto','duty','inspiration']]
examples=[
 ('W06','看2张一级牌，按原价购买至多1张。',f'{E} {L1}×2 → 买≤1','看后才买；看牌本身不获得卡牌。'),
 ('A10','消耗灵感1；选一个等级看2张牌，免费取至多1张。理智≥6时，改看4张。',f'{F}−1<br>{E} ({L1}/{L2})×2 → 免费取≤1<br>{S}≥6：改看4','“/”为二选一，不能混抽；这是机会效果，不含其他卡面字段。'),
 ('B14','消耗灵感1，副业+3；理智≥6，抽1张一级牌入手。',f'{F}−1 ⇒ {I}+3<br>{S}≥6：抽 {L1}×1','抽牌直接入手；不使用眼睛，也不需要购买。'),
 ('A05','每次消耗灵感1，获得资金3。',f'{F}−1 ⇒ {M}+3','⇒ 左侧为本次执行成本；不会被读成免费转换。'),
 ('A06','每次副业+1；理智≥6时，额外副业+1。',f'{I}+1<br>{S}≥6：另 {I}+1','额外奖励保留“另”；替换数值用“改为”。'),
 ('A04','每次在空夜放灵感1，可叠加；成功执行3次后归档。',f'空夜 {F}+1<br>完成3次 → {R}','空夜的可叠加规则写入速查表；进度以3个方格呈现。'),
 ('W12','打出时消耗本金1；成功执行2次，完成时资金+7、履职+1并归档。',f'打出 {P}−1<br>完成2次：{M}+7 · {D}+1 → {R}','打出成本不并入每次执行；买价与技能需求仍在固定角标。'),
 ('C08','可按当前汇率−1的价格，买入至多2本金；成交价最低1。',f'买入 {P}≤2<br>汇率−1','交易规则统一约定成交价最低1、数量可为0。'),
 ('C12','打出装入至多2本金，不足按汇率购买。每枚本金副业1；本牌有自动且本金满载，另副业1。',f'打出：装入 {P}≤2<br>每 {P}：{I}+1<br>本牌有 {A} 且满载：另 {I}+1','“装入”仅用于本金系统；“每枚”不会被误读为消耗。'),
 ('B05','每次资金−1；给无自动的右邻牌放自动1；执行后归档，可从归档区再次安排。',f'{M}−1 ⇒ 右邻无 {A}：放 {A}1<br>完成1次 → {R}<br>可从归档区再安排','选择1张无自动的右邻牌；方向保留中文，特殊回放保持短句。'),
 ('B06','下邻有副业的牌，本周成功执行时副业+1；理智≥6，加成改为+2。',f'选1张有副业的下邻牌：<br>本周成功执行另 {I}+1<br>{S}≥6：加成改为+2','选择1张合法下邻牌；作用对象、有效期和成功条件不可省。'),
 ('W09','每次资金−3，本牌放履职1，仅记进度且不可转移。完成3次后归档，下周起永久双休，基础理智+2。',f'{M}−3 ⇒ 本牌 {D}+1<br>仅记进度，不可转移<br>完成3次 → {R}<br>下周起永久双休，基础 {S}+2','永久双休只出现一次，不开发“双休”图标。工作时段限制仍需保留。'),
]
freq=collections.defaultdict(list)
for c in cards:
 for k in c.get('mechanic',{}):freq[k].append(c['id'])
groups={
 '条件奖励': [c['id'] for c in cards if c.get('mechanic',{}).get('focus') or c.get('mechanic',{}).get('focusDraw')],
 '每次消耗指示物':freq['spend'], '打出消耗指示物':freq['playSpend'],
 '看牌机会':[c['id'] for c in cards if c.get('opportunity')],
 '灵感生成':freq['generate'], '本金交易':freq['trade'], '本金装载':freq['capital'],
 '成长归档':[c['id'] for c in cards if c.get('kind')=='growth'],
 '完成奖励':freq['completion'],
 '工作时段且免查岗':[c['id'] for c in cards if c.get('professional')],
 '仅非工作时段':[c['id'] for c in cards if c.get('offHours')],
}
registry={'source':'data/cardpool-v31.json','version':pool['version'],'activityTypes':len(cards),'icons':{k:{a:b for a,b in v.items() if a!='body'} for k,v in icons.items()},'groups':groups,'mechanicFrequency':dict(freq),'status':'design proposal; no gameplay change'}
(ROOT/'registry.json').write_text(json.dumps(registry,ensure_ascii=False,indent=2),encoding='utf-8')
legend=''.join(f'<div class="legend-item">{i(k)}<span>{v["label"]}</span></div>' for k,v in icons.items())
rows=''.join(f'<article class="example"><div class="identity">{cid}　{html.escape(byid[cid]["name"])}</div><div class="before">{old}</div><div class="formula">{new}</div><p>{note}</p></article>' for cid,old,new,note in examples)
grammar=[(f'{E} {L1}×2 → 买≤1','先看2张一级牌，再按原价买至多1张'),(f'{F}−1 ⇒ {M}+3','消耗1灵感，执行得到3资金'),(f'{S}≥6：另 {I}+1','理智达到6，额外获得1副业'),(f'每 {P}：{I}+1','每枚本金提供1副业，本金不消耗')]
gram=''.join(f'<div class="grammar"><div class="formula">{a}</div><p>{b}</p></div>' for a,b in grammar)
doc='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>卡牌符号与措辞</title><style>
*{box-sizing:border-box}body{margin:0;color:#243638;background:#e6e7e3;font-family:"Microsoft YaHei",sans-serif}main{max-width:1280px;margin:auto;background:#fffaf0;padding:32px 40px}h1{font-size:25px;margin:0 0 24px;font-weight:650}.legend{display:grid;grid-template-columns:repeat(7,1fr);gap:18px 12px;padding-bottom:24px;border-bottom:2px solid #243638}.legend-item{display:flex;align-items:center;gap:8px;font-size:17px}.icon{display:inline-flex;width:32px;height:32px;vertical-align:middle;flex-shrink:0}.icon svg{width:100%;height:100%}.grammars{display:grid;grid-template-columns:1fr 1fr;gap:18px 32px;padding:24px 0;border-bottom:2px solid #243638}.formula{font-size:23px;font-weight:600;line-height:1.85}.grammar p{margin:5px 0;font-size:16px}.rules-note{font-size:17px;line-height:1.85;margin:22px 0}.examples{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 28px}.example{padding:20px 0;border-top:1px solid #acafa4;break-inside:avoid}.identity{font-size:18px;font-weight:700;margin-bottom:12px}.before{font-size:16px;line-height:1.7;color:#58625f;min-height:82px;margin-bottom:12px}.example .formula{font-size:20px;min-height:128px}.example .icon{width:29px;height:29px}.example p{font-size:15px;line-height:1.7;margin:10px 0 0;color:#58625f}.footer{border-top:2px solid #243638;margin-top:20px;padding-top:20px;font-size:16px;line-height:1.8}@media(max-width:700px){main{padding:22px 18px}.legend{grid-template-columns:repeat(3,1fr)}.grammars,.examples{grid-template-columns:1fr}.before,.example .formula{min-height:0}.example .formula{margin:16px 0}.formula{font-size:20px}.icon{width:28px;height:28px}}@media print{body{background:white}main{padding:0}.example{break-inside:avoid}@page{size:A3;margin:15mm}}
</style><main><h1>卡牌符号与措辞</h1><div class="legend">'''+legend+'''</div><div class="grammars">'''+gram+'''</div><p class="rules-note">资金用硬币，副业用店铺。副业已包含等额资金，不再重复画硬币。<br>彩色实心方块＝指示物；同色空心方格＝容量槽。方块内的小记号用于辨色，不另算图标。<br>→ 表示后续步骤；⇒ 表示支付后执行；：表示条件或时机；× 表示张数；/ 表示二选一。</p><div class="examples">'''+rows+'''</div><p class="footer">以上对照展示规则区片段；买价、技能需求、时长和执行限制仍保留在固定位置。<br>以当前 56 种活动牌为依据。特殊终端效果保留短句；不为每张牌发明新术语。</p></main></html>'''
(ROOT/'index.html').write_text(doc,encoding='utf-8')
spec='''# 卡牌术语、措辞与图标系统 v1

基于 `data/cardpool-v31.json`，版本 0.32.1，56 种活动牌；按牌种统计，不按每种4张的实体数量统计。方案仅定义表达层，不改变规则。示例是规则区片段，不代替完整卡面。

## 取舍原则

复用在3种及以上牌出现的系统；看牌、资源、条件等跨系统基础对象即使出现较少，也共用现有符号。只出现一次的复杂效果直接用短句。不是把每个汉字翻译成符号，而是把反复出现的对象和句式固定下来。

核心对象：资金、 副业、理智、I级牌、II级牌、看牌、归档、重复。五类方块：灵感、自动、本金、履职、进度。进度为记录方块，不是可消费资源。买、抽、取、放、装入、移入、完成等短动词保留中文，不再增加一批动作图标。

## 图标语义

|对象|图形|规则|
|---|---|---|
|资金|圆形硬币|可花费的钱；奖金也统一写资金，工资引用仍保留“工资”|
|副业|店铺|副业收入；按现有结算同时获得等额资金，只画副业一次|
|理智|头部轮廓|`理智≥6：效果`是条件；角标的`理智−1`是变化，不能混用|
|一级牌、二级牌|竖向牌框内I、II|对应4h、8h卡池；不代表技能等级，卡身时长另在角标呈现|
|看|眼睛|只查看，不等于抽取或收入手牌|
|归档|档案盒|放入归档区；技能获得等共通规则写在规则书，弃置不使用本图标|
|重复|回转双箭头|重复牌类型；不代表立即再执行一次|

卡池旧界面颜色存在多套历史表达。这里建议与上一版样张的流派色统一：灵感珊瑚红 `#C95D49`、自动青绿 `#247C70`、本金赭金 `#AD7126`、履职蓝灰 `#354E60`；普通进度中灰 `#75746D`。这是一套待选定的统一色板，不声称已替换现有组件。

所有指示物外轮廓严格为正方形，无圆角；附加内记号帮助色觉差异用户。实心方块表示实体，空心方格表示空槽。数字写在方块外，避免小字。能力/流派标识仍用A/B/C/W，不用实心方块冒充资源。W09专用履职进度仍用蓝灰方块，不换成灰色进度。

## 组合语法

下文用 `[资金]` 等方括号表示实际图标，最终成品见 HTML 与 SVG。

|用途|标准写法|解释|
|---|---|---|
|数量|`[I]×2`|2张一级牌；不把数字塞入牌框|
|步骤|`[眼] [I]×2 → 买≤1`|看2张后原价买至多1张|
|执行成本|`[灵感]−1 ⇒ [资金]+3`|消耗是执行前提，不支付则不执行、不推进|
|条件|`[理智]≥6：另 [副业]+1`|“另”表示叠加；替换写“改为”|
|并列|`[资金]+3 · [履职]+1`|两个独立结果，不是选择|
|选择|`([I]/[II])×2`|先选一个等级，再从该等级看2张；不能混抽|
|时机|`打出 [本金]−1` / `完成：[资金]+7`|不省略与每次执行不同的时机|
|按数量结算|`每 [本金]：[副业]+1`|按本牌持有量结算，不消耗本金|
|可选效果|`可 [灵感]−1 ⇒ [副业]+1`|必须保留“可”，不能改成强制成本|

箭头不兼任方向指示；相邻目标写“左邻、右邻、下邻”。同一句符号通常控制在4个对象内，复杂时分行或恢复短句。不要出现长串需要解谜的图标。

## 固定措辞与共通规则

1. **看 / 抽 / 买 / 免费取 / 揭示**：严格区分。看牌只查看；抽牌直接入手；买按牌价支付；免费取只免牌价，仍检查技能与其他购买限制；看后未取的牌弃置。揭示用于公开事件等效果。新获得活动牌依当前规则下周可安排，在速查表统一说明，不逐牌重复。
2. **空夜 [灵感]+N**：在空夜放置N灵感，可叠加；多个灵感按规则选择合法空夜。没有空夜不能执行。不要写“夜晚+N”，否则会误以为任何夜晚均可放置。
3. **装入 [本金]≤N**：打出时选0至N本金，优先用储备，不足按当前汇率购入；每枚本金每次副业1。为保留直观可读性，卡面仍显示“每[本金]：[副业]+1”。“装入”专用于本金，不把其他指示物套进这个补购规则。
4. **满载**：本牌本金数达到印刷容量。空槽表示容量而非免费获得资源。与自动的联合条件必须保留“且”。
5. **买入 / 卖出 [本金]≤N · 汇率±X**：数量可以为0；按当前汇率加减修正，成交价最低1。买入与卖出的去向、来源仍执行原规则；交易所得是资金，不是副业。“可用本次所得购买”是C11的特殊例外，必须在该牌保留。
6. **完成N次 → [归档]**：仅成功执行计次，完成时归档并按现有规则提供技能。方格记录进度，成本不足/条件不符/跳过不推进。成长次数用N格，不再另写“每次进度+1”。成熟型B09不是成长归档，不套用本句式。
7. **工作白天 · 免查岗**：professional牌共用原意明确的短句；**非工作时段**：offHours限制。不再创造“在岗/业余”等需要二次解释的代号。
8. 默认主体为本牌、默认时机为每次成功执行。涉及其他牌、空夜、工资区、储备区，必须明确目标。打出、完成、下周、本周、永久、可、至多、改为等有规则意义的词不能删除。

## 卡面排版约定

保持63mm等宽，4h牌88mm高、8h牌176mm高。I/II图标只替代等级字样，不重新缩短卡身。左上：等级/时长；右上：理智变化与执行门槛；底部：买价与技能需求。买价旁的资金数值不写加号，规则区收入写+、支付写−。

规则区依次为打出效果、每次执行、条件加成、完成奖励；不存在的行不留空框。每次执行不加重复标题。成长轨与装载槽放插画边缘，保持单一规则区。图标实际印刷约5–6mm，正文不低于11pt；复杂终端效果优先给文字留足空间，不缩小字号。

资金与副业均为深墨色线图，靠轮廓区分，不只靠颜色。方块有独立颜色与内部记号；黑白印刷仍可辨。常规说明不把符号和全称每次重复印刷；首次教学与独立速查表提供全称。电子版用SVG title/aria-label补充含义。

## 不开发专属图标的效果

- W09 永久双休：保留“下周起永久双休，基础[理智]+2”；专用履职不可转移必须写明。
- W15 事件调换：保留触发时点、揭示2选1、自身/其他玩家、汇率不变及弃置。不能用“事件交换”四字掩盖细节。
- C07 招募、B11 卖课、B10 Agent、A09 驻场灵感、W16 工资履职转入、B09 成熟：保留短句，只替换已有资源对象。没有专用logo或新术语。
- A02 整夜消耗、A08 任意转换、A14 可选灵感消费、A11 收益骰取高：保留“一个夜晚全部”“任意”“可”“掷2取高”等限定；不能统一为同一个转换箭头。
- B05 从归档区再安排、B06 下邻当周加成、B07 左邻自动门槛：用现有方块和方向词，不增加三套邻接符号。

## 覆盖统计

'''
spec+='|复用系统|牌种数|牌号|\n|---|---:|---|\n'+''.join(f'|{k}|{len(v)}|{", ".join(v)}|\n' for k,v in groups.items())
spec+='\n所有 mechanic 字段的出现次数和牌号见 registry.json；基础资源奖励、购买条件、理智变化也共用词汇，不计入上述 mechanic 分类。以上分类可重叠。\n\n## 交付\n\n- index.html / reference.png：符号速查及12组真实卡牌规则区对照。\n- icons/：13枚核心SVG及5枚同色空槽SVG；icons.svg：同源symbol合集。\n- registry.json：稳定ID、中文名、颜色、类型及复用统计。\n- build.py：从当前卡池复算统计、生成图标和参考页。\n\n设计建议尚未接入游戏渲染；复杂卡保留文字，不自动机翻全部规则。\n'
(ROOT/'SPEC.md').write_text(spec,encoding='utf-8')
print(json.dumps({'cards':len(cards),'icons':len(icons),'examples':len(examples),'output':str(ROOT)},ensure_ascii=False))
