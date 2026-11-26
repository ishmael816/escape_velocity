from pathlib import Path
import json
P=Path(__file__).resolve().parent
cards={c['id']:c for c in json.loads((P.parents[2]/'data/cardpool-v31.json').read_text(encoding='utf-8'))['cards']}
types={
'A':('创意','<path d="m6 24 2-8L23 3l6 6-15 15-8 2zM8 16l6 8M19 7l6 6"/>'),
'B':('技术','<path d="M20 3a9 9 0 0 0-9 12L3 23a4 4 0 0 0 6 6l8-8A9 9 0 0 0 29 10l-6 6-7-7 6-6z"/>'),
'C':('商业','<path d="M5 27h22M8 22V12h5v10m6 0V5h5v17M5 7l8-4"/>'),
'W':('履职','<rect x="4" y="10" width="24" height="18" rx="2"/><path d="M11 10V5h10v6M4 17h24M14 17v4h4v-4"/>')}
def route(r):
 label,body=types[r]
 s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="{label}">{body}</svg>'
 (P/'visual-language/icons'/f'route-{r}.svg').write_text(s,encoding='utf8')
 return '<span class="icon">'+s+'</span>'
def icon(n):return '<span class="icon">'+(P/'visual-language/icons'/f'{n}.svg').read_text(encoding='utf8')+'</span>'
M,S,E,I,R,F,A,D,C=[icon(n) for n in ['money','mind','eye','card1','archive','inspiration','auto','duty','principal']]
INC=icon('income')
heart='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="#243638" stroke-width="2.4" stroke-linejoin="round" role="img" aria-label="理智"><path d="M16 28 4 16C-3 6 9-1 16 8 23-1 35 6 28 16Z"/></svg>'
(P/'visual-language/icons/mind-heart.svg').write_text(heart,encoding='utf8')
S='<span class="icon">'+heart+'</span>' 
def row(s,cls=''):return f'<p class="{cls}">{s}</p>'
rules={
'A04':row(f'执行时：在空夜放 {F}×1<br>可叠加。'),
'W06':row(f'执行时：获得 {M}1')+row(f'{E} {I}×2，原价买至多1张。')+row(f'{S}≥6：额外获得 {M}1','end'),
'B05':row(f'执行时：支付 {M}1')+row(f'选右邻一张没有 {A} 的牌，<br>放上 {A}×1。')+row('可从归档区再次安排。','end'),
'C12':row(f'打出时：装入至多 {C}×2<br>不足的按当前汇率购买。')+row(f'执行时：本牌每有 {C}×1，<br>获得 {INC}1。')+row(f'本牌有 {A} 且两个槽装满：<br>额外获得 {INC}1。','end'),
'W09':row(f'执行时：支付 {M}3<br>在本牌放 {D}×1。<br>仅记录次数，不可转移。')+row(f'归档时：下周起永久双休，<br>基础 {S}+2。','end')}

items=[]
for panel,cid in enumerate(['A04','W06','B05','C12','W09']):
 c=cards[cid];r=c['route'];n=c.get('progress');count=f'{n}/{n}' if n else '∞'
 slots=''
 if cid=='C12':slots='<div class="slots">'+icon('principal-slot')*2+'</div>'
 if cid=='W09':slots='<div class="slots">'+icon('duty-slot')*3+'</div>'
 needs=''.join(route(x) for x in c['requires'])
 badge='<div class="restriction" title="仅工作白天，免查岗">'+icon('workday-protected')+'</div>' if c.get('professional') else ''
 mind=c['support']-c['stress'];mindtext=f'+{mind}' if mind>0 else ('−'+str(abs(mind)) if mind<0 else '0')
 items.append(f'<article class="card {r} {"long" if c["hours"]==8 else "short"}" data-id="{cid}"><div class="art"><div class="scene" style="--panel:{panel}"></div><div class="type">{route(r)}</div>{badge}{slots}</div><header><h2>{c["name"]}</h2><b class="count" aria-label="剩余执行次数与总次数">{count}</b></header><div class="rules">{rules[cid]}</div><footer><span class="price">{M}{c["price"]}</span><span class="needs">{needs}</span><span class="mind">{S+mindtext}</span></footer></article>')
css='''*{box-sizing:border-box}body{margin:0;background:#e6e7e1;color:#243638;font-family:"Microsoft YaHei",sans-serif}main{padding:28px;width:max-content}.deck{display:flex;align-items:flex-end;gap:24px}.card{--route:#c95d49;display:flex;flex-direction:column;width:63mm;height:88mm;background:#fff9eb;border:1.4px solid #334744;border-radius:3mm;overflow:hidden;flex-shrink:0}.B{--route:#247c70}.C{--route:#ad7126}.W{--route:#354e60}.card.long{height:176mm}.art{position:relative;flex:1;min-height:23mm;overflow:hidden}.scene{position:absolute;inset:0;background-image:url('illustration-atlas-v4.png');background-size:500% 100%;background-position:calc(var(--panel)*25%) center}.short .scene{background-size:500% auto;background-position:calc(var(--panel)*25%) 25%}.short.B .scene{background-position:calc(var(--panel)*25%) 35%}.type{position:absolute;left:2mm;top:2mm;padding:1.4mm;background:var(--route);color:#fff9eb}.restriction{position:absolute;right:2mm;top:2mm;background:#fff9eb;color:#243638;padding:1mm;border-radius:50%}.restriction .icon{width:9mm;height:9mm}.type .icon{width:9mm;height:9mm}.icon{display:inline-flex;vertical-align:middle;width:5.5mm;height:5.5mm;flex-shrink:0}.icon svg{width:100%;height:100%}header{display:flex;align-items:center;background:var(--route);color:#fff9eb;min-height:10mm;padding:1.7mm 3mm;gap:1mm}h2{font-size:15pt;line-height:1.15;margin:0;flex:1;white-space:nowrap}.count{font-size:14pt;white-space:nowrap}.rules{padding:2.5mm 3mm 2mm;font-size:11pt;line-height:1.45;flex-shrink:0}.rules p{margin:0 0 1mm}.rules p:last-child{margin-bottom:0}.rules .end{border-top:1px solid #c4c3b4;padding-top:1.8mm;margin-top:1.8mm}.rules .icon{margin:0 .25mm}footer{display:flex;align-items:center;gap:2mm;min-height:9mm;padding:0 3mm 1mm;flex-shrink:0;font-size:14pt;font-weight:700}.price,.needs,.mind{display:flex;gap:1mm;align-items:center}.needs{color:var(--route)}.mind{margin-left:auto}.slots{position:absolute;bottom:3mm;left:3mm;display:flex;gap:2mm;background:#fff9ebed;padding:1.3mm}.slots .icon{width:8mm;height:8mm}.long .rules{padding-top:4mm;padding-bottom:3mm;line-height:1.8}.long .rules p{margin-bottom:2mm}@media print{body{background:white}main{padding:0}.deck{gap:6mm}.card{break-inside:avoid}@page{size:A3 landscape;margin:12mm}}'''
(P/'samples-v7.html').write_text('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>卡牌样张</title><style>'+css+'</style><main><div class="deck">'+''.join(items)+'</div></main></html>',encoding='utf8')
(P/'samples-v7-notes.md').write_text('''# 标注版卡面 v7

按用户标注改版：左上为流派图标，标题右侧为剩余/总执行次数；无次数上限为∞。B05依现卡池为1/1，示意图的3/3不作为数值修改。右侧次数耗尽按成长牌共通规则归档。

移除成长、重复、买价、4h/8h、A/B/C/W等可见标签。底部硬币+数字为牌价，流派图标数量为购买所需技能，右下角固定显示心形与理智变化，0也显示。技能需求不表示消耗技能。

创意用笔、技术用扳手、商业用柱形图、履职用公文包；图标既用于类型，也用于购买门槛及归档技能奖励。指示物仍用对应色方块，区别于流派图标。

规则行按打出时、执行时、归档时组织，无效果的时机不显示。资源名换图标；卡名“自动管线/自动补货”保留。动作、目标、数量与必要限定写成短句；装入补购与空夜叠加直接写在卡上。

维持63×88mm及63×176mm；规则文字11pt。旧速查规范关于角标时长和字母的约定由本版替代。仅修改设计样张，未接入游戏。

新增太阳盾牌：仅工作白天，免查岗，固定在插画右上。归档默认获得左上角流派技能1，删除默认奖励说明，仅写额外归档效果；次数耗尽归档与此默认奖励在规则速查中说明一次。
''',encoding='utf8')
print('samples-v7.html')
